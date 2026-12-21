package app

import (
	"context"
	"fmt"
	"strings"

	"litepan/internal/aiorganize"
	"litepan/internal/classifyorganize"
	"litepan/internal/crosstransfer"
	"litepan/internal/domain"
	"litepan/internal/eventbus"
	"litepan/internal/file"
	"litepan/internal/logx"
	"litepan/internal/mediaorganize"
	"litepan/internal/mediaorganize/executor"
	"litepan/internal/mediaorganize/planner"
	"litepan/internal/mediaorganize/tmdb"
	"litepan/internal/settings"
)

func wireMediaOrganize(
	st *storeBundle,
	files *file.Service,
	logs *logx.Manager,
	dataDir string,
	bus *eventbus.Bus,
	ai *aiorganize.Service,
	classifier *classifyorganize.Service,
	cross *crosstransfer.Service,
) *mediaorganize.Service {
	return mediaorganize.NewService(mediaorganize.ServiceOptions{
		Repo:           st.store.MediaOrganizeTasks,
		Files:          files,
		Settings:       st.settings,
		DataDir:        dataDir,
		Log:            logs.For(logx.ModuleFileOp),
		Bus:            bus,
		Classification: classifier,
		Planner: plannerAdapter{
			files:          files,
			settings:       st.settings,
			recognition:    ai,
			classification: classifier,
		},
		Executor: executorAdapter{files: files, cross: cross},
	})
}

type plannerAdapter struct {
	files          *file.Service
	settings       *settings.Service
	recognition    *aiorganize.Service
	classification *classifyorganize.Service
}

func (a plannerAdapter) Build(
	ctx context.Context,
	taskID string,
	task *domain.MediaOrganizeTask,
	cfg map[string]any,
	settings map[string]any,
	hooks mediaorganize.PlannerHooks,
) (*mediaorganize.Plan, error) {
	accountID := mediaorganize.CfgAccountID(cfg)
	if accountID == 0 && task != nil {
		accountID = task.AccountID
	}
	plannerSettings := mediaorganize.EnrichPlannerSettings(a.settings, settings)
	apiKey := mediaorganize.PlannerTMDBAPIKey(plannerSettings)
	tmdbClient := tmdb.NewClient(tmdb.Options{
		APIKey:        apiKey,
		Language:      mediaorganize.PlannerTMDBLanguage(plannerSettings),
		ProxyURL:      tmdb.BuildProxyURL(mediaorganize.TmdbProxyFromSettings(plannerSettings)),
		APIBaseHost:   mediaorganize.PlannerTMDBAPIHost(plannerSettings),
		ImageBaseHost: mediaorganize.PlannerTMDBImageHost(plannerSettings),
	})

	var progressFn planner.ProgressFunc
	if hooks.Progress != nil {
		progressFn = func(p planner.Progress) {
			hooks.Progress(map[string]any{
				"stage":                      p.Stage,
				"scanned_dirs":               p.ScannedDirs,
				"scanned_files":              p.ScannedFiles,
				"groups":                     p.Groups,
				"actions":                    p.Actions,
				"skipped":                    p.Skipped,
				"current_dir":                p.CurrentDir,
				"planned_works":              p.PlannedWorks,
				"max_works":                  p.MaxWorks,
				"quota_reached":              p.QuotaReached,
				"ai_total":                   p.AITotal,
				"ai_completed":               p.AICompleted,
				"ai_cached":                  p.AICached,
				"ai_failed":                  p.AIFailed,
				"ai_chunk":                   p.AIChunk,
				"ai_chunks":                  p.AIChunks,
				"ai_batch_size":              p.AIBatchSize,
				"ai_split_depth":             p.AISplitDepth,
				"ai_attempt_started_at":      p.AIStartedAt,
				"ai_attempt_timeout_seconds": p.AITimeout,
				"ai_retrying":                p.AIRetrying,
			})
		}
	}
	logFn := func(string) {}
	if hooks.Log != nil {
		logFn = hooks.Log
	}
	stopFn := func() error { return nil }
	if hooks.CheckStop != nil {
		stopFn = hooks.CheckStop
	}

	p := planner.New(
		ctx,
		a.files,
		accountID,
		planner.TaskConfigFromMap(cfg),
		plannerSettings,
		taskID,
		tmdbClient,
		logFn,
		progressFn,
		stopFn,
	)
	p.SetRecognitionEnhancer(a.recognition)
	p.SetClassificationEnhancer(a.classification)
	return p.Build()
}

type executorAdapter struct {
	files *file.Service
	cross *crosstransfer.Service
}

