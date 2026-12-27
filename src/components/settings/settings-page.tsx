"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { ChevronDown, ChevronUp, Phone, Plus, Smartphone, Trash2 } from "lucide-react";
import {
  changePassword,
  disconnectWhatsApp,
  getBrandingSettings,
  getBusinessHours,
  getBusinessSettings,
  getCustomFields,
  getPipelineStages,
  getProfile,
  getWhatsAppConnection,
  testWhatsAppConnection,
  updateBrandingSettings,
  updateBusinessHours,
  updateBusinessSettings,
  updateCustomFields,
  updatePipelineStages,
  updateProfile,
  validateEmail,
  validatePassword,
  validateRequired,
} from "@/lib/services/settings";
import type { BrandingSettings, CustomField, LeadStage, WhatsAppConnection } from "@/types";
import type { BusinessHoursSettings, BusinessSettings, ProfileUpdate } from "@/lib/services/settings";
import { useEffect, useState } from "react";

type SettingsTabKey = "general" | "hours" | "pipeline" | "fields" | "whatsapp" | "profile";

const DAYS_OF_WEEK = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
const DAY_LABELS: Record<string, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};
const TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
];

const TABS: { key: SettingsTabKey; label: string }[] = [
  { key: "general", label: "General / Branding" },
  { key: "hours", label: "Business Hours" },
  { key: "pipeline", label: "Pipeline Stages" },
  { key: "fields", label: "Custom Fields" },
  { key: "whatsapp", label: "WhatsApp Connection" },
  { key: "profile", label: "Profile" },
];

