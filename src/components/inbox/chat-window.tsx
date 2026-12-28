"use client";

import { useEffect, useRef, useState } from "react";
import {
  Phone,
  Bell,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { MessageBubble } from "./message-bubble";
import { MessageComposer } from "./message-composer";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Conversation, Message } from "@/types";

interface ChatWindowProps {
  conversation: Conversation | null;
  messages: Message[];
  loading: boolean;
  error: string | null;
  onSend: (text: string, files: File[]) => Promise<void>;
  onRetry?: () => void;
  onResolve?: () => void;
  onReopen?: () => void;
  onTakeOver?: () => void;
  onReturnToBot?: () => void;
}

export function ChatWindow({
  conversation,
  messages,
  loading,
  error,
  onSend,
  onRetry,
  onResolve,
  onReopen,
  onTakeOver,
  onReturnToBot,
}: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, conversation]);

  if (loading) {
    return (
      <div className="flex flex-col h-full p-8">
        <div className="h-8 w-1/4 rounded-md bg-surface animate-skeleton mb-8" />
        <div className="flex-1 overflow-y-auto space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="max-w-[70%] flex flex-col items-end mb-4">
              <Skeleton className="h-16 w-3/4 rounded-2xl mb-2" />
              <Skeleton className="h-4 w-1/2 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col h-full p-8">
        <EmptyState
          icon={<Bell className="w-16 h-16 text-danger mb-4" />}
          title="Unable to load messages"
          description={error}
          action={
            <Button variant="destructive" onClick={onRetry} disabled={!onRetry}>
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-8 text-center">
        <EmptyState
          icon={<Phone className="w-16 h-16 text-text-light mb-4" />}
          title="Select a conversation"
          description="Choose a conversation from the list to start messaging."
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full border-r border-border bg-background">
      {/* Chat Header */}
      <div className="p-4 border-b border-border bg-surface flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 flex-shrink-0">
            <Avatar
              src={conversation.contactAvatar}
              alt={conversation.contactName}
              className="w-full h-full"
            />
            {conversation.isOnline && (
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-success border-2 border-surface" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-text">{conversation.contactName}</h3>
            <p className="text-xs text-text-muted flex items-center gap-1">
              <span
                className={cn(
                  "w-2 h-2 rounded-full shrink-0",
                  conversation.isOnline ? "bg-success" : "bg-text-muted"
                )}
              />
              {conversation.isOnline ? "Online" : "Offline"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={conversation.status === "bot" ? "warning" : "default"}
            className="text-[10px] px-2 py-1"
          >
            {conversation.status === "bot" ? "Bot" : "Human"}
          </Badge>
          <button
            className="p-2 rounded-md hover:bg-surface-hover text-text-muted transition-colors"
            aria-label="More options"
          >
            <Bell className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-text-muted">
            <Phone className="w-12 h-12 mb-2 opacity-50" />
            <p>No messages yet</p>
            <p className="text-xs mt-1">Start the conversation by sending a message.</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isLastInGroup={
              i === messages.length - 1 ||
              messages[i + 1].sender !== msg.sender
            }
            showAvatar
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer */}
      <MessageComposer
        conversationId={conversation.id}
        onSend={onSend}
        disabled={!conversation}
      />
    </div>
  );
}
