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

> 2026-12-04 起记录。基线：`0a5fd49`（与上游 `main` 一致）；2026-12-21 已同步到 `97cfbe90`，冲突按「择优 / 并集 / 标记」处理。

| 日期 | 文件 / 模块 | 类型 | 改动内容 | 原因 | 上游状态 | 可收敛？ |
|---|---|---|---|---|---|---|
| 2026-12-04 | `internal/upload/*`、`internal/settings/registry.go`、`internal/api/upload_runtime.go` | 功能 | 跨盘下载临时空间配额：新增 `upload_temp_quota_mb`（默认 0 不限），准入时按 TotalBytes 预扣，上传成功/删除任务/过期回收时释放；单文件超限放行；启动按实际文件校准 | 中转临时文件无上限导致磁盘持续增长 | 未提交 | 待观察 |
| 2026-12-04 | `internal/upload/temp.go`、`persist.go`、`manager.go` | 修复 | A：失败/取消任务临时文件按 `failed_temp_retention_days`（默认 7 天）回收；B：`restoreTasks` 失败时跳过启动全量清理，避免误删 | 失败文件永久占用磁盘；DB 恢复失败时启动清理会删掉仍被引用的文件 | 未提交 | 待观察 |
| 2026-12-04 | `web/build/rtf-slim.ts` | 修复 | Windows 下 `fileURLToPath` 返回反斜杠路径，rolldown 的 `load` id 是正斜杠，导致 rtf.js 类型补丁钩子从未生效、构建失败；统一为正斜杠后比较 | 本地 `npm run build` 无法产出内嵌前端产物 | 未提交 | 可收敛（上游仅在 Windows 构建时受影响） |
| 2026-12-04 | `web/src/components/admin/*`、`web/src/components/upload/TaskPanel.vue` | 修复 | 跨盘任务失败原因可见：错误摘要直接显示在标签、秒传失败保留 error、聚合文件夹行带首个失败原因 | 失败原因只存在 hover title 或被主动删除，用户无法排障 | 未提交 | 待观察 |
| 2026-12-04 | `pkg/security/origin.go`、`internal/adminauth/service.go`、`internal/settings/registry.go`、`internal/domain/settings.go` | 功能 | 新增后台设置「信任的跨域来源」（`trusted_cors_origins`，支持 `https://*.example.com` 通配子域名），写请求的 Origin 校验合并用户配置；该项绕过 adminauth 配置快照缓存、每次直查 configs 表 | FN Connect 等网关转发场景 Origin 与 Host 不一致，跨盘传输等写操作被 403，此前只能靠环境变量且不支持通配 | 未提交 | 待观察 |
| 2026-12-05 | `web/src/components/upload/TaskPanel.vue`、`web/src/composables/upload/useUploadBatchActions.ts` | 修复 | 任务列表闪动四联修复：① 排序去抖（`taskOrder`/`relayTaskOrder` 弃用 `updated_at`，改用 `queue_order`/`created_at`）；② 暂停排队中任务同步调后端 `batchPause`（消除乐观 paused 被 SSE 运行状态反复覆盖的拉锯）；③ 恢复/暂停文案与后端统一；④ 调度器候选过滤已天然覆盖排队取消场景（复查确认，无需改码） | 排序值含高频刷新的 `updated_at` + 乐观更新与后端广播竞争，导致开始/暂停任务时列表持续跳动、数据反复变化 | 未提交 | 待观察 |
| 2026-12-05 | `internal/upload/temp.go`、`internal/upload/temp_quota_test.go` | 修复（P0） | 过期回收与配额校准限定为跨盘中转文件：按 `SourceType == cross_transfer` 过滤 + localPath 必须位于 `upload_tasks/` 下。修复前 `server_local` 失败任务的**用户源文件**会被超期回收删除（数据丢失），且其文件大小会在重启后虚占配额阻塞下载。新增防回归测试 | 回收机制最初实现时未过滤任务类型 | 未提交 | 待观察 |
| 2026-12-05 | `web/src/composables/upload/useUploadTaskStore.ts`、`useUploadBatchActions.ts`、`useLocalUploadDispatcher.ts`、`web/src/composables/useUploadTasks.ts` | 优化（P3） | 排队恢复队列（`pendingRemoteResumeTaskIds`）持久化到 sessionStorage：批量恢复中途刷新页面，"等待继续"标记不再丢失，恢复后调度器自动继续激活。聚合行形态切换经复核 id 恒定（两分支均为 node.id），批次内文件夹剩单文件的形态切换维持现状（强行稳定 id 会让点击行为歧义）；远程恢复无前端并发限制维持现状（后端队列 limit 已实现"跑 N 个自动续"语义） | 批量恢复中途刷新页面导致排队标记丢失，需重新逐个点开始 | 未提交 | 待观察 |
| 2026-12-05 | `web/src/composables/confirmUpload.ts` | 体验（防误删） | 上传任务删除增加二次确认闸门：勾选「同时删除文件/文件夹」并确认后，追加 error 图标的强确认弹窗（明确提示"将从网盘永久删除 N 个文件/文件夹及其全部内容、不可恢复"，按钮文案「仍然删除」）；不勾选的清记录路径不变，`useUploadBatchActions.ts` 无需改动 | 批量清理已完成任务记录时顺手勾选复选框，会直接永久删除网盘中的上传文件（含备份本体），「清记录」与「删数据」共用一个入口且确认强度无区分 | 未提交 | 待观察 |
| 2026-12-05 | `fpk/src/cmd/{install_callback,uninstall_callback,upgrade_callback,config_callback}`、`fpk/src/wizard/{install,uninstall}` | 修复（P0） | 应用数据目录从 `$TRIM_PKGVAR/data` 迁至应用共享文件夹 `LitePan/data`（用户存储池，卸载不丢）：install/upgrade 回调自动迁移旧数据（以 litepan.db 为精确判据、幂等不覆盖、复制成功才清旧目录、失败清半截数据重试），upgrade 回调纯 bash 单行更新 env 保留用户端口/日志级别/strm 配置；uninstall purge 改删共享目录数据（含 TRIM_DATA_SHARE_PATHS 缺失时的 /vol* 兜底扫描）；SHARE 解析兼容 Windows 盘符路径（case 防误切分）并支持补建未创建的声明路径 | fnOS 官方语义为「PKGVAR 升级保留、卸载后**可能**清除」，实机卸载重装数据全丢（用户实测）；平台只保证升级不丢，卸载保留必须靠应用自己把数据放到用户存储池 | 未提交 | 待观察（数据共享文件夹是否随卸载删除需实机复核） |
| 2026-12-05 | `internal/upload/{worker.go,progress.go}`、`pause_fail_race_test.go` | 修复（P0） | 进度回报加运行态守卫：`updateDownloadProgress`/`updateProgress` 原先无条件把 Status 复活成 running（仅跳过终态），暂停置位的 paused 被迟到回调覆盖后，取消收尾守卫（allowWorkerCancel 要求 running）反而合法命中 → 暂停变已取消；改为仅 running 时才写。另给 executeUpload 暂停 ACK 分支加接管守卫（仅 paused/running 可确认暂停，防止快速暂停→继续时旧收尾吞掉 pending）。新增回归测试复现真实序列「进度回报 → 取消收尾」 | 15:04 的暂停竞态修复守卫本身正确，但被进度回报绕过：收尾前先调 updateDownloadProgress("源盘下载已停止") 复活 running，守卫形同虚设；当时回归测试直接调 finish 函数未复现真实调用序列。实机批量暂停 8 个跨盘下载任务同秒全部变"已取消" | 未提交 | 待观察 |
| 2026-12-06 | `internal/upload/queue.go`、`internal/api/{upload_runtime.go,router.go}`、`web/src/{api/upload.ts,components/upload/TaskPanel.vue,styles/upload-task-panel.css}` | 功能 | 任务面板新增「临时空间 已用 X / 上限 Y」常驻行：后端 `TempUsage()` 加锁读 `tempReservedBytes/tempQuotaBytes`，新增 `GET /api/files/upload/temp-usage`；前端打开面板拉取一次 + 每 5 秒刷新，上限 0 显示"不限"，tooltip 说明预扣口径与设置入口 | 跨盘下载临时空间使用情况不可见，用户无法判断是否需要调整 `upload_temp_quota_mb` | 未提交 | 可收敛 |
| 2026-12-06 | `internal/mediaorganize/{executor/executor.go,service.go,schedule.go}`、`internal/api/media_organize.go`、`web/src/{api/mediaOrganize.ts,components/admin/MediaOrganizePanel.vue}`、`executor/stop_test.go`、`schedule_test.go` | 修复（P0） | 整理日志空白修复：① 任务状态存 DB、running 集合与日志只在内存——启动 `recoverStaleStatuses` 把残留 running/planning/stopping 复位为空闲并留说明日志；② `finishAction` 对 ErrStopped 不再 panic（改标记 skipped + 日志），`startRunner` goroutine 加 safego.Guard 兜住任意 panic 不崩进程；③ 日志 API 加 `Cache-Control: no-store` + 前端轮询 URL 时间戳；④ 前端不再静默吞掉日志请求错误，空面板文案补充"日志仅保留本次运行" | 用户停止任务时 panic 穿透裸 goroutine 终止进程，守护重启后 DB 状态残留"执行中"而内存日志清空 → 面板永远"等待任务输出…" | 未提交 | 待观察 |
| 2026-12-06 | `internal/upload/{temp.go,worker.go,progress.go}`、`internal/api/{upload.go,offline_download.go,upload_runtime.go,router.go}`、`web/src/{api/upload.ts,components/upload/TaskPanel.vue,styles/upload-task-panel.css}`、`temp_orphan_test.go` | 功能 + 回归修复 | 任务面板「清理无根文件」按钮：先预览（`GET .../temp-orphans`）再确认执行（`POST .../temp-orphans/cleanup`），显示数量与释放字节；无根 = 不在任务路径与 TempRegistry 中。扫描与清理共用 active 集合防漂移。安全补强：浏览器上传/离线种子落盘后立即 `TempRegistry.Track`，堵住"落盘→绑定任务"窗口被手动清理误删。**回归修复**：进度回报守卫原先只放行 running 且删掉 `st.Status = StatusRunning`，导致跨盘下载完成后卡 pending 不进上传阶段——改为放行 pending/running 并保留状态推进，仅拦 paused/终态 | 用户问"无根临时文件能否手动清理"；现有自动清理仅启动+每小时(24h 门槛)，无手动入口 | 未提交 | 待观察 |
| 2026-12-07 | `web/src/components/upload/TaskPanel.vue`、`web/src/styles/upload-task-panel.css` | 功能 | 任务面板所有任务（上传/跨盘/离线/聚合行）状态列加第二行统一时间戳：终态显示「结束 MM-DD HH:mm」（updated_at），非终态显示「加入 MM-DD HH:mm」（created_at）；带前缀消除语义歧义。尾列保持速度/操作复用不变，避免破坏"打开/重试"按钮 | 用户反馈不知道任务的加入时间/结束时间，希望一列统一显示、不同状态显示不同时间 | 未提交 | 可收敛 |
| 2026-12-07 | `internal/api/media_organize.go`、`web/src/{api/mediaOrganize.ts,components/admin/MediaOrganizePanel.vue}` | 修复 | 整理任务定时执行后不刷新下次执行时间：日志接口补回 last_run_at/next_run_at + no-store，前端日志轮询 patch 两字段并在终态强制拉完整任务列表；新增 30s 低频轮询覆盖"无人盯日志面板时定时任务自行跑完"的窗口 | next_run_at 由 LastRunAt+间隔动态算，但日志轮询只 patch 状态、任务列表仅在有活跃任务时轮询，定时任务跑完整个窗口前端可能一次都没刷新 | 未提交 | 待观察 |
| 2026-12-18 | `internal/upload/{queue.go,temp.go,worker.go,temp_quota_test.go}` | 修复（P0） | 跨盘失败任务临时空间配额漂移：终态释放前按磁盘真实文件判断（新增 crossTransferTempFileExists，只认 upload_tasks 内 cross_transfer 的 localPath 及 .download/.download.tmp），文件在则保留预扣、删文件后才释放；补齐上传阶段取消/shouldResetResumeState 两处漏调；新增 4 个回归用例 | 失败任务进入终态即清零预扣，但临时文件默认保留 7 天供续传 → TempUsage 低于真实磁盘占用，准入持续放行新下载，磁盘超出上限 | 未提交 | 待观察 |
| 2026-12-21 | 全仓（同步 `upstream/main` `97cfbe90`） | 同步 + 冲突择优 | 33 个上游提交合并进 `fengmuxi`：19 处冲突按「上游更合适采用上游 / fork 更合适保留 fork / 互补取并集」处理；上游新增迁移因编号撞车顺延为 `0027/0028`；前端产物从合并后源码重新构建 | 上游 v1.0.0 带来 quick 整理、事件通知、TMDB 类型识别、后台菜单等能力；fork 的跨盘整理、定时、仅移动不重命名、空目录清扫、临时配额修复不能回退 | 已同步 | 不适用 |
| 2026-12-21 | `Makefile`、`fpk/src/manifest`、`fpk/tools/build-fpk.go`、`AGENTS.md`、`docs/LOCAL_DEVELOPMENT.md` | 修复 | FPK 包版本与主线品牌对齐到 `1.0.0`（fnOS manifest 不带 `v`），UA/前端品牌保持 `v1.0.0`；同步修正文档中的旧 UA `v0.5.8-Beta` | 上游 `main` 已切 `v1.0.0`，但 FPK 打包文件是 fork 独有、上游不存在，合并不会自动同步；此前打包仍沿用 `0.5.8-beta` | 已同步 | 不适用 |

