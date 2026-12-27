"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface TabsProps {
  value: string;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export function Tabs({ value, onValueChange, children, className }: TabsProps) {
  return (
    <div className={cn("w-full", className)} data-value={value}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<any>, { value, onValueChange })
          : child,
      )}
    </div>
  );
}

export function TabsList({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("inline-flex items-center justify-center rounded-lg bg-surface p-1 gap-1", className)} {...props} />;
}

export function TabsTrigger({ value: triggerValue, value: currentValue, onValueChange, className, children, ...props }: any) {
  const isActive = triggerValue === currentValue;
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all",
        isActive ? "bg-background text-text shadow-sm" : "text-text-muted hover:text-text",
        className,
      )}
      onClick={() => onValueChange?.(triggerValue)}
      {...props}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value: contentValue, value: currentValue, className, children, ...props }: any) {
  if (contentValue !== currentValue) return null;
  return <div className={cn("mt-2", className)} {...props}>{children}</div>;
}
