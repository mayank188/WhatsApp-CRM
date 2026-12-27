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
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { Template } from "@/types";

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "success" | "warning" | "info" }> = {
  approved: { label: "Approved", variant: "success" },
  pending: { label: "Pending", variant: "warning" },
  rejected: { label: "Rejected", variant: "destructive" },
  draft: { label: "Draft", variant: "secondary" },
};

interface TemplateTableProps {
  templates: Template[];
  loading?: boolean;
  onView?: (template: Template) => void;
  onEdit?: (template: Template) => void;
  onDelete?: (template: Template) => void;
  onSubmit?: (template: Template) => void;
  selectedIds?: Set<string>;
  onSelectChange?: (id: string) => void;
  onSelectAll?: (checked: boolean) => void;
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Marketing: Send,
  Utility: Clock,
  Authentication: FileText,
};

export function TemplateTable({
  templates,
  loading,
  onView,
  onEdit,
  onDelete,
  onSubmit,
  selectedIds,
  onSelectChange,
  onSelectAll,
}: TemplateTableProps) {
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

  if (templates.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <FileText className="w-16 h-16 text-text-light mb-4" />
        <h3 className="text-lg font-semibold text-text mb-2">No templates found</h3>
        <p className="text-text-muted max-w-xs mb-6">
          Try adjusting your filters or create a new template.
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
                    selectedIds.size === templates.length
                  }
                  onChange={(e) => onSelectAll?.(e.target.checked)}
                  className="w-4 h-4 rounded text-primary"
                />
              )}
            </th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Template Name</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Category</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Language</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Status</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Last Updated</th>
            <th className="text-right px-4 py-3 text-xs font-medium text-text-muted">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {templates.map((template) => {
            const status = STATUS_CONFIG[template.status || "draft"] || STATUS_CONFIG.draft;
            const isSelected = selectedIds?.has(template.id);
            const CategoryIcon = CATEGORY_ICONS[template.category || ""] || FileText;

            return (
              <tr
                key={template.id}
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
                      onChange={() => onSelectChange?.(template.id)}
                      className="w-4 h-4 rounded text-primary"
                    />
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3 cursor-pointer" onClick={() => onView?.(template)}>
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                      {template.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text truncate">{template.name}</p>
                      <p className="text-xs text-text-muted">{template.category}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <CategoryIcon className="w-3 h-3 mr-1.5 text-text-light" />
                  <span className="text-text-muted">{template.category}</span>
                </td>
                <td className="px-4 py-3 text-text-muted">{template.language}</td>
                <td className="px-4 py-3">
                  <Badge variant={status.variant} className="text-[10px] px-2 py-1">
                    {status.label}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-text-muted">{template.lastUpdated}</td>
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
                        label: "View",
                        icon: <FileText className="w-4 h-4" />,
                        onClick: () => onView?.(template),
                      },
                      {
                        label: "Edit",
                        icon: <Edit3 className="w-4 h-4" />,
                        onClick: () => onEdit?.(template),
                      },
                      ...(template.status !== "approved"
                        ? [{
                            label: "Submit for Approval",
                            icon: <Send className="w-4 h-4" />,
                            onClick: () => onSubmit?.(template),
                          }]
                        : []),
                      {
                        separator: true,
                      },
                      {
                        label: "Delete",
                        icon: <Trash2 className="w-4 h-4 text-danger" />,
                        onClick: () => onDelete?.(template),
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
