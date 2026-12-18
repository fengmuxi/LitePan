package upload

import (
	"context"
	"os"
	"path/filepath"
	"testing"
	"time"
)

func TestTempQuotaAdmission(t *testing.T) {
	m := NewManager(Options{})
	m.tempQuotaBytes = 100
	defer m.runCancel()

	st := &taskState{Task: Task{TotalBytes: 60, SourceType: SourceTypeCrossTransfer}}

	m.mu.Lock()
	allowed := m.canAcquireSlotLocked(queueSlotDownload, st, st.TotalBytes)
	m.mu.Unlock()
	if !allowed {
		t.Fatal("60 within 100 quota should be allowed")
	}

	m.mu.Lock()
	m.acquireSlotLocked(queueSlotDownload, st, st.TotalBytes)
	m.mu.Unlock()
	if got := m.tempReservedBytes; got != 60 {
		t.Fatalf("reserved=%d, want 60", got)
	}
	if got := st.tempReserved; got != 60 {
		t.Fatalf("task reserved=%d, want 60", got)
	}

	m.mu.Lock()
	blocked := m.canAcquireSlotLocked(queueSlotDownload, &taskState{Task: Task{TotalBytes: 50}}, 50)
	m.mu.Unlock()
	if blocked {
		t.Fatal("50 with only 40 left should be blocked")
	}

	// 重试同一任务：已预扣的部分不应重复计算。
	m.mu.Lock()
	retryAllowed := m.canAcquireSlotLocked(queueSlotDownload, st, st.TotalBytes)
	m.mu.Unlock()
	if !retryAllowed {
		t.Fatal("retry of already-reserved task should be allowed")
	}
}

func TestTempQuotaSingleOversizedFile(t *testing.T) {
	m := NewManager(Options{})
	m.tempQuotaBytes = 100
	defer m.runCancel()

	m.mu.Lock()
	allowed := m.canAcquireSlotLocked(queueSlotDownload, &taskState{Task: Task{TotalBytes: 500}}, 500)
	m.mu.Unlock()
	if !allowed {
		t.Fatal("single oversized file should be allowed to avoid permanent stall")
	}
}

func TestTempQuotaDisabled(t *testing.T) {
	m := NewManager(Options{})
	m.tempQuotaBytes = 0
	defer m.runCancel()

	m.mu.Lock()
	m.acquireSlotLocked(queueSlotDownload, &taskState{}, 1<<40)
	allowed := m.canAcquireSlotLocked(queueSlotDownload, &taskState{Task: Task{TotalBytes: 1 << 40}}, 1<<40)
	m.mu.Unlock()
	if !allowed {
		t.Fatal("quota 0 means unlimited")
	}
	if got := m.tempReservedBytes; got != 0 {
		t.Fatalf("unlimited mode should not reserve, got %d", got)
	}
}

func TestReleaseTaskTempBytes(t *testing.T) {
	m := NewManager(Options{})
	m.tempQuotaBytes = 100
	defer m.runCancel()

	st := &taskState{Task: Task{TaskID: "t1", TotalBytes: 60, SourceType: SourceTypeCrossTransfer}}
	m.tasks["t1"] = st
	m.mu.Lock()
	m.acquireSlotLocked(queueSlotDownload, st, st.TotalBytes)
	m.mu.Unlock()

	m.releaseTaskTempBytes("t1")
	if got := m.tempReservedBytes; got != 0 {
		t.Fatalf("reserved after release=%d, want 0", got)
	}
	if got := st.tempReserved; got != 0 {
		t.Fatalf("task reserved after release=%d, want 0", got)
	}

	// 重复释放安全。
	m.releaseTaskTempBytes("t1")
	if got := m.tempReservedBytes; got != 0 {
		t.Fatalf("double release should be safe, got %d", got)
	}
}

