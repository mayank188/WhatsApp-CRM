"use client";

import { useState } from "react";
import { FileText, Clock, CheckCircle2, X, AlertCircle, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { BroadcastReport } from "@/lib/services/broadcasts";

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "success" | "warning" | "info" }> = {
  draft: { label: "Draft", variant: "secondary" },
  scheduled: { label: "Scheduled", variant: "warning" },
  sent: { label: "Sent", variant: "success" },
  completed: { label: "Completed", variant: "secondary" },
  cancelled: { label: "Cancelled", variant: "destructive" },
};

interface CampaignReportProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  broadcast?: any;
  loading?: boolean;
}

export function CampaignReport({
  open,
  onOpenChange,
  broadcast,
  loading = false,
}: CampaignReportProps) {
  const [report, setReport] = useState<BroadcastReport | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  if (!open || !broadcast) return null;

  const status = STATUS_CONFIG[broadcast.status] || STATUS_CONFIG.draft;
  const deliveryRate = broadcast.sent > 0
    ? ((broadcast.delivered / broadcast.sent) * 100).toFixed(1)
    : "0.0";
  const readRate = broadcast.delivered > 0
    ? ((broadcast.read / broadcast.delivered) * 100).toFixed(1)
    : "0.0";
  const failureRate = broadcast.sent > 0
    ? ((broadcast.failed / broadcast.sent) * 100).toFixed(1)
    : "0.0";

  if (loading) {
    return (
      <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <div className="bg-surface rounded-xl shadow-2xl w-full max-w-md p-6">
          <div className="flex flex-col items-center justify-center h-64">
            <div className="h-8 w-32 rounded-md bg-surface animate-skeleton mb-4" />
            <div className="h-4 w-full rounded-md bg-surface animate-skeleton" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)}>
      <div
        className="bg-surface rounded-2xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-border bg-surface/50">
          <h3 className="text-lg font-semibold text-text">Campaign Report</h3>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Broadcast Info */}
          <div className="space-y-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-semibold text-lg">
                {broadcast.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text truncate">{broadcast.name}</p>
                <p className="text-xs text-text-muted">
                  {broadcast.templateName || "Template"} • {broadcast.audience || "All contacts"}
                </p>
              </div>
              <Badge variant={status.variant} className="text-xs px-2 py-1">
                {status.label}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-xs text-text-muted">
              <span>Created: {broadcast.createdDate}</span>
              {broadcast.scheduledDate && (
                <span>Scheduled: {broadcast.scheduledDate}</span>
              )}
            </div>
          </div>

          {/* Delivery Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <MetricCard
              title="Sent"
              value={broadcast.sent}
              icon={FileText}
              variant="info"
            />
            <MetricCard
              title="Delivered"
              value={broadcast.delivered}
              icon={CheckCircle2}
              variant="success"
              subtitle={`${deliveryRate}% delivery rate`}
            />
            <MetricCard
              title="Read"
              value={broadcast.read}
              icon={Clock}
              variant="info"
              subtitle={`${readRate}% read rate`}
            />
            <MetricCard
              title="Failed"
              value={broadcast.failed}
              icon={AlertCircle}
              variant="destructive"
              subtitle={`${failureRate}% failure rate`}
            />
          </div>

          {/* Progress Visualization */}
          <div className="space-y-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-text-muted">Delivery Progress</span>
              <span className="text-xs font-medium text-text">{broadcast.sent > 0 ? deliveryRate : "0"}%</span>
            </div>
            <div className="w-full bg-surface/50 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, parseFloat(deliveryRate))}%` }}
              />
            </div>
          </div>

          {/* Breakdown Table */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Message Status Breakdown</h4>
            <div className="divide-y divide-border/50">
              <MetricRow label="Sent" value={broadcast.sent} percentage={deliveryRate} icon={FileText} variant="info" />
              <MetricRow label="Delivered" value={broadcast.delivered} percentage={deliveryRate} icon={CheckCircle2} variant="success" />
              <MetricRow label="Read" value={broadcast.read} percentage={readRate} icon={Clock} variant="info" />
              <MetricRow label="Failed" value={broadcast.failed} percentage={failureRate} icon={AlertCircle} variant="destructive" />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-border/50 p-4 bg-surface/50 flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setRefreshing(true);
              setTimeout(() => {
                setRefreshing(false);
              }, 1000);
            }}
            disabled={refreshing}
          >
            {refreshing ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Refreshing...
              </>
            ) : (
              <>
                <FileText className="w-3 h-3 mr-1" />
                Refresh
              </>
            )}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  variant: "info" | "success" | "destructive";
  subtitle?: string;
}

const IconColors: Record<string, string> = {
  info: "text-info",
  success: "text-success",
  destructive: "text-danger",
};

const IconBgColors: Record<string, string> = {
  info: "bg-info/10",
  success: "bg-success/10",
  destructive: "bg-danger/10",
};

function MetricCard({ title, value, icon, variant, subtitle }: MetricCardProps) {
  const Icon = icon;
  return (
    <Card className="p-4">
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-text-muted">{title}</p>
            <p className="text-lg font-bold text-text">{value}</p>
            {subtitle && <p className="text-[10px] text-text-muted">{subtitle}</p>}
          </div>
          <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", IconBgColors[variant])}>
            <Icon className={cn("w-4 h-4", IconColors[variant])} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface MetricRowProps {
  label: string;
  value: number;
  percentage: string;
  icon: LucideIcon;
  variant: "info" | "success" | "destructive";
}

function MetricRow({ label, value, percentage, icon, variant }: MetricRowProps) {
  const Icon = icon;
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-2">
        <Icon className="w-3 h-3 text-text-light" />
        <span className="text-sm text-text">{label}</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <span className="text-text font-medium">{value}</span>
        <span className="text-text-muted">{percentage}%</span>
      </div>
    </div>
  );
}
