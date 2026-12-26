import SwiftUI
import UIKit

/// Shared Qwen Studio adaptive Light/Dark palette aligned with apps/web and apps/android.
enum QianwenPalette {
    private static func dynamic(light: UInt32, dark: UInt32, lightAlpha: CGFloat = 1, darkAlpha: CGFloat = 1) -> Color {
        Color(uiColor: UIColor { traits in
            let hex = traits.userInterfaceStyle == .dark ? dark : light
            let alpha = traits.userInterfaceStyle == .dark ? darkAlpha : lightAlpha
            let r = CGFloat((hex >> 16) & 0xFF) / 255.0
            let g = CGFloat((hex >> 8) & 0xFF) / 255.0
            let b = CGFloat(hex & 0xFF) / 255.0
            return UIColor(red: r, green: g, blue: b, alpha: alpha)
        })
    }

    static let canvas = dynamic(light: 0xFFFFFF, dark: 0x11151D)
    static let sidebar = dynamic(light: 0xF6F7FA, dark: 0x0C0F15)
    static let surfaceElevated = dynamic(light: 0xFFFFFF, dark: 0x161B26)
    static let surfaceSubtle = dynamic(light: 0xEFF1F6, dark: 0x1B2230)
    static let borderSubtle = dynamic(light: 0xE9ECF2, dark: 0x1E2636)
    static let borderDefault = dynamic(light: 0xDCE1EA, dark: 0x283347)

    static let textPrimary = dynamic(light: 0x111622, dark: 0xF0F3F9)
    static let textSecondary = dynamic(light: 0x495366, dark: 0xA8B2C5)
    static let textTertiary = dynamic(light: 0x667185, dark: 0x7E8A9F)

    static let accent = dynamic(light: 0x3355E0, dark: 0x6C8CFF)
    static let accentSoft = dynamic(light: 0xEEF2FF, dark: 0x6C8CFF, lightAlpha: 1.0, darkAlpha: 0.14)
    static let accentBorder = dynamic(light: 0xC5D4FF, dark: 0x6C8CFF, lightAlpha: 1.0, darkAlpha: 0.28)
    static let userBubble = dynamic(light: 0xF1F4FC, dark: 0x1B253A)
    static let userBubbleBorder = dynamic(light: 0x3355E0, dark: 0x6C8CFF, lightAlpha: 0.14, darkAlpha: 0.24)

    static let online = dynamic(light: 0x15803D, dark: 0x34D399)
    static let danger = dynamic(light: 0xBE331C, dark: 0xF87171)
    static let dangerBg = dynamic(light: 0xFEF3F1, dark: 0x2A1617)
    static let dangerBorder = dynamic(light: 0xF8CFC7, dark: 0x532527)
}

struct ConversationListView: View {
    @EnvironmentObject private var store: QianwenStore
    @State private var showStatus = false
    @State private var editingConversationId: String?
    @State private var editingTitle = ""

    private var visibleConversations: [Conversation] {
        let query = store.searchQuery.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !query.isEmpty else {
            return store.conversations
        }

        return store.conversations.filter { conversation in
            conversation.title.localizedCaseInsensitiveContains(query)
        }
    }

