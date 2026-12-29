# Qwen chat demo · One stream, three clients

**English** · [简体中文](README.zh-CN.md) · **[Set up the demo](#set-up-the-demo)** · [Android preview](docs/screenshots/qwen-android-chat.png) · [Demo runbook](docs/demo-runbook.md) · [Architecture](docs/architecture.md)

**What happens when you cancel a streaming chat reply halfway through?** Test lists, code blocks, cancellation and retries in the web UI with mock replies and no API key. The Kotlin Android app and iOS client use the same server-sent events (SSE) API.

![A Fastify server streams a mock reply. The browser renders a list and a TypeScript code block with a copy button.](docs/screenshots/web-stream.gif)

<a id="set-up-the-demo"></a>

## Quick start

```text
Run https://github.com/wind127/qwen-demo in a fresh local folder without API keys, confirm that /health reports mock mode before sending a message, verify a streamed SSE reply and return the web URL.
```

### Install the dependencies

Start with a fresh checkout, Git, Node.js 22.12+ and pnpm 10.15.1. Leave both `DASHSCOPE_API_KEY` and `QWEN_API_KEY` unset in the shell and project for the mock demo. No Android SDK or paid call is needed.

```sh
git clone https://github.com/wind127/qwen-demo.git
cd qwen-demo
pnpm install --frozen-lockfile --ignore-scripts
```

**Create two files.** Paste each block into the named file, relative to the repository root. If either file already exists, keep its settings and use a fresh checkout for the key-free demo.

**Server** · `apps/server/.env`

```dotenv
HOST=127.0.0.1
WEB_ORIGIN=http://127.0.0.1:5173
```

**Web client** · `apps/web/.env.local`

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8787
```

**First terminal.** From the repository root, build the web client and start the server.

```sh
pnpm --filter @qianwen/web build
pnpm start:server
```

Open a second terminal in the same repository root and serve the local build.

```sh
pnpm --filter @qianwen/web exec vite preview --host 127.0.0.1 --port 5173 --strictPort
```

**Before sending a message**, check [server health](http://127.0.0.1:8787/health). Only continue if `modelMode` is `mock`. Otherwise stop and check both API key settings. Send `你好` in the [web client](http://127.0.0.1:5173) and watch the reply arrive in chunks.

On Web, Android and iOS, choose **English** beside the composer. Send `Hello` and look for `I am the Qwen Demo assistant` in the streamed reply. Choose **中文** to switch back. The setting is local to each client and changes the composer and subsequent mock replies, including fallback replies. Existing messages, other screens and live model responses keep their own language. API clients can set `X-Demo-Language: en` on either chat endpoint. The default is Chinese.

Press Ctrl+C in each terminal to stop. Next time, run `pnpm start:server` and the `preview` command above. Rebuild the web client whenever its API address changes.

![protocol](https://img.shields.io/badge/protocol-SSE%20Streaming-007f72?style=flat-square) ![clients](https://img.shields.io/badge/clients-Kotlin%20Android%20%7C%20Web%20%7C%20iOS-3265bc?style=flat-square) ![server](https://img.shields.io/badge/server-Fastify-536579?style=flat-square) [![license](https://img.shields.io/badge/license-MIT-536579?style=flat-square)](LICENSE)

### Connect to Qwen

For real replies, set `DASHSCOPE_API_KEY` in `apps/server/.env` and restart the server. Keep the key on the server. Charges may apply.

1. Install and build as described above. Reuse existing settings. Check the server [environment variables](#environment-variables). Ask for a key locally only if a valid one is missing. Never print it or include it in the web build. If the model or gateway doesn't match the account, ask only about that setting.
2. Start both services. Check that [server health](http://127.0.0.1:8787/health) reports `modelMode` as `qwen`. Send a short, nonsensitive question in the [web client](http://127.0.0.1:5173). Verify that content arrives in chunks and the reply finishes normally. Requests may cost money. **A fallback notice (已切换到本地模拟回复), the fixed mock list or an empty response means the live connection is still unverified.** Check the key, model permissions and gateway before retrying.
3. Return the actual URLs, project directory and both restart commands. The browser saves local conversations. The server keeps context in memory, so start a fresh conversation after restarting it. This setup is for a personal computer. Keep the unauthenticated API off the public internet.

<details>
<summary>Development and preview without a key</summary>

On a trusted network, `pnpm dev` starts both development services. By default the web client listens on all network interfaces. With no key configured, `mock` mode lets you check rendering and interactions. Use `pnpm dev:server` and `pnpm dev:web` to start them separately.

</details>

### Run on Android

Install Android Studio or Android SDK 35. The emulator connects to the host machine's server. For a real device on a trusted LAN, set `HOST` and the client's API URL to addresses reachable from the phone. On Windows, leave the server running and open another terminal in the repository root.

```bash
pnpm dev:android
```

This reads the SDK path from `apps/android/local.properties`, starts or reuses an AVD such as Pixel_7, builds the debug APK, installs it in the emulator and opens the app. The emulator connects to port 8787 on the host through the default `QWEN_API_BASE_URL` in [the Android build configuration](apps/android/app/build.gradle.kts). Check the active address in **Service status**. For a physical device, set a reachable host URL in that configuration and rebuild. If you haven't started `pnpm dev:server`, the app still opens but chat shows an offline status.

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
