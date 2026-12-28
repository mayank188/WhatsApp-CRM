/**
 * Inbox service. When NEXT_PUBLIC_API_BASE_URL is configured, conversation
 * and message reads/writes use the authenticated backend. Without a backend
 * URL, text messaging uses local mock data for UI development; attachments
 * deliberately fail rather than pretending to upload. Conversation workflow
 * actions (assignment, resolve, bot handoff and CRM fields) remain mock-only
 * until their backend endpoints are implemented.
 */

import type { Conversation, Message } from "@/types";
import { apiClient } from "@/lib/api/client";
import { readMockData, writeMockData } from "./mock-store";

function hasBackend(): boolean { return Boolean(process.env.NEXT_PUBLIC_API_BASE_URL?.trim()); }

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif",
  avif: "image/avif", heic: "image/heic", heif: "image/heif",
  mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm", "3gp": "video/3gpp",
  pdf: "application/pdf", doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  csv: "text/csv", txt: "text/plain",
};

function getUploadContentType(file: File): string {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXTENSION[extension] ?? file.type;
}

async function getUploadFailure(response: Response): Promise<string> {
  const detail = (await response.text().catch(() => "")).trim();
  return detail ? detail.slice(0, 240) : response.statusText || "Storage rejected the upload";
}

function workspaceHeaders(): Record<string, string> {
  if (typeof window === "undefined") throw new Error("Workspace session is unavailable");
  const raw = sessionStorage.getItem("nexvora_session");
  if (!raw) throw new Error("Please sign in again");
  const session = JSON.parse(raw) as { business?: { id?: string } };
  const workspaceId = session.business?.id;
  if (!workspaceId) throw new Error("No workspace is selected for this account");
  return { "x-workspace-id": workspaceId };
}

async function mapApiMessage(raw: any): Promise<Message> {
  const status = String(raw.status ?? "").toLowerCase();
  return {
    id: raw.id,
    conversationId: raw.conversationId,
    text: raw.text ?? "",
    sender: raw.direction === "OUTBOUND" ? "outgoing" : "contact",
    timestamp: raw.createdAt ? new Date(raw.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
    status: status === "queued" ? "queued" : status === "delivered" ? "delivered" : status === "read" ? "read" : status === "failed" ? "failed" : "sent",
    attachments: await Promise.all(((raw.metadata?.mediaAssetIds ?? []) as string[]).map(async (assetId) => {
      const response = await apiClient.get<{ url: string; fileName?: string; contentType: string; sizeBytes: number }>(`/api/media/${assetId}/download`, { headers: workspaceHeaders() });
      return { id: assetId, url: response.data.url, fileName: response.data.fileName, contentType: response.data.contentType, sizeBytes: response.data.sizeBytes };
    })),
  };
}

const MOCK_DELAY = 600;

export interface ConversationFilters {
  status?: "all" | "unread" | "resolved" | "bot" | "human" | "unassigned";
  search?: string;
}

export interface SendMessageInput {
  conversationId: string;
  text: string;
  files?: File[];
}

let mockConversations: Conversation[] = [];
let mockMessages: Record<string, Message[]> = {};
let mockInboxLoaded = false;

function initMockData() {
  if (mockInboxLoaded) return;
  const { conversations, messages } = require("@/data/mockData");
  mockConversations = readMockData("conversations", [...conversations]);
  mockInboxLoaded = true;
  mockMessages = readMockData("messages", {} as Record<string, Message[]>);
  if (Object.keys(mockMessages).length > 0) return;
  messages.forEach((m: Message) => {
    if (!mockMessages[m.conversationId]) mockMessages[m.conversationId] = [];
    mockMessages[m.conversationId].push(m);
  });
  writeMockData("messages", mockMessages);
}

export async function getConversations(
  filters: ConversationFilters = {}
): Promise<Conversation[]> {
  if (hasBackend()) {
    if (filters.status === "unread") throw new Error("Unread filtering is not available on the connected backend yet.");
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.status && filters.status !== "all" && filters.status !== "unread") params.set("status", filters.status);
    const response = await apiClient.get<any[]>(`/api/conversations${params.size ? `?${params.toString()}` : ""}`, { headers: workspaceHeaders() });
    return response.data.map((item) => ({ ...item, isOnline: false } as Conversation));
  }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  let filtered = [...mockConversations];

  if (filters.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.contactName.toLowerCase().includes(q) ||
        (c.phone && c.phone.includes(q)) ||
        (c.lastMessage && c.lastMessage.toLowerCase().includes(q))
    );
  }

  if (filters.status === "unread") {
    filtered = filtered.filter((c) => (c.unreadCount ?? 0) > 0);
  } else if (filters.status === "resolved") {
    filtered = filtered.filter((c) => c.status === "resolved");
  } else if (filters.status === "bot") {
    filtered = filtered.filter((c) => c.status === "bot");
  } else if (filters.status === "human") {
    filtered = filtered.filter((c) => c.status === "human");
  }

  return filtered;
}

