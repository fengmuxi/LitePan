package executor

import (
	"context"
	"fmt"
	"strings"

	"litepan/internal/domain"
	"litepan/internal/mediaorganize/moplan"
)

// CrossTransfer 是跨盘传输能力的最小接口，由装配层用
// crosstransfer.Service 适配注入；同盘整理不注入（保持 nil）。
type CrossTransfer interface {
	TransferOne(ctx context.Context, in TransferOneRequest) (TransferOutcome, error)
	TransferDir(ctx context.Context, in TransferDirRequest) (TransferDirStats, error)
}

// TransferOneRequest 单文件跨盘传输请求。
type TransferOneRequest struct {
	SourceAccountID int64
	SourceFileID    string
	SourceName      string
	SourceParentID  string
	Size            int64
	Hash            string
	TargetAccountID int64
	TargetParentID  string
	TargetName      string
	// TargetDisplayPath 目标父目录显示路径，供 relay 上传失效时重建。
	TargetDisplayPath string
	Conflict          string
	// DeleteSource 传输成功（秒传命中）后删除源文件；relay 场景由
	// 上传任务在目标盘上传成功后删源。
	DeleteSource bool
	// SourceCleanupDirs 删源后需要清理的源端空目录（深层优先）。
	SourceCleanupDirs []domain.SourceCleanupDir
}

// TransferOutcome 单文件跨盘传输结果。
type TransferOutcome struct {
	// Mode: rapid（秒传完成）/ relay（已入队普传）/ skip（目标已有同名）
	Mode   string
	FileID string
	// RelayTaskID 是 relay 入队后的上传任务 ID。
	RelayTaskID string
}

// TransferDirRequest 目录树跨盘传输请求。
type TransferDirRequest struct {
	SourceAccountID int64
	SourceDirID     string
	SourceParentID  string
	TargetAccountID int64
	TargetParentID  string
	TargetName      string
	// TargetDisplayPath 目标父目录显示路径，供 relay 上传失效时重建。
	TargetDisplayPath string
	Conflict          string
	DeleteSource      bool
	// SourceCleanupBase 从源目录自身开始的空目录清理链（深层优先）。
	SourceCleanupBase []domain.SourceCleanupDir
}

// TransferDirStats 目录树跨盘传输统计。
type TransferDirStats struct {
	RapidDone    int
	RelayQueued  int
	RelayTaskIDs []string
	Failed       int
	Skipped      int
	TargetDirID  string
}

// Option 是 Executor 的可选配置。
type Option func(*Executor)

// WithCrossTransfer 注入跨盘传输能力与目标账号。
// targetAccountID <= 0 或等于任务账号时按同盘整理执行。
func WithCrossTransfer(targetAccountID int64, xfer CrossTransfer, deleteSource bool) Option {
	return func(e *Executor) {
		e.targetAccountID = targetAccountID
		e.crossXfer = xfer
		e.deleteSource = deleteSource
	}
}

// isCross 判断本计划是否按跨盘整理执行。
func (e *Executor) isCross() bool {
	return e.targetAccountID > 0 && e.targetAccountID != e.accountID && e.crossXfer != nil
}

// targetSideAccount 返回目标目录树所属账号：跨盘为目标账号，同盘为任务账号。
func (e *Executor) targetSideAccount() int64 {
	if e.isCross() {
		return e.targetAccountID
	}
	return e.accountID
}

// sourceCleanupDirs 从计划里的 delete_empty_dir 动作还原源端空目录清理链。
// 这些动作已按“深层子目录 → 外层父目录”建好依赖关系，这里只取 ID/ParentID。
func (e *Executor) sourceCleanupDirs() map[string][]domain.SourceCleanupDir {
	parentByDir := map[string]string{}
	for _, action := range e.plan.Actions {
		if action.Kind == moplan.ActionKindDeleteEmptyDir && action.SourceID != "" {
			parentByDir[action.SourceID] = action.SourceParentID
		}
	}
	out := make(map[string][]domain.SourceCleanupDir, len(parentByDir))
	for dir := range parentByDir {
		chain := make([]domain.SourceCleanupDir, 0, 4)
		seen := map[string]bool{}
		for cur := dir; cur != "" && !seen[cur]; {
			parent, ok := parentByDir[cur]
			if !ok {
				break
			}
			seen[cur] = true
			chain = append(chain, domain.SourceCleanupDir{ID: cur, ParentID: parent})
			cur = parent
		}
		out[dir] = chain
	}
	return out
}

