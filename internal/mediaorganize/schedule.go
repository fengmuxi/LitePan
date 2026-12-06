package mediaorganize

import (
	"context"
	"time"

	"litepan/internal/domain"
	"litepan/internal/startupwait"
	"litepan/pkg/safego"
)

const (
	// scheduleTickInterval 调度轮询间隔；整理任务单轮耗时以分钟计，30 秒足够灵敏。
	scheduleTickInterval = 30 * time.Second
	// scheduleStartupDelay 系统启动完成后的额外静默期，避开启动高峰（认证巡检、目录扫描等）。
	scheduleStartupDelay = 2 * time.Minute
)

// SetStartupGate 设置开机认证闸门；定时调度在系统就绪后再派发任务。
func (s *Service) SetStartupGate(gate <-chan struct{}) {
	if s == nil {
		return
	}
	s.mu.Lock()
	s.startupGate = gate
	s.mu.Unlock()
}

// Start 启动定时调度循环（幂等）。手动触发的 RunTask 不经过此路径，行为不变。
func (s *Service) Start(ctx context.Context) {
	if s == nil {
		return
	}
	s.mu.Lock()
	if s.schedulerStarted {
		s.mu.Unlock()
		return
	}
	s.schedulerStarted = true
	s.appCtx = ctx
	s.startedAt = time.Now()
	stop := make(chan struct{})
	s.schedulerStop = stop
	s.mu.Unlock()
	// 执行状态存在 DB、running 集合与日志只存在内存：进程重启后残留的
	// running/planning/stopping 会让界面显示"执行中"但日志永远空白。
	// 启动时统一复位为空闲并写入一条说明日志，避免这种鬼状态。
	s.recoverStaleStatuses(ctx)
	// 单轮崩溃由 runOnce 内的 Guard 兜住（跳过该轮继续循环），与 cacheretention 同款。
	go s.schedulerLoop(ctx, stop)
}

// recoverStaleStatuses 复位上次进程遗留的执行态任务（幂等）。
// 只改状态与 last_run_result，不触碰用户的任务配置与定时设置。
func (s *Service) recoverStaleStatuses(ctx context.Context) {
	if s.repo == nil {
		return
	}
	tasks, err := s.repo.List(ctx)
	if err != nil {
		return
	}
	for _, task := range tasks {
		if task == nil {
			continue
		}
		switch task.Status {
		case domain.MediaOrganizeStatusRunning, domain.MediaOrganizeStatusPlanning, domain.MediaOrganizeStatusStopping:
		default:
			continue
		}
		task.Status = domain.MediaOrganizeStatusIdle
		task.LastRunResult = []byte(`{"restarted":true,"stopped_by_restart":true}`)
		if err := s.repo.Update(ctx, task); err != nil {
			s.log.Warn("整理任务重启复位失败", "task_id", task.ID, "err", err)
			continue
		}
		s.log.Info("整理任务因服务重启复位为空闲", "task_id", task.ID, "task_name", task.TaskName)
		s.appendLog(task.ID, "[MediaOrganize] 服务已重启，上次执行被中断，任务已复位为空闲状态")
	}
}

// Stop 停止定时调度循环（幂等）；正在执行的任务不受影响，与手动触发一致。
func (s *Service) Stop() {
	if s == nil {
		return
	}
	s.schedulerStopOnce.Do(func() {
		s.mu.Lock()
		stop := s.schedulerStop
		s.schedulerStarted = false
		s.mu.Unlock()
		if stop != nil {
			close(stop)
		}
	})
}

func (s *Service) schedulerLoop(ctx context.Context, stop <-chan struct{}) {
	if !s.awaitStartup(ctx, stop) {
		return
	}
	ticker := time.NewTicker(scheduleTickInterval)
	defer ticker.Stop()
	runOnce := func() {
		safego.Guard(s.log, "mediaorganize.schedule.tick", func() { s.scheduleOnce(ctx) })
	}
	runOnce()
	for {
		select {
		case <-ctx.Done():
			return
		case <-stop:
			return
		case <-ticker.C:
			runOnce()
		}
	}
}

