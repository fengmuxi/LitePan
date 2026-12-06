import { showConfirm } from "@/composables/useConfirm";
import type { ConfirmDialogResult } from "@/types/confirm";

function nullOnCancel<T>(promise: Promise<T>): Promise<T | null> {
  return promise.catch(() => null);
}

export function confirmUploadNotice(): Promise<ConfirmDialogResult | null> {
  return nullOnCancel(
    showConfirm({
      title: "上传说明",
      preset: "upload-notice",
      checkboxLabel: "不再提示",
      checkboxDefault: localStorage.getItem("litepan:index:upload-server-transfer-notice-hidden") === "true",
      showCancel: false,
      danger: false,
      actions: [{ id: "confirm", label: "我知道了，继续", variant: "primary" }],
    }),
  );
}

export function confirmUploadConflict(fileName: string): Promise<ConfirmDialogResult | null> {
  return nullOnCancel(
    showConfirm({
      title: "提示",
      icon: "warning",
      preset: "upload-conflict",
      presetData: { fileName },
      checkboxLabel: "应用到本次全部",
      danger: false,
      actions: [
        { id: "skip", label: "跳过", variant: "cancel" },
        { id: "overwrite", label: "覆盖", variant: "cancel" },
        { id: "rename", label: "保留两者", variant: "primary" },
      ],
    }),
  );
}

// 二次确认闸门：勾选「同时删除文件/文件夹」意味着永久删除网盘数据。
// 批量清理任务记录时很容易顺手勾上，这里单独再确认一次，把「清记录」和「删数据」分开。
async function confirmDeleteUploadedFiles(mode: "file" | "folder", count: number): Promise<boolean> {
  const checkboxLabel = mode === "folder" ? "同时删除网盘中的文件夹" : "同时删除文件";
  const target = mode === "folder"
    ? `${count} 个已上传的文件夹及其全部内容`
    : `${count} 个已上传的网盘文件`;
  const r = await nullOnCancel(
    showConfirm({
      title: mode === "folder" ? "确认删除网盘文件夹" : "确认删除网盘文件",
      icon: "error",
      message: `已勾选「${checkboxLabel}」：删除任务记录的同时，将从网盘中永久删除${target}。`,
      hint: "此操作不可恢复，重要备份或唯一副本删除后可能无法找回；只想清理任务记录请取消并去掉勾选。",
      confirmText: "仍然删除",
    }),
  );
  return r?.action === "confirm";
}

export async function confirmUploadTaskDelete(
  taskName: string,
  allowDeleteUploadedFile: boolean,
): Promise<ConfirmDialogResult | null> {
  const r = await nullOnCancel(
    showConfirm({
      title: "删除任务",
      message: `确定要删除任务「${taskName}」吗？`,
      icon: "trash",
      confirmText: "删除",
      hint: allowDeleteUploadedFile ? "如需同时删除网盘中的文件，请勾选下方选项。" : undefined,
      checkboxLabel: allowDeleteUploadedFile ? "同时删除文件" : undefined,
    }),
  );
  if (!r) return null;
  if (allowDeleteUploadedFile && r.checked && !(await confirmDeleteUploadedFiles("file", 1))) return null;
  return r;
}

export async function confirmBatchUploadTaskDelete(
  taskCount: number,
  successCount: number,
  folderTaskCount = 0,
): Promise<ConfirmDialogResult | null> {
  const deletingFolders = folderTaskCount > 0;
  const r = await nullOnCancel(
    showConfirm({
      title: deletingFolders ? "删除文件夹任务" : "批量删除任务",
      message: deletingFolders
        ? `确定要删除 ${folderTaskCount} 个文件夹任务吗？`
        : `确定要删除 ${taskCount} 个任务吗？`,
      icon: "trash",
      confirmText: "删除",
      checkboxLabel: successCount > 0 || deletingFolders
        ? (deletingFolders ? "同时删除网盘中的文件夹" : "同时删除文件")
        : undefined,
    }),
  );
  if (!r) return null;
  if (r.checked && (successCount > 0 || deletingFolders)) {
    const mode = deletingFolders ? "folder" : "file";
    const count = deletingFolders ? folderTaskCount : successCount;
    if (!(await confirmDeleteUploadedFiles(mode, count))) return null;
  }
  return r;
}
