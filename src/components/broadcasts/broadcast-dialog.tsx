"use client";

import { useState } from "react";
import {
  FileText,
  Clock,
  CheckCircle2,
  X,
  ChevronRight,
  Send,
  Trash2,
  Edit3,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Broadcast } from "@/types";

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "success" | "warning" | "info" }> = {
  draft: { label: "Draft", variant: "secondary" },
  scheduled: { label: "Scheduled", variant: "warning" },
  sent: { label: "Sent", variant: "success" },
  completed: { label: "Completed", variant: "secondary" },
  cancelled: { label: "Cancelled", variant: "destructive" },
};

interface BroadcastDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  broadcast: Broadcast | null;
  onEdit?: (broadcast: Broadcast) => void;
  onSend?: (broadcast: Broadcast) => void;
  onCancel?: (broadcast: Broadcast) => void;
  onDelete?: (broadcast: Broadcast) => void;
  onReport?: (broadcast: Broadcast) => void;
  loading?: boolean;
}

export function BroadcastDialog({
  open,
  onOpenChange,
  broadcast,
  onEdit,
  onSend,
  onCancel,
  onDelete,
  onReport,
  loading = false,
}: BroadcastDialogProps) {
  if (!open || !broadcast) return null;

  const status = STATUS_CONFIG[broadcast.status || "draft"] || STATUS_CONFIG.draft;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Campaign Details"
      description={`Broadcast campaign`}
    >
      <div className="space-y-6">
        {/* Campaign Info */}
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-semibold text-lg">
            {broadcast.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-text">{broadcast.name}</h3>
            <p className="text-text-muted">{broadcast.templateName}</p>
          </div>
          <Badge variant={status.variant} className="text-xs px-2 py-1">
            {status.label}
          </Badge>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Template</p>
            <p className="text-sm text-text">{broadcast.templateName}</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Audience</p>
            <p className="text-sm text-text">{broadcast.audience}</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Created</p>
            <p className="text-sm text-text">{broadcast.createdDate}</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Scheduled</p>
            <p className="text-sm text-text">
              {broadcast.scheduledDate || "Not scheduled"}
            </p>
          </div>
        </div>

        {/* Delivery Metrics */}
        <div className="border border-border rounded-lg bg-surface p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Delivery Metrics</h4>
            <Button variant="ghost" size="sm" onClick={() => onReport?.(broadcast)}>
              <FileText className="w-3 h-3 mr-1" /> View Report
            </Button>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-[10px] text-text-muted">Sent</p>
              <p className="text-sm font-bold text-text">{broadcast.sent}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-text-muted">Delivered</p>
              <p className="text-sm font-bold text-text">{broadcast.delivered}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-text-muted">Read</p>
              <p className="text-sm font-bold text-text">{broadcast.read}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-text-muted">Failed</p>
              <p className="text-sm font-bold text-text">{broadcast.failed}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-border/50">
          {broadcast.status === "draft" && (
            <>
              <Button variant="outline" size="sm" onClick={() => onEdit?.(broadcast)} disabled={loading}>
                <Edit3 className="w-3 h-3 mr-1" />
                Edit Draft
              </Button>
              <Button size="sm" onClick={() => onSend?.(broadcast)} disabled={loading}>
                <Send className="w-3 h-3 mr-1" />
                Send Now
              </Button>
              <Button variant="destructive" size="sm" onClick={() => onDelete?.(broadcast)} disabled={loading}>
                <Trash2 className="w-3 h-3 mr-1" />
                Delete
              </Button>
            </>
          )}
          {broadcast.status === "scheduled" && (
            <>
              <Button variant="outline" size="sm" onClick={() => onCancel?.(broadcast)} disabled={loading}>
                <X className="w-3 h-3 mr-1" />
                Cancel Campaign
              </Button>
            </>
          )}
          {(broadcast.status === "sent" || broadcast.status === "completed") && (
            <Button variant="outline" size="sm" onClick={() => onReport?.(broadcast)}>
              <FileText className="w-3 h-3 mr-1" />
              View Report
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
