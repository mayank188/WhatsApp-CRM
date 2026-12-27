"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import {
  Search,
  Filter,
  Plus,
  RefreshCw,
  FileText,
  Clock,
  Calendar,
  CheckCircle2,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  getBroadcasts,
  createBroadcast,
  updateBroadcast,
  deleteBroadcast,
  sendBroadcast,
  cancelBroadcast,
  getBroadcastReport,
  getApprovedTemplates,
  previewAudience,
  getBroadcastStats,
  type BroadcastListParams,
  type BroadcastFilters,
  type CreateBroadcastInput,
} from "@/lib/services/broadcasts";
import { BroadcastList } from "@/components/broadcasts/broadcast-list";
import { BroadcastWizard } from "@/components/broadcasts/broadcast-wizard";
import { BroadcastDialog } from "@/components/broadcasts/broadcast-dialog";
import { CampaignReport } from "@/components/broadcasts/campaign-report";
import type { Broadcast } from "@/types";
import { ToastContainer } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "scheduled", label: "Scheduled" },
  { value: "sent", label: "Sent" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "all", label: "All" },
];

export default function BroadcastsPage() {
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filters, setFilters] = useState<Record<string, string | null>>({});
  const [sort, setSort] = useState<{ field: string; direction: "asc" | "desc" }>({
    field: "createdDate",
    direction: "desc",
  });
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [wizardOpen, setWizardOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [selectedBroadcast, setSelectedBroadcast] = useState<Broadcast | null>(null);
  const [reportBroadcast, setReportBroadcast] = useState<Broadcast | null>(null);
  const [templates, setTemplates] = useState<any[]>([]);
  const [stats, setStats] = useState<{
    total: number;
    draft: number;
    scheduled: number;
    sent: number;
    completed: number;
  }>({ total: 0, draft: 0, scheduled: 0, sent: 0, completed: 0 });
  const { toast } = useToast();

  const fetchBroadcasts = useCallback(async () => {
    setLoading(true);
    try {
      const params: BroadcastListParams = {
        page,
        pageSize,
        filters: filters as unknown as BroadcastFilters,
        sort: sort as { field: "createdDate" | "name" | "status" | "sent" | "delivered"; direction: "asc" | "desc" },
      };
      const data = await getBroadcasts(params);
      setBroadcasts(data.broadcasts);
      setTotal(data.total);
      setPage(data.page);
      setPageSize(data.pageSize);
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to load broadcasts" });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, filters, sort, toast]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await getBroadcastStats();
      setStats(data);
    } catch {
      // Stats optional
    }
  }, [toast]);

  const fetchTemplates = useCallback(async () => {
    try {
      const data = await getApprovedTemplates();
      setTemplates(data);
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to load templates" });
    }
  }, [toast]);

  useEffect(() => {
    fetchBroadcasts();
    fetchStats();
    fetchTemplates();
  }, [fetchBroadcasts, fetchStats, fetchTemplates]);

  const handleFilterChange = (key: string, value: string | null) => {
    setFilters((prev) => {
      if (value === null || value === "") {
        const { [key]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [key]: value };
    });
    setPage(1);
  };

  const handleSortChange = (field: string) => {
    setSort((prev) => ({
      field,
      direction: prev.field === field && prev.direction === "asc" ? "desc" : "asc",
    } as { field: string; direction: "asc" | "desc" }));
  };

  const handleCreateBroadcast = () => {
    setWizardOpen(true);
  };

  const handleEditBroadcast = (broadcast: Broadcast) => {
    if (broadcast.status !== "draft") {
      toast({ title: "Cannot Edit", description: "Only draft campaigns can be edited" });
      return;
    }
    setSelectedBroadcast(broadcast);
    setWizardOpen(true);
  };

  const handleViewBroadcast = (broadcast: Broadcast) => {
    setSelectedBroadcast(broadcast);
    setDialogOpen(true);
  };

  const handleSendBroadcast = async (broadcast: Broadcast) => {
    try {
      await sendBroadcast(broadcast.id);
      toast({ title: "Sent", description: "Campaign has been sent" });
      fetchBroadcasts();
      fetchStats();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to send broadcast" });
    }
  };

  const handleCancelBroadcast = async (broadcast: Broadcast) => {
    if (!window.confirm(`Cancel campaign "${broadcast.name}"?`)) return;
    try {
      await cancelBroadcast(broadcast.id);
      toast({ title: "Cancelled", description: "Campaign has been cancelled" });
      fetchBroadcasts();
      fetchStats();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to cancel broadcast" });
    }
  };

  const handleDeleteBroadcast = async (broadcast: Broadcast) => {
    if (!window.confirm(`Delete campaign "${broadcast.name}"?`)) return;
    try {
      await deleteBroadcast(broadcast.id);
      setSelectedIds(new Set());
      toast({ title: "Deleted", description: "Campaign has been deleted" });
      fetchBroadcasts();
      fetchStats();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to delete campaign" });
    }
  };

  const handleViewReport = (broadcast: Broadcast) => {
    setReportBroadcast(broadcast);
    setReportOpen(true);
  };

  const handleSaveBroadcast = async (data: any) => {
    try {
      if (selectedBroadcast) {
        await updateBroadcast(selectedBroadcast.id, data);
        toast({ title: "Updated", description: "Campaign has been updated" });
      } else {
        await createBroadcast(data);
        toast({ title: "Created", description: "Campaign has been created" });
      }
      setWizardOpen(false);
      setSelectedBroadcast(null);
      fetchBroadcasts();
      fetchStats();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to save campaign" });
    }
  };

  const handleSelectChange = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(broadcasts.map((b) => b.id)));
    } else {
      setSelectedIds(new Set<string>());
    }
  };

  return (
    <DashboardLayout title="Broadcasts" breadcrumb={["Home", "Broadcasts"]}>
      <ToastContainer />
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-text">Broadcast Management</h2>
            <p className="text-text-muted">
              Create and monitor WhatsApp marketing campaigns
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleCreateBroadcast} disabled={templates.length === 0}>
              <Plus className="w-4 h-4 mr-2" /> Create Campaign
            </Button>
            {templates.length === 0 && (
              <Button variant="outline" size="sm" disabled>
                <span className="text-xs">No approved templates</span>
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="p-4 rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Total Campaigns</p>
                <p className="text-2xl font-bold text-text">{stats.total}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <FileText className="w-5 h-5" />
              </div>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Draft</p>
                <p className="text-2xl font-bold text-text">{stats.draft}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary">
                <Clock className="w-5 h-5" />
              </div>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Scheduled</p>
                <p className="text-2xl font-bold text-text">{stats.scheduled}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center text-warning">
                <Calendar className="w-5 h-5" />
              </div>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Sent</p>
                <p className="text-2xl font-bold text-text">{stats.sent}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center text-success">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Completed</p>
                <p className="text-2xl font-bold text-text">{stats.completed}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-text-muted/10 flex items-center justify-center text-text-muted">
                <X className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 bg-surface p-4 rounded-xl border border-border">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" />
            <Input
              placeholder="Search campaigns..."
              value={filters.search || ""}
              onChange={(e) => handleFilterChange("search", e.target.value || null)}
              className="pl-10 h-9 text-sm"
            />
          </div>
          <Select
            defaultValue={filters.status || ""}
            onValueChange={(val) => handleFilterChange("status", val || null)}
            className="w-48"
          >
            <Select.Placeholder>All statuses</Select.Placeholder>
            {STATUS_OPTIONS.map((s) => (
              <Select.Item key={s.value} value={s.value}>
                {s.label}
              </Select.Item>
            ))}
          </Select>
          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary border border-primary/20">
              <span className="text-sm font-medium">{selectedIds.size} selected</span>
              <Button variant="outline" size="sm" onClick={() => setSelectedIds(new Set<string>())}>
                Clear
              </Button>
            </div>
          )}
        </div>

        {/* Broadcast List */}
        <div className="flex-1 min-h-0">
          <BroadcastList
            broadcasts={broadcasts}
            loading={loading}
            onView={handleViewBroadcast}
            onEdit={handleEditBroadcast}
            onDelete={handleDeleteBroadcast}
            onSend={handleSendBroadcast}
            onCancel={handleCancelBroadcast}
            onReport={handleViewReport}
            selectedIds={selectedIds}
            onSelectChange={handleSelectChange}
            onSelectAll={handleSelectAll}
          />
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-text-muted">
            Showing {((page - 1) * pageSize + 1)} to {Math.min(page * pageSize, total)} of {total} results
          </div>
          <Pagination
            page={page}
            pageSize={pageSize}
            total={total}
            onPageChange={(newPage) => {
              setPage(newPage);
              fetchBroadcasts();
            }}
          />
        </div>

        {/* Broadcast Wizard */}
        <BroadcastWizard
          open={wizardOpen}
          onOpenChange={setWizardOpen}
          templates={templates}
          onCreate={handleSaveBroadcast}
          loading={loading}
        />

        {/* Broadcast Dialog */}
        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="Campaign Details"
          description={`Broadcast: ${selectedBroadcast?.name}`}
        >
          <BroadcastDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            broadcast={selectedBroadcast}
            onEdit={handleEditBroadcast}
            onSend={handleSendBroadcast}
            onCancel={handleCancelBroadcast}
            onDelete={handleDeleteBroadcast}
            onReport={handleViewReport}
            loading={loading}
          />
        </Dialog>

        {/* Campaign Report */}
        <CampaignReport
          open={reportOpen}
          onOpenChange={setReportOpen}
          broadcast={reportBroadcast}
          loading={loading}
        />
      </div>
    </DashboardLayout>
  );
}