export async function getConversation(
  id: string
): Promise<Conversation | null> {
  if (hasBackend()) {
    const response = await apiClient.get<any>(`/api/conversations/${id}`, { headers: workspaceHeaders() });
    return { ...response.data, isOnline: false } as Conversation;
  }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  return mockConversations.find((c) => c.id === id) || null;
}

export async function getMessages(
  conversationId: string
): Promise<Message[]> {
  if (hasBackend()) {
    const response = await apiClient.get<any[]>(`/api/conversations/${conversationId}/messages`, { headers: workspaceHeaders() });
    return Promise.all(response.data.map(mapApiMessage));
  }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  return (
    mockMessages[conversationId]?.filter(
      (m) => m.conversationId === conversationId
    ) || []
  );
}

export async function sendMessage(
  input: SendMessageInput
): Promise<Message> {
  if (hasBackend()) {
    const mediaAssetIds: string[] = [];
    for (const file of input.files ?? []) {
      const contentType = getUploadContentType(file);
      if (!contentType) throw new Error(`The file type for ${file.name} could not be identified. Rename it with its correct extension and try again.`);
      let upload: { assetId: string; uploadUrl: string };
      try {
        const response = await apiClient.post<{ assetId: string; uploadUrl: string }>("/api/media/uploads", {
          fileName: file.name, contentType, sizeBytes: file.size,
        }, { headers: workspaceHeaders() });
        upload = response.data;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Upload authorization failed";
        throw new Error(`Could not prepare ${file.name}: ${message}`);
      }

      let uploaded: Response;
      try {
        uploaded = await fetch(upload.uploadUrl, {
          method: "PUT", headers: { "Content-Type": contentType }, body: file,
        });
      } catch {
        throw new Error(`Storage connection failed while uploading ${file.name}. Check the storage bucket CORS settings and try again.`);
      }
      if (!uploaded.ok) {
        throw new Error(`Storage rejected ${file.name} (${uploaded.status}): ${await getUploadFailure(uploaded)}`);
      }

      try {
        await apiClient.post("/api/media/uploads/complete", { assetId: upload.assetId }, { headers: workspaceHeaders() });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Upload verification failed";
        throw new Error(`The file ${file.name} uploaded but could not be verified: ${message}`);
      }
      mediaAssetIds.push(upload.assetId);
    }
    const response = await apiClient.post<any>(`/api/conversations/${input.conversationId}/messages`, {
      text: input.text, mediaAssetIds,
    }, { headers: workspaceHeaders() });
    return mapApiMessage(response.data);
  }
  if (input.files?.length) throw new Error("File attachments require the connected Nexvora backend.");
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const newMessage: Message = {
    id: `msg-${Date.now()}`,
    conversationId: input.conversationId,
    text: input.text,
    sender: "outgoing",
    timestamp: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    status: "sent",
  };

  if (!mockMessages[input.conversationId]) {
    mockMessages[input.conversationId] = [];
  }
  mockMessages[input.conversationId].push(newMessage);
  writeMockData("messages", mockMessages);

  const conv = mockConversations.find((c) => c.id === input.conversationId);
  if (conv) {
    conv.lastMessage = input.text;
    conv.lastMessageTime = newMessage.timestamp;
    writeMockData("conversations", mockConversations);
  }

  return newMessage;
}

