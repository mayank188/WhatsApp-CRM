"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface TooltipProps {
  content: string;
  children: React.ReactNode;
  className?: string;
}

export function Tooltip({ content, children, className }: TooltipProps) {
  return (
    <span className="relative group inline-block">
      {children}
      <span className={cn(
        "absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block",
        "rounded-md bg-text text-background text-xs px-2 py-1 whitespace-nowrap shadow-md z-[700]",
        className,
      )}>
        {content}
      </span>
    </span>
  );
}
