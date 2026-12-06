package upload

import (
	"context"
	"time"

	"litepan/internal/domain"
	"litepan/pkg/speedsmoother"
)

const (
	progressInterval = 250 * time.Millisecond
	defaultLimit     = 3
)

// Task 是对外暴露的上传任务快照。
type Task struct {
	TaskID              string         `json:"task_id"`
	ClientTaskID        string         `json:"client_task_id,omitempty"`
	BatchID             string         `json:"batch_id,omitempty"`
	BatchName           string         `json:"batch_name,omitempty"`
	AccountID           int64          `json:"account_id"`
	AccountName         string         `json:"account_name"`
	DriverType          string         `json:"driver_type"`
	FileName            string         `json:"file_name"`
	SourceType          string         `json:"source_type,omitempty"`
	SourceAccountID     int64          `json:"source_account_id,omitempty"`
	SourceAccountName   string         `json:"source_account_name,omitempty"`
	SourceDriverType    string         `json:"source_driver_type,omitempty"`
	SourceFileID        string         `json:"source_file_id,omitempty"`
	RelPath             string         `json:"rel_path,omitempty"`
	RelDir              string         `json:"rel_dir,omitempty"`
	TargetPath          string         `json:"target_path"`
	TargetDisplayPath   string         `json:"target_display_path,omitempty"`
	Status              string         `json:"status"`
	Phase               string         `json:"phase,omitempty"`
	Progress            int            `json:"progress"`
	DownloadedBytes     int64          `json:"downloaded_bytes"`
	UploadedBytes       int64          `json:"uploaded_bytes"`
	SpeedBytesPerSecond float64        `json:"speed_bytes_per_second"`
	TotalBytes          int64          `json:"total_bytes"`
	Message             string         `json:"message"`
	Error               string         `json:"error,omitempty"`
	Result              map[string]any `json:"result,omitempty"`
	CleanupLocalMode    string         `json:"cleanup_local_mode,omitempty"`
	CleanupLocalPath    string         `json:"cleanup_local_path,omitempty"`
	SourceParentID      string         `json:"source_parent_id,omitempty"`
	// DeleteSourceOnSuccess 跨盘整理场景：上传成功后自动删除源盘文件。
	DeleteSourceOnSuccess bool `json:"delete_source_on_success,omitempty"`
	// SourceCleanupDirs 删源后需要依次清理的源端空目录（深层优先）。
	SourceCleanupDirs []domain.SourceCleanupDir `json:"source_cleanup_dirs,omitempty"`
	QueueOrder        int                       `json:"queue_order"`
	CreatedAt         float64                   `json:"created_at"`
	UpdatedAt         float64                   `json:"updated_at"`
}

// OrganizeRelayClientPrefix 标记由目录整理 relay 入队的上传任务。
// worker 只对这类任务在 success 落盘前完成删源与空目录清理，避免影响其他跨盘任务。
const OrganizeRelayClientPrefix = "media-organize:"

const (
	StatusPending  = "pending"
	StatusRunning  = "running"
	StatusPaused   = "paused"
	StatusSuccess  = "success"
	StatusFailed   = "failed"
	StatusCanceled = "canceled"
	StatusSkipped  = "skipped"
)

const (
	SourceTypeManual         = "manual"
	SourceTypeCrossTransfer  = "cross_transfer"
	SourceTypeOfflineHandoff = "offline_handoff"
	// 服务器本地上传，删除任务时保留用户源文件。
	SourceTypeServerLocal = "server_local"
)

const (
	PhaseDownloading = "downloading"
	PhaseUploading   = "uploading"
)

const (
	CleanupLocalFileOnSuccess = "file_on_success"
	CleanupLocalPathOnSuccess = "path_on_success"
	CleanupLocalTreeOnSuccess = "tree_on_success"
	// CleanupLocalModeKeep 表示上传成功后保留本地源文件（本机上传/备份场景）。
	CleanupLocalModeKeep = "keep"
)

type taskState struct {
	Task
	localPath      string
	conflictPolicy string
	resumePriority bool
	tempReserved   int64 // 本任务下载阶段预扣的临时空间字节数，文件删除时释放
	cancel         context.CancelFunc
	cancelMode     string
	runDone        chan struct{}
	resumeData     map[string]any
	lastEmit       time.Time
	lastProgress   int
	lastMessage    string
	speed          speedsmoother.Tracker
}

func taskSourceType(sourceType string) string {
	if sourceType == "" {
		return SourceTypeManual
	}
	return sourceType
}

