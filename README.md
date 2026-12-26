# Qwen App Demo · One streaming reply on two screens

**Building a chat client? Send “你好” and watch the text, lists and code arrive piece by piece.**

**English** · [简体中文](README.zh-CN.md) · **[Set up the demo](#set-up-the-demo)** · [Android preview](docs/screenshots/qwen-android-chat.png) · [Demo runbook](docs/demo-runbook.md) · [Architecture](docs/architecture.md)

![protocol](https://img.shields.io/badge/protocol-SSE%20Streaming-007f72?style=flat-square) ![clients](https://img.shields.io/badge/clients-Kotlin%20Android%20%7C%20Web%20%7C%20iOS-3265bc?style=flat-square) ![server](https://img.shields.io/badge/server-Fastify-536579?style=flat-square) [![license](https://img.shields.io/badge/license-MIT-536579?style=flat-square)](LICENSE)

Android and the web client share one server-sent events (SSE) API. Even without a model key, you can use local mock replies to test rendering, cancellation and retry.

![A Fastify server streams a mock reply. The browser renders a list and a TypeScript code block with a copy button.](docs/screenshots/web-stream.gif)

## Set up the demo

Give this prompt to an assistant that can run commands locally. The default setup connects the desktop browser and server to your own Qwen endpoint. For a phone, see [Run on Android](#run-on-android).

```text
Follow “Connect to Qwen” in the README at https://github.com/wind127/qwen-demo. Connect the live Qwen service, verify a streaming conversation and give me the URL. Ask me to fill in missing settings locally.
```

### Connect to Qwen

1. Install and build as described below. Reuse existing settings. Check the server [environment variables](#environment-variables). Ask for a key locally only if a valid one is missing. Never print it or include it in the web build. If the model or gateway doesn't match the account, ask only about that setting.
2. Start both services. Check that [server health](http://127.0.0.1:8787/health) reports `modelMode` as `qwen`. Send a short, nonsensitive question in the [web client](http://127.0.0.1:5173). Verify that content arrives in chunks and the reply finishes normally. Requests may cost money. **A fallback notice (已切换到本地模拟回复), the fixed mock list or an empty response means the live connection is still unverified.** Check the key, model permissions and gateway before retrying.
3. Return the actual URLs, project directory and both restart commands. The browser saves local conversations. The server keeps context in memory, so start a fresh conversation after restarting it. This setup is for a personal computer. Keep the unauthenticated API off the public internet.

## Quick start

Use Git, Node.js 22.12+ and pnpm 10.15.1. The web client alone needs no Android SDK. For an existing checkout, run the install command in the original directory.

```sh
git clone https://github.com/wind127/qwen-demo.git
cd qwen-demo
pnpm install --frozen-lockfile
```

Set `DASHSCOPE_API_KEY` in `apps/server/.env`. For use on one machine, also set `HOST=127.0.0.1` and `WEB_ORIGIN=http://127.0.0.1:5173`. In `apps/web/.env.local` set `VITE_API_BASE_URL=http://127.0.0.1:8787`. Keep any existing configuration and adjust the two addresses together if you use different ports. Build the client and start the server.

```sh
pnpm --filter @qianwen/web build
pnpm start:server
```

Open a second terminal in the same repository root and serve the local build.

```sh
pnpm --filter @qianwen/web exec vite preview --host 127.0.0.1 --port 5173 --strictPort
```

Press Ctrl+C in each terminal to stop. Next time, run `pnpm start:server` and the `preview` command above. Rebuild the web client whenever its API address changes.

<details>
<summary>Development and preview without a key</summary>

On a trusted network, `pnpm dev` starts both development services. By default the web client listens on all network interfaces. With no key configured, `mock` mode lets you check rendering and interactions. Use `pnpm dev:server` and `pnpm dev:web` to start them separately.

</details>

### Run on Android

Install Android Studio or Android SDK 35. The emulator connects to the host machine's server. For a real device on a trusted LAN, set `HOST` and the client's API URL to addresses reachable from the phone. On Windows, leave the server running and open another terminal in the repository root.

```bash
pnpm dev:android
```

This reads the SDK path from `apps/android/local.properties`, starts or reuses an AVD such as Pixel_7, builds the debug APK, installs it in the emulator and opens the app. Android Emulator uses `http://10.0.2.2:8787` by default to reach the host. If you haven't started `pnpm dev:server`, the app still opens but chat shows an offline status.

You can also open `apps/android` in Android Studio, choose an emulator such as Pixel 7 and run `app`.

<p align="center"><img src="docs/screenshots/qwen-android-chat.png" width="234" alt="Native Android chat with multiple turns, a retry action and the message input"></p>

Cancel a reply midstream, then try again. Switch conversations, restart the app and check the message history. Compare the [web screenshot](docs/screenshots/qwen-web-chat.png) with the [Android walkthrough](docs/android-demo-guide.md). Building for iOS requires macOS and Xcode.

## How a message travels through the app

| Module | Stack | What to look for |
| --- | --- | --- |
| Android | Kotlin, Jetpack Compose, ViewModel, StateFlow, OkHttp, DataStore | Primary demo client with conversations, SSE streaming, cancel and retry, service status and local recovery |
| Web | React, Vite, TypeScript, Markdown | Conversations, streaming, code block copying and localStorage |
| Server | Fastify, TypeScript | `health`, conversation and message CRUD, `chat/stream`, live Qwen and mock fallback |
| iOS | SwiftUI, URLSession, UserDefaults | Native app structure, the shared API contract and basic SSE parsing |
| Contract | Shared DTOs, api-client, contract checks | Checks DTOs, endpoints and `conversation/message/delta/done/error` events to keep clients in sync |

## Project layout

```text
apps/
  android/      Native Kotlin and Jetpack Compose demo
  ios/          Native SwiftUI client
  server/       Fastify API server
  web/          Vite and React client
packages/
  shared/       Shared DTOs and type constraints
  api-client/   Web API client and SSE parsing
docs/
  screenshots/  Demo screenshots
  demo-runbook.md
  android-demo-guide.md
```

## Verification commands

The `check:contract`, `check:android`, `check:ios` and `test:android` scripts below invoke Windows PowerShell.

```bash
pnpm check:repo
pnpm check:contract
pnpm check:android
pnpm check:ios
pnpm test:android
pnpm test
pnpm build
```

On Windows, the iOS check inspects the source structure.

```bash
pnpm check:ios
```

On macOS with Xcode, build and test in the simulator.

```bash
xcodebuild -project apps/ios/QianwenApp.xcodeproj -scheme QianwenApp -sdk iphonesimulator build
xcodebuild -project apps/ios/QianwenApp.xcodeproj -scheme QianwenAppTests -sdk iphonesimulator test
```

## Environment variables

If needed, copy `apps/server/.env.example` to `apps/server/.env` and enter `DASHSCOPE_API_KEY` locally. Preserve existing configuration. If you use only `QWEN_API_KEY`, remove the empty `DASHSCOPE_API_KEY` line because it takes precedence. System environment variables and `.env` in the repository root have higher priority.

```text
DASHSCOPE_API_KEY=
QWEN_API_KEY=
QWEN_MODEL=qwen-plus
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
PORT=8787
WEB_ORIGIN=http://localhost:5173
```

If both `DASHSCOPE_API_KEY` and `QWEN_API_KEY` are empty, the server falls back to mock mode. Keep real `.env` files and API keys out of commits.

## Other deployment options

**Server**

```bash
pnpm install --frozen-lockfile
pnpm start:server
```

**Web client**

```bash
pnpm --filter @qianwen/web build
```

The static files are in `apps/web/dist`. Set `VITE_API_BASE_URL` to the deployed server before building the web client. For a physical Android device, set `QWEN_API_BASE_URL` in `apps/android/app/build.gradle.kts` to a reachable LAN or deployed server URL, then rebuild and install the app.

## Before publishing to GitHub

- Confirm `git status --short --branch` is clean and the branch is in sync with `origin/main`.
- Run `pnpm check:repo` to check tracked files for `.env`, `local.properties`, IDE settings, build artifacts, logs, archives, conversation records and potential keys.
- Use `pnpm package:submission` to build a submission package that excludes local files and conversation records by default.
- Run the contract checks, Android checks, tests and build listed under Verification commands before committing.

## Documentation

- [Cross-platform demo runbook](docs/demo-runbook.md)
- [Android demo guide](docs/android-demo-guide.md)
- [Architecture](docs/architecture.md)
- [Verification record](verification.md)
- [Specification](docs/spec/qianwen-app-demo-spec.md)

## Server endpoints

- `GET /health`
- `GET /conversations`
- `POST /conversations`
- `PATCH /conversations/:id`
- `DELETE /conversations/:id`
- `GET /conversations/:id/messages`
- `DELETE /conversations/:id/messages`
- `POST /chat`
- `POST /chat/stream`
