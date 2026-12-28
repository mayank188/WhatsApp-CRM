/**
 * Contacts & Leads API Service Layer
 *
 * CURRENT STATUS: Backend API is not yet connected. All functions below
 * use isolated mock data from src/data/mockData.ts for development.
 *
 * When the backend is ready, replace the mock implementations with real
 * HTTP calls to the following endpoints:
 *
 *   GET    /api/contacts              - List contacts (with filters, sorting, pagination)
 *   GET    /api/contacts/:id          - Get a single contact
 *   POST   /api/contacts              - Create a contact
 *   PATCH  /api/contacts/:id          - Update a contact
 *   DELETE /api/contacts/:id          - Delete a contact
 *   POST   /api/contacts/bulk         - Bulk update contacts (stage, tags, etc.)
 *   DELETE /api/contacts/bulk         - Bulk delete contacts
 *   POST   /api/contacts/import       - Import contacts from CSV
 *   GET    /api/contacts/export       - Export contacts to CSV
 *   GET    /api/contacts/:id/profile  - Get contact profile (conversations, notes, activity)
 *   GET    /api/contacts/:id/conversations - Get contact conversation history
 *   GET    /api/contacts/:id/bookings - Get contact booking history
 *
 * Pipeline endpoints:
 *   GET    /api/pipeline/stages       - Get pipeline stages
 *   PATCH  /api/pipeline/contacts/:id/stage - Move contact between stages
 *
 * Do NOT invent additional endpoints. Do NOT use fake production data.
 */

import type {
  Contact,
  Conversation,
  Booking,
  LeadStage,
} from "@/types";
import { readMockData, writeMockData } from "./mock-store";
import { apiClient } from "@/lib/api/client";

function hasBackend(): boolean { return Boolean(process.env.NEXT_PUBLIC_API_BASE_URL?.trim()); }
function workspaceHeaders(): Record<string, string> {
  if (typeof window === "undefined") throw new Error("Workspace session is unavailable");
  const raw = sessionStorage.getItem("nexvora_session");
  if (!raw) throw new Error("Please sign in again");
  const session = JSON.parse(raw) as { business?: { id?: string } };
  if (!session.business?.id) throw new Error("No workspace is selected for this account");
  return { "x-workspace-id": session.business.id };
}

const MOCK_DELAY = 600;

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export interface ContactFilters {
  stage?: string | null;
  source?: string | null;
  search?: string | null;
  tag?: string | null;
  assignedTo?: string | null;
}

export interface ContactSort {
  field: "name" | "lastInteraction" | "createdAt" | "stage";
  direction: "asc" | "desc";
}

export interface ContactListParams {
  page?: number;
  pageSize?: number;
  filters?: ContactFilters;
  sort?: ContactSort;
}

