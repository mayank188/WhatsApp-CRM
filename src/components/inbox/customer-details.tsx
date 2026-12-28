"use client";

import { useEffect, useState } from "react";
import { Phone, Tag, Edit, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  onResolve,
  onReopen,
  onTakeOver,
  onReturnToBot,
  onUpdateStage,
  onUpdateNotes,
  loading = false,
}: CustomerDetailsProps) {
  const [editNotes, setEditNotes] = useState(false);
  const [notesText, setNotesText] = useState("");

  useEffect(() => {
    setNotesText(conversation?.notes ?? "");
    setEditNotes(false);
  }, [conversation?.id, conversation?.notes]);

  if (!conversation) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center">
        <h3 className="text-sm font-semibold text-text mb-2">Contact details</h3>
        <p className="text-sm text-text-muted">Select a conversation to see its contact information.</p>
      </div>
    );
  }

  const stageName = conversation.leadStage || "new";
  const stage = STAGE_CONFIG[stageName] || { label: stageName, color: "#64748B" };

  return (
    <div className="h-full flex flex-col bg-surface">
      <div className="border-b border-border px-5 py-5 text-center">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
          {conversation.contactName.slice(0, 1).toUpperCase()}
        </div>
        <h3 className="font-semibold text-text">{conversation.contactName}</h3>
        {conversation.phone ? (
          <p className="mt-1 text-xs text-text-muted">{conversation.phone}</p>
        ) : (
          <p className="mt-1 text-xs text-text-muted">Phone number not available</p>
        )}
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-5">
        <section className="space-y-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Contact</h4>
          <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-3">
            <Phone className="h-4 w-4 shrink-0 text-text-muted" />
            <div className="min-w-0">
              <p className="text-sm text-text">{conversation.phone || "No phone number saved"}</p>
              <p className="text-[11px] text-text-muted">WhatsApp number</p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Lead stage</h4>
          <Select
            value={stageName}
            onValueChange={(value) => onUpdateStage?.(value)}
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
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: stage.color }} />
            <span className="text-xs font-medium text-text">{stage.label}</span>
          </div>
        </section>

        <section className="space-y-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Conversation handling</h4>
          <div className="flex items-center justify-between rounded-lg border border-border bg-background p-3">
            <span className="text-sm text-text">Automation</span>
            <Badge variant={conversation.status === "bot" ? "warning" : "secondary"}>
              {conversation.status === "bot" ? "Bot" : conversation.status === "human" ? "Human" : "Standard"}
            </Badge>
          </div>
          <div className="flex gap-2">
            {conversation.status === "bot" ? (
              <Button variant="outline" size="sm" onClick={onTakeOver} disabled={loading} className="flex-1">Take over</Button>
            ) : (
              <Button variant="outline" size="sm" onClick={onReturnToBot} disabled={loading} className="flex-1">Return to bot</Button>
            )}
            {conversation.status === "resolved" ? (
              <Button variant="outline" size="sm" onClick={onReopen} disabled={loading} className="flex-1">Reopen</Button>
            ) : (
              <Button variant="outline" size="sm" onClick={onResolve} disabled={loading} className="flex-1">Resolve</Button>
            )}
          </div>
        </section>

        <section className="space-y-3">
          <h4 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            <Tag className="h-3.5 w-3.5" /> Tags
          </h4>
          {conversation.tags?.length ? (
            <div className="flex flex-wrap gap-2">
              {conversation.tags.map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}
            </div>
          ) : (
            <p className="text-xs text-text-muted">No tags have been added to this contact.</p>
          )}
        </section>

        <section className="space-y-3">
          <h4 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Notes
            {editNotes ? (
              <button onClick={() => { setEditNotes(false); setNotesText(conversation.notes ?? ""); }} className="rounded p-1 hover:text-text" aria-label="Cancel editing notes"><X className="h-3 w-3" /></button>
            ) : (
              <button onClick={() => setEditNotes(true)} className="rounded p-1 hover:text-primary" aria-label="Edit notes"><Edit className="h-3 w-3" /></button>
            )}
          </h4>
          {editNotes ? (
            <div className="space-y-2">
              <textarea
                aria-label="Contact notes"
                value={notesText}
                onChange={(event) => setNotesText(event.target.value)}
                className="min-h-24 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => { setEditNotes(false); setNotesText(conversation.notes ?? ""); }}>Cancel</Button>
                <Button size="sm" disabled={loading} onClick={() => { onUpdateNotes?.(notesText); setEditNotes(false); }}>Save notes</Button>
              </div>
            </div>
          ) : (
            <p className={cn("rounded-lg border border-border bg-background p-3 text-sm", conversation.notes ? "text-text" : "text-text-muted")}>
              {conversation.notes || "No notes saved for this contact."}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
