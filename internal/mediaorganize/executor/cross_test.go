package executor_test

import (
	"context"
	"errors"
	"strings"
	"testing"

	"litepan/internal/domain"
	"litepan/internal/mediaorganize/executor"
	"litepan/internal/mediaorganize/moplan"
)

const (
	srcAccount = int64(1)
	dstAccount = int64(2)
)

type mockCrossTransfer struct {
	oneResults []executor.TransferOutcome
	oneErrs    []error
	oneCalls   []executor.TransferOneRequest

	dirStats  executor.TransferDirStats
	dirErr    error
	dirCalls  []executor.TransferDirRequest
	oneCursor int
	dirCursor int
}

func (m *mockCrossTransfer) TransferOne(_ context.Context, in executor.TransferOneRequest) (executor.TransferOutcome, error) {
	m.oneCalls = append(m.oneCalls, in)
	idx := m.oneCursor
	m.oneCursor++
	if idx < len(m.oneErrs) && m.oneErrs[idx] != nil {
		return executor.TransferOutcome{}, m.oneErrs[idx]
	}
	if idx < len(m.oneResults) {
		return m.oneResults[idx], nil
	}
	return executor.TransferOutcome{Mode: "rapid", FileID: "dst-" + in.SourceFileID}, nil
}

func (m *mockCrossTransfer) TransferDir(_ context.Context, in executor.TransferDirRequest) (executor.TransferDirStats, error) {
	m.dirCalls = append(m.dirCalls, in)
	if m.dirErr != nil {
		return executor.TransferDirStats{}, m.dirErr
	}
	return m.dirStats, nil
}

func crossPlan(actions ...moplan.PlanAction) *moplan.Plan {
	return &moplan.Plan{
		TaskID:          "t1",
		TargetRootID:    "dst-root",
		TargetParentID:  "src-scan-root",
		TargetAccountID: dstAccount,
		Actions:         actions,
	}
}

func newCrossExecutor(t *testing.T, fs *mockExecFS, plan *moplan.Plan, xfer executor.CrossTransfer, deleteSource bool) *executor.Executor {
	t.Helper()
	return executor.New(t.Context(), fs, plan, srcAccount, false, nil, nil,
		executor.WithCrossTransfer(dstAccount, xfer, deleteSource))
}

func TestCrossRelocateRapid(t *testing.T) {
	source := domain.FileItem{ID: "f1", Name: "old.mkv", Size: 1024}
	fs := &mockExecFS{dirs: map[string][]domain.FileItem{
		"src-dir": {source},
	}}
	xfer := &mockCrossTransfer{}
	plan := crossPlan(moplan.PlanAction{
		ID: "a1", Kind: moplan.ActionKindRelocate, SourceID: "f1", SourceName: "old.mkv",
		SourceParentID: "src-dir", TargetParentID: "dst-parent", TargetName: "new.mkv",
	})
	result, err := newCrossExecutor(t, fs, plan, xfer, true).Apply()
	if err != nil {
		t.Fatalf("Apply: %v", err)
	}
	if got := plan.Actions[0].Status; got != "done" {
		t.Fatalf("status=%s, want done", got)
	}
	if got := plan.Actions[0].ResolvedID; got != "dst-f1" {
		t.Fatalf("resolved=%s, want dst-f1", got)
	}
	if len(xfer.oneCalls) != 1 {
		t.Fatalf("TransferOne calls=%d, want 1", len(xfer.oneCalls))
	}
	call := xfer.oneCalls[0]
	if call.SourceAccountID != srcAccount || call.TargetAccountID != dstAccount {
		t.Fatalf("accounts: src=%d dst=%d", call.SourceAccountID, call.TargetAccountID)
	}
	if !call.DeleteSource {
		t.Fatal("DeleteSource should be true")
	}
	if call.TargetName != "new.mkv" || call.TargetParentID != "dst-parent" {
		t.Fatalf("target=%s@%s", call.TargetName, call.TargetParentID)
	}
	_ = result
}

