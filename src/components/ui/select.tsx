"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
  onValueChange?: (value: string) => void;
}

interface SelectItemProps extends React.HTMLAttributes<HTMLOptionElement> {
  value: string;
  disabled?: boolean;
}

interface SelectPlaceholderProps extends React.HTMLAttributes<HTMLOptionElement> {
  children: React.ReactNode;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error = false, children, onValueChange, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      onValueChange?.(e.target.value);
    };

    return (
      <select
        ref={ref}
        onChange={handleChange}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-md border bg-background px-3 py-2 text-sm transition-colors duration-150",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error
            ? "border-danger text-danger focus:outline-none focus:ring-1 focus:ring-danger"
            : "border-border text-text focus:outline-none focus:ring-1 focus:ring-border-focus",
          className,
        )}
        {...props}
      >
        {children}
      </select>
    );
  },
);

const SelectItem = React.forwardRef<HTMLOptionElement, SelectItemProps>(
  ({ value, disabled, children, ...props }, ref) => (
    <option ref={ref} value={value} disabled={disabled} {...props}>
      {children}
    </option>
  ),
);

const SelectPlaceholder = React.forwardRef<HTMLOptionElement, SelectPlaceholderProps>(
  ({ children, ...props }, ref) => (
    <option ref={ref} disabled hidden value="" {...props}>
      {children}
    </option>
  ),
);

type SelectWithStatic = typeof Select & {
  Item: typeof SelectItem;
  Placeholder: typeof SelectPlaceholder;
};

const SelectWithStatic = Select as SelectWithStatic;
SelectWithStatic.Item = SelectItem;
SelectWithStatic.Placeholder = SelectPlaceholder;

export { SelectWithStatic as Select, SelectItem, SelectPlaceholder };
