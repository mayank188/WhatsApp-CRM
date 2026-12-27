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
  getContacts,
  createContact,
  updateContact,
  deleteContact,
  exportContactsCsv,
  previewImportCsv,
  confirmImportCsv,
  type ContactListParams,
  type ContactFilters,
  type ImportPreview,
  type ImportRecord,
} from "@/lib/services/contacts";
import { ContactTable } from "@/components/contacts/contact-table";
import { ContactForm } from "@/components/contacts/contact-form";
import { ContactProfileDialog } from "@/components/contacts/contact-profile-dialog";
import type { Contact } from "@/types";
import { ToastContainer } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";

const STAGE_OPTIONS = [
  { value: "new", label: "New", color: "#64748B" },
  { value: "warm", label: "Warm", color: "#f59e0b" },
  { value: "hot", label: "Hot", color: "#ef4444" },
  { value: "converted", label: "Converted", color: "#059669" },
  { value: "lost", label: "Lost", color: "#9ca3af" },
];

const SOURCE_OPTIONS = [
  "Website",
  "Facebook Ad",
  "Referral",
  "Instagram",
  "Google Search",
  "LinkedIn",
];

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filters, setFilters] = useState<Record<string, string | null>>({});
  const [sort, setSort] = useState<{ field: string; direction: "asc" | "desc" }>({
    field: "lastInteraction",
    direction: "desc",
  });
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editContact, setEditContact] = useState<Contact | undefined>(undefined);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileContactId, setProfileContactId] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importStep, setImportStep] = useState(1);
  const [importPreview, setImportPreview] = useState<ImportPreview | null>(null);
  const [importLoading, setImportLoading] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);
  const { toast } = useToast();

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const params: ContactListParams = {
        page,
        pageSize,
        filters: filters as unknown as ContactFilters,
        sort: sort as unknown as { field: "name" | "lastInteraction" | "createdAt" | "stage"; direction: "asc" | "desc" },
      };
      const data = await getContacts(params);
      setContacts(data.contacts);
      setTotal(data.total);
      setPage(data.page);
      setPageSize(data.pageSize);
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to load contacts" });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, filters, sort, toast]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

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

  const handleAddContact = () => {
    setEditContact(undefined);
    setDialogOpen(true);
  };

  const handleEditContact = (contact: Contact) => {
    setEditContact(contact);
    setDialogOpen(true);
  };

  const handleViewProfile = (contact: Contact) => {
    setProfileContactId(contact.id);
    setProfileOpen(true);
  };

  const handleDeleteContact = async (contact: Contact) => {
    if (!window.confirm(`Delete contact "${contact.name}"?`)) return;
    try {
      await deleteContact(contact.id);
      setSelectedIds(new Set<string>());
      toast({ title: "Deleted", description: "Contact has been deleted" });
      fetchContacts();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to delete contact" });
    }
  };

  const handleSaveContact = async (data: any) => {
    try {
      if (editContact) {
        await updateContact(editContact.id, data);
        toast({ title: "Updated", description: "Contact has been updated" });
      } else {
        await createContact(data);
        toast({ title: "Created", description: "Contact has been created" });
      }
      setDialogOpen(false);
      setEditContact(undefined);
      fetchContacts();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to save contact" });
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
      setSelectedIds(new Set(contacts.map((c) => c.id)));
    } else {
      setSelectedIds(new Set<string>());
    }
  };

  const handleBulkStageChange = async (stage: string) => {
    if (selectedIds.size === 0) return;
    try {
      setSelectedIds(new Set<string>());
      toast({ title: "Updated", description: `${selectedIds.size} contacts updated` });
      fetchContacts();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to update contacts" });
    }
  };

  const handleImport = () => {
    setImportOpen(true);
    setImportStep(1);
    setImportPreview(null);
    setImportResult(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportLoading(true);
    previewImportCsv(file)
      .then((preview) => {
        setImportPreview(preview);
        setImportStep(2);
      })
      .catch(() => {
        toast({ title: "Error", variant: "destructive", description: "Failed to preview CSV" });
      })
      .finally(() => setImportLoading(false));
  };

  const handleConfirmImport = async () => {
    if (!importPreview) return;
    setImportLoading(true);
    try {
      const result = await confirmImportCsv(importPreview.records);
      setImportResult(result);
      setImportStep(3);
      fetchContacts();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Import failed" });
    } finally {
      setImportLoading(false);
    }
  };

  const handleExport = () => {
    exportContactsCsv(filters as unknown as ContactFilters).then((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "contacts.csv";
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: "Exported", description: "Contacts exported to CSV" });
    });
  };

  const stats = {
    total,
    new: contacts.filter((c) => c.stage === "new").length,
    warm: contacts.filter((c) => c.stage === "warm").length,
    hot: contacts.filter((c) => c.stage === "hot").length,
    converted: contacts.filter((c) => c.stage === "converted").length,
  };

  return (
    <DashboardLayout title="Contacts" breadcrumb={["Home", "Contacts"]}>
      <ToastContainer />
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-text">Contacts</h2>
            <p className="text-text-muted">
              Manage your WhatsApp contacts and leads
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleExport} disabled={loading}>
              <Download className="w-4 h-4 mr-2" /> Export CSV
            </Button>
            <Button onClick={handleImport} disabled={loading}>
              <Upload className="w-4 h-4 mr-2" /> Import CSV
            </Button>
            <Button onClick={handleAddContact}>
              <Plus className="w-4 h-4 mr-2" /> Add Contact
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-border bg-surface">
            <p className="text-xs text-text-muted font-medium">Total Contacts</p>
            <p className="text-2xl font-bold text-text">{stats.total}</p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-surface">
            <p className="text-xs text-text-muted font-medium">New Leads</p>
            <p className="text-2xl font-bold text-text">{stats.new}</p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-surface">
            <p className="text-xs text-text-muted font-medium">Hot Leads</p>
            <p className="text-2xl font-bold text-text">{stats.hot}</p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-surface">
            <p className="text-xs text-text-muted font-medium">Converted</p>
            <p className="text-2xl font-bold text-text">{stats.converted}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 bg-surface p-4 rounded-xl border border-border">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" />
            <Input
              placeholder="Search contacts..."
              value={filters.search || ""}
              onChange={(e) => handleFilterChange("search", e.target.value || null)}
              className="pl-10 h-9 text-sm"
            />
          </div>
          <Select
            defaultValue={filters.stage || ""}
            onValueChange={(val) => handleFilterChange("stage", val || null)}
            className="w-40"
          >
            <Select.Placeholder>All stages</Select.Placeholder>
            {STAGE_OPTIONS.map((s) => (
              <Select.Item key={s.value} value={s.value}>
                {s.label}
              </Select.Item>
            ))}
          </Select>
          <Select
            defaultValue={filters.source || ""}
            onValueChange={(val) => handleFilterChange("source", val || null)}
            className="w-40"
          >
            <Select.Placeholder>All sources</Select.Placeholder>
            {SOURCE_OPTIONS.map((s) => (
              <Select.Item key={s} value={s}>
                {s}
              </Select.Item>
            ))}
          </Select>
          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary border border-primary/20">
              <span className="text-sm font-medium">{selectedIds.size} selected</span>
              <Select
                defaultValue=""
                onValueChange={(val) => {
                  if (val) {
                    handleBulkStageChange(val);
                  }
                }}
                className="w-32"
              >
                <Select.Placeholder>Update stage</Select.Placeholder>
                {STAGE_OPTIONS.map((s) => (
                  <Select.Item key={s.value} value={s.value}>
                    {s.label}
                  </Select.Item>
                ))}
              </Select>
              <Button variant="outline" size="sm" onClick={() => setSelectedIds(new Set<string>())}>
                Clear
              </Button>
            </div>
          )}
        </div>

        {/* Contacts Table */}
        <div className="flex-1 min-h-0">
          <ContactTable
            contacts={contacts}
            loading={loading}
            onSelect={handleViewProfile}
            onEdit={handleEditContact}
            onDelete={handleDeleteContact}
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
              fetchContacts();
            }}
          />
        </div>

        {/* Contact Form Dialog */}
        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title={editContact ? "Edit Contact" : "Add Contact"}
          description={editContact ? `Edit details for ${editContact.name}` : "Add a new contact to your CRM"}
        >
          <ContactForm
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            contact={editContact}
            onSave={handleSaveContact}
            loading={loading}
          />
        </Dialog>

        {/* Contact Profile Dialog */}
        {profileContactId && (
          <ContactProfileDialog
            open={profileOpen}
            onOpenChange={(open) => {
              setProfileOpen(open);
              if (!open) setProfileContactId(null);
            }}
            contactId={profileContactId}
            onRefresh={fetchContacts}
          />
        )}

        {/* Import CSV Dialog */}
        <Dialog
          open={importOpen}
          onOpenChange={setImportOpen}
          title="Import Contacts"
          description="Import contacts from a CSV file"
        >
          {importStep === 1 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-muted">Select CSV File</label>
                <div className="border border-border rounded-lg p-8 flex flex-col items-center justify-center hover:border-primary/50 transition-colors">
                  <Upload className="w-8 h-8 text-text-muted mb-2" />
                  <p className="text-sm text-text-muted">Click to upload or drag and drop</p>
                  <p className="text-xs text-text-light">CSV format required</p>
                </div>
                <input type="file" accept=".csv" className="hidden" onChange={handleFileSelect} />
              </div>
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => setImportOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
          {importStep === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-muted">Preview & Validate</label>
                <p className="text-sm text-text-muted">
                  {importPreview?.valid} valid, {importPreview?.invalid} invalid, {importPreview?.duplicates} duplicates out of {importPreview?.total} records
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-surface/50">
                      <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Row</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Name</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Phone</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Email</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {importPreview?.records.map((record) => (
                      <tr key={record.row} className="border-b border-border/50">
                        <td className="px-4 py-2 text-xs text-text-muted">{record.row}</td>
                        <td className="px-4 py-2 text-xs text-text">{record.data.name}</td>
                        <td className="px-4 py-2 text-xs text-text">{record.data.phone}</td>
                        <td className="px-4 py-2 text-xs text-text">{record.data.email}</td>
                        <td className="px-4 py-2">
                          {record.valid && !record.isDuplicate ? (
                            <Badge variant="success" className="text-[10px]">Valid</Badge>
                          ) : record.isDuplicate ? (
                            <Badge variant="warning" className="text-[10px]">Duplicate</Badge>
                          ) : (
                            <Badge variant="destructive" className="text-[10px]">Invalid</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setImportStep(1)}>
                  Back
                </Button>
                <Button
                  onClick={handleConfirmImport}
                  disabled={importLoading}
                >
                  {importLoading ? "Importing..." : "Confirm Import"}
                </Button>
              </div>
            </div>
          )}
          {importStep === 3 && importResult && (
            <div className="space-y-6 text-center">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center text-success mx-auto mb-4">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-text">Import Complete</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-text">{importResult.imported}</p>
                  <p className="text-xs text-text-muted">Imported</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-text">{importResult.failed}</p>
                  <p className="text-xs text-text-muted">Failed</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-text">{importResult.duplicates}</p>
                  <p className="text-xs text-text-muted">Duplicates</p>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setImportOpen(false)}>Done</Button>
              </div>
            </div>
          )}
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

function CheckCircle(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
