"use client";

import { useState } from "react";
import {
  Phone,
  Mail,
  MapPin,
  User as UserIcon,
  Tag,
  FileText,
  ChevronRight,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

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

const AGENT_OPTIONS = [
  { id: "1", name: "Sarah Chen", role: "Owner" },
  { id: "2", name: "Mike Rodriguez", role: "Agent" },
  { id: "3", name: "Emily Watson", role: "Agent" },
];

interface ContactFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contact?: Contact;
  onSave: (data: any) => Promise<void>;
  loading?: boolean;
}

interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  source: string;
  tags: string[];
  stage: string;
  lastInteraction: string;
  followUpDate: string | null;
  notes: string;
  customFields: Record<string, string>;
  avatar: string;
  createdAt: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
}

export function ContactForm({
  open,
  onOpenChange,
  contact,
  onSave,
  loading = false,
}: ContactFormProps) {
  const [formData, setFormData] = useState({
    name: contact?.name || "",
    phone: contact?.phone || "",
    email: contact?.email || "",
    source: contact?.source || "Website",
    stage: contact?.stage || "new",
    tags: contact?.tags || [],
    assignedTo: (contact as any)?.assignedTo || "",
    notes: contact?.notes || "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [newTag, setNewTag] = useState("");
  const [customFields, setCustomFields] = useState<Record<string, string>>(
    contact?.customFields || {}
  );

  const isEdit = !!contact;

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.phone.trim()) newErrors.phone = "Phone is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = "Invalid email format";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    await onSave({
      ...formData,
      customFields,
    });
  };

  const handleAddTag = () => {
    const tag = newTag.trim();
    if (tag && !formData.tags.includes(tag)) {
      setFormData({ ...formData, tags: [...formData.tags, tag] });
      setNewTag("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((t) => t !== tag),
    });
  };

  const handleCustomFieldKeyChange = (key: string, value: string) => {
    setCustomFields((prev) => {
      const next = { ...prev };
      if (value) next[key] = value;
      else delete next[key];
      return next;
    });
  };

  const handleCustomFieldValueChange = (key: string, value: string) => {
    setCustomFields((prev) => ({ ...prev, [key]: value }));
  };

  const removeCustomField = (key: string) => {
    setCustomFields((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)}>
      <div
        className="bg-surface rounded-xl shadow-xl w-full max-w-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-text">
            {isEdit ? "Edit Contact" : "Add Contact"}
          </h3>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Full Name</label>
              <Input
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={cn(errors.name ? "border-danger" : "")}
              />
              {errors.name && (
                <p className="text-xs text-danger">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Phone Number</label>
              <Input
                placeholder="+1 (555) 000-0000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={cn(errors.phone ? "border-danger" : "")}
              />
              {errors.phone && (
                <p className="text-xs text-danger">{errors.phone}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Email Address</label>
              <Input
                placeholder="john@example.com"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={cn(errors.email ? "border-danger" : "")}
              />
              {errors.email && (
                <p className="text-xs text-danger">{errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Lead Source</label>
              <Select
                defaultValue={formData.source}
                onValueChange={(val) => setFormData({ ...formData, source: val })}
              >
                <Select.Placeholder>Select source</Select.Placeholder>
                {SOURCE_OPTIONS.map((source) => (
                  <Select.Item key={source} value={source}>
                    {source}
                  </Select.Item>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Lead Stage</label>
              <Select
                defaultValue={formData.stage}
                onValueChange={(val) => setFormData({ ...formData, stage: val })}
              >
                <Select.Placeholder>Select stage</Select.Placeholder>
                {STAGE_OPTIONS.map((stage) => (
                  <Select.Item key={stage.value} value={stage.value}>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: stage.color }} />
                      {stage.label}
                    </div>
                  </Select.Item>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Assigned Agent</label>
              <Select
                defaultValue={formData.assignedTo}
                onValueChange={(val) => setFormData({ ...formData, assignedTo: val })}
              >
                <Select.Placeholder>Select agent</Select.Placeholder>
                {AGENT_OPTIONS.map((agent) => (
                  <Select.Item key={agent.id} value={agent.id}>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-medium">
                        {agent.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-xs font-medium text-text">{agent.name}</div>
                        <div className="text-[10px] text-text-muted">{agent.role}</div>
                      </div>
                    </div>
                  </Select.Item>
                ))}
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Tags</label>
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag: string) => (
                <div key={tag} className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-full px-2.5 py-1 text-[10px] font-medium text-primary">
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="p-1 hover:text-primary-hover transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <div className="flex items-center">
                <Input
                  placeholder="Add a tag..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddTag()}
                  className="h-8 px-3 text-sm border-none focus:ring-0 flex-1 min-w-0"
                />
                <Button variant="outline" size="sm" onClick={handleAddTag} disabled={!newTag.trim()}>
                  Add
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Notes</label>
            <Textarea
              placeholder="Add notes about this contact..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="h-24"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-text-muted">Custom Fields</label>
              <Button variant="outline" size="sm" onClick={() => {
                setCustomFields({ ...customFields, [`field_${Date.now()}`]: "" });
              }}>
                <Plus className="w-3 h-3" /> Add Field
              </Button>
            </div>
            <div className="space-y-2">
              {Object.entries(customFields).map(([key, value]) => (
                <div key={key} className="flex gap-2">
                  <Input
                    placeholder="Field name"
                    value={key}
                    onChange={(e) => handleCustomFieldKeyChange(key, e.target.value)}
                    className="h-9 text-xs"
                  />
                  <Input
                    placeholder="Value"
                    value={value}
                    onChange={(e) => handleCustomFieldValueChange(key, e.target.value)}
                    className="h-9 text-xs"
                  />
                  <button
                    onClick={() => removeCustomField(key)}
                    className="p-1 hover:text-danger transition-colors"
                  >
                    <X className="w-3 h-3 text-danger" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-6">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="px-6"
            >
              {loading ? "Saving..." : isEdit ? "Save Changes" : "Add Contact"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Plus(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