func TestCrossRelocateRelayQueued(t *testing.T) {
	source := domain.FileItem{ID: "f1", Name: "old.mkv", Size: 1024}
	fs := &mockExecFS{dirs: map[string][]domain.FileItem{
		"src-dir": {source},
	}}
	xfer := &mockCrossTransfer{oneResults: []executor.TransferOutcome{{Mode: "relay", RelayTaskID: "relay-1"}}}
	plan := crossPlan(moplan.PlanAction{
		ID: "a1", Kind: moplan.ActionKindRelocate, SourceID: "f1", SourceName: "old.mkv",
		SourceParentID: "src-dir", TargetParentID: "dst-parent", TargetName: "new.mkv",
	})
	ex := newCrossExecutor(t, fs, plan, xfer, true)
	if _, err := ex.Apply(); err != nil {
		t.Fatalf("Apply: %v", err)
	}
	if got := plan.Actions[0].Status; got != "relay_queued" {
		t.Fatalf("status=%s, want relay_queued", got)
	}
	if ids := ex.RelayTaskIDs(); len(ids) != 1 || ids[0] != "relay-1" {
		t.Fatalf("RelayTaskIDs=%v, want [relay-1]", ids)
	}
}

func TestCrossRelayDefersEmptyDirCleanup(t *testing.T) {
	source := domain.FileItem{ID: "f1", Name: "old.mkv", Size: 1024}
	fs := &mockExecFS{dirs: map[string][]domain.FileItem{
		"src-dir":    {source},
		"src-parent": {{ID: "src-dir", Name: "season", IsDir: true}},
	}}
	xfer := &mockCrossTransfer{oneResults: []executor.TransferOutcome{{Mode: "relay"}}}
	plan := crossPlan(
		moplan.PlanAction{
			ID: "a1", Kind: moplan.ActionKindRelocate, SourceID: "f1", SourceName: "old.mkv",
			SourceParentID: "src-dir", TargetParentID: "dst-parent", TargetName: "new.mkv",
		},
		moplan.PlanAction{
			ID: "d1", Kind: moplan.ActionKindDeleteEmptyDir, SourceID: "src-dir",
			SourceName: "season", SourceParentID: "src-parent",
		},
	)
	if _, err := newCrossExecutor(t, fs, plan, xfer, true).Apply(); err != nil {
		t.Fatalf("Apply: %v", err)
	}
	cleanup := plan.Actions[1]
	if cleanup.Status != "skipped" || !strings.Contains(cleanup.Error, "移交传输任务") {
		t.Fatalf("relay 排队时空目录清理应延后，status=%s error=%q", cleanup.Status, cleanup.Error)
	}
	if len(xfer.oneCalls) != 1 {
		t.Fatalf("TransferOne calls=%d, want 1", len(xfer.oneCalls))
	}
	want := []domain.SourceCleanupDir{{ID: "src-dir", ParentID: "src-parent"}}
	if got := xfer.oneCalls[0].SourceCleanupDirs; len(got) != len(want) || got[0] != want[0] {
		t.Fatalf("cleanup dirs=%+v, want %+v", got, want)
	}
}

func TestFinalizeEmptyDirCleanupAfterRelay(t *testing.T) {
	fs := &mockExecFS{dirs: map[string][]domain.FileItem{
		"src-dir":    {{ID: "f1", Name: "old.mkv"}},
		"src-parent": {{ID: "src-dir", Name: "season", IsDir: true}},
		"busy-dir":   {{ID: "f2", Name: "still-here.mkv"}},
	}}
	xfer := &mockCrossTransfer{oneResults: []executor.TransferOutcome{{Mode: "relay", RelayTaskID: "relay-1"}}}
	plan := crossPlan(
		moplan.PlanAction{
			ID: "a1", Kind: moplan.ActionKindRelocate, SourceID: "f1", SourceName: "old.mkv",
			SourceParentID: "src-dir", TargetParentID: "dst-parent", TargetName: "new.mkv",
		},
		moplan.PlanAction{
			ID: "d1", Kind: moplan.ActionKindDeleteEmptyDir, SourceID: "src-dir",
			SourceName: "season", SourceParentID: "src-parent",
		},
		moplan.PlanAction{
			ID: "d2", Kind: moplan.ActionKindDeleteEmptyDir, SourceID: "busy-dir",
			SourceName: "busy", SourceParentID: "busy-parent",
		},
	)
	ex := newCrossExecutor(t, fs, plan, xfer, true)
	if _, err := ex.Apply(); err != nil {
		t.Fatalf("Apply: %v", err)
	}
	// 模拟 relay 上传完成后删源：抽取的目录已空，另一个目录仍有文件。
	fs.dirs["src-dir"] = nil
	if removed := ex.FinalizeEmptyDirCleanup(); removed != 1 {
		t.Fatalf("FinalizeEmptyDirCleanup removed=%d, want 1", removed)
	}
	if got := plan.Actions[1].Status; got != "done" {
		t.Fatalf("empty dir status=%s, want done", got)
	}
	if got := plan.Actions[2].Status; got != "skipped" || !strings.Contains(plan.Actions[2].Error, "目录非空") {
		t.Fatalf("busy dir status=%s error=%q, want skipped/目录非空", got, plan.Actions[2].Error)
	}
}