func taskPhase(sourceType, phase string) string {
	if phase != "" {
		return phase
	}
	if sourceType == SourceTypeCrossTransfer {
		return PhaseDownloading
	}
	return PhaseUploading
}

func taskCleanupMode(sourceType, localPath, mode string) string {
	if mode != "" || localPath == "" {
		return mode
	}
	if sourceType == SourceTypeManual || sourceType == SourceTypeCrossTransfer {
		return CleanupLocalFileOnSuccess
	}
	return ""
}

func isCrossTransferDownload(st *taskState) bool {
	return st != nil && st.SourceType == SourceTypeCrossTransfer && st.Phase == PhaseDownloading
}

func isActiveUploadStatus(status string) bool {
	return status == StatusPending || status == StatusRunning
}

func isResumableUploadStatus(status string) bool {
	return status == StatusPaused || status == StatusFailed || status == StatusCanceled
}

// isDedupableUploadStatus 判断同 ClientTaskID 是否仍应阻止新任务入队。
// failed/canceled/success/skipped 都允许用同一键重新创建，避免整理任务失败后无法重试。
func isDedupableUploadStatus(status string) bool {
	return status == StatusPending || status == StatusRunning || status == StatusPaused
}

// IsActiveClientTask 判断同 ClientTaskID 是否仍有活跃任务占用。
// 供跨盘整理在秒传探测前跳过已排队的同一源文件。
func IsActiveClientTask(status string) bool {
	return isDedupableUploadStatus(status)
}

func isCompletedUploadStatus(status string) bool {
	return status == StatusSuccess || status == StatusSkipped
}

func pausedMessage(st *taskState) string {
	if isCrossTransferDownload(st) {
		return "源盘下载已暂停"
	}
	if st != nil && st.SourceType == SourceTypeCrossTransfer {
		return "目标盘上传已暂停"
	}
	return "上传已暂停"
}

type CreateParams struct {
	ClientTaskID string
	// DedupeActiveOnly 只与 pending/running/paused 的同键任务去重；
	// 已终态任务会释放该键，允许失败重试或下一轮重新入队。
	DedupeActiveOnly  bool
	BatchID           string
	BatchName         string
	BatchRootID       string
	BatchRootParentID string
	BatchRootOwned    bool
	AccountID         int64
	AccountName       string
	DriverType        string
	FileName          string
	DisplayName       string
	SourceType        string
	SourceAccountID   int64
	SourceAccountName string
	SourceDriverType  string
	SourceFileID      string
	// SourceParentID 源文件所在父目录 ID，供跨盘整理任务成功后删除源文件使用。
	SourceParentID    string
	RelPath           string
	RelDir            string
	TargetPath        string
	TargetDisplayPath string
	LocalPath         string
	CleanupLocalMode  string
	CleanupLocalPath  string
	// DeleteSourceOnSuccess 跨盘整理场景：目标盘上传成功后自动删除源盘文件（move 语义）。
	DeleteSourceOnSuccess bool
	// SourceCleanupDirs 删源后需要清理的源端空目录（深层优先）。
	SourceCleanupDirs []domain.SourceCleanupDir
	TotalBytes        int64
	ConflictPolicy    string
	Phase             string
}

type ServerLocalCreateParams struct {
	ClientTaskID      string
	BatchID           string
	BatchName         string
	AccountID         int64
	AccountName       string
	DriverType        string
	FileName          string
	DisplayName       string
	SourceType        string
	RelPath           string
	RelDir            string
	TargetPath        string
	TargetDisplayPath string
	LocalPath         string
	CleanupLocalMode  string
	CleanupLocalPath  string
	TotalBytes        int64
	ConflictPolicy    string
}

type BatchDeleteResult struct {
	DeletedTaskIDs []string          `json:"deleted_task_ids"`
	FailedTaskIDs  []string          `json:"failed_task_ids"`
	MissingTaskIDs []string          `json:"missing_task_ids"`
	FailedMessages map[string]string `json:"failed_messages"`
}

type BatchControlResult struct {
	UpdatedTaskIDs []string `json:"updated_task_ids"`
	MissingTaskIDs []string `json:"missing_task_ids"`
}

func retainBatchRootMetadata(result map[string]any) map[string]any {
	if len(result) == 0 {
		return nil
	}
	metadata := make(map[string]any, 3)
	for _, key := range []string{"batch_root_id", "batch_root_parent_id", "batch_root_owned"} {
		if value, ok := result[key]; ok {
			metadata[key] = value
		}
	}
	if len(metadata) == 0 {
		return nil
	}
	return metadata
}