**「可收敛？」怎么判断**：每次同步时问一句——上游是不是已经用另一种方式修了同一个问题？如果是，**比较谁的方案更合适，用更好的那个，并在代码注释和本台账做好标记**。互补能力取并集；上游实现更完整就采用上游；fork 功能更完整（如跨盘整理、定时、仅移动不重命名）则保留 fork。不要机械地「删掉自己的补丁」，那会回退用户明确要求的能力。

## 迁移编号占用

| 编号 | 来源 | 说明 |
|---|---|---|
| `0001` – `0024` | 上游 | 已入库迁移，不要改写 |
| `0025` – `0026` | fork | `0025_upload_task_source_meta.sql`、`0026_upload_task_cleanup_dirs.sql`，已入库，不要改写 |
| `0027` – `0028` | 上游（本次顺延） | 原 `0025_strm_runs.sql`、`0026_strm_initial_scan_done.sql`；fork 数据库尚未实例化，合并时顺延并在 SQL 文件头标记 |

本地新增迁移从下一个可用编号开始；当前最大编号为 `0028`，新增从 `0029` 起。编号前先查 `ls internal/store/migrations/` 和 `git log main..upstream/main`，避免与上游新增迁移撞号。已应用过的迁移永不可改；只有「上游有、fork 尚未实例化」的迁移才能顺延编号。

