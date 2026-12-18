package upload

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
	"time"

	"litepan/internal/core/driverexec"
	"litepan/internal/domain"
	"litepan/internal/driver"
	"litepan/internal/eventbus"
	"litepan/internal/playback"
	"litepan/pkg/speedsmoother"
	"litepan/pkg/timeutil"
)

func (m *Manager) executeCrossTransferDownload(ctx context.Context, taskID string) bool {
	m.mu.Lock()
	st, ok := m.tasks[taskID]
	if !ok {
		m.mu.Unlock()
		return false
	}
	localPath := st.localPath
	sourceAccountID := st.SourceAccountID
	sourceFileID := st.SourceFileID
	totalBytes := st.TotalBytes
	m.mu.Unlock()

	if m.playback == nil {
		m.failTask(taskID, "播放服务未就绪")
		return false
	}
	if sourceAccountID <= 0 || strings.TrimSpace(sourceFileID) == "" {
		m.failTask(taskID, "跨盘源文件信息不完整")
		return false
	}
	if localPath == "" {
		m.failTask(taskID, "跨盘临时文件路径为空")
		return false
	}
	if err := os.MkdirAll(filepath.Dir(localPath), 0o755); err != nil {
		m.failTask(taskID, err.Error())
		return false
	}
	existingDownloaded, err := crossTransferResumeOffset(localPath)
	if err != nil {
		m.failTask(taskID, err.Error())
		return false
	}
	if totalBytes > 0 && existingDownloaded > totalBytes {
		existingDownloaded = 0
	}
	if totalBytes <= 0 {
		existingDownloaded = 0
	}

	started := false
	m.patch(taskID, func(st *taskState) {
		if ctx.Err() != nil || st.Status != StatusPending {
			return
		}
		started = true
		st.Status = StatusRunning
		st.Phase = PhaseDownloading
		st.Progress = calcProgress(existingDownloaded, totalBytes)
		st.DownloadedBytes = existingDownloaded
		st.UploadedBytes = 0
		st.SpeedBytesPerSecond = 0
		if existingDownloaded > 0 {
			st.Message = "正在继续从源盘下载"
		} else {
			st.Message = "正在从源盘下载"
		}
		st.Error = ""
		st.resumeData = nil
		st.speed.Reset()
	})
	if !started {
		return false
	}

	res, err := m.playback.Resolve(ctx, sourceAccountID, sourceFileID, "", false, false)
	if err != nil {
		m.finishCrossTransferDownloadError(ctx, taskID, translateError(err.Error()))
		return false
	}
	if res.Link.URL == "" {
		m.finishCrossTransferDownloadError(ctx, taskID, "无法解析源盘下载地址")
		return false
	}
	if res.File.Size > 0 {
		totalBytes = res.File.Size
	} else if res.Link.Size > 0 {
		totalBytes = res.Link.Size
	}
	if totalBytes > 0 && existingDownloaded > totalBytes {
		existingDownloaded = 0
	}
	if totalBytes > 0 && existingDownloaded == totalBytes {
		_ = os.Remove(localPath + ".download")
		return m.finishCrossTransferDownloadSuccess(ctx, taskID, totalBytes, totalBytes)
	}
	resumed := totalBytes > 0 && existingDownloaded > 0
	file, err := openCrossTransferTempFile(localPath, resumed)
	if err != nil {
		m.finishCrossTransferDownloadError(ctx, taskID, err.Error())
		return false
	}
	defer func() {
		if file != nil {
			_ = file.Close()
		}
	}()

	if resumed {
		if err := file.Truncate(existingDownloaded); err != nil {
			m.finishCrossTransferDownloadError(ctx, taskID, err.Error())
			return false
		}
		if _, err := file.Seek(existingDownloaded, io.SeekStart); err != nil {
			m.finishCrossTransferDownloadError(ctx, taskID, err.Error())
			return false
		}
	}

	downloaded := existingDownloaded
	prefix := existingDownloaded
	sessionDownloaded := int64(0)
	speed := speedsmoother.NewDefault()
	lastEmit := time.Now()
	progress := &crossTransferProgressWriter{writer: file, onWrite: func(n int64) {
		downloaded += n
		sessionDownloaded += n
		now := time.Now()
		if now.Sub(lastEmit) < progressInterval {
			return
		}
		message := "正在从源盘下载"
		if resumed {
			message = "正在继续从源盘下载"
		}
		m.updateDownloadProgress(taskID, downloaded, totalBytes, message, speed.Sample(sessionDownloaded, now, "download").Display)
		lastEmit = now
	}}
	copyFull := func() error {
		// 整流只在单次下载内安全续读。
		prefix = 0
		if err := saveCrossTransferCheckpoint(file, 0); err != nil {
			return err
		}
		size, err := m.playback.CopyOriginalFull(ctx, progress, sourceAccountID, sourceFileID, res)
		if err == nil {
			totalBytes = size
		}
		return err
	}
	if totalBytes > 0 {
		if err = saveCrossTransferCheckpoint(file, prefix); err == nil {
			checkpoint := newTransferCheckpoint(file, prefix)
			prefix, err = m.playback.DownloadOriginal(ctx, file, sourceAccountID, sourceFileID, res, existingDownloaded, totalBytes-1, func(n, contiguous int64) error {
				progress.onWrite(n)
				checkpoint.update(contiguous)
				return nil
			})
			checkpoint.stop()
		}
		// 所有 worker 已退出，再截断乱序尾部；暂停与失败恢复均只使用连续前缀。
		if truncateErr := file.Truncate(prefix); truncateErr != nil {
			err = truncateErr
		} else if checkpointErr := saveCrossTransferCheckpoint(file, prefix); checkpointErr != nil {
			err = checkpointErr
		}
	} else {
		err = copyFull()
	}
	if err != nil && errors.Is(err, playback.ErrInvalidRangeResponse) {
		if closeErr := file.Close(); closeErr != nil {
			m.finishCrossTransferDownloadError(ctx, taskID, closeErr.Error())
			return false
		}
		file, err = openCrossTransferTempFile(localPath, false)
		if err != nil {
			m.finishCrossTransferDownloadError(ctx, taskID, err.Error())
			return false
		}
		resumed = false
		downloaded = 0
		sessionDownloaded = 0
		speed.Reset()
		lastEmit = time.Now()
		progress.writer = file
		err = copyFull()
	}
	if err != nil {
		// 实际保留的连续断点可能小于乱序写入累计量。
		m.updateDownloadProgress(taskID, prefix, totalBytes, "源盘下载已停止", 0)
		m.finishCrossTransferDownloadError(ctx, taskID, translateError(err.Error()))
		return false
	}
	if downloaded <= 0 {
		m.finishCrossTransferDownloadError(ctx, taskID, "源盘下载为空文件")
		return false
	}
	if downloaded != totalBytes {
		m.finishCrossTransferDownloadError(ctx, taskID, fmt.Sprintf("源盘下载不完整：已下载 %d 字节，预期 %d 字节", downloaded, totalBytes))
		return false
	}
	if err := file.Sync(); err != nil {
		m.finishCrossTransferDownloadError(ctx, taskID, err.Error())
		return false
	}
	if err := file.Close(); err != nil {
		m.finishCrossTransferDownloadError(ctx, taskID, err.Error())
		return false
	}
	file = nil
	_ = os.Remove(localPath + ".download")
	return m.finishCrossTransferDownloadSuccess(ctx, taskID, downloaded, totalBytes)
}

