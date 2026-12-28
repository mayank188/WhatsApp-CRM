"use client";

import { useRef, useState } from "react";
import { Paperclip, Smile, Send, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Message } from "@/types";

interface MessageComposerProps {
  conversationId: string;
  onSend: (text: string, files: File[]) => Promise<void>;
  disabled?: boolean;
  placeholder?: string;
}

export function MessageComposer({
  conversationId,
  onSend,
  disabled = false,
  placeholder = "Type a message...",
}: MessageComposerProps) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const EMOJIS = ["👍", "❤️", "😂", "🎉", "🙏", "🔥", "✅", "📎"];

  const handleSend = async (e?: React.FormEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    if ((!text.trim() && files.length === 0) || sending || disabled) return;

    setSending(true);
    setError(null);
    try {
      await onSend(text, files);
      setText("");
      setFiles([]);
    } catch {
      setError("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      handleSend(e);
    }
  };

  const insertEmoji = (emoji: string) => {
    setText((prev) => prev + emoji);
    setShowEmoji(false);
  };

  return (
    <div className="p-4 border-t border-border bg-surface flex items-end gap-2">
      {/* Emoji picker (simple inline) */}
      {showEmoji && (
        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-64 bg-surface border border-border rounded-xl shadow-xl p-3 z-[50]">
          <div className="grid grid-cols-4 gap-1 p-2">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => insertEmoji(emoji)}
                className="w-8 h-8 rounded-lg hover:bg-surface-hover text-xl flex items-center justify-center transition-colors"
              >
                {emoji}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowEmoji(false)}
            className="w-full py-1 text-xs text-text-muted hover:text-text"
          >
            Close
          </button>
        </div>
      )}

      <form onSubmit={handleSend} className="flex-1 flex flex-col gap-2 relative">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setShowEmoji(!showEmoji)}
          disabled={disabled}
          className="w-10 h-10 p-0 text-text-muted hover:text-text"
          aria-label="Emoji picker"
        >
          <Smile className="w-5 h-5" />
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={() => {
            // Attachment - restricted by backend
          }}
          disabled={disabled}
          className="w-10 h-10 p-0 text-text-muted hover:text-text"
          aria-label="Attach file"
        >
          <Paperclip className="w-5 h-5" />
        </Button>

        <Input
          placeholder={placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || sending}
          className="flex-1 pl-4 pr-10 py-2.5 rounded-lg text-sm border border-border bg-surface focus:outline-none focus:ring-1 focus:ring-border-focus"
        />

        <Button
          type="submit"
          variant="default"
          size="sm"
          disabled={(!text.trim() && files.length === 0) || sending || disabled}
          onClick={handleSend}
          className="px-4 py-2.5 whitespace-nowrap"
        >
          {sending ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Sending...
            </>
          ) : (
            <>
              Send <Send className="ml-1 w-4 h-4" />
            </>
          )}
        </Button>
      </form>

      {error && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-danger/10 border border-danger/50 text-danger text-sm">
          <span className="w-4 h-4"><span className="sr-only">Error</span></span>
          {error}
          <button
            onClick={() => {
              setError(null);
              // Retry logic would be handled by parent
            }}
            className="ml-auto p-1 hover:text-danger transition-colors"
            aria-label="Retry"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}
