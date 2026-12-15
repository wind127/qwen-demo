# 千问 App Demo · 一条流式回复，两块屏幕

**在做 AI 聊天客户端？先发一句「你好」，看文字、列表和代码一段段出现。** Android 和 Web 共用一套 SSE 接口。现场没有模型密钥，也能用本地模拟回复调试渲染、取消和重试。

**[一键部署](#一键部署)** · [看 Android 界面](docs/screenshots/qwen-android-chat.png) · [演示脚本](docs/demo-runbook.md) · [架构说明](docs/architecture.md)

![Web 实录。Fastify 逐段推送模拟回复，浏览器依次排出列表和带复制按钮的 TypeScript 代码块](docs/screenshots/web-stream.gif)

## 一键部署

把这句话发给能运行终端命令的 AI 助手。

```text
在本机用 mock 启动 https://github.com/wind127/qwen-demo 的 Web 和服务端，验证流式回复后给我网址。
```

## 快速复现

准备 Git、Node.js 22+ 和 pnpm 10.15.1。只看 Web 无需 Android SDK。在可信网络中运行，开发服务默认监听所有网卡。

```sh
git clone https://github.com/wind127/qwen-demo.git
cd qwen-demo
pnpm install --frozen-lockfile
pnpm dev
```

1. 打开 [服务状态](http://localhost:8787/health)，确认 `modelMode` 为 `mock`。演示时请使用未设置 `DASHSCOPE_API_KEY` 和 `QWEN_API_KEY` 的环境。
2. 打开 [Web 对话](http://localhost:5173)，发一句「你好」。看到上图的列表和代码块，就跑通了。按 Ctrl+C 停止两端服务。

要换成真实千问，按[环境变量](#环境变量)配置服务端并重启。只运行后端可用 `pnpm dev:server`，单独启动前端用 `pnpm dev:web`。

### 启动 Android

准备 Android Studio 或 Android SDK 35。Windows 用户请保持服务端运行，另开一个终端进入仓库根目录。

```bash
pnpm dev:android
```

该命令会自动读取 `apps/android/local.properties` 的 SDK 路径，启动或复用 Pixel_7 等 AVD，构建 debug APK，安装到模拟器并打开 App。Android Emulator 默认通过 `http://10.0.2.2:8787` 访问宿主机服务端；如果未先启动 `pnpm dev:server`，App 仍会打开，但聊天会显示离线状态。

也可以用 Android Studio 打开 `apps/android`，选择 Pixel 7 等模拟器运行 `app`。

<p align="center"><img src="docs/screenshots/qwen-android-chat.png" width="234" alt="Android 原生聊天界面，包含多轮消息、重试和输入栏"></p>

试着在回复途中点取消，再重试。切到另一条会话，重启 App 后检查历史消息。可对照 [Web 截图](docs/screenshots/qwen-web-chat.png) 和 [Android 操作指南](docs/android-demo-guide.md)。iOS 构建需要 macOS 与 Xcode。

## 同一条消息经过哪些模块

| 模块 | 技术栈 | 展示重点 |
| --- | --- | --- |
| Android | Kotlin、Jetpack Compose、ViewModel、StateFlow、OkHttp、DataStore | 主展示端：会话管理、SSE 流式回复、取消/重试、服务状态、本地恢复。 |
| Web | React、Vite、TypeScript、Markdown | 浏览器端：会话管理、流式回复、代码块复制、localStorage。 |
| Server | Fastify、TypeScript | `health`、conversation/message CRUD、`chat/stream`、真实千问或 mock fallback。 |
| iOS | SwiftUI、URLSession、UserDefaults | 原生结构、同一 API 合同、SSE 解析基础。 |
| Contract | shared DTO、api-client、contract check | 校验 DTO、端点和 `conversation/message/delta/done/error` 事件，避免多端协议漂移。 |

## 目录结构

```text
apps/
  android/      Kotlin + Jetpack Compose 原生主展示端
  ios/          SwiftUI 原生客户端
  server/       Fastify API 服务端
  web/          Vite React Web 客户端
packages/
  shared/       多端共享 DTO 和类型约束
  api-client/   Web API client 与 SSE 解析
docs/
  screenshots/  演示截图
  demo-runbook.md
  android-demo-guide.md
```

## 验证命令

```bash
pnpm check:repo
pnpm check:contract
pnpm check:android
pnpm check:ios
pnpm test:android
pnpm test
pnpm build
```

Windows 环境下 iOS 做源码结构检查：

```bash
pnpm check:ios
```

macOS + Xcode 环境可执行：

```bash
xcodebuild -project apps/ios/QianwenApp.xcodeproj -scheme QianwenApp -sdk iphonesimulator build
xcodebuild -project apps/ios/QianwenApp.xcodeproj -scheme QianwenAppTests -sdk iphonesimulator test
```

## 环境变量

复制 `apps/server/.env.example` 为 `apps/server/.env` 后，在本机填写 `DASHSCOPE_API_KEY`，保留已有配置。若只用 `QWEN_API_KEY`，请移除配置中空的 `DASHSCOPE_API_KEY` 行，程序会优先读取这一项。系统环境和仓库根目录的 `.env` 优先。

```text
DASHSCOPE_API_KEY=
QWEN_API_KEY=
QWEN_MODEL=qwen-plus
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
PORT=8787
WEB_ORIGIN=http://localhost:5173
```

`DASHSCOPE_API_KEY` 和 `QWEN_API_KEY` 都为空时会进入 mock fallback。请不要提交真实 `.env` 或 API Key。

## 构建与部署

Server：

```bash
pnpm install --frozen-lockfile
pnpm start:server
```

Web：

```bash
pnpm --filter @qianwen/web build
```

Web 静态产物位于 `apps/web/dist`。部署 Web 时，在构建前将 `VITE_API_BASE_URL` 指向已部署的 Server。Android 真机演示时将 `QWEN_API_BASE_URL` 改为电脑局域网 IP 或线上 Server 地址。

## GitHub 发布自检

- `git status --short --branch` 应保持干净，并与 `origin/main` 同步。
- `pnpm check:repo` 检查已跟踪文件中是否混入 `.env`、`local.properties`、IDE 配置、构建产物、日志、压缩包、对话记录或疑似密钥。
- `pnpm package:submission` 可生成默认排除本机文件和对话记录的提交包。
- 提交前按“验证命令”逐项运行合同检查、Android 检查、测试和构建。

## 文档

- [多端演示 Runbook](docs/demo-runbook.md)
- [Android 演示指南](docs/android-demo-guide.md)
- [架构说明](docs/architecture.md)
- [验证记录](verification.md)
- [SPEC](docs/spec/qianwen-app-demo-spec.md)

## 服务端接口

- `GET /health`
- `GET /conversations`
- `POST /conversations`
- `PATCH /conversations/:id`
- `DELETE /conversations/:id`
- `GET /conversations/:id/messages`
- `DELETE /conversations/:id/messages`
- `POST /chat`
- `POST /chat/stream`
