package upload

import (
	"os"
	"path/filepath"
	"testing"
)

// 手动清理必须只删无根文件：任务引用的临时文件与上传请求刚落盘、
// 尚未绑定任务时由 TempRegistry 保护的文件都不能被误删。
func TestScanAndCleanupOrphanTempFiles(t *testing.T) {
	m := NewManager(Options{DataDir: t.TempDir()})
	dir := m.TempDir()
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatal(err)
	}

	orphan := filepath.Join(dir, "orphan.bin")
	active := filepath.Join(dir, "active.bin")
	tracked := filepath.Join(dir, "tracked.bin")
	const orphanSize = 1234
	for path, size := range map[string]int64{
		orphan:  orphanSize,
		active:  10,
		tracked: 20,
	} {
		if err := os.WriteFile(path, make([]byte, size), 0o644); err != nil {
			t.Fatal(err)
		}
	}

	// active 由任务记录保护；tracked 模拟上传请求落盘到任务创建之间的窗口。
	m.mu.Lock()
	m.tasks["t1"] = &taskState{Task: Task{TaskID: "t1"}, localPath: active}
	m.mu.Unlock()
	untrack := m.tempRegistry.Track(tracked)
	defer untrack()

	report, err := m.ScanOrphanTempFiles()
	if err != nil {
		t.Fatal(err)
	}
	if report.Count != 1 || report.Bytes != orphanSize {
		t.Fatalf("预览报告 count=%d bytes=%d, want 1/%d", report.Count, report.Bytes, orphanSize)
	}
	if len(report.Files) != 1 || report.Files[0].Name != "orphan.bin" {
		t.Fatalf("预览文件列表 = %+v, want [orphan.bin]", report.Files)
	}

	deleted, freed, err := m.CleanupOrphanTempFilesNow()
	if err != nil {
		t.Fatal(err)
	}
	if deleted != 1 || freed != orphanSize {
		t.Fatalf("清理结果 deleted=%d freed=%d, want 1/%d", deleted, freed, orphanSize)
	}
	for _, path := range []string{orphan} {
		if _, err := os.Stat(path); !os.IsNotExist(err) {
			t.Fatalf("无根文件 %s 未被删除", path)
		}
	}
	for _, path := range []string{active, tracked} {
		if _, err := os.Stat(path); err != nil {
			t.Fatalf("受保护文件 %s 被误删: %v", path, err)
		}
	}

	// 再次清理应为空（幂等）。
	report, err = m.ScanOrphanTempFiles()
	if err != nil || report.Count != 0 {
		t.Fatalf("清理后仍有孤儿: report=%+v err=%v", report, err)
	}
}

func TestTempRegistryNilSafe(t *testing.T) {
	var r *TempRegistry
	untrack := r.Track("anything")
	if untrack == nil {
		t.Fatal("nil registry 应返回非空 untrack")
	}
	untrack()
	if r.Snapshot() != nil {
		t.Fatal("nil registry 的 Snapshot 应为 nil")
	}
}
