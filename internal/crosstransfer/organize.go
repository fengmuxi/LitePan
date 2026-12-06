package crosstransfer

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"strings"
	"time"

	"litepan/internal/domain"
	"litepan/internal/upload"
)

// TransferOneInput 单文件跨盘传输输入（供媒体整理执行器复用）。
type TransferOneInput struct {
	SourceAccountID int64
	SourceFileID    string
	SourceName      string
	SourceParentID  string
	Size            int64
	Hash            string
	TargetAccountID int64
	TargetParentID  string
	TargetName      string
	// TargetDisplayPath 目标父目录的显示路径（/ 分隔），供 relay 上传失效时重建。
	TargetDisplayPath string
	Conflict          string
	// DeleteSourceOnSuccess：秒传成功时立即删除源文件；relay 入队时把标记
	// 传给上传任务，上传成功后由 upload.Manager 删源（move 语义）。
	DeleteSourceOnSuccess bool
	// SourceCleanupDirs 删源后需要清理的源端空目录（深层优先）。
	SourceCleanupDirs []domain.SourceCleanupDir
}

// TransferOneResult 单文件跨盘传输结果。
type TransferOneResult struct {
	// Mode: rapid（秒传完成）/ relay（已入队普传）/ skip（目标已有同名）
	Mode   string
	FileID string
	// RelayTaskID 是 relay 入队后返回的上传任务 ID，供整理任务等待其终态。
	RelayTaskID string
}

// OrganizeRelayClientID 生成跨盘整理 relay 任务的稳定去重键。
// 同一源文件 + 同一目标位置在任务仍活跃时不会重复入队；任务终态后
// upload.Manager 会释放该键，允许失败重试或下一轮整理重新入队。
func OrganizeRelayClientID(sourceAccountID int64, sourceFileID string, targetAccountID int64, targetParentID, name string) string {
	raw := fmt.Sprintf("%d|%s|%d|%s|%s", sourceAccountID, sourceFileID, targetAccountID, targetParentID, name)
	sum := sha256.Sum256([]byte(raw))
	return upload.OrganizeRelayClientPrefix + hex.EncodeToString(sum[:])
}

// TransferOne 传输单个文件到目标账号目录。
// 秒传优先：先按现有指纹尝试 sha1/md5 秒传（不做流式哈希计算，避免跨盘
// 必不命中时白白消耗流量）；未命中自动入队 relay 普传任务。
func (s *Service) TransferOne(ctx context.Context, in TransferOneInput) (*TransferOneResult, error) {
	if in.SourceAccountID <= 0 || in.TargetAccountID <= 0 {
		return nil, domain.Errorf(domain.CodeValidation, "跨盘传输缺少源/目标账号")
	}
	if strings.TrimSpace(in.SourceFileID) == "" {
		return nil, domain.Errorf(domain.CodeValidation, "跨盘传输缺少源文件 ID")
	}
	targetName := strings.TrimSpace(in.TargetName)
	if targetName == "" {
		targetName = strings.TrimSpace(in.SourceName)
	}
	if targetName == "" {
		return nil, domain.Errorf(domain.CodeValidation, "跨盘传输缺少文件名")
	}
	conflict := normalizeConflictPolicy(in.Conflict)
	tf := &TransferFile{
		SourceFileID: in.SourceFileID,
		RelPath:      targetName,
		Name:         targetName,
		Size:         in.Size,
		Hash:         in.Hash,
	}
	result, err := s.transferOrganizeFile(ctx, organizeFileInput{
		file:                  tf,
		sourceAccountID:       in.SourceAccountID,
		sourceParentID:        in.SourceParentID,
		targetAccountID:       in.TargetAccountID,
		targetParentID:        in.TargetParentID,
		targetDisplayPath:     in.TargetDisplayPath,
		nameCache:             make(map[string]map[string]struct{}),
		conflict:              conflict,
		deleteSourceOnSuccess: in.DeleteSourceOnSuccess,
		sourceCleanupDirs:     in.SourceCleanupDirs,
	})
	if err != nil {
		return nil, err
	}
	return result, nil
}