func (m *Manager) finishCrossTransferDownloadSuccess(ctx context.Context, taskID string, downloaded, totalBytes int64) bool {
	folderID, displayPath, err := m.resolveCrossTransferTarget(ctx, taskID)
	if err != nil {
		m.finishCrossTransferDownloadError(ctx, taskID, translateError(err.Error()))
		return false
	}
	// 下载已完成、转入上传阶段：这是任务生命周期的正常推进，不能被此前的
	// 取消信号打断。否则任务停在 running、既没有 goroutine 在跑、又不属于
	// 可恢复状态（Resume 只接受 paused/failed/canceled），成为永久僵尸。
	// 用户此刻的暂停/删除意图由各自的操作路径负责落状态，这里只推进 phase。
	m.patch(taskID, func(st *taskState) {
		m.setCrossTransferUploadingLocked(st, downloaded, totalBytes, folderID, displayPath)
	})
	return true
}

// setCrossTransferUploadingLocked 把下载完成的任务推进到上传阶段。
// 下载已经真实完成，必须让 phase / 下载字节数继续前进，否则任务会停在
// running 却没有 goroutine 在跑，成为不可恢复的僵尸。
// Status 则尊重用户在此期间已做的操作（暂停/删除）：只在仍为 running 时
// 才推进到 pending；用户已暂停的保持 paused，继续时从上传阶段接着走。
func (m *Manager) setCrossTransferUploadingLocked(st *taskState, downloaded, totalBytes int64, folderID, displayPath string) {
	if st.Status == StatusRunning {
		st.Status = StatusPending
	}
	st.Phase = PhaseUploading
	st.Progress = 0
	st.DownloadedBytes = downloaded
	st.TotalBytes = totalBytes
	st.TargetPath = folderID
	st.TargetDisplayPath = displayPath
	st.SpeedBytesPerSecond = 0
	if st.Status == StatusPending {
		st.Message = "源盘下载完成，等待上传"
		st.Error = ""
	}
	st.speed.Reset()
}

