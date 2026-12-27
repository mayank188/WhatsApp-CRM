"use client";

import { useState, useEffect } from "react";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  X,
  ChevronRight,
  Image as ImageIcon,
  Text as TextIcon,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TemplatePreview } from "./template-preview";

const CATEGORY_OPTIONS = ["Marketing", "Utility", "Authentication"];
const LANGUAGE_OPTIONS = ["English", "Spanish", "French", "Portuguese", "German"];

const HEADER_TYPE_OPTIONS = [
  { value: "none", label: "No Header", icon: TextIcon },
  { value: "text", label: "Text Header", icon: TextIcon },
  { value: "media", label: "Media Header", icon: ImageIcon },
];

const BUTTON_TYPE_OPTIONS = [
  { value: "quick_reply", label: "Quick Reply" },
  { value: "call_to_action", label: "Call to Action" },
];

const MAX_BODY_LENGTH = 1024;
const MAX_BUTTONS = 3;
const VARIABLE_REGEX = /\{\{\d+\}\}/g;

interface TemplateFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template?: Template;
  categories: string[];
  languages: string[];
  onSave: (data: any) => Promise<void>;
  loading?: boolean;
}

interface Template {
  id: string;
  name: string;
  category: string;
  language: string;
  status: string;
  header: string;
  body: string;
  footer: string;
  buttons: string[];
  lastUpdated: string;
}

interface FormErrors {
  name?: string;
  category?: string;
  language?: string;
  body?: string;
}

interface TemplateButton {
  type: "quick_reply" | "call_to_action";
  text: string;
  payload?: string;
  url?: string;
}