func TestCleanupExpiredFailedTemp(t *testing.T) {
	dir := t.TempDir()
	m := NewManager(Options{DataDir: dir})
	defer m.runCancel()

	tempDir := filepath.Join(dir, "upload_tasks")
	_ = os.MkdirAll(tempDir, 0o755)
	oldPath := filepath.Join(tempDir, "old.bin")
	if err := os.WriteFile(oldPath, []byte("123456"), 0o644); err != nil {
		t.Fatal(err)
	}
	freshPath := filepath.Join(tempDir, "fresh.bin")
	if err := os.WriteFile(freshPath, []byte("abcdef"), 0o644); err != nil {
		t.Fatal(err)
	}
	pausedPath := filepath.Join(tempDir, "paused.bin")
	if err := os.WriteFile(pausedPath, []byte("xyz"), 0o644); err != nil {
		t.Fatal(err)
	}

	oldTime := time.Now().Add(-10 * 24 * time.Hour)
	now := time.Now()
	m.tasks["old"] = &taskState{
		Task:         Task{TaskID: "old", Status: StatusFailed, TotalBytes: 6, UpdatedAt: timeToFloat(oldTime), SourceType: SourceTypeCrossTransfer},
		localPath:    oldPath,
		tempReserved: 6,
	}
	m.tasks["fresh"] = &taskState{
		Task:      Task{TaskID: "fresh", Status: StatusFailed, TotalBytes: 6, UpdatedAt: timeToFloat(now), SourceType: SourceTypeCrossTransfer},
		localPath: freshPath,
	}
	m.tasks["paused"] = &taskState{
		Task:      Task{TaskID: "paused", Status: StatusPaused, TotalBytes: 3, UpdatedAt: timeToFloat(oldTime), SourceType: SourceTypeCrossTransfer},
		localPath: pausedPath,
	}
	m.tempReservedBytes = 9

	n := m.CleanupExpiredFailedTemp(context.Background(), 7*24*time.Hour)
	if n != 1 {
		t.Fatalf("cleaned=%d, want 1", n)
	}
	if _, err := os.Stat(oldPath); !os.IsNotExist(err) {
		t.Fatalf("old temp file should be removed, err=%v", err)
	}
	if _, err := os.Stat(freshPath); err != nil {
		t.Fatalf("fresh temp file should be kept, err=%v", err)
	}
	if _, err := os.Stat(pausedPath); err != nil {
		t.Fatalf("paused temp file should be kept, err=%v", err)
	}
	if got := m.tempReservedBytes; got != 3 {
		t.Fatalf("reserved after cleanup=%d, want 3", got)
	}
}

func TestCalibrateTempReserved(t *testing.T) {
	dir := t.TempDir()
	m := NewManager(Options{DataDir: dir})
	m.tempQuotaBytes = 1000
	defer m.runCancel()

	tempDir := filepath.Join(dir, "upload_tasks")
	_ = os.MkdirAll(tempDir, 0o755)
	path := filepath.Join(tempDir, "partial.bin")
	if err := os.WriteFile(path, []byte("12345"), 0o644); err != nil {
		t.Fatal(err)
	}
	m.tasks["t"] = &taskState{
		Task:      Task{TaskID: "t", Status: StatusPaused, TotalBytes: 100, SourceType: SourceTypeCrossTransfer},
		localPath: path,
	}

	m.calibrateTempReserved()
	if got := m.tempReservedBytes; got != 5 {
		t.Fatalf("calibrated reserved=%d, want actual file size 5", got)
	}
	if got := m.tasks["t"].tempReserved; got != 5 {
		t.Fatalf("task reserved=%d, want 5", got)
	}
}

// 用户源文件绝不能被过期回收，也不能计入配额：server_local 的 localPath
// 指向用户指定的本机文件，删除等同于数据丢失（与 delete.go 的 keep 语义一致）。
func TestExpiredCleanupNeverTouchesUserSourceFiles(t *testing.T) {
	dir := t.TempDir()
	m := NewManager(Options{DataDir: dir})
	defer m.runCancel()

	userFile := filepath.Join(dir, "user-source.mkv")  // 故意放 dataDir 根：server_local 源文件不在 upload_tasks 下
	if err := os.WriteFile(userFile, []byte("USER DATA"), 0o644); err != nil {
		t.Fatal(err)
	}
	relayFile := filepath.Join(dir, "upload_tasks", "relay.bin")
	_ = os.MkdirAll(filepath.Dir(relayFile), 0o755)
	if err := os.WriteFile(relayFile, []byte("relay"), 0o644); err != nil {
		t.Fatal(err)
	}
	old := time.Now().Add(-30 * 24 * time.Hour)
	m.tasks["user"] = &taskState{
		Task:      Task{TaskID: "user", Status: StatusFailed, TotalBytes: 9, UpdatedAt: timeToFloat(old), SourceType: SourceTypeServerLocal},
		localPath: userFile,
	}
	m.tasks["relay"] = &taskState{
		Task:      Task{TaskID: "relay", Status: StatusFailed, TotalBytes: 5, UpdatedAt: timeToFloat(old), SourceType: SourceTypeCrossTransfer},
		localPath: relayFile,
	}

	if n := m.CleanupExpiredFailedTemp(context.Background(), 7*24*time.Hour); n != 1 {
		t.Fatalf("cleaned=%d, want 1 (relay only)", n)
	}
	if _, err := os.Stat(userFile); err != nil {
		t.Fatalf("user source file must never be removed, err=%v", err)
	}
	if _, err := os.Stat(relayFile); !os.IsNotExist(err) {
		t.Fatalf("relay temp file should be removed, err=%v", err)
	}

	// 校准同样只统计跨盘中转文件，否则用户源文件大小会虚占配额。
	m.calibrateTempReserved()
	if got := m.tempReservedBytes; got != 0 {
		t.Fatalf("calibrated reserved=%d, want 0 (relay file removed, user file excluded)", got)
	}
}

func timeToFloat(t time.Time) float64 {
	return float64(t.UnixNano()) / 1e9
}

