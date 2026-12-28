"use client";

import { useEffect, useRef } from "react";
import { MessageCircle, ShieldCheck, Bot, UserRound, CheckCircle2, RotateCcw } from "lucide-react";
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
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, conversation?.id]);

  if (loading) {
    return (
      <div className="flex h-full flex-col p-6">
        <div className="mb-8 flex items-center gap-3">
          <Skeleton className="h-11 w-11 rounded-full" />
          <div className="space-y-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-24" /></div>
        </div>
        <div className="flex-1 space-y-5">
          {[0, 1, 2, 3, 4].map((index) => <div key={index} className={cn("flex", index % 2 ? "justify-end" : "justify-start")}><Skeleton className="h-14 w-2/5 rounded-2xl" /></div>)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8">
        <EmptyState
          icon={<MessageCircle className="mb-4 h-14 w-14 text-danger" />}
          title="Unable to load messages"
          description={error}
          action={<Button variant="outline" onClick={onRetry} disabled={!onRetry}>Try again</Button>}
        />
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-surface/40 p-8 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <MessageCircle className="h-9 w-9 text-primary" />
        </div>
        <h2 className="text-lg font-semibold text-text">Your Nexvora inbox</h2>
        <p className="mt-2 max-w-sm text-sm text-text-muted">Select a conversation to read messages and reply to your customers.</p>
        <div className="mt-5 flex items-center gap-2 text-xs text-text-muted"><ShieldCheck className="h-4 w-4" /> Team conversations in one shared workspace</div>
      </div>
    );
  }

  const handlingLabel = conversation.status === "bot" ? "Bot is handling this chat" : conversation.status === "human" ? "Team member is handling this chat" : conversation.status === "resolved" ? "Resolved conversation" : "WhatsApp conversation";

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <header className="z-10 flex min-h-[72px] flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3 py-2 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar src={conversation.contactAvatar} alt={conversation.contactName} className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" />
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-text">{conversation.contactName}</h3>
            <p className="mt-0.5 truncate text-xs text-text-muted">{conversation.phone || handlingLabel}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Badge variant={conversation.status === "bot" ? "warning" : conversation.status === "resolved" ? "secondary" : "outline"} className="hidden sm:inline-flex">
            {conversation.status === "bot" ? "Bot" : conversation.status === "human" ? "Human" : conversation.status === "resolved" ? "Resolved" : "Open"}
          </Badge>
          {conversation.status === "resolved" ? (
            <Button type="button" variant="outline" size="sm" onClick={onReopen} className="h-8 px-2 text-xs sm:px-3" disabled={!onReopen}>
              <RotateCcw className="mr-1 h-3.5 w-3.5" /><span>Reopen</span>
            </Button>
          ) : (
            <Button type="button" variant="outline" size="sm" onClick={onResolve} className="h-8 px-2 text-xs sm:px-3" disabled={!onResolve}>
              <CheckCircle2 className="mr-1 h-3.5 w-3.5" /><span>Resolve</span>
            </Button>
          )}
          {conversation.status === "bot" ? (
            <Button type="button" variant="outline" size="sm" onClick={onTakeOver} className="h-8 px-2 text-xs sm:px-3" disabled={!onTakeOver}>
              <UserRound className="mr-1 h-3.5 w-3.5" /><span className="hidden sm:inline">Take over</span>
            </Button>
          ) : conversation.status !== "resolved" ? (
            <Button type="button" variant="outline" size="sm" onClick={onReturnToBot} className="h-8 px-2 text-xs sm:px-3" disabled={!onReturnToBot}>
              <Bot className="mr-1 h-3.5 w-3.5" /><span className="hidden sm:inline">Bot</span>
            </Button>
          ) : null}
        </div>
      </header>

      <div className="relative min-h-0 flex-1 overflow-y-auto bg-[#efeae2] px-3 py-5 dark:bg-slate-900 sm:px-6">
        <div className="pointer-events-none absolute inset-0 opacity-[0.16]" style={{ backgroundImage: "radial-gradient(#a9a39a 0.7px, transparent 0.7px)", backgroundSize: "16px 16px" }} />
        <div className="relative mx-auto flex min-h-full max-w-4xl flex-col justify-end">
          <div className="mx-auto mb-5 max-w-[90%] rounded-lg bg-white/80 px-3 py-2 text-center text-[11px] leading-relaxed text-slate-600 shadow-sm dark:bg-slate-800/90 dark:text-slate-300">
            Messages are shown from this Nexvora workspace. {handlingLabel}.
          </div>
          {messages.length === 0 ? (
            <div className="mx-auto my-auto rounded-xl bg-white/85 px-5 py-4 text-center text-sm text-slate-600 shadow-sm dark:bg-slate-800/90 dark:text-slate-300">
              No messages in this conversation yet.
            </div>
          ) : (
            messages.map((message, index) => (
              <MessageBubble
                key={message.id}
                message={message}
                isLastInGroup={index === messages.length - 1 || messages[index + 1].sender !== message.sender}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="border-t border-border bg-surface px-2 py-2 sm:px-4">
        <MessageComposer conversationId={conversation.id} onSend={onSend} disabled={conversation.status === "resolved"} />
        {conversation.status === "resolved" && <p className="pb-1 text-center text-[11px] text-text-muted">Reopen this conversation before sending a reply.</p>}
      </div>
    </div>
  );
}