func (a executorAdapter) Apply(
	ctx context.Context,
	plan *mediaorganize.Plan,
	taskID string,
	accountID int64,
	cfg map[string]any,
	settings map[string]any,
	hooks mediaorganize.ExecutorHooks,
) error {
	if plan == nil {
		return nil
	}
	overwrite := boolAny(settings["overwrite_existing"], false)
	logFn := func(string) {}
	if hooks.Log != nil {
		logFn = hooks.Log
	}
	stopFn := func() error { return nil }
	if hooks.CheckStop != nil {
		stopFn = func() error {
			if err := hooks.CheckStop(); err != nil {
				return executor.ErrStopped
			}
			return nil
		}
	}
	opts := make([]executor.Option, 0, 1)
	if a.cross != nil && cfg != nil {
		targetAccount := mediaorganize.CfgTargetAccountID(cfg)
		if targetAccount > 0 && targetAccount != accountID {
			deleteSource := mediaorganize.CfgBool(cfg, "delete_source_after_transfer")
			opts = append(opts, executor.WithCrossTransfer(targetAccount, crossTransferAdapter{svc: a.cross}, deleteSource))
		}
	}
	ex := executor.New(ctx, a.files, plan, accountID, overwrite, logFn, stopFn, opts...)
	_, err := ex.Apply()
	if err == nil && a.cross != nil {
		relayIDs := ex.RelayTaskIDs()
		if len(relayIDs) > 0 {
			logFn(fmt.Sprintf("[MediaOrganize] 任务 %s 有 %d 个跨盘普传任务在后台执行，等待完成后再结束整理", taskID, len(relayIDs)))
			lastDone := -1
			err = a.cross.WaitRelayTasks(ctx, relayIDs, stopFn, func(done, total int) {
				if done == lastDone {
					return
				}
				lastDone = done
				logFn(fmt.Sprintf("[MediaOrganize] 跨盘普传完成 %d/%d", done, total))
			})
		}
	}
	if err == nil {
		if removed := ex.FinalizeEmptyDirCleanup(); removed > 0 {
			logFn(fmt.Sprintf("[MediaOrganize] 任务 %s 收尾清理空目录 %d 个", taskID, removed))
		}
	}
	if err != nil && strings.Contains(err.Error(), "stopped") {
		return mediaorganize.ErrTaskAborted
	}
	return err
}

// crossTransferAdapter 把 crosstransfer.Service 适配为 executor.CrossTransfer，
// 避免执行器直接依赖传输服务的具体类型。
type crossTransferAdapter struct {
	svc *crosstransfer.Service
}

func (a crossTransferAdapter) TransferOne(ctx context.Context, in executor.TransferOneRequest) (executor.TransferOutcome, error) {
	res, err := a.svc.TransferOne(ctx, crosstransfer.TransferOneInput{
		SourceAccountID:       in.SourceAccountID,
		SourceFileID:          in.SourceFileID,
		SourceName:            in.SourceName,
		SourceParentID:        in.SourceParentID,
		Size:                  in.Size,
		Hash:                  in.Hash,
		TargetAccountID:       in.TargetAccountID,
		TargetParentID:        in.TargetParentID,
		TargetName:            in.TargetName,
		TargetDisplayPath:     in.TargetDisplayPath,
		Conflict:              in.Conflict,
		DeleteSourceOnSuccess: in.DeleteSource,
		SourceCleanupDirs:     in.SourceCleanupDirs,
	})
	if err != nil {
		return executor.TransferOutcome{}, err
	}
	return executor.TransferOutcome{Mode: res.Mode, FileID: res.FileID, RelayTaskID: res.RelayTaskID}, nil
}

func (a crossTransferAdapter) TransferDir(ctx context.Context, in executor.TransferDirRequest) (executor.TransferDirStats, error) {
	res, err := a.svc.TransferDir(ctx, crosstransfer.TransferDirInput{
		SourceAccountID:       in.SourceAccountID,
		SourceDirID:           in.SourceDirID,
		SourceParentID:        in.SourceParentID,
		TargetAccountID:       in.TargetAccountID,
		TargetParentID:        in.TargetParentID,
		TargetName:            in.TargetName,
		TargetDisplayPath:     in.TargetDisplayPath,
		Conflict:              in.Conflict,
		DeleteSourceOnSuccess: in.DeleteSource,
		SourceCleanupBase:     in.SourceCleanupBase,
	})
	if err != nil {
		return executor.TransferDirStats{}, err
	}
	return executor.TransferDirStats{
		RapidDone:    res.RapidDone,
		RelayQueued:  res.RelayQueued,
		RelayTaskIDs: append([]string(nil), res.RelayTaskIDs...),
		Failed:       res.Failed,
		Skipped:      res.Skipped,
		TargetDirID:  res.TargetDirID,
	}, nil
}

func boolAny(v any, def bool) bool {
	switch x := v.(type) {
	case bool:
		return x
	case string:
		s := strings.TrimSpace(strings.ToLower(x))
		if s == "" {
			return def
		}
		return s == "1" || s == "true" || s == "yes" || s == "on"
	case float64:
		return x != 0
	case int:
		return x != 0
	default:
		return def
	}
}