func TestCrossRelocateSkipAndFail(t *testing.T) {
	source := domain.FileItem{ID: "f1", Name: "old.mkv"}
	fs := &mockExecFS{dirs: map[string][]domain.FileItem{
		"src-dir": {source},
	}}
	xfer := &mockCrossTransfer{
		oneResults: []executor.TransferOutcome{{Mode: "skip"}},
	}
	plan := crossPlan(moplan.PlanAction{
		ID: "a1", Kind: moplan.ActionKindRelocate, SourceID: "f1", SourceName: "old.mkv",
		SourceParentID: "src-dir", TargetParentID: "dst-parent", TargetName: "new.mkv",
	})
	if _, err := newCrossExecutor(t, fs, plan, xfer, true).Apply(); err != nil {
		t.Fatalf("Apply: %v", err)
	}
	if got := plan.Actions[0].Status; got != "skipped" {
		t.Fatalf("status=%s, want skipped", got)
	}

	xferErr := &mockCrossTransfer{oneErrs: []error{errors.New("boom")}}
	planErr := crossPlan(moplan.PlanAction{
		ID: "a1", Kind: moplan.ActionKindRelocate, SourceID: "f1", SourceName: "old.mkv",
		SourceParentID: "src-dir", TargetParentID: "dst-parent", TargetName: "new.mkv",
	})
	if _, err := newCrossExecutor(t, fs, planErr, xferErr, false).Apply(); err != nil {
		t.Fatalf("Apply: %v", err)
	}
	if got := planErr.Actions[0].Status; got != "failed" {
		t.Fatalf("status=%s, want failed", got)
	}
}

func TestCrossEnsureDirUsesTargetAccount(t *testing.T) {
	fs := &mockExecFS{dirs: map[string][]domain.FileItem{}}
	xfer := &mockCrossTransfer{}
	plan := crossPlan(moplan.PlanAction{
		ID: "a1", Kind: moplan.ActionKindEnsureDir,
		TargetParentID: "dst-root", TargetName: "Movie (2020)",
	})
	if _, err := newCrossExecutor(t, fs, plan, xfer, false).Apply(); err != nil {
		t.Fatalf("Apply: %v", err)
	}
	if got := plan.Actions[0].Status; got != "done" {
		t.Fatalf("status=%s, want done", got)
	}
	// mockExecFS 不区分账号；这里验证 ensure_dir 在跨盘模式下未触发 TransferOne。
	if len(xfer.oneCalls) != 0 {
		t.Fatalf("unexpected TransferOne calls: %d", len(xfer.oneCalls))
	}
}

