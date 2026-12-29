package com.qianwen.demo.ui

import android.app.Application
import android.content.Intent
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.CloudQueue
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.FolderOpen
import androidx.compose.material.icons.filled.GraphicEq
import androidx.compose.material.icons.filled.Image
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.PushPin
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.ThumbDown
import androidx.compose.material.icons.filled.ThumbUp
import androidx.compose.material.icons.filled.VolumeOff
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material.icons.filled.Work
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.qianwen.demo.data.ChatMessage
import com.qianwen.demo.data.Conversation
import com.qianwen.demo.data.NativeScreen

/**
 * Shared Qwen Studio Design Tokens (aligned with apps/web & apps/ios).
 * Cool mineral neutrals + calibrated Qwen cobalt-indigo accent, with full Light/Dark parity.
 */
@Immutable
private data class QianwenPalette(
    val canvas: Color,
    val sidebar: Color,
    val surfaceElevated: Color,
    val surfaceSubtle: Color,
    val borderSubtle: Color,
    val borderDefault: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val textTertiary: Color,
    val accent: Color,
    val accentSoft: Color,
    val accentBorder: Color,
    val accentInk: Color,
    val userBubble: Color,
    val userBubbleBorder: Color,
    val online: Color,
    val booting: Color,
    val danger: Color,
    val dangerBg: Color,
    val dangerBorder: Color,
    val noticeText: Color,
    val noticeBg: Color,
    val noticeBorder: Color
)

private val LightQianwenPalette = QianwenPalette(
    canvas = Color(0xFFFFFFFF),
    sidebar = Color(0xFFF6F7FA),
    surfaceElevated = Color(0xFFFFFFFF),
    surfaceSubtle = Color(0xFFEFF1F6),
    borderSubtle = Color(0xFFE9ECF2),
    borderDefault = Color(0xFFDCE1EA),
    textPrimary = Color(0xFF111622),
    textSecondary = Color(0xFF495366),
    textTertiary = Color(0xFF667185),
    accent = Color(0xFF3355E0),
    accentSoft = Color(0xFFEEF2FF),
    accentBorder = Color(0xFFC5D4FF),
    accentInk = Color(0xFFFFFFFF),
    userBubble = Color(0xFFF1F4FC),
    userBubbleBorder = Color(0x243355E0),
    online = Color(0xFF15803D),
    booting = Color(0xFFB45309),
    danger = Color(0xFFBE331C),
    dangerBg = Color(0xFFFEF3F1),
    dangerBorder = Color(0xFFF8CFC7),
    noticeText = Color(0xFF26449E),
    noticeBg = Color(0xFFF1F5FF),
    noticeBorder = Color(0xFFD5E1FF)
)

private val DarkQianwenPalette = QianwenPalette(
    canvas = Color(0xFF11151D),
    sidebar = Color(0xFF0C0F15),
    surfaceElevated = Color(0xFF161B26),
    surfaceSubtle = Color(0xFF1B2230),
    borderSubtle = Color(0xFF1E2636),
    borderDefault = Color(0xFF283347),
    textPrimary = Color(0xFFF0F3F9),
    textSecondary = Color(0xFFA8B2C5),
    textTertiary = Color(0xFF7E8A9F),
    accent = Color(0xFF6C8CFF),
    accentSoft = Color(0x1F6C8CFF),
    accentBorder = Color(0x476C8CFF),
    accentInk = Color(0xFF0B1020),
    userBubble = Color(0xFF1B253A),
    userBubbleBorder = Color(0x3D6C8CFF),
    online = Color(0xFF34D399),
    booting = Color(0xFFFBBF24),
    danger = Color(0xFFF87171),
    dangerBg = Color(0xFF2A1617),
    dangerBorder = Color(0xFF532527),
    noticeText = Color(0xFFBACBFF),
    noticeBg = Color(0xFF172036),
    noticeBorder = Color(0xFF2B3B61)
)

private val LocalQianwenPalette = staticCompositionLocalOf { LightQianwenPalette }

@Composable
private fun rememberQianwenViewModel(): QianwenViewModel {
    val application = LocalContext.current.applicationContext as Application
    return viewModel(factory = QianwenViewModel.factory(application))
}