export interface ContactListResponse {
  contacts: Contact[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateContactInput {
  name: string;
  phone: string;
  email: string;
  source: string;
  stage: string;
  tags: string[];
  assignedTo?: string;
  notes?: string;
  customFields?: Record<string, string>;
}

export interface UpdateContactInput {
  name?: string;
  phone?: string;
  email?: string;
  source?: string;
  stage?: string;
  tags?: string[];
  assignedTo?: string;
  notes?: string;
  customFields?: Record<string, string>;
}

export interface ImportPreview {
  total: number;
  valid: number;
  invalid: number;
  duplicates: number;
  records: ImportRecord[];
}

export interface ImportRecord {
  row: number;
  data: Record<string, string>;
  valid: boolean;
  errors: string[];
  isDuplicate: boolean;
  duplicateOf?: string;
}

export interface ImportResult {
  imported: number;
  failed: number;
  duplicates: number;
  errors: ImportError[];
}

export interface ImportError {
  row: number;
  field: string;
  message: string;
}

/* ------------------------------------------------------------------ */
/*  Mock data store (development only)                                */
/* ------------------------------------------------------------------ */

let mockContacts: Contact[] = [];
let mockContactsLoaded = false;

function initMockData() {
  if (mockContactsLoaded) return;
  const { contacts } = require("@/data/mockData");
  mockContacts = readMockData("contacts", [...contacts]);
  mockContactsLoaded = true;
}

/* ------------------------------------------------------------------ */
/*  API Functions                                                     */
/* ------------------------------------------------------------------ */

export async function getContacts(
  params: ContactListParams = {}
): Promise<ContactListResponse> {
  if (hasBackend()) {
    const { page = 1, pageSize = 20, filters } = params;
    const query = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (filters?.search) query.set("search", filters.search);
    if (filters?.stage) query.set("stage", filters.stage);
    if (filters?.source) query.set("source", filters.source);
    if (filters?.tag) query.set("tag", filters.tag);
    return (await apiClient.get<ContactListResponse>(`/api/contacts?${query.toString()}`, { headers: workspaceHeaders() })).data;
  }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const { page = 1, pageSize = 20, filters, sort } = params;
  let filtered = [...mockContacts];

  // Apply filters
  if (filters?.stage) {
    filtered = filtered.filter((c) => c.stage === filters.stage);
  }
  if (filters?.source) {
    filtered = filtered.filter((c) => c.source === filters.source);
  }
  if (filters?.tag) {
    filtered = filtered.filter((c) => c.tags?.includes(filters.tag!));
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        (c.source && c.source.toLowerCase().includes(q))
    );
  }

  // Apply sorting
  if (sort) {
    filtered.sort((a, b) => {
      let aVal: any = a[sort.field];
      let bVal: any = b[sort.field];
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
    contacts: paginated,
    total,
    page,
    pageSize,
    totalPages,
  };
}

export async function getContact(id: string): Promise<Contact | null> {
  if (hasBackend()) return (await apiClient.get<Contact>(`/api/contacts/${encodeURIComponent(id)}`, { headers: workspaceHeaders() })).data;
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  return mockContacts.find((c) => c.id === id) || null;
}

export async function getContactProfile(
  id: string
): Promise<{
  contact: Contact;
  conversations: Conversation[];
  bookings: Booking[];
}> {
  if (hasBackend()) return (await apiClient.get<{ contact: Contact; conversations: Conversation[]; bookings: Booking[] }>(`/api/contacts/${encodeURIComponent(id)}/profile`, { headers: workspaceHeaders() })).data;
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  const contact = mockContacts.find((c) => c.id === id);
  if (!contact) return { contact: null as any, conversations: [], bookings: [] };

  const defaults = require("@/data/mockData");
  const conversations = readMockData<Conversation[]>("conversations", [...defaults.conversations]);
  const bookings = readMockData<Booking[]>("bookings", [...defaults.bookings]);
  const contactConversations = conversations.filter(
    (c: Conversation) => c.contactId === id
  );
  const contactBookings = (bookings as Booking[]).filter((b: Booking) => b.contactId === id);

  return { contact, conversations: contactConversations, bookings: contactBookings };
}


export async function createContact(
  input: CreateContactInput
): Promise<Contact> {
  if (hasBackend()) return (await apiClient.post<Contact>("/api/contacts", input, { headers: workspaceHeaders() })).data;
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const newContact: Contact = {
    id: `contact-${Date.now()}`,
    name: input.name,
    phone: input.phone,
    email: input.email,
    source: input.source,
    tags: input.tags,
    stage: input.stage,
    lastInteraction: new Date().toISOString(),
    followUpDate: null,
    notes: input.notes || "",
    customFields: input.customFields || {},
    avatar: "",
    createdAt: new Date().toISOString(),
  };

  mockContacts.push(newContact);
  writeMockData("contacts", mockContacts);
  return newContact;
}

export async function updateContact(
  id: string,
  input: UpdateContactInput
): Promise<Contact> {
  if (hasBackend()) return (await apiClient.patch<Contact>(`/api/contacts/${encodeURIComponent(id)}`, input, { headers: workspaceHeaders() })).data;
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  const idx = mockContacts.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error("Contact not found");

  const updated: Contact = { ...mockContacts[idx], ...input };
  mockContacts[idx] = updated;
  writeMockData("contacts", mockContacts);
  return updated;
}

export async function deleteContact(id: string): Promise<void> {
  if (hasBackend()) { await apiClient.delete(`/api/contacts/${encodeURIComponent(id)}`, { headers: workspaceHeaders() }); return; }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  mockContacts = mockContacts.filter((c) => c.id !== id);
  writeMockData("contacts", mockContacts);
}

export async function bulkUpdateContacts(
  ids: string[],
  updates: { stage?: string; tags?: string[]; assignedTo?: string }
 ): Promise<void> {
  if (hasBackend()) { await apiClient.post("/api/contacts/bulk", { ids, ...updates }, { headers: workspaceHeaders() }); return; }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  mockContacts = mockContacts.map((contact) => ids.includes(contact.id) ? { ...contact, ...updates } : contact);
  writeMockData("contacts", mockContacts);
}

export async function bulkDeleteContacts(ids: string[]): Promise<void> {
  if (hasBackend()) { await apiClient.request("DELETE", "/api/contacts/bulk", { headers: { ...workspaceHeaders(), "Content-Type": "application/json" }, body: JSON.stringify({ ids }) }); return; }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  mockContacts = mockContacts.filter((c) => !ids.includes(c.id));
  writeMockData("contacts", mockContacts);
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"' && quoted && text[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell.trim()); cell = "";
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
    } else cell += char;
  }
  row.push(cell.trim());
  if (row.some((value) => value.length > 0)) rows.push(row);
  return rows;
}

export async function previewImportCsv(file: File): Promise<ImportPreview> {
  if (hasBackend()) throw new Error("CSV import is not yet available on the connected backend. No contacts were imported.");
  initMockData();
  const rows = parseCsvRows(await file.text());
  if (rows.length < 2) throw new Error("CSV must include a header row and at least one contact.");
  const headers = rows[0].map((header) => header.trim().toLowerCase().replace(/\s+/g, ""));
  const indexOf = (key: string) => headers.indexOf(key);
  const records: ImportRecord[] = rows.slice(1).map((values, index) => {
    const get = (key: string) => {
      const position = indexOf(key);
      return position >= 0 ? (values[position] ?? "").trim() : "";
    };
    const data = {
      name: get("name"), phone: get("phone"), email: get("email"),
      source: get("source") || "Import", stage: get("stage") || "new",
      tags: get("tags"), notes: get("notes"),
    };
    const errors: string[] = [];
    if (!data.name) errors.push("Name is required");
    if (!data.phone && !data.email) errors.push("Phone or email is required");
    const duplicate = mockContacts.find((contact) =>
      (data.email && contact.email?.toLowerCase() === data.email.toLowerCase()) ||
      (data.phone && contact.phone === data.phone)
    );
    return { row: index + 2, data, valid: errors.length === 0, errors, isDuplicate: Boolean(duplicate), duplicateOf: duplicate?.id };
  });
  return {
    total: records.length,
    valid: records.filter((record) => record.valid).length,
    invalid: records.filter((record) => !record.valid).length,
    duplicates: records.filter((record) => record.isDuplicate).length,
    records,
  };
}

export async function confirmImportCsv(records: ImportRecord[]): Promise<ImportResult> {
  if (hasBackend()) throw new Error("CSV import is not yet available on the connected backend. No contacts were imported.");
  initMockData();
  const validRecords = records.filter((record) => record.valid && !record.isDuplicate);
  const errors: ImportError[] = [];
  for (const record of validRecords) {
    const name = record.data.name?.trim();
    const phone = record.data.phone?.trim();
    const email = record.data.email?.trim();
    if (!name || (!phone && !email)) {
      errors.push({ row: record.row, field: "contact", message: "A name and at least one contact method are required." });
      continue;
    }
    mockContacts.push({
      id: `contact-import-${Date.now()}-${record.row}`, name, phone, email,
      source: record.data.source || "Import", stage: record.data.stage || "new",
      tags: record.data.tags ? record.data.tags.split(/[;|]/).map((tag) => tag.trim()).filter(Boolean) : [],
      notes: record.data.notes || "", customFields: {},
      lastInteraction: new Date().toISOString(), followUpDate: null, avatar: "", createdAt: new Date().toISOString(),
    });
  }
  writeMockData("contacts", mockContacts);
  return {
    imported: validRecords.length - errors.length,
    failed: records.filter((record) => !record.valid).length + errors.length,
    duplicates: records.filter((record) => record.isDuplicate).length,
    errors,
  };
}

export async function exportContactsCsv(filters: ContactFilters = {}): Promise<Blob> {
  if (hasBackend()) throw new Error("CSV export is not yet available on the connected backend.");
  initMockData();
  let rows = [...mockContacts];
  if (filters.stage) rows = rows.filter((contact) => contact.stage === filters.stage);
  if (filters.source) rows = rows.filter((contact) => contact.source === filters.source);
  if (filters.tag) rows = rows.filter((contact) => contact.tags?.includes(filters.tag!));
  if (filters.search) {
    const query = filters.search.toLowerCase();
    rows = rows.filter((contact) => [contact.name, contact.email, contact.phone, contact.source].some((value) => value?.toLowerCase().includes(query)));
  }
  const columns = ["name", "phone", "email", "source", "stage", "tags", "notes"] as const;
  const escape = (value: unknown) => {
    const text = Array.isArray(value) ? value.join("; ") : String(value ?? "");
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const csv = [columns.join(","), ...rows.map((contact) => columns.map((column) => escape((contact as any)[column])).join(","))].join("\r\n");
  return new Blob([csv], { type: "text/csv;charset=utf-8" });
}

export async function getPipelineStages(): Promise<LeadStage[]> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const { leadStages } = require("@/data/mockData");
  return [...leadStages];
}

export async function moveContactToStage(
  contactId: string,
  stageId: string
): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const contact = mockContacts.find((c) => c.id === contactId);
  if (contact) {
    contact.stage = stageId;
    writeMockData("contacts", mockContacts);
  }
}

export async function getContactConversations(
  contactId: string
): Promise<Conversation[]> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const defaults = require("@/data/mockData");
  const conversations = readMockData<Conversation[]>("conversations", [...defaults.conversations]);
  return conversations.filter((c: Conversation) => c.contactId === contactId);
}

export async function getContactBookings(
  contactId: string
): Promise<Booking[]> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const defaults = require("@/data/mockData");
  const bookings = readMockData<Booking[]>("bookings", [...defaults.bookings]);
  return bookings.filter((b: Booking) => b.contactId === contactId || (b as any).contact === contactId);
}
