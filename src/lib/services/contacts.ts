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

function initMockData() {
  if (mockContacts.length > 0) return;
  const { contacts } = require("@/data/mockData");
  mockContacts = readMockData("contacts", [...contacts]);
}

/* ------------------------------------------------------------------ */
/*  API Functions                                                     */
/* ------------------------------------------------------------------ */

export async function getContacts(
  params: ContactListParams = {}
): Promise<ContactListResponse> {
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
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  const contact = mockContacts.find((c) => c.id === id);
  if (!contact) return { contact: null as any, conversations: [], bookings: [] };

  const { conversations, bookings } = require("@/data/mockData");
  const contactConversations = (conversations as Conversation[]).filter(
    (c: Conversation) => c.contactId === id
  );
  const contactBookings = (bookings as Booking[]).filter((b: Booking) => b.contactId === id);

  return { contact, conversations: contactConversations, bookings: contactBookings };
}


export async function createContact(
  input: CreateContactInput
): Promise<Contact> {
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
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  mockContacts = mockContacts.filter((c) => c.id !== id);
  writeMockData("contacts", mockContacts);
}

export async function bulkUpdateContacts(
  ids: string[],
  updates: { stage?: string; tags?: string[]; assignedTo?: string }
): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  mockContacts = mockContacts.map((contact) => ids.includes(contact.id) ? { ...contact, ...updates } : contact);
  writeMockData("contacts", mockContacts);
}

export async function bulkDeleteContacts(ids: string[]): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  mockContacts = mockContacts.filter((c) => !ids.includes(c.id));
  writeMockData("contacts", mockContacts);
}

export async function previewImportCsv(
  file: File
): Promise<ImportPreview> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY * 2));

  // Mock preview - in production, backend parses and validates
  return {
    total: 5,
    valid: 4,
    invalid: 0,
    duplicates: 1,
    records: [
      {
        row: 2,
        data: { name: "John Doe", phone: "+1 (555) 000-0001", email: "john@example.com", source: "Website", stage: "new" },
        valid: true,
        errors: [],
        isDuplicate: false,
      },
      {
        row: 3,
        data: { name: "Jane Smith", phone: "+1 (555) 000-0002", email: "jane@example.com", source: "Referral", stage: "warm" },
        valid: true,
        errors: [],
        isDuplicate: true,
        duplicateOf: "contact-2",
      },
      {
        row: 4,
        data: { name: "Bob Wilson", phone: "+1 (555) 000-0003", email: "bob@example.com", source: "Facebook Ad", stage: "hot" },
        valid: true,
        errors: [],
        isDuplicate: false,
      },
      {
        row: 5,
        data: { name: "Alice Brown", phone: "+1 (555) 000-0004", email: "alice@example.com", source: "Google Search", stage: "new" },
        valid: true,
        errors: [],
        isDuplicate: false,
      },
      {
        row: 6,
        data: { name: "", phone: "", email: "", source: "", stage: "" },
        valid: false,
        errors: ["Name is required", "Phone is required", "Email is required"],
        isDuplicate: false,
      },
    ],
  };
}

export async function confirmImportCsv(
  records: ImportRecord[]
): Promise<ImportResult> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY * 2));

  const validRecords = records.filter((r) => r.valid && !r.isDuplicate);
  return {
    imported: validRecords.length,
    failed: records.filter((r) => !r.valid).length,
    duplicates: records.filter((r) => r.isDuplicate).length,
    errors: [],
  };
}

export async function exportContactsCsv(
  filters: ContactFilters = {}
): Promise<Blob> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  // Mock: return empty blob - backend generates actual CSV
  return new Blob(["name,phone,email,source,stage,tags\n"], { type: "text/csv" });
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
  const { conversations } = require("@/data/mockData");
  return (conversations as Conversation[]).filter((c: Conversation) => c.contactId === contactId);
}

export async function getContactBookings(
  contactId: string
): Promise<Booking[]> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const { bookings } = require("@/data/mockData");
  return (bookings as Booking[]).filter((b: Booking) => b.contactId === contactId || (b as any).contact === contactId);
}
