"use client";

import { useState } from "react";
import {
  Phone,
  Mail,
  Tag,
  User as UserIcon,
  Clock,
  Edit,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Conversation } from "@/types";

const STAGE_CONFIG: Record<string, { label: string; color: string }> = {
  new: { label: "New", color: "#64748B" },
  warm: { label: "Warm", color: "#f59e0b" },
  hot: { label: "Hot", color: "#ef4444" },
  converted: { label: "Converted", color: "#059669" },
  lost: { label: "Lost", color: "#9ca3af" },
};

interface CustomerDetailsProps {
  conversation: Conversation | null;
  onAssign?: (agentId: string) => void;
  onResolve?: () => void;
  onReopen?: () => void;
  onTakeOver?: () => void;
  onReturnToBot?: () => void;
  onUpdateStage?: (stage: string) => void;
  onUpdateTags?: (tags: string[]) => void;
  onUpdateNotes?: (notes: string) => void;
  loading?: boolean;
}

export function CustomerDetails({
  conversation,
  onAssign,
  onResolve,
  onReopen,
  onTakeOver,
  onReturnToBot,
  onUpdateStage,
  onUpdateTags,
  onUpdateNotes,
  loading = false,
}: CustomerDetailsProps) {
  const [editNotes, setEditNotes] = useState(false);
  const [notesText, setNotesText] = useState("");

  if (!conversation) {
    return (
      <div className="h-full flex flex-col p-6 text-center">
        <Users2Icon className="w-16 h-16 text-text-light mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-text mb-2">No conversation selected</h3>
        <p className="text-text-muted max-w-xs mx-auto">
          Select a conversation from the list to view customer details.
        </p>
      </div>
    );
  }

  const stageName = conversation.leadStage || "new";
  const stage = STAGE_CONFIG[stageName] || {
    label: stageName,
    color: "#64748B",
  };

  return (
    <div className="h-full flex flex-col border-l border-border bg-surface">
      {/* Header */}
      <div className="p-5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-semibold">
            {conversation.contactName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-text">{conversation.contactName}</h3>
            <p className="text-xs text-text-muted">{conversation.phone}</p>
          </div>
        </div>
        <div className="flex gap-1">
          {conversation.status === "resolved" && (
            <Button variant="outline" size="sm" onClick={onReopen} disabled={loading}>
              Reopen
            </Button>
          )}
          {conversation.status !== "resolved" && (
            <Button variant="outline" size="sm" onClick={onResolve} disabled={loading}>
              Resolve
            </Button>
          )}
        </div>
      </div>

      {/* Customer Info */}
      <div className="p-5 space-y-5">
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Customer Information</h4>
          <div className="space-y-2.5">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-text-muted shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-text">{conversation.phone}</p>
                <p className="text-[10px] text-text-muted">WhatsApp</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-text-muted shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-text">{conversation.contactName.toLowerCase().replace(" ", ".")}@example.com</p>
                <p className="text-[10px] text-text-muted">Email</p>
              </div>
            </div>
          </div>
        </div>

        {/* Lead Stage */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Lead Stage</h4>
          <Select
            defaultValue={conversation.leadStage}
            onValueChange={(val) => onUpdateStage?.(val)}
            className="w-full"
            disabled={loading}
          >
            <Select.Item value="new">New</Select.Item>
            <Select.Item value="warm">Warm</Select.Item>
            <Select.Item value="hot">Hot</Select.Item>
            <Select.Item value="converted">Converted</Select.Item>
            <Select.Item value="lost">Lost</Select.Item>
          </Select>
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: stage.color }}
            />
            <span className="text-xs font-medium text-text">{stage.label}</span>
          </div>
        </div>

        {/* Assignment */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Assignment</h4>
          <div className="flex items-center gap-3">
            <UserIcon className="w-4 h-4 text-text-muted shrink-0" />
            <div>
              <p className="text-sm text-text">Sarah Chen (You)</p>
              <p className="text-[10px] text-text-muted">Assigned agent</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => onAssign?.("1")} disabled={loading} className="w-full">
            Change Assignment
          </Button>
        </div>

        {/* Automation Status */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Automation</h4>
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">Bot handling</span>
            <span
              className={cn(
                "w-2 h-2 rounded-full",
                conversation.status === "bot" ? "bg-success" : "bg-text-muted"
              )}
            />
          </div>
          <div className="flex gap-1">
            {conversation.status === "bot" ? (
              <Button variant="outline" size="sm" onClick={onTakeOver} disabled={loading} className="flex-1">
                Take Over
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={onReturnToBot} disabled={loading} className="flex-1">
                Return to Bot
              </Button>
            )}
          </div>
        </div>

        {/* Tags */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Tags</h4>
          <div className="flex gap-2 flex-wrap">
            {["VIP", "Interested", "Hot Lead"].map((tag) => (
              <Badge key={tag} variant="outline" className="text-[10px] px-2 py-1">
                {tag}
              </Badge>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={() => {}} disabled={loading} className="w-full">
            Edit Tags
          </Button>
        </div>

        {/* Notes */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider flex items-center gap-2">
            Notes
            {editNotes ? (
              <button
                onClick={() => { setEditNotes(false); setNotesText(""); }}
                className="p-1 hover:text-text transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            ) : (
              <button
                onClick={() => { setEditNotes(true); setNotesText(""); }}
                className="p-1 hover:text-primary transition-colors"
                aria-label="Edit notes"
              >
                <Edit className="w-3 h-3" />
              </button>
            )}
          </h4>
          {editNotes ? (
            <div className="space-y-2">
              <textarea
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                className="w-full min-h-[80px] rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-border-focus"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => { setEditNotes(false); setNotesText(""); }}>
                  Cancel
                </Button>
                <Button size="sm" onClick={() => {
                  onUpdateNotes?.(notesText);
                  setEditNotes(false);
                }}>
                  Save
                </Button>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-surface/50 border border-border/50 text-sm text-text-muted">
              {"No notes yet. Click edit to add notes."}
            </div>
          )}
        </div>

        {/* Follow-up */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Follow-up</h4>
          <div className="flex items-center gap-3">
            <Clock className="w-4 h-4 text-text-muted shrink-0" />
            <div>
              <p className="text-sm text-text">Tomorrow, 10:00 AM</p>
              <p className="text-[10px] text-text-muted">Scheduled follow-up</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => {}} disabled={loading} className="w-full">
            Set Follow-up
          </Button>
        </div>
      </div>
    </div>
  );
}

function Users2Icon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