// awaitStartup 等待开机认证闸门与静默期；被停止或 ctx 取消时返回 false。
func (s *Service) awaitStartup(ctx context.Context, stop <-chan struct{}) bool {
	s.mu.Lock()
	gate := s.startupGate
	s.mu.Unlock()
	if !startupwait.Ready(ctx, gate) {
		return false
	}
	select {
	case <-ctx.Done():
		return false
	case <-stop:
		return false
	case <-time.After(scheduleStartupDelay):
		return true
	}
}

// scheduleOnce 扫描全部任务，派发到期的定时任务。
func (s *Service) scheduleOnce(ctx context.Context) {
	if s.repo == nil {
		return
	}
	// 目录整理全局串行：已有任务（含 relay 等待）在跑时，本轮所有到期任务
	// 静默跳过，等下一次 tick 再判断，避免刷“触发失败”日志。
	if s.HasAnyRunning() {
		return
	}
	tasks, err := s.repo.List(ctx)
	if err != nil {
		return
	}
	now := time.Now()
	for _, task := range tasks {
		if task == nil {
			continue
		}
		if !s.scheduleDue(task, now) {
			continue
		}
		if s.IsRunning(task.ID) {
			continue
		}
		s.log.Info("整理任务到点，定时自动执行",
			"task_id", task.ID,
			"task_name", task.TaskName,
			"account_id", task.AccountID,
		)
		// RunTask 内部有 beginRun 防重入与完整状态流转；提交失败（已被并发触发）静默跳过本轮。
		if _, err := s.RunTask(ctx, task.ID); err != nil {
			s.log.Warn("定时触发整理任务失败", "task_id", task.ID, "err", err)
		}
	}
}

// scheduleDue 判断任务是否到达定时执行时间。
// 到期基准 = 上次执行时间（持久化，重启连续）；从未执行过的新任务以服务启动时间为基准，
// 即启用定时后先等一个完整间隔再执行，避免保存任务立刻触发或重启风暴。
func (s *Service) scheduleDue(task *domain.MediaOrganizeTask, now time.Time) bool {
	s.mu.Lock()
	startedAt := s.startedAt
	s.mu.Unlock()
	if startedAt.IsZero() {
		return false
	}
	cfg, err := s.loadTaskConfig(task)
	if err != nil {
		return false
	}
	if !CfgScheduleEnabled(cfg) {
		return false
	}
	interval := time.Duration(CfgScheduleIntervalMinutes(cfg)) * time.Minute
	if interval <= 0 {
		return false
	}
	base := task.LastRunAt
	if base.IsZero() {
		base = startedAt
	}
	due := base.Add(interval)
	if now.Before(due) {
		return false
	}
	return true
}

// NextScheduleRunAt 计算任务下一次定时执行时间；未启用定时或无法计算时返回零值。
// 供前端展示：到期基准与 scheduleDue 保持一致。
func (s *Service) NextScheduleRunAt(task *domain.MediaOrganizeTask) time.Time {
	if task == nil {
		return time.Time{}
	}
	cfg, err := s.loadTaskConfig(task)
	if err != nil || !CfgScheduleEnabled(cfg) {
		return time.Time{}
	}
	interval := time.Duration(CfgScheduleIntervalMinutes(cfg)) * time.Minute
	if interval <= 0 {
		return time.Time{}
	}
	s.mu.Lock()
	startedAt := s.startedAt
	s.mu.Unlock()
	base := task.LastRunAt
	if base.IsZero() {
		if startedAt.IsZero() {
			// 调度器未启动（如纯手动环境）：以当前时间近似，仅供展示。
			base = time.Now()
		} else {
			base = startedAt
		}
	}
	return base.Add(interval)
}