// TransferDirInput 目录树跨盘传输输入。
type TransferDirInput struct {
	SourceAccountID       int64
	SourceDirID           string
	SourceParentID        string
	TargetAccountID       int64
	TargetParentID        string
	TargetName            string
	TargetDisplayPath     string
	Conflict              string
	DeleteSourceOnSuccess bool
	// SourceCleanupBase 整个源目录被搬运时，从源目录自身开始的空目录清理链（深层优先）。
	SourceCleanupBase []domain.SourceCleanupDir
}

// TransferDirResult 目录树跨盘传输统计。
type TransferDirResult struct {
	// RapidDone 秒传完成的文件数（含 deleteSource 时已删源）
	RapidDone int
	// RelayQueued 已入队 relay 普传的文件数
	RelayQueued int
	// RelayTaskIDs 本轮入队的 relay 上传任务 ID，供整理任务等待其终态。
	RelayTaskIDs []string
	// Failed 失败文件数（源文件保留，可重试）
	Failed int
	// Skipped 目标已有同名跳过的文件数
	Skipped int
	// TargetDirID 目标目录 ID（供执行器登记 resolved）
	TargetDirID string
}

// TransferDir 把源账号的整个目录树传输到目标账号 TargetParentID 下的
// TargetName 目录（递归，含子目录）。秒传未命中自动入队 relay 普传。
func (s *Service) TransferDir(ctx context.Context, in TransferDirInput) (*TransferDirResult, error) {
	if in.SourceAccountID <= 0 || in.TargetAccountID <= 0 {
		return nil, domain.Errorf(domain.CodeValidation, "跨盘传输缺少源/目标账号")
	}
	targetName := strings.TrimSpace(in.TargetName)
	if targetName == "" {
		return nil, domain.Errorf(domain.CodeValidation, "跨盘目录传输缺少目标目录名")
	}
	if err := s.checkStop(ctx); err != nil {
		return nil, err
	}
	rootItems, err := s.files.List(ctx, in.SourceAccountID, in.SourceDirID, false)
	if err != nil {
		return nil, domain.Errorf(domain.CodeDriverError, "枚举源目录失败: %v", err)
	}

	result := &TransferDirResult{}
	dirCache := map[string]string{"": in.TargetParentID}
	nameCache := make(map[string]map[string]struct{})
	var dirCreated []createdTargetDir
	keptDirs := map[string]struct{}{}
	rootID, err := EnsureTargetDir(ctx, s.files, in.TargetAccountID, in.TargetParentID, targetName, dirCache, &dirCreated)
	if err != nil {
		return nil, domain.Errorf(domain.CodeDriverError, "创建目标目录失败: %v", err)
	}
	result.TargetDirID = rootID
	conflict := normalizeConflictPolicy(in.Conflict)

	cleanupChainFor := func(sourceDirID, parentSourceID string) []domain.SourceCleanupDir {
		if sourceDirID == in.SourceDirID {
			return in.SourceCleanupBase
		}
		chain := make([]domain.SourceCleanupDir, 0, len(in.SourceCleanupBase)+1)
		chain = append(chain, domain.SourceCleanupDir{ID: sourceDirID, ParentID: parentSourceID})
		return append(chain, in.SourceCleanupBase...)
	}

	var walk func(sourceDirID, parentSourceID, relDir string, items []domain.FileItem) error
	walk = func(sourceDirID, parentSourceID, relDir string, items []domain.FileItem) error {
		for i := range items {
			item := items[i]
			if err := s.checkStop(ctx); err != nil {
				return err
			}
			if item.IsDir {
				childRel := item.Name
				if relDir != "" {
					childRel = relDir + "/" + item.Name
				}
				children, err := s.files.List(ctx, in.SourceAccountID, item.ID, false)
				if err != nil {
					result.Failed++
					continue
				}
				if _, err := EnsureTargetDir(ctx, s.files, in.TargetAccountID, rootID, childRel, dirCache, &dirCreated); err != nil {
					result.Failed++
					continue
				}
				if err := walk(item.ID, sourceDirID, childRel, children); err != nil {
					return err
				}
				continue
			}
			rel := item.Name
			if relDir != "" {
				rel = relDir + "/" + item.Name
			}
			tf := &TransferFile{
				SourceFileID: item.ID,
				RelPath:      rel,
				RelDir:       relDir,
				Name:         item.Name,
				Size:         item.Size,
			}
			res, err := s.transferOrganizeFile(ctx, organizeFileInput{
				file:                  tf,
				sourceAccountID:       in.SourceAccountID,
				sourceParentID:        sourceDirID,
				targetAccountID:       in.TargetAccountID,
				targetParentID:        rootID,
				targetDisplayPath:     joinDisplayPath(in.TargetDisplayPath, in.TargetName, relDir),
				dirCache:              dirCache,
				dirCreated:            &dirCreated,
				nameCache:             nameCache,
				conflict:              conflict,
				deleteSourceOnSuccess: in.DeleteSourceOnSuccess,
				sourceCleanupDirs:     cleanupChainFor(sourceDirID, parentSourceID),
			})
			if err != nil {
				result.Failed++
				continue
			}
			switch res.Mode {
			case "rapid":
				result.RapidDone++
				markKeptDir(keptDirs, relDir)
			case "relay":
				result.RelayQueued++
				if res.RelayTaskID != "" {
					result.RelayTaskIDs = append(result.RelayTaskIDs, res.RelayTaskID)
				}
				markKeptDir(keptDirs, relDir)
			case "skip":
				result.Skipped++
			default:
				result.Failed++
			}
		}
		return nil
	}
	if err := walk(in.SourceDirID, in.SourceParentID, "", rootItems); err != nil {
		return result, err
	}
	return result, nil
}