export async function assignConversation(
  conversationId: string,
  agentId: string
): Promise<void> {
  if (hasBackend()) { await apiClient.patch(`/api/conversations/${encodeURIComponent(conversationId)}`, { assignedToId: agentId || null }, { headers: workspaceHeaders() }); return; }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const conv = mockConversations.find((c) => c.id === conversationId);
  if (conv) { conv.assignedTo = agentId; writeMockData("conversations", mockConversations); }
}

export async function resolveConversation(
  conversationId: string
): Promise<void> {
  if (hasBackend()) { await apiClient.patch(`/api/conversations/${encodeURIComponent(conversationId)}`, { status: "RESOLVED" }, { headers: workspaceHeaders() }); return; }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const conv = mockConversations.find((c) => c.id === conversationId);
  if (conv) { conv.status = "resolved"; writeMockData("conversations", mockConversations); }
}

export async function reopenConversation(
  conversationId: string
): Promise<void> {
  if (hasBackend()) { await apiClient.patch(`/api/conversations/${encodeURIComponent(conversationId)}`, { status: "OPEN" }, { headers: workspaceHeaders() }); return; }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const conv = mockConversations.find((c) => c.id === conversationId);
  if (conv) { conv.status = "active"; writeMockData("conversations", mockConversations); }
}

export async function takeOverFromBot(
  conversationId: string
): Promise<void> {
  if (hasBackend()) { await apiClient.patch(`/api/conversations/${encodeURIComponent(conversationId)}`, { automationMode: "HUMAN" }, { headers: workspaceHeaders() }); return; }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const conv = mockConversations.find((c) => c.id === conversationId);
  if (conv) { conv.status = "human"; writeMockData("conversations", mockConversations); }
}

export async function returnToBot(
  conversationId: string
): Promise<void> {
  if (hasBackend()) { await apiClient.patch(`/api/conversations/${encodeURIComponent(conversationId)}`, { automationMode: "BOT" }, { headers: workspaceHeaders() }); return; }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const conv = mockConversations.find((c) => c.id === conversationId);
  if (conv) { conv.status = "bot"; writeMockData("conversations", mockConversations); }
}

export async function updateLeadStage(
  conversationId: string,
  leadStage: string
): Promise<void> {
  if (hasBackend()) {
    const conversation = await getConversation(conversationId);
    if (!conversation?.contactId) throw new Error("The conversation has no linked contact to update.");
    await apiClient.patch(`/api/contacts/${encodeURIComponent(conversation.contactId)}`, { stage: leadStage }, { headers: workspaceHeaders() });
    return;
  }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const conv = mockConversations.find((c) => c.id === conversationId);
  if (conv) { conv.leadStage = leadStage; writeMockData("conversations", mockConversations); }
}

export async function updateContactTags(
  contactId: string,
  tags: string[]
): Promise<void> {
  if (hasBackend()) { await apiClient.patch(`/api/contacts/${encodeURIComponent(contactId)}`, { tags }, { headers: workspaceHeaders() }); return; }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  mockConversations = mockConversations.map((c) => c.contactId === contactId ? { ...c, tags } : c);
  writeMockData("conversations", mockConversations);
  const contacts = readMockData<any[]>("contacts", []);
  writeMockData("contacts", contacts.map((c) => c.id === contactId ? { ...c, tags } : c));
}

export async function updateContactNotes(
  contactId: string,
  notes: string
): Promise<void> {
  if (hasBackend()) { await apiClient.patch(`/api/contacts/${encodeURIComponent(contactId)}`, { notes }, { headers: workspaceHeaders() }); return; }
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  mockConversations = mockConversations.map((c) => c.contactId === contactId ? { ...c, notes } : c);
  writeMockData("conversations", mockConversations);
  const contacts = readMockData<any[]>("contacts", []);
  writeMockData("contacts", contacts.map((c) => c.id === contactId ? { ...c, notes } : c));
}