func TestCrossMoveAndRenameDirOutcomes(t *testing.T) {
	makePlan := func() *moplan.Plan {
		return crossPlan(moplan.PlanAction{
			ID: "a1", Kind: moplan.ActionKindMoveAndRenameDir, SourceID: "src-dir", SourceName: "Movie",
			SourceParentID: "src-parent", TargetParentID: "dst-root", TargetName: "Movie (2020)",
		})
	}
	t.Run("全部秒传完成", func(t *testing.T) {
		fs := &mockExecFS{dirs: map[string][]domain.FileItem{}}
		xfer := &mockCrossTransfer{dirStats: executor.TransferDirStats{RapidDone: 3, TargetDirID: "dst-dir"}}
		plan := makePlan()
		if _, err := newCrossExecutor(t, fs, plan, xfer, true).Apply(); err != nil {
			t.Fatalf("Apply: %v", err)
		}
		if got := plan.Actions[0].Status; got != "done" {
			t.Fatalf("status=%s, want done", got)
		}
		if got := plan.Actions[0].ResolvedID; got != "dst-dir" {
			t.Fatalf("resolved=%s, want dst-dir", got)
		}
		if len(xfer.dirCalls) != 1 {
			t.Fatalf("TransferDir calls=%d, want 1", len(xfer.dirCalls))
		}
		if xfer.dirCalls[0].TargetAccountID != dstAccount || xfer.dirCalls[0].SourceAccountID != srcAccount {
			t.Fatalf("accounts: src=%d dst=%d", xfer.dirCalls[0].SourceAccountID, xfer.dirCalls[0].TargetAccountID)
		}
	})
	t.Run("存在排队普传", func(t *testing.T) {
		fs := &mockExecFS{dirs: map[string][]domain.FileItem{}}
		xfer := &mockCrossTransfer{dirStats: executor.TransferDirStats{
			RapidDone: 1, RelayQueued: 2, RelayTaskIDs: []string{"relay-1", "relay-2"}, TargetDirID: "dst-dir",
		}}
		plan := makePlan()
		ex := newCrossExecutor(t, fs, plan, xfer, true)
		if _, err := ex.Apply(); err != nil {
			t.Fatalf("Apply: %v", err)
		}
		if got := plan.Actions[0].Status; got != "relay_queued" {
			t.Fatalf("status=%s, want relay_queued", got)
		}
		if ids := ex.RelayTaskIDs(); len(ids) != 2 || ids[0] != "relay-1" || ids[1] != "relay-2" {
			t.Fatalf("RelayTaskIDs=%v, want [relay-1 relay-2]", ids)
		}
	})
	t.Run("目标已存在同名目录", func(t *testing.T) {
		fs := &mockExecFS{dirs: map[string][]domain.FileItem{
			"dst-root": {{ID: "dst-existing", Name: "Movie (2020)", IsDir: true}},
		}}
		xfer := &mockCrossTransfer{}
		plan := makePlan()
		if _, err := newCrossExecutor(t, fs, plan, xfer, true).Apply(); err != nil {
			t.Fatalf("Apply: %v", err)
		}
		if got := plan.Actions[0].Status; got != "done" {
			t.Fatalf("status=%s, want done", got)
		}
		if got := plan.Actions[0].ResolvedID; got != "dst-existing" {
			t.Fatalf("resolved=%s, want dst-existing", got)
		}
		if len(xfer.dirCalls) != 0 {
			t.Fatalf("TransferDir should not be called, got %d", len(xfer.dirCalls))
		}
	})
}

func TestSameAccountPlanIgnoresCrossTransfer(t *testing.T) {
	// 目标账号与源账号相同（或未配置）时必须走同盘 MoveFiles 路径。
	source := domain.FileItem{ID: "f1", Name: "old.mkv"}
	fs := &mockExecFS{dirs: map[string][]domain.FileItem{
		"src-dir": {source},
		"dst-dir": {},
	}}
	xfer := &mockCrossTransfer{}
	sameAccount := int64(srcAccount)
	plan := &moplan.Plan{
		TaskID:          "t1",
		TargetAccountID: sameAccount,
		Actions: []moplan.PlanAction{{
			ID: "a1", Kind: moplan.ActionKindRelocate, SourceID: "f1", SourceName: "old.mkv",
			SourceParentID: "src-dir", TargetParentID: "dst-dir", TargetName: "old.mkv",
		}},
	}
	if _, err := executor.New(t.Context(), fs, plan, srcAccount, false, nil, nil,
		executor.WithCrossTransfer(sameAccount, xfer, true)).Apply(); err != nil {
		t.Fatalf("Apply: %v", err)
	}
	if got := plan.Actions[0].Status; got != "done" {
		t.Fatalf("status=%s, want done", got)
	}
	if len(xfer.oneCalls) != 0 {
		t.Fatalf("same-account plan must not use CrossTransfer, got %d calls", len(xfer.oneCalls))
	}
	if len(fs.dirs["dst-dir"]) != 1 {
		t.Fatalf("file should be moved via MoveFiles, dst has %d items", len(fs.dirs["dst-dir"]))
	}
}
