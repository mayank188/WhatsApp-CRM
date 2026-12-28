/**
 * Templates API Service Layer
 *
 * CURRENT STATUS: Backend API is not yet connected. All functions below
 * use isolated mock data from src/data/mockData.ts for development.
 *
 * When the backend is ready, replace the mock implementations with real
 * HTTP calls to the following endpoints:
 *
 *   GET    /api/templates              - List templates (with filters, pagination)
 *   GET    /api/templates/:id          - Get a single template
 *   POST   /api/templates              - Create a template
 *   PATCH  /api/templates/:id          - Update a template
 *   DELETE /api/templates/:id          - Delete a template
 *   POST   /api/templates/:id/submit   - Submit template for approval
 *   GET    /api/templates/categories   - List available categories
 *   GET    /api/templates/languages    - List available languages
 *
 * Do NOT implement Meta/WhatsApp Cloud API calls directly in the frontend.
 * Do NOT pretend a template is approved unless the backend confirms it.
 * Do NOT invent additional endpoints.
 */

import type { Template } from "@/types";
import { readMockData, writeMockData } from "./mock-store";

const MOCK_DELAY = 600;

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export interface TemplateFilters {
  status?: "approved" | "pending" | "rejected" | "all" | null;
  category?: string | null;
  language?: string | null;
  search?: string | null;
}

export interface TemplateSort {
  field: "name" | "category" | "language" | "status" | "lastUpdated";
  direction: "asc" | "desc";
}

export interface TemplateListParams {
  page?: number;
  pageSize?: number;
  filters?: TemplateFilters;
  sort?: TemplateSort;
}

export interface TemplateListResponse {
  templates: Template[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateTemplateInput {
  name: string;
  category: string;
  language: string;
  headerType: "text" | "media" | "none";
  headerContent?: string;
  body: string;
  footer?: string;
  buttons: Array<{ type: "quick_reply" | "call_to_action"; text: string; payload?: string; url?: string }>;
}

export interface UpdateTemplateInput {
  name?: string;
  category?: string;
  language?: string;
  headerType?: "text" | "media" | "none";
  headerContent?: string;
  body?: string;
  footer?: string;
  buttons?: string[];
}

/* ------------------------------------------------------------------ */
/*  Mock data store (development only)                                */
/* ------------------------------------------------------------------ */

let mockTemplates: Template[] = [];
let mockTemplatesLoaded = false;

function initMockData() {
  if (mockTemplatesLoaded) return;
  const { templates } = require("@/data/mockData");
  mockTemplates = readMockData("templates", [...templates]);
  mockTemplatesLoaded = true;
}

/* ------------------------------------------------------------------ */
/*  API Functions                                                     */
/* ------------------------------------------------------------------ */

export async function getTemplates(
  params: TemplateListParams = {}
): Promise<TemplateListResponse> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const { page = 1, pageSize = 20, filters, sort } = params;
  let filtered = [...mockTemplates];

  if (filters?.status && filters.status !== "all") {
    filtered = filtered.filter((t) => t.status === filters.status);
  }
  if (filters?.category) {
    filtered = filtered.filter((t) => t.category === filters.category);
  }
  if (filters?.language) {
    filtered = filtered.filter((t) => t.language === filters.language);
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.category && t.category.toLowerCase().includes(q)) ||
        (t.body && t.body.toLowerCase().includes(q))
    );
  }

  if (sort) {
    filtered.sort((a, b) => {
      let aVal: any = (a as Record<string, any>)[sort.field];
      let bVal: any = (b as Record<string, any>)[sort.field];
      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();
      if (aVal < bVal) return sort.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sort.direction === "asc" ? 1 : -1;
      return 0;
    });
  }

  const total = filtered.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  const paginated = filtered.slice(start, start + pageSize);

  return {
    templates: paginated,
    total,
    page,
    pageSize,
    totalPages,
  };
}

export async function getTemplate(id: string): Promise<Template | null> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  return mockTemplates.find((t) => t.id === id) || null;
}

export async function createTemplate(
  input: CreateTemplateInput
): Promise<Template> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const newTemplate: Template = {
    id: `template-${Date.now()}`,
    name: input.name,
    category: input.category,
    language: input.language,
    status: "pending", // New templates start as pending for backend approval
    header: input.headerType === "none" ? "" : input.headerContent || "",
    body: input.body,
    footer: input.footer || "",
    buttons: input.buttons.map((b) => b.text),
    lastUpdated: new Date().toISOString(),
  };

  mockTemplates.push(newTemplate);
  writeMockData("templates", mockTemplates);
  return newTemplate;
}

export async function updateTemplate(
  id: string,
  input: UpdateTemplateInput
): Promise<Template> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  const idx = mockTemplates.findIndex((t) => t.id === id);
  if (idx === -1) throw new Error("Template not found");

  const existing = mockTemplates[idx];
  const updated: Template = {
    ...existing,
    ...input,
    buttons: input.buttons ?? existing.buttons,
    lastUpdated: new Date().toISOString(),
  };
  mockTemplates[idx] = updated;
  writeMockData("templates", mockTemplates);
  return updated;
}

export async function deleteTemplate(id: string): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  mockTemplates = mockTemplates.filter((t) => t.id !== id);
  writeMockData("templates", mockTemplates);
  writeMockData("templates", mockTemplates);
}

export async function submitTemplateForApproval(
  id: string
): Promise<Template> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  const idx = mockTemplates.findIndex((t) => t.id === id);
  if (idx === -1) throw new Error("Template not found");

  const updated: Template = {
    ...mockTemplates[idx],
    status: "pending",
    lastUpdated: new Date().toISOString(),
  };
  mockTemplates[idx] = updated;
  writeMockData("templates", mockTemplates);
  return updated;
}

export async function getTemplateCategories(): Promise<string[]> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const categories = new Set(mockTemplates.map((t) => t.category).filter(Boolean) as string[]);
  return [...categories];
}

export async function getTemplateLanguages(): Promise<string[]> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const languages = new Set(mockTemplates.map((t) => t.language).filter(Boolean) as string[]);
  return [...languages];
}

export async function getTemplateStats(): Promise<{
  total: number;
  approved: number;
  pending: number;
  rejected: number;
}> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  return {
    total: mockTemplates.length,
    approved: mockTemplates.filter((t) => t.status === "approved").length,
    pending: mockTemplates.filter((t) => t.status === "pending").length,
    rejected: mockTemplates.filter((t) => t.status === "rejected").length,
  };
}
