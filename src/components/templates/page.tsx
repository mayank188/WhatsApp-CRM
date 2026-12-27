"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import {
  Search,
  Filter,
  Plus,
  Download,
  Upload,
  RefreshCw,
  FileText,
  Clock,
  CheckCircle2,
  X,
  Send,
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
  getTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  submitTemplateForApproval,
  getTemplateCategories,
  getTemplateLanguages,
  getTemplateStats,
  type TemplateListParams,
  type TemplateFilters,
} from "@/lib/services/templates";
import { TemplateTable } from "@/components/templates/template-table";
import { TemplateForm } from "@/components/templates/template-form";
import { TemplatePreview } from "@/components/templates/template-preview";
import type { Template } from "@/types";
import { ToastContainer } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";

const STATUS_OPTIONS = [
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
  { value: "draft", label: "Draft" },
  { value: "all", label: "All" },
];

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filters, setFilters] = useState<Record<string, string | null>>({});
  const [sort, setSort] = useState<{ field: string; direction: "asc" | "desc" }>({
    field: "lastUpdated",
    direction: "desc",
  });
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTemplate, setEditTemplate] = useState<Template | undefined>(undefined);
  const [previewTemplate, setPreviewTemplate] = useState<Template | undefined>(undefined);
  const [categories, setCategories] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [stats, setStats] = useState<{
    total: number;
    approved: number;
    pending: number;
    rejected: number;
  }>({ total: 0, approved: 0, pending: 0, rejected: 0 });
  const { toast } = useToast();

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const params: TemplateListParams = {
        page,
        pageSize,
        filters: filters as unknown as TemplateFilters,
        sort: sort as { field: "name" | "category" | "language" | "status" | "lastUpdated"; direction: "asc" | "desc" },
      };
      const data = await getTemplates(params);
      setTemplates(data.templates);
      setTotal(data.total);
      setPage(data.page);
      setPageSize(data.pageSize);
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to load templates" });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, filters, sort, toast]);

  const fetchMetadata = useCallback(async () => {
    try {
      const [catData, langData, statData] = await Promise.all([
        getTemplateCategories(),
        getTemplateLanguages(),
        getTemplateStats(),
      ]);
      setCategories(catData);
      setLanguages(langData);
      setStats(statData);
    } catch {
      // Metadata is optional - don't show error toast
    }
  }, [toast]);

  useEffect(() => {
    fetchTemplates();
    fetchMetadata();
  }, [fetchTemplates, fetchMetadata]);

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

  const handleCreateTemplate = () => {
    setEditTemplate(undefined);
    setDialogOpen(true);
  };

  const handleEditTemplate = (template: Template) => {
    setEditTemplate(template);
    setDialogOpen(true);
  };

  const handleViewTemplate = (template: Template) => {
    setPreviewTemplate(template);
  };

  const handleDeleteTemplate = async (template: Template) => {
    if (
      !window.confirm(
        `Delete template "${template.name}"? This cannot be undone.`
      )
    )
      return;
    try {
      await deleteTemplate(template.id);
      setSelectedIds(new Set());
      toast({ title: "Deleted", description: "Template has been deleted" });
      fetchTemplates();
      fetchMetadata();
    } catch {
      toast({
        title: "Error",
        variant: "destructive",
        description: "Failed to delete template",
      });
    }
  };

  const handleSubmitForApproval = async (template: Template) => {
    try {
      await submitTemplateForApproval(template.id);
      toast({
        title: "Submitted",
        description: "Template has been submitted for approval",
      });
      fetchTemplates();
      fetchMetadata();
    } catch {
      toast({
        title: "Error",
        variant: "destructive",
        description: "Failed to submit template for approval",
      });
    }
  };

  const handleSaveTemplate = async (data: any) => {
    try {
      if (editTemplate) {
        await updateTemplate(editTemplate.id, data);
        toast({ title: "Updated", description: "Template has been updated" });
      } else {
        await createTemplate(data);
        toast({ title: "Created", description: "Template has been created" });
      }
      setDialogOpen(false);
      setEditTemplate(undefined);
      fetchTemplates();
      fetchMetadata();
    } catch {
      toast({
        title: "Error",
        variant: "destructive",
        description: "Failed to save template",
      });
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
      setSelectedIds(new Set(templates.map((t) => t.id)));
    } else {
      setSelectedIds(new Set<string>());
    }
  };

  const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
    approved: { label: "Approved", color: "#059669" },
    pending: { label: "Pending", color: "#f59e0b" },
    rejected: { label: "Rejected", color: "#ef4444" },
    draft: { label: "Draft", color: "#64748B" },
  };

  return (
    <DashboardLayout title="Templates" breadcrumb={["Home", "Templates"]}>
      <ToastContainer />
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-text">Message Templates</h2>
            <p className="text-text-muted">
              Manage WhatsApp message templates for broadcasts and conversations
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleCreateTemplate}>
              <Plus className="w-4 h-4 mr-2" /> Create Template
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Total Templates</p>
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
                <p className="text-xs text-text-muted font-medium">Approved</p>
                <p className="text-2xl font-bold text-text">{stats.approved}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center text-success">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Pending</p>
                <p className="text-2xl font-bold text-text">{stats.pending}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center text-warning">
                <Clock className="w-5 h-5" />
              </div>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Rejected</p>
                <p className="text-2xl font-bold text-text">{stats.rejected}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center text-destructive">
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
              placeholder="Search templates..."
              value={filters.search || ""}
              onChange={(e) => handleFilterChange("search", e.target.value || null)}
              className="pl-10 h-9 text-sm"
            />
          </div>
          <Select
            defaultValue={filters.status || ""}
            onValueChange={(val) => handleFilterChange("status", val || null)}
            className="w-40"
          >
            <Select.Placeholder>All statuses</Select.Placeholder>
            {STATUS_OPTIONS.map((s) => (
              <Select.Item key={s.value} value={s.value}>
                {s.label}
              </Select.Item>
            ))}
          </Select>
          <Select
            defaultValue={filters.category || ""}
            onValueChange={(val) => handleFilterChange("category", val || null)}
            className="w-40"
          >
            <Select.Placeholder>All categories</Select.Placeholder>
            {categories.map((c) => (
              <Select.Item key={c} value={c}>{c}</Select.Item>
            ))}
          </Select>
          <Select
            defaultValue={filters.language || ""}
            onValueChange={(val) => handleFilterChange("language", val || null)}
            className="w-40"
          >
            <Select.Placeholder>All languages</Select.Placeholder>
            {languages.map((l) => (
              <Select.Item key={l} value={l}>{l}</Select.Item>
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

        {/* Templates Table */}
        <div className="flex-1 min-h-0">
          <TemplateTable
            templates={templates}
            loading={loading}
            onView={handleViewTemplate}
            onEdit={handleEditTemplate}
            onDelete={handleDeleteTemplate}
            onSubmit={handleSubmitForApproval}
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
              fetchTemplates();
            }}
          />
        </div>

        {/* Template Form Dialog */}
        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title={editTemplate ? "Edit Template" : "Create Template"}
          description={editTemplate ? `Edit template "${editTemplate.name}"` : "Create a new WhatsApp message template"}
        >
          <TemplateForm
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            template={editTemplate}
            categories={categories}
            languages={languages}
            onSave={handleSaveTemplate}
            loading={loading}
          />
        </Dialog>

        {/* Template Preview Dialog */}
        <Dialog
          open={!!previewTemplate}
          onOpenChange={(open) => {
            if (!open) setPreviewTemplate(undefined);
          }}
          title="Template Preview"
          description={`Preview for "${previewTemplate?.name}"`}
        >
          <div className="p-6">
            <TemplatePreview
              name={previewTemplate?.name || ''}
              category={previewTemplate?.category || ''}
              language={previewTemplate?.language || ''}
              headerType={previewTemplate?.header ? "text" : "none"}
              headerContent={previewTemplate?.header || ''}
              body={previewTemplate?.body || ''}
              footer={previewTemplate?.footer || ''}
              buttons={(previewTemplate?.buttons as any[]) || []}
            />
          </div>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
