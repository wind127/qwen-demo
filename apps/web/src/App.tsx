import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import {
  AlertCircle,
  ArrowUp,
  Bot,
  Brain,
  Briefcase,
  Check,
  ChevronDown,
  Code2,
  Compass,
  FileText,
  Folder,
  Image,
  Layers,
  ListChecks,
  Loader2,
  Menu,
  MessageSquare,
  Mic,
  Moon,
  MoreHorizontal,
  PanelLeft,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Search,
  Sparkles,
  Square,
  Sun,
  Trash2,
  Wifi,
  X
} from "lucide-react";
import { createApiClient } from "@qianwen/api-client";
import type { ChatMessage, ChatStreamEvent, Conversation, HealthResponse } from "@qianwen/shared";
import { createConversationTitle } from "@qianwen/shared";
import { MessageBubble } from "./components/MessageBubble";

const LOCAL_STORAGE_KEY = "qianwen-web-state-v1";
const LOCAL_THEME_KEY = "qianwen-web-theme-v1";

type ThemeMode = "light" | "dark";

interface PersistedState {
  conversations: Conversation[];
  messagesByConversation: Record<string, ChatMessage[]>;
  selectedConversationId?: string;
}

const emptyState: PersistedState = {
  conversations: [],
  messagesByConversation: {}
};

const WELCOME_PROMPTS = [
  {
    id: "arch",
    icon: Layers,
    title: "梳理技术方案",
    description: "设计多端共用的 SSE 流式协议与断线恢复策略",
    prompt: "请帮我设计一个 Web、Android、iOS 共用的 SSE 流式对话协议，包含事件类型、断线恢复策略和 TypeScript 客户端示例。"
  },
  {
    id: "code",
    icon: Code2,
    title: "解析代码逻辑",
    description: "实现支持取消控制的流式解析器并说明边界处理",
    prompt: "请用 TypeScript 写一个支持 AbortController 取消的 SSE 解析函数，并解释边界情况。"
  },
  {
    id: "plan",
    icon: FileText,
    title: "整理结构化文档",
    description: "用 Markdown 表格与清单输出可执行联调排期",
    prompt: "请用 Markdown 表格整理一份三周多端联调计划，包含里程碑、风险点和验收标准。"
  },
  {
    id: "deep",
    icon: Compass,
    title: "拆解复杂问题",
    description: "分析弱网环境下的本地缓存持久化与同步方案",
    prompt: "请一步一步分析弱网环境下移动端聊天应用的本地缓存与同步策略。"
  }
] as const;

