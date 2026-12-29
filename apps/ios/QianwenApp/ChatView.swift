import SwiftUI

struct ChatView: View {
    let conversation: Conversation
    @EnvironmentObject private var store: QianwenStore
    @AppStorage("qwenComposerEnglish") private var english = false
    @State private var draft = ""

    private var messages: [ChatMessage] {
        store.messagesByConversation[conversation.id] ?? []
    }

    private var canSend: Bool {
        !draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && !store.sending
    }

    var body: some View {
        VStack(spacing: 0) {
            if let error = store.error {
                errorBanner(error)
                    .padding(.horizontal, 16)
                    .padding(.top, 10)
            }

            ScrollView {
                LazyVStack(spacing: 18) {
                    if messages.isEmpty {
                        welcomeView
                    }
                    ForEach(messages) { message in
                        messageBubble(message)
                    }
                }
                .padding(.horizontal, 18)
                .padding(.vertical, 16)
            }

            Divider()
                .overlay(QianwenPalette.borderSubtle)

            composerBar
        }
        .background(QianwenPalette.canvas.ignoresSafeArea())
        .navigationTitle(conversation.title)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button("清空") {
                    Task { await store.clearMessages() }
                }
                .font(.subheadline)
                .foregroundStyle(QianwenPalette.textSecondary)
                .disabled(messages.isEmpty || store.sending)
            }
        }
        .task {
            await store.selectConversation(conversation)
        }
    }

    private var welcomeView: some View {
        VStack(spacing: 12) {
            Image(systemName: "sparkles")
                .font(.system(size: 24, weight: .semibold))
                .foregroundStyle(QianwenPalette.accent)
                .frame(width: 52, height: 52)
                .background(QianwenPalette.accentSoft)
                .clipShape(RoundedRectangle(cornerRadius: 16))
                .overlay {
                    RoundedRectangle(cornerRadius: 16)
                        .stroke(QianwenPalette.accentBorder, lineWidth: 1)
                }

            Text("你好，我是千问")
                .font(.title3.bold())
                .foregroundStyle(QianwenPalette.textPrimary)

            Text("可以向我提问、解释代码，或整理结构化方案。")
                .font(.subheadline)
                .foregroundStyle(QianwenPalette.textSecondary)
                .multilineTextAlignment(.center)

            VStack(spacing: 8) {
                starterCard("梳理技术方案", subtitle: "设计多端共用的 SSE 流式协议与断线恢复策略")
                starterCard("解析代码逻辑", subtitle: "实现支持取消控制的流式解析器并说明边界处理")
            }
            .padding(.top, 8)
        }
        .frame(maxWidth: .infinity)
        .padding(.top, 36)
    }

    private func starterCard(_ title: String, subtitle: String) -> some View {
        Button {
            draft = "\(title)：\(subtitle)"
        } label: {
            VStack(alignment: .leading, spacing: 4) {
                Text(title)
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(QianwenPalette.textPrimary)
                Text(subtitle)
                    .font(.caption)
                    .foregroundStyle(QianwenPalette.textSecondary)
                    .multilineTextAlignment(.leading)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 14)
            .padding(.vertical, 12)
            .background(QianwenPalette.sidebar)
            .clipShape(RoundedRectangle(cornerRadius: 14))
            .overlay {
                RoundedRectangle(cornerRadius: 14)
                    .stroke(QianwenPalette.borderDefault, lineWidth: 1)
            }
        }
        .buttonStyle(.plain)
    }

    private var composerBar: some View {
        VStack(spacing: 6) {
            HStack(alignment: .bottom, spacing: 10) {
                ZStack(alignment: .topLeading) {
                    if draft.isEmpty {
                        Text(english ? "Message Qwen..." : "给千问发送消息...")
                            .font(.subheadline)
                            .foregroundStyle(QianwenPalette.textTertiary)
                            .padding(.horizontal, 6)
                            .padding(.vertical, 9)
                    }
                    TextEditor(text: $draft)
                        .accessibilityLabel(english ? "Message Qwen" : "给千问发送消息")
                        .font(.subheadline)
                        .foregroundStyle(QianwenPalette.textPrimary)
                        .scrollContentBackground(.hidden)
                        .frame(minHeight: 38, maxHeight: 112)
                }

                Button {
                    let text = draft
                    draft = ""
                    Task { await store.sendMessage(text) }
                } label: {
                    Image(systemName: store.sending ? "ellipsis" : "arrow.up")
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(canSend ? Color.white : QianwenPalette.textTertiary)
                        .frame(width: 34, height: 34)
                        .background(canSend ? QianwenPalette.accent : QianwenPalette.surfaceSubtle)
                        .clipShape(Circle())
                }
                .disabled(!canSend)
                .accessibilityLabel(english ? (store.sending ? "Sending" : "Send") : (store.sending ? "发送中" : "发送"))
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 8)
            .background(QianwenPalette.surfaceElevated)
            .clipShape(RoundedRectangle(cornerRadius: 20))
            .overlay {
                RoundedRectangle(cornerRadius: 20)
                    .stroke(canSend ? QianwenPalette.accentBorder : QianwenPalette.borderDefault, lineWidth: 1)
            }
            .shadow(color: Color.black.opacity(0.05), radius: 8, y: 2)

            HStack {
                Button(english ? "中文" : "English") { english.toggle() }
                    .font(.caption)
                Text(english ? "AI can make mistakes. Check important details." : "内容由 AI 生成，请注意核对关键信息")
                    .font(.caption2)
                    .foregroundStyle(QianwenPalette.textTertiary)
            }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 10)
        .background(QianwenPalette.canvas)
    }

    @ViewBuilder
    private func messageBubble(_ message: ChatMessage) -> some View {
        let isUser = message.role == "user"
        HStack {
            if isUser { Spacer(minLength: 48) }

            VStack(alignment: isUser ? .trailing : .leading, spacing: 6) {
                if !isUser {
                    HStack(spacing: 6) {
                        Image(systemName: "sparkles")
                            .font(.system(size: 11, weight: .semibold))
                            .foregroundStyle(QianwenPalette.accent)
                            .frame(width: 22, height: 22)
                            .background(QianwenPalette.accentSoft)
                            .clipShape(RoundedRectangle(cornerRadius: 7))
                            .overlay {
                                RoundedRectangle(cornerRadius: 7)
                                    .stroke(QianwenPalette.accentBorder, lineWidth: 1)
                            }
                        Text("千问")
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(QianwenPalette.textSecondary)
                    }
                }

                if isUser {
                    Text(message.content.isEmpty ? "正在生成..." : message.content)
                        .font(.subheadline)
                        .foregroundStyle(QianwenPalette.textPrimary)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 10)
                        .background(QianwenPalette.userBubble)
                        .clipShape(RoundedRectangle(cornerRadius: 16))
                        .overlay {
                            RoundedRectangle(cornerRadius: 16)
                                .stroke(QianwenPalette.userBubbleBorder, lineWidth: 1)
                        }
                } else {
                    Text(message.content.isEmpty ? "正在生成..." : message.content)
                        .font(.subheadline)
                        .lineSpacing(4)
                        .foregroundStyle(QianwenPalette.textPrimary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }

                if message.status == "streaming" || message.status == "error" {
                    Text(message.status)
                        .font(.caption2)
                        .foregroundStyle(message.status == "error" ? QianwenPalette.danger : QianwenPalette.textTertiary)
                }
            }

            if !isUser { Spacer(minLength: 16) }
        }
    }
}
