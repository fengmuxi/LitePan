#!/usr/bin/env bash
# LitePan 本地开发环境变量模板
# ==============================================================================
# 项目不加载 .env 文件（无 dotenv 依赖），所有变量通过 os.Getenv 直接读取。
# 本文件用 export 语法，是为了让你 source 到当前 shell 后再启动进程；
# 因此文件名刻意避开 .env / .env.*（那两个模式在 .gitignore 中被忽略）。
#
# 用法：
#   source ./dev-env.example.sh          # Git Bash / Linux / macOS
#   . ./dev-env.example.sh               # POSIX 等价写法
#   Windows PowerShell 见下方「PowerShell 用法」注释块。
#
# source 之后任选一种启动方式：
#   GOWORK=off go run ./cmd/litepan
#   cd web && npm run dev                # 前端读 LITEPAN_API_PROXY
# ==============================================================================

# ── 后端：监听地址 ──────────────────────────────────────────────────
# 默认 :5211。改这里时，前端的 LITEPAN_API_PROXY 要同步改。
export LITEPAN_LISTEN=":5211"

# ── 后端：数据目录 ──────────────────────────────────────────────────
# 默认 ./data。改它会连带重算 DB 路径与 STRM 目录（除非显式指定后两项）。
# 本地开发建议用独立目录，避免污染真实数据。
export LITEPAN_DATA_DIR="./data-dev"

# ── 后端：STRM 输出根目录 ──────────────────────────────────────────
# 留空时取「数据目录同级的 strm」。显式指定则优先级最高。
# 注意：--data-dir flag 只在 LITEPAN_STRM_DIR 为空时才会重算此值。
# export LITEPAN_STRM_DIR="./strm-dev"

# ── 后端：数据库路径 ────────────────────────────────────────────────
# 留空时为 <LITEPAN_DATA_DIR>/litepan.db。
# 一般不用设；命令行 --data-dir 会覆盖它。
# export LITEPAN_DB_PATH="./data-dev/litepan.db"

# ── 后端：日志级别 ──────────────────────────────────────────────────
# debug / info / warn / error，默认 info。
# 日志文件按模块分文件写入 <LITEPAN_DATA_DIR>/log/。
export LITEPAN_LOG_LEVEL="debug"

# ── 后端：签名密钥 ──────────────────────────────────────────────────
# 不设则首次启动自动生成 <LITEPAN_DATA_DIR>/secret.key（权限 0600）。
# 多实例共享同一份数据时可显式指定，使会话签名 / 2FA / API Key 可跨实例校验。
# 若数据源已有加密内容，密钥必须与当初一致，否则无法解密。
# export LITEPAN_SECRET_KEY="请替换为足够长的随机字符串"

# ── 后端：CORS 允许的来源 ──────────────────────────────────────────
# 留空使用内置开发白名单，已包含 5211 / 5173 的 127.0.0.1、localhost、[::1]，
# 所以模式 A 通常无需设置。仅当前端换了端口或域名时才需要列出。
# 多个值用逗号、分号或换行分隔。
# export LITEPAN_CORS_ORIGINS="http://127.0.0.1:5173,http://localhost:5173"

# ── 后端：FUSE 挂载根目录 ──────────────────────────────────────────
# 默认 /app/mounts。优先级：管理界面设置 > 本变量 > 默认值；改后需重启。
# FUSE 需要 Linux，Windows 本地开发无需设置。
# export LITEPAN_MOUNT_ROOT="/app/mounts"

# ── 前端：Vite 开发服务器代理目标 ──────────────────────────────────
# 仅 npm run dev 读取（web/vite.config.ts:37），后端进程不认这个变量。
# 改了 LITEPAN_LISTEN 就要同步改这里。
export LITEPAN_API_PROXY="http://127.0.0.1:5211"

# ── 时区 ────────────────────────────────────────────────────────────
# Dockerfile / docker-compose.yml 默认设为 Asia/Shanghai。
# 本地直接跑二进制时，日志时间取系统时区；需要统一时可显式设置。
export TZ="Asia/Shanghai"

# ==============================================================================
# 以下【不是】环境变量，不要写进本文件：
#   oauth_server_url          —— 运行时设置（settings/registry.go），管理界面改
#   builtin_offline_bt_port   —— 运行时设置，默认 42069，管理界面改
#   磁力端口映射              —— docker-compose.yml 的 42069/tcp + 42069/udp
#
# PowerShell 用法（无需 source，逐条设到当前会话即可）：
#   $env:LITEPAN_LISTEN     = ":5211"
#   $env:LITEPAN_DATA_DIR   = "./data-dev"
#   $env:LITEPAN_LOG_LEVEL  = "debug"
#   $env:LITEPAN_API_PROXY  = "http://127.0.0.1:5211"
#   $env:TZ                 = "Asia/Shanghai"
#   go run ./cmd/litepan
# 等价做法：在 PowerShell 中逐行读取本文件的 export 语句执行，或把需要项写进 $PROFILE。
# ==============================================================================
