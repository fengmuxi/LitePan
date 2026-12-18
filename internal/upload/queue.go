package upload

import (
	"context"
	"time"

	"litepan/internal/settings"
	"litepan/internal/startupwait"
	"litepan/pkg/timeutil"
)

type queueSlotKind int

const (
	queueSlotNone queueSlotKind = iota
	queueSlotUpload
	queueSlotDownload
)

func (m *Manager) RefreshConcurrencyLimit(ctx context.Context) int {
	limit := defaultLimit
	if m.settings != nil {
		v := m.settings.Int(settings.KeyUploadTaskConcurrency)
		if v > 0 {
			limit = v
		}
	}
	m.mu.Lock()
	m.limit = limit
	m.mu.Unlock()
	m.runCond.Broadcast()
	return limit
}

// TempUsage 返回当前跨盘下载任务预占的临时空间与配置上限（字节）。
// quota<=0 表示不限；两者均在 mu 保护下读取，避免与准入/释放竞态。
func (m *Manager) TempUsage() (used, quota int64) {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.tempReservedBytes, m.tempQuotaBytes
}

// RefreshTempQuota 刷新跨盘下载临时文件总配额（MB 转字节），0 表示不限制。
// 调小配额不回收已占用空间，只阻止新的下载任务准入。
func (m *Manager) RefreshTempQuota(ctx context.Context) int64 {
	quotaMB := 0
	if m.settings != nil {
		if v := m.settings.Int(settings.KeyUploadTempQuotaMB); v > 0 {
			quotaMB = v
		}
	}
	quotaBytes := int64(quotaMB) * 1024 * 1024
	m.mu.Lock()
	m.tempQuotaBytes = quotaBytes
	m.mu.Unlock()
	m.runCond.Broadcast()
	return quotaBytes
}

// canReserveTempBytes 判断一个下载任务能否预扣临时空间。
// 单文件本身超过总配额时放行，避免队列永久阻塞。
// canReserveTempBytesLocked 判断一个下载任务能否预扣临时空间。
// alreadyReserved 为该任务此前已计入 tempReservedBytes 的部分，重试时不应重复计算。
func (m *Manager) canReserveTempBytesLocked(size, alreadyReserved int64) bool {
	if m.tempQuotaBytes <= 0 || size <= 0 || size > m.tempQuotaBytes {
		return true
	}
	return m.tempReservedBytes-alreadyReserved+size <= m.tempQuotaBytes
}

// reserveTempBytesLocked 在下载任务获得槽位时预扣并记录到任务上，
// 返回预扣额（单文件超限或不限额时记 0，避免双重计数）。
func (m *Manager) reserveTempBytesLocked(st *taskState, size int64) int64 {
	if st == nil || m.tempQuotaBytes <= 0 || size <= 0 || size > m.tempQuotaBytes {
		return 0
	}
	// 失败/暂停重试时该文件仍占着空间，预扣记录也还在：不要重复计数。
	if st.tempReserved > 0 {
		return 0
	}
	st.tempReserved = size
	m.tempReservedBytes += size
	return size
}

// releaseTaskTempBytes 释放任务记录的预扣额并唤醒等待中的下载任务。
// 重复调用是安全的：释放后会把 st.tempReserved 清零。
func (m *Manager) releaseTaskTempBytes(taskID string) {
	m.mu.Lock()
	st, ok := m.tasks[taskID]
	if !ok || st.tempReserved <= 0 {
		m.mu.Unlock()
		return
	}
	size := st.tempReserved
	st.tempReserved = 0
	m.tempReservedBytes -= size
	if m.tempReservedBytes < 0 {
		m.tempReservedBytes = 0
	}
	m.mu.Unlock()
	m.runCond.Broadcast()
}

