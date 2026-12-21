# AGENTS.md — LitePan（Go 版）开发约定

> 面向在本仓库中工作的 AI 助手与开发者。本文件描述**已存在于代码中的事实约定**，不是愿景文档。修改代码前请先读对应条目。

## 1. 项目定位

LitePan 是一个**多网盘聚合管理器**：统一纳管多个网盘账号，提供文件浏览、跨盘秒传、STRM 直连播放与刮削、媒体目录整理、自动联动、WebDAV / FUSE 挂载、离线下载等能力。

- 当前仓库是**开发中的 Go 版**，Python 旧版已归档到 `LitePan-old`。
- 官网：<https://www.litepan.top>；Docker 镜像：`ponphil/litepan:beta`（**不要用 `latest`**，那是 Python 旧版）。
- README 明确写着：**暂不接受公开 PR**；有维护意愿请私信。
- 许可：PolyForm Noncommercial 1.0.0，**禁止商用**。

## 2. 技术栈与版本

| 层 | 技术 |
|---|---|
| 后端 | Go `1.27.4`，module 名 `litepan`，`github.com/go-chi/chi/v5` 路由 |
| 存储 | `modernc.org/sqlite`（纯 Go），WAL 模式，单写连接 + 最多 4 读连接 |
| 前端 | Vue 3 + TypeScript + Vite 8 + Pinia 4 + vue-router 5 |
| 关键能力 | `hanwen/go-fuse/v2`（FUSE 挂载）、`anacrolix/torrent` + DHT（内置离线下载）、`gowebdav`、`go-qrcode` |
| 日志 | `log/slog` 封装于 `internal/logx`，按模块分文件 |
| 容器 | 多阶段构建：Node 24 编前端 → Go 1.27.4 编后端 → Debian slim 运行 |

## 3. 目录地图

```
cmd/litepan/          程序入口：配置加载、日志文件、信号与优雅关闭
internal/app/         装配层：wire_*.go 按依赖顺序构造/关闭所有子系统
internal/api/         HTTP 层：router.go 集中注册全部路由，*.go 按功能拆分 handler
internal/api/web/     前端构建产物（go:embed，已入库，勿手改）
internal/driver/      驱动抽象：接口、注册表、管理器、鉴权/传输/上传契约
internal/domain/      纯领域模型与接口（仓库接口、错误码），不得依赖 internal/*
internal/store/       SQLite 仓储层 + migrations/*.sql
internal/<feature>/   各业务服务（strm / upload / automation / fusemount / ...）
pkg/                  纯工具包，不依赖任何业务包
drivers/<Name>/       具体网盘驱动实现，靠 init() 注册
drivers/all.go        空导入聚合所有驱动，触发注册
web/src/              前端源码（api / views / components / composables / stores / ...）
web/build/            Vite 自定义构建插件（rtf.js 瘦身、codepage shim）
web/scripts/          构建压缩与前端单测脚本
```

## 4. 构建与运行

所有 Go 命令**沿用 Makefile 的写法**：显式 `GOWORK=off`，避免工作区干扰。

```bash
make build            # GOWORK=off go build -tags fuse ./...
make build-nofuse     # 不带 fuse 标签
make test             # GOWORK=off go test -race ./...
make lint             # golangci-lint v2.15.0，读 .golangci.yml
make lint-install     # 安装指定版本 lint
make docker-build     # docker build，默认 BUILD_TAGS=fuse
make docker-up / docker-down / docker-save
```

前端：

```bash
cd web
npm ci
npm run dev           # Vite 5173，/api 代理到 LITEPAN_API_PROXY 或 127.0.0.1:5211
npm run type-check    # vue-tsc -b
npm run build         # vite build && node scripts/compress-build.mjs
npm run test:upload   # 前端上传分发器单测
```

**关键：前端构建输出直接写到 `../internal/api/web`（`emptyOutDir: true`），这些压缩产物是 git 跟踪文件。** 改了 `web/src` 必须跑 `npm run build` 并把产物一并提交，否则 Go 二进制 `go:embed` 进去的还是旧页面。不要手工编辑 `internal/api/web`。

运行时配置（`internal/config/config.go`）：

| 环境变量 | 默认值 | 说明 |
|---|---|---|
| `LITEPAN_DATA_DIR` | `./data` | 数据目录；改动后 DB 路径与 STRM 目录自动跟随 |
| `LITEPAN_STRM_DIR` | 数据目录同级的 `strm` | STRM 输出根目录 |
| `LITEPAN_DB_PATH` | `<DataDir>/litepan.db` | 显式指定数据库文件 |
| `LITEPAN_LISTEN` | `:5211` | HTTP 监听地址 |
| `LITEPAN_LOG_LEVEL` | `info` | 日志级别 |

命令行 flag `--listen` / `--data-dir` / `--strm-dir` 可覆盖默认值。默认管理员密码是 `admin`（见 README）。Docker 部署需映射 `5211` 与 `42069/tcp,udp`，`pid: host`、`privileged: true`，并挂载 `/dev/fuse` 才能用 FUSE。

## 5. 架构分层（硬约束）

