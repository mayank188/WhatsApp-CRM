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

function hasBackend(): boolean { return Boolean(process.env.NEXT_PUBLIC_API_BASE_URL); }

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
      const response = await apiClient.get<{ url: string; contentType: string; sizeBytes: number }>(`/api/media/${assetId}/download`, { headers: workspaceHeaders() });
      return { id: assetId, url: response.data.url, contentType: response.data.contentType, sizeBytes: response.data.sizeBytes };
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

function initMockData() {
  if (mockConversations.length > 0) return;
  const { conversations, messages } = require("@/data/mockData");
  mockConversations = [...conversations];
  mockMessages = {};
  messages.forEach((m: Message) => {
    if (!mockMessages[m.conversationId]) mockMessages[m.conversationId] = [];
    mockMessages[m.conversationId].push(m);
  });
}

export async function getConversations(
  filters: ConversationFilters = {}
): Promise<Conversation[]> {
  if (hasBackend()) {
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.status && filters.status !== "all" && filters.status !== "unread" && filters.status !== "bot" && filters.status !== "human" && filters.status !== "unassigned") params.set("status", filters.status);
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
      const upload = await apiClient.post<{ assetId: string; uploadUrl: string }>("/api/media/uploads", {
        fileName: file.name, contentType: file.type || "application/octet-stream", sizeBytes: file.size,
      }, { headers: workspaceHeaders() });
      const uploaded = await fetch(upload.data.uploadUrl, {
        method: "PUT", headers: { "Content-Type": file.type || "application/octet-stream" }, body: file,
      });
      if (!uploaded.ok) throw new Error(`Upload failed for ${file.name}`);
      await apiClient.post("/api/media/uploads/complete", { assetId: upload.data.assetId }, { headers: workspaceHeaders() });
      mediaAssetIds.push(upload.data.assetId);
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

  const conv = mockConversations.find((c) => c.id === input.conversationId);
  if (conv) {
    conv.lastMessage = input.text;
    conv.lastMessageTime = newMessage.timestamp;
  }

  return newMessage;
}

export async function assignConversation(
  conversationId: string,
  agentId: string
): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
}

export async function resolveConversation(
  conversationId: string
): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const conv = mockConversations.find((c) => c.id === conversationId);
  if (conv) conv.status = "resolved";
}

export async function reopenConversation(
  conversationId: string
): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const conv = mockConversations.find((c) => c.id === conversationId);
  if (conv) conv.status = "active";
}

export async function takeOverFromBot(
  conversationId: string
): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const conv = mockConversations.find((c) => c.id === conversationId);
  if (conv) conv.status = "human";
}

export async function returnToBot(
  conversationId: string
): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const conv = mockConversations.find((c) => c.id === conversationId);
  if (conv) conv.status = "bot";
}

export async function updateLeadStage(
  conversationId: string,
  leadStage: string
): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const conv = mockConversations.find((c) => c.id === conversationId);
  if (conv) conv.leadStage = leadStage;
}

export async function updateContactTags(
  contactId: string,
  tags: string[]
): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
}

export async function updateContactNotes(
  contactId: string,
  notes: string
): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
}
