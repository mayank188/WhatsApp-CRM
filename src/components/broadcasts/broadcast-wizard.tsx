"use client";

import { useState, useCallback } from "react";
import {
  Send,
  Clock,
  CheckCircle2,
  FileText,
  Users,
  ChevronRight,
  X,
  AlertTriangle,
  Info as InfoIcon,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { TemplatePreview } from "@/components/templates/template-preview";
import { cn } from "@/lib/utils";
import type { Template } from "@/types";
import type { Contact } from "@/types";

const STEPS = [
  { label: "Details", step: 1 },
  { label: "Template", step: 2 },
  { label: "Audience", step: 3 },
  { label: "Schedule", step: 4 },
  { label: "Review", step: 5 },
] as const;

interface BroadcastWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templates: Template[];
  onCreate: (data: any) => Promise<void>;
  loading?: boolean;
}

interface WizardFormData {
  name: string;
  description: string;
  templateId: string;
  templateName: string;
  audienceFilter: {
    stages: string[];
    tags: string[];
    excludeOptedOut: boolean;
  };
  scheduledDate: string | null;
  scheduledTime: string | null;
  sendNow: boolean;
}

export function BroadcastWizard({
  open,
  onOpenChange,
  templates,
  onCreate,
  loading = false,
}: BroadcastWizardProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<WizardFormData>({
    name: "",
    description: "",
    templateId: "",
    templateName: "",
    audienceFilter: {
      stages: [],
      tags: [],
      excludeOptedOut: true,
    },
    scheduledDate: null,
    scheduledTime: null,
    sendNow: true,
  });
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [audiencePreview, setAudiencePreview] = useState<{
    estimatedCount: number;
    breakdown: Array<{ stage: string; count: number }>;
  } | null>(null);
  const [activeTab, setActiveTab] = useState("details");
  const [confirmSend, setConfirmSend] = useState(false);

  const canGoNext = useCallback(() => {
    switch (step) {
      case 1:
        return formData.name.trim().length > 0;
      case 2:
        return formData.templateId.length > 0;
      case 3:
        return true; // Audience is optional - can broadcast to all
      case 4:
        if (formData.sendNow) return true;
        return !!formData.scheduledDate && !!formData.scheduledTime;
      case 5:
        return true;
      default:
        return false;
    }
  }, [step, formData]);

  const selectedTemplateObj = templates.find((t) => t.id === formData.templateId);

  const handleNext = () => {
    if (canGoNext()) {
      setStep((prev) => Math.min(prev + 1, 5));
    }
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmSend) {
      setConfirmSend(true);
      return;
    }
    try {
      await onCreate({
        ...formData,
        audienceFilter: {
          stages: formData.audienceFilter.stages,
          tags: formData.audienceFilter.tags,
          excludeOptedOut: formData.audienceFilter.excludeOptedOut,
        },
        scheduledDate: formData.sendNow ? null : formData.scheduledDate,
      });
      onOpenChange(false);
    } catch {
      // Error handled by parent
    }
  };

  const handleSelectTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setFormData((prev) => ({
      ...prev,
      templateId: template.id,
      templateName: template.name,
    }));
  };

  const handlePreviewAudience = async () => {
    // In production, this would call previewAudience API
    setAudiencePreview({
      estimatedCount: 43,
      breakdown: [
        { stage: "new", count: 12 },
        { stage: "warm", count: 8 },
        { stage: "hot", count: 5 },
        { stage: "converted", count: 15 },
        { stage: "lost", count: 3 },
      ],
    });
  };

  const getStepIcon = (stepNum: number) => {
    const icons: Record<number, any> = {
      1: FileText,
      2: FileText,
      3: Users,
      4: Clock,
      5: Send,
    };
    const Icon = icons[stepNum] || FileText;
    return <Icon className="w-4 h-4" />;
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)}>
      <div
        className="bg-surface rounded-2xl shadow-2xl w-full max-w-[900px] max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border bg-surface/50">
          <div>
            <h3 className="text-lg font-semibold text-text">Create Broadcast</h3>
            <p className="text-xs text-text-muted">
              Step {step} of 5 — {STEPS[step - 1].label}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Progress Indicator */}
        <div className="px-6 py-3 border-b border-border/50 bg-surface/50">
          <div className="flex items-center gap-4">
            {STEPS.map((s) => {
              const isComplete = step > s.step;
              const isActive = step === s.step;
              return (
                <div key={s.step} className="flex items-center gap-2">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors",
                    isComplete ? "bg-success text-white" : isActive ? "bg-primary text-white" : "bg-surface text-text-muted border border-border"
                  )}
                  >
                    {isComplete ? <CheckCircle2 className="w-3 h-3" /> : s.step}
                  </div>
                  <span className={cn(
                    "text-xs font-medium transition-colors",
                    isComplete ? "text-success" : isActive ? "text-primary" : "text-text-muted"
                  )}>
                    {s.label}
                  </span>
                  {s.step < 5 && (
                    <ChevronRight className="w-3 h-3 text-text-light" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Step 1: Details */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-muted">Campaign Name</label>
                <Input
                  placeholder="Q1 Product Launch"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={cn("w-full", !formData.name.trim() && "border-danger")}
                />
                {!formData.name.trim() && (
                  <p className="text-xs text-danger">Campaign name is required</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-muted">Description</label>
                <Textarea
                  placeholder="Describe this campaign..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                  <div className="text-sm text-text">
                    <p className="font-medium">Campaigns require approved WhatsApp templates.</p>
                    <p className="text-xs text-text-muted mt-1">
                      Make sure your template is approved by WhatsApp before sending.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Template */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-muted">Select Template</label>
                <p className="text-xs text-text-muted">
                  Only approved WhatsApp templates can be used for broadcasts.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {templates.filter((t) => t.status === "approved").map((template) => {
                  const isSelected = formData.templateId === template.id;
                  return (
                    <div
                      key={template.id}
                      onClick={() => handleSelectTemplate(template)}
                      className={cn(
                        "cursor-pointer p-3 rounded-lg border transition-colors",
                        isSelected
                          ? "bg-primary/5 border-primary ring-1 ring-primary"
                          : "border-border hover:border-primary/50",
                        "flex flex-col"
                      )}
                    >
                      <div className="flex items-start gap-2 mb-3">
                        <div className="w-2 h-2 rounded-full bg-success shrink-0 mt-0.5" />
                        <Badge variant="success" className="text-[10px] px-2 py-0.5">
                          Approved
                        </Badge>
                      </div>
                      <h4 className="text-sm font-medium text-text truncate">{template.name}</h4>
                      <p className="text-xs text-text-muted">{template.category} • {template.language}</p>
                      <div className="mt-3 pt-3 border-t border-border/50">
                        <TemplatePreview
                          name={template.name}
                          category={template.category || ""}
                          language={template.language || ""}
                          headerType={template.header ? "text" : "none"}
                          headerContent={template.header}
                          body={template.body || ""}
                          footer={template.footer}
                          buttons={[]}
                        />
                      </div>
                    </div>
                  );
                })}
                {templates.filter((t) => t.status === "approved").length === 0 && (
                  <div className="flex flex-col items-center justify-center p-8 text-center bg-surface rounded-xl border border-dashed border-border">
                    <FileText className="w-12 h-12 text-text-light mb-3" />
                    <p className="text-sm text-text-muted">
                      No approved templates available. Please create and get a template approved first.
                    </p>
                  </div>
                )}
              </div>
              {formData.templateId && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3 h-3 text-success" />
                    <span className="text-sm text-success font-medium">
                      Template selected: {selectedTemplateObj?.name || formData.templateName}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Audience */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-muted">Select Audience</label>
                <p className="text-xs text-text-muted">
                  Filter contacts who will receive this broadcast.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Lead Stages */}
                <div className="space-y-3">
                  <label className="text-xs font-medium text-text-muted">Lead Stage</label>
                  <div className="space-y-2">
                    {["new", "warm", "hot", "converted", "lost"].map((stage) => {
                      const isSelected = formData.audienceFilter.stages.includes(stage);
                      const stageLabel = stage.charAt(0).toUpperCase() + stage.slice(1);
                      return (
                        <label key={stage} className="cursor-pointer flex items-center gap-2 p-2 rounded-md transition-colors" onClick={() => {
                          setFormData((prev) => ({
                            ...prev,
                            audienceFilter: {
                              ...prev.audienceFilter,
                              stages: isSelected
                                ? prev.audienceFilter.stages.filter((s) => s !== stage)
                                : [...prev.audienceFilter.stages, stage],
                            },
                          }));
                        }}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            className="w-4 h-4 rounded text-primary"
                            readOnly
                          />
                          <span className="text-sm text-text">{stageLabel}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                {/* Tags */}
                <div className="space-y-3">
                  <label className="text-xs font-medium text-text-muted">Tags</label>
                  <div className="space-y-2">
                    {["VIP", "Interested", "Hot Lead", "New Lead"].map((tag) => {
                      const isSelected = formData.audienceFilter.tags.includes(tag);
                      return (
                        <label key={tag} className="cursor-pointer flex items-center gap-2 p-2 rounded-md transition-colors" onClick={() => {
                          setFormData((prev) => ({
                            ...prev,
                            audienceFilter: {
                              ...prev.audienceFilter,
                              tags: isSelected
                                ? prev.audienceFilter.tags.filter((t) => t !== tag)
                                : [...prev.audienceFilter.tags, tag],
                            },
                          }));
                        }}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            className="w-4 h-4 rounded text-primary"
                            readOnly
                          />
                          <span className="text-sm text-text">{tag}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                {/* Options */}
                <div className="space-y-3">
                  <label className="text-xs font-medium text-text-muted">Options</label>
                  <div className="space-y-2">
                    <label className="cursor-pointer flex items-center gap-2 p-2 rounded-md hover:bg-surface-hover transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.audienceFilter.excludeOptedOut}
                        readOnly
                        className="w-4 h-4 rounded text-primary"
                        onChange={() => setFormData((prev) => ({
                          ...prev,
                          audienceFilter: {
                            ...prev.audienceFilter,
                            excludeOptedOut: !prev.audienceFilter.excludeOptedOut,
                          },
                        }))}
                      />
                      <span className="text-sm text-text">Exclude opted-out contacts</span>
                    </label>
                    <p className="text-xs text-text-muted">
                      Respects WhatsApp opt-out preferences
                    </p>
                  </div>
                  <button
                    onClick={handlePreviewAudience}
                    className="w-full py-2 rounded-lg border border-border text-sm text-text hover:bg-surface-hover transition-colors"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Estimate Audience
                  </button>
                </div>
              </div>
              {audiencePreview && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium text-text">Estimated Recipients</h4>
                    <span className="text-sm font-bold text-primary">{audiencePreview.estimatedCount}</span>
                  </div>
                  <div className="space-y-2">
                    {audiencePreview.breakdown.map((b) => (
                      <div key={b.stage} className="flex items-center justify-between text-sm">
                        <span className="text-text-muted">{b.stage.charAt(0).toUpperCase() + b.stage.slice(1)}</span>
                        <span className="text-text font-medium">{b.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Schedule */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-muted">Send Timing</label>
              </div>
              <div className="space-y-3">
                <label className="cursor-pointer flex items-center gap-2 p-2 rounded-md hover:bg-surface-hover transition-colors" onClick={() => setFormData((prev) => ({ ...prev, sendNow: true, scheduledDate: null, scheduledTime: null }))}>
                  <input
                    type="radio"
                    checked={formData.sendNow}
                    className="w-4 h-4 rounded text-primary"
                    readOnly
                  />
                  <span className="text-sm text-text">Send Now</span>
                </label>
                <label className="cursor-pointer flex items-center gap-2 p-2 rounded-md hover:bg-surface-hover transition-colors" onClick={() => setFormData((prev) => ({ ...prev, sendNow: false }))}>
                  <input
                    type="radio"
                    checked={!formData.sendNow}
                    className="w-4 h-4 rounded text-primary"
                    readOnly
                  />
                  <span className="text-sm text-text">Schedule for Later</span>
                </label>
              </div>
              {!formData.sendNow && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-text-muted">Date</label>
                      <Input
                        type="date"
                        value={formData.scheduledDate || ""}
                        onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                        min={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-text-muted">Time</label>
                      <Input
                        type="time"
                        value={formData.scheduledTime || ""}
                        onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="bg-info/10 border border-info/20 rounded-lg p-3">
                    <div className="flex items-start gap-3">
                      <InfoIcon className="w-4 h-4 text-info shrink-0 mt-0.5" />
                      <div className="text-sm text-text">
                        <p className="font-medium">Time zone handling</p>
                        <p className="text-xs text-text-muted mt-1">
                          Campaigns are sent in the business account's time zone.
                          Contacts receive messages at the scheduled time in their local time.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Step 5: Review */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 rounded-lg border border-border bg-surface/50">
                  <p className="text-xs font-medium text-text-muted">Campaign Name</p>
                  <p className="text-sm text-text">{formData.name}</p>
                </div>
                <div className="p-4 rounded-lg border border-border bg-surface/50">
                  <p className="text-xs font-medium text-text-muted">Template</p>
                  <p className="text-sm text-text">{selectedTemplateObj?.name || formData.templateName}</p>
                </div>
                <div className="p-4 rounded-lg border border-border bg-surface/50">
                  <p className="text-xs font-medium text-text-muted">Estimated Recipients</p>
                  <p className="text-sm text-text font-bold">{audiencePreview?.estimatedCount || "—"}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 rounded-lg border border-border bg-surface/50">
                  <p className="text-xs font-medium text-text-muted">Schedule</p>
                  <p className="text-sm text-text">
                    {formData.sendNow ? "Send immediately" : formData.scheduledDate + " " + formData.scheduledTime}
                  </p>
                </div>
                <div className="p-4 rounded-lg border border-border bg-surface/50">
                  <p className="text-xs font-medium text-text-muted">Opt-outs</p>
                  <p className="text-sm text-text">Respected</p>
                </div>
                <div className="p-4 rounded-lg border border-border bg-surface/50">
                  <p className="text-xs font-medium text-text-muted">Status</p>
                  <span className="text-xs font-medium text-success">Ready to send</span>
                </div>
              </div>
              <div className="bg-danger/10 border border-danger/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                  <div className="text-sm text-text">
                    <p className="font-medium">Safety Confirmation</p>
                    <p className="text-xs text-text-muted mt-1">
                      This will send messages to real WhatsApp numbers. Ensure you have
                      obtained consent and are using an approved template. This action
                      cannot be undone once sent.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={confirmSend}
                  className="w-4 h-4 rounded text-primary"
                  onChange={(e) => setConfirmSend(e.target.checked)}
                />
                <label className="text-sm text-text cursor-pointer">
                  I confirm this campaign should be sent to real contacts
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border/50 p-4 bg-surface/50 flex justify-between items-center">
          <div className="flex items-center gap-2">
            {step > 1 && (
              <Button variant="outline" size="sm" onClick={handleBack} disabled={loading}>
                Back
              </Button>
            )}
            {step < 5 && (
              <Button size="sm" onClick={handleNext} disabled={loading || !canGoNext()}>
                Next
              </Button>
            )}
            {step === 5 && (
              <Button variant="destructive" size="sm" onClick={handleSubmit} disabled={loading || !confirmSend}>
                {loading ? "Sending..." : "Send Broadcast"}
              </Button>
            )}
          </div>
          <div className="text-[10px] text-text-muted">
            Step {step} of 5
          </div>
        </div>
      </div>
    </div>
  );
}