`.golangci.yml` 用 `depguard` 强制以下依赖方向，**改代码时不要绕过**：

| 规则 | 禁止 |
|---|---|
| `api-no-store` | `internal/api/**` 不得 import `litepan/internal/store` |
| `core-no-api` | `internal/file`、`internal/playback`、`internal/upload` 不得 import `internal/api` |
| `drivers-pure` | `drivers/**` 不得 import `internal/file`、`internal/auth`、`internal/upload` |
| `domain-pure` | `internal/domain/**` 不得 import `litepan/internal/*` |
| `no-driver-leak` | `internal/**` 不得 import `litepan/drivers`（公共层只认 `internal/driver` 接口） |
| `pkg-must-be-pure` | `pkg/**` 不得 import `litepan/internal` |

依赖关系应理解为：`domain` ← 业务服务 ← `api`；`drivers` 只通过 `internal/driver` 接口被使用，由 `cmd/litepan` 空导入完成注册。新增驱动实现时**不要**从业务层 import 具体驱动包。

启动顺序见 `internal/app/app.go`：目录准备 → 待恢复备份应用 → 打开 DB + 迁移 → 仓储 → core（驱动管理器等）→ services → HTTP。`Shutdown` 按依赖**反序**关闭，各组件有独立超时预算；新增后台服务必须同时接入 `Run`（启动）和 `Shutdown`（停止），否则退出时会泄漏 goroutine。

## 6. 后端关键约定

### 驱动
- 最小契约 `driver.Driver = Meta + Lister`；其余能力（下载直链、删除/移动/复制/重命名、建目录、全量列举、扫码登录、OAuth、账号资料等）都是**可选接口**，按需实现，公共层用类型断言探测。
- 新驱动在 `drivers/<Name>/` 的 `init()` 里调用 `driver.Register(Constructor)`；然后**必须**在 `drivers/all.go` 加空导入，否则不会被编译进二进制。
- `Config.Addition` 指向配置结构，注册表用反射生成 `FieldSchema` 供前端动态渲染表单；字段 tag 支持 `form:"full"`、`form:"pair=xxx"`。
- `drivers/115/` 被 `.gitignore` 排除、不入库，但其空导入保留在 `all.go` 中（注释有说明）。

### 授权路径（改驱动前必读）

授权并非全部走统一授权服务器，实际分三类：

| 类别 | 驱动 | Token 来源 | 代码证据 |
|---|---|---|---|
| OAuth 代理 | 115_Open、123_Open、Baidu_Open、OneDrive | `https://oauth.litepan.top` | 四个驱动有 `OAuthName`；refresh 请求体仅 `driver_type` + `refresh_token`，无 client_secret |
| 直连官方 | 139Cloud、189Cloud、Quark、Guangya | 扫码 / 设备码直连网盘 API | `Quark/qrlogin.go` 直连 `su.quark.cn`；`189Cloud/transport.go` 硬编码 `appID` |
| 手动配置 | WebDAV、OpenList、LocalFs | 用户填地址与账号密码 | 对应 `config.go` 的 Addition 无 OAuth 字段 |

- OAuth 代理地址默认值在 `internal/domain/settings.go` 的 `DefaultOAuthServerURL`；`oauth_server_url` 是**运行时设置**（`settings/registry.go`），留空或无效地址回落默认值，本地调试可填 `http://127.0.0.1:8000`。前端「自动获取 Token」由 `internal/api/oauth.go` 转发到 `<base>/api/oauth/start` 与 `/status`。
- 写请求（POST/PUT/PATCH/DELETE）过 `EnsureAdminAccess` 时做同源 CSRF 校验（`pkg/security/origin.go`）：同源请求（本机 / 局域网 IP / 域名直访）天然放行；经 FN Connect 等网关转发时 Origin 与后端 Host 不一致会被 403。后台「信任的跨域来源」（`trusted_cors_origins`）支持 `https://*.example.com` 通配子域名，与环境变量 `LITEPAN_CORS_ORIGINS` 并列生效，且**每次直查 configs 表不走 adminauth 的快照缓存**，改完即生效。
- **本地打包不需要配置任何 OAuth client_secret**——密钥保留在授权服务端，代码里只有注册名。
- 三个身份标识不能随意改，否则 A 类驱动的授权会失效：
  1. 默认 UA `LitePan/v0.5.8-Beta`（`internal/httpx/user_agent.go`），授权服务端据此识别官方转发；
  2. `driver.OAuthName()` 映射的中文注册名（如 `123云盘Open`，见各驱动 `driver.go`），须与授权服务端注册一致；
  3. `web/src/version.ts` 的品牌版本，需与 UA 保持一致。
- `pkg/secretkey/key.go` 首次启动自动生成 `<DataDir>/secret.key`，用于管理会话签名、2FA 加密、API Key / STRM token 签名；**它不是 OAuth 密钥**，但必须随 data 目录一起备份，丢失会导致已加密数据无法解密。可用 `LITEPAN_SECRET_KEY` 显式指定。

