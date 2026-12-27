"use client";

import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TemplatePreviewProps {
  name: string;
  category: string;
  language: string;
  headerType: "text" | "media" | "none";
  headerContent?: string;
  body: string;
  footer?: string;
  buttons: Array<{ type: "quick_reply" | "call_to_action"; text: string; payload?: string; url?: string }>;
}

interface TemplatePreviewProps {
  name: string;
  category: string;
  language: string;
  headerType: "text" | "media" | "none";
  headerContent?: string;
  body: string;
  footer?: string;
  buttons: Array<{ type: "quick_reply" | "call_to_action"; text: string; payload?: string; url?: string }>;
}

export function TemplatePreview({
  name,
  category,
  language,
  headerType,
  headerContent,
  body,
  footer,
  buttons,
}: TemplatePreviewProps) {
  // Extract variables like {{1}}, {{2}} from body for display
  const variables = useMemo(() => {
    const matches = body.match(/\{\{\d+\}\}/g) || [];
    return [...new Set(matches)];
  }, [body]);

  const renderBody = useMemo(() => {
    // Replace {{1}}, {{2}} etc with highlighted placeholder spans
    return body.replace(/\{\{(\d+)\}\}/g, (match, num) => {
      return `<span class="variable-placeholder">&#123;&#123;${num}&#125;&#125;</span>`;
    });
  }, [body]);

  return (
    <div className="flex flex-col h-full border border-border rounded-xl bg-surface shadow-sm overflow-hidden">
      {/* WhatsApp-style header */}
      <div className="bg-primary text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white font-medium">
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="text-sm font-semibold">{name}</div>
            <div className="text-xs text-white/70">{category} • {language}</div>
          </div>
        </div>
        <Badge variant="default" className="text-xs px-2 py-1">
          Preview
        </Badge>
      </div>

      {/* Message content area */}
      <div className="flex-1 p-4 bg-surface overflow-y-auto">
        {/* Header */}
        {headerType === "text" && headerContent && (
          <div className="flex items-start gap-3 mb-3">
            <div className="w-2 h-2 rounded-full bg-text-light shrink-0 mt-1" />
            <div className="max-w-[80%] rounded-xl bg-surface border border-border p-3 text-sm text-text break-words">
              {headerContent}
            </div>
          </div>
        )}
        {headerType === "media" && (
          <div className="flex items-start gap-3 mb-3">
            <div className="w-2 h-2 rounded-full bg-text-light shrink-0 mt-1" />
            <div className="w-40 h-24 rounded-xl bg-surface/50 border border-border/50 flex items-center justify-center text-text-light">
              <span className="text-xs">Media Header</span>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex items-start gap-3 mb-3">
          <div className="w-2 h-2 rounded-full bg-text-light shrink-0 mt-1" />
          <div className="max-w-[80%] rounded-xl bg-white border border-border p-3 text-sm text-text break-words relative">
            <div
              className="absolute -top-2 left-2 bg-white px-1 text-[10px] font-medium text-text-muted"
              style={{ zIndex: 10 }}
            >
              Body
            </div>
            <div
              className="prose prose-sm max-w-none text-inherit"
              dangerouslySetInnerHTML={{ __html: renderBody }}
            />
            {variables.length > 0 && (
              <div className="absolute -bottom-6 left-2 bg-surface/90 border border-border/50 rounded px-1.5 py-0.5 text-[9px] font-medium text-text-muted z-10">
                Variables: {variables.join(", ")}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        {footer && (
          <div className="flex items-start gap-3 mt-3">
            <div className="w-2 h-2 rounded-full bg-text-light shrink-0 mt-1" />
            <div className="max-w-[80%] rounded-xl bg-surface/50 border border-border/50 p-3 text-xs text-text-muted">
              {footer}
            </div>
          </div>
        )}

        {/* Buttons */}
        {buttons.length > 0 && (
          <div className="mt-4">
            <div className="flex gap-2">
              {buttons.map((btn, idx) => (
                <button
                  key={idx}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg border border-primary text-primary text-xs font-medium",
                    btn.type === "call_to_action"
                      ? "bg-primary/5"
                      : "bg-surface hover:bg-surface-hover",
                  "transition-colors"
                  )}
                >
                  {btn.type === "call_to_action" && (
                    <span className="w-3 h-3 rounded-full bg-primary flex items-center justify-center text-[9px] text-white">
                      →
                    </span>
                  )}
                  {btn.text}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Variables legend */}
      {variables.length > 0 && (
        <div className="px-4 py-2 bg-surface/50 border-t border-border/50">
          <p className="text-[10px] text-text-muted">
            Use {variables.join(", ")} as variable placeholders in your message body.
          </p>
        </div>
      )}
    </div>
  );
}