@Composable
fun QianwenApp(viewModel: QianwenViewModel? = null) {
    val actualViewModel = viewModel ?: rememberQianwenViewModel()
    val state by actualViewModel.state.collectAsState()
    val darkTheme = isSystemInDarkTheme()
    val palette = if (darkTheme) DarkQianwenPalette else LightQianwenPalette

    val colorScheme = if (darkTheme) {
        darkColorScheme(
            primary = palette.accent,
            onPrimary = palette.accentInk,
            surface = palette.surfaceElevated,
            onSurface = palette.textPrimary,
            background = palette.canvas,
            onBackground = palette.textPrimary,
            outline = palette.borderDefault
        )
    } else {
        lightColorScheme(
            primary = palette.accent,
            onPrimary = palette.accentInk,
            surface = palette.surfaceElevated,
            onSurface = palette.textPrimary,
            background = palette.canvas,
            onBackground = palette.textPrimary,
            outline = palette.borderDefault
        )
    }

    CompositionLocalProvider(LocalQianwenPalette provides palette) {
        MaterialTheme(colorScheme = colorScheme) {
            Surface(color = palette.canvas, modifier = Modifier.fillMaxSize()) {
                when (val screen = state.screen) {
                    NativeScreen.Conversations -> ConversationListScreen(state, actualViewModel)
                    is NativeScreen.Chat -> ChatScreen(screen.title, state, actualViewModel)
                    NativeScreen.Status -> StatusScreen(state, actualViewModel)
                    NativeScreen.Settings -> SettingsScreen(state, actualViewModel)
                }
            }
        }
    }
}

@Composable
private fun ConversationListScreen(state: QianwenUiState, viewModel: QianwenViewModel) {
    val palette = LocalQianwenPalette.current
    var editingConversationId by remember { mutableStateOf<String?>(null) }
    var editingTitle by remember { mutableStateOf("") }
    val query = state.searchQuery.trim()
    val visibleConversations =
        if (query.isEmpty()) {
            state.conversations
        } else {
            state.conversations.filter { it.title.contains(query, ignoreCase = true) }
        }

    Column(
        Modifier
            .fillMaxSize()
            .background(palette.sidebar)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = 18.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
            Surface(
                color = palette.accentSoft,
                shape = RoundedCornerShape(10.dp),
                border = BorderStroke(1.dp, palette.accentBorder)
            ) {
                Icon(
                    Icons.Filled.AutoAwesome,
                    contentDescription = null,
                    tint = palette.accent,
                    modifier = Modifier.padding(6.dp).size(18.dp)
                )
            }
            Spacer(Modifier.width(10.dp))
            Text(
                "千问",
                color = palette.textPrimary,
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = (-0.4).sp
            )
            Spacer(Modifier.weight(1f))
            IconButton(onClick = { viewModel.navigate(NativeScreen.Settings) }) {
                Icon(Icons.Filled.Settings, contentDescription = "设置", tint = palette.textSecondary)
            }
        }

        Surface(
            onClick = { viewModel.createConversation() },
            enabled = state.listStatus != ConversationListStatus.LOADING,
            color = palette.surfaceElevated,
            shape = RoundedCornerShape(12.dp),
            border = BorderStroke(1.dp, palette.borderDefault),
            shadowElevation = 1.dp,
            modifier = Modifier.fillMaxWidth().height(48.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center,
                modifier = Modifier.fillMaxSize()
            ) {
                Icon(Icons.Filled.Add, contentDescription = null, tint = palette.accent, modifier = Modifier.size(19.dp))
                Spacer(Modifier.width(8.dp))
                Text("新建对话", color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
            }
        }

        SearchField(value = state.searchQuery, onValueChange = { viewModel.updateSearchQuery(it) })

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            HomeNavItem(
                Icons.Filled.FolderOpen,
                "我的空间",
                Modifier.weight(1f),
                onClick = { viewModel.showNotice("我的空间会展示当前本地缓存和最近会话。") }
            )
            HomeNavItem(
                Icons.Filled.AutoAwesome,
                "智能体",
                Modifier.weight(1f),
                onClick = { viewModel.showNotice("智能体入口已响应，可在聊天页使用任务模板。") }
            )
        }

        if (state.listStatus == ConversationListStatus.LOADING) {
            LinearProgressIndicator(
                modifier = Modifier.fillMaxWidth().height(3.dp),
                color = palette.accent,
                trackColor = palette.borderSubtle
            )
        }
        CacheText(state)
        ErrorText(state.error)
        NoticeText(state.notice)

        Text(
            "最近对话",
            color = palette.textTertiary,
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium,
            modifier = Modifier.padding(top = 2.dp, start = 4.dp)
        )
        LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.weight(1f)) {
            if (state.conversations.isEmpty()) {
                item {
                    EmptyText(
                        if (state.listStatus == ConversationListStatus.OFFLINE) {
                            "服务端离线，当前没有可恢复的本地会话。"
                        } else {
                            "暂无会话，创建一个开始体验。"
                        }
                    )
                }
            } else if (visibleConversations.isEmpty()) {
                item { EmptyText("没有匹配的会话。") }
            }
            items(visibleConversations) { conversation ->
                ConversationRow(
                    conversation = conversation,
                    isEditing = editingConversationId == conversation.id,
                    editingTitle = editingTitle,
                    onEditingTitleChange = { editingTitle = it },
                    onStartRename = {
                        editingConversationId = conversation.id
                        editingTitle = conversation.title
                    },
                    onCancelRename = {
                        editingConversationId = null
                        editingTitle = ""
                    },
                    onSubmitRename = {
                        viewModel.renameConversation(conversation.id, editingTitle)
                        editingConversationId = null
                        editingTitle = ""
                    },
                    onTogglePinned = { viewModel.togglePinned(conversation) },
                    onDelete = { viewModel.deleteConversation(conversation.id) },
                    onClick = { viewModel.navigate(NativeScreen.Chat(conversation.id, conversation.title)) }
                )
            }
        }

        HorizontalDivider(color = palette.borderSubtle)
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier
                .fillMaxWidth()
                .clickable { viewModel.navigate(NativeScreen.Status) }
                .padding(vertical = 4.dp, horizontal = 2.dp)
        ) {
            Box(
                Modifier
                    .size(8.dp)
                    .background(serviceStatusColor(state.serviceStatus, palette), CircleShape)
            )
            Icon(Icons.Filled.CloudQueue, contentDescription = null, tint = palette.textTertiary, modifier = Modifier.size(16.dp))
            Text(
                "服务端 ${state.health?.modelMode ?: serviceStatusText(state.serviceStatus)}",
                color = palette.textSecondary,
                fontSize = 13.sp
            )
        }
    }
}

