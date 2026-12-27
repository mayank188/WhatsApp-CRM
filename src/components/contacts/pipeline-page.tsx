"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import {
  Plus,
  Filter,
  ChevronRight,
  Users,
  Clock,
  MapPin,
  Tag,
  Phone,
  User as UserIcon,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
  getContacts,
  getPipelineStages,
  moveContactToStage,
  type ContactListParams,
} from "@/lib/services/contacts";
import { ToastContainer } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";
import type { Contact, LeadStage } from "@/types";

const SOURCE_OPTIONS = [
  "Website",
  "Facebook Ad",
  "Referral",
  "Instagram",
  "Google Search",
  "LinkedIn",
];

const STAGE_ORDER = ["new", "warm", "hot", "converted", "lost"];

const STAGE_CONFIG: Record<string, { label: string; color: string }> = {
  new: { label: "New", color: "#64748B" },
  warm: { label: "Warm", color: "#f59e0b" },
  hot: { label: "Hot", color: "#ef4444" },
  converted: { label: "Converted", color: "#059669" },
  lost: { label: "Lost", color: "#9ca3af" },
};

const SOURCE_ICONS: Record<string, LucideIcon> = {
  Website: MapPin,
  "Facebook Ad": Phone,
  Referral: UserIcon,
  Instagram: Phone,
  "Google Search": Phone,
  LinkedIn: UserIcon,
};

