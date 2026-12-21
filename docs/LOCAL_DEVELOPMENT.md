# LitePan（Go 版）本地开发指南

> 本文只回答一件事：**在本地把代码跑起来、改得动、验得过，并且别踩已知的坑**。
>
> 四份文档的分工：
>
> | 文档 | 回答的问题 |
> |---|---|
> | `README.md` | 这是什么、怎么部署给最终用户 |
> | `AGENTS.md` | 代码里**已经存在**的事实约定（分层、错误码、配置、迁移…） |
> | `FORK_CHANGES.md` | fork 相对上游改了什么、同步台账 |
> | **本文** | 本地开发的操作路径与排障 |

先问自己一个问题：**这次要动的是哪一层？** 不同层的开发回路完全不同——

| 你要改的东西 | 直接用哪节 |
|---|---|
| 前端页面 / 交互 | [§3 模式 A](#模式-a前后端热开发日常推荐) + [§6.5](#65-改前端) |
| 后端接口 / 业务逻辑 | [§3 模式 A](#模式-a前后端热开发日常推荐) + [§6.1](#61-新增-api-接口) |
| 网盘驱动 / OAuth | [§6.2](#62-新增网盘驱动) |
| 数据库表结构 | [§6.3](#63-新增数据库迁移) |
| 后台常驻任务 | [§6.4](#64-新增后台服务) |
| 只想验证打包后的最终形态 | [§3 模式 B](#模式-b单体自包含验证最终产物) |
| 想跑一个和生产接近的环境 | [§3 模式 C](#模式-cdocker可选) |

---

## 1. 环境准备

版本不是"越新越好"，而是**要和构建链对齐**——仓库里已有三处把 Go 钉死在 `1.27.4`，前端产物又是由 Node 24 构建的。

| 工具 | 要求版本 | 证据 |
|---|---|---|
| Go | `1.27.4` | `go.mod:3`、`.golangci.yml:4`、`Dockerfile:17` |
| Node | `24.x` | `Dockerfile:5` 用 `node:24-bookworm-slim`；Vite 8 / vue-tsc 3.3.11 需要较新 Node |
| npm | 随 Node 24 | `web/package-lock.json` 已入库 → 用 `npm ci`，别用 `npm install` |
| golangci-lint | `v2.15.0` | `Makefile:3`；用 `make lint-install` 安装 |
| Git | 现代版本即可 | 需要 `upstream` 与 `rerere` |
| Docker | 可选 | 仅 `make docker-*` 需要 |
| CGO 工具链 | 可选 | 仅 `make test`（含 `-race`）需要；Windows 本地缺失时可退化为不带 `-race` 的测试 |

**为什么版本要对齐？** 前端产物由 Vite 8 生成后写进 `internal/api/web`，再由 `go:embed` 编进二进制（`internal/api/router.go:56`）。Node 版本漂移可能改变产物内容，导致"我明明提交了产物，别人编译出来却不一样"。

Go 命令一律沿用 Makefile 的写法：**显式 `GOWORK=off`**，避免工作区配置干扰依赖解析。

---

## 2. 拿代码与分支

当前仓库是 `Ponphil/LitePan` 的 fork；在 `fengmuxi` 分支上开发，`main` 只作上游镜像。

```bash
git clone <你的 fork 地址> LitePan
cd LitePan

# 若 clone 时没有自动加 upstream
git remote add upstream https://github.com/Ponphil/LitePan.git

# 同类冲突只解一次
git config rerere.enabled true

# 从远端检出长期开发分支（若远端还没有，就 git checkout -b fengmuxi）
git checkout fengmuxi
git branch --set-upstream-to=origin/fengmuxi fengmuxi
```

三条硬规矩（详见 `FORK_CHANGES.md`）：

- `main` 只允许 `git merge --ff-only upstream/main`，**绝不产生本地提交**。
- `fengmuxi` 用 `git merge main` 吸收上游；**不要 rebase 已推送提交**。
- 同步前先看范围：`git log --oneline main..upstream/main`、`git diff --stat main..upstream/main`。

---

## 3. 选一种开发模式

三种模式的区别在于**页面从哪里来**：Vite 开发服务器、还是 Go 二进制内嵌的产物。理解这一点，后面所有"改了没生效"的问题都能自己定位。

### 模式 A：前后端热开发（日常推荐）

两个终端分别跑，页面由 Vite 提供，API 由 Go 提供：

```bash
# 终端 1 —— 后端（在仓库根目录执行，数据目录相对当前工作目录）
GOWORK=off go run ./cmd/litepan \
  -data-dir ./data-dev \
  -listen :5211

# 终端 2 —— 前端
cd web
npm ci
npm run dev
```

打开 **http://127.0.0.1:5173**。Vite 在 `vite.config.ts:33-41` 把 `/api` 代理到 `http://127.0.0.1:5211`；后端在别处时可用环境变量覆盖：

```bash
LITEPAN_API_PROXY=http://127.0.0.1:6211 npm run dev
```

这种模式下：

- 改 `web/src/**` → Vite HMR 立即生效，**不需要**跑 `npm run build`。
- 改 Go 代码 → 需要重启后端进程（`go run` 不会热重载）。
- 页面来源是 Vite，**不是** `go:embed`；内嵌产物可以暂时是旧的。

> 只开 Vite 不开后端，页面能打开但所有 API 都会报"网络请求失败，请检查后端是否在运行"——这是 `web/src/api/client.ts:103` 的友好提示，不是前端坏了。

### 模式 B：单体自包含（验证最终产物）

最终用户跑的是这个形态：Go 二进制内嵌前端产物，单端口 `5211` 同时提供页面和 API。

```bash
# 1. 先构建前端（产物直接写进 ../internal/api/web，emptyOutDir: true）
cd web
npm ci
npm run build          # = vite build && node scripts/compress-build.mjs
cd ..

# 2. 编译并运行
GOWORK=off go build -o litepan ./cmd/litepan
./litepan -listen :5211
```

打开 **http://127.0.0.1:5211**。

这里有两个必须记住的点：

1. **`go:embed` 是编译期行为**（`internal/api/router.go:56-57`）。改了前端却没跑 `npm run build` 就重新编译 Go，打进去的还是旧页面。
2. `internal/api/web` 下的压缩产物（含 `.gz`）是 **git 跟踪文件**，改前端后要一并提交，否则别人拉到的二进制/页面不一致。不要手工编辑这个目录。

**顺带纠正一个常见误读**：`make build` / `make build-nofuse` 用的是 `go build ./...`（`Makefile:19-23`）。对 `./...` 这种多包模式，Go 只做编译检查、**不落盘可执行文件**。所以：

- 想快速检查"代码能不能编过" → `make build` / `make build-nofuse`（正确用途）
- 想拿到能运行的 `litepan` → `go build -o litepan ./cmd/litepan`
- 想直接跑 → `go run ./cmd/litepan`

### 模式 C：Docker（可选）

贴近生产，但迭代最慢：

```bash
make docker-build          # BUILD_TAGS 默认 fuse
make docker-up             # docker compose up -d --build
make docker-down
make docker-save           # 导出 dist/litepan-go:dev.tar.gz，可拿去 NAS load
```

`docker-compose.yml` 映射 `5211` 与 `42069/tcp,udp`（后者是内置 Magnet 的 TCP/uTP/DHT 监听），并需要 `pid: host`、`privileged: true`、挂载 `/dev/fuse` 才能用 FUSE。

---

## 4. 首次启动检查清单

后端启动时会按固定顺序初始化（`internal/app/app.go:75-123`）：目录准备 → 待恢复备份应用 → 打开 DB + 迁移 → 仓储 → 驱动管理器 → 各业务服务 → HTTP。

启动后确认这几件事：

- [ ] 数据目录已自动生成：`<data-dir>/litepan.db`、`<data-dir>/log/`、`data-dir/secret.key`
- [ ] `GET /api/health` 返回成功
- [ ] 打开页面能用默认管理员密码 `admin` 登录，登录后立即改密
- [ ] 日志在 `<data-dir>/log/`，按模块分文件；排障先按模块找：`system` / `driver` / `api` / `web` / `driver_system` / `cache` / `database` / `auth` / `file_op` / `config` / `webdav`（`internal/logx/module.go:5-17`）

关于 `secret.key`：它在首次启动时自动生成（`pkg/secretkey/key.go:11-30`），用于管理会话签名、2FA 加密、API Key / STRM token 签名。**它不是 OAuth 密钥，但必须随 data 目录一起备份**——丢了会导致已加密数据无法解密。本地想固定它可用 `LITEPAN_SECRET_KEY` 指定。

---

## 5. 配置优先级（最容易"改了没生效"的地方）

优先级是 **命令行 flag > 环境变量 > 默认值**，逻辑在 `cmd/litepan/main.go:24-41` 与 `internal/config/config.go:34-56`。

| 配置项 | 环境变量 | flag | 默认值 | 读取方 |
|---|---|---|---|---|
| 监听地址 | `LITEPAN_LISTEN` | `--listen` | `:5211` | 后端 |
| 数据目录 | `LITEPAN_DATA_DIR` | `--data-dir` | `./data` | 后端 |
| STRM 目录 | `LITEPAN_STRM_DIR` | `--strm-dir` | 数据目录同级的 `strm` | 后端 |
| 数据库路径 | `LITEPAN_DB_PATH` | — | `<DataDir>/litepan.db` | 后端 |
| 日志级别 | `LITEPAN_LOG_LEVEL` | — | `info` | 后端 |
| 签名密钥 | `LITEPAN_SECRET_KEY` | — | `<DataDir>/secret.key` | 后端 |
| CORS 允许来源 | `LITEPAN_CORS_ORIGINS` | — | 内置开发白名单（含 5211 / 5173） | 后端 |
| FUSE 挂载根 | `LITEPAN_MOUNT_ROOT` | — | `/app/mounts` | 后端（Linux） |
| 前端代理目标 | `LITEPAN_API_PROXY` | — | `http://127.0.0.1:5211` | **仅 Vite**，后端不认 |
| 时区 | `TZ` | — | 系统时区（Docker 内为 `Asia/Shanghai`） | 后端 / 容器 |

> CORS 默认值见 `pkg/security/origin.go:10-17`；FUSE 挂载根优先级为「管理界面设置 > 环境变量 > 默认值」，改后需重启（`internal/fusemount/constants.go:16-25`）。磁力端口 `42069` 和 `oauth_server_url` **不是环境变量**，是管理界面里的运行时设置。

### 环境变量模板（`dev-env.example.sh`）

仓库根目录有一份可直接 source 的模板 **`dev-env.example.sh`**，逐项注释了默认值、作用域和联动关系。

先回答一个容易踩的问题：**为什么模板不是 `.env.example`？** 因为项目没有任何 dotenv 依赖（`config.go` 全是裸 `os.Getenv`），且 `.gitignore` 把 `.env`、`.env.*` 都排除了——做成 `.env` 既不会被程序读取，也没法入库共享。所以模板用 `export` 语法，由你在启动终端里 source：

```bash
# Git Bash / Linux / macOS —— 在仓库根目录执行
source ./dev-env.example.sh
GOWORK=off go run ./cmd/litepan

# 前端另开一个终端，同样 source 后启动（它只读 LITEPAN_API_PROXY）
source ./dev-env.example.sh
cd web && npm run dev
```

Windows PowerShell 下没有 `source`，逐条设到当前会话即可（模板文件末尾有对应的 `$env:` 写法注释）：

```powershell
$env:LITEPAN_LISTEN    = ":5211"
$env:LITEPAN_DATA_DIR  = "./data-dev"
$env:LITEPAN_LOG_LEVEL = "debug"
$env:LITEPAN_API_PROXY = "http://127.0.0.1:5211"
$env:TZ                = "Asia/Shanghai"
go run ./cmd/litepan
```

模板默认把数据目录指向 `./data-dev`，与模式 A 的示例一致，避免污染真实数据；不想要的项直接注释掉即可回落默认值。

两个联动行为值得单独记住：

- **改 `--data-dir` 会连带重算 DB 路径**：`main.go:32-38` 把 `DBPath` 设为 `<data-dir>/litepan.db`；若没显式设 `LITEPAN_STRM_DIR`，STRM 目录也会改成 `data-dir` 同级的 `strm`。所以"我设置了环境变量 DB_PATH 却没生效"通常是被 flag 覆盖了。
- **`--strm-dir` 只在非空时覆盖**（`main.go:39-41`），传空字符串等于没传。

飞牛 fnOS 的路径合规（`fpk/`）：

官方 `developer.fnnas.com/docs/core-concepts/framework` 给出的安装后目录（真实落点以设备为准）：

| `/var/apps/LitePan/` 下 | 指向 | 官方定义 | LitePan 用途 |
|---|---|---|---|
| `target` | `/vol{n}/@appcenter/LitePan` | 已安装应用文件与运行资源 | 二进制 `litepan` |
| `etc` | `/vol{n}/@appconf/LitePan` | 应用配置 | `litepan.env` |
| `var` | `/vol{n}/@appdata/LitePan` | **重启后保留**的运行数据；官方未承诺卸载后保留 | 日志、pid |
| `tmp` | `/vol{n}/@apptemp/LitePan` | 临时文件 | — |
| `home` | `/vol{n}/@apphome/LitePan` | 应用用户数据 | — |
| `meta` | 官方未给出 `/volN` 映射 | 元数据 | — |
| `shares/` / `share/` | 官方两种拼写都出现过 | `config/resource` 声明的共享目录 | 通过 `TRIM_DATA_SHARE_PATHS` 或软链访问 |

- **`data-share` 的物理路径官方不承诺**：只保证系统安装时创建、使用 Windows ACL、自动给应用用户授权，并可通过 `TRIM_DATA_SHARE_PATHS`（多路径 `:` 分隔）或 `/var/apps/{appname}/share/` 软链访问。因此不要把 `/volN/...` 写进逻辑。
- FPK 安装时，数据库、`secret.key`、STRM、FUSE 挂载根都放在 `TRIM_DATA_SHARE_PATHS` 指向的应用共享目录内；安装/运行设置里填写的 STRM 目录会校验必须落在共享目录或 `TRIM_DATA_ACCESSIBLE_PATHS`（用户在「系统设置 → 应用」中授权的目录）之内，且拒绝 `@appdata` 等系统应用目录。原因是 FUSE 直接挂载需要 root，root 会绕过 fnOS 的 Windows ACL，路径参数必须自行做边界检查。
- **FPK 数据目录曾落在安装目录的根因**：`cmd/main` 的 `load_env()` 原来只 `. "$ENV_FILE"`，Bash 中 source 的变量不会自动导出给 `exec` 的子进程，只有显式 `export` 的 `LITEPAN_LISTEN` 生效。于是程序在 `cd "$TRIM_APPDEST/target"` 后按默认 `./data` 写数据，卸载即丢。现已用 `set -a` 临时开启 allexport，并在启动日志打印生效路径；`install_callback` / `config_callback` 会把旧 `$DESK/data` 与 `$DESK/strm` 迁到共享目录（仅当目标为空且旧库含 `litepan.db`）。
- 卸载前（`uninstall_init`）会先把旧版误落在 `$DESK/data` 的数据库与 `secret.key` 复制到共享目录；复制失败则中止卸载，避免不可逆丢失。安装/配置阶段的迁移作为兜底。
- 卸载向导默认 `keep`；`purge` 只清除共享目录下的 `data`（数据库与密钥），STRM 与挂载目录不在清除范围内，需手动清理。向导文案已按此实际行为收紧。
- 卸载清理只信任平台注入的共享路径或 `/var/apps/<app>/share/<app>` 链接，不再扫描 `/volN` 物理路径。
- `docker-compose.fnos.yml` 使用相对路径 `./data`、`./strm`、`./mounts`；飞牛 Docker 目录保持 POSIX ACL，适合容器读写。换存储池时只需移动 compose 目录，不用改卷号。

OAuth 相关：`oauth_server_url` 是**运行时设置**（`settings/registry.go`），留空或无效地址会回落到 `https://oauth.litepan.top`；本地调试可填 `http://127.0.0.1:8000`。前端的"自动获取 Token"由 `internal/api/oauth.go` 转发到 `<base>/api/oauth/start` 与 `/status`。

---

## 6. 按任务改代码的配方

### 6.1 新增 API 接口

1. 路由**集中注册**在 `internal/api/router.go` 的 `r.Route("/api", ...)` 里（`router.go:204`）；具体 handler 放同目录的独立文件。
2. 统一响应用 `api.Resp`：`{ success, data?, message, error_type?, details?, timestamp }`，成功用 `writeOK`、失败用 `writeErr`。
3. 业务错误用 `domain.AppError` + `domain.Errf/Errorf/Wrap`，错误码见 `internal/domain/errors.go`：**不要**在 handler 里裸写 `http.Error`。
4. 管理员接口放进 `/admin` 路由组（`router.go:228` 起），它会挂 `requireAdmin` 中间件。
5. 注意分层硬约束：`internal/api/**` **不得 import `litepan/internal/store`**（`.golangci.yml` 的 `api-no-store` 规则），数据访问要经过仓储接口。

开发态的辅助入口：管理员组里有 `GET /api/admin/dev/state` 与 `POST /api/admin/dev/unlock`（`router.go:278-279`），可用来开开发者模式。

### 6.2 新增网盘驱动

1. 在 `drivers/<Name>/` 实现驱动，在 `init()` 中调用 `driver.Register(Constructor)`。
2. **必须**在 `drivers/all.go` 加空导入，否则不会被编进二进制。
3. 最小契约是 `driver.Driver = Meta + Lister`，其余能力（直链、删除、移动、OAuth…）都是可选接口，由公共层类型断言探测。
4. `Config.Addition` 指向配置结构，注册表用反射生成 `FieldSchema` 给前端动态渲染表单；字段 tag 支持 `form:"full"`、`form:"pair=xxx"`。
5. `drivers/**` 不得 import `internal/file`、`internal/auth`、`internal/upload`（`drivers-pure` 规则）。

**如果新驱动走 OAuth 代理**，有三处身份标识不能乱改，否则授权会失效：

- 默认 UA `LitePan/v0.5.8-Beta`（`internal/httpx/user_agent.go`）
- `driver.OAuthName()` 映射的中文注册名（须与授权服务端注册一致）
- `web/src/version.ts` 的品牌版本（需与 UA 一致）

改其中任一处，另外两处要同步。本地打包**不需要**任何 OAuth client_secret——密钥留在授权服务端，代码里只有注册名。

### 6.3 新增数据库迁移

- 新增表/列请**新建**迁移文件：`internal/store/migrations/NNNN_name.sql`，按文件名数字排序执行。fork 已占用 `0025`/`0026`，上游新增迁移在合并时顺延为 `0027`/`0028`；当前最大编号是 `0028`，新增从 `0029` 起——但先 `ls internal/store/migrations/` 并查 `git log main..upstream/main`，避免和上游撞号。
- **不要改写已发布的迁移**，也不要删历史迁移；只改已应用过的迁移会让已有数据库 schema 与代码预期不一致。
- 迁移 SQL 内**不能含分号字面量**（`Migrate()` 按 `;` 切分）。
- 新增编号占用与冲突结论记进 `FORK_CHANGES.md`。

### 6.4 新增后台服务

- 在 `internal/app/wire_*.go` 按依赖顺序构造。
- `Run(ctx)` 里启动（`app.go:154-188` 已有 strm、automation、fuse、upload、offlineDownload 等范例），`Shutdown(ctx)` 里按**依赖反序**停止，各组件有独立超时预算（`app.go:209-216`）。
- **必须双向接入**：只在 `Run` 启动不在 `Shutdown` 停止，退出时会泄漏 goroutine。
- 后台 goroutine 统一走 `pkg/safego`，且必须能被 context 取消。

### 6.5 改前端

- API 请求统一走 `web/src/api/client.ts` 的 `http.get/post/put/del/form`，路径写 `/xxx`（client 自动拼 `/api` 前缀），类型对齐 `web/src/api/types.ts` 的 `ApiResp<T>`。
- 401 + `ADMIN_AUTH_REQUIRED` 由 client 自动跳 `/login?redirect=...`；`/auth/*`、`/public/*` 跳过跳转。默认超时 90 秒，长任务用 `postWithTimeout`。
- `media-*` 开头的标签被 Vite 配成 custom element（`vite.config.ts:10-15`），Vue 不会尝试解析其属性。
- `rtf.js` 走 `web/build/rtf-slim.ts` 插件重打包以去掉内联的 769 KB codepage 表；`optimizeDeps.exclude` 必须保留 `rtf.js` / `codepage`（`vite.config.ts:28-31`），否则开发期预打包会绕过插件直接构建失败。
- **改完 `web/src/**` 一定要跑 `npm run build` 并提交 `internal/api/web` 产物**（除非你只在模式 A 下自测）。

---

## 7. 提交前验证清单

```bash
# 后端
make lint                      # golangci-lint v2.15.0，含 depguard 分层检查
make test                      # GOWORK=off go test -race ./...
make build-nofuse              # Windows 本地用这个；Linux 可用 make build

# 前端
cd web && npm run type-check && npm run build
```

再逐条确认：

- [ ] 涉及前端改动 → `internal/api/web` 产物已重新构建并纳入提交
- [ ] 涉及驱动改动 → `drivers/all.go` 已包含新驱动
- [ ] 涉及 schema 改动 → 新增了迁移文件，且编号无冲突
- [ ] 涉及后台服务 → `Run` / `Shutdown` 双向接入
- [ ] 涉及 OAuth 类驱动 → UA、中文注册名、前端品牌版本三处身份标识一致
- [ ] `make lint` 没有报 `depguard` 违规（依赖方向被破坏）

---

## 8. 排障速查

| 现象 | 先怀疑什么 | 怎么处理 |
|---|---|---|
| 改了前端页面没变化 | 访问入口不对 / 内嵌产物没重建 | 模式 A 应访问 `5173`；模式 B/C 需跑 `npm run build` 后重编 Go |
| `make build` 后找不到 `litepan` 可执行文件 | `go build ./...` 本就不落盘 | 用 `go build -o litepan ./cmd/litepan` 或直接 `go run ./cmd/litepan` |
| 页面能开，API 全部"网络请求失败" | 只起了 Vite 没起 Go，或代理目标错 | 起后端；检查 `LITEPAN_API_PROXY` |
| 一直跳登录页 | 401 + `ADMIN_AUTH_REQUIRED` | 用 `admin` 登录；确认请求没被 `/auth/*` 的跳过逻辑误伤 |
| 请求 90 秒后超时 | client 默认超时 | 长任务改用 `postWithTimeout` |
| 启动报端口占用 | 5211 被别的进程占着 | 换 `-listen :6211` 并同步 `LITEPAN_API_PROXY`；不要贸然杀未知进程 |
| Windows 上编译报 fuse 相关错误 | 用了 `-tags fuse` | 用 `make build-nofuse`；FUSE 挂载需要 Linux 环境 |
| 已有的加密数据解不开 | `secret.key` 丢失或换了 | 从备份恢复密钥；不要用 `LITEPAN_SECRET_KEY` 临时值覆盖正式数据 |
| lint 报 `api-no-store` / `no-driver-leak` | 依赖方向被破坏 | 回看 `AGENTS.md` §5 的分层表，通过接口/仓储迂回 |
| OAuth 自动获取 Token 失败 | 身份标识或授权服务地址不对 | 核对 UA / 中文注册名 / `version.ts`；本地可把 `oauth_server_url` 指向 `http://127.0.0.1:8000` |

**关于"旧代码幽灵"**：如果改了代码但行为一如既往，先确认是不是有一个旧进程还在监听 5211。Windows 下按端口找占用进程再决定是否终止：

```powershell
Get-NetTCPConnection -LocalPort 5211 -State Listen | Select-Object -ExpandProperty OwningProcess
# 确认进程确实是自己起的之后：
# Stop-Process -Id <PID> -Force
```

更省事的做法是给本地实例换一个空闲端口，而不是去杀可能属于别人的服务。

---

## 9. 边界与禁忌

- **不提交运行数据**：`/data/`、`/strm/`、`/mounts/`、`*.db*`、`log/`、`secret.key` 都在 `.gitignore` 语义内。
- **不手改** `internal/api/web`，那是 Vite 构建产物。
- **不改历史迁移**、不删已发布迁移。
- **不商用**：PolyForm Noncommercial 1.0.0，禁止商业使用。
- 暂不接受公开 PR；有维护意愿请私信。
- 本地调试产生的 `.bak`、`**/*.bak*`、`.env*` 不要入库。

---

## 10. 同步上游后要做什么

```bash
git fetch upstream
git checkout main
git merge --ff-only upstream/main
git push origin main

git checkout fengmuxi
git merge main
# 冲突：git diff --name-only --diff-filter=U
git push origin fengmuxi
```

同步完成后：`make lint && make test`；若上游改了前端，再跑 `npm run type-check && npm run build`。最后更新 `FORK_CHANGES.md`。

同步时值得多问一句：**上游是不是已经用另一种方式修了同一个问题？** 如果是，比较谁的方案更合适就用谁的，并在代码注释和 `FORK_CHANGES.md` 做好标记；互补能力取并集，fork 更完整的能力（如跨盘整理、定时、仅移动不重命名）保留 fork。不要机械地删掉自己的补丁，那会回退用户明确要求的功能。
