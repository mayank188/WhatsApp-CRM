"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error = false, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          "flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm transition-colors duration-150",
          "placeholder:text-text-light",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error
            ? "border-danger text-danger focus:outline-none focus:ring-1 focus:ring-danger"
            : "border-border text-text focus:outline-none focus:ring-1 focus:ring-border-focus",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
export { Input };