func (e *Executor) hasPendingRelay() bool {
	for _, action := range e.plan.Actions {
		if action.Status == "relay_queued" {
			return true
		}
	}
	return false
}

// RelayTaskIDs 返回本次执行中入队的跨盘普传任务 ID。
func (e *Executor) RelayTaskIDs() []string {
	return append([]string(nil), e.relayTaskIDs...)
}

// listTargetDir 列目标侧目录（独立于源账号的目录缓存）。
func (e *Executor) listTargetDir(dirID string, force bool) ([]domain.FileItem, error) {
	if !e.isCross() {
		return e.listDir(dirID, force)
	}
	if items, ok := e.targetDirCache[dirID]; ok && !force {
		return items, nil
	}
	delete(e.targetDirCache, dirID)
	items, err := e.files.List(e.ctx, e.targetAccountID, dirID, true)
	if err != nil {
		return nil, err
	}
	e.targetDirCache[dirID] = items
	return items, nil
}

func (e *Executor) invalidateTargetDirCache(dirID string) {
	if dirID != "" {
		delete(e.targetDirCache, dirID)
	}
}

func (e *Executor) findTargetChildDir(parentID, folderName string, force bool) (string, error) {
	items, err := e.listTargetDir(parentID, force)
	if err != nil {
		return "", err
	}
	for _, item := range items {
		if item.IsDir && item.Name == folderName {
			return item.ID, nil
		}
	}
	return "", nil
}

func crossConflictPolicy(overwrite bool) string {
	if overwrite {
		return "overwrite"
	}
	return "skip"
}

// execCrossRelocateBatch 跨盘批量移动：逐文件秒传/relay 传输到目标账号，
// 传输成功（含秒传删源）后源文件不再存在，无需 postMoveRename。
func (e *Executor) execCrossRelocateBatch(actions []*moplan.PlanAction, currentParent, targetParentID string) (err error) {
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("跨盘文件传输异常: %v", r)
			e.log(fmt.Sprintf("[执行] 跨盘文件传输异常: %v", r))
		}
	}()
	conflict := crossConflictPolicy(e.overwrite)
	cleanupDirs := e.sourceCleanupDirs()
	for _, action := range actions {
		if err := e.checkStop(); err != nil {
			return err
		}
		current, err := e.findRelocateItem(action.SourceParentID, action.SourceID, action.SourceName, "")
		if err != nil || current == nil || current.IsDir {
			action.Status = "failed"
			action.Error = fmt.Sprintf("源文件不存在: %s", action.SourceID)
			action.ExecutedAt = nowStr()
			continue
		}
		action.SourceID = current.ID
		targetName := strings.TrimSpace(action.TargetName)
		if targetName == "" {
			targetName = current.Name
		}
		// 目标父目录显示路径：relay 上传时若目录 ID 失效可据此重建。
		targetDisplayPath := ""
		if e.files != nil && targetParentID != "" {
			if info, err := e.files.Info(e.ctx, e.targetAccountID, targetParentID); err == nil && info != nil {
				targetDisplayPath = info.Name
			}
		}
		outcome, err := e.crossXfer.TransferOne(e.ctx, TransferOneRequest{
			SourceAccountID:   e.accountID,
			SourceFileID:      current.ID,
			SourceName:        current.Name,
			SourceParentID:    currentParent,
			Size:              current.Size,
			Hash:              itemTransferHash(current),
			TargetAccountID:   e.targetAccountID,
			TargetParentID:    targetParentID,
			TargetName:        targetName,
			TargetDisplayPath: targetDisplayPath,
			Conflict:          conflict,
			DeleteSource:      e.deleteSource,
			SourceCleanupDirs: cleanupDirs[currentParent],
		})
		if err != nil {
			action.Status = "failed"
			action.Error = fmt.Sprintf("跨盘传输失败: %v", err)
			action.ExecutedAt = nowStr()
			e.log(fmt.Sprintf("[执行] 跨盘传输失败 %s: %v", current.Name, err))
			continue
		}
		switch outcome.Mode {
		case "rapid":
			action.Status = "done"
			action.ResolvedID = outcome.FileID
			setCrossMode(action, "rapid")
			if e.deleteSource {
				e.log(fmt.Sprintf("[执行] 跨盘秒传完成 %s → %s（源文件已删除）", current.Name, targetName))
			} else {
				e.log(fmt.Sprintf("[执行] 跨盘秒传完成 %s → %s", current.Name, targetName))
			}
		case "relay":
			action.Status = "relay_queued"
			action.Error = "已排队跨盘传输，可在传输中心查看进度"
			action.ResolvedID = ""
			if outcome.RelayTaskID != "" {
				e.relayTaskIDs = append(e.relayTaskIDs, outcome.RelayTaskID)
			}
			setCrossMode(action, "relay")
			e.log(fmt.Sprintf("[执行] %s 未命中秒传，已排队跨盘普传（可在传输中心查看进度）", current.Name))
		case "skip":
			action.Status = "skipped"
			action.Error = "目标已存在同名（未开启覆盖）"
			setCrossMode(action, "skip")
			e.log(fmt.Sprintf("[执行] 跳过跨盘传输 %s：目标已存在同名", current.Name))
		default:
			action.Status = "failed"
			action.Error = fmt.Sprintf("未知的传输结果: %s", outcome.Mode)
		}
		action.ExecutedAt = nowStr()
	}
	e.invalidateDirCache(currentParent)
	e.invalidateTargetDirCache(targetParentID)
	return nil
}

