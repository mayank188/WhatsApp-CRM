"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";
import { useToast, type Toast } from "./use-toast";

interface ToastProps extends Omit<Toast, "id"> {
  onDismiss?: () => void;
  className?: string;
}

const ToastComponent = ({
  title,
  description,
  variant = "default",
  className,
  ...props
}: ToastProps) => {
  const icons: Record<string, React.ReactNode> = {
    default: <Info className="w-4 h-4" />,
    destructive: <AlertCircle className="w-4 h-4" />,
    success: <CheckCircle2 className="w-4 h-4" />,
  };

  const variantClasses: Record<string, string> = {
    default: "bg-primary text-white",
    destructive: "bg-danger text-white",
    success: "bg-success text-white",
  };

  const Icon = icons[variant] || icons.default;
  const vc = variantClasses[variant] || variantClasses.default;

  return (
    <div
      className={cn(
        "flex items-start gap-3 p-4 rounded-lg border shadow-lg animate-in fade-in slide-in-from-right-2 duration-200",
        vc,
        className,
      )}
      {...props}
    >
      <div className="w-5 h-5 flex-shrink-0">{Icon}</div>
      <div>
        <h4 className="font-semibold text-sm">{title}</h4>
        {description && <p className="text-sm opacity-90">{description}</p>}
      </div>
    </div>
  );
};

export function ToastContainer() {
  const { toasts } = useToast();

  return (
    <div className="fixed top-4 right-4 z-[800] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto w-full max-w-sm">
          <ToastComponent key={toast.id} {...toast} />
        </div>
      ))}
    </div>
  );
}
