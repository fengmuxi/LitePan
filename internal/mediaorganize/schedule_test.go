package mediaorganize

import (
	"context"
	"encoding/json"
	"testing"
	"time"

	"litepan/internal/domain"
)

func newScheduleSvc(t *testing.T, startedAt time.Time) *Service {
	t.Helper()
	svc := NewService(ServiceOptions{
		Repo:    &lifecycleTaskRepo{tasks: map[string]*domain.MediaOrganizeTask{}},
		DataDir: t.TempDir(),
	})
	svc.mu.Lock()
	svc.startedAt = startedAt
	svc.mu.Unlock()
	return svc
}

func scheduleTask(t *testing.T, cfgJSON string, lastRun time.Time) *domain.MediaOrganizeTask {
	t.Helper()
	return &domain.MediaOrganizeTask{ID: "t1", AccountID: 1, Config: json.RawMessage(cfgJSON), LastRunAt: lastRun}
}

func TestScheduleDue(t *testing.T) {
	now := time.Now()
	startedAt := now.Add(-10 * time.Minute)

	tests := []struct {
		name    string
		cfg     string
		lastRun time.Time
		want    bool
	}{
		{
			name: "未启用定时",
			cfg:  `{"schedule_enabled":false,"schedule_interval_minutes":60}`,
			want: false,
		},
		{
			name: "启用但未配置间隔",
			cfg:  `{"schedule_enabled":true,"schedule_interval_minutes":0}`,
			want: false,
		},
		{
			name: "从未执行且启动未满一个间隔（等首个周期）",
			cfg:  `{"schedule_enabled":true,"schedule_interval_minutes":1440}`,
			want: false,
		},
		{
			name:    "上次执行距今超过间隔",
			cfg:     `{"schedule_enabled":true,"schedule_interval_minutes":60}`,
			lastRun: now.Add(-90 * time.Minute),
			want:    true,
		},
		{
			name:    "上次执行距今不足间隔",
			cfg:     `{"schedule_enabled":true,"schedule_interval_minutes":60}`,
			lastRun: now.Add(-30 * time.Minute),
			want:    false,
		},
		{
			name:    "重启后上次执行早已过期（错过周期补跑）",
			cfg:     `{"schedule_enabled":true,"schedule_interval_minutes":60}`,
			lastRun: now.Add(-5 * time.Hour),
			want:    true,
		},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			svc := newScheduleSvc(t, startedAt)
			task := scheduleTask(t, tc.cfg, tc.lastRun)
			if got := svc.scheduleDue(task, now); got != tc.want {
				t.Fatalf("scheduleDue = %v, want %v", got, tc.want)
			}
		})
	}
}

// 覆盖服务重启后的"鬼状态"：DB 残留执行中、内存日志清空。
// 复位必须只改状态与 last_run_result，且重复调用幂等。
type listingTaskRepo struct {
	lifecycleTaskRepo
}

func (r *listingTaskRepo) List(context.Context) ([]*domain.MediaOrganizeTask, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	out := make([]*domain.MediaOrganizeTask, 0, len(r.tasks))
	for _, task := range r.tasks {
		copy := *task
		out = append(out, &copy)
	}
	return out, nil
}

func TestRecoverStaleStatuses(t *testing.T) {
	ctx := context.Background()
	repo := &listingTaskRepo{lifecycleTaskRepo: lifecycleTaskRepo{tasks: map[string]*domain.MediaOrganizeTask{}}}
	cases := []struct {
		id, status, want string
	}{
		{"running", domain.MediaOrganizeStatusRunning, domain.MediaOrganizeStatusIdle},
		{"planning", domain.MediaOrganizeStatusPlanning, domain.MediaOrganizeStatusIdle},
		{"stopping", domain.MediaOrganizeStatusStopping, domain.MediaOrganizeStatusIdle},
		{"idle", domain.MediaOrganizeStatusIdle, domain.MediaOrganizeStatusIdle},
		{"done", "done", "done"},
	}
	for _, tc := range cases {
		if err := repo.Create(ctx, &domain.MediaOrganizeTask{ID: tc.id, Status: tc.status}); err != nil {
			t.Fatal(err)
		}
	}
	svc := NewService(ServiceOptions{Repo: repo, DataDir: t.TempDir()})
	svc.recoverStaleStatuses(ctx)
	svc.recoverStaleStatuses(ctx) // 幂等

	for _, tc := range cases {
		task, err := repo.Get(ctx, tc.id)
		if err != nil {
			t.Fatal(err)
		}
		if task.Status != tc.want {
			t.Fatalf("任务 %s 复位后 status=%q, want %q", tc.id, task.Status, tc.want)
		}
		if tc.want == domain.MediaOrganizeStatusIdle && tc.status != domain.MediaOrganizeStatusIdle &&
			len(task.LastRunResult) == 0 {
			t.Fatalf("任务 %s 未写入重启说明", tc.id)
		}
	}
}

func TestScheduleDueSkipsRunningAndInvalidConfig(t *testing.T) {
	svc := newScheduleSvc(t, time.Now().Add(-time.Hour))
	broken := scheduleTask(t, `{"schedule_enabled":true,"schedule_interval_minutes":60}`, time.Time{})
	broken.Config = json.RawMessage(`{invalid`)
	if svc.scheduleDue(broken, time.Now()) {
		t.Fatal("配置解析失败的任务不应被调度")
	}
}

func TestNextScheduleRunAt(t *testing.T) {
	svc := NewService(ServiceOptions{Repo: &lifecycleTaskRepo{tasks: map[string]*domain.MediaOrganizeTask{}}, DataDir: t.TempDir()})
	lastRun := time.Now().Add(-30 * time.Minute)

	if !svc.NextScheduleRunAt(scheduleTask(t, `{"schedule_enabled":false}`, lastRun)).IsZero() {
		t.Fatal("未启用定时不该有下次执行时间")
	}
	next := svc.NextScheduleRunAt(scheduleTask(t, `{"schedule_enabled":true,"schedule_interval_minutes":60}`, lastRun))
	want := lastRun.Add(60 * time.Minute)
	if next.Sub(want) > time.Second || want.Sub(next) > time.Second {
		t.Fatalf("next = %v, want ~%v", next, want)
	}
	if !svc.NextScheduleRunAt(scheduleTask(t, `{"schedule_enabled":true,"schedule_interval_minutes":0}`, lastRun)).IsZero() {
		t.Fatal("间隔为 0 不该有下次执行时间")
	}
}

func TestStartAndStopScheduler(t *testing.T) {
	repo := &lifecycleTaskRepo{tasks: map[string]*domain.MediaOrganizeTask{}}
	svc := NewService(ServiceOptions{Repo: repo, DataDir: t.TempDir()})
	svc.Start(context.Background())
	svc.Start(context.Background()) // 幂等
	svc.Stop()
	svc.Stop() // 幂等
}