function GeneralSettingsTab() {
  const { toast } = useToast();
  const [business, setBusiness] = useState<BusinessSettings>({
    name: "",
    email: "",
    phone: "",
    address: "",
    description: "",
  });
  const [branding, setBranding] = useState<BrandingSettings>({
    primaryColor: "#059669",
    secondaryColor: "#1f2937",
    logoUrl: undefined,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [unsaved, setUnsaved] = useState(false);

  const loadBusiness = async () => {
    try {
      const data = await getBusinessSettings();
      setBusiness(data);
    } catch {}
  };
  const loadBranding = async () => {
    try {
      const data = await getBrandingSettings();
      setBranding(data);
    } catch {}
  };
  useEffect(() => {
    loadBusiness();
    loadBranding();
  }, []);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    const nameErr = validateRequired(business.name, "Business name");
    if (nameErr) next.name = nameErr;
    const emailErr = validateEmail(business.email);
    if (emailErr) next.email = emailErr;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await updateBusinessSettings(business);
      await updateBrandingSettings(branding);
      toast({ title: "Settings saved", description: "Your business and branding settings have been updated" });
      setUnsaved(false);
    } catch (err: any) {
      toast({
        title: "Save failed",
        variant: "destructive",
        description: err.message || "Unable to save settings. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-text">General / Branding</h2>
        <p className="text-text-muted">Configure your business identity and brand colors</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-semibold">Business Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Business Name</label>
            <Input
              placeholder="Nexvora Demo Business"
              value={business.name}
              onChange={(e) => {
                setBusiness({ ...business, name: e.target.value });
                setUnsaved(true);
              }}
              className={cn(errors.name ? "border-danger" : "")}
            />
            {errors.name && <p className="text-xs text-danger">{errors.name}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Business Description</label>
            <Textarea
              placeholder="Describe your business..."
              value={business.description}
              onChange={(e) => {
                setBusiness({ ...business, description: e.target.value });
                setUnsaved(true);
              }}
              className="h-24"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Business Email</label>
            <Input
              type="email"
              placeholder="you@company.com"
              value={business.email}
              onChange={(e) => {
                setBusiness({ ...business, email: e.target.value });
                setUnsaved(true);
              }}
              className={cn(errors.email ? "border-danger" : "")}
            />
            {errors.email && <p className="text-xs text-danger">{errors.email}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Business Phone</label>
            <Input
              type="tel"
              placeholder="+1 (555) 000-0000"
              value={business.phone}
              onChange={(e) => {
                setBusiness({ ...business, phone: e.target.value });
                setUnsaved(true);
              }}
              className={cn(errors.phone ? "border-danger" : "")}
            />
            {errors.phone && <p className="text-xs text-danger">{errors.phone}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Business Address</label>
            <Input
              placeholder="123 Business Street, City, State 12345"
              value={business.address}
              onChange={(e) => {
                setBusiness({ ...business, address: e.target.value });
                setUnsaved(true);
              }}
            />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="font-semibold">Branding</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Primary Color</label>
            <Input
              type="color"
              value={branding.primaryColor}
              onChange={(e) => {
                setBranding({ ...branding, primaryColor: e.target.value });
                setUnsaved(true);
              }}
              className="h-9 w-auto p-0 bg-transparent border-0 cursor-pointer"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Secondary Color</label>
            <Input
              type="color"
              value={branding.secondaryColor}
              onChange={(e) => {
                setBranding({ ...branding, secondaryColor: e.target.value });
                setUnsaved(true);
              }}
              className="h-9 w-auto p-0 bg-transparent border-0 cursor-pointer"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Logo URL</label>
            <Input
              placeholder="https://cdn.example.com/logo.png"
              value={branding.logoUrl ?? ""}
              onChange={(e) => {
                setBranding({ ...branding, logoUrl: e.target.value || undefined });
                setUnsaved(true);
              }}
            />
          </div>
        </CardContent>
      </Card>
      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={() => {
            loadBusiness();
            loadBranding();
            setUnsaved(false);
          }}
          disabled={submitting || !unsaved}
        >
          Discard Changes
        </Button>
        <Button onClick={handleSave} disabled={submitting || !unsaved} className="px-6">
          {submitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}

function BusinessHoursSettingsTab() {
  const { toast } = useToast();
  const [hours, setHours] = useState<BusinessHoursSettings>({});
  const [submitting, setSubmitting] = useState(false);
  const [unsaved, setUnsaved] = useState(false);

  const loadHours = async () => {
    try {
      const data = await getBusinessHours();
      setHours(data);
    } catch {}
  };
  useEffect(() => {
    loadHours();
  }, []);

  const updateDayHours = (day: string, field: "open" | "close" | "closed", value: string | boolean) => {
    setHours((prev) => {
      const next: BusinessHoursSettings = { ...prev };
      const current = prev[day] || { open: "09:00", close: "17:00", closed: false };
      if (field === "closed") {
        next[day] = { ...current, closed: value as boolean };
        if (value as boolean) {
          next[day].open = "";
          next[day].close = "";
        }
      } else {
        next[day] = { ...current, [field]: value as string };
      }
      return next;
    });
    setUnsaved(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await updateBusinessHours(hours);
      toast({ title: "Business hours saved", description: "Your working hours have been updated" });
      setUnsaved(false);
    } catch (err: any) {
      toast({
        title: "Save failed",
        variant: "destructive",
        description: err.message || "Unable to save business hours. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-text">Business Hours</h2>
        <p className="text-text-muted">Set your working hours for each day</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-semibold">Weekly Schedule</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {DAYS_OF_WEEK.map((day) => {
            const dayHours = hours[day] || { open: "09:00", close: "17:00", closed: false };
            return (
              <div key={day} className="flex items-center justify-between p-3 border-b border-border/50 last:border-0 rounded-lg hover:bg-surface-hover transition-colors">
                <span className="text-sm text-text">{DAY_LABELS[day]}</span>
                <div className="flex items-center gap-2">
                  <select
                    value={dayHours.closed ? "" : dayHours.open}
                    onChange={(e) => updateDayHours(day, "open", e.target.value)}
                    disabled={dayHours.closed}
                    className="w-24 px-2 py-1.5 rounded-md border border-border bg-surface text-sm focus:outline-none focus:ring-1 focus:ring-border-focus disabled:opacity-50"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  <span className="text-xs text-text-muted disabled:opacity-50">to</span>
                  <select
                    value={dayHours.closed ? "" : dayHours.close}
                    onChange={(e) => updateDayHours(day, "close", e.target.value)}
                    disabled={dayHours.closed}
                    className="w-24 px-2 py-1.5 rounded-md border border-border bg-surface text-sm focus:outline-none focus:ring-1 focus:ring-border-focus disabled:opacity-50"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateDayHours(day, "closed", !dayHours.closed)}
                    className="h-8 px-2"
                  >
                    {dayHours.closed ? "Open" : "Closed"}
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={() => {
            loadHours();
            setUnsaved(false);
          }}
          disabled={submitting || !unsaved}
        >
          Discard Changes
        </Button>
        <Button onClick={handleSave} disabled={submitting || !unsaved} className="px-6">
          {submitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}

function PipelineSettingsTab() {
  const { toast } = useToast();
  const [stages, setStages] = useState<{ id: string; name: string; color: string; sortOrder: number }[]>([]);
  const [newStageName, setNewStageName] = useState("");
  const [newStageColor, setNewStageColor] = useState("#64748B");
  const [submitting, setSubmitting] = useState(false);
  const [unsaved, setUnsaved] = useState(false);

  const loadStages = async () => {
    try {
      const data = await getPipelineStages();
      setStages(
        data.map((s, index) => ({
          id: s.id,
          name: s.name,
          color: s.color,
          sortOrder: index,
        }))
      );
    } catch {}
  };
  useEffect(() => {
    loadStages();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const updates = stages.map((s) => ({ id: s.id, name: s.name, color: s.color, sortOrder: s.sortOrder }));
      await updatePipelineStages(updates);
      toast({ title: "Pipeline stages saved", description: "Your sales pipeline stages have been updated" });
      setUnsaved(false);
    } catch (err: any) {
      toast({
        title: "Save failed",
        variant: "destructive",
        description: err.message || "Unable to save pipeline stages. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const addStage = () => {
    if (!newStageName.trim()) return;
    setStages((prev) => [
      ...prev,
      { id: "stage-" + Date.now(), name: newStageName, color: newStageColor, sortOrder: prev.length },
    ]);
    setNewStageName("");
    setUnsaved(true);
  };
  const removeStage = (id: string) => {
    setStages((prev) => prev.filter((s) => s.id !== id));
    setUnsaved(true);
  };
  const updateStageName = (id: string, name: string) => {
    setStages((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
    setUnsaved(true);
  };
  const updateStageColor = (id: string, color: string) => {
    setStages((prev) => prev.map((s) => (s.id === id ? { ...s, color } : s)));
    setUnsaved(true);
  };
  const moveStage = (id: string, direction: "up" | "down") => {
    setStages((prev) => {
      const index = prev.findIndex((s) => s.id === id);
      if (direction === "up" && index > 0) {
        const next = [...prev];
        [next[index], next[index - 1]] = [next[index - 1], next[index]];
        next[index - 1].sortOrder = index - 1;
        next[index].sortOrder = index;
        return next;
      }
      if (direction === "down" && index < prev.length - 1) {
        const next = [...prev];
        [next[index], next[index + 1]] = [next[index + 1], next[index]];
        next[index].sortOrder = index;
        next[index + 1].sortOrder = index + 1;
        return next;
      }
      return prev;
    });
    setUnsaved(true);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-text">Pipeline Stages</h2>
        <p className="text-text-muted">Configure your sales pipeline stages</p>
      </div>
      <div className="space-y-4">
        {stages.length === 0 ? (
          <div className="flex items-center justify-center p-8 text-center text-text-muted">No pipeline stages configured</div>
        ) : (
          stages.map((stage, index) => (
            <div key={stage.id} className="flex items-center justify-between p-3 border-b border-border/50 last:border-0 rounded-lg hover:bg-surface-hover transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: stage.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <Input
                  value={stage.name}
                  onChange={(e) => updateStageName(stage.id, e.target.value)}
                  className="text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={stage.color}
                  onChange={(e) => updateStageColor(stage.id, e.target.value)}
                  className="h-8 w-auto p-0 bg-transparent border-0 cursor-pointer"
                />
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0"
                    onClick={() => moveStage(stage.id, "up")}
                    disabled={index === 0}
                  >
                    <ChevronUp className="w-3 h-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0"
                    onClick={() => moveStage(stage.id, "down")}
                    disabled={index === stages.length - 1}
                  >
                    <ChevronDown className="w-3 h-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-danger" onClick={() => removeStage(stage.id)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Input
            placeholder="New stage name"
            value={newStageName}
            onChange={(e) => setNewStageName(e.target.value)}
            className="flex-1"
          />
          <Input
            type="color"
            value={newStageColor}
            onChange={(e) => setNewStageColor(e.target.value)}
            className="h-9 w-auto p-0 bg-transparent border-0 cursor-pointer"
          />
          <Button variant="outline" size="sm" onClick={addStage} disabled={!newStageName.trim() || submitting}>
            <Plus className="w-3 h-3" /> Add Stage
          </Button>
        </div>
      </div>
      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={() => {
            loadStages();
            setUnsaved(false);
          }}
          disabled={submitting || !unsaved}
        >
          Discard Changes
        </Button>
        <Button onClick={handleSave} disabled={submitting || !unsaved} className="px-6">
          {submitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}

function CustomFieldsSettingsTab() {
  const { toast } = useToast();
  const [fields, setFields] = useState<CustomField[]>([]);
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState<CustomField["type"]>("text");
  const [newFieldRequired, setNewFieldRequired] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [unsaved, setUnsaved] = useState(false);

  const loadFields = async () => {
    try {
      const data = await getCustomFields();
      setFields(data);
    } catch {}
  };
  useEffect(() => {
    loadFields();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await updateCustomFields(fields);
      toast({ title: "Custom fields saved", description: "Your custom contact fields have been updated" });
      setUnsaved(false);
    } catch (err: any) {
      toast({
        title: "Save failed",
        variant: "destructive",
        description: err.message || "Unable to save custom fields. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const addField = () => {
    if (!newFieldName.trim()) return;
    setFields((prev) => [
      ...prev,
      { id: "field-" + Date.now(), name: newFieldName, type: newFieldType, required: newFieldRequired },
    ]);
    setNewFieldName("");
    setUnsaved(true);
  };
  const removeField = (id: string) => {
    setFields((prev) => prev.filter((c) => c.id !== id));
    setUnsaved(true);
  };
  const updateFieldName = (id: string, name: string) => {
    setFields((prev) => prev.map((c) => (c.id === id ? { ...c, name } : c)));
    setUnsaved(true);
  };
  const updateFieldType = (id: string, type: CustomField["type"]) => {
    setFields((prev) => prev.map((c) => (c.id === id ? { ...c, type } : c)));
    setUnsaved(true);
  };
  const toggleRequired = (id: string) => {
    setFields((prev) => prev.map((c) => (c.id === id ? { ...c, required: !c.required } : c)));
    setUnsaved(true);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-text">Custom Fields</h2>
        <p className="text-text-muted">Add custom fields to contact records</p>
      </div>
      <div className="space-y-4">
        {fields.length === 0 ? (
          <div className="flex items-center justify-center p-8 text-center text-text-muted">No custom fields configured</div>
        ) : (
          fields.map((field) => (
            <div key={field.id} className="flex items-center justify-between p-3 border-b border-border/50 last:border-0 rounded-lg hover:bg-surface-hover transition-colors">
              <div className="flex items-center gap-3">
                <span className="text-xs border border-border/50 px-2 py-0.5 rounded text-text-muted">{field.type}</span>
                <span className="text-sm text-text">{field.name}</span>
                {field.required && <span className="text-xs text-text-muted">Required</span>}
              </div>
              <div className="flex items-center gap-1">
                <select
                  value={field.type}
                  onChange={(e) => updateFieldType(field.id, e.target.value as CustomField["type"])}
                  className="text-xs border border-border rounded px-2 py-1 bg-surface"
                >
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="date">Date</option>
                  <option value="dropdown">Dropdown</option>
                  <option value="checkbox">Checkbox</option>
                </select>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0"
                  onClick={() => toggleRequired(field.id)}
                >
                  {field.required ? "Required" : "Optional"}
                </Button>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-danger" onClick={() => removeField(field.id)}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Input
            placeholder="Field name"
            value={newFieldName}
            onChange={(e) => setNewFieldName(e.target.value)}
            className="flex-1"
          />
          <select
            value={newFieldType}
            onChange={(e) => setNewFieldType(e.target.value as CustomField["type"])}
            className="border border-border rounded px-2 py-2 bg-surface text-sm"
          >
            <option value="text">Text</option>
            <option value="number">Number</option>
            <option value="date">Date</option>
            <option value="dropdown">Dropdown</option>
            <option value="checkbox">Checkbox</option>
          </select>
          <label className="flex items-center gap-1 text-xs cursor-pointer select-none">
            <input
              type="checkbox"
              checked={newFieldRequired}
              onChange={(e) => setNewFieldRequired(e.target.checked)}
              className="w-4 h-4 rounded border border-border bg-surface"
            />
            Required
          </label>
          <Button variant="outline" size="sm" onClick={addField} disabled={!newFieldName.trim() || submitting}>
            <Plus className="w-3 h-3" /> Add Field
          </Button>
        </div>
      </div>
      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={() => {
            loadFields();
            setUnsaved(false);
          }}
          disabled={submitting || !unsaved}
        >
          Discard Changes
        </Button>
        <Button onClick={handleSave} disabled={submitting || !unsaved} className="px-6">
          {submitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}

function WhatsAppSettingsTab() {
  const { toast } = useToast();
  const [connection, setConnection] = useState<WhatsAppConnection>({
    id: "",
    status: "disconnected",
    businessName: undefined,
    phoneNumber: undefined,
  });
  const [submitting, setSubmitting] = useState(false);
  const [testing, setTesting] = useState(false);

  const loadConnection = async () => {
    try {
      const data = await getWhatsAppConnection();
      setConnection(data);
    } catch {}
  };
  useEffect(() => {
    loadConnection();
  }, []);

  const handleTestConnection = async () => {
    setTesting(true);
    try {
      const result = await testWhatsAppConnection();
      toast({
        title: result.success ? "Connection tested" : "Test failed",
        description: result.message,
      });
      if (result.success) {
        setConnection((prev) => ({
          ...prev,
          status: "connected",
          businessName: "Nexvora Demo Business",
          phoneNumber: "+1 (555) 000-0000",
        }));
      }
    } catch (err: any) {
      toast({ title: "Test failed", variant: "destructive", description: err.message || "Unable to test connection" });
    } finally {
      setTesting(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm("Are you sure you want to disconnect your WhatsApp business number?")) {
      return;
    }
    setSubmitting(true);
    try {
      await disconnectWhatsApp();
      setConnection({ id: "", status: "disconnected", businessName: undefined, phoneNumber: undefined });
      toast({ title: "Disconnected", description: "WhatsApp has been disconnected" });
    } catch (err: any) {
      toast({ title: "Disconnect failed", variant: "destructive", description: err.message || "Unable to disconnect" });
    } finally {
      setSubmitting(false);
    }
  };

  const statusConfig: Record<string, { label: string; color: string }> = {
    connected: { label: "Connected", color: "text-green-700" },
    disconnected: { label: "Disconnected", color: "text-text-muted" },
    error: { label: "Error", color: "text-danger" },
  };
  const config = statusConfig[connection.status] || statusConfig.disconnected;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-text">WhatsApp Connection</h2>
        <p className="text-text-muted">Connect your WhatsApp Business account to manage conversations</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-semibold">Connection Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full ${connection.status === "connected" ? "bg-green-100 text-green-700" : "bg-surface text-text-muted"} flex items-center justify-center`}>
              {connection.status === "connected" ? (
                <Phone className="w-4 h-4" />
              ) : (
                <Smartphone className="w-4 h-4" />
              )}
            </div>
            <div>
              <p className={`text-sm font-medium ${config.color}`}>{config.label}</p>
              {connection.businessName && <p className="text-xs text-text-muted">{connection.businessName}</p>}
              {connection.phoneNumber && <p className="text-xs text-text-muted">{connection.phoneNumber}</p>}
            </div>
          </div>
          {connection.status === "connected" ? (
            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={handleDisconnect} disabled={submitting}>
                {submitting ? "Disconnecting..." : "Disconnect"}
              </Button>
              <Button onClick={handleTestConnection} disabled={testing}>
                {testing ? "Testing..." : "Test Connection"}
              </Button>
            </div>
          ) : (
            <Button variant="outline" onClick={handleTestConnection} disabled={testing}>
              {testing ? "Testing..." : "Connect WhatsApp"}
            </Button>
          )}
        </CardContent>
      </Card>
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-amber-800 text-sm">
        <p className="font-medium">Access tokens are never stored in this frontend.</p>
        <p className="text-text-muted">WhatsApp connection is handled through secure backend channels during development.</p>
      </div>
    </div>
  );
}

function ProfileSettingsTab() {
  const { toast } = useToast();
  const [profile, setProfile] = useState<ProfileUpdate>({ name: "", email: "", avatar: undefined });
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [unsaved, setUnsaved] = useState(false);

  const loadProfile = async () => {
    try {
      const data = await getProfile();
      setProfile({ name: data.name, email: data.email, avatar: data.avatar });
    } catch {}
  };
  useEffect(() => {
    loadProfile();
  }, []);

  const validateProfile = (): boolean => {
    const next: Record<string, string> = {};
    const nameErr = validateRequired(profile.name, "Full name");
    if (nameErr) next.name = nameErr;
    const emailErr = validateEmail(profile.email);
    if (emailErr) next.email = emailErr;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateProfile()) return;
    setSubmitting(true);
    try {
      await updateProfile(profile);
      toast({ title: "Profile updated", description: "Your profile information has been saved" });
      setUnsaved(false);
    } catch (err: any) {
      toast({
        title: "Update failed",
        variant: "destructive",
        description: err.message || "Unable to update profile. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const validatePasswordChange = (): boolean => {
    const next: Record<string, string> = {};
    if (!currentPassword) next.currentPassword = "Current password is required";
    const newPassErr = validatePassword(newPassword);
    if (newPassErr) next.newPassword = newPassErr;
    if (newPassword !== confirmPassword) next.confirmPassword = "Passwords do not match";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePasswordChange()) return;
    setSubmitting(true);
    try {
      await changePassword({ currentPassword, newPassword, confirmPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setErrors({});
      toast({ title: "Password changed", description: "Your password has been updated successfully" });
    } catch (err: any) {
      toast({
        title: "Password change failed",
        variant: "destructive",
        description: err.message || "Unable to change password. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-text">Profile Settings</h2>
        <p className="text-text-muted">Manage your personal account settings</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-semibold">Profile Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Full Name</label>
            <Input
              value={profile.name}
              onChange={(e) => {
                setProfile({ ...profile, name: e.target.value });
                setUnsaved(true);
              }}
              className={cn(errors.name ? "border-danger" : "")}
            />
            {errors.name && <p className="text-xs text-danger">{errors.name}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Email Address</label>
            <Input
              type="email"
              placeholder="you@company.com"
              value={profile.email}
              onChange={(e) => {
                setProfile({ ...profile, email: e.target.value });
                setUnsaved(true);
              }}
              className={cn(errors.email ? "border-danger" : "")}
            />
            {errors.email && <p className="text-xs text-danger">{errors.email}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Profile Avatar</label>
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                {profile.name?.charAt(0) || "U"}
              </div>
              <Button variant="outline" size="sm">
                Change Avatar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="font-semibold">Change Password</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Current Password</label>
            <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">New Password</label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={cn(errors.newPassword ? "border-danger" : "")}
            />
            {errors.newPassword && <p className="text-xs text-danger">{errors.newPassword}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Confirm Password</label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={cn(errors.confirmPassword ? "border-danger" : "")}
            />
            {errors.confirmPassword && <p className="text-xs text-danger">{errors.confirmPassword}</p>}
          </div>
        </CardContent>
        <div className="flex justify-end pt-3">
          <Button onClick={handleChangePassword} disabled={submitting} className="px-6">
            {submitting ? "Changing..." : "Change Password"}
          </Button>
        </div>
      </Card>
      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={() => {
            loadProfile();
            setUnsaved(false);
          }}
          disabled={submitting || !unsaved}
        >
          Discard Changes
        </Button>
        <Button onClick={handleSaveProfile} disabled={submitting || !unsaved} className="px-6">
          {submitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTabKey>("general");

  return (
    <DashboardLayout title="Settings">
      <div className="flex flex-col h-full w-full">
        <div className="flex w-full border-b border-border">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={cn(
                "text-sm font-medium px-4 py-3 flex-1 transition-colors",
                activeTab === tab.key ? "border-b-2 border-primary text-primary" : "text-text-muted hover:text-text"
              )}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "general" && <GeneralSettingsTab />}
          {activeTab === "hours" && <BusinessHoursSettingsTab />}
          {activeTab === "pipeline" && <PipelineSettingsTab />}
          {activeTab === "fields" && <CustomFieldsSettingsTab />}
          {activeTab === "whatsapp" && <WhatsAppSettingsTab />}
          {activeTab === "profile" && <ProfileSettingsTab />}
        </div>
      </div>
    </DashboardLayout>
  );
}
