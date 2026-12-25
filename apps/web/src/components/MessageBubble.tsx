import { useEffect, useState } from "react";
import {
  Check,
  CircleAlert,
  Copy,
  Loader2,
  Pencil,
  RefreshCw,
  Share2,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Volume2
} from "lucide-react";
import type { ChatMessage } from "@qianwen/shared";
import { MarkdownMessage } from "./MarkdownMessage";

interface MessageBubbleProps {
  message: ChatMessage;
  onNotice?: (message: string) => void;
  onRegenerate?: (message: ChatMessage) => void;
  onUseAsDraft?: (content: string) => void;
}

export function MessageBubble({ message, onNotice, onRegenerate, onUseAsDraft }: MessageBubbleProps) {
  const isAssistant = message.role === "assistant";
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  function notify(text: string) {
    onNotice?.(text);
  }

  async function copyReply() {
    await navigator.clipboard?.writeText(message.content);
    setCopied(true);
    notify("回复已复制。");
  }

  async function shareReply() {
    const shareApi = "share" in navigator ? navigator.share : undefined;
    if (shareApi) {
      await shareApi.call(navigator, {
        title: "千问回复",
        text: message.content
      });
      notify("已打开系统分享。");
      return;
    }

    await copyReply();
    notify("当前浏览器不支持系统分享，回复已复制。");
  }

  function speakReply() {
    if (!("speechSynthesis" in window) || !message.content.trim()) {
      notify("当前浏览器不支持朗读。");
      return;
    }

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(message.content));
    notify("正在朗读回复。");
  }

  function voteReply(nextVote: "up" | "down") {
    setVote((current) => (current === nextVote ? null : nextVote));
    notify(nextVote === "up" ? "已记录赞同反馈。" : "已记录反对反馈。");
  }

  return (
    <article
      className={[
        "message",
        isAssistant ? "assistant" : "user",
        message.status === "streaming" ? "is-streaming" : "",
        message.status === "error" ? "is-error" : ""
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="message-body">
        <div className="message-meta">
          {isAssistant ? (
            <span className="assistant-badge" aria-hidden="true">
              <Sparkles size={13} strokeWidth={2.1} />
            </span>
          ) : null}
          <span className="message-author">{isAssistant ? "千问" : "你"}</span>
          {message.status === "streaming" ? (
            <span className="status status-streaming">
              <Loader2 className="spinning" size={13} strokeWidth={2.2} />
              生成中
            </span>
          ) : null}
          {message.status === "error" ? (
            <span className="status error">
              <CircleAlert size={13} strokeWidth={2.1} />
              失败
            </span>
          ) : null}
        </div>
        {isAssistant ? (
          <MarkdownMessage content={message.content || "正在思考..."} />
        ) : (
          <p className="user-message-text">{message.content}</p>
        )}
        {message.error ? <p className="message-error">{message.error}</p> : null}
        {isAssistant ? (
          <div className="assistant-actions" aria-label="回复操作">
            <button type="button" aria-label="朗读回复" title="朗读" onClick={speakReply}>
              <Volume2 size={15} strokeWidth={1.85} />
            </button>
            <button type="button" aria-label="分享回复" title="分享" onClick={() => void shareReply()}>
              <Share2 size={15} strokeWidth={1.85} />
            </button>
            <button
              type="button"
              className={copied ? "is-active" : undefined}
              aria-label="复制回复"
              title={copied ? "已复制" : "复制"}
              onClick={() => void copyReply()}
            >
              {copied ? <Check size={15} strokeWidth={2.1} /> : <Copy size={15} strokeWidth={1.85} />}
            </button>
            <button
              type="button"
              aria-label="编辑回复"
              title="放入输入框"
              onClick={() => {
                onUseAsDraft?.(message.content);
                notify("回复内容已放入输入框。");
              }}
            >
              <Pencil size={15} strokeWidth={1.85} />
            </button>
            <button
              type="button"
              aria-label="重新生成"
              title="重新生成"
              onClick={() => {
                onRegenerate?.(message);
                notify("已请求重新生成。");
              }}
            >
              <RefreshCw size={15} strokeWidth={1.85} />
            </button>
            <span className="actions-divider" aria-hidden="true" />
            <button
              type="button"
              aria-label="赞同回复"
              title="赞同"
              aria-pressed={vote === "up"}
              onClick={() => voteReply("up")}
            >
              <ThumbsUp size={15} strokeWidth={1.85} />
            </button>
            <button
              type="button"
              aria-label="反对回复"
              title="反对"
              aria-pressed={vote === "down"}
              onClick={() => voteReply("down")}
            >
              <ThumbsDown size={15} strokeWidth={1.85} />
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
}