// releaseTaskTempBytesIfTerminal 仅在任务已离开活动队列（失败/取消/成功）
// 且磁盘上已无对应跨盘中转文件时释放预扣配额。
//
// 这里不能只看状态：失败/取消任务的临时文件默认保留数天供续传，
// 若进入终态就立刻清零预扣，TempUsage 会低于真实磁盘占用，导致
// canReserveTempBytesLocked 持续放行新下载任务，最终磁盘超出上限。
// 配额必须与磁盘文件同生共死——文件还在就继续计入，文件真正删掉后
// 由 CleanupExpiredFailedTemp / cleanupLocalSourceAfterDelete 等路径释放。
//
// 暂停/等待中的任务同理保留预扣（文件还在，恢复后继续用）。
// 返回是否真正释放，供调用方决定是否广播唤醒等待中的下载任务。
func (m *Manager) releaseTaskTempBytesIfTerminal(taskID string) bool {
	m.mu.Lock()
	st, ok := m.tasks[taskID]
	// 暂停不是终态：临时文件还在，用户恢复后继续用，预扣必须保留，
	// 否则恢复时会重新预扣导致配额重复计数。
	if !ok || st.tempReserved <= 0 || isActiveUploadStatus(st.Status) || st.Status == StatusPaused {
		m.mu.Unlock()
		return false
	}
	// 终态但中转文件仍在磁盘：保留预扣，等文件被真正删除时再释放。
	if m.crossTransferTempFileExists(st) {
		m.mu.Unlock()
		return false
	}
	size := st.tempReserved
	st.tempReserved = 0
	m.tempReservedBytes -= size
	if m.tempReservedBytes < 0 {
		m.tempReservedBytes = 0
	}
	m.mu.Unlock()
	m.runCond.Broadcast()
	return true
}

// releaseTempBytesSize 按字节数释放，供启动校准后按实际文件大小回收的场景使用。
func (m *Manager) releaseTempBytesSize(size int64) {
	if size <= 0 {
		return
	}
	m.mu.Lock()
	m.tempReservedBytes -= size
	if m.tempReservedBytes < 0 {
		m.tempReservedBytes = 0
	}
	m.mu.Unlock()
	m.runCond.Broadcast()
}

func (m *Manager) taskSlotKindLocked(st *taskState) queueSlotKind {
	if isCrossTransferDownload(st) {
		return queueSlotDownload
	}
	return queueSlotUpload
}

func (m *Manager) canAcquireSlotLocked(kind queueSlotKind, st *taskState, fileBytes int64) bool {
	switch kind {
	case queueSlotDownload:
		already := int64(0)
		if st != nil {
			already = st.tempReserved
		}
		return m.runningDownloads < m.limit && m.canReserveTempBytesLocked(fileBytes, already)
	case queueSlotUpload:
		return m.runningUploads < m.limit
	default:
		return false
	}
}

func (m *Manager) acquireSlotLocked(kind queueSlotKind, st *taskState, fileBytes int64) {
	switch kind {
	case queueSlotDownload:
		m.runningDownloads++
		m.reserveTempBytesLocked(st, fileBytes)
	case queueSlotUpload:
		m.runningUploads++
	}
}

func (m *Manager) releaseSlot(kind queueSlotKind) {
	m.mu.Lock()
	switch kind {
	case queueSlotDownload:
		if m.runningDownloads > 0 {
			m.runningDownloads--
		}
	case queueSlotUpload:
		if m.runningUploads > 0 {
			m.runningUploads--
		}
	}
	m.mu.Unlock()
	m.runCond.Broadcast()
}

// pendingMessageWithQuota 在等待原因里区分「临时空间已满」，便于任务面板排障。
func pendingMessageWithQuota(st *taskState, quotaFull bool) string {
	if st == nil {
		return "等待上传"
	}
	if st.resumePriority {
		if isCrossTransferDownload(st) {
			if quotaFull {
				return "等待临时空间释放后继续源盘下载"
			}
			return "准备继续源盘下载"
		}
		return "准备继续上传"
	}
	if isCrossTransferDownload(st) {
		if quotaFull {
			return "等待临时空间释放后从源盘下载"
		}
		return "等待源盘下载"
	}
	if len(st.resumeData) > 0 {
		return "准备继续上传"
	}
	return "等待上传"
}