func (s *Service) checkStop(ctx context.Context) error {
	if err := ctx.Err(); err != nil {
		return domain.Errorf(domain.CodeInternal, "跨盘传输已取消")
	}
	return nil
}

type organizeFileInput struct {
	file                  *TransferFile
	sourceAccountID       int64
	sourceParentID        string
	targetAccountID       int64
	targetParentID        string
	targetDisplayPath     string
	dirCache              map[string]string
	dirCreated            *[]createdTargetDir
	nameCache             map[string]map[string]struct{}
	conflict              string
	deleteSourceOnSuccess bool
	sourceCleanupDirs     []domain.SourceCleanupDir
}

// transferOrganizeFile 整理场景的单文件传输：秒传 → 未命中入队 relay。
// 与 executeTransferFile 的区别：不依赖前端选定的 methodID（自动尝试
// sha1/md5）、不做流式哈希计算、成功后按需删源。
func (s *Service) transferOrganizeFile(ctx context.Context, in organizeFileInput) (*TransferOneResult, error) {
	f := in.file
	dirCache := in.dirCache
	if dirCache == nil {
		dirCache = map[string]string{"": in.targetParentID}
	}
	folderID, err := EnsureTargetDir(ctx, s.files, in.targetAccountID, in.targetParentID, f.RelDir, dirCache, in.dirCreated)
	if err != nil {
		return nil, err
	}
	if in.conflict == "skip" {
		exists, existsErr := s.targetNameExists(ctx, in.targetAccountID, folderID, f.Name, in.nameCache)
		if existsErr == nil && exists {
			return &TransferOneResult{Mode: "skip", FileID: ""}, nil
		}
	}

	clientTaskID := OrganizeRelayClientID(in.sourceAccountID, f.SourceFileID, in.targetAccountID, folderID, f.Name)
	if s.uploads != nil {
		if existing := s.uploads.FindByClientTaskID(clientTaskID); existing != nil && upload.IsActiveClientTask(existing.Status) {
			// 上一轮 relay 仍活跃：不再做秒传探测，直接复用其任务等待终态。
			return &TransferOneResult{Mode: "relay", FileID: "", RelayTaskID: existing.TaskID}, nil
		}
	}

	// 依次尝试现成指纹（不做流式计算）：命中即秒传，全部未命中转 relay。
	rapidFileID := ""
	for _, methodID := range []string{"sha1", "md5"} {
		if err := s.checkStop(ctx); err != nil {
			return nil, err
		}
		fileHash, hashErr := s.ensureFileHash(ctx, in.sourceAccountID, f, methodID, false)
		if hashErr != nil || fileHash == "" {
			continue
		}
		reuse, fileID, _ := s.tryRapidUpload(ctx, in.targetAccountID, folderID, f.Name, methodID, fileHash, f.Size, conflictDuplicate(in.conflict))
		if reuse {
			rapidFileID = fileID
			break
		}
	}
	if rapidFileID != "" {
		if in.nameCache != nil {
			rememberTargetName(in.nameCache, folderID, f.Name)
		}
		if s.files != nil {
			s.files.NotifyCreated(ctx, in.targetAccountID, folderID, rapidFileID, f.Name, f.Size, false)
		}
		if in.deleteSourceOnSuccess && s.targetFileExists(ctx, in.targetAccountID, rapidFileID) &&
			s.deleteOrganizeSource(ctx, in.sourceAccountID, f.SourceFileID, in.sourceParentID, f.Name) {
			s.cleanupSourceDirs(ctx, in.sourceAccountID, in.sourceCleanupDirs)
		}
		return &TransferOneResult{Mode: "rapid", FileID: rapidFileID}, nil
	}

	// 未命中秒传：入队 relay 普传（异步），删源由 upload.Manager 完成回调处理。
	// TargetDisplayPath 记录目标目录显示路径：上传时若目录 ID 失效可据此重建。
	relayTask, err := s.enqueueRelay(ctx, upload.CreateParams{
		ClientTaskID:          clientTaskID,
		DedupeActiveOnly:      true,
		AccountID:             in.targetAccountID,
		DriverType:            "",
		FileName:              f.Name,
		SourceType:            upload.SourceTypeCrossTransfer,
		SourceAccountID:       in.sourceAccountID,
		SourceFileID:          f.SourceFileID,
		SourceParentID:        in.sourceParentID,
		RelPath:               f.RelPath,
		RelDir:                f.RelDir,
		TargetPath:            folderID,
		TargetDisplayPath:     in.targetDisplayPath,
		TotalBytes:            f.Size,
		ConflictPolicy:        in.conflict,
		DeleteSourceOnSuccess: in.deleteSourceOnSuccess,
		SourceCleanupDirs:     in.sourceCleanupDirs,
	})
	if err != nil {
		return nil, err
	}
	return &TransferOneResult{Mode: "relay", FileID: "", RelayTaskID: relayTask.TaskID}, nil
}

