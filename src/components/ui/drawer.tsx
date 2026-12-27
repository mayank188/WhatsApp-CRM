"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  title?: string;
  side?: "left" | "right";
  width?: string;
  className?: string;
}

export function Drawer({
  open,
  onOpenChange,
  children,
  title,
  side = "right",
  width = "w-80",
  className,
}: DrawerProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[500]">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <div className={cn(
        "fixed top-0 h-full max-w-[90vw] bg-background border-l border-border shadow-xl transition-transform",
        width,
        side === "right" ? "right-0" : "left-0",
        className,
      )}>
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-4 top-4 rounded-md p-1 text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="p-6 overflow-y-auto h-full">
          {title && <h2 className="text-lg font-semibold text-text mb-4">{title}</h2>}
          {children}
        </div>
      </div>
    </div>
  );
}