func pendingTaskPrecedesLocked(a, b *taskState) bool {
	if a == nil || b == nil {
		return false
	}
	if a.resumePriority != b.resumePriority {
		return a.resumePriority
	}
	aq := a.QueueOrder
	bq := b.QueueOrder
	switch {
	case aq > 0 && bq > 0 && aq != bq:
		return aq < bq
	case aq > 0 && bq <= 0:
		return true
	case aq <= 0 && bq > 0:
		return false
	case a.CreatedAt != b.CreatedAt:
		return a.CreatedAt < b.CreatedAt
	default:
		return a.TaskID < b.TaskID
	}
}

func (m *Manager) isNextPendingTaskLocked(taskID string, kind queueSlotKind) bool {
	current, ok := m.tasks[taskID]
	if !ok || current.Status != StatusPending || m.taskSlotKindLocked(current) != kind {
		return false
	}
	for id, other := range m.tasks {
		if id == taskID || other == nil || other.Status != StatusPending {
			continue
		}
		if m.taskSlotKindLocked(other) != kind {
			continue
		}
		if pendingTaskPrecedesLocked(other, current) {
			return false
		}
	}
	return true
}

func (m *Manager) acquireRunSlot(taskID string, done chan struct{}, cancel context.CancelFunc) (queueSlotKind, bool) {
	m.mu.Lock()
	waitingUpdated := false
	for {
		st, ok := m.tasks[taskID]
		if !ok || m.stopping || st.runDone != done || st.Status != StatusPending {
			m.mu.Unlock()
			if waitingUpdated {
				m.broadcast(taskID)
			}
			return queueSlotNone, false
		}
		kind := m.taskSlotKindLocked(st)
		fileBytes := int64(0)
		if kind == queueSlotDownload {
			fileBytes = st.TotalBytes
		}
		quotaFull := kind == queueSlotDownload && !m.canReserveTempBytesLocked(fileBytes, st.tempReserved)
		if m.canAcquireSlotLocked(kind, st, fileBytes) && m.isNextPendingTaskLocked(taskID, kind) {
			m.acquireSlotLocked(kind, st, fileBytes)
			st.resumePriority = false
			st.cancel = cancel
			m.mu.Unlock()
			if waitingUpdated {
				m.broadcast(taskID)
			}
			return kind, true
		}
		message := pendingMessageWithQuota(st, quotaFull)
		if st.Message != message {
			st.Message = message
			st.UpdatedAt = timeutil.UnixFloat(time.Now())
			waitingUpdated = true
		}
		m.runCond.Wait()
	}
}

func (m *Manager) runTask(taskID string) {
	m.mu.Lock()
	st, ok := m.tasks[taskID]
	if !ok {
		m.mu.Unlock()
		return
	}
	done := st.runDone
	rootCtx := m.runCtx
	m.mu.Unlock()

	defer func() {
		m.mu.Lock()
		if current, exists := m.tasks[taskID]; exists && current.runDone == done {
			current.cancel = nil
		}
		m.mu.Unlock()
		if done != nil {
			close(done)
		}
	}()

	runCtx, cancel := context.WithCancel(rootCtx)
	defer cancel()
	if !startupwait.Ready(runCtx, m.startupGate) {
		return
	}

	for {
		slotKind, ok := m.acquireRunSlot(taskID, done, cancel)
		if !ok {
			return
		}
		if slotKind == queueSlotDownload {
			shouldContinue := m.executeCrossTransferDownload(runCtx, taskID)
			m.releaseSlot(slotKind)
			if !shouldContinue {
				return
			}
			continue
		}
		m.executeUpload(runCtx, taskID)
		m.releaseSlot(slotKind)
		return
	}
}
