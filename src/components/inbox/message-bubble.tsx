"use client";

import { cn } from "@/lib/utils";
import type { Message } from "@/types";

interface MessageBubbleProps {
  message: Message;
  isLastInGroup?: boolean;
  showAvatar?: boolean;
}

export function MessageBubble({ message, isLastInGroup = false }: MessageBubbleProps) {
  const isOutgoing = message.sender === "outgoing";
  const showStatus = isOutgoing && isLastInGroup;
  const statusIcon =
    message.status === "read" ? "✓✓" :
    message.status === "delivered" ? "✓" :
    message.status === "failed" ? "✗" :
    message.status === "queued" ? "◷" : "✓";
  const statusColor = cn(
    "text-[10px] opacity-70",
    message.status === "read" ? "text-success" :
    message.status === "failed" ? "text-danger" : "text-text-muted"
  );

  return (
    <div className={cn("mb-2 flex flex-col", isOutgoing ? "items-end" : "items-start")}>
      <div className={cn(
        "inline-block max-w-[85%] break-words rounded-2xl px-3 py-2.5 text-sm shadow-sm",
        isOutgoing ? "rounded-bl-lg rounded-tl-sm bg-primary text-white" : "rounded-br-lg rounded-tr-sm border border-border bg-surface text-text"
      )}>
        {message.attachments?.map((attachment) => {
          const isImage = attachment.contentType.startsWith("image/");
          const isVideo = attachment.contentType.startsWith("video/");
          return (
            <div key={attachment.id} className="mb-2 last:mb-0">
              {isImage ? (
                <a href={attachment.url} target="_blank" rel="noreferrer" aria-label="Open attached image">
                  <img src={attachment.url} alt="Message attachment" className="max-h-72 max-w-full rounded-lg object-contain" />
                </a>
              ) : isVideo ? (
                <video controls preload="metadata" className="max-h-72 max-w-full rounded-lg">
                  <source src={attachment.url} type={attachment.contentType} />
                  Your browser does not support video playback.
                </video>
              ) : (
                <a href={attachment.url} target="_blank" rel="noreferrer" className={cn("flex min-w-48 items-center gap-2 rounded-lg border p-3 underline", isOutgoing ? "border-white/30 text-white" : "border-border text-text")}>
                  <span aria-hidden="true">📄</span>
                  <span className="min-w-0 flex-1 truncate">{attachment.fileName || (isImage ? "Image attachment" : isVideo ? "Video attachment" : "Document attachment")}</span>
                  <span className="text-xs opacity-70">{Math.max(1, Math.round(attachment.sizeBytes / 1024))} KB</span>
                </a>
              )}
            </div>
          );
        })}
        {message.text && <p className={isOutgoing ? "whitespace-pre-wrap text-white" : "whitespace-pre-wrap text-text"}>{message.text}</p>}
        {showStatus && (
          <div className="mt-1 flex items-center justify-end">
            <span className={statusColor} title={message.status}>{statusIcon}</span>
          </div>
        )}
      </div>
      <span className="mt-0.5 text-[10px] opacity-60">{message.timestamp}</span>
    </div>
  );
}