export function TemplateForm({
  open,
  onOpenChange,
  template,
  categories,
  languages,
  onSave,
  loading = false,
}: TemplateFormProps) {
  const isEdit = !!template;
  const [formData, setFormData] = useState<{
    name: string;
    category: string;
    language: string;
    headerType: "text" | "media" | "none";
    headerContent: string;
    body: string;
    footer: string;
    buttons: TemplateButton[];
  }>({
    name: "",
    category: "",
    language: "",
    headerType: "none",
    headerContent: "",
    body: "",
    footer: "",
    buttons: [],
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [newButtonText, setNewButtonText] = useState("");
  const [newButtonType, setNewButtonType] = useState("quick_reply");

  useEffect(() => {
    if (open && template) {
      setFormData({
        name: template.name,
        category: template.category,
        language: template.language,
        headerType: template.header ? "text" : "none",
        headerContent: template.header,
        body: template.body,
        footer: template.footer,
        buttons: template.buttons
          ? template.buttons.map((b: any) => ({
              type: "quick_reply" as const,
              text: String(b),
            }))
          : [],
      });
    } else if (open && !template) {
      setFormData({
        name: "",
        category: "",
        language: "",
        headerType: "none",
        headerContent: "",
        body: "",
        footer: "",
        buttons: [],
      });
      setErrors({});
    }
  }, [open, template]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = "Template name is required";
    if (!formData.category) newErrors.category = "Category is required";
    if (!formData.language) newErrors.language = "Language is required";
    if (!formData.body.trim()) newErrors.body = "Message body is required";
    else if (formData.body.length > MAX_BODY_LENGTH) {
      newErrors.body = `Body exceeds ${MAX_BODY_LENGTH} characters`;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSave({
      ...formData,
      buttons: formData.buttons.map((b) => ({
        type: b.type,
        text: b.text,
        ...(b.type === "call_to_action" && b.url && { url: b.url }),
        ...(b.payload && { payload: b.payload }),
      })),
    });
  };

  const addButton = () => {
    if (formData.buttons.length >= MAX_BUTTONS) return;
    if (!newButtonText.trim()) return;
    setFormData((prev) => ({
      ...prev,
      buttons: [
        ...prev.buttons,
        { type: newButtonType as "quick_reply" | "call_to_action", text: newButtonText.trim() },
      ],
    }));
    setNewButtonText("");
  };

  const removeButton = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      buttons: prev.buttons.filter((_, i) => i !== index),
    }));
  };

  const detectedVariables = formData.body.match(VARIABLE_REGEX) || [];

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)}>
      <div
        className="bg-surface rounded-xl shadow-xl w-full max-w-[900px] p-0 max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-border bg-surface/50">
          <h3 className="text-lg font-semibold text-text">
            {isEdit ? "Edit Template" : "Create Template"}
          </h3>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Template Name */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Template Name</label>
              <Input
                placeholder="Welcome Message"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={cn(errors.name ? "border-danger" : "")}
              />
              {errors.name && <p className="text-xs text-danger">{errors.name}</p>}
              <p className="text-[10px] text-text-muted">Max 512 characters</p>
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Category</label>
              <Select
                defaultValue={formData.category}
                onValueChange={(val) => setFormData({ ...formData, category: val })}
              >
                <Select.Placeholder>Select category</Select.Placeholder>
                {categories.map((c) => (
                  <Select.Item key={c} value={c}>{c}</Select.Item>
                ))}
              </Select>
              {errors.category && <p className="text-xs text-danger">{errors.category}</p>}
            </div>

            {/* Language */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Language</label>
              <Select
                defaultValue={formData.language}
                onValueChange={(val) => setFormData({ ...formData, language: val })}
              >
                <Select.Placeholder>Select language</Select.Placeholder>
                {languages.map((l) => (
                  <Select.Item key={l} value={l}>{l}</Select.Item>
                ))}
              </Select>
              {errors.language && <p className="text-xs text-danger">{errors.language}</p>}
            </div>

            {/* Header Type */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Header Type</label>
              <Select
                defaultValue={formData.headerType}
                onValueChange={(val) =>
                  setFormData({
                    ...formData,
                    headerType: val as "text" | "media" | "none",
                    headerContent: val === "none" ? "" : formData.headerContent,
                  })}
              >
                <Select.Placeholder>Select header type</Select.Placeholder>
                {HEADER_TYPE_OPTIONS.map((opt) => (
                  <Select.Item key={opt.value} value={opt.value}>
                    <div className="flex items-center gap-2">
                      <opt.icon className="w-4 h-4" />
                      {opt.label}
                    </div>
                  </Select.Item>
                ))}
              </Select>
            </div>
          </div>

          {/* Header Content */}
          {formData.headerType !== "none" && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Header Content</label>
              <Input
                placeholder="Header text..."
                value={formData.headerContent}
                onChange={(e) => setFormData({ ...formData, headerContent: e.target.value })}
              />
              <p className="text-[10px] text-text-muted">
                Header appears at the top of the message
              </p>
            </div>
          )}

          {/* Body */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-text-muted">Message Body</label>
              <span className="text-[10px] text-text-muted">
                {formData.body.length}/{MAX_BODY_LENGTH}
              </span>
            </div>
            <Textarea
              placeholder="Hi {{1}}, thank you for choosing {{2}}..."
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              className={cn(errors.body ? "border-danger" : "")}
              rows={4}
            />
            {errors.body && <p className="text-xs text-danger">{errors.body}</p>}
            <p className="text-[10px] text-text-muted">
              Use {'{'}{'{'}1{'}'}{'}'}, {'{'}{'{'}2{'}'}{'}'}, etc. for variables. Detected:{ " "}
              {detectedVariables.join(", ") || "none"}
            </p>
          </div>

          {/* Footer */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Footer (optional)</label>
            <Input
              placeholder="Reply STOP to unsubscribe"
              value={formData.footer}
              onChange={(e) => setFormData({ ...formData, footer: e.target.value })}
            />
          </div>

          {/* Buttons */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-text-muted">Buttons</label>
              <span className="text-[10px] text-text-muted">
                {formData.buttons.length}/{MAX_BUTTONS}
              </span>
            </div>
            <div className="space-y-2">
              {formData.buttons.map((btn, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 rounded-lg border border-border bg-surface/50">
                  <Badge variant="outline" className="text-[10px] px-2 py-1">
                    {btn.type === "quick_reply" ? "Quick Reply" : "Call to Action"}
                  </Badge>
                  <span className="flex-1 text-sm text-text truncate">{btn.text}</span>
                  <button
                    onClick={() => removeButton(idx)}
                    className="p-1 hover:text-danger transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {formData.buttons.length < MAX_BUTTONS && (
                <div className="flex gap-2">
                  <Input
                    placeholder="Button text..."
                    value={newButtonText}
                    onChange={(e) => setNewButtonText(e.target.value)}
                    className="h-9 text-sm flex-1"
                  />
                  <Select
                    defaultValue={newButtonType}
                    onValueChange={(val) =>
                      setNewButtonType(val as "quick_reply" | "call_to_action")}
                    className="w-32"
                  >
                    <Select.Placeholder>Type</Select.Placeholder>
                    {BUTTON_TYPE_OPTIONS.map((t) => (
                      <Select.Item key={t.value} value={t.value}>
                        {t.label}
                      </Select.Item>
                    ))}
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addButton}
                    disabled={
                      !newButtonText.trim() || formData.buttons.length >= MAX_BUTTONS
                    }
                  >
                    Add
                  </Button>
                </div>
              )}
            </div>
          </div>
        </form>

        <div className="border-t border-border/50 p-4 flex justify-end gap-2 bg-surface/50">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="px-6"
          >
            {loading ? "Saving..." : isEdit ? "Update Template" : "Create Template"}
          </Button>
        </div>

        {/* Live Preview Panel */}
        <div className="border-t border-border/50 flex-1 flex flex-col min-h-0">
          <div className="px-4 py-3 border-b border-border/50 bg-surface/50">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                Live Preview
              </h4>
              <span className="text-[10px] text-text-muted">
                WhatsApp message preview
              </span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <TemplatePreview
              name={formData.name || "Template Name"}
              category={formData.category || "Marketing"}
              language={formData.language || "English"}
              headerType={formData.headerType}
              headerContent={formData.headerContent}
              body={formData.body || "Message body will appear here"}
              footer={formData.footer}
              buttons={formData.buttons}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
