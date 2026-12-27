"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
    | "default"
    | "secondary"
    | "destructive"
    | "outline"
    | "success"
    | "warning"
    | "info";
  size?: "default" | "sm";
}

const variants = {
  default: "bg-primary text-white",
  secondary: "bg-secondary text-white",
  destructive: "bg-danger text-white",
  outline: "border border-border bg-background text-text",
  success: "bg-success-soft text-success-text border border-success/20",
  warning: "bg-warning-soft text-warning-text border border-warning/20",
  info: "bg-info-soft text-info-text border border-info/20",
};

const sizes = {
  default: "px-2.5 py-0.5 text-xs font-semibold",
  sm: "px-2 py-0.5 text-[10px] font-semibold",
};

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-full border",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
);
Badge.displayName = "Badge";

export { Badge };
