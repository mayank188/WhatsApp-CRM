/**
 * Broadcasts API Service Layer
 *
 * CURRENT STATUS: Backend API is not yet connected. All functions below
 * use isolated mock data from src/data/mockData.ts for development.
 *
 * When the backend is ready, replace the mock implementations with real
 * HTTP calls to the following endpoints:
 *
 *   GET    /api/broadcasts              - List broadcast campaigns (with filters, pagination)
 *   GET    /api/broadcasts/:id          - Get a single broadcast campaign
 *   POST   /api/broadcasts              - Create a broadcast campaign (draft)
 *   PATCH  /api/broadcasts/:id          - Update a broadcast campaign (draft only)
 *   DELETE /api/broadcasts/:id          - Cancel/delete a broadcast campaign
 *   POST   /api/broadcasts/:id/send     - Send/schedule a broadcast campaign
 *   POST   /api/broadcasts/:id/cancel   - Cancel a scheduled broadcast
 *   GET    /api/broadcasts/:id/report   - Get campaign delivery report
 *   GET    /api/broadcasts/templates    - List approved WhatsApp templates
 *   GET    /api/contacts/eligible       - Get eligible contacts for broadcast
 *
 * SAFETY REQUIREMENTS:
 * - Do NOT implement Meta/WhatsApp Cloud API calls directly in the frontend.
 * - Do NOT allow unapproved templates.
 * - Respect WhatsApp opt-outs and backend eligibility rules.
 * - Do NOT trigger real bulk sends during development.
 * - Require explicit confirmation before initiating a real campaign.
 */

import type { Broadcast, Template, Contact } from "@/types";
import { readMockData, writeMockData } from "./mock-store";

const MOCK_DELAY = 600;

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export interface BroadcastFilters {
  status?: "draft" | "scheduled" | "sent" | "completed" | "all" | null;
  search?: string | null;
}

export interface BroadcastSort {
  field: "createdDate" | "name" | "status" | "sent" | "delivered";
  direction: "asc" | "desc";
}

export interface BroadcastListParams {
  page?: number;
  pageSize?: number;
  filters?: BroadcastFilters;
  sort?: BroadcastSort;
}

export interface BroadcastListResponse {
  broadcasts: Broadcast[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateBroadcastInput {
  name: string;
  description?: string;
  templateId: string;
  audienceFilter: {
    stages?: string[];
    tags?: string[];
    excludeOptedOut: boolean;
  };
  scheduledDate: string | null;
}

export interface BroadcastReport {
  broadcastId: string;
  name: string;
  status: string;
  createdDate: string;
  scheduledDate: string | null;
  sent: number;
  delivered: number;
  read: number;
  failed: number;
  replied: number;
  optOuts: number;
}

export interface AudiencePreview {
  estimatedCount: number;
  breakdown: Array<{ stage: string; count: number }>;
  sampleContacts: Contact[];
}

/* ------------------------------------------------------------------ */
/*  Mock data store (development only)                                */
/* ------------------------------------------------------------------ */

let mockBroadcasts: Broadcast[] = [];
let mockBroadcastsLoaded = false;

function initMockData() {
  if (mockBroadcastsLoaded) return;
  const { broadcasts } = require("@/data/mockData");
  mockBroadcasts = readMockData("broadcasts", [...broadcasts]);
  mockBroadcastsLoaded = true;
}

/* ------------------------------------------------------------------ */
/*  API Functions                                                     */
/* ------------------------------------------------------------------ */

export async function getBroadcasts(
  params: BroadcastListParams = {}
): Promise<BroadcastListResponse> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const { page = 1, pageSize = 20, filters, sort } = params;
  let filtered = [...mockBroadcasts];

  if (filters?.status && filters.status !== "all") {
    filtered = filtered.filter((b) => b.status === filters.status);
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.templateName || "").toLowerCase().includes(q)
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
    broadcasts: paginated,
    total,
    page,
    pageSize,
    totalPages,
  };
}

export async function getBroadcast(id: string): Promise<Broadcast | null> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  return mockBroadcasts.find((b) => b.id === id) || null;
}

export async function createBroadcast(
  input: CreateBroadcastInput
): Promise<Broadcast> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const newBroadcast: Broadcast = {
    id: `broadcast-${Date.now()}`,
    name: input.name,
    templateId: input.templateId,
    templateName: "", // Will be resolved by backend
    audience: input.audienceFilter.excludeOptedOut
      ? "Eligible Contacts (opted-out excluded)"
      : "Eligible Contacts",
    createdDate: new Date().toISOString(),
    scheduledDate: input.scheduledDate,
    status: input.scheduledDate ? "scheduled" : "draft",
    sent: 0,
    delivered: 0,
    read: 0,
    failed: 0,
    replied: 0,
  };

  mockBroadcasts.push(newBroadcast);
  writeMockData("broadcasts", mockBroadcasts);
  return newBroadcast;
}

