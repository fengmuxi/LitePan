package domain

import "context"

// SourceCleanupDir 是跨盘整理删源后需要清理的源端空目录。
// 顺序为从最深层父目录到最外层，ParentID 是删除该目录时要传给驱动的父目录 ID。
type SourceCleanupDir struct {
	ID       string `json:"id"`
	ParentID string `json:"parent_id,omitempty"`
}

// UploadTaskRecord 是上传任务持久化行（含运行时字段）。
type UploadTaskRecord struct {
	TaskID                string
	ClientTaskID          string
	BatchID               string
	BatchName             string
	AccountID             int64
	AccountName           string
	DriverType            string
	FileName              string
	SourceType            string
	SourceAccountID       int64
	SourceAccountName     string
	SourceDriverType      string
	SourceFileID          string
	RelPath               string
	RelDir                string
	TargetPath            string
	TargetDisplayPath     string
	Status                string
	Phase                 string
	Progress              int
	DownloadedBytes       int64
	UploadedBytes         int64
	SpeedBytesPerSecond   float64
	TotalBytes            int64
	Message               string
	Error                 string
	ResultJSON            string
	ResumeDataJSON        string
	CleanupLocalMode      string
	CleanupLocalPath      string
	QueueOrder            int
	CreatedAt             float64
	UpdatedAt             float64
	LocalPath             string
	ConflictPolicy        string
	SourceParentID        string
	DeleteSourceOnSuccess bool
	SourceCleanupDirsJSON string
}

// UploadTaskRepository 定义上传任务持久化端口。
type UploadTaskRepository interface {
	Upsert(ctx context.Context, rec *UploadTaskRecord) error
	Delete(ctx context.Context, taskID string) error
	List(ctx context.Context) ([]*UploadTaskRecord, error)
}
