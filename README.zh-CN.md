# 千问聊天示例 · 一套流式接口，三个客户端

[English](README.md) · **简体中文** · **[一键部署](#一键部署)** · [看 Android 界面](docs/screenshots/qwen-android-chat.png) · [演示脚本](docs/demo-runbook.md) · [架构说明](docs/architecture.md)

**流式对话进行到一半，点了取消，聊天界面会怎样？** 不用密钥，先在网页上用模拟回复调试列表、代码块、取消和重试。安卓（Kotlin）和 iOS 客户端也使用这套 SSE 接口。

![Web 实录。Fastify 逐段推送模拟回复，浏览器依次排出列表和带复制按钮的 TypeScript 代码块](docs/screenshots/web-stream.gif)

<a id="一键部署"></a>

## 快速开始

```text
请在本机新目录启动 https://github.com/wind127/qwen-demo 的免密钥 Web 示例，先核对 /health 为 mock 模式再发消息，验证 SSE 流式回复并返回网页地址。
```

<a id="快速复现"></a>

### 安装依赖

准备 Git、Node.js 22.12+ 和 pnpm 10.15.1。用全新目录试玩，确保终端和项目中都没有设置 `DASHSCOPE_API_KEY` 或 `QWEN_API_KEY`。无需 Android SDK，也不调用付费模型。

```sh
git clone https://github.com/wind127/qwen-demo.git
cd qwen-demo
pnpm install --frozen-lockfile --ignore-scripts
```

**创建两个配置文件。** 以下路径都从仓库根目录算起。每段内容只复制到对应文件。如果文件已存在，保留原配置，另用新目录运行免密钥示例。

**服务端** · `apps/server/.env`

```dotenv
HOST=127.0.0.1
WEB_ORIGIN=http://127.0.0.1:5173
```

**网页端** · `apps/web/.env.local`

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8787
```

**第一个终端。** 在仓库根目录构建网页并启动服务端。

```sh
pnpm --filter @qianwen/web build
pnpm start:server
```

另开终端进入同一仓库根目录，启动本地构建版。

```sh
pnpm --filter @qianwen/web exec vite preview --host 127.0.0.1 --port 5173 --strictPort
```

**发消息前**先打开[服务状态](http://127.0.0.1:8787/health)，仅当 `modelMode` 为 `mock` 时继续，否则先停下来核对两个密钥设置。在 [Web 界面](http://127.0.0.1:5173)发送「你好」，观察回复逐段显示。

在 Web、Android 或 iOS 输入区旁选择 **English**，发送 `Hello`，模拟回复中应出现 `I am the Qwen Demo assistant`。选择 **中文** 可切回。各端分别记住选择，影响输入区和后续模拟回复（含回退回复）。历史消息、其他页面和真实模型回复保留原有语言。调用任一聊天接口时可设置 `X-Demo-Language: en`，默认中文。

在两个终端分别按 Ctrl+C 停止。下次只需运行 `pnpm start:server` 和上面的 `preview` 命令。改变 Web 的 API 地址后重新构建。

![protocol](https://img.shields.io/badge/protocol-SSE%20Streaming-007f72?style=flat-square) ![clients](https://img.shields.io/badge/clients-Kotlin%20Android%20%7C%20Web%20%7C%20iOS-3265bc?style=flat-square) ![server](https://img.shields.io/badge/server-Fastify-536579?style=flat-square) [![license](https://img.shields.io/badge/license-MIT-536579?style=flat-square)](LICENSE)

### 正式部署

要接入真实千问，请在 `apps/server/.env` 中设置 `DASHSCOPE_API_KEY`，重启服务端。密钥只保存在服务端，模型请求可能计费。

1. 按上方步骤安装并构建。复用已有配置。检查服务端 [环境变量](#环境变量)，只有缺少有效密钥时才提示用户在本机填写，勿打印密钥或放进 Web 构建。模型或网关与账号不匹配时只提示对应项。
2. 启动两个服务。检查 [服务状态](http://127.0.0.1:8787/health) 中 `modelMode` 为 `qwen`，再在 [Web](http://127.0.0.1:5173) 发一条无敏感内容的短问题，确认有分段内容并正常结束。请求可能计费。**出现「已切换到本地模拟回复」、固定模拟列表或空回答时，仍未接通**，检查密钥、模型权限和网关后重试。
3. 给出实际地址、项目目录和两个重启命令。浏览器保存本地会话，服务端上下文只在内存中，重启服务后建议新建对话。此设置用于个人电脑，请勿将未鉴权的接口直接开放到公网。

<details>
<summary>可选 · 开发和无密钥预览</summary>

在可信网络运行 `pnpm dev` 可同时启动开发版前后端，Web 默认监听所有网卡。没有配置任何密钥时使用 `mock`，可检查渲染和交互。分别启动用 `pnpm dev:server` 和 `pnpm dev:web`。

</details>

### 启动 Android

准备 Android Studio 或 Android SDK 35。模拟器通过宿主机地址访问服务端。真机需在可信局域网中把 `HOST` 和客户端 API 地址调整为手机可达的地址。Windows 用户请保持服务端运行，另开一个终端进入仓库根目录。

```bash
pnpm dev:android
```

该命令会自动读取 `apps/android/local.properties` 的 SDK 路径，启动或复用 Pixel_7 等 AVD，构建 debug APK，安装到模拟器并打开 App。模拟器默认按 [Android 构建配置](apps/android/app/build.gradle.kts) 中的 `QWEN_API_BASE_URL` 访问宿主机的 8787 端口。「服务状态」中可核对实际地址。真机请改用手机能访问的电脑地址并重新构建。如果未先启动 `pnpm dev:server`，App 仍会打开，但聊天会显示离线状态。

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

下列命令中的 `check:contract`、`check:android`、`check:ios` 和 `test:android` 会调用 Windows PowerShell。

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

## 其他部署选项

Server：

```bash
pnpm install --frozen-lockfile
pnpm start:server
```

Web：

```bash
pnpm --filter @qianwen/web build
```

Web 静态产物位于 `apps/web/dist`。部署 Web 时，在构建前将 `VITE_API_BASE_URL` 指向已部署的 Server。Android 真机演示时，在 `apps/android/app/build.gradle.kts` 中将 `QWEN_API_BASE_URL` 改为手机可达的局域网或线上服务器地址，然后重新构建并安装。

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