func (m *Manager) executeUpload(ctx context.Context, taskID string) {
	m.mu.Lock()
	st, ok := m.tasks[taskID]
	if !ok {
		m.mu.Unlock()
		return
	}
	resume := cloneMap(st.resumeData)
	resuming := len(resume) > 0
	progress, uploaded := resumedProgress(st)
	accountID := st.AccountID
	clientTaskID := st.ClientTaskID
	localPath := st.localPath
	cleanupLocalMode := st.CleanupLocalMode
	cleanupLocalPath := st.CleanupLocalPath
	fileName := st.FileName
	targetPath := st.TargetPath
	conflictPolicy := st.conflictPolicy
	sourceType := st.SourceType
	sourceAccountID := st.SourceAccountID
	sourceFileID := st.SourceFileID
	sourceParentID := st.SourceParentID
	deleteSourceOnSuccess := st.DeleteSourceOnSuccess
	sourceCleanupDirs := st.SourceCleanupDirs
	m.mu.Unlock()

	msg := "正在上传到网盘"
	if resuming {
		msg = "正在继续上传到网盘"
	}
	if sourceType == SourceTypeCrossTransfer {
		msg = "正在上传到目标网盘"
		if resuming {
			msg = "正在继续上传到目标网盘"
		}
	}
	started := false
	m.patch(taskID, func(st *taskState) {
		if ctx.Err() != nil || st.Status != StatusPending {
			return
		}
		started = true
		st.Status = StatusRunning
		st.Phase = PhaseUploading
		st.Progress = progress
		st.UploadedBytes = uploaded
		st.SpeedBytesPerSecond = 0
		st.Message = msg
		st.Error = ""
		st.speed.Reset()
	})
	if !started {
		return
	}

	entryName := uploadEntryName(fileName)

	result, err := m.runLocalUpload(ctx, accountID, driver.LocalUploadRequest{
		LocalPath:      localPath,
		FileName:       entryName,
		ParentID:       targetPath,
		ConflictPolicy: conflictPolicy,
		ResumeState:    resume,
		OnResumeState: func(state map[string]any) {
			m.applyResumeState(taskID, state)
		},
		OnProgress: func(uploaded, total int64, message string) {
			m.updateProgress(taskID, uploaded, total, message)
		},
	})

	// 上传失败且疑似目标目录失效时，重建目录并重试一次。
	// 覆盖：目标盘清理、规划期提前创建的 ID 过期、长时间排队后 ID 变更等场景。
	if err != nil && m.isTargetDirError(err) && targetPath != "" {
		if rebuilt, rebuildErr := m.rebuildUploadParent(ctx, taskID); rebuildErr == nil && rebuilt != targetPath {
			targetPath = rebuilt
			m.patch(taskID, func(st *taskState) { st.TargetPath = rebuilt })
			m.log.Info("目标目录失效，重建后重试上传", "task_id", taskID, "new_id", rebuilt)
			result, err = m.runLocalUpload(ctx, accountID, driver.LocalUploadRequest{
				LocalPath:      localPath,
				FileName:       entryName,
				ParentID:       targetPath,
				ConflictPolicy: conflictPolicy,
				ResumeState:    resume,
				OnResumeState: func(state map[string]any) {
					m.applyResumeState(taskID, state)
				},
				OnProgress: func(uploaded, total int64, message string) {
					m.updateProgress(taskID, uploaded, total, message)
				},
			})
		}
	}

	m.mu.Lock()
	st, ok = m.tasks[taskID]
	if !ok {
		m.mu.Unlock()
		return
	}
	mode := st.cancelMode
	m.mu.Unlock()

	if err != nil {
		if ctx.Err() != nil {
			if mode == "pause" {
				m.patch(taskID, func(st *taskState) {
					// 接受两种暂停意图已落地的状态：
					// · paused：Pause() 已改状态；
					// · running + cancelMode=pause：Stop() 只设了标记未改状态，
					//    需要由这里落为 paused，否则关机会留下 running 僵尸。
					// 用户已继续（pending、cancelMode 清空）或进入终态时不得覆盖。
					if st.Status == StatusPaused {
						st.SpeedBytesPerSecond = 0
						st.Message = pausedMessage(st)
						return
					}
					if st.Status == StatusRunning && st.cancelMode == "pause" {
						st.Status = StatusPaused
						st.SpeedBytesPerSecond = 0
						st.Message = pausedMessage(st)
					}
				})
				return
			}
			m.patch(taskID, func(st *taskState) {
				if !allowWorkerCancel(st) {
					// 状态已被用户操作接管（暂停后继续 → pending、终态），放弃取消收尾。
					return
				}
				st.Status = StatusCanceled
				st.SpeedBytesPerSecond = 0
				st.Message = "上传任务已取消"
				st.Error = "上传任务已取消"
			})
			// 终态统一走磁盘感知释放：中转文件仍在就保留预扣，已不在则回收。
			m.releaseTaskTempBytesIfTerminal(taskID)
			return
		}
		if shouldResetResumeState(err.Error()) {
			m.patch(taskID, func(st *taskState) {
				if !allowWorkerFail(st) {
					return
				}
				st.Status = StatusFailed
				st.SpeedBytesPerSecond = 0
				st.Message = "上传失败"
				st.Error = translateError(err.Error())
				st.resumeData = nil
				st.UploadedBytes = 0
				st.Progress = 0
			})
			// 清空续传状态后文件仍需保留在磁盘等待用户重试，预扣随文件走。
			m.releaseTaskTempBytesIfTerminal(taskID)
			return
		}
		m.failTask(taskID, err.Error())
		return
	}

	status := StatusSuccess
	msg = result.Message
	if result.Skipped {
		status = StatusSkipped
	}
	m.cleanupLocalSource(localPath, cleanupLocalPath, cleanupLocalMode)
	m.releaseTaskTempBytes(taskID)
	finalizeSource := func() {
		if status != StatusSuccess || sourceType != SourceTypeCrossTransfer || !deleteSourceOnSuccess {
			return
		}
		// 删源前先确认目标文件真实存在。上传接口返回成功但目标文件随后被
		// 删除/清理，或结果里没有 file_id 时，宁可保留源文件也不能误删。
		if !m.targetUploadFileExists(ctx, accountID, result.FileID) {
			return
		}
		if m.deleteCrossTransferSource(sourceAccountID, sourceFileID, sourceParentID, fileName) {
			m.cleanupSourceDirs(sourceAccountID, sourceCleanupDirs)
		}
	}
	// 仅目录整理 relay 需要在 success 落盘前完成删源与空目录清理：
	// 整理任务会等待该任务终态，提前完成收尾才能避免“任务已完成但源目录还在”。
	// 其他跨盘任务沿用原先顺序，不改变既有行为。
	organizeRelay := strings.HasPrefix(clientTaskID, OrganizeRelayClientPrefix)
	if organizeRelay {
		finalizeSource()
	}
	m.patch(taskID, func(st *taskState) {
		st.Status = status
		st.Phase = PhaseUploading
		st.Progress = 100
		st.DownloadedBytes = st.TotalBytes
		st.UploadedBytes = st.TotalBytes
		st.SpeedBytesPerSecond = 0
		st.Message = msg
		st.Error = ""
		st.resumeData = nil
		resultMeta := retainBatchRootMetadata(st.Result)
		st.Result = map[string]any{
			"file_id":   result.FileID,
			"parent_id": result.ParentID,
			"file_name": result.FileName,
			"size":      result.Size,
		}
		for key, value := range resultMeta {
			st.Result[key] = value
		}
	})
	if !organizeRelay {
		finalizeSource()
	}
	if m.files == nil && m.bus != nil {
		parentID := result.ParentID
		if parentID == "" {
			parentID = targetPath
		}
		m.bus.Publish(context.Background(), eventbus.FileMutated{
			AccountID: accountID,
			Op:        "upload",
			ParentID:  parentID,
			FileID:    result.FileID,
		})
	}
	m.publishOfflineHandoffCompleted(taskID)
}

