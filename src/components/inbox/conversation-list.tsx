"use client";

import { useState } from "react";
import {
  Search,
  MessageCircle,
  Clock,
  Users2,
  Bot,
  User,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  { name: "Unread", key: "unread", icon: Clock },
  { name: "Assigned to me", key: "assigned", icon: User },
  { name: "Unassigned", key: "unassigned", icon: Users2 },
  { name: "Resolved", key: "resolved", icon: Bot },
];

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info" }> = {
  active: { label: "Active", variant: "success" },
  resolved: { label: "Resolved", variant: "secondary" },
  bot: { label: "Bot", variant: "warning" },
  human: { label: "Human", variant: "default" },
};

export function ConversationList({
  conversations,
  activeId,
  onSelect,
  loading,
  onFilterChange,
  activeFilter,
}: ConversationListProps) {
  const [search, setSearch] = useState("");

  const filtered = conversations.filter((c) => {
    if (activeFilter === "unread") return (c.unreadCount ?? 0) > 0;
    if (activeFilter === "resolved") return c.status === "resolved";
    if (activeFilter === "bot") return c.status === "bot";
    if (activeFilter === "human") return c.status === "human";
    if (activeFilter === "assigned") return true; // mock: all assigned
    if (activeFilter === "unassigned") return false; // mock: none unassigned
    return true;
  }).filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.contactName.toLowerCase().includes(q) ||
      (c.phone || "").toLowerCase().includes(q) ||
      (c.lastMessage || "").toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="flex flex-col h-full p-4">
        <div className="mb-6">
          <div className="h-9 w-48 rounded-md bg-surface animate-skeleton mb-3" />
          <div className="h-4 w-1/3 rounded-md bg-surface animate-skeleton" />
        </div>
        <div className="flex-1 overflow-y-auto space-y-2">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-surface animate-skeleton">
              <div className="w-10 h-10 rounded-full bg-surface" />
              <div className="flex-1 min-w-0 space-y-1">
                <div className="h-4 w-3/4 rounded-md bg-surface" />
                <div className="h-3 w-1/2 rounded-md bg-surface" />
              </div>
              <div className="h-8 w-16 rounded-md bg-surface" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col h-full p-8 items-center justify-center text-center">
        <MessageCircle className="w-16 h-16 text-text-light mb-4" />
        <h3 className="text-lg font-semibold text-text mb-2">No conversations</h3>
        <p className="text-text-muted max-w-xs mb-6">
          No conversations match your current filters.
        </p>
        <Button variant="outline" size="sm" onClick={() => onFilterChange("all")}>
          Clear filters
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full border-r border-border bg-surface">
      {/* Search */}
      <div className="p-4 border-b border-border">
        <SearchField
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search conversations..."
        />
      </div>

      {/* Filters */}
      <div className="flex gap-1 overflow-x-auto px-4 py-3 scrollbar-hide">
        {FILTER_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeFilter === item.key;
          const count =
            item.key === "all"
              ? conversations.length
              : item.key === "unread"
                ? conversations.filter((c) => (c.unreadCount ?? 0) > 0).length
                : item.key === "resolved"
                  ? conversations.filter((c) => c.status === "resolved").length
                  : item.key === "bot"
                    ? conversations.filter((c) => c.status === "bot").length
                    : item.key === "human"
                      ? conversations.filter((c) => c.status === "human").length
                      : 0;
          return (
            <button
              key={item.key}
              onClick={() => onFilterChange(item.key)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-colors duration-150 whitespace-nowrap",
                isActive
                  ? "bg-primary text-white"
                  : "bg-background text-text-muted hover:bg-surface-hover"
              )}
            >
              <Icon className="w-3 h-3" />
              {item.name}
              {count > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-primary ml-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto p-2">
        {filtered.map((conv) => {
          const unreadCount = conv.unreadCount ?? 0;
          const status = STATUS_CONFIG[conv.status || "active"] || STATUS_CONFIG.active;
          const isActive = conv.id === activeId;

          return (
            <Link
              key={conv.id}
              href={`/inbox/${conv.id}`}
              onClick={(e) => {
                e.preventDefault();
                onSelect(conv);
              }}
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors duration-150 border border-transparent",
                isActive
                  ? "bg-primary/5 text-primary border-primary/50"
                  : "text-text-muted hover:bg-surface-hover",
                "group"
              )}
            >
              <div className="relative w-10 h-10 flex-shrink-0">
                <Avatar
                  src={conv.contactAvatar}
                  alt={conv.contactName}
                  className="w-full h-full"
                />
                {unreadCount > 0 && (
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-primary border-2 border-surface" />
                )}
                {conv.isOnline && (
                  <div className="absolute bottom-0 left-0 w-2 h-2 rounded-full bg-success border-2 border-surface" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text truncate">
                  {conv.contactName}
                </p>
                <p className="text-xs text-text-muted truncate line-clamp-1">
                  {conv.lastMessage}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <p className="text-[10px] text-text-muted">
                  {conv.lastMessageTime}
                </p>
                {unreadCount > 0 && (
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-xs font-bold bg-primary text-white">
                    {unreadCount}
                  </span>
                )}
                <Badge
                  variant="default"
                  className="text-[10px] px-2 py-0.5"
                >
                  {status.label}
                </Badge>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