@Composable
private fun ChatScreen(title: String, state: QianwenUiState, viewModel: QianwenViewModel) {
    val palette = LocalQianwenPalette.current
    val conversationId = state.selectedConversationId
    val messages = conversationId?.let { state.messagesByConversation[it] }.orEmpty()

    Column(
        Modifier
            .fillMaxSize()
            .background(palette.canvas)
            .statusBarsPadding()
    ) {
        ChatTopBar(
            title = "千问",
            subtitle = title,
            onBack = { viewModel.navigate(NativeScreen.Conversations) },
            onStatus = { viewModel.navigate(NativeScreen.Status) }
        )
        HorizontalDivider(color = palette.borderSubtle)

        SendStateText(state)
        ErrorText(state.error)
        NoticeText(state.notice)

        LazyColumn(
            modifier = Modifier.weight(1f).fillMaxWidth(),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(18.dp)
        ) {
            if (messages.isEmpty()) {
                item {
                    MobileWelcome(onSelectStarter = { prompt -> viewModel.applyComposerTemplate(prompt) })
                }
            }
            items(messages) { message -> MobileMessageBubble(message, viewModel) }
        }

        MobileComposer(
            state = state,
            onDraftChange = { viewModel.updateDraft(it) },
            onSend = { viewModel.sendMessage() },
            onCancel = { viewModel.cancelSending() },
            onRetry = { viewModel.retryLastMessage() },
            onClear = { viewModel.clearMessages() },
            onStatus = { viewModel.navigate(NativeScreen.Status) },
            onTemplate = { viewModel.applyComposerTemplate(it) },
            canSend = state.draft.isNotBlank() && !conversationId.isNullOrBlank()
        )
    }
}

@Composable
private fun StatusScreen(state: QianwenUiState, viewModel: QianwenViewModel) {
    val preferences = androidx.compose.ui.platform.LocalContext.current.getSharedPreferences("composer", 0)
    val english = preferences.getBoolean("english", false)
    val palette = LocalQianwenPalette.current
    Column(
        Modifier
            .fillMaxSize()
            .background(palette.canvas)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        SimpleTopBar(title = if (english) "Service status" else "服务状态", onBack = { viewModel.navigate(NativeScreen.Conversations) })
        StatusStrip(state)
        ErrorText(state.error)
        NoticeText(state.notice)
        Surface(
            color = palette.sidebar,
            shape = RoundedCornerShape(14.dp),
            border = BorderStroke(1.dp, palette.borderDefault)
        ) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                InfoLine("status", state.health?.status ?: "unknown", mono = true)
                InfoLine("modelMode", state.health?.modelMode ?: "unknown", mono = true)
                InfoLine("timestamp", state.health?.timestamp ?: "-", mono = true)
                InfoLine("lastCheck", state.lastHealthCheckedAt ?: "-", mono = true)
                InfoLine("cache", cacheStatusText(state.cacheStatus))
                InfoLine("cacheSavedAt", state.lastCacheSavedAt ?: "-", mono = true)
                InfoLine("api", state.apiBaseUrl, mono = true)
            }
        }
        Text(
            if (english) "The API address above comes from the app build. For a physical device, set QWEN_API_BASE_URL to a reachable address on your computer and rebuild."
            else "上方 API 地址由构建配置提供。使用真机时，请将 QWEN_API_BASE_URL 设为手机能访问的电脑地址，然后重新构建。",
            color = palette.textTertiary,
            fontSize = 13.sp,
            lineHeight = 20.sp
        )
        Button(
            onClick = { viewModel.refreshHealth(showFeedback = true) },
            shape = RoundedCornerShape(12.dp),
            colors = ButtonDefaults.buttonColors(containerColor = palette.accent, contentColor = palette.accentInk)
        ) {
            Text("重新检查", fontWeight = FontWeight.Medium)
        }
    }
}

