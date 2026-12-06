package executor

import (
	"testing"

	"litepan/internal/mediaorganize/moplan"
)

// 用户停止任务时 finishAction 不得 panic：此前 panic 会穿透 startRunner 的
// 裸 goroutine 直接终止进程，重启后任务状态残留"执行中"且面板日志被清空。
func TestFinishActionStoppedDoesNotPanic(t *testing.T) {
	e := &Executor{log: func(string) {}}
	action := &moplan.PlanAction{ID: "a1", Status: "running"}

	e.finishAction(action, ErrStopped, "relocate")

	if action.Status != "skipped" {
		t.Fatalf("停止动作 status=%q, want skipped", action.Status)
	}
	if action.Error != "任务已停止" {
		t.Fatalf("停止动作 error=%q, want 任务已停止", action.Error)
	}
	if action.ExecutedAt == "" {
		t.Fatal("停止动作也应记录 ExecutedAt")
	}
}
