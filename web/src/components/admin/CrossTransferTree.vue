<template>
  <div v-if="expandControls && depth === 0" class="tree-expand-bar">
    <button type="button" @click="setAllExpanded(nodes, true)">全部展开</button>
    <button type="button" @click="setAllExpanded(nodes, false)">全部折叠</button>
  </div>
  <template v-for="node in nodes" :key="node.id + '_' + node.name">
    <div
      v-if="node.type === 'dir'"
      class="tnode folder"
      :style="{ paddingLeft: (6 + depth * 16) + 'px' }"
      @click="toggle(node)"
    >
      <input
        v-if="selectable"
        :key="`d-${node.id}-${dirAllChecked(node)}-${dirIndeterminate(node)}`"
        type="checkbox"
        class="tnode-check"
        :checked="dirAllChecked(node)"
        :indeterminate.prop="dirIndeterminate(node)"
        title="全选 / 取消该目录"
        @click.stop
        @change="onDirCheck(node, $event)"
      />
      <span class="caret" :class="{ open: node.open }"><SvgIcon name="chevron-right" size="1em" /></span>
      <span class="t-ic dir"><SvgIcon name="folder" size="1em" /></span>
      <span class="t-name">{{ node.name }}</span>
      <span v-if="mode === 'src' && countOk(node) > 0" class="folder-count">{{ countOk(node) }} 个可秒传</span>
    </div>
    <CrossTransferTree
      v-if="node.type === 'dir' && node.open"
      :nodes="node.children || []"
      :mode="mode"
      :selectable="selectable"
      :status-tags="statusTags"
      :depth="depth + 1"
    />

    <div
      v-else-if="node.type === 'file'"
      class="tnode file"
      :class="{ probing: node.state === 'run' }"
      :data-rel-path="node.rel_path"
      :style="{ paddingLeft: (6 + depth * 16) + 'px' }"
    >
      <input
        v-if="selectable"
        :key="`f-${node.id}-${node.checked}`"
        type="checkbox"
        class="tnode-check"
        :checked="isFileChecked(node)"
        title="勾选该文件参与传输"
        @click.stop
        @change="onFileCheck(node, $event)"
      />
      <span class="caret-spacer"></span>
      <span class="t-ic file"><SvgIcon name="file" size="1em" /></span>
      <span class="t-name">{{ node.name }}</span>
      <span class="t-meta">{{ fmtSize(node.size) }}</span>
      <span v-if="showStatusTags" class="tag" :class="statusClass(node)" :title="statusTitle(node)">
        <BusySpinner v-if="node.state === 'run'" :size="12" />
        <SvgIcon v-else :name="statusIcon(node)" size="1em" />
        {{ statusText(node) }}
      </span>
    </div>
  </template>
</template>

<script setup>
import BusySpinner from "@/components/base/BusySpinner.vue";
import SvgIcon from "@/components/icons/SvgIcon.vue";

import { computed } from "vue";

defineOptions({ name: 'CrossTransferTree' })

const props = defineProps({
  nodes: { type: Array, default: () => [] },
  mode: { type: String, default: 'src' },
  // selectable：显示文件级勾选框（勾选状态写回节点的 checked 字段，
  // false = 排除；未交互节点保持 undefined = 默认参与传输）。
  selectable: { type: Boolean, default: false },
  // statusTags：是否显示秒传状态标签；未显式传入时按 mode 推导
  // （src 树显示、dst 树不显示），普传场景可显式 false 关闭。
  statusTags: { type: Boolean, default: undefined },
  // expandControls：是否显示"全部展开 / 全部折叠"工具条（仅根节点渲染一次）。
  expandControls: { type: Boolean, default: false },
  depth: { type: Number, default: 0 }
})

// 兼容原行为：mode === 'src' 时显示状态标签。
const showStatusTags = computed(() =>
  props.statusTags === undefined ? props.mode === 'src' : props.statusTags,
)

const toggle = (node) => { node.open = !node.open }

// 全部展开 / 全部折叠：递归设置所有目录节点的 open 状态（文件节点不受影响）。
const setAllExpanded = (list, open) => {
  for (const n of list || []) {
    if (n.type !== 'dir') continue
    n.open = open
    setAllExpanded(n.children || [], open)
  }
}

// ── 文件级勾选 ─────────────────────────────
// 语义：file.checked === false 表示排除，其余（true/undefined）表示参与传输，
// 与"扫描后默认全部参与"的既有行为兼容；目录框由子树推导（全勾/半选）。
const isFileChecked = (node) => node.checked !== false
const dirAllChecked = (node) => (node.children || []).every((c) => (c.type === 'dir' ? dirAllChecked(c) : isFileChecked(c)))
const dirAnyChecked = (node) => (node.children || []).some((c) => (c.type === 'dir' ? dirAnyChecked(c) : isFileChecked(c)))
const dirIndeterminate = (node) => !dirAllChecked(node) && dirAnyChecked(node)
const setSubtreeChecked = (node, val) => {
  if (node.type === 'dir') {
    for (const c of node.children || []) setSubtreeChecked(c, val)
    return
  }
  node.checked = val
}
// 以 DOM 原生 checked 为准写回 model（配合 :key 强制重建，
// 避免 @click.prevent 回滚导致"状态已变、勾选框仍显示旧值"）。
const onDirCheck = (node, event) => setSubtreeChecked(node, event.target.checked)
const onFileCheck = (node, event) => { node.checked = event.target.checked }