// 回归：跨盘任务失败/取消后，中转文件默认仍留在磁盘（保留 7 天供续传）。
// 若进入终态就立刻清零预扣，TempUsage 会低于真实磁盘占用，准入判断持续放行
// 新下载任务，最终磁盘占用远超配置上限。文件在磁盘，配额就必须继续计入。
func TestFailedTaskWithTempFileKeepsReservation(t *testing.T) {
	dir := t.TempDir()
	m := NewManager(Options{DataDir: dir})
	defer m.runCancel()

	tempDir := filepath.Join(dir, "upload_tasks")
	_ = os.MkdirAll(tempDir, 0o755)
	localPath := filepath.Join(tempDir, "failed.bin")
	if err := os.WriteFile(localPath, []byte("123456"), 0o644); err != nil {
		t.Fatal(err)
	}

	m.tasks["t"] = &taskState{
		Task: Task{
			TaskID: "t", Status: StatusFailed, Phase: PhaseUploading,
			TotalBytes: 6, SourceType: SourceTypeCrossTransfer,
		},
		localPath:    localPath,
		tempReserved: 6,
	}
	m.tempReservedBytes = 6
	m.tempQuotaBytes = 10

	// 终态但文件仍在：不得提前释放。
	if released := m.releaseTaskTempBytesIfTerminal("t"); released {
		t.Fatal("终态但文件仍在磁盘，不应释放配额")
	}
	if got := m.tempReservedBytes; got != 6 {
		t.Fatalf("reserved=%d, want 6（文件仍占磁盘）", got)
	}
	// 配额如实计入 → 准入判断据此拦截超额下载。
	if m.canReserveTempBytesLocked(5, 0) {
		t.Fatal("已占 6/10，再预扣 5 会到 11，应被拒绝")
	}
	if !m.canReserveTempBytesLocked(4, 0) {
		t.Fatal("已占 6/10，再预扣 4 正好到 10，应允许")
	}

	// 文件被真正删除（用户删除任务 / 过期清理）后，配额才释放。
	_ = os.Remove(localPath)
	m.releaseTaskTempBytes("t")
	if got := m.tempReservedBytes; got != 0 {
		t.Fatalf("reserved=%d, want 0", got)
	}
}

// 回归：前置校验阶段就失败（无中转文件）的任务，必须照常释放预扣，
// 否则这类任务会让配额永久虚占，后续下载在 runCond.Wait() 永久等待。
func TestFailedTaskWithoutTempFileReleasesReservation(t *testing.T) {
	m := NewManager(Options{})
	seedTask(m, "t", taskState{
		Task:         Task{TaskID: "t", Status: StatusRunning, Phase: PhaseDownloading, SourceType: SourceTypeCrossTransfer},
		tempReserved: 4096,
	})
	m.tempReservedBytes = 4096

	m.failTask("t", "播放服务未就绪")

	if status, _, reserved := taskFields(m, "t"); status != StatusFailed {
		t.Fatalf("status=%s, want failed", status)
	} else if reserved != 0 || m.tempReservedBytes != 0 {
		t.Fatalf("无临时文件的失败任务必须释放配额: task=%d manager=%d", reserved, m.tempReservedBytes)
	}
}

// 回归：断点检查点是续传所必需的，即便主体文件暂不存在，也代表有中转数据占用磁盘。
func TestCheckpointFileKeepsReservation(t *testing.T) {
	dir := t.TempDir()
	m := NewManager(Options{DataDir: dir})
	defer m.runCancel()

	tempDir := filepath.Join(dir, "upload_tasks")
	_ = os.MkdirAll(tempDir, 0o755)
	base := filepath.Join(tempDir, "partial.bin")
	if err := os.WriteFile(base+".download", []byte("2048"), 0o644); err != nil {
		t.Fatal(err)
	}

	st := &taskState{
		Task:         Task{TaskID: "t", Status: StatusFailed, SourceType: SourceTypeCrossTransfer},
		localPath:    base,
		tempReserved: 4096,
	}
	if !m.crossTransferTempFileExists(st) {
		t.Fatal("检查点文件存在，应视为有中转文件占用磁盘")
	}
	if released := m.releaseTaskTempBytesIfTerminal("t"); released {
		t.Fatal("检查点仍在，不应释放配额")
	}
}

// 用户源文件（server_local）即便同名也不得被当作中转文件占用。
func TestServerLocalSourceNeverCountsAsTemp(t *testing.T) {
	dir := t.TempDir()
	m := NewManager(Options{DataDir: dir})
	defer m.runCancel()

	userFile := filepath.Join(dir, "my-movie.mkv")
	if err := os.WriteFile(userFile, []byte("USER DATA"), 0o644); err != nil {
		t.Fatal(err)
	}
	st := &taskState{
		Task:      Task{TaskID: "t", SourceType: SourceTypeServerLocal},
		localPath: userFile,
	}
	if m.crossTransferTempFileExists(st) {
		t.Fatal("用户源文件不得计入跨盘临时占用")
	}
}