export async function updateBroadcast(
  id: string,
  input: Partial<CreateBroadcastInput>
): Promise<Broadcast> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  const idx = mockBroadcasts.findIndex((b) => b.id === id);
  if (idx === -1) throw new Error("Broadcast not found");

  const existing = mockBroadcasts[idx];
  // Only allow updates if still in draft status
  if (existing.status !== "draft") {
    throw new Error("Cannot edit a broadcast that is not in draft status");
  }

  const updated: Broadcast = { ...existing, ...input };
  mockBroadcasts[idx] = updated;
  writeMockData("broadcasts", mockBroadcasts);
  return updated;
}

export async function deleteBroadcast(id: string): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const broadcast = mockBroadcasts.find((b) => b.id === id);
  if (broadcast && broadcast.status !== "draft") {
    throw new Error("Cannot delete a broadcast that is not in draft status");
  }
  mockBroadcasts = mockBroadcasts.filter((b) => b.id !== id);
  writeMockData("broadcasts", mockBroadcasts);
}

export async function sendBroadcast(id: string): Promise<Broadcast> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const broadcast = mockBroadcasts.find((b) => b.id === id);
  if (!broadcast) throw new Error("Broadcast not found");
  if (broadcast.status !== "draft" && broadcast.status !== "scheduled") {
    throw new Error("Broadcast cannot be sent in current status");
  }

  throw new Error("WhatsApp delivery is not connected yet. The campaign has not been sent. Connect the Meta WhatsApp Cloud API on the backend before sending.");
}

export async function cancelBroadcast(id: string): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  const broadcast = mockBroadcasts.find((b) => b.id === id);
  if (!broadcast) throw new Error("Broadcast not found");
  if (broadcast.status !== "scheduled") {
    throw new Error("Only scheduled broadcasts can be cancelled");
  }

  broadcast.status = "cancelled" as any;
  mockBroadcasts = mockBroadcasts.map((b) => (b.id === id ? broadcast : b));
  writeMockData("broadcasts", mockBroadcasts);
}

export async function getBroadcastReport(
  id: string
): Promise<BroadcastReport | null> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  const broadcast = mockBroadcasts.find((b) => b.id === id);
  if (!broadcast) return null;

  return {
    broadcastId: broadcast.id,
    name: broadcast.name,
    status: broadcast.status || "draft",
    createdDate: broadcast.createdDate || "",
    scheduledDate: broadcast.scheduledDate ?? null,
    sent: broadcast.sent ?? 0,
    delivered: broadcast.delivered ?? 0,
    read: broadcast.read ?? 0,
    failed: broadcast.failed ?? 0,
    replied: broadcast.replied ?? 0,
    optOuts: 0, // Would be provided by backend
  };
}

export async function getApprovedTemplates(): Promise<Template[]> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const { templates } = require("@/data/mockData");
  return (templates as Template[]).filter((t) => t.status === "approved");
}

export async function previewAudience(
  filters: {
    stages?: string[];
    tags?: string[];
    excludeOptedOut: boolean;
  }
): Promise<AudiencePreview> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  const { contacts } = require("@/data/mockData");
  let eligible = [...(contacts as Contact[])];

  // Apply stage filter
  if (filters.stages && filters.stages.length > 0) {
    eligible = eligible.filter((c) => c.stage && filters.stages!.includes(c.stage));
  }

  // Apply tag filter
  if (filters.tags && filters.tags.length > 0) {
    eligible = eligible.filter((c) =>
      filters.tags!.some((tag) => c.tags?.includes(tag))
    );
  }

  // Apply opt-out exclusion (mock: all contacts are opted-in)
  if (filters.excludeOptedOut) {
    // In production, backend would filter out opted-out contacts
  }

  const stageBreakdown: Record<string, number> = {};
  eligible.forEach((c) => {
    const s = c.stage || "unknown";
    stageBreakdown[s] = (stageBreakdown[s] || 0) + 1;
  });


  return {
    estimatedCount: eligible.length,
    breakdown: Object.entries(stageBreakdown).map(([stage, count]) => ({
      stage,
      count,
    })),
    sampleContacts: eligible.slice(0, 5),
  };
}

export async function getBroadcastStats(): Promise<{
  total: number;
  draft: number;
  scheduled: number;
  sent: number;
  completed: number;
}> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  return {
    total: mockBroadcasts.length,
    draft: mockBroadcasts.filter((b) => b.status === "draft").length,
    scheduled: mockBroadcasts.filter((b) => b.status === "scheduled").length,
    sent: mockBroadcasts.filter((b) => b.status === "sent").length,
    completed: mockBroadcasts.filter((b) => b.status === "completed").length,
  };
}
