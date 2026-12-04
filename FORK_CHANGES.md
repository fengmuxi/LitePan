# FORK_CHANGES.md — fengmuxi 分支改动台账

本仓库是 `Ponphil/LitePan` 的 fork。这个文件回答一个问题：**fengmuxi 分支相对上游改了什么、为什么改、哪些已经可以丢掉。**

## 分支角色

| 分支 | 角色 | 允许 | 禁止 |
|---|---|---|---|
| `main` | 上游镜像 | `git merge --ff-only upstream/main` | 任何本地提交、rebase、force push |
| `fengmuxi` | 长期开发 | 重构、修复、`git merge main` | rebase 已推送提交、force push |

`upstream` 指向 `https://github.com/Ponphil/LitePan.git`，本地已开启 `rerere.enabled`（同类冲突只解一次）。

## 同步流程

```bash
git fetch upstream
git checkout main
git merge --ff-only upstream/main
git push origin main

git checkout fengmuxi
git merge main
# 解决冲突：git diff --name-only --diff-filter=U
#             git add -A && git commit
git push origin fengmuxi
```

同步前先看范围：`git log --oneline main..upstream/main`、`git diff --stat main..upstream/main`。

同步后验证：`make lint && make test`，前端改动再跑 `cd web && npm run type-check && npm run build`。

## 当前改动清单

> 2026-12-04：`fengmuxi` 与 `main` 同处 `0a5fd49`，尚未产生本地改动。下表从第一条改动开始填。

| 日期 | 文件 / 模块 | 类型 | 改动内容 | 原因 | 上游状态 | 可收敛？ |
|---|---|---|---|---|---|---|
|  |  |  |  |  | 未提交 / 已修复 / 已拒绝 |  |

**「可收敛？」怎么判断**：每次同步时问一句——上游是不是已经用另一种方式修了同一个问题？如果是，**删掉自己的补丁，别合并它**。这是防止技术债累积的关键动作，比解冲突本身更重要。

## 迁移编号占用

| 编号 | 来源 | 说明 |
|---|---|---|
| `0001` – `0024` | 上游 | 已入库迁移，不要改写 |

本地新增迁移从下一个可用编号开始；编号前先查 `ls internal/store/migrations/` 和 `git log main..upstream/main`，避免与上游新增迁移撞号。已应用过的迁移永不可改。

## 冲突处理记录

| 日期 | 上游提交 | 冲突文件 | 处理方式 | 结论 |
|---|---|---|---|---|
|  |  |  | 保留上游 / 保留本地 / 手工融合 |  |

## 同步检查清单

- [ ] `git status` 干净，无未提交改动
- [ ] 已查看 `git log main..upstream/main` 与 `git diff --stat`
- [ ] `main` 以 `--ff-only` 快进，未产生本地提交
- [ ] 冲突已解决，`rerere` 记录已生成（`.git/rr-cache`）
- [ ] 新增迁移无编号冲突
- [ ] `internal/api/web` 产物已重新构建（若前端有改动）
- [ ] `make lint`、`make test` 通过
- [ ] 本台账已更新：收敛掉的补丁、新改动、冲突结论