    var body: some View {
        NavigationStack {
            VStack(spacing: 14) {
                header
                if let error = store.error {
                    errorBanner(error)
                }
                searchBar
                List {
                    if store.conversations.isEmpty {
                        Text("暂无会话，创建一个开始体验。")
                            .font(.subheadline)
                            .foregroundStyle(QianwenPalette.textTertiary)
                            .listRowBackground(Color.clear)
                            .listRowSeparator(.hidden)
                    } else if visibleConversations.isEmpty {
                        Text("没有匹配的会话。")
                            .font(.subheadline)
                            .foregroundStyle(QianwenPalette.textTertiary)
                            .listRowBackground(Color.clear)
                            .listRowSeparator(.hidden)
                    }
                    ForEach(visibleConversations) { conversation in
                        conversationRow(conversation)
                            .listRowInsets(EdgeInsets(top: 4, leading: 0, bottom: 4, trailing: 0))
                            .listRowBackground(Color.clear)
                            .listRowSeparator(.hidden)
                    }
                }
                .listStyle(.plain)
                .scrollContentBackground(.hidden)
            }
            .padding(.horizontal, 16)
            .padding(.top, 8)
            .background(QianwenPalette.sidebar.ignoresSafeArea())
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItemGroup(placement: .topBarTrailing) {
                    Button {
                        showStatus = true
                    } label: {
                        Image(systemName: "waveform.path.ecg")
                            .foregroundStyle(QianwenPalette.textSecondary)
                    }
                    .accessibilityLabel("状态")

                    Button {
                        Task { await store.createConversation() }
                    } label: {
                        Label("新建", systemImage: "plus")
                            .font(.subheadline.weight(.semibold))
                    }
                    .tint(QianwenPalette.accent)
                }
            }
            .navigationDestination(isPresented: $showStatus) {
                StatusView().environmentObject(store)
            }
        }
        .tint(QianwenPalette.accent)
    }

    private var header: some View {
        HStack(spacing: 10) {
            Image(systemName: "sparkles")
                .font(.system(size: 16, weight: .semibold))
                .foregroundStyle(QianwenPalette.accent)
                .frame(width: 34, height: 34)
                .background(QianwenPalette.accentSoft)
                .clipShape(RoundedRectangle(cornerRadius: 10))
                .overlay {
                    RoundedRectangle(cornerRadius: 10)
                        .stroke(QianwenPalette.accentBorder, lineWidth: 1)
                }

            VStack(alignment: .leading, spacing: 2) {
                Text("千问")
                    .font(.title2.bold())
                    .foregroundStyle(QianwenPalette.textPrimary)
                Text("iOS 原生 SwiftUI")
                    .font(.caption)
                    .foregroundStyle(QianwenPalette.textTertiary)
            }
            Spacer()
        }
    }

    private var searchBar: some View {
        HStack(spacing: 8) {
            Image(systemName: "magnifyingglass")
                .font(.subheadline)
                .foregroundStyle(QianwenPalette.textTertiary)
            TextField("搜索会话", text: $store.searchQuery)
                .font(.subheadline)
                .foregroundStyle(QianwenPalette.textPrimary)
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 10)
        .background(QianwenPalette.surfaceElevated)
        .clipShape(RoundedRectangle(cornerRadius: 12))
        .overlay {
            RoundedRectangle(cornerRadius: 12)
                .stroke(QianwenPalette.borderDefault, lineWidth: 1)
        }
    }

    @ViewBuilder
    private func conversationRow(_ conversation: Conversation) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            if editingConversationId == conversation.id {
                TextField("会话名称", text: $editingTitle)
                    .textFieldStyle(.roundedBorder)
                HStack(spacing: 12) {
                    Button("保存") {
                        Task {
                            await store.renameConversation(conversation, title: editingTitle)
                            editingConversationId = nil
                            editingTitle = ""
                        }
                    }
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(QianwenPalette.accent)
                    .disabled(editingTitle.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)

                    Button("取消") {
                        editingConversationId = nil
                        editingTitle = ""
                    }
                    .font(.caption)
                    .foregroundStyle(QianwenPalette.textSecondary)
                }
                .buttonStyle(.borderless)
            } else {
                NavigationLink {
                    ChatView(conversation: conversation)
                        .environmentObject(store)
                } label: {
                    VStack(alignment: .leading, spacing: 4) {
                        HStack(spacing: 6) {
                            if conversation.pinned {
                                Image(systemName: "pin.fill")
                                    .font(.caption2)
                                    .foregroundStyle(QianwenPalette.accent)
                            }
                            Text(conversation.title)
                                .font(.subheadline.weight(conversation.pinned ? .semibold : .medium))
                                .foregroundStyle(QianwenPalette.textPrimary)
                                .lineLimit(1)
                        }
                        Text(conversation.updatedAt)
                            .font(.caption2.monospacedDigit())
                            .foregroundStyle(QianwenPalette.textTertiary)
                    }
                }
                HStack(spacing: 14) {
                    Button(conversation.pinned ? "取消置顶" : "置顶") {
                        Task { await store.togglePinned(conversation) }
                    }
                    .foregroundStyle(QianwenPalette.textSecondary)
                    Button("重命名") {
                        editingConversationId = conversation.id
                        editingTitle = conversation.title
                    }
                    .foregroundStyle(QianwenPalette.textSecondary)
                    Button("删除", role: .destructive) {
                        Task { await store.deleteConversation(conversation) }
                    }
                }
                .font(.caption)
                .buttonStyle(.borderless)
            }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 11)
        .background(QianwenPalette.surfaceElevated)
        .clipShape(RoundedRectangle(cornerRadius: 12))
        .overlay {
            RoundedRectangle(cornerRadius: 12)
                .stroke(conversation.pinned ? QianwenPalette.accentBorder : QianwenPalette.borderSubtle, lineWidth: 1)
        }
    }
}

func errorBanner(_ text: String) -> some View {
    Text(text)
        .font(.footnote)
        .foregroundStyle(QianwenPalette.danger)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(12)
        .background(QianwenPalette.dangerBg)
        .clipShape(RoundedRectangle(cornerRadius: 12))
        .overlay {
            RoundedRectangle(cornerRadius: 12)
                .stroke(QianwenPalette.dangerBorder, lineWidth: 1)
        }
}