@Composable
private fun SettingsScreen(state: QianwenUiState, viewModel: QianwenViewModel) {
    val palette = LocalQianwenPalette.current
    Column(
        Modifier
            .fillMaxSize()
            .background(palette.canvas)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        val language = androidx.compose.ui.platform.LocalContext.current.getSharedPreferences("composer", 0)
        val english = language.getBoolean("english", false)
        SimpleTopBar(title = if (english) "Debug settings" else "调试设置", onBack = { viewModel.navigate(NativeScreen.Conversations) })
        NoticeText(state.notice)
        Surface(
            color = palette.sidebar,
            shape = RoundedCornerShape(14.dp),
            border = BorderStroke(1.dp, palette.borderDefault)
        ) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                InfoLine(if (english) "Current API" else "当前 API", state.apiBaseUrl, mono = true)
                HorizontalDivider(color = palette.borderSubtle)
                Text(
                    if (english) "The Android emulator uses a host alias to reach the development computer's localhost."
                    else "Android 模拟器默认通过宿主机别名连接开发电脑的 localhost。",
                    color = palette.textSecondary, fontSize = 14.sp, lineHeight = 21.sp
                )
                Text(if (english) "On a physical device, configure QWEN_API_BASE_URL with the address of your computer on the same network." else "真机：将 BuildConfig 中的 QWEN_API_BASE_URL 改为电脑局域网 IP。", color = palette.textSecondary, fontSize = 14.sp, lineHeight = 21.sp)
                Text("本地缓存：DataStore 保存最近会话、消息和选中会话。", color = palette.textSecondary, fontSize = 14.sp, lineHeight = 21.sp)
            }
        }
    }
}

@Composable
private fun ChatTopBar(title: String, subtitle: String, onBack: () -> Unit, onStatus: () -> Unit) {
    val palette = LocalQianwenPalette.current
    Box(
        Modifier
            .fillMaxWidth()
            .height(60.dp)
            .padding(horizontal = 10.dp)
    ) {
        IconButton(onClick = onBack, modifier = Modifier.align(Alignment.CenterStart)) {
            Icon(Icons.Filled.Menu, contentDescription = "返回会话列表", tint = palette.textPrimary, modifier = Modifier.size(24.dp))
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.align(Alignment.Center).padding(horizontal = 48.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = palette.accent, modifier = Modifier.size(16.dp))
                Text(title, fontSize = 18.sp, fontWeight = FontWeight.Bold, color = palette.textPrimary)
                Icon(Icons.Filled.KeyboardArrowDown, contentDescription = null, tint = palette.textTertiary, modifier = Modifier.size(18.dp))
            }
            Text(
                subtitle,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                color = palette.textTertiary,
                fontSize = 12.sp
            )
        }
        IconButton(onClick = onStatus, modifier = Modifier.align(Alignment.CenterEnd)) {
            Icon(Icons.Filled.VolumeOff, contentDescription = "服务状态", tint = palette.textSecondary, modifier = Modifier.size(22.dp))
        }
    }
}

@Composable
private fun SimpleTopBar(title: String, onBack: () -> Unit) {
    val palette = LocalQianwenPalette.current
    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
        IconButton(onClick = onBack) {
            Icon(Icons.Filled.ArrowBack, contentDescription = "返回", tint = palette.textPrimary)
        }
        Text(title, fontSize = 20.sp, fontWeight = FontWeight.Bold, color = palette.textPrimary)
    }
}

@Composable
private fun SearchField(value: String, onValueChange: (String) -> Unit) {
    val palette = LocalQianwenPalette.current
    Surface(
        color = palette.surfaceElevated,
        shape = RoundedCornerShape(12.dp),
        border = BorderStroke(1.dp, palette.borderDefault)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth().height(44.dp).padding(horizontal = 12.dp)
        ) {
            Icon(Icons.Filled.Search, contentDescription = null, tint = palette.textTertiary, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(8.dp))
            BasicTextField(
                value = value,
                onValueChange = onValueChange,
                singleLine = true,
                textStyle = TextStyle(color = palette.textPrimary, fontSize = 14.sp),
                cursorBrush = SolidColor(palette.accent),
                modifier = Modifier.weight(1f),
                decorationBox = { inner ->
                    if (value.isBlank()) {
                        Text("搜索会话", color = palette.textTertiary, fontSize = 14.sp)
                    }
                    inner()
                }
            )
        }
    }
}