const fmtSize = (b) => {
  const u = ['B', 'KB', 'MB', 'GB', 'TB']
  let v = Number(b || 0); let i = 0
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i++ }
  return (i === 0 ? v.toFixed(0) : v.toFixed(2)) + ' ' + u[i]
}

const countOk = (node) => {
  if (node.type === 'file') return node.reuse === true ? 1 : 0
  return (node.children || []).reduce((a, c) => a + countOk(c), 0)
}

const statusClass = (n) => {
  if (n.transferred) return 'done'
  if (n.skipped) return 'skipped'
  if (n.relay) return 'run'
  if (n.transferError) return 'error'
  if (n.state === 'run') return 'run'
  if (n.reuse === true) return 'ok'
  if (n.reuse === false) return 'no'
  return 'pending'
}
const statusIcon = (n) => {
  if (n.transferred) return 'check'
  if (n.skipped) return 'forward-step'
  if (n.relay) return 'truck-fast'
  if (n.transferError) return 'circle-exclamation'
  if (n.state === 'run') return ''
  if (n.reuse === true) return 'bolt'
  if (n.reuse === false) return 'ban'
  return 'clock'
}
const statusText = (n) => {
  if (n.transferred) return '已转存'
  if (n.skipped) return '已跳过'
  if (n.relay) return '兜底传输中'
  if (n.transferError) return `失败 · ${briefError(n.transferError)}`
  if (n.state === 'run') return '验证中'
  if (n.reuse === true) return '可秒传'
  if (n.reuse === false) return '不可秒传'
  return '待试探'
}

// 标签上直接显示简短原因；title 提供完整错误（可能很长）。
const briefError = (msg) => {
  const text = String(msg || '').trim()
  if (!text) return '传输失败'
  return text.length > 22 ? text.slice(0, 22) + '…' : text
}

const statusTitle = (n) => {
  if (n.transferError) return `失败原因：${n.transferError}`
  return ''
}
</script>

<style scoped>
.tnode { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: var(--radius-control); color: var(--text-main, var(--text)); }
.tnode-check { flex: 0 0 auto; width: 14px; height: 14px; margin: 0; cursor: pointer; accent-color: #3978ea; }
.tree-expand-bar { display: flex; align-items: center; gap: 8px; padding: 3px 8px; border-bottom: 1px solid var(--border); }
.tree-expand-bar button { padding: 1px 9px; font-size: 12px; border: 1px solid var(--border); border-radius: 999px; background: transparent; color: var(--text-main, var(--text)); cursor: pointer; }
.tree-expand-bar button:hover { border-color: #3978ea; color: #3978ea; }
.tnode:hover { background: rgba(127,127,127,.1); }
.tnode.file.probing { background: rgba(217,119,6,.12); outline: 1px solid rgba(217,119,6,.25); }
.tnode.folder { cursor: pointer; }
.caret { width: 14px; color: var(--text-secondary, var(--text-muted)); font-size: 12px; transition: transform .14s; flex: 0 0 auto; }
.caret.open { transform: rotate(90deg); }
.caret-spacer { width: 14px; flex: 0 0 auto; }
.t-ic { width: 26px; height: 26px; border-radius: var(--radius-sm); display: flex; align-items: center; justify-content: center; font-size: 13px; flex: 0 0 auto; }
.t-ic.dir { color: #f5b942; background: rgba(245,185,66,.16); }
.t-ic.file { color: #7c93b3; background: rgba(124,147,179,.16); }
.t-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.t-meta { color: var(--text-secondary, var(--text-muted)); font-size: 12px; white-space: nowrap; }
.folder-count { font-size: 12px; padding: 2px 9px; border-radius: var(--radius-pill); white-space: nowrap; border: 1px solid rgba(76,116,223,.22); background: rgba(76,116,223,.08); color: #1d4ed8; }
.tag { font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: var(--radius-pill); white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; }
.tag.ok { color: #16a34a; background: #dcfce7; }
.tag.no { color: #94a3b8; background: #eef2f7; }
.tag.run { color: #d97706; background: #fef3c7; }
.tag.done { color: #16a34a; background: #dcfce7; }
.tag.skipped { color: #64748b; background: #e2e8f0; }
.tag.error { color: #dc2626; background: #fee2e2; max-width: 190px; overflow: hidden; text-overflow: ellipsis; }
.tag.pending { color: #64748b; background: #f1f5f9; }

:global(:root[data-skin="brutal"] .cross-transfer) .tnode,
:global(:root[data-skin="brutal"] .cross-transfer) .t-ic,
:global(:root[data-skin="brutal"] .cross-transfer) .folder-count,
:global(:root[data-skin="brutal"] .cross-transfer) .tag {
  border-radius: 0;
}

:global(:root[data-skin="brutal"] .cross-transfer) .tag {
  border: 1px solid var(--brutal-ink);
  color: var(--brutal-ink);
}
</style>
