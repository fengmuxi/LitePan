package api

import (
	"context"
	"net/http"
	"strconv"

	"litepan/internal/domain"
	"litepan/internal/settings"
)

const uploadConcurrencyMin = 1
const uploadConcurrencyMax = 5

func (h *Handler) uploadConcurrencyLimit(ctx context.Context) int {
	if h.settings == nil {
		return 3
	}
	v := h.settings.Int(settings.KeyUploadTaskConcurrency)
	if v < uploadConcurrencyMin {
		return 3
	}
	return v
}

func (h *Handler) getUploadRuntime(w http.ResponseWriter, r *http.Request) {
	payload := map[string]any{
		"concurrency":     h.uploadConcurrencyLimit(r.Context()),
		"concurrency_min": uploadConcurrencyMin,
		"concurrency_max": uploadConcurrencyMax,
	}
	if h.offlineDownloads != nil {
		payload["builtin_temp_dir"] = h.offlineDownloads.BuiltinTempDir()
	}
	writeOK(w, payload)
}

func (h *Handler) getUploadTempUsage(w http.ResponseWriter, r *http.Request) {
	if h.uploads == nil {
		writeErr(w, domain.Errorf(domain.CodeInternal, "上传服务未就绪"))
		return
	}
	used, quota := h.uploads.TempUsage()
	writeOK(w, map[string]any{
		"used_bytes":  used,
		"quota_bytes": quota,
		"unlimited":   quota <= 0,
	})
}

func (h *Handler) getUploadTempOrphans(w http.ResponseWriter, r *http.Request) {
	if h.uploads == nil {
		writeErr(w, domain.Errorf(domain.CodeInternal, "上传服务未就绪"))
		return
	}
	report, err := h.uploads.ScanOrphanTempFiles()
	if err != nil {
		writeErr(w, err)
		return
	}
	writeOK(w, report)
}

func (h *Handler) cleanupUploadTempOrphans(w http.ResponseWriter, r *http.Request) {
	if h.uploads == nil {
		writeErr(w, domain.Errorf(domain.CodeInternal, "上传服务未就绪"))
		return
	}
	deleted, freed, err := h.uploads.CleanupOrphanTempFilesNow()
	if err != nil {
		writeErr(w, err)
		return
	}
	writeOK(w, map[string]any{
		"deleted_count": deleted,
		"freed_bytes":   freed,
	})
}

type updateUploadRuntimeReq struct {
	Concurrency int `json:"concurrency"`
}

func (h *Handler) updateUploadRuntime(w http.ResponseWriter, r *http.Request) {
	var req updateUploadRuntimeReq
	if err := decodeJSON(r, &req); err != nil {
		writeErr(w, err)
		return
	}
	if req.Concurrency < uploadConcurrencyMin || req.Concurrency > uploadConcurrencyMax {
		writeErr(w, domain.Errorf(domain.CodeValidation, "任务并发数必须是 %d-%d 之间的整数", uploadConcurrencyMin, uploadConcurrencyMax))
		return
	}
	if err := h.applyUploadConcurrencyHotReload(r.Context(), &req.Concurrency); err != nil {
		writeErr(w, err)
		return
	}
	writeOK(w, map[string]any{"concurrency": req.Concurrency})
}

func (h *Handler) applyUploadConcurrencyHotReload(ctx context.Context, value *int) error {
	if value == nil {
		return nil
	}
	changed := map[string]string{
		settings.KeyUploadTaskConcurrency: strconv.Itoa(*value),
	}
	if h.settings != nil {
		if err := h.settings.Update(ctx, changed); err != nil {
			return err
		}
	}
	h.applyTaskRuntimeFromSettings(ctx, changed)
	return nil
}

func (h *Handler) applyTaskRuntimeFromSettings(ctx context.Context, in map[string]string) {
	if _, ok := in[settings.KeyUploadTaskConcurrency]; ok && h.uploads != nil {
		h.uploads.RefreshConcurrencyLimit(ctx)
	}
	if _, ok := in[settings.KeyUploadTempQuotaMB]; ok && h.uploads != nil {
		h.uploads.RefreshTempQuota(ctx)
	}
	if h.offlineDownloads != nil {
		h.offlineDownloads.RefreshRuntimeSettings(in)
	}
}
