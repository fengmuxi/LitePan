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
	if r == nil {
		return func() {}
	}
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

// TempOrphanFile 描述一个没有任务或上传请求引用的临时文件。
type TempOrphanFile struct {
	Name       string    `json:"name"`
	Size       int64     `json:"size_bytes"`
	ModifiedAt time.Time `json:"modified_at"`
}

// TempOrphanReport 是手动清理前的预览报告。
type TempOrphanReport struct {
	Files []TempOrphanFile `json:"files"`
	Count int              `json:"count"`
	Bytes int64            `json:"bytes"`
}

// scanOrphanFiles 扫描目录中不属于 active 的普通文件；maxAge>0 时只返回超过该年龄的文件。
// active 传入的是绝对路径集合（由 activeTempPaths 生成，含任务与在途上传引用的路径）。
func scanOrphanFiles(dir string, active map[string]struct{}, maxAge time.Duration) ([]TempOrphanFile, error) {
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return nil, err
	}
	entries, err := os.ReadDir(dir)
	if err != nil {
		return nil, err
	}
	now := time.Now()
	orphans := make([]TempOrphanFile, 0)
	for _, e := range entries {
		if e.IsDir() {
			continue
		}
		path := filepath.Clean(filepath.Join(dir, e.Name()))
		if _, ok := active[path]; ok {
			continue
		}
		info, err := e.Info()
		if err != nil || !info.Mode().IsRegular() {
			continue
		}
		if maxAge > 0 && now.Sub(info.ModTime()) < maxAge {
			continue
		}
		orphans = append(orphans, TempOrphanFile{
			Name:       e.Name(),
			Size:       info.Size(),
			ModifiedAt: info.ModTime(),
		})
	}
	return orphans, nil
}

func CleanupTempDir(dir string, active map[string]struct{}, maxAge time.Duration) (int, error) {
	orphans, err := scanOrphanFiles(dir, active, maxAge)
	if err != nil {
		return 0, err
	}
	deleted := 0
	for _, orphan := range orphans {
		if err := os.Remove(filepath.Clean(filepath.Join(dir, orphan.Name))); err == nil {
			deleted++
		}
	}
	return deleted, nil
}

// crossTransferTempFileExists 判断任务是否仍有跨盘中转文件占用磁盘。
// localPath 是下载主体，".download"/".download.tmp" 是断点检查点，三者任一存在
// 都代表这份中转数据还没落盘完毕、或成功后仍被保留，配额必须继续计入。
// 只认 TempDir 内的跨盘文件：server_local 的用户源文件绝不能被当作中转占用。
func (m *Manager) crossTransferTempFileExists(st *taskState) bool {
	if st == nil || st.SourceType != SourceTypeCrossTransfer || st.localPath == "" {
		return false
	}
	tempRoot := filepath.Clean(m.TempDir()) + string(os.PathSeparator)
	base := filepath.Clean(st.localPath)
	if !strings.HasPrefix(base+string(os.PathSeparator), tempRoot) {
		return false
	}
	for _, p := range []string{base, base + ".download", base + ".download.tmp"} {
		if info, err := os.Stat(p); err == nil && info.Mode().IsRegular() && info.Size() > 0 {
			return true
		}
	}
	return false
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

// ScanOrphanTempFiles 手动清理前的预览：返回所有无任务引用的临时文件及大小。
// 与清理共用同一个 active 集合与扫描函数，保证"看到的"就是"会被删的"。
func (m *Manager) ScanOrphanTempFiles() (TempOrphanReport, error) {
	orphans, err := scanOrphanFiles(m.TempDir(), m.activeTempPaths(), 0)
	if err != nil {
		return TempOrphanReport{Files: []TempOrphanFile{}}, err
	}
	report := TempOrphanReport{Files: orphans, Count: len(orphans)}
	for _, f := range orphans {
		report.Bytes += f.Size
	}
	return report, nil
}

// CleanupOrphanTempFilesNow 立即清理全部无根临时文件（跳过 24 小时年龄门槛）。
// 重新计算 active 集合，避免预览之后新起的上传任务被误删。
func (m *Manager) CleanupOrphanTempFilesNow() (deleted int, freed int64, err error) {
	orphans, err := scanOrphanFiles(m.TempDir(), m.activeTempPaths(), 0)
	if err != nil {
		return 0, 0, err
	}
	for _, f := range orphans {
		if err := os.Remove(filepath.Clean(filepath.Join(m.TempDir(), f.Name))); err == nil {
			deleted++
			freed += f.Size
		}
	}
	if deleted > 0 && m.log != nil {
		m.log.Info("手动清理无根临时文件完成", "deleted", deleted, "freed_bytes", freed)
	}
	return deleted, freed, nil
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
