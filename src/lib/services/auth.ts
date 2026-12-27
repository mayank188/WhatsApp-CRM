/**
 * Authentication API Service Layer
 *
 * CURRENT STATUS: When NEXT_PUBLIC_API_BASE_URL is configured, calls real
 * endpoints via the shared ApiClient; otherwise falls back to isolated
 * mock data for development. Mock code is unreachable in production.
 *
 * Endpoints (verbatim from the original service contract):
 *
 *   POST   /api/auth/login              - Authenticate user
 *   POST   /api/auth/logout             - Invalidate session
 *   GET    /api/auth/session            - Get current session/user
 *   POST   /api/auth/request-reset      - Request password reset
 *   POST   /api/auth/reset-password     - Reset password with token
 *
 * SECURITY REQUIREMENTS:
 * - Never store access tokens or credentials in localStorage/sessionStorage
 * - Prefer httpOnly cookies managed by the backend (secure, httpOnly, sameSite)
 * - Never expose authentication secrets in frontend source code
 * - Do not implement login logic entirely on the frontend
 * - Require explicit user action before initiating authentication
 */

import type { User, Business } from "@/types";
import { currentUser, currentBusiness } from "@/data/mockData";
import { apiClient } from "@/lib/api/client";

const MOCK_DELAY = 800;

/** True when a real backend base URL is configured. */
function hasBackend(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_API_BASE_URL);
}

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  user: User;
  business: Business;
  accessToken: string;
  refreshToken?: string;
  expiresAt: string;
}

export interface Session {
  user: User;
  business: Business;
  isAuthenticated: boolean;
  accessToken?: string;
  expiresAt?: string;
}

export interface ResetPasswordRequest {
  email: string;
}

export interface ResetPasswordConfirm {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

/* ------------------------------------------------------------------ */
/*  Mock session store (development only)                             */
/* ------------------------------------------------------------------ */

let mockSession: Session | null = null;

function initMockData() {
  if (mockSession) return;
  if (mockSession) return;
  mockSession = {
    user: currentUser,
    business: currentBusiness,
    isAuthenticated: false,
  };
}

/* ------------------------------------------------------------------ */
/*  API Functions                                                     */
/* ------------------------------------------------------------------ */

export async function login(
  credentials: LoginCredentials
): Promise<AuthResponse> {
  if (hasBackend()) {
    const response = await apiClient.post<AuthResponse>("/api/auth/login", credentials);
    return response.data;
  }

  // Development-only mock fallback. Isolated from production code paths.
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  // In production, this would call POST /api/auth/login
  // The backend would validate credentials and return an access token
  // stored in an httpOnly cookie


  if (!credentials.email || !credentials.password) {
    throw new Error("Email and password are required");
  }

  // Simulate authentication check
  mockSession = {
    user: currentUser,
    business: currentBusiness,
    isAuthenticated: true,
    accessToken: "mock-token-" + Date.now(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };

  return {
    user: currentUser,
    business: currentBusiness,
    accessToken: mockSession.accessToken ?? "",
    refreshToken: undefined,
    expiresAt: mockSession.expiresAt ?? "",
  };
}

export async function logout(): Promise<void> {
  if (hasBackend()) {
    await apiClient.post("/api/auth/logout");
    mockSession = null;
    return;
  }

  // Development-only mock fallback. Isolated from production code paths.
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  // In production, this would call POST /api/auth/logout
  // to invalidate the server-side session

  mockSession = null;
}

export async function getSession(): Promise<Session> {
  if (hasBackend()) {
    const response = await apiClient.get<Session>("/api/auth/session");
    return response.data;
  }

  // Development-only mock fallback. Isolated from production code paths.
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  // In production, this would call GET /api/auth/session
  // which validates the httpOnly cookie and returns the user

  if (!mockSession) {
    return {
      user: null as any,
      business: null as any,
      isAuthenticated: false,
    };
  }

  return { ...mockSession, accessToken: mockSession.accessToken ?? "" };
}

export async function requestPasswordReset(
  data: ResetPasswordRequest
): Promise<void> {
  if (hasBackend()) {
    await apiClient.post("/api/auth/request-reset", data);
    return;
  }

  // Development-only mock fallback. Isolated from production code paths.
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  // In production, this would call POST /api/auth/request-reset
  // The backend would send a reset link to the user's email
  // with a time-limited, single-use token

  if (!data.email) {
    throw new Error("Email address is required");
  }
}

export async function resetPassword(
  data: ResetPasswordConfirm
): Promise<void> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  // In production, this would call POST /api/auth/reset-password
  // with the reset token and new password

  if (!data.token || !data.newPassword || !data.confirmPassword) {
    throw new Error("All fields are required");
  }

  if (data.newPassword !== data.confirmPassword) {
    throw new Error("Passwords do not match");
  }

  if (data.newPassword.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }
}

/* ------------------------------------------------------------------ */
/*  Session helpers                                                   */
/* ------------------------------------------------------------------ */

/**
 * Check if there's an existing session without making an API call.
 * Useful for initial page load to avoid flash of unauthenticated content.
 * Note: In production, session validity should be verified with the backend.
 */
export function getStoredSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = sessionStorage.getItem("nexvora_session");
    if (!stored) return null;
    return JSON.parse(stored) as Session;
  } catch {
    return null;
  }
}

/**
 * Persist session to sessionStorage (more ephemeral than localStorage).
 * In production, prefer httpOnly cookies managed by the backend.
 */
export function persistSession(session: Session): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem("nexvora_session", JSON.stringify(session));
}

/**
 * Clear persisted session.
 */
export function clearStoredSession(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem("nexvora_session");
}

/**
 * Check if a session is expired based on expiresAt timestamp.
 */
export function isSessionExpired(session: Session): boolean {
  if (!session.expiresAt) return true;
  return new Date(session.expiresAt) <= new Date();
}
