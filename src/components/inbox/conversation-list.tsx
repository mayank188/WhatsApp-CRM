"use client";

import { useState } from "react";
import { MessageCircle, Bot, UserRound, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { SearchField } from "@/components/ui/search";
import type { Conversation } from "@/types";

interface ConversationListProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (conversation: Conversation) => void;
  loading?: boolean;
  onFilterChange: (filter: string) => void;
  activeFilter: string;
}

const FILTER_ITEMS = [
  { name: "All", key: "all", icon: MessageCircle },
  { name: "Human", key: "human", icon: UserRound },
  { name: "Bot", key: "bot", icon: Bot },
  { name: "Resolved", key: "resolved", icon: CheckCheck },
];

function formatConversationTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  return sameDay
    ? date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function ConversationList({
  conversations,
  activeId,
  onSelect,
  loading,
  onFilterChange,
  activeFilter,
}: ConversationListProps) {
  const [search, setSearch] = useState("");

  const filtered = conversations.filter((conversation) => {
    if (activeFilter === "resolved") return conversation.status === "resolved";
    if (activeFilter === "bot") return conversation.status === "bot";
    if (activeFilter === "human") return conversation.status === "human";
    return true;
  }).filter((conversation) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return conversation.contactName.toLowerCase().includes(query)
      || (conversation.phone || "").toLowerCase().includes(query)
      || (conversation.lastMessage || "").toLowerCase().includes(query);
  });

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div className="border-b border-border px-4 pb-3 pt-4">
        <SearchField value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search or start a new chat" />
        <div className="mt-3 flex gap-1 overflow-x-auto scrollbar-hide">
          {FILTER_ITEMS.map((item) => {
            const Icon = item.icon;
            const selected = activeFilter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onFilterChange(item.key)}
                aria-pressed={selected}
                className={cn(
                  "inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors",
                  selected ? "bg-primary/15 text-primary" : "bg-background text-text-muted hover:bg-surface-hover"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <div className="space-y-1 p-2" aria-label="Loading conversations">
            {Array.from({ length: 7 }).map((_, index) => (
              <div key={index} className="flex animate-pulse items-center gap-3 rounded-xl p-3">
                <div className="h-12 w-12 rounded-full bg-surface-hover" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-3 w-2/3 rounded bg-surface-hover" />
                  <div className="h-3 w-5/6 rounded bg-surface-hover" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <MessageCircle className="mb-3 h-10 w-10 text-text-light" />
            <p className="text-sm font-medium text-text">No chats found</p>
            <p className="mt-1 text-xs text-text-muted">Try another search or switch the conversation filter.</p>
          </div>
        ) : (
          <div className="p-2">
            {filtered.map((conversation) => {
              const selected = conversation.id === activeId;
              const unreadCount = conversation.unreadCount ?? 0;
              return (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => onSelect(conversation)}
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors",
                    selected ? "bg-primary/10" : "hover:bg-surface-hover"
                  )}
                >
                  <Avatar src={conversation.contactAvatar} alt={conversation.contactName} className="h-12 w-12 shrink-0" />
                  <span className="min-w-0 flex-1 border-b border-border/70 pb-3">
                    <span className="flex items-center justify-between gap-2">
                      <span className={cn("truncate text-sm", unreadCount ? "font-semibold text-text" : "font-medium text-text")}>{conversation.contactName}</span>
                      <span className="shrink-0 text-[10px] text-text-muted">{formatConversationTime(conversation.lastMessageTime || conversation.timestamp)}</span>
                    </span>
                    <span className="mt-1 flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-text-muted">{conversation.lastMessage || "No messages yet"}</span>
                      {unreadCount > 0 && (
                        <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-white">{unreadCount}</span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
