"use client";

import { useRef, useState } from "react";
import { Paperclip, Smile, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface MessageComposerProps {
  conversationId: string;
  onSend: (text: string, files: File[]) => Promise<void>;
  disabled?: boolean;
  placeholder?: string;
}

export function MessageComposer({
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
  const emojis = ["👍", "❤️", "😂", "🎉", "🙏", "🔥", "✅", "📎"];

  const handleSend = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if ((!text.trim() && files.length === 0) || sending || disabled) return;
    setSending(true);
    setError(null);
    try {
      await onSend(text.trim(), files);
      setText("");
      setFiles([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative border-t border-border bg-surface p-4">
      {showEmoji && (
        <div className="absolute bottom-full left-4 z-50 mb-2 w-64 rounded-xl border border-border bg-surface p-3 shadow-xl">
          <div className="grid grid-cols-4 gap-1">
            {emojis.map((emoji) => (
              <button key={emoji} type="button" onClick={() => { setText((value) => value + emoji); setShowEmoji(false); }} className="flex h-9 w-9 items-center justify-center rounded-lg text-xl hover:bg-surface-hover">{emoji}</button>
            ))}
          </div>
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,video/mp4,video/quicktime,video/webm,video/3gpp,.jpg,.jpeg,.png,.webp,.gif,.avif,.heic,.heif,.mp4,.mov,.webm,.3gp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt"
        className="hidden"
        onChange={(event) => {
          const incoming = Array.from(event.target.files ?? []);
          const valid = incoming.filter((file) => file.size <= 25 * 1024 * 1024);
          if (valid.length !== incoming.length) setError("Each attachment must be 25 MB or smaller.");
          setFiles((current) => {
            const remaining = Math.max(0, 10 - current.length);
            if (valid.length > remaining) setError("You can attach up to 10 files per message.");
            return [...current, ...valid.slice(0, remaining)];
          });
          event.target.value = "";
        }}
      />
      <form onSubmit={handleSend} className="flex items-end gap-2">
        <Button type="button" variant="outline" size="icon" onClick={() => setShowEmoji((value) => !value)} disabled={disabled} aria-label="Emoji picker" className="h-10 w-10 shrink-0">
          <Smile className="h-5 w-5" />
        </Button>
        <Button type="button" variant="outline" size="icon" onClick={() => fileInputRef.current?.click()} disabled={disabled || files.length >= 10} aria-label="Attach photos, videos or documents" className="h-10 w-10 shrink-0">
          <Paperclip className="h-5 w-5" />
        </Button>
        <Input placeholder={placeholder} value={text} onChange={(event) => setText(event.target.value)} disabled={disabled || sending} className="min-w-0 flex-1" />
        <Button type="submit" variant="default" size="sm" disabled={(!text.trim() && files.length === 0) || sending || disabled} className="shrink-0">
          {sending ? "Sending..." : <>Send <Send className="ml-1 h-4 w-4" /></>}
        </Button>
      </form>
      {files.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {files.map((file, index) => (
            <span key={`${file.name}-${index}`} className="inline-flex max-w-full items-center gap-2 rounded-lg border border-border bg-background px-2 py-1 text-xs">
              <span className="max-w-40 truncate">{file.name}</span>
              <button type="button" aria-label={`Remove ${file.name}`} onClick={() => { setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index)); setError(null); }}><X className="h-3 w-3" /></button>
            </span>
          ))}
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
