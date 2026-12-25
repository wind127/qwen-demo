import { useEffect, useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyCode() {
    await navigator.clipboard?.writeText(code);
    setCopied(true);
  }

  return (
    <figure className="code-block">
      <figcaption className="code-block-header">
        <span className="code-lang">
          <Terminal size={13} strokeWidth={2} aria-hidden="true" />
          <span>{language ?? "code"}</span>
        </span>
        <button
          type="button"
          className={copied ? "code-copy-btn copied" : "code-copy-btn"}
          onClick={() => void copyCode()}
          aria-label="复制代码"
        >
          {copied ? <Check size={14} strokeWidth={2.2} /> : <Copy size={14} strokeWidth={1.9} />}
          <span>{copied ? "已复制" : "复制"}</span>
        </button>
      </figcaption>
      <pre>
        <code>{code}</code>
      </pre>
    </figure>
  );
}
