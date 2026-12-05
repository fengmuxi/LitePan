package upload

import (
	"context"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"litepan/internal/settings"
	"litepan/pkg/safego"
)

const (
	TempCleanupInterval = time.Hour
	TempMaxAge          = 24 * time.Hour
)

func TempDir(dataDir string) string {
	return filepath.Join(dataDir, "upload_tasks")
}

type TempRegistry struct {
	mu    sync.RWMutex
	paths map[string]struct{}
}

func NewTempRegistry() *TempRegistry {
	return &TempRegistry{paths: make(map[string]struct{})}
}

func (r *TempRegistry) Track(path string) func() {
	path = filepath.Clean(path)
	if path == "" {
		return func() {}
	}
	r.mu.Lock()
	r.paths[path] = struct{}{}
	r.mu.Unlock()
	return func() {
		r.mu.Lock()
		delete(r.paths, path)
		r.mu.Unlock()
	}
}

func (r *TempRegistry) Snapshot() map[string]struct{} {
	if r == nil {
		return nil
	}
	r.mu.RLock()
	defer r.mu.RUnlock()
	out := make(map[string]struct{}, len(r.paths))
	for p := range r.paths {
		out[p] = struct{}{}
	}
	return out
}

func CleanupTempDir(dir string, active map[string]struct{}, maxAge time.Duration) (int, error) {
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return 0, err
	}
	entries, err := os.ReadDir(dir)
	if err != nil {
		return 0, err
	}
	now := time.Now()
	deleted := 0
	for _, e := range entries {
		if e.IsDir() {
			continue
		}
		path := filepath.Clean(filepath.Join(dir, e.Name()))
		if active != nil {
			if _, ok := active[path]; ok {
				continue
			}
		}
		if maxAge > 0 {
			info, err := e.Info()
			if err != nil {
				continue
			}
			if now.Sub(info.ModTime()) < maxAge {
				continue
			}
		}
		if err := os.Remove(path); err == nil {
			deleted++
		}
	}
	return deleted, nil
}

func (m *Manager) activeTempPaths() map[string]struct{} {
	active := make(map[string]struct{})
	m.mu.Lock()
	for _, st := range m.tasks {
		if st.localPath == "" {
			continue
		}
		active[filepath.Clean(st.localPath)] = struct{}{}
		if st.SourceType == SourceTypeCrossTransfer {
			active[filepath.Clean(st.localPath+".download")] = struct{}{}
			active[filepath.Clean(st.localPath+".download.tmp")] = struct{}{}
		}
	}
	m.mu.Unlock()
	if m.tempRegistry != nil {
		for p := range m.tempRegistry.Snapshot() {
			active[p] = struct{}{}
		}
	}
	return active
}

func (m *Manager) CleanupOrphanTempFiles(maxAge time.Duration) (int, error) {
	active := m.activeTempPaths()
	return CleanupTempDir(m.TempDir(), active, maxAge)
}

func (m *Manager) TempRegistry() *TempRegistry {
	return m.tempRegistry
}

func (m *Manager) StartTempCleanup(ctx context.Context) {
	go func() {
		ticker := time.NewTicker(TempCleanupInterval)
		defer ticker.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case <-ticker.C:
				// 兜住单轮崩溃：清理出错只跳过这一轮，不能让整个服务下线。
				safego.Guard(m.log, "upload.temp_cleanup", func() {
					n, err := m.CleanupOrphanTempFiles(TempMaxAge)
					if err != nil {
						m.log.Warn("上传临时文件清理失败", "err", err)
						return
					}
					if n > 0 {
						m.log.Info("上传临时文件清理完成", "deleted", n)
					}
				})
				safego.Guard(m.log, "upload.failed_temp_cleanup", func() {
					days := 0
					if m.settings != nil {
						days = m.settings.Int(settings.KeyFailedTempRetentionDays)
					}
					if days <= 0 {
						return
					}
					n := m.CleanupExpiredFailedTemp(ctx, time.Duration(days)*24*time.Hour)
					if n > 0 {
						m.log.Info("失败任务临时文件清理完成", "deleted", n)
					}
				})
			}
		}
	}()
}

// calibrateTempReserved 在服务启动时按磁盘上真实存在的临时文件校准预扣量。
// 用实际文件大小而非 Task.TotalBytes：重启时文件可能只下载了一部分，
// 且 TotalBytes 在下载完成后会被源文件真实大小覆盖。
// 只统计跨盘中转文件：server_local 等类型的 localPath 是用户源文件，计入会虚占配额。
func (m *Manager) calibrateTempReserved() {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.tempReservedBytes = 0
	tempRoot := filepath.Clean(m.TempDir()) + string(os.PathSeparator)
	for _, st := range m.tasks {
		st.tempReserved = 0
		if st.SourceType != SourceTypeCrossTransfer || st.localPath == "" {
			continue
		}
		if !strings.HasPrefix(filepath.Clean(st.localPath)+string(os.PathSeparator), tempRoot) {
			continue
		}
		info, err := os.Stat(st.localPath)
		if err != nil || !info.Mode().IsRegular() {
			continue
		}
		m.reserveTempBytesLocked(st, info.Size())
	}
}

func (m *Manager) initTempCleanup() {
	if n, err := m.CleanupOrphanTempFiles(0); err != nil {
		m.log.Warn("上传临时文件启动清理失败", "err", err)
	} else if n > 0 {
		m.log.Info("上传临时文件启动清理完成", "deleted", n)
	}
}

// CleanupExpiredFailedTemp 回收失败或已取消任务的过期临时文件并释放配额。
// 暂停中的任务不受影响：用户可能只是在长时间等待后恢复。
// 只处理跨盘中转文件：server_local 等类型的 localPath 是用户源文件，
// 删除它们等同于丢失用户数据（delete.go 的 keep 语义必须同样适用于过期回收）。
func (m *Manager) CleanupExpiredFailedTemp(ctx context.Context, retention time.Duration) int {
	if retention <= 0 {
		return 0
	}
	tempRoot := filepath.Clean(m.TempDir()) + string(os.PathSeparator)
	m.mu.Lock()
	var expired []struct {
		taskID string
		path   string
		size   int64
	}
	for _, st := range m.tasks {
		if st.SourceType != SourceTypeCrossTransfer {
			continue
		}
		if st.Status != StatusFailed && st.Status != StatusCanceled {
			continue
		}
		if st.localPath == "" {
			continue
		}
		if !strings.HasPrefix(filepath.Clean(st.localPath)+string(os.PathSeparator), tempRoot) {
			continue
		}
		idle := time.Since(time.Unix(int64(st.UpdatedAt), 0))
		if idle < retention {
			continue
		}
		info, err := os.Stat(st.localPath)
		if err != nil || !info.Mode().IsRegular() {
			continue
		}
		expired = append(expired, struct {
			taskID string
			path   string
			size   int64
		}{taskID: st.TaskID, path: st.localPath, size: info.Size()})
	}
	m.mu.Unlock()

	cleaned := 0
	for _, item := range expired {
		if ctx.Err() != nil {
			break
		}
		m.removeLocalFile(item.path + ".download")
		m.removeLocalFile(item.path + ".download.tmp")
		m.removeLocalFile(item.path)
		m.releaseTaskTempBytes(item.taskID)
		cleaned++
		if m.log != nil {
			m.log.Info("已回收失败任务临时文件", "task_id", item.taskID, "bytes", item.size)
		}
	}
	return cleaned
}