// targetUploadFileExists 在删源前复核目标文件是否真实存在。
// 使用 WithoutCancel 避免用户此刻取消任务导致复核被跳过而直接删源。
func (m *Manager) targetUploadFileExists(ctx context.Context, accountID int64, fileID string) bool {
	if m.files == nil || strings.TrimSpace(fileID) == "" {
		return false
	}
	verifyCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 20*time.Second)
	defer cancel()
	info, err := m.files.Info(verifyCtx, accountID, fileID)
	if err == nil && info != nil {
		return true
	}
	if m.log != nil {
		m.log.Warn("目标文件复核失败，保留源文件", "account_id", accountID, "file_id", fileID, "err", err)
	}
	return false
}

// deleteCrossTransferSource 跨盘整理任务上传成功后删除源盘文件（move 语义收尾）。
// 删除失败仅记录日志，不影响任务结果；源文件可能已被手动清理，未找到视为成功。
func (m *Manager) deleteCrossTransferSource(sourceAccountID int64, sourceFileID, sourceParentID, fileName string) bool {
	if m.files == nil {
		return false
	}
	if sourceAccountID <= 0 || strings.TrimSpace(sourceFileID) == "" {
		return false
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	err := m.files.DeleteFiles(ctx, sourceAccountID, []string{sourceFileID}, sourceParentID)
	if err == nil || isSourceMissing(err) {
		return true
	}
	if m.log != nil {
		m.log.Warn("跨盘整理删除源文件失败，请手动清理", "source_account_id", sourceAccountID, "source_file_id", sourceFileID, "file_name", fileName, "err", err)
	}
	return false
}

// cleanupSourceDirs 在源文件内容被删除后，从最深层开始清理空目录。
// 网盘列目录有最终一致性延迟，空列表需要二次确认；非空目录直接跳过，
// 其它并发上传/未传输完的文件仍留在目录里时不会误删。
func (m *Manager) cleanupSourceDirs(sourceAccountID int64, dirs []domain.SourceCleanupDir) {
	if m.files == nil || sourceAccountID <= 0 || len(dirs) == 0 {
		return
	}
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Minute)
	defer cancel()
	for _, dir := range dirs {
		if strings.TrimSpace(dir.ID) == "" {
			continue
		}
		items, err := m.files.List(ctx, sourceAccountID, dir.ID, true)
		if err != nil {
			if isSourceMissing(err) {
				continue
			}
			break
		}
		if len(items) > 0 {
			time.Sleep(crossTransferEmptyDirVerifyDelay)
			items, err = m.files.List(ctx, sourceAccountID, dir.ID, true)
			if err != nil || len(items) > 0 {
				break
			}
		}
		if err := m.files.DeleteFiles(ctx, sourceAccountID, []string{dir.ID}, dir.ParentID); err != nil && !isSourceMissing(err) {
			if m.log != nil {
				m.log.Warn("跨盘整理清理源端空目录失败", "source_account_id", sourceAccountID, "dir_id", dir.ID, "err", err)
			}
			break
		}
	}
}

