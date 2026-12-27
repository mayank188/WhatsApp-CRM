"use client";

import {
  ChevronRight,
  Edit3,
  Trash2,
  FileText,
  Send,
  Clock,
  CheckCircle2,
  X,
  MoreHorizontal,
  Calendar,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { Broadcast } from "@/types";

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "success" | "warning" | "info" }> = {
  draft: { label: "Draft", variant: "secondary" },
  scheduled: { label: "Scheduled", variant: "warning" },
  sent: { label: "Sent", variant: "success" },
  completed: { label: "Completed", variant: "secondary" },
  cancelled: { label: "Cancelled", variant: "destructive" },
};

interface BroadcastListProps {
  broadcasts: Broadcast[];
  loading?: boolean;
  onView?: (broadcast: Broadcast) => void;
  onEdit?: (broadcast: Broadcast) => void;
  onDelete?: (broadcast: Broadcast) => void;
  onSend?: (broadcast: Broadcast) => void;
  onCancel?: (broadcast: Broadcast) => void;
  onReport?: (broadcast: Broadcast) => void;
  selectedIds?: Set<string>;
  onSelectChange?: (id: string) => void;
  onSelectAll?: (checked: boolean) => void;
}

export function BroadcastList({
  broadcasts,
  loading,
  onView,
  onEdit,
  onDelete,
  onSend,
  onCancel,
  onReport,
  selectedIds,
  onSelectChange,
  onSelectAll,
}: BroadcastListProps) {
  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 py-4 border-b border-border/50 last:border-0">
              <div className="w-8 h-8 rounded-full bg-surface animate-skeleton" />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="h-4 w-1/2 rounded-md bg-surface animate-skeleton" />
                <div className="h-3 w-1/3 rounded-md bg-surface animate-skeleton" />
                <div className="h-3 w-1/4 rounded-md bg-surface animate-skeleton" />
                <div className="h-3 w-1/5 rounded-md bg-surface animate-skeleton" />
              </div>
              <div className="h-4 w-20 rounded-md bg-surface animate-skeleton" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (broadcasts.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <FileText className="w-16 h-16 text-text-light mb-4" />
        <h3 className="text-lg font-semibold text-text mb-2">No campaigns found</h3>
        <p className="text-text-muted max-w-xs mb-6">
          Create your first WhatsApp broadcast campaign.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-surface/50 sticky top-0 z-10">
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted w-8">
              {selectedIds && (
                <input
                  type="checkbox"
                  checked={
                    selectedIds.size > 0 &&
                    selectedIds.size === broadcasts.length
                  }
                  onChange={(e) => onSelectAll?.(e.target.checked)}
                  className="w-4 h-4 rounded text-primary"
                />
              )}
            </th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Campaign</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Template</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Audience</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Created</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Scheduled</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Status</th>
            <th className="text-right px-4 py-3 text-xs font-medium text-text-muted">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {broadcasts.map((broadcast) => {
            const status = STATUS_CONFIG[broadcast.status || "draft"] || STATUS_CONFIG.draft;
            const isSelected = selectedIds?.has(broadcast.id);

            return (
              <tr
                key={broadcast.id}
                className={cn(
                  "group hover:bg-surface-hover transition-colors",
                  isSelected ? "bg-primary/5" : ""
                )}
              >
                <td className="px-4 py-3">
                  {selectedIds && (
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onSelectChange?.(broadcast.id)}
                      className="w-4 h-4 rounded text-primary"
                    />
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3 cursor-pointer" onClick={() => onView?.(broadcast)}>
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                      {broadcast.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text truncate">{broadcast.name}</p>
                      
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-text-muted">
                  <FileText className="w-3 h-3 mr-1.5 text-text-light" />
                  <span className="truncate block max-w-[140px]">{broadcast.templateName}</span>
                </td>
                <td className="px-4 py-3 text-text-muted">{broadcast.audience}</td>
                <td className="px-4 py-3 text-text-muted">
                  <Calendar className="w-3 h-3 mr-1.5 text-text-light" />
                  {broadcast.createdDate}
                </td>
                <td className="px-4 py-3 text-text-muted">
                  {broadcast.scheduledDate || <span className="text-text-light">—</span>}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={status.variant} className="text-[10px] px-2 py-1">
                    {status.label}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <DropdownMenu
                    open={false}
                    onOpenChange={() => {}}
                    trigger={
                      <button
                        className="p-1.5 text-text-muted hover:text-text hover:bg-surface-hover rounded-md transition-colors"
                        aria-label="More actions"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    }
                    items={[
                      {
                        label: "View Report",
                        icon: <FileText className="w-4 h-4" />,
                        onClick: () => onReport?.(broadcast),
                      },
                      broadcast.status === "draft" && {
                        label: "Edit",
                        icon: <Edit3 className="w-4 h-4" />,
                        onClick: () => onEdit?.(broadcast),
                      },
                      (broadcast.status === "draft" || broadcast.status === "scheduled") && {
                        label: broadcast.status === "scheduled" ? "Cancel" : "Send",
                        icon: broadcast.status === "scheduled" ? <X className="w-4 h-4 text-danger" /> : <Send className="w-4 h-4" />,
                        onClick: broadcast.status === "scheduled" ? () => onCancel?.(broadcast) : () => onSend?.(broadcast),
                      },
                      {
                        separator: true,
                      },
                      broadcast.status === "draft" && {
                        label: "Delete",
                        icon: <Trash2 className="w-4 h-4 text-danger" />,
                        onClick: () => onDelete?.(broadcast),
                      },
                    ] as any}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