@Composable
private fun HomeNavItem(icon: ImageVector, text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val palette = LocalQianwenPalette.current
    Surface(
        color = palette.surfaceElevated,
        shape = RoundedCornerShape(12.dp),
        border = BorderStroke(1.dp, palette.borderSubtle),
        modifier = modifier.height(46.dp).clickable(onClick = onClick)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(horizontal = 12.dp)) {
            Icon(icon, contentDescription = null, tint = palette.accent, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(8.dp))
            Text(text, color = palette.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.Medium)
        }
    }
}

@Composable
private fun StatusStrip(state: QianwenUiState) {
    val palette = LocalQianwenPalette.current
    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
        StatusPill("服务", serviceStatusText(state.serviceStatus), serviceStatusColor(state.serviceStatus, palette), Modifier.weight(1f))
        StatusPill("列表", listStatusText(state.listStatus), palette.accent, Modifier.weight(1f))
    }
}

@Composable
private fun StatusPill(label: String, value: String, color: Color, modifier: Modifier = Modifier) {
    val palette = LocalQianwenPalette.current
    Surface(
        color = palette.sidebar,
        shape = RoundedCornerShape(12.dp),
        border = BorderStroke(1.dp, palette.borderDefault),
        modifier = modifier
    ) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(label, color = palette.textTertiary, fontSize = 12.sp)
            Text(value, color = color, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
        }
    }
}

@Composable
private fun ConversationRow(
    conversation: Conversation,
    isEditing: Boolean,
    editingTitle: String,
    onEditingTitleChange: (String) -> Unit,
    onStartRename: () -> Unit,
    onCancelRename: () -> Unit,
    onSubmitRename: () -> Unit,
    onTogglePinned: () -> Unit,
    onDelete: () -> Unit,
    onClick: () -> Unit
) {
    val palette = LocalQianwenPalette.current
    Surface(
        color = if (isEditing || conversation.pinned) palette.surfaceElevated else Color.Transparent,
        shape = RoundedCornerShape(12.dp),
        border = if (isEditing || conversation.pinned) BorderStroke(1.dp, palette.borderSubtle) else null
    ) {
        Column(
            Modifier
                .fillMaxWidth()
                .clickable(enabled = !isEditing, onClick = onClick)
                .padding(horizontal = 12.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            if (isEditing) {
                OutlinedTextField(
                    value = editingTitle,
                    onValueChange = onEditingTitleChange,
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    IconButton(onClick = onSubmitRename, enabled = editingTitle.isNotBlank()) {
                        Icon(Icons.Filled.Check, contentDescription = "保存", tint = palette.accent)
                    }
                    IconButton(onClick = onCancelRename) {
                        Icon(Icons.Filled.Close, contentDescription = "取消", tint = palette.textSecondary)
                    }
                }
            } else {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (conversation.pinned) {
                        Icon(Icons.Filled.PushPin, contentDescription = null, tint = palette.accent, modifier = Modifier.size(14.dp))
                        Spacer(Modifier.width(6.dp))
                    }
                    Text(
                        conversation.title,
                        color = palette.textPrimary,
                        fontSize = 15.sp,
                        fontWeight = if (conversation.pinned) FontWeight.SemiBold else FontWeight.Normal,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f)
                    )
                    IconButton(onClick = onTogglePinned, modifier = Modifier.size(32.dp)) {
                        Icon(
                            Icons.Filled.PushPin,
                            contentDescription = "置顶",
                            tint = if (conversation.pinned) palette.accent else palette.textTertiary,
                            modifier = Modifier.size(16.dp)
                        )
                    }
                    IconButton(onClick = onStartRename, modifier = Modifier.size(32.dp)) {
                        Icon(Icons.Filled.Edit, contentDescription = "重命名", tint = palette.textTertiary, modifier = Modifier.size(16.dp))
                    }
                    IconButton(onClick = onDelete, modifier = Modifier.size(32.dp)) {
                        Icon(Icons.Filled.Delete, contentDescription = "删除", tint = palette.textTertiary, modifier = Modifier.size(16.dp))
                    }
                }
                Text(
                    conversation.updatedAt,
                    color = palette.textTertiary,
                    fontSize = 12.sp,
                    fontFamily = FontFamily.Monospace
                )
            }
        }
    }
}

