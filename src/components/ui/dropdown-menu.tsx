"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface DropdownMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: React.ReactNode;
  items: Array<{ label?: string; icon?: React.ReactNode; onClick?: () => void; separator?: boolean }>;
  className?: string;
}

export function DropdownMenu({ open, onOpenChange, items, className }: DropdownMenuProps) {
  if (!open) return null;
  return (
    <div className={cn("absolute right-0 mt-2 w-48 rounded-lg border border-border bg-background shadow-lg py-1 z-[600]", className)}>
      {items.map((item, i) =>
        item.separator ? (
          <div key={i} className="my-1 border-t border-border" />
        ) : (
          <button
            key={i}
            onClick={() => { item.onClick?.(); onOpenChange(false); }}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-text-muted hover:bg-surface-hover hover:text-text transition-colors"
          >
            {item.icon}
            {item.label}
          </button>
        ),
      )}
    </div>
  );
}
