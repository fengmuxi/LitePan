package upload

import (
	"context"
	"strings"
	"testing"
)

// 回归：暂停请求（Pause 先置 paused、cancel 尚未传播）与 worker 真实错误
// 并发时，收尾逻辑不得把已暂停的任务覆盖成失败/取消——否则跨盘下载暂停
// 会"有概率进入失败队列"。

func seedTask(m *Manager, id string, st taskState) {
	m.mu.Lock()
	m.tasks[id] = &st
	m.mu.Unlock()
}

func taskStatus(m *Manager, id string) (string, string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	st, ok := m.tasks[id]
	if !ok {
		return "", ""
	}
	return st.Status, st.cancelMode
}

func TestFailTaskKeepsPausedState(t *testing.T) {
	m := NewManager(Options{})
	seedTask(m, "t1", taskState{Task: Task{TaskID: "t1", Status: StatusPaused}, cancelMode: "pause"})
	m.failTask("t1", "网络错误")
	if status, _ := taskStatus(m, "t1"); status != StatusPaused {
		t.Fatalf("暂停任务被 failTask 覆盖为 %s，应保持 paused", status)
	}

	seedTask(m, "t2", taskState{Task: Task{TaskID: "t2", Status: StatusRunning}})
	m.failTask("t2", "网络错误")
	if status, _ := taskStatus(m, "t2"); status != StatusFailed {
		t.Fatalf("运行中任务失败收尾后 status=%s, want failed", status)
	}

	seedTask(m, "t3", taskState{Task: Task{TaskID: "t3", Status: StatusSuccess}})
	m.failTask("t3", "网络错误")
	if status, _ := taskStatus(m, "t3"); status != StatusSuccess {
		t.Fatalf("终态任务被 failTask 覆盖为 %s", status)
	}
}

func TestFinishCrossTransferDownloadErrorKeepsPaused(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	cancel()

	m := NewManager(Options{})
	// 暂停竞态：Pause 已置 paused + mode=pause，worker 携带取消错误到达。
	seedTask(m, "t1", taskState{Task: Task{TaskID: "t1", Status: StatusPaused}, cancelMode: "pause"})
	m.finishCrossTransferDownloadError(ctx, "t1", "context canceled")
	if status, _ := taskStatus(m, "t1"); status != StatusPaused {
		t.Fatalf("取消收尾覆盖了暂停态：status=%s, want paused", status)
	}

	// 暂停后立即继续：状态已回 pending（用户接管），旧 worker 的取消收尾必须忽略。
	seedTask(m, "t2", taskState{Task: Task{TaskID: "t2", Status: StatusPending}, cancelMode: ""})
	m.finishCrossTransferDownloadError(ctx, "t2", "context canceled")
	if status, mode := taskStatus(m, "t2"); status != StatusPending || mode != "" {
		t.Fatalf("重新排队任务被取消收尾覆盖：status=%s mode=%s, want pending/空", status, mode)
	}

	// 运行中被删除/系统停止取消：允许标记取消。
	seedTask(m, "t3", taskState{Task: Task{TaskID: "t3", Status: StatusRunning}, cancelMode: ""})
	m.finishCrossTransferDownloadError(ctx, "t3", "context canceled")
	if status, _ := taskStatus(m, "t3"); status != StatusCanceled {
		t.Fatalf("运行中任务取消收尾 status=%s, want canceled", status)
	}
}

func TestFinishCrossTransferDownloadErrorRealFailure(t *testing.T) {
	m := NewManager(Options{})
	// 真实错误与暂停并发（cancel 尚未传播，ctx 未取消）：不得覆盖 paused。
	seedTask(m, "t1", taskState{Task: Task{TaskID: "t1", Status: StatusPaused}, cancelMode: "pause"})
	m.finishCrossTransferDownloadError(context.Background(), "t1", "HTTP 500")
	if status, _ := taskStatus(m, "t1"); status != StatusPaused {
		t.Fatalf("真实错误覆盖了暂停态：status=%s, want paused", status)
	}

	// 正常运行中的真实错误：标记失败。
	seedTask(m, "t2", taskState{Task: Task{TaskID: "t2", Status: StatusRunning}})
	m.finishCrossTransferDownloadError(context.Background(), "t2", "HTTP 500")
	status, mode := taskStatus(m, "t2")
	if status != StatusFailed {
		t.Fatalf("运行中任务真实失败 status=%s, want failed", status)
	}
	if !strings.Contains(mode, "") {
		t.Fatalf("cancelMode 不应被收尾修改：%q", mode)
	}
}

// 进度回报是终态写入的隐形前置步骤（worker 收尾前会先调 updateDownloadProgress
// 写"源盘下载已停止"）：它不得把已暂停的任务复活成 running，否则随后的取消
// 收尾会看到"运行中"而误判为已取消——表现为"暂停后任务全部变成已取消"。
func TestProgressEmittersKeepPaused(t *testing.T) {
	m := NewManager(Options{DataDir: t.TempDir()})
	seedTask(m, "t1", taskState{
		Task: Task{TaskID: "t1", Status: StatusPaused, TotalBytes: 1000, DownloadedBytes: 400},
		cancelMode: "pause",
	})
	m.updateDownloadProgress("t1", 500, 1000, "源盘下载已停止", 0)
	if status, _ := taskStatus(m, "t1"); status != StatusPaused {
		t.Fatalf("下载进度回报复活了暂停态：status=%s, want paused", status)
	}
	m.updateProgress("t1", 500, 1000, "正在上传到网盘")
	if status, _ := taskStatus(m, "t1"); status != StatusPaused {
		t.Fatalf("上传进度回报复活了暂停态：status=%s, want paused", status)
	}

	// 运行中任务进度回报照常工作。
	seedTask(m, "t2", taskState{Task: Task{TaskID: "t2", Status: StatusRunning, TotalBytes: 1000}})
	m.updateDownloadProgress("t2", 600, 1000, "正在从源盘下载", 1024)
	if status, _ := taskStatus(m, "t2"); status != StatusRunning {
		t.Fatalf("运行中任务进度回报后 status=%s, want running", status)
	}
}

// 端到端复现：暂停 → 收尾路径上的进度回报 → 取消收尾。修复前该序列会把
// 任务打成 canceled（进度回报先复活成 running，取消守卫随即合法命中）。
func TestPauseFinishAfterProgressCallbackStaysPaused(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	cancel()

	m := NewManager(Options{DataDir: t.TempDir()})
	seedTask(m, "t1", taskState{
		Task: Task{TaskID: "t1", Status: StatusPaused, TotalBytes: 1000, DownloadedBytes: 400},
		cancelMode: "pause",
	})
	// 真实 worker 收尾序列：先报一次停止进度，再走取消收尾。
	m.updateDownloadProgress("t1", 400, 1000, "源盘下载已停止", 0)
	m.finishCrossTransferDownloadError(ctx, "t1", "context canceled")
	if status, mode := taskStatus(m, "t1"); status != StatusPaused || mode != "pause" {
		t.Fatalf("暂停任务经进度回报+取消收尾后 status=%s mode=%s, want paused/pause", status, mode)
	}
}