export default function PipelinePage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [stages, setStages] = useState<LeadStage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [contactData, stageData] = await Promise.all([
        getContacts({ page: 1, pageSize: 100 }),
        getPipelineStages(),
      ]);
      setContacts(contactData.contacts);
      setStages(stageData);
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to load pipeline data" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const stageContacts = (stageId: string) => {
    return contacts.filter((c) =>
      c.stage === stageId &&
      c.name.toLowerCase().includes(search.toLowerCase())
    );
  };

  const handleMoveToStage = async (contactId: string, fromStage: string, toStage: string) => {
    if (fromStage === toStage) return;
    try {
      await moveContactToStage(contactId, toStage);
      setContacts((prev) =>
        prev.map((c) => (c.id === contactId ? { ...c, stage: toStage } : c))
      );
      toast({ title: "Moved", description: "Contact moved to new stage" });
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to move contact" });
    }
  };

  const handleAddLead = () => {
    setEditingContact(null);
    setModalOpen(true);
  };

  const handleEditContact = (contact: Contact) => {
    setEditingContact(contact);
    setModalOpen(true);
  };

  const handleSaveContact = async (data: any) => {
    try {
      if (editingContact) {
        // In production, this would call updateContact
        setContacts((prev) =>
          prev.map((c) =>
            c.id === editingContact!.id ? { ...c, ...data } : c
          )
        );
      } else {
        const newContact: Contact = {
          id: `contact-${Date.now()}`,
          name: data.name,
          phone: data.phone,
          email: data.email,
          source: data.source,
          tags: data.tags,
          stage: data.stage,
          lastInteraction: new Date().toISOString(),
          followUpDate: null,
          notes: data.notes || "",
          customFields: data.customFields || {},
          avatar: "",
          createdAt: new Date().toISOString(),
        };
        setContacts((prev) => [...prev, newContact]);
      }
      setModalOpen(false);
      setEditingContact(null);
      toast({ title: "Saved", description: "Lead has been saved" });
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to save lead" });
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Pipeline" breadcrumb={["Home", "Pipeline"]}>
        <div className="flex flex-col items-center justify-center h-full">
          <div className="h-8 w-32 rounded-md bg-surface animate-skeleton mb-4" />
          <div className="h-4 w-full rounded-md bg-surface animate-skeleton" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Pipeline" breadcrumb={["Home", "Pipeline"]}>
      <ToastContainer />
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-text">Lead Pipeline</h2>
            <p className="text-text-muted">
              Manage your sales pipeline with drag-and-drop
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Input
              placeholder="Search leads..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-48 text-sm"
            />
            <Button onClick={handleAddLead}>
              <Plus className="w-4 h-4 mr-2" /> Add Lead
            </Button>
          </div>
        </div>

        {/* Stage Summary */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {STAGE_ORDER.map((stageId) => {
            const stageList = stageContacts(stageId);
            const stageFromApi = stages.find((s) => s.id === stageId);
            const stage = stageFromApi ? { label: stageFromApi.name, color: stageFromApi.color } : STAGE_CONFIG[stageId];
            const totalValue = stageList.length * 5000;
            return (
              <Card key={stageId} className="h-auto border-l-4 border-transparent">
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: stage.color || stage.color || "#64748B" }} />
                      <Badge
                        variant="default"
                        className="text-xs px-2 py-1"
                        style={{
                          backgroundColor: (stage.color || "#64748B") + "20",
                          color: stage.color || "#64748B",
                        }}
                      >
                        {stage.label || STAGE_CONFIG[stageId].label}
                      </Badge>
                    </div>
                    <span className="text-xs font-medium text-text">{stageList.length}</span>
                  </div>
                  <p className="text-lg font-bold text-text">{stageList.length} leads</p>
                  <p className="text-xs text-text-muted">${totalValue.toLocaleString()} total value</p>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Kanban Board */}
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGE_ORDER.map((stageId) => {
            const stageList = stageContacts(stageId);
            const stageFromApi2 = stages.find((s) => s.id === stageId);
            const stage = stageFromApi2 ? { label: stageFromApi2.name, color: stageFromApi2.color } : STAGE_CONFIG[stageId];
            const SourceIcon = SOURCE_ICONS[stageList[0]?.source || ""] || MapPin;

            return (
              <div
                key={stageId}
                className="flex-none w-80 flex-col min-w-[320px]"
              >
                <div className="flex items-center justify-between p-4 border-b border-border bg-surface">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: stage.color || "#64748B" }} />
                      <span className="text-xs font-medium text-text">{stage.label || STAGE_CONFIG[stageId].label}</span>
                    </div>
                    <span className="text-xs font-medium text-text">{stageList.length}</span>
                  </div>
                  <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleEditContact(stageList[0])}>
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
                <div className="flex-1 p-2 space-y-2 min-h-[400px]">
                  {stageList.map((contact) => (
                    <div
                      key={contact.id}
                      className="bg-surface border border-border rounded-lg p-3 shadow-sm cursor-pointer hover:border-primary transition-colors"
                      onClick={() => handleEditContact(contact)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <p className="font-medium text-text text-sm truncate">{contact.name}</p>
                        <Badge variant="outline" className="text-xs px-2 py-0.5">
                          {contact.source}
                        </Badge>
                      </div>
                      <p className="text-xs text-text-muted mb-2">{contact.phone}</p>
                      <div className="flex items-center justify-between text-xs text-text-muted mb-2">
                        <span>{contact.tags?.[0] || "No tags"}</span>
                        <span>{contact.followUpDate || "No follow-up"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="w-2 h-2 rounded-full bg-primary" />
                        <span className="font-medium text-text">Priority</span>
                      </div>
                    </div>
                  ))}
                  {stageList.length === 0 && (
                    <div className="text-center py-8 text-xs text-text-muted">
                      No leads in this stage
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Add/Edit Lead Modal */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setModalOpen(false)}>
            <div className="bg-surface rounded-xl shadow-lg w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-text mb-4">
                {editingContact ? "Edit Lead" : "Add Lead"}
              </h3>
              <form className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-muted">Name</label>
                  <Input
                    placeholder="John Doe"
                    defaultValue={editingContact?.name}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-muted">Phone</label>
                  <Input
                    placeholder="+1 (555) 000-0000"
                    defaultValue={editingContact?.phone}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-muted">Email</label>
                  <Input
                    placeholder="john@example.com"
                    type="email"
                    defaultValue={editingContact?.email}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-muted">Source</label>
                  <Select defaultValue={editingContact?.source || "Website"}>
                    <Select.Placeholder>Select source</Select.Placeholder>
                    {SOURCE_OPTIONS.map((s) => (
                      <Select.Item key={s} value={s}>{s}</Select.Item>
                    ))}
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-muted">Stage</label>
                  <Select defaultValue={editingContact?.stage || "new"}>
                    {STAGE_ORDER.map((s) => (
                      <Select.Item key={s} value={s}>
                        {STAGE_CONFIG[s].label}
                      </Select.Item>
                    ))}
                  </Select>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => handleSaveContact({})}>
                    {editingContact ? "Save Changes" : "Add Lead"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
