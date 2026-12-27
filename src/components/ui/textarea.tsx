"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error = false, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[80px] w-full rounded-md border bg-background px-3 py-2 text-sm transition-colors duration-150 resize-y",
        "placeholder:text-text-light",
        "disabled:cursor-not-allowed disabled:opacity-50",
        error
          ? "border-danger text-danger focus:outline-none focus:ring-1 focus:ring-danger"
          : "border-border text-text focus:outline-none focus:ring-1 focus:ring-border-focus",
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
export { Textarea };
