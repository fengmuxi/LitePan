package upload

import (
	"context"
	"testing"
)

// 回归：任务卡死类缺陷。
// 1) 跨盘下载完成转上传时 ctx 已取消，状态必须继续前进，不能停在 running 成为僵尸；
// 2) 失败/取消任务必须释放临时空间预扣，否则后续下载任务在 runCond.Wait() 永久等待；
// 3) 用户暂停期间收到旧 worker 的取消收尾，不得覆盖已继续(pending)的状态。

func taskFields(m *Manager, id string) (status, phase string, reserved int64) {
	m.mu.Lock()
	defer m.mu.Unlock()
	st, ok := m.tasks[id]
	if !ok {
		return "", "", 0
	}
	return st.Status, st.Phase, st.tempReserved
}

func TestDownloadCompleteTransitionsEvenWhenCanceled(t *testing.T) {
	m := NewManager(Options{})
	seedTask(m, "t1", taskState{Task: Task{TaskID: "t1", Status: StatusRunning, Phase: PhaseDownloading}})

	// ctx 已取消（暂停/停止竞态），下载仍真实完成 → 状态机必须推进。
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	m.finishCrossTransferDownloadSuccess(ctx, "t1", 1000, 1000)

	status, phase, _ := taskFields(m, "t1")
	if status != StatusPending {
		t.Fatalf("status=%s, want pending（僵尸 running 会导致无法 Resume）", status)
	}
	if phase != PhaseUploading {
		t.Fatalf("phase=%s, want uploading", phase)
	}
}

func TestDownloadCompleteRespectsPauseIntent(t *testing.T) {
	m := NewManager(Options{})
	// 用户在创建目标目录期间点了暂停：状态已 paused、cancelMode=pause。
	seedTask(m, "t1", taskState{Task: Task{TaskID: "t1", Status: StatusPaused, Phase: PhaseDownloading}, cancelMode: "pause"})

	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	m.finishCrossTransferDownloadSuccess(ctx, "t1", 1000, 1000)

	status, phase, _ := taskFields(m, "t1")
	if status != StatusPaused {
		t.Fatalf("用户已暂停却被覆盖为 %s", status)
	}
	if phase != PhaseUploading || status == StatusPaused {
		// phase 必须前进，这样用户继续时从上传阶段开始，不会重复下载。
		if phase != PhaseUploading {
			t.Fatalf("phase=%s, want uploading（暂停也应记录下载完成）", phase)
		}
	}
}

func TestFailureReleasesTempReservation(t *testing.T) {
	m := NewManager(Options{})
	seedTask(m, "t1", taskState{
		Task:         Task{TaskID: "t1", Status: StatusRunning, Phase: PhaseUploading},
		tempReserved: 4096,
	})
	m.tempReservedBytes = 4096

	m.failTask("t1", "上传失败")

	status, _, reserved := taskFields(m, "t1")
	if status != StatusFailed {
		t.Fatalf("status=%s, want failed", status)
	}
	if reserved != 0 || m.tempReservedBytes != 0 {
		t.Fatalf("配额未释放: task=%d manager=%d", reserved, m.tempReservedBytes)
	}
}

func TestPausedTaskKeepsTempReservation(t *testing.T) {
	m := NewManager(Options{})
	seedTask(m, "t1", taskState{
		Task:         Task{TaskID: "t1", Status: StatusPaused, Phase: PhaseDownloading},
		tempReserved: 4096,
	})
	m.tempReservedBytes = 4096

	// 暂停不是终态：文件还在，恢复后继续用，配额不能被释放。
	if released := m.releaseTaskTempBytesIfTerminal("t1"); released {
		t.Fatal("暂停任务不应释放配额")
	}
	_, _, reserved := taskFields(m, "t1")
	if reserved != 4096 || m.tempReservedBytes != 4096 {
		t.Fatalf("暂停任务配额被误释放: task=%d manager=%d", reserved, m.tempReservedBytes)
	}
}

func TestCancelReleasesTempReservation(t *testing.T) {
	m := NewManager(Options{})
	seedTask(m, "t1", taskState{
		Task:         Task{TaskID: "t1", Status: StatusRunning, Phase: PhaseDownloading},
		tempReserved: 2048,
	})
	m.tempReservedBytes = 2048

	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	m.finishCrossTransferDownloadError(ctx, "t1", "context canceled")

	status, _, reserved := taskFields(m, "t1")
	if status != StatusCanceled {
		t.Fatalf("status=%s, want canceled", status)
	}
	if reserved != 0 || m.tempReservedBytes != 0 {
		t.Fatalf("取消后配额未释放: task=%d manager=%d", reserved, m.tempReservedBytes)
	}
}

// 用户暂停后立刻继续：旧 worker 的取消收尾不能把 pending 改回 paused，
// 否则任务会"停住"，表现为卡死。
func TestStalePauseFinalizerDoesNotOverrideResume(t *testing.T) {
	m := NewManager(Options{})
	seedTask(m, "t1", taskState{
		Task:       Task{TaskID: "t1", Status: StatusPending, Phase: PhaseUploading},
		cancelMode: "", // Resume 已清空
	})

	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	m.finishCrossTransferDownloadError(ctx, "t1", "context canceled")

	status, _, _ := taskFields(m, "t1")
	if status != StatusPending {
		t.Fatalf("旧收尾覆盖了继续操作: status=%s, want pending", status)
	}
}