// execCrossMoveAndRenameDir 跨盘整体目录搬运：目标账号建目录后按目录树
// 逐文件传输。秒传全部命中时源目录将被清空并删除；存在 relay 排队项时
// 源目录保留，等后台传输完成后再清理。
func (e *Executor) execCrossMoveAndRenameDir(action *moplan.PlanAction) (err error) {
	// 跨盘调用链涉及驱动动态分发，任何底层 nil 都必须转成普通错误，
	// 否则 panic 会跳过上层状态收尾，让任务永久停在 running。
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("跨盘目录传输异常: %v", r)
			e.log(fmt.Sprintf("[执行] 跨盘目录传输异常 %s: %v", action.TargetName, r))
		}
	}()
	targetParentID := e.resolveRef(action.TargetParentID)
	if targetParentID == "" {
		return fmt.Errorf("父目录未解析: %s", action.TargetParentID)
	}
	sourceID := action.SourceID
	targetName := action.TargetName
	sourceLabel := action.SourceName
	if sourceLabel == "" {
		sourceLabel = sourceID
	}

	if existing, err := e.findTargetChildDir(targetParentID, targetName, false); err == nil && existing != "" {
		action.Status = "done"
		action.ResolvedID = existing
		e.resolved[action.ID] = existing
		e.log(fmt.Sprintf("[执行] 目标已存在「%s」，复用现有目录", targetName))
		return nil
	}

	// 目标父目录显示路径：relay 上传时若目录 ID 失效可据此重建。
	targetDisplayPath := ""
	if e.files != nil && targetParentID != "" {
		if info, err := e.files.Info(e.ctx, e.targetAccountID, targetParentID); err == nil && info != nil {
			targetDisplayPath = info.Name
		}
	}
	cleanupDirs := e.sourceCleanupDirs()
	cleanupBase := append(
		[]domain.SourceCleanupDir{{ID: sourceID, ParentID: action.SourceParentID}},
		cleanupDirs[action.SourceParentID]...,
	)
	stats, err := e.crossXfer.TransferDir(e.ctx, TransferDirRequest{
		SourceAccountID:   e.accountID,
		SourceDirID:       sourceID,
		SourceParentID:    action.SourceParentID,
		TargetAccountID:   e.targetAccountID,
		TargetParentID:    targetParentID,
		TargetName:        targetName,
		TargetDisplayPath: targetDisplayPath,
		Conflict:          crossConflictPolicy(e.overwrite),
		DeleteSource:      e.deleteSource,
		SourceCleanupBase: cleanupBase,
	})
	e.invalidateDirCache(sourceID)
	e.invalidateTargetDirCache(targetParentID)
	if action.SourceParentID != "" {
		e.invalidateDirCache(action.SourceParentID)
	}
	if err != nil {
		return fmt.Errorf("跨盘目录传输失败: %w", err)
	}

	finalID := stats.TargetDirID
	if finalID == "" {
		if existing, findErr := e.findTargetChildDir(targetParentID, targetName, true); findErr == nil && existing != "" {
			finalID = existing
		}
	}
	e.resolved[action.ID] = finalID

	switch {
	case stats.Failed > 0 && stats.RelayQueued == 0 && stats.RapidDone == 0 && stats.Skipped == 0:
		action.Status = "failed"
		action.Error = fmt.Sprintf("跨盘目录传输失败（%d 个文件）", stats.Failed)
		action.ExecutedAt = nowStr()
		return nil
	case stats.RelayQueued > 0:
		action.Status = "relay_queued"
		action.Error = fmt.Sprintf("已排队跨盘传输（秒传 %d / 排队 %d / 失败 %d），源文件将在传输成功后删除", stats.RapidDone, stats.RelayQueued, stats.Failed)
		e.relayTaskIDs = append(e.relayTaskIDs, stats.RelayTaskIDs...)
		action.ExecutedAt = nowStr()
		e.log(fmt.Sprintf("[执行] 目录「%s」跨盘传输：秒传完成 %d，排队普传 %d，失败 %d", sourceLabel, stats.RapidDone, stats.RelayQueued, stats.Failed))
	default:
		action.Status = "done"
		action.ResolvedID = finalID
		action.ExecutedAt = nowStr()
		e.log(fmt.Sprintf("[执行] 目录「%s」跨盘传输完成：秒传 %d / 跳过 %d / 失败 %d", sourceLabel, stats.RapidDone, stats.Skipped, stats.Failed))
	}
	return nil
}