const crossTransferEmptyDirVerifyDelay = 800 * time.Millisecond

func isSourceMissing(err error) bool {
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

func shouldResetResumeState(errMsg string) bool {
	lower := strings.ToLower(errMsg)
	return strings.Contains(lower, "invalidpartorder") || strings.Contains(lower, "previous part hash context")
}

const downloadPersistInterval = 2 * time.Second

func (m *Manager) updateDownloadProgress(taskID string, downloaded, total int64, message string, speed float64) {
	progress := calcProgress(downloaded, total)
	now := time.Now()
	var snap *taskState
	m.mu.Lock()
	st, ok := m.tasks[taskID]
	if !ok {
		m.mu.Unlock()
		return
	}
	// 进度回报只允许描述"正在下载/即将开始下载"的任务：
	// - pending 是阶段切换（下载→上传→下载）或刚获槽位的正常前置态，必须
	//   保留原来的"推进到 running"语义，否则跨盘任务会卡在 pending 不进入上传；
	// - paused/失败/取消/终态的迟到回调不得复活成 running，否则暂停置位的
	//   paused 被覆盖后，取消收尾会看到"运行中"而误判为已取消。
	if st.Status != StatusPending && st.Status != StatusRunning {
		m.mu.Unlock()
		return
	}
	st.Status = StatusRunning
	st.Phase = PhaseDownloading
	st.Progress = progress
	st.DownloadedBytes = downloaded
	st.TotalBytes = total
	st.SpeedBytesPerSecond = speed
	st.Message = message
	st.Error = ""
	st.UpdatedAt = timeutil.UnixFloat(now)
	if st.lastEmit.IsZero() || now.Sub(st.lastEmit) >= downloadPersistInterval || (total > 0 && downloaded >= total) {
		st.lastEmit = now
		snap = st
	}
	m.mu.Unlock()
	if snap != nil {
		_ = m.persistTask(snap)
	}
	m.broadcast(taskID)
}

func (m *Manager) finishCrossTransferDownloadError(ctx context.Context, taskID, errMsg string) {
	m.mu.Lock()
	st, ok := m.tasks[taskID]
	if !ok {
		m.mu.Unlock()
		return
	}
	mode := st.cancelMode
	m.mu.Unlock()

	if ctx.Err() != nil {
		m.patch(taskID, func(st *taskState) {
			switch {
			case st.Status == StatusPaused && mode == "pause":
				// 暂停请求已先行置位：保持暂停态（保留断点续传），等待用户继续。
				st.Status = StatusPaused
				st.Phase = PhaseDownloading
				st.SpeedBytesPerSecond = 0
				st.Message = "源盘下载已暂停"
				st.Error = ""
			case allowWorkerCancel(st):
				// 运行中被取消（删除/系统停止）。
				st.Status = StatusCanceled
				st.Phase = PhaseDownloading
				st.SpeedBytesPerSecond = 0
				st.Message = "跨盘任务已取消"
				st.Error = "跨盘任务已取消"
			default:
				// 状态已被用户操作接管（暂停后继续 → pending、终态），忽略本次收尾。
			}
		})
		// 删除/系统停止导致的取消：任务离开活动队列，释放预扣配额。
		m.releaseTaskTempBytesIfTerminal(taskID)
		return
	}
	// 真实错误：暂停请求与错误并发时（Pause 已置 paused、cancel 尚未传播），
	// 不能把已暂停的任务覆盖成失败。
	m.patch(taskID, func(st *taskState) {
		if !allowWorkerFail(st) {
			return
		}
		st.Status = StatusFailed
		st.Phase = PhaseDownloading
		st.SpeedBytesPerSecond = 0
		st.Message = "源盘下载失败"
		st.Error = errMsg
	})
	m.releaseTaskTempBytesIfTerminal(taskID)
}

// isTargetDirError 判断上传错误是否疑似"目标父目录不存在"。
// 各驱动文案不同，统一按关键词匹配；宁可多重建一次目录（幂等），
// 也不要让可自愈的目录失效直接变成失败任务。
func (m *Manager) isTargetDirError(err error) bool {
	if err == nil {
		return false
	}
	msg := strings.ToLower(err.Error())
	for _, kw := range []string{
		"父文件夹", "父目录", "parent", "文件夹不存在", "目录不存在",
		"folder not found", "directory not found", "not a folder",
	} {
		if strings.Contains(msg, kw) {
			return true
		}
	}
	return false
}

// rebuildUploadParent 在目标目录 ID 失效时按 RelDir / TargetDisplayPath 重建。
func (m *Manager) rebuildUploadParent(ctx context.Context, taskID string) (string, error) {
	m.mu.Lock()
	st, ok := m.tasks[taskID]
	if !ok {
		m.mu.Unlock()
		return "", domain.Errorf(domain.CodeNotFound, "任务不存在")
	}
	accountID := st.AccountID
	relDir := strings.Trim(st.RelDir, "/")
	displayPath := strings.Trim(st.TargetDisplayPath, "/")
	m.mu.Unlock()

	if m.files == nil {
		return "", domain.Errorf(domain.CodeInternal, "文件服务未就绪")
	}
	for _, rebuild := range []string{relDir, displayPath} {
		if rebuild == "" {
			continue
		}
		folderID, err := ensureUploadTargetDir(ctx, m.files, m.targetDirCache, accountID, "", rebuild)
		if err == nil && folderID != "" {
			return folderID, nil
		}
	}
	return "", domain.Errorf(domain.CodeNotFound, "目标目录无法重建（任务 %s）", taskID)
}

func (m *Manager) resolveCrossTransferTarget(ctx context.Context, taskID string) (string, string, error) {
	m.mu.Lock()
	st, ok := m.tasks[taskID]
	if !ok {
		m.mu.Unlock()
		return "", "", domain.Errorf(domain.CodeNotFound, "上传任务不存在")
	}
	accountID := st.AccountID
	rootID := st.TargetPath
	relDir := st.RelDir
	displayPath := st.TargetDisplayPath
	m.mu.Unlock()

	folderID, err := ensureUploadTargetDir(ctx, m.files, m.targetDirCache, accountID, rootID, relDir)
	if err != nil {
		return "", "", err
	}
	return folderID, joinUploadDisplayPath(displayPath, relDir), nil
}

func openCrossTransferTempFile(localPath string, resume bool) (*os.File, error) {
	if resume {
		return os.OpenFile(localPath, os.O_WRONLY|os.O_CREATE, 0o644)
	}
	return os.Create(localPath)
}

type crossTransferProgressWriter struct {
	writer  io.Writer
	onWrite func(int64)
}

func (w *crossTransferProgressWriter) Write(p []byte) (int, error) {
	n, err := w.writer.Write(p)
	if n > 0 && w.onWrite != nil {
		w.onWrite(int64(n))
	}
	return n, err
}

func (m *Manager) deleteUploadedFile(ctx context.Context, st *taskState) error {
	if st.Result == nil {
		return nil
	}
	raw, _ := st.Result["file_id"].(string)
	if raw == "" {
		return nil
	}
	if err := m.exec.Check(ctx, st.AccountID); err != nil {
		return err
	}
	err := m.exec.Run(ctx, st.AccountID, func(drv driver.Driver) error {
		deleter, err := driverexec.Require[driver.Deleter](drv)
		if err != nil {
			return err
		}
		return deleter.DeleteFiles(ctx, []string{raw})
	})
	if err != nil {
		return err
	}
	m.publishUploadedFileDeleted(st, raw)
	return nil
}

// deleteUploadedFiles 批量删除已上传的网盘文件（一次请求，驱动支持批量删除）。
func (m *Manager) deleteUploadedFiles(ctx context.Context, accountID int64, fileIDs []string) error {
	if len(fileIDs) == 0 {
		return nil
	}
	if err := m.exec.Check(ctx, accountID); err != nil {
		return err
	}
	return m.exec.Run(ctx, accountID, func(drv driver.Driver) error {
		deleter, err := driverexec.Require[driver.Deleter](drv)
		if err != nil {
			return err
		}
		return deleter.DeleteFiles(ctx, fileIDs)
	})
}

func (m *Manager) publishUploadedFileDeleted(st *taskState, fileID string) {
	if m.bus == nil {
		return
	}
	parentID, _ := st.Result["parent_id"].(string)
	if parentID == "" {
		parentID = st.TargetPath
	}
	m.bus.Publish(context.Background(), eventbus.FileMutated{
		AccountID: st.AccountID,
		Op:        "delete",
		ParentID:  parentID,
		FileIDs:   []string{fileID},
	})
}