var organizeRelayPollInterval = 2 * time.Second

// WaitRelayTasks 等待整理产生的 relay 上传任务进入终态。
// paused 也按终态处理，避免用户暂停任务后整理任务永久卡住。
func (s *Service) WaitRelayTasks(
	ctx context.Context,
	taskIDs []string,
	checkStop func() error,
	progress func(done, total int),
) error {
	getTask := func(ctx context.Context, id string) (*upload.Task, bool) {
		if s.uploads == nil {
			return nil, false
		}
		return s.uploads.Get(ctx, id)
	}
	return waitRelayTasks(ctx, taskIDs, getTask, checkStop, progress)
}

func waitRelayTasks(
	ctx context.Context,
	taskIDs []string,
	getTask func(context.Context, string) (*upload.Task, bool),
	checkStop func() error,
	progress func(done, total int),
) error {
	total := len(taskIDs)
	if total == 0 {
		return nil
	}
	lastDone := -1
	for {
		done := 0
		for _, id := range taskIDs {
			task, ok := getTask(ctx, id)
			if !ok || !uploadRelayTaskPending(task.Status) {
				done++
			}
		}
		if progress != nil && done != lastDone {
			progress(done, total)
			lastDone = done
		}
		if done == total {
			return nil
		}
		if checkStop != nil {
			if err := checkStop(); err != nil {
				return err
			}
		}
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(organizeRelayPollInterval):
		}
	}
}