// crossMoveMetadataFollowers 跨盘搬运元数据附属文件（nfo/海报等）：
// 逐个传输到目标账号目录，并直接按新名上传（无需先传后改名）。
func (e *Executor) crossMoveMetadataFollowers(sourceDirID, targetParentID string, triples []metadataRelocation) {
	conflict := crossConflictPolicy(e.overwrite)
	cleanupDirs := e.sourceCleanupDirs()[sourceDirID]
	for _, triple := range triples {
		if err := e.checkStop(); err != nil {
			return
		}
		current, err := e.findItemInDir(sourceDirID, triple.id, triple.oldName, "")
		if err != nil || current == nil || current.IsDir {
			e.log(fmt.Sprintf("[执行] 元数据传输失败，源文件不存在 %s: %v", triple.oldName, err))
			continue
		}
		outcome, err := e.crossXfer.TransferOne(e.ctx, TransferOneRequest{
			SourceAccountID:   e.accountID,
			SourceFileID:      current.ID,
			SourceName:        current.Name,
			SourceParentID:    sourceDirID,
			Size:              current.Size,
			Hash:              itemTransferHash(current),
			TargetAccountID:   e.targetAccountID,
			TargetParentID:    targetParentID,
			TargetName:        triple.newName,
			Conflict:          conflict,
			DeleteSource:      e.deleteSource,
			SourceCleanupDirs: cleanupDirs,
		})
		if err != nil {
			e.log(fmt.Sprintf("[执行] 元数据传输失败 %s: %v", triple.oldName, err))
			continue
		}
		switch outcome.Mode {
		case "rapid":
			e.log(fmt.Sprintf("[执行] 元数据跨盘传输: %s → %s", triple.oldName, triple.newName))
		case "relay":
			e.log(fmt.Sprintf("[执行] 元数据已排队跨盘传输: %s → %s", triple.oldName, triple.newName))
		default:
			e.log(fmt.Sprintf("[执行] 元数据跨盘传输跳过（目标已有同名）: %s", triple.oldName))
		}
	}
	e.invalidateDirCache(sourceDirID)
	e.invalidateTargetDirCache(targetParentID)
}

// itemTransferHash 返回文件条目上现成的秒传指纹（优先 sha1），没有则空。
func itemTransferHash(item *domain.FileItem) string {
	if item == nil || item.Hash == nil {
		return ""
	}
	if h := item.Hash[domain.HashSHA1]; h != "" {
		return h
	}
	return item.Hash[domain.HashMD5]
}

func setCrossMode(action *moplan.PlanAction, mode string) {
	if action.Metadata == nil {
		action.Metadata = map[string]any{}
	}
	action.Metadata["_cross_mode"] = mode
}