@Composable
private fun MobileMessageBubble(message: ChatMessage, viewModel: QianwenViewModel) {
    val palette = LocalQianwenPalette.current
    val isUser = message.role == "user"
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = if (isUser) Arrangement.End else Arrangement.Start
    ) {
        Column(
            horizontalAlignment = if (isUser) Alignment.End else Alignment.Start,
            modifier = Modifier.widthIn(max = if (isUser) 290.dp else 360.dp)
        ) {
            if (isUser) {
                Surface(
                    color = palette.userBubble,
                    border = BorderStroke(1.dp, palette.userBubbleBorder),
                    shape = RoundedCornerShape(topStart = 18.dp, topEnd = 18.dp, bottomStart = 18.dp, bottomEnd = 6.dp)
                ) {
                    Text(
                        message.content.ifBlank { "正在生成..." },
                        color = palette.textPrimary,
                        fontSize = 15.sp,
                        lineHeight = 24.sp,
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 11.dp)
                    )
                }
            } else {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier.padding(bottom = 6.dp)
                ) {
                    Surface(
                        color = palette.accentSoft,
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, palette.accentBorder)
                    ) {
                        Icon(
                            Icons.Filled.AutoAwesome,
                            contentDescription = null,
                            tint = palette.accent,
                            modifier = Modifier.padding(4.dp).size(13.dp)
                        )
                    }
                    Text(
                        "千问",
                        color = palette.textSecondary,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
                Text(
                    message.content.ifBlank { "正在生成..." },
                    color = palette.textPrimary,
                    fontSize = 15.sp,
                    lineHeight = 25.sp,
                    modifier = Modifier.padding(horizontal = 2.dp)
                )
                AssistantActionRow(message, viewModel)
            }
            if (message.status == "streaming" || message.status == "error" || message.error != null) {
                Text(
                    "状态：${message.status}${message.error?.let { " · $it" } ?: ""}",
                    color = if (message.status == "error") palette.danger else palette.textTertiary,
                    fontSize = 12.sp,
                    modifier = Modifier.padding(top = 6.dp)
                )
            }
        }
    }
}

@Composable
private fun AssistantActionRow(message: ChatMessage, viewModel: QianwenViewModel) {
    val clipboardManager = LocalClipboardManager.current
    val context = LocalContext.current
    Row(
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        modifier = Modifier.padding(top = 8.dp).horizontalScroll(rememberScrollState())
    ) {
        SmallActionIcon(Icons.Filled.VolumeUp, "朗读") { viewModel.showNotice("朗读入口已响应。") }
        SmallActionIcon(Icons.Filled.Share, "分享") {
            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_TEXT, message.content)
            }
            context.startActivity(Intent.createChooser(shareIntent, "分享回复"))
            viewModel.showNotice("已打开系统分享。")
        }
        SmallActionIcon(Icons.Filled.ContentCopy, "复制") {
            clipboardManager.setText(AnnotatedString(message.content))
            viewModel.showNotice("回复已复制。")
        }
        SmallActionIcon(Icons.Filled.Edit, "编辑") { viewModel.useMessageAsDraft(message.content) }
        SmallActionIcon(Icons.Filled.Refresh, "重新生成") { viewModel.regenerateFromMessage(message) }
        SmallActionIcon(Icons.Filled.ThumbUp, "赞同") { viewModel.showNotice("已记录赞同反馈。") }
        SmallActionIcon(Icons.Filled.ThumbDown, "反对") { viewModel.showNotice("已记录反对反馈。") }
    }
}

@Composable
private fun SmallActionIcon(icon: ImageVector, description: String, onClick: () -> Unit) {
    val palette = LocalQianwenPalette.current
    IconButton(onClick = onClick, modifier = Modifier.size(30.dp)) {
        Icon(icon, contentDescription = description, tint = palette.textTertiary, modifier = Modifier.size(17.dp))
    }
}

@Composable
private fun MobileWelcome(onSelectStarter: (String) -> Unit) {
    val palette = LocalQianwenPalette.current
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp),
        modifier = Modifier.fillMaxWidth().padding(top = 48.dp)
    ) {
        Surface(
            color = palette.accentSoft,
            shape = RoundedCornerShape(16.dp),
            border = BorderStroke(1.dp, palette.accentBorder)
        ) {
            Icon(
                Icons.Filled.AutoAwesome,
                contentDescription = null,
                tint = palette.accent,
                modifier = Modifier.padding(12.dp).size(26.dp)
            )
        }
        Text("你好，我是千问", color = palette.textPrimary, fontSize = 24.sp, fontWeight = FontWeight.Bold)
        Text(
            "可以向我提问、解释代码，或整理结构化方案。",
            color = palette.textSecondary,
            fontSize = 14.sp,
            textAlign = TextAlign.Center,
            lineHeight = 21.sp
        )
        Spacer(Modifier.height(6.dp))
        Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            StarterCard(
                title = "梳理技术方案",
                subtitle = "设计多端共用的 SSE 流式协议与断线恢复策略",
                onClick = { onSelectStarter("请帮我设计多端共用的 SSE 流式协议与断线恢复策略：") }
            )
            StarterCard(
                title = "解析代码逻辑",
                subtitle = "实现支持取消控制的流式解析器并说明边界处理",
                onClick = { onSelectStarter("请帮我解析流式解析器的取消控制与边界处理：") }
            )
        }
    }
}

