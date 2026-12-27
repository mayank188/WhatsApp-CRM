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

const MOCK_DELAY = 600;

let mockStatsLoaded = false;
let cachedStats: DashboardStats | null = null;

/** Load stats from mock data once (development only). */
function loadMockStats(): DashboardStats {
  if (!mockStatsLoaded) {
    const { dashboardStats } = require("@/data/mockData");
    cachedStats = { ...dashboardStats };
    mockStatsLoaded = true;
  }
  return { ...cachedStats! };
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
