"use client";

import { useState } from "react";
import {
  ChevronRight,
  Edit3,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Tag,
  User as UserIcon,
  Clock,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { Contact } from "@/types";

const STAGE_CONFIG: Record<string, { label: string; color: string }> = {
  new: { label: "New", color: "#64748B" },
  warm: { label: "Warm", color: "#f59e0b" },
  hot: { label: "Hot", color: "#ef4444" },
  converted: { label: "Converted", color: "#059669" },
  lost: { label: "Lost", color: "#9ca3af" },
};

interface ContactTableProps {
  contacts: Contact[];
  loading?: boolean;
  onSelect?: (contact: Contact) => void;
  onEdit?: (contact: Contact) => void;
  onDelete?: (contact: Contact) => void;
  onStageChange?: (contactId: string, stage: string) => void;
  selectedIds?: Set<string>;
  onSelectChange?: (id: string) => void;
  onSelectAll?: (checked: boolean) => void;
  onBulkStageChange?: (stage: string) => void;
}

const SOURCE_ICONS: Record<string, LucideIcon> = {
  Website: MapPin,
  "Facebook Ad": Phone,
  Referral: UserIcon,
  Instagram: Phone,
  "Google Search": Phone,
  LinkedIn: UserIcon,
};

export function ContactTable({
  contacts,
  loading,
  onSelect,
  onEdit,
  onDelete,
  onStageChange,
  selectedIds,
  onSelectChange,
  onSelectAll,
  onBulkStageChange,
}: ContactTableProps) {
  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 py-4 border-b border-border/50 last:border-0">
              <SkeletonCircle className="w-8 h-8" />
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

  if (contacts.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <Tag className="w-16 h-16 text-text-light mb-4" />
        <h3 className="text-lg font-semibold text-text mb-2">No contacts found</h3>
        <p className="text-text-muted max-w-xs mb-6">
          Try adjusting your filters or add a new contact.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-surface/50">
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted w-8">
              {selectedIds && (
                <input
                  type="checkbox"
                  checked={
                    selectedIds.size > 0 &&
                    selectedIds.size === contacts.length
                  }
                  onChange={(e) => onSelectAll?.(e.target.checked)}
                  className="w-4 h-4 rounded text-primary"
                />
              )}
            </th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Customer</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Phone</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Email</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Source</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Lead Stage</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Tags</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Last Activity</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Follow-up</th>
            <th className="text-right px-4 py-3 text-xs font-medium text-text-muted">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {contacts.map((contact) => {
            const stageName = contact.stage || "new";
            const stage = STAGE_CONFIG[stageName] || {
              label: stageName,
              color: "#64748B",
            };
            const tags = contact.tags || [];
            const isSelected = selectedIds?.has(contact.id);
            const SourceIcon = SOURCE_ICONS[contact.source || ""] || MapPin;

            return (
              <tr
                key={contact.id}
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
                      onChange={() => onSelectChange?.(contact.id)}
                      className="w-4 h-4 rounded text-primary"
                    />
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelect?.(contact)}>
                    <Avatar src={contact.avatar} alt={contact.name} className="w-8 h-8" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text truncate">{contact.name}</p>
                      <p className="text-xs text-text-muted">{contact.source}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-text-muted">
                  <Phone className="w-3 h-3 mr-1.5 text-text-light" />
                  {contact.phone}
                </td>
                <td className="px-4 py-3 text-text-muted">
                  <Mail className="w-3 h-3 mr-1.5 text-text-light" />
                  <span className="truncate block max-w-[150px]">{contact.email}</span>
                </td>
                <td className="px-4 py-3">
                  <SourceIcon className="w-3 h-3 mr-1.5 text-text-light" />
                  <span className="text-text-muted">{contact.source}</span>
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] px-2 py-1",
                      `bg-${stage.color}20 text-${stage.color}`,
                      `border-${stage.color}/20`
                    )}
                  >
                    {stage.label}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px] px-2 py-1">
                        {tag}
                      </Badge>
                    ))}
                    {tags.length > 3 && (
                      <span className="text-[10px] text-text-muted">+{tags.length - 3}</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-text-muted">
                  {contact.lastInteraction}
                </td>
                <td className="px-4 py-3 text-text-muted">
                  {contact.followUpDate || (
                    <span className="text-text-light">—</span>
                  )}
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
                        label: "Edit",
                        icon: <Edit3 className="w-4 h-4" />,
                        onClick: () => onEdit?.(contact),
                      },
                      {
                        label: "View Profile",
                        icon: <UserIcon className="w-4 h-4" />,
                        onClick: () => onSelect?.(contact),
                      },
                      {
                        separator: true,
                      },
                      {
                        label: "Update Stage",
                        icon: <Clock className="w-4 h-4" />,
                        onClick: () => {
                          // Handled by parent
                        },
                      },
                      {
                        separator: true,
                      },
                      {
                        label: "Delete",
                        icon: <Trash2 className="w-4 h-4 text-danger" />,
                        onClick: () => onDelete?.(contact),
                      },
                    ]}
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

function SkeletonCircle({ className }: { className?: string }) {
  return (
    <div className={cn("animate-skeleton rounded-full bg-surface h-8 w-8", className)} />
  );
}
