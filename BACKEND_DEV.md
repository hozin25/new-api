# 后端本地启动指南

本文档记录 new-api 后端在本机（Windows + bash shell）的本地启动方式，包含本次为跑通启动所做的最小改动。

## 前置条件

- Go 1.22+（`go.mod` 声明 `go 1.25.1`）
- 已构建好的前端产物（仓库内已包含 `web/default/dist`，开箱即用；如需重构建见下文「重新构建前端」）
- SQLite（默认，零配置）；如需 MySQL/PostgreSQL，设置 `SQL_DSN` 环境变量
- Redis（可选；不配置 `REDIS_CONN_STRING` 时自动降级为内存缓存）

## 最小配置（.env）

仓库 `.gitignore` 已忽略 `.env`，需自行创建：

```env
PORT=3000
SESSION_SECRET=dev-session-secret-change-in-production
BATCH_UPDATE_ENABLED=true
```

> 正式部署前请把 `SESSION_SECRET` 换成强随机值。

## 启动方式

### 方式一：直接运行（推荐，最快）

```bash
go run .
```

`go run .` 会编译整个 `main` package（含 `main.go` 和 `embed.go`），再启动。

> ⚠️ 不要用 `go run main.go`。本项目把 `//go:embed` 指令放在 `embed.go` 中，
> 单文件运行会报 `undefined: buildFS / indexPage / classicBuildFS / classicIndexPage`。

### 方式二：构建二进制后运行

```bash
go build -o new-api.exe .
./new-api.exe
```

首次构建较慢（依赖较多），之后会缓存。修改源码后需重新构建才能生效。

### 方式三：使用 makefile（需要 bun）

```bash
make start-backend    # 等价于 go run main.go &（注意：单文件运行会失败，见方式一警告）
make all              # 构建前端 + 启动后端
```

## 访问

启动成功后访问 http://localhost:3000/。

首次启动数据库为空（日志会显示 `system is not initialized and no root user exists`），浏览器打开后会进入初始化向导，按引导创建首个 root 账号即可。

## 本次为跑通启动所做的改动

### 1. 默认前端主题：`classic` → `default`

仓库自带的 `web/classic/dist/index.html` 是一个 42 字节的占位空 HTML，只有 `web/default/dist` 是真正构建好的前端产物。
原代码默认主题是 `classic`，导致首次启动访问 `/` 返回空白页。

需同步修改两处默认值（缺一不可，原因见下文）：

- `common/constants.go`
  ```go
  func init() {
      themeValue.Store("default") // 原为 "classic"
  }
  ```
- `setting/system_setting/theme.go`
  ```go
  var themeSettings = ThemeSettings{
      Frontend: "default", // 原为 "classic"
  }
  ```

**为什么两处都要改：** Go 的包初始化顺序是「被依赖的包先初始化」。`setting/system_setting` 依赖 `common`，所以：

1. `common.init()` 先执行 → 把 theme 设为 `default`
2. `setting/system_setting.init()` 后执行 → 调用 `common.SetTheme(themeSettings.Frontend)`，用本模块的默认值覆盖前一步

只改 `common` 不改 `system_setting`，最终 theme 仍会被回写为 `classic`，继续白屏。

数据库 `options` 表里若有 `theme.frontend` 键，会优先使用数据库值；新库无此键时才走代码默认值。

### 2. `//go:embed` 指令独立到 `embed.go`

把原来在 `main.go` 顶部的四条 `//go:embed` 指令拆到独立的 `embed.go`：

```go
package main

import "embed"

//go:embed web/default/dist
var buildFS embed.FS

//go:embed web/default/dist/index.html
var indexPage []byte

//go:embed web/classic/dist
var classicBuildFS embed.FS

//go:embed web/classic/dist/index.html
var classicIndexPage []byte
```

理由：把 embed 声明与 `main()` 主流程分离，便于阅读和维护。功能等价，不影响行为。

## 排错速查

| 现象 | 可能原因 | 解决 |
|------|---------|------|
| 访问 `/` 白屏，HTML 只有几十字节 | 默认主题仍为 `classic`，而 classic dist 是占位 | 把 `theme.go` 和 `constants.go` 的默认值都改为 `default` |
| `go run main.go` 报 `undefined: buildFS` | 没把 `embed.go` 一起编译 | 改用 `go run .` |
| 改完代码行为没变 | 运行的是旧的 `*.exe` | `go build -o new-api.exe .` 后重启 |
| 端口冲突 | 3000 被占用 | 修改 `.env` 的 `PORT` |

## 重新构建前端（可选）

若需要修改前端代码并重新打包进二进制：

```bash
cd web
bun install --frozen-lockfile

# default 主题
cd default
DISABLE_ESLINT_PLUGIN='true' VITE_REACT_APP_VERSION=$(cat ../../VERSION) bun run build

# classic 主题（如需）
cd ../classic
VITE_REACT_APP_VERSION=$(cat ../../VERSION) bun run build
```

构建产物会写入 `web/default/dist/` 与 `web/classic/dist/`，下次 `go build` 会自动嵌入。
