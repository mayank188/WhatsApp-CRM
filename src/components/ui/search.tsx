"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

export interface SearchFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onSearch?: (value: string) => void;
}

export function SearchField({ className, onSearch, ...props }: SearchFieldProps) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" />
      <input
        type="text"
        className={cn(
          "flex h-10 w-full rounded-md border border-border bg-background pl-10 pr-3 py-2 text-sm text-text placeholder:text-text-light focus:outline-none focus:ring-1 focus:ring-border-focus transition-colors",
          className,
        )}
        onChange={(e) => onSearch?.(e.target.value)}
        {...props}
      />
    </div>
  );
}