### API
- 路由**集中注册**在 `internal/api/router.go` 的 `r.Route("/api", ...)` 内；handler 按功能放在同目录的独立文件里。
- 统一响应 `api.Resp`：`{ success, data?, message, error_type?, details?, timestamp }`。成功用 `writeOK`，失败用 `writeErr`。
- 业务错误用 `domain.AppError` + `domain.Errf/Errorf/Wrap`，错误码见 `internal/domain/errors.go`（`AUTH_EXPIRED` / `ADMIN_AUTH_REQUIRED` / `RATE_LIMITED` / `NOT_FOUND` / `DRIVER_ERROR` / `VALIDATION` / `NOT_IMPLEMENT` / `PERMISSION_DENIED` / `INTERNAL`），中间件统一映射到 HTTP 状态与中文文案。不要在 handler 里裸写 `http.Error`。
- 中间件链：响应提交跟踪 → RequestID → 请求日志 → 慢看板日志 → Recoverer。管理员接口在 `/admin` 路由组内。

### 数据库
- 迁移是内嵌 SQL：`internal/store/migrations/NNNN_name.sql`，`loadMigrations()` 按文件名数字排序，`Migrate()` 比对 `schema_migrations` 后逐条在独立事务里执行。
- **新增表/列请用新的迁移文件**（当前最大版本 `0028`；fork 已占用 `0025`/`0026`，上游新增迁移顺延为 `0027`/`0028`），不要改写已经发布的迁移；迁移 SQL 内不能含分号字面量（按 `;` 切分）。
- SQLite 写池 `SetMaxOpenConns(1)`、读池最多 4 连接；DSN 开启 `busy_timeout(5000)`、`journal_mode(WAL)`、`foreign_keys(on)`、`synchronous(NORMAL)`。测试可用 `store.Open(..., Memory: true)`。

### 日志与并发
- 用 `logs.For(logx.ModuleXxx)` 取模块 logger，模块常量在 `internal/logx/module.go`（system / driver / api / web / driver_system / cache / database / auth / file_op / config / webdav）。避免直接用 `slog.Default()`。
- 后台 goroutine 统一走 `pkg/safego`，并保证能被 context 取消。

## 7. 前端关键约定

- API 请求统一走 `web/src/api/client.ts` 的 `http.get/post/put/del/form`，路径写 `/xxx`（client 自动加 `/api` 前缀）；类型对齐 `web/src/api/types.ts` 中的 `ApiResp<T>`。
- 401 + `ADMIN_AUTH_REQUIRED` 由 client 自动跳转 `/login?redirect=...`；`/auth/*`、`/public/*` 跳过跳转。默认请求超时 90 秒，长任务用 `postWithTimeout`。
- 视图集中在 `web/src/views/`（AdminView / IndexView / LoginView），组件在 `components/`，状态在 `stores/`（Pinia）。
- `media-*` 开头的标签被 Vite 配置为 custom element，Vue 不会尝试解析其属性。
- `rtf.js` 走 `web/build/rtf-slim.ts` 插件重打包以去掉内联 769 KB codepage 表；`optimizeDeps.exclude` 必须保留 `rtf.js` / `codepage`，否则开发期预打包会绕过插件导致构建失败。

## 8. 验证清单

提交前建议至少跑：

```bash
make lint
make test
cd web && npm run type-check && npm run build
```

涉及前端改动时确认 `internal/api/web` 产物已更新；涉及驱动改动时确认 `drivers/all.go` 已包含新驱动；涉及 schema 改动时确认新增了迁移文件；涉及后台服务时确认 `Run`/`Shutdown` 双向接入；涉及 OAuth 类驱动时确认 UA、中文注册名、前端品牌版本三处身份标识未被改动。

## 9. Fork 同步工作流（fengmuxi 分支）

本仓库是 `Ponphil/LitePan` 的 fork，完整台账见 [`FORK_CHANGES.md`](./FORK_CHANGES.md)。

- `main` 是上游镜像，只允许 `git merge --ff-only upstream/main`，绝不产生本地提交。
- `fengmuxi` 是长期开发分支，用 `git merge main` 吸收上游；**不要 rebase 已推送提交**，否则必须 force push，多设备历史会分叉。
- 本地已开启 `rerere.enabled`，同类冲突只需解一次。
- 同步前先看 `git log main..upstream/main` 与 `git diff --stat main..upstream/main`；同步后跑 `make lint && make test`，前端改动再跑 `npm run type-check && npm run build`。
- 改动台账、迁移编号占用、冲突结论统一记入 `FORK_CHANGES.md`；若上游已用其他方式修复同一问题，比较谁的方案更合适就用谁的，并在代码注释和台账做好标记；互补能力取并集，fork 更完整的能力保留 fork，不要机械删掉本地补丁。

## 10. 边界

- 不提交运行数据：`/data/`、`/strm/`、`/mounts/`、`*.db*`、`dist/`、`litepan` 二进制均在 `.gitignore`。
- `.bak/`、`**/*.bak*`、`.env*` 不入库；`drivers/115/` 不入库。
- 不做破坏性操作：不要删历史迁移、不要手改嵌入产物、不要绕过分层约束。