@Composable
private fun StarterCard(title: String, subtitle: String, onClick: () -> Unit) {
    val palette = LocalQianwenPalette.current
    Surface(
        onClick = onClick,
        color = palette.sidebar,
        shape = RoundedCornerShape(14.dp),
        border = BorderStroke(1.dp, palette.borderDefault),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(Modifier.padding(horizontal = 14.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(title, color = palette.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
            Text(subtitle, color = palette.textSecondary, fontSize = 12.sp, lineHeight = 18.sp)
        }
    }
}

@Composable
private fun MobileComposer(
    state: QianwenUiState,
    onDraftChange: (String) -> Unit,
    onSend: () -> Unit,
    onCancel: () -> Unit,
    onRetry: () -> Unit,
    onClear: () -> Unit,
    onStatus: () -> Unit,
    onTemplate: (String) -> Unit,
    canSend: Boolean
) {
    val palette = LocalQianwenPalette.current
    val preferences = androidx.compose.ui.platform.LocalContext.current.getSharedPreferences("composer", 0)
    var english by remember { mutableStateOf(preferences.getBoolean("english", false)) }
    Column(
        Modifier
            .fillMaxWidth()
            .imePadding()
            .navigationBarsPadding()
            .padding(horizontal = 16.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.horizontalScroll(rememberScrollState())
        ) {
            ToolChip(Icons.Filled.AutoAwesome, if (english) "中文" else "English") {
                english = !english
                preferences.edit().putBoolean("english", english).apply()
            }
            ToolChip(Icons.Filled.AutoAwesome, if (english) "Reason" else "思考", onClick = { onTemplate(if (english) "Explain step by step: " else "请一步一步思考：") })
            ToolChip(Icons.Filled.Work, if (english) "Plan" else "办事", onClick = { onTemplate(if (english) "Make an action plan for this: " else "请给出可执行办事方案：") })
            ToolChip(Icons.Filled.Image, if (english) "Image" else "AI生图", onClick = { onTemplate(if (english) "Write an image prompt for this: " else "请帮我写一段 AI 生图提示词：") })
            ToolChip(Icons.Filled.CameraAlt, if (english) "Explain" else "拍题答疑", onClick = { onTemplate(if (english) "Explain this question: " else "请根据这道题逐步讲解：") })
            ToolChip(Icons.Filled.CloudQueue, if (english) "Server" else "服务状态", onClick = onStatus)
            ToolChip(Icons.Filled.Delete, if (english) "Clear" else "清空", onClick = onClear)
            if (state.isStreaming) {
                ToolChip(Icons.Filled.Close, if (english) "Stop" else "取消生成", onClick = onCancel)
            }
            if (state.retryDraft != null && !state.isStreaming) {
                ToolChip(Icons.Filled.Refresh, if (english) "Retry" else "重试", onClick = onRetry)
            }
        }
        Surface(
            color = palette.surfaceElevated,
            shape = RoundedCornerShape(22.dp),
            border = BorderStroke(1.dp, if (canSend) palette.accentBorder else palette.borderDefault),
            shadowElevation = 4.dp
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth().padding(start = 12.dp, end = 8.dp, top = 8.dp, bottom = 8.dp)
            ) {
                Surface(color = palette.surfaceSubtle, shape = CircleShape) {
                    Icon(
                        Icons.Filled.GraphicEq,
                        contentDescription = null,
                        tint = palette.textSecondary,
                        modifier = Modifier.padding(7.dp).size(18.dp)
                    )
                }
                Spacer(Modifier.width(10.dp))
                BasicTextField(
                    value = state.draft,
                    onValueChange = onDraftChange,
                    enabled = !state.isStreaming,
                    minLines = 1,
                    maxLines = 4,
                    textStyle = TextStyle(color = palette.textPrimary, fontSize = 15.sp, lineHeight = 22.sp),
                    cursorBrush = SolidColor(palette.accent),
                    modifier = Modifier.weight(1f),
                    decorationBox = { inner ->
                        if (state.draft.isBlank()) {
                            Text(if (english) "Message Qwen..." else "给千问发送消息...", color = palette.textTertiary, fontSize = 15.sp)
                        }
                        inner()
                    }
                )
                IconButton(onClick = { onTemplate(if (english) "Explain this image or question: " else "请根据这张图片或题目逐步讲解：") }, enabled = !state.isStreaming) {
                    Icon(Icons.Filled.CameraAlt, contentDescription = if (english) "Camera" else "拍照", tint = palette.textSecondary, modifier = Modifier.size(20.dp))
                }
                Surface(
                    onClick = onSend,
                    enabled = canSend && !state.isStreaming,
                    color = if (canSend && !state.isStreaming) palette.accent else palette.surfaceSubtle,
                    shape = CircleShape,
                    modifier = Modifier.size(36.dp)
                ) {
                    Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                        Icon(
                            if (canSend) Icons.Filled.ArrowUpward else Icons.Filled.Add,
                            contentDescription = if (english) "Send" else "发送",
                            tint = if (canSend && !state.isStreaming) palette.accentInk else palette.textTertiary,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
            }
        }
        Text(
            if (english) "AI can make mistakes. Check important details." else "内容由 AI 生成，请注意核对关键信息",
            color = palette.textTertiary,
            fontSize = 11.sp,
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
private fun ToolChip(icon: ImageVector, text: String, onClick: () -> Unit) {
    val palette = LocalQianwenPalette.current
    Surface(
        color = palette.surfaceElevated,
        shape = RoundedCornerShape(999.dp),
        border = BorderStroke(1.dp, palette.borderDefault),
        modifier = Modifier.clickable(onClick = onClick)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp)) {
            Icon(icon, contentDescription = null, tint = palette.textSecondary, modifier = Modifier.size(16.dp))
            Spacer(Modifier.width(5.dp))
            Text(text, color = palette.textPrimary, fontSize = 13.sp, maxLines = 1)
        }
    }
}

@Composable
private fun CacheText(state: QianwenUiState) {
    val palette = LocalQianwenPalette.current
    val savedAt = state.lastCacheSavedAt ?: return
    Text("本地缓存：${cacheStatusText(state.cacheStatus)} · $savedAt", color = palette.textTertiary, fontSize = 12.sp)
}

@Composable
private fun SendStateText(state: QianwenUiState) {
    val palette = LocalQianwenPalette.current
    val text = when (state.sendStatus) {
        SendStatus.IDLE -> null
        SendStatus.STREAMING -> "正在接收 SSE 增量回复，可取消本次生成。"
        SendStatus.FAILED -> "发送失败，输入已保留，可点击重试。"
        SendStatus.CANCELED -> "已取消生成，输入仍保留。"
    }
    if (text != null) {
        Text(
            text,
            color = palette.noticeText,
            fontSize = 13.sp,
            modifier = Modifier
                .fillMaxWidth()
                .background(palette.noticeBg)
                .padding(horizontal = 18.dp, vertical = 9.dp)
        )
    }
}

@Composable
private fun EmptyText(text: String) {
    val palette = LocalQianwenPalette.current
    Text(text, color = palette.textTertiary, fontSize = 14.sp, modifier = Modifier.padding(horizontal = 6.dp, vertical = 8.dp))
}

@Composable
private fun ErrorText(error: String?) {
    val palette = LocalQianwenPalette.current
    if (!error.isNullOrBlank()) {
        Surface(
            color = palette.dangerBg,
            shape = RoundedCornerShape(12.dp),
            border = BorderStroke(1.dp, palette.dangerBorder),
            modifier = Modifier.fillMaxWidth().padding(horizontal = 4.dp)
        ) {
            Text(error, color = palette.danger, fontSize = 13.sp, modifier = Modifier.padding(12.dp))
        }
    }
}

@Composable
private fun NoticeText(notice: String?) {
    val palette = LocalQianwenPalette.current
    if (!notice.isNullOrBlank()) {
        Surface(
            color = palette.noticeBg,
            shape = RoundedCornerShape(12.dp),
            border = BorderStroke(1.dp, palette.noticeBorder),
            modifier = Modifier.fillMaxWidth().padding(horizontal = 4.dp)
        ) {
            Text(notice, color = palette.noticeText, fontSize = 13.sp, modifier = Modifier.padding(12.dp))
        }
    }
}

@Composable
private fun InfoLine(label: String, value: String, mono: Boolean = false) {
    val palette = LocalQianwenPalette.current
    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(label, color = palette.textTertiary, fontSize = 12.sp)
        Text(
            value,
            color = palette.textPrimary,
            fontSize = 14.sp,
            fontFamily = if (mono) FontFamily.Monospace else FontFamily.Default
        )
    }
}

private fun serviceStatusText(status: ServiceStatus): String {
    return when (status) {
        ServiceStatus.CHECKING -> "检查中"
        ServiceStatus.ONLINE -> "在线"
        ServiceStatus.OFFLINE -> "离线"
    }
}

private fun serviceStatusColor(status: ServiceStatus, palette: QianwenPalette): Color {
    return when (status) {
        ServiceStatus.CHECKING -> palette.booting
        ServiceStatus.ONLINE -> palette.online
        ServiceStatus.OFFLINE -> palette.danger
    }
}

private fun listStatusText(status: ConversationListStatus): String {
    return when (status) {
        ConversationListStatus.LOADING -> "加载中"
        ConversationListStatus.READY -> "已就绪"
        ConversationListStatus.EMPTY -> "空列表"
        ConversationListStatus.OFFLINE -> "离线缓存"
    }
}

private fun cacheStatusText(status: CacheStatus): String {
    return when (status) {
        CacheStatus.EMPTY -> "无缓存"
        CacheStatus.RESTORED -> "已恢复"
        CacheStatus.SAVED -> "已保存"
        CacheStatus.CORRUPTED -> "缓存异常"
    }
}
