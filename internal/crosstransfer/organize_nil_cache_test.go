package crosstransfer

import (
	"context"
	"testing"

	"litepan/internal/core/driverexec"
	"litepan/internal/file"
)

// 回归：TransferOne（整理任务单文件跨盘）路径此前没有初始化 nameCache，
// 在 conflict=skip 时 targetNameExists 对 nil map 赋值导致 panic，
// 进而使整理任务卡在 running（定时器也无法再次触发）。

func TestTargetNameExistsWithNilCache(t *testing.T) {
	drv := newCleanupDriver()
	exec := driverexec.New(cleanupProvider{drv: drv}, nil)
	files := file.NewService(exec, nil, nil, nil, nil, nil)
	s := &Service{files: files}

	got, err := s.targetNameExists(context.Background(), 1, "folder", "a.mkv", nil)
	if err != nil {
		t.Fatalf("targetNameExists err=%v", err)
	}
	if got {
		t.Fatal("空列目录结果不应命中同名")
	}
}
