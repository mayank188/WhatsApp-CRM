"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  asChild?: boolean;
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      asChild = false,
      loading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const variants = {
      default:
        "bg-primary text-white hover:bg-primary-hover hover:shadow-sm active:scale-[0.98] transition-colors transition-transform",
      secondary:
        "bg-secondary text-white hover:bg-secondary-hover hover:shadow-sm active:scale-[0.98] transition-colors transition-transform",
      destructive:
        "bg-danger text-white hover:bg-danger-hover active:scale-[0.98] transition-colors transition-transform",
      outline:
        "border border-border bg-surface hover:bg-surface-hover hover:border-border-focus active:scale-[0.98] transition-colors transition-transform",
      ghost:
        "hover:bg-surface-hover active:scale-[0.98] transition-colors transition-transform",
      link:
        "text-primary underline-offset-4 hover:underline shadow-none active:scale-[0.98] transition-colors",
    };

    const sizes = {
      default: "h-10 px-4 py-2 text-sm font-medium",
      sm: "h-8 px-3 text-xs font-medium",
      lg: "h-11 px-8 text-sm font-medium",
      icon: "h-10 w-10",
    };

    if (asChild) {
      const child = children as React.ReactElement<any>;
      return React.cloneElement(child, {
        className: cn(
          "inline-flex items-center justify-center rounded-md gap-2 whitespace-nowrap transition-all duration-150 ease-in-out",
          variants[variant],
          sizes[size],
          loading && "opacity-70 cursor-not-allowed",
          disabled && "opacity-50 cursor-not-allowed",
          className,
          (child.props as any).className,
        ),
        disabled: disabled || loading,
        ...props,
      });
    }

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-md gap-2 whitespace-nowrap transition-all duration-150 ease-in-out",
          variants[variant],
          sizes[size],
          loading && "opacity-70 cursor-not-allowed",
          disabled && "opacity-50 cursor-not-allowed",
          className,
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
export { Button };