func uploadRelayTaskPending(status string) bool {
	return status == upload.StatusPending || status == upload.StatusRunning
}

// joinDisplayPath 拼接目标显示路径（用于 relay 任务失效时重建目录）。
func joinDisplayPath(base, name, relDir string) string {
	parts := []string{strings.Trim(base, "/"), strings.Trim(name, "/"), strings.Trim(relDir, "/")}
	out := make([]string, 0, len(parts))
	for _, p := range parts {
		if p != "" {
			out = append(out, p)
		}
	}
	return "/" + strings.Join(out, "/")
}

func conflictDuplicate(conflict string) int {
	if conflict == "overwrite" {
		return 2
	}
	return 1
}

// targetFileExists 在秒传删源前复核目标文件真实存在。
func (s *Service) targetFileExists(ctx context.Context, targetAccountID int64, fileID string) bool {
	if s.files == nil || strings.TrimSpace(fileID) == "" {
		return false
	}
	verifyCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 20*time.Second)
	defer cancel()
	info, err := s.files.Info(verifyCtx, targetAccountID, fileID)
	if err == nil && info != nil {
		return true
	}
	if s.log != nil {
		s.log.Warn("秒传目标文件复核失败，保留源文件", "account_id", targetAccountID, "file_id", fileID, "err", err)
	}
	return false
}

// deleteOrganizeSource 秒传成功后立即删除源文件（move 语义收尾）。
func (s *Service) deleteOrganizeSource(ctx context.Context, sourceAccountID int64, sourceFileID, sourceParentID, name string) bool {
	if s.files == nil || strings.TrimSpace(sourceFileID) == "" || sourceAccountID <= 0 {
		return false
	}
	delCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 30*time.Second)
	defer cancel()
	err := s.files.DeleteFiles(delCtx, sourceAccountID, []string{sourceFileID}, sourceParentID)
	if err == nil || isOrganizeSourceMissing(err) {
		return true
	}
	if s.log != nil {
		s.log.Warn("跨盘整理秒传成功后删除源文件失败，请手动清理", "source_account_id", sourceAccountID, "source_file_id", sourceFileID, "file_name", name, "err", err)
	}
	return false
}

// cleanupSourceDirs 在源文件删除后清理源端空目录链（深层优先）。
// 目录非空说明还有其它文件未处理完，直接停止，避免误删。
func (s *Service) cleanupSourceDirs(ctx context.Context, sourceAccountID int64, dirs []domain.SourceCleanupDir) {
	if s.files == nil || sourceAccountID <= 0 || len(dirs) == 0 {
		return
	}
	cleanCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 2*time.Minute)
	defer cancel()
	for _, dir := range dirs {
		if strings.TrimSpace(dir.ID) == "" {
			continue
		}
		items, err := s.files.List(cleanCtx, sourceAccountID, dir.ID, true)
		if err != nil {
			if isOrganizeSourceMissing(err) {
				continue
			}
			break
		}
		if len(items) > 0 {
			time.Sleep(crossTransferEmptyDirVerifyDelay)
			items, err = s.files.List(cleanCtx, sourceAccountID, dir.ID, true)
			if err != nil || len(items) > 0 {
				break
			}
		}
		if err := s.files.DeleteFiles(cleanCtx, sourceAccountID, []string{dir.ID}, dir.ParentID); err != nil && !isOrganizeSourceMissing(err) {
			if s.log != nil {
				s.log.Warn("跨盘整理清理源端空目录失败", "source_account_id", sourceAccountID, "dir_id", dir.ID, "err", err)
			}
			break
		}
	}
}

const crossTransferEmptyDirVerifyDelay = 800 * time.Millisecond

func isOrganizeSourceMissing(err error) bool {
	if err == nil {
		return false
	}
	if ae, ok := domain.AsAppError(err); ok && ae.Code == domain.CodeNotFound {
		return true
	}
	msg := strings.ToLower(err.Error())
	return strings.Contains(msg, "not found") ||
		strings.Contains(msg, "不存在") ||
		strings.Contains(msg, "not exist") ||
		strings.Contains(msg, "no such file")
}
