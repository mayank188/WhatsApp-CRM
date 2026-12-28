"use client";

import { useEffect, useRef, useState } from "react";
import { Paperclip, Smile, Send, X, FileText, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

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
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const emojis = ["👍", "❤️", "😂", "🎉", "🙏", "🔥", "✅", "📎"];

  useEffect(() => {
    const next: Record<string, string> = {};
    files.forEach((file, index) => {
      if (file.type.startsWith("image/")) next[`${index}-${file.name}-${file.size}`] = URL.createObjectURL(file);
    });
    setPreviews(next);
    return () => Object.values(next).forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  const handleSend = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if ((!text.trim() && files.length === 0) || sending || disabled) return;
    setSending(true);
    setError(null);
    try {
      await onSend(text.trim(), files);
      setText("");
      setFiles([]);
      if (textAreaRef.current) textAreaRef.current.style.height = "auto";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative border-t border-border bg-surface p-2 sm:p-3">
      {showEmoji && (
        <div className="absolute bottom-full left-3 z-50 mb-2 w-64 rounded-xl border border-border bg-surface p-3 shadow-xl">
          <div className="grid grid-cols-4 gap-1">
            {emojis.map((emoji) => (
              <button key={emoji} type="button" onClick={() => { setText((value) => value + emoji); setShowEmoji(false); textAreaRef.current?.focus(); }} className="flex h-9 w-9 items-center justify-center rounded-lg text-xl hover:bg-surface-hover">{emoji}</button>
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
      {files.length > 0 && (
        <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
          {files.map((file, index) => {
            const preview = previews[`${index}-${file.name}-${file.size}`];
            return (
              <div key={`${file.name}-${index}`} className="relative flex w-28 shrink-0 flex-col overflow-hidden rounded-lg border border-border bg-background">
                {preview ? (
                  <img src={preview} alt={file.name} className="h-16 w-full object-cover" />
                ) : (
                  <div className="flex h-16 items-center justify-center bg-surface-hover text-text-muted">
                    {file.type.startsWith("video/") ? <ImageIcon className="h-6 w-6" /> : <FileText className="h-6 w-6" />}
                  </div>
                )}
                <span className="truncate px-2 py-1 text-[10px] text-text" title={file.name}>{file.name}</span>
                <button type="button" aria-label={`Remove ${file.name}`} onClick={() => setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="absolute right-1 top-1 rounded-full bg-slate-950/70 p-1 text-white"><X className="h-3 w-3" /></button>
              </div>
            );
          })}
        </div>
      )}
      <form onSubmit={handleSend} className="flex items-end gap-1.5 sm:gap-2">
        <Button type="button" variant="outline" size="icon" onClick={() => setShowEmoji((value) => !value)} disabled={disabled || sending} aria-label="Emoji picker" className="h-10 w-10 shrink-0 rounded-full">
          <Smile className="h-5 w-5" />
        </Button>
        <Button type="button" variant="outline" size="icon" onClick={() => fileInputRef.current?.click()} disabled={disabled || sending || files.length >= 10} aria-label="Attach photos, videos or documents" className="h-10 w-10 shrink-0 rounded-full">
          <Paperclip className="h-5 w-5" />
        </Button>
        <textarea
          ref={textAreaRef}
          aria-label="Message"
          placeholder={placeholder}
          value={text}
          rows={1}
          onChange={(event) => {
            setText(event.target.value);
            event.target.style.height = "auto";
            event.target.style.height = `${Math.min(event.target.scrollHeight, 120)}px`;
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              void handleSend();
            }
          }}
          disabled={disabled || sending}
          className="max-h-[120px] min-h-10 min-w-0 flex-1 resize-none rounded-2xl border border-border bg-background px-4 py-2.5 text-sm text-text outline-none placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
        />
        <Button type="submit" variant="default" size="icon" disabled={(!text.trim() && files.length === 0) || sending || disabled} aria-label="Send message" className="h-10 w-10 shrink-0 rounded-full">
          <Send className="h-4 w-4" />
        </Button>
      </form>
      <p className="mt-1.5 px-1 text-[10px] text-text-muted">Enter to send · Shift + Enter for a new line</p>
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