## 冲突处理记录

| 日期 | 上游提交 | 冲突文件 | 处理方式 | 结论 |
|---|---|---|---|---|
| 2026-12-21 | `97cfbe90` | `internal/api/media_organize.go`、`web/src/api/mediaOrganize.ts` | 手工融合（取并集） | 接纳上游 `SourceParentID`、`is_running`；保留 fork 的 `TargetAccountID` / `DeleteSource` / `KeepOriginalName` / 定时字段与 `last_run_at` / `next_run_at` |
| 2026-12-21 | `97cfbe90` | `internal/app/wire_services.go`、`wire_mediaorganize.go` | 手工融合 | 采用 fork 的构造位置（`crossTransferSvc` 之后），同时补入上游 `core.bus`；两处均在代码注释标记 |
| 2026-12-21 | `97cfbe90` | `internal/mediaorganize/{service.go,planner/*}`、`planner_test.go` | 手工融合（取并集） | 上游更合适：quickTasks、事件通知、`summary` 返回、TMDB 类型识别、`direct_to_target`、剧集散落检测；fork 更合适：跨盘整理注入、全局串行、panic 兜底、`keep_original_name`。双方测试都保留 |
| 2026-12-21 | `97cfbe90` | `web/src/components/admin/MediaOrganizePanel.vue` | 保留上游 UI + 补回 fork 控件 | 采用上游 `TaskTileDialog` / quick 入口；重新补入 `keep_original_name`、`delete_source`、`schedule_enabled`、`schedule_interval_minutes`、跨账号提示；`loadLogs()` 取双方并集 |
| 2026-12-21 | `97cfbe90` | `web/src/components/admin/CrossDrivePlainTransfer.vue`、`CrossDriveTransfer.vue` | 手工融合 | fork 的目录树勾选更完整，保留；上游 `DriverIcon` 与 flex 布局更合适，采纳 |
| 2026-12-21 | `97cfbe90` | `internal/api/web/index.html`、`internal/api/web/assets/*` | 重新构建覆盖 | 以上游入口结构为基础，合并后源码整体 rebuild；不手工拼产物冲突 |
| 2026-12-21 | `97cfbe90` | `internal/store/migrations/0025*`/`0026*`、`store_test.go` | 保留 fork + 顺延上游 | fork 已入库迁移不动；上游两个新迁移顺延为 `0027/0028`，测试版本号同步改 `28` |

## 同步检查清单

- [ ] `git status` 干净，无未提交改动（待本次合并提交后复核）
- [x] 已查看 `git log main..upstream/main` 与 `git diff --stat`
- [x] `main` 以 `--ff-only` 快进，未产生本地提交
- [x] 冲突已解决，`rerere` 记录已生成（`.git/rr-cache`）
- [x] 新增迁移无编号冲突（上游 `0025/0026` 顺延为 `0027/0028`）
- [x] `internal/api/web` 产物已重新构建（若前端有改动）
- [ ] `make lint`、`make test` 通过：本机无 `golangci-lint`；`GOWORK=off go build ./...` 通过；`GOWORK=off go test ./...` 的失败项（symlink 权限、Windows 路径分隔符、文件锁）在干净上游 `main` 工作树同样复现，非本次合并引入
- [x] 本台账已更新：收敛掉的补丁、新改动、冲突结论
