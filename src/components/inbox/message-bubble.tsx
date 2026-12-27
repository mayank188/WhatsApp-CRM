"use client";

import { cn } from "@/lib/utils";
import type { Message } from "@/types";

interface MessageBubbleProps {
  message: Message;
  isLastInGroup?: boolean;
  showAvatar?: boolean;
}

export function MessageBubble({
  message,
  isLastInGroup = false,
  showAvatar = true,
}: MessageBubbleProps) {
  const isOutgoing = message.sender === "outgoing";
  const showStatus = isOutgoing && isLastInGroup;

  const bubbleClass = cn(
    "px-4 py-2.5 rounded-2xl text-sm shadow-sm inline-block max-w-[85%] break-words",
    isOutgoing
      ? "bg-primary text-white rounded-tl-sm rounded-tr-lg rounded-bl-lg ml-auto"
      : "bg-surface text-text border border-border rounded-tr-sm rounded-tl-lg rounded-br-lg mr-auto"
  );

  const statusIcon =
    message.status === "read" ? "✓✓" :
    message.status === "delivered" ? "✓" :
    message.status === "failed" ? "✗" :
    "";

  const statusColor = cn(
    "text-[10px] opacity-60",
    message.status === "read" ? "text-success" :
    message.status === "failed" ? "text-danger" :
    "text-text-muted"
  );

  const retryButton = message.status === "failed" && isOutgoing ? (
    <button
      onClick={(e) => {
        e.stopPropagation();
        // Retry would be handled by parent
      }}
      className="ml-1 p-1 hover:text-text transition-colors"
      aria-label="Retry sending message"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 4l2.286 2.286c-.263.373-.406.82-.406 1.286 0 1.191.794 2.263 1.947 2.627l-1.61 1.61c-.601-.257-1.2-.676-1.707-1.338A4 4 0 0 1 1 9.61c0-1.13.456-2.167 1.206-2.956L3.286 4z" />
        <path d="M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9" />
        <path d="M21 12l-1.286 1.286c.263-.373.406-.82.406-1.286 0-1.191-.794-2.263-1.947-2.627l1.61-1.61c.601.257 1.2.676 1.707 1.338A4 4 0 0 1 21 14.39c0 1.13-.456 2.167-1.206 2.956L19.714 20z" />
      </svg>
    </button>
  ) : null;

  return (
    <div
      className={cn(
        "flex flex-col mb-2",
        isOutgoing ? "items-end" : "items-start"
      )}
    >
      <div className={bubbleClass}>
        <p className={isOutgoing ? "text-white" : "text-text"}>{message.text}</p>
        {showStatus && (
          <div className="flex items-center gap-1 mt-1">
            <span className={statusColor}>{statusIcon}</span>
            {retryButton}
          </div>
        )}
      </div>
      <span className="text-[10px] opacity-60 mt-0.5">
        {message.timestamp}
      </span>
    </div>
  );
}
