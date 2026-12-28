"use client";

import { AlertCircle, Check, CheckCheck, Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Message } from "@/types";

interface MessageBubbleProps {
  message: Message;
  isLastInGroup?: boolean;
  showAvatar?: boolean;
}

function formatMessageTime(value?: string) {
  if (!value) return "";
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime()) && value.includes("T")) {
    return parsed.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  return value;
}

export function MessageBubble({ message, isLastInGroup = false }: MessageBubbleProps) {
  const isOutgoing = message.sender === "outgoing";
  const showStatus = isOutgoing && isLastInGroup;

  return (
    <div className={cn("mb-2 flex w-full flex-col", isOutgoing ? "items-end" : "items-start")}>
      <div className={cn(
        "relative max-w-[88%] rounded-2xl px-3 pb-1.5 pt-2 text-sm shadow-sm sm:max-w-[78%]",
        isOutgoing
          ? "rounded-br-md bg-[#d9fdd3] text-[#173b25] dark:bg-emerald-900/80 dark:text-emerald-50"
          : "rounded-bl-md border border-black/5 bg-white text-slate-800 dark:border-white/5 dark:bg-slate-800 dark:text-slate-100"
      )}>
        {message.attachments?.map((attachment) => {
          const isImage = attachment.contentType.startsWith("image/");
          const isVideo = attachment.contentType.startsWith("video/");
          return (
            <div key={attachment.id} className="mb-2 last:mb-0">
              {isImage ? (
                <a href={attachment.url} target="_blank" rel="noreferrer" aria-label="Open attached image">
                  <img src={attachment.url} alt={attachment.fileName || "Message attachment"} className="max-h-72 max-w-full rounded-lg object-contain" />
                </a>
              ) : isVideo ? (
                <video controls preload="metadata" className="max-h-72 max-w-full rounded-lg">
                  <source src={attachment.url} type={attachment.contentType} />
                  Your browser does not support video playback.
                </video>
              ) : (
                <a href={attachment.url} target="_blank" rel="noreferrer" className={cn("flex min-w-48 items-center gap-2 rounded-lg border p-3 underline", isOutgoing ? "border-emerald-900/20 text-emerald-950 dark:text-emerald-50" : "border-border text-text")}>
                  <span aria-hidden="true">📄</span>
                  <span className="min-w-0 flex-1 truncate">{attachment.fileName || "Document attachment"}</span>
                  <span className="text-xs opacity-70">{Math.max(1, Math.round(attachment.sizeBytes / 1024))} KB</span>
                </a>
              )}
            </div>
          );
        })}
        {message.text && <p className="whitespace-pre-wrap break-words">{message.text}</p>}
        <div className={cn("mt-1 flex items-center justify-end gap-1", isOutgoing ? "text-emerald-900/60 dark:text-emerald-100/65" : "text-slate-500 dark:text-slate-400")}>
          <span className="text-[10px] leading-none">{formatMessageTime(message.timestamp)}</span>
          {showStatus && (
            <span title={message.status || "sent"} className={cn("inline-flex", message.status === "failed" ? "text-red-600" : message.status === "read" ? "text-sky-600 dark:text-sky-300" : "")}>
              {message.status === "queued" ? <Clock3 className="h-3 w-3" /> :
                message.status === "failed" ? <AlertCircle className="h-3 w-3" /> :
                message.status === "delivered" || message.status === "read" ? <CheckCheck className="h-3.5 w-3.5" /> :
                <Check className="h-3 w-3" />}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
