/**
 * Dashboard API Service Layer
 *
 * CURRENT STATUS: Backend API is not yet connected. When
 * NEXT_PUBLIC_API_BASE_URL is configured, calls real endpoints via
 * the shared ApiClient; otherwise falls back to isolated mock data from
 * src/data/mockData.ts for development.
 *
 * Backend contracts expected (to be implemented by backend team):
 *   GET /api/dashboard/stats   - Aggregate dashboard KPI statistics
 *
 * Do NOT invent additional endpoints. Do NOT use fake production data.
 */

import type { DashboardStats } from "@/types";
import { apiClient } from "@/lib/api/client";
import { readMockData } from "./mock-store";

const MOCK_DELAY = 600;

/** Derive dashboard totals from the persisted browser-local demo records. */
function loadMockStats(): DashboardStats {
  const defaults = require("@/data/mockData");
  const contacts = readMockData<any[]>("contacts", [...defaults.contacts]);
  const bookings = readMockData<any[]>("bookings", [...defaults.bookings]);
  const conversations = readMockData<any[]>("conversations", [...defaults.conversations]);
  const defaultMessages = (defaults.messages as any[]).reduce((grouped: Record<string, any[]>, message) => {
    (grouped[message.conversationId] ??= []).push(message);
    return grouped;
  }, {});
  const messages = readMockData<Record<string, any[]>>("messages", defaultMessages);
  const messagesSent = Object.values(messages).reduce((total, conversationMessages) => total + conversationMessages.filter((message) => message.sender === "outgoing").length, 0);
  return {
    newLeads: contacts.filter((contact) => String(contact.stage ?? "").toLowerCase() === "new").length,
    totalLeads: contacts.length,
    upcomingBookings: bookings.filter((booking) => booking.status === "upcoming").length,
    messagesSent,
  };
}

/**
 * Fetch aggregate dashboard statistics.
 *
 * Falls back to mock data when no backend base URL is configured.
 * Never silently replaces a production API call with mock data: when
 * NEXT_PUBLIC_API_BASE_URL is set, a real request is always made.
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (baseUrl) {
    const response = await apiClient.get<DashboardStats>("/api/dashboard/stats");
    return response.data;
  }

  // Development-only mock fallback. Isolated from production code paths.
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return loadMockStats();
}
