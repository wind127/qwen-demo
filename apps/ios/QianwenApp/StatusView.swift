import SwiftUI

struct StatusView: View {
    @EnvironmentObject private var store: QianwenStore

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                if let error = store.error {
                    errorBanner(error)
                }

                VStack(alignment: .leading, spacing: 12) {
                    infoRow("API 地址", value: store.apiBaseURL)
                    Divider().overlay(QianwenPalette.borderSubtle)
                    infoRow("status", value: store.health?.status ?? "unknown", highlight: store.health?.status == "ok")
                    infoRow("modelMode", value: store.health?.modelMode ?? "unknown")
                    infoRow("timestamp", value: store.health?.timestamp ?? "-")
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(16)
                .background(QianwenPalette.surfaceElevated)
                .clipShape(RoundedRectangle(cornerRadius: 14))
                .overlay {
                    RoundedRectangle(cornerRadius: 14)
                        .stroke(QianwenPalette.borderDefault, lineWidth: 1)
                }

                Button {
                    Task { await store.refreshHealth() }
                } label: {
                    Text("重新检查")
                        .font(.subheadline.weight(.semibold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 12)
                }
                .buttonStyle(.borderedProminent)
                .tint(QianwenPalette.accent)
                .clipShape(RoundedRectangle(cornerRadius: 12))
            }
            .padding(16)
        }
        .background(QianwenPalette.sidebar.ignoresSafeArea())
        .navigationTitle("服务状态")
        .navigationBarTitleDisplayMode(.inline)
    }

    private func infoRow(_ label: String, value: String, highlight: Bool = false) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(label)
                .font(.caption)
                .foregroundStyle(QianwenPalette.textTertiary)
            Text(value)
                .font(.footnote.monospaced())
                .foregroundStyle(highlight ? QianwenPalette.online : QianwenPalette.textPrimary)
        }
    }
}