export function App() {
  const initialState = useMemo(loadPersistedState, []);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [conversations, setConversations] = useState<Conversation[]>(initialState.conversations);
  const [messagesByConversation, setMessagesByConversation] = useState<Record<string, ChatMessage[]>>(
    initialState.messagesByConversation
  );
  const [selectedConversationId, setSelectedConversationId] = useState<string | undefined>(
    initialState.selectedConversationId
  );
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isBooting, setIsBooting] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedPrompt, setFailedPrompt] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingConversationId, setEditingConversationId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const draftInputRef = useRef<HTMLTextAreaElement | null>(null);
  const streamAbortRef = useRef<AbortController | null>(null);

  const api = useMemo(
    () =>
      createApiClient({
        baseUrl: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8787"
      }),
    []
  );

  const selectedConversation = conversations.find((conversation) => conversation.id === selectedConversationId);
  const selectedMessages = selectedConversationId ? messagesByConversation[selectedConversationId] ?? [] : [];
  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return conversations;
    }

    return conversations.filter((conversation) => conversation.title.toLowerCase().includes(query));
  }, [conversations, searchQuery]);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(LOCAL_THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const textarea = draftInputRef.current;
    if (!textarea) {
      return;
    }

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 168)}px`;
  }, [draft]);

  useEffect(() => {
    if (!notice) {
      return;
    }

    const timer = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const state: PersistedState = {
      conversations,
      messagesByConversation,
      selectedConversationId
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  }, [conversations, messagesByConversation, selectedConversationId]);

  useEffect(() => {
    if (typeof messagesEndRef.current?.scrollIntoView === "function") {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [selectedMessages.length, selectedMessages.at(-1)?.content]);

  useEffect(() => {
    if (!selectedConversationId || selectedConversationId in messagesByConversation) {
      return;
    }

    const conversationId = selectedConversationId;
    let active = true;

    async function loadSelectedMessages() {
      try {
        const response = await api.getMessages(conversationId);
        if (!active) {
          return;
        }

        setMessagesByConversation((current) => ({
          ...current,
          [conversationId]: response.messages
        }));
        setError(null);
      } catch {
        if (active) {
          setError("消息加载失败，已保留本地缓存。");
        }
      }
    }

    void loadSelectedMessages();
    return () => {
      active = false;
    };
  }, [api, messagesByConversation, selectedConversationId]);

  useEffect(() => {
    let active = true;

    async function boot() {
      try {
        const [healthResponse, conversationResponse] = await Promise.all([
          api.health(),
          api.listConversations()
        ]);

        if (!active) {
          return;
        }

        setHealth(healthResponse);
        setConversations((current) => mergeConversations(current, conversationResponse.conversations));
        setError(null);
      } catch {
        if (active) {
          setError("服务端未连接，历史记录仍可查看。请确认 apps/server 已启动。");
        }
      } finally {
        if (active) {
          setIsBooting(false);
        }
      }
    }

    boot();
    return () => {
      active = false;
    };
  }, [api]);

  const selectConversation = useCallback(
    async (conversationId: string) => {
      setSelectedConversationId(conversationId);
      setIsMobileSidebarOpen(false);
      if (messagesByConversation[conversationId]?.length) {
        return;
      }

      try {
        const response = await api.getMessages(conversationId);
        setMessagesByConversation((current) => ({
          ...current,
          [conversationId]: response.messages
        }));
      } catch {
        setError("消息加载失败，已保留本地缓存。");
      }
    },
    [api, messagesByConversation]
  );

  const createConversation = useCallback(
    async (title = "新会话") => {
      setError(null);
      const response = await api.createConversation({ title });
      setConversations((current) => upsertConversation(current, response.conversation));
      setMessagesByConversation((current) => ({
        ...current,
        [response.conversation.id]: current[response.conversation.id] ?? []
      }));
      setSelectedConversationId(response.conversation.id);
      return response.conversation;
    },
    [api]
  );

  const handleNewConversation = useCallback(async () => {
    try {
      await createConversation();
      setIsMobileSidebarOpen(false);
      showNotice("已新建会话。");
    } catch {
      setError("新建会话失败，请检查服务端状态。");
    }
  }, [createConversation, showNotice]);

  const handleClearMessages = useCallback(async () => {
    if (!selectedConversationId) {
      return;
    }

    try {
      const response = await api.clearMessages(selectedConversationId);
      setMessagesByConversation((current) => ({
        ...current,
        [selectedConversationId]: response.messages
      }));
      setError(null);
      showNotice("会话已清空。");
    } catch {
      setError("清空会话失败，请稍后重试。");
    }
  }, [api, selectedConversationId, showNotice]);

  const handleDeleteConversation = useCallback(
    async (conversationId: string) => {
      const conversation = conversations.find((item) => item.id === conversationId);
      if (!conversation) {
        return;
      }

      const confirmed = window.confirm(`删除会话“${conversation.title}”？此操作会同时移除本地历史。`);
      if (!confirmed) {
        return;
      }

      try {
        await api.deleteConversation(conversationId);
      } catch {
        setError("服务端删除失败，已先移除本地缓存。");
      }

      setConversations((current) => current.filter((item) => item.id !== conversationId));
      setMessagesByConversation((current) => {
        const next = { ...current };
        delete next[conversationId];
        return next;
      });
      setSelectedConversationId((current) => {
        if (current !== conversationId) {
          return current;
        }

        const nextConversation = sortConversations(conversations.filter((item) => item.id !== conversationId))[0];
        return nextConversation?.id;
      });
      showNotice("会话已删除。");
    },
    [api, conversations, showNotice]
  );

  const handleTogglePinned = useCallback(
    async (conversation: Conversation) => {
      const nextPinned = !conversation.pinned;
      setConversations((current) =>
        sortConversations(current.map((item) => (item.id === conversation.id ? { ...item, pinned: nextPinned } : item)))
      );

      try {
        const response = await api.updateConversation(conversation.id, { pinned: nextPinned });
        setConversations((current) => upsertConversation(current, response.conversation));
        setError(null);
        showNotice(nextPinned ? "会话已置顶。" : "已取消置顶。");
      } catch {
        setError("置顶状态同步失败，已保留本地修改。");
      }
    },
    [api, showNotice]
  );

  const startRenameConversation = useCallback((conversation: Conversation) => {
    setEditingConversationId(conversation.id);
    setEditingTitle(conversation.title);
  }, []);

  const cancelRenameConversation = useCallback(() => {
    setEditingConversationId(null);
    setEditingTitle("");
  }, []);

  const submitRenameConversation = useCallback(
    async (conversationId: string) => {
      const title = editingTitle.trim();
      if (!title) {
        return;
      }

      setConversations((current) =>
        sortConversations(
          current.map((item) =>
            item.id === conversationId ? { ...item, title, updatedAt: new Date().toISOString() } : item
          )
        )
      );
      cancelRenameConversation();

      try {
        const response = await api.updateConversation(conversationId, { title });
        setConversations((current) => upsertConversation(current, response.conversation));
        setError(null);
        showNotice("会话已重命名。");
      } catch {
        setError("重命名同步失败，已保留本地修改。");
      }
    },
    [api, cancelRenameConversation, editingTitle, showNotice]
  );

  const [english, setEnglish] = useState(() => {
    try { return localStorage.getItem("qwen-composer-language") === "en"; }
    catch { return false; }
  });
  const handleSend = useCallback(async (retryPrompt?: string) => {
    const prompt = (retryPrompt ?? draft).trim();
    if (!prompt || isSending) {
      return;
    }

    if (!retryPrompt) {
      setDraft("");
    }
    setIsSending(true);
    setError(null);
    setFailedPrompt(null);
    setNotice(null);
    const abortController = new AbortController();
    streamAbortRef.current = abortController;

    try {
      const conversation =
        selectedConversation ?? (await createConversation(createConversationTitle(prompt)));

      await api.streamChat(
        {
          conversationId: conversation.id,
          message: prompt
        },
        {
          signal: abortController.signal,
          mockLanguage: english ? "en" : "zh",
          onEvent: (event) => {
            applyStreamEvent(event, setConversations, setMessagesByConversation, setSelectedConversationId);
          }
        }
      );
    } catch (sendError) {
      setFailedPrompt(prompt);
      if (isAbortError(sendError)) {
        setError("已取消本次生成，可继续编辑后重试。");
        showNotice("已取消生成。");
      } else {
        setError(english ? "Could not send. Check the server and retry." : "发送失败，请确认服务端已启动后重试。");
      }
    } finally {
      streamAbortRef.current = null;
      setIsSending(false);
    }
  }, [api, createConversation, draft, english, isSending, selectedConversation, showNotice]);

  const handleCancelSend = useCallback(() => {
    streamAbortRef.current?.abort();
  }, []);

  const focusSearch = useCallback(() => {
    setIsSidebarCollapsed(false);
    setIsMobileSidebarOpen(true);
    window.setTimeout(() => searchInputRef.current?.focus(), 0);
    showNotice("可以搜索本地与远端会话。");
  }, [showNotice]);

  const toggleSidebar = useCallback(() => {
    if (isMobileSidebarOpen) {
      setIsMobileSidebarOpen(false);
      showNotice("会话栏已收起。");
      return;
    }

    setIsSidebarCollapsed((current) => {
      const next = !current;
      showNotice(next ? "会话栏已收起。" : "会话栏已展开。");
      return next;
    });
  }, [isMobileSidebarOpen, showNotice]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const openSidebar = useCallback(() => {
    setIsSidebarCollapsed(false);
    setIsMobileSidebarOpen(true);
    showNotice("会话栏已打开。");
  }, [showNotice]);

  const appendDraftTemplate = useCallback(
    (template: string, message: string) => {
      setDraft((current) => {
        const trimmed = current.trimEnd();
        return trimmed ? `${trimmed}\n${template}` : template;
      });
      window.setTimeout(() => draftInputRef.current?.focus(), 0);
      showNotice(message);
    },
    [showNotice]
  );

  const handleRefreshHealth = useCallback(async () => {
    try {
      const healthResponse = await api.health();
      setHealth(healthResponse);
      setError(null);
      showNotice(`服务端在线：${healthResponse.modelMode}`);
    } catch {
      setError("服务端状态刷新失败，请确认 apps/server 已启动。");
    }
  }, [api, showNotice]);

  const useAssistantReplyAsDraft = useCallback((content: string) => {
    setDraft(content);
    window.setTimeout(() => draftInputRef.current?.focus(), 0);
  }, []);

  const regenerateAssistantReply = useCallback(
    (message: ChatMessage) => {
      const messageIndex = selectedMessages.findIndex((item) => item.id === message.id);
      const prompt = selectedMessages
        .slice(0, messageIndex < 0 ? undefined : messageIndex)
        .reverse()
        .find((item) => item.role === "user")?.content;

      if (!prompt) {
        showNotice("没有找到可重新生成的上一条问题。");
        return;
      }

      void handleSend(prompt);
    },
    [handleSend, selectedMessages, showNotice]
  );

  return (
    <main
      className={[
        "app-shell",
        isSidebarCollapsed ? "sidebar-collapsed" : "",
        isMobileSidebarOpen ? "sidebar-open" : ""
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        className="sidebar-backdrop"
        aria-hidden="true"
        onClick={() => setIsMobileSidebarOpen(false)}
      />

      <aside className="sidebar" aria-label="会话列表">
        <div className="brand">
          <div className="brand-lockup">
            <span className="brand-mark" aria-hidden="true">
              <Sparkles size={16} strokeWidth={2.2} />
            </span>
            <h1>千问</h1>
          </div>
          <div className="sidebar-top-actions">
            <button type="button" aria-label="搜索入口" title="搜索" onClick={focusSearch}>
              <Search size={17} strokeWidth={1.9} />
            </button>
            <button type="button" aria-label="收起侧边栏" title="收起" onClick={toggleSidebar}>
              <PanelLeft size={17} strokeWidth={1.9} />
            </button>
          </div>
        </div>

        <div className="quick-create-row">
          <button className="primary-action" type="button" onClick={handleNewConversation} aria-label="新建会话">
            <Plus size={17} strokeWidth={2.2} />
            <span>新建对话</span>
          </button>
          <button
            className="secondary-action"
            type="button"
            aria-label="新建快捷入口"
            title="快捷入口"
            onClick={() => void handleNewConversation()}
          >
            <MessageSquare size={17} strokeWidth={1.9} />
          </button>
        </div>

        <label className="conversation-search">
          <Search size={15} strokeWidth={2} />
          <input
            ref={searchInputRef}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="搜索会话"
            aria-label="搜索会话"
          />
          {searchQuery ? (
            <button
              type="button"
              className="search-clear"
              aria-label="清除搜索"
              onClick={() => setSearchQuery("")}
            >
              <X size={14} strokeWidth={2} />
            </button>
          ) : null}
        </label>

        <nav className="workspace-nav" aria-label="千问导航">
          <button type="button" onClick={() => showNotice("我的空间会保留当前浏览器中的会话与消息。")}>
            <Folder size={17} strokeWidth={1.9} />
            <span>我的空间</span>
          </button>
          <button
            type="button"
            onClick={() => appendDraftTemplate("请以智能体工作流拆解这个任务：", "已插入智能体任务模板。")}
          >
            <Bot size={17} strokeWidth={1.9} />
            <span>智能体</span>
          </button>
        </nav>

        <div className="section-label">最近对话</div>

        <div className="conversation-list">
          {filteredConversations.length === 0 ? (
            <div className="empty-list">
              <MessageSquare size={16} strokeWidth={1.85} />
              <span>{conversations.length === 0 ? "还没有历史会话" : "没有匹配会话"}</span>
            </div>
          ) : (
            filteredConversations.map((conversation) => (
              <div
                className={conversation.id === selectedConversationId ? "conversation active" : "conversation"}
                key={conversation.id}
              >
                {editingConversationId === conversation.id ? (
                  <form
                    className="rename-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void submitRenameConversation(conversation.id);
                    }}
                  >
                    <input
                      value={editingTitle}
                      onChange={(event) => setEditingTitle(event.target.value)}
                      aria-label="会话名称"
                      autoFocus
                    />
                    <button type="submit" aria-label="保存会话名称" title="保存">
                      <Check size={15} strokeWidth={2.2} />
                    </button>
                    <button type="button" onClick={cancelRenameConversation} aria-label="取消重命名" title="取消">
                      <X size={15} strokeWidth={2} />
                    </button>
                  </form>
                ) : (
                  <>
                    <button
                      className="conversation-main"
                      type="button"
                      onClick={() => void selectConversation(conversation.id)}
                    >
                      <span className="conversation-title-row">
                        {conversation.pinned ? <Pin className="pin-indicator" size={12} strokeWidth={2.2} /> : null}
                        <span className="conversation-title-text">{conversation.title}</span>
                      </span>
                      <time>{formatTime(conversation.updatedAt)}</time>
                    </button>
                    <div className="conversation-actions">
                      <button
                        type="button"
                        onClick={() => void handleTogglePinned(conversation)}
                        aria-label={conversation.pinned ? "取消置顶" : "置顶会话"}
                        title={conversation.pinned ? "取消置顶" : "置顶"}
                      >
                        {conversation.pinned ? <PinOff size={14} strokeWidth={1.9} /> : <Pin size={14} strokeWidth={1.9} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => startRenameConversation(conversation)}
                        aria-label="重命名会话"
                        title="重命名"
                      >
                        <Pencil size={14} strokeWidth={1.9} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteConversation(conversation.id)}
                        aria-label="删除会话"
                        title="删除"
                      >
                        <Trash2 size={14} strokeWidth={1.9} />
                      </button>
                      <button
                        type="button"
                        aria-label="更多会话操作"
                        title="更多"
                        onClick={() => showNotice("当前行已提供置顶、重命名和删除操作。")}
                      >
                        <MoreHorizontal size={14} strokeWidth={1.9} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>

        <div
          className={[
            "server-status",
            health ? "is-online" : isBooting ? "is-booting" : "is-offline"
          ].join(" ")}
        >
          <span className="status-indicator" aria-hidden="true" />
          <Wifi size={14} strokeWidth={2} aria-hidden="true" />
          <span>{health ? `服务端 ${health.modelMode}` : isBooting ? "连接中" : "离线缓存"}</span>
        </div>
      </aside>

      <section className="chat-panel" aria-label="聊天窗口">
        <header className="chat-header">
          <div className="chat-title-stack">
            <button className="mobile-menu-button" type="button" aria-label="打开侧边栏" onClick={openSidebar}>
              <Menu size={20} strokeWidth={1.9} />
            </button>
            <button className="model-selector" type="button" aria-label="切换模型" onClick={() => void handleRefreshHealth()}>
              <span>Qwen3.5-千问</span>
              <ChevronDown size={15} strokeWidth={2} />
            </button>
            <span className="header-divider" aria-hidden="true" />
            <h2>{selectedConversation?.title ?? "选择或新建一个会话"}</h2>
          </div>
          <div className="chat-header-actions">
            <button
              className="icon-button"
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "切换浅色模式" : "切换深色模式"}
              title={theme === "dark" ? "切换浅色模式" : "切换深色模式"}
            >
              {theme === "dark" ? <Sun size={17} strokeWidth={1.9} /> : <Moon size={17} strokeWidth={1.9} />}
            </button>
            <button
              className="icon-button"
              type="button"
              onClick={() => void handleClearMessages()}
              disabled={!selectedConversationId || selectedMessages.length === 0}
              aria-label="清空会话"
              title="清空会话"
            >
              <Trash2 size={17} strokeWidth={1.9} />
            </button>
          </div>
        </header>

        <div className="feedback-slot">
          {notice ? (
            <div className="notice-banner" role="status">
              <Sparkles size={16} strokeWidth={2} />
              <span>{notice}</span>
            </div>
          ) : null}

          {error ? (
            <div className="error-banner" role="alert">
              <AlertCircle size={16} strokeWidth={2} />
              <span>{error}</span>
              {failedPrompt ? (
                <button type="button" onClick={() => void handleSend(failedPrompt)} disabled={isSending}>
                  重试
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="messages" aria-live="polite">
          {selectedMessages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-hero">
                <div className="welcome-emblem" aria-hidden="true">
                  <Sparkles size={24} strokeWidth={1.9} />
                </div>
                <h3>你好，我是千问</h3>
                <p>可以向我提问、让我解释代码，或请我用 Markdown 整理方案。</p>
              </div>
              <div className="starter-grid" aria-label="推荐开场问题">
                {WELCOME_PROMPTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="starter-card"
                      disabled={isSending}
                      onClick={() => void handleSend(item.prompt)}
                    >
                      <span className="starter-icon" aria-hidden="true">
                        <Icon size={16} strokeWidth={1.9} />
                      </span>
                      <span className="starter-copy">
                        <span className="starter-title">{item.title}</span>
                        <span className="starter-desc">{item.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="message-thread">
              {selectedMessages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onNotice={showNotice}
                  onRegenerate={regenerateAssistantReply}
                  onUseAsDraft={useAssistantReplyAsDraft}
                />
              ))}
            </div>
          )}
          <div ref={messagesEndRef} className="messages-end" />
        </div>

        <div className="composer-dock">
          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSend();
            }}
          >
            <textarea
              ref={draftInputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void handleSend();
                }
              }}
              placeholder={english ? "Message Qwen..." : "给千问发送消息..."}
              rows={1}
            />
            <div className="composer-toolbar" aria-label={english ? "Message tools" : "输入工具栏"}>
              <div className="composer-tools">
                <button type="button" className="tool-chip" onClick={() => {
                  setEnglish(!english);
                  try { localStorage.setItem("qwen-composer-language", english ? "zh" : "en"); }
                  catch { /* In private mode keep this setting in memory. */ }
                }}>{english ? "中文" : "English"}</button>
                <button
                  type="button"
                  className="tool-icon"
                  aria-label={english ? "Add context" : "添加内容"}
                  title={english ? "Add a context template" : "添加资料模板"}
                  onClick={() => appendDraftTemplate(english ? "Analyze this material: " : "请基于这段资料继续分析：", english ? "Template added." : "已插入资料分析模板。")}
                >
                  <Plus size={18} strokeWidth={2} />
                </button>
                <button
                  type="button"
                  className="tool-chip"
                  onClick={() => appendDraftTemplate(english ? "Make a to-do list from this: " : "请帮我拆成待办清单：", english ? "Template added." : "已插入任务助理模板。")}
                >
                  <ListChecks size={15} strokeWidth={1.9} />
                  <span>{english ? "Tasks" : "任务助理"}</span>
                </button>
                <button
                  type="button"
                  className="tool-chip"
                  onClick={() => appendDraftTemplate(english ? "Explain step by step: " : "请一步一步思考：", english ? "Template added." : "已插入思考模板。")}
                >
                  <Brain size={15} strokeWidth={1.9} />
                  <span>{english ? "Reason" : "思考"}</span>
                </button>
                <button
                  type="button"
                  className="tool-chip"
                  onClick={() => appendDraftTemplate(english ? "Make an action plan for this: " : "请给出可执行办事方案：", english ? "Template added." : "已插入办事模板。")}
                >
                  <Briefcase size={15} strokeWidth={1.9} />
                  <span>{english ? "Plan" : "办事"}</span>
                </button>
                <button
                  type="button"
                  className="tool-chip"
                  onClick={() => appendDraftTemplate(english ? "Write an image prompt for this: " : "请帮我写一段 AI 生图提示词：", english ? "Template added." : "已插入 AI 生图提示词模板。")}
                >
                  <Image size={15} strokeWidth={1.9} />
                  <span>{english ? "Image" : "AI 生图"}</span>
                </button>
              </div>
              <div className="composer-actions">
                {isSending ? (
                  <button type="button" className="cancel-button" onClick={handleCancelSend} aria-label={english ? "Stop" : "取消生成"} title={english ? "Stop" : "停止生成"}>
                    <Square size={13} fill="currentColor" strokeWidth={2} />
                  </button>
                ) : null}
                <button
                  type="button"
                  className="mic-button"
                  aria-label={english ? "Voice notes" : "语音输入"}
                  title={english ? "Summarize a transcript" : "语音整理模板"}
                  onClick={() => appendDraftTemplate(english ? "Summarize this transcript: " : "请把下面这段语音转写内容整理成要点：", english ? "Template added." : "已插入语音整理模板。")}
                >
                  <Mic size={17} strokeWidth={1.9} />
                </button>
                <button className="send-button" type="submit" disabled={!draft.trim() || isSending} aria-label={english ? "Send" : "发送消息"}>
                  {isSending ? <Loader2 className="spinning" size={17} strokeWidth={2.2} /> : <ArrowUp size={18} strokeWidth={2.3} />}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(LOCAL_THEME_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // ignore storage errors
  }

  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  return "light";
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? normalizePersistedState(JSON.parse(raw)) : emptyState;
  } catch {
    return emptyState;
  }
}

function mergeConversations(local: Conversation[], remote: Conversation[]) {
  return sortConversations([...remote, ...local].reduce<Conversation[]>((items, conversation) => upsertConversation(items, conversation), []));
}

function upsertConversation(items: Conversation[], conversation: Conversation) {
  const withoutCurrent = items.filter((item) => item.id !== conversation.id);
  return sortConversations([conversation, ...withoutCurrent]);
}

function sortConversations(items: Conversation[]) {
  return [...items].sort((a, b) => {
    if (a.pinned !== b.pinned) {
      return a.pinned ? -1 : 1;
    }

    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

function upsertMessage(items: ChatMessage[], message: ChatMessage) {
  const index = items.findIndex((item) => item.id === message.id);
  if (index === -1) {
    return [...items, message];
  }

  const next = [...items];
  next[index] = message;
  return next;
}

function applyStreamEvent(
  event: ChatStreamEvent,
  setConversations: Dispatch<SetStateAction<Conversation[]>>,
  setMessagesByConversation: Dispatch<SetStateAction<Record<string, ChatMessage[]>>>,
  setSelectedConversationId: Dispatch<SetStateAction<string | undefined>>
) {
  if (event.type === "conversation") {
    setConversations((current) => upsertConversation(current, event.conversation));
    setSelectedConversationId(event.conversation.id);
    return;
  }

  if (event.type === "message") {
    setMessagesByConversation((current) => ({
      ...current,
      [event.message.conversationId]: upsertMessage(current[event.message.conversationId] ?? [], event.message)
    }));
    return;
  }

  if (event.type === "delta") {
    setMessagesByConversation((current) => ({
      ...current,
      [event.conversationId]: (current[event.conversationId] ?? []).map((message) =>
        message.id === event.messageId
          ? {
              ...message,
              content: `${message.content}${event.delta}`,
              status: "streaming",
              updatedAt: new Date().toISOString()
            }
          : message
      )
    }));
    return;
  }

  if (event.type === "done") {
    setMessagesByConversation((current) => ({
      ...current,
      [event.message.conversationId]: upsertMessage(current[event.message.conversationId] ?? [], event.message)
    }));
    return;
  }

  if (event.type === "error" && event.conversationId && event.messageId) {
    const conversationId = event.conversationId;
    const messageId = event.messageId;

    setMessagesByConversation((current) => ({
      ...current,
      [conversationId]: (current[conversationId] ?? []).map((message) =>
        message.id === messageId
          ? {
              ...message,
              status: "error",
              error: event.error,
              updatedAt: new Date().toISOString()
            }
          : message
      )
    }));
  }
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === "AbortError";
}

function normalizePersistedState(value: unknown): PersistedState {
  const source = (value ?? {}) as Partial<PersistedState>;
  const conversations = Array.isArray(source.conversations) ? source.conversations.map(normalizeConversation) : [];
  const messagesByConversation =
    source.messagesByConversation && typeof source.messagesByConversation === "object"
      ? (source.messagesByConversation as Record<string, ChatMessage[]>)
      : {};

  return {
    conversations,
    messagesByConversation,
    selectedConversationId: typeof source.selectedConversationId === "string" ? source.selectedConversationId : undefined
  };
}

function normalizeConversation(conversation: Partial<Conversation>): Conversation {
  return {
    id: String(conversation.id ?? crypto.randomUUID()),
    title: conversation.title ?? "新会话",
    pinned: Boolean(conversation.pinned),
    createdAt: conversation.createdAt ?? new Date().toISOString(),
    updatedAt: conversation.updatedAt ?? new Date().toISOString()
  };
}
