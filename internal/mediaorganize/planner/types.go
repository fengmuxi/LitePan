package planner

import (
	"context"

	"litepan/internal/domain"
)

type FileService interface {
	List(ctx context.Context, accountID int64, parentID string, forceRefresh bool) ([]domain.FileItem, error)
}

type LogFunc func(string)

type StopFunc func() error

type ProgressFunc func(Progress)

type Progress struct {
	Stage        string `json:"stage"`
	ScannedDirs  int    `json:"scanned_dirs"`
	ScannedFiles int    `json:"scanned_files"`
	Groups       int    `json:"groups"`
	Actions      int    `json:"actions"`
	Skipped      int    `json:"skipped"`
	CurrentDir   string `json:"current_dir"`
	PlannedWorks int    `json:"planned_works"`
	MaxWorks     int    `json:"max_works"`
	QuotaReached bool   `json:"quota_reached"`
	AITotal      int    `json:"ai_total"`
	AICompleted  int    `json:"ai_completed"`
	AICached     int    `json:"ai_cached"`
	AIFailed     int    `json:"ai_failed"`
	AIChunk      int    `json:"ai_chunk"`
	AIChunks     int    `json:"ai_chunks"`
	AIBatchSize  int    `json:"ai_batch_size"`
	AISplitDepth int    `json:"ai_split_depth"`
	AIStartedAt  int64  `json:"ai_attempt_started_at"`
	AITimeout    int    `json:"ai_attempt_timeout_seconds"`
	AIRetrying   bool   `json:"ai_retrying"`
}

type TaskConfig struct {
	SourceParentID    string
	TargetDirectoryID string
	TargetRootID      string
	// TargetAccountID 跨盘整理的目标账号；0 表示与源账号相同（同盘整理）。
	TargetAccountID int64
	// DeleteSourceAfterTransfer 跨盘传输成功后是否删除源文件（move 语义）。
	DeleteSourceTransfer bool
	// KeepOriginalName 移动模式下不重命名：源文件与源目录名都保持原样。
	KeepOriginalName bool
	DirectToTarget   bool
	ActionType           string
	MediaType            string
	RenameMarker         string
	UseTMDB              bool
	OverwriteExisting    bool
	Recursive            bool
	SeasonFolderTemplate string
	FileExtensions       string
	MetadataExtensions   string
}

type Settings map[string]any

var ErrStopped = stopError{}

type stopError struct{}

func (stopError) Error() string { return "planner stopped" }
