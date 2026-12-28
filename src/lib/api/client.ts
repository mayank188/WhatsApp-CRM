/**
 * Reusable, typed API client for the Nexvora CRM frontend.
 *
 * Provides a consistent request layer on top of native `fetch`:
 *   - Centralized base URL configuration
 *   - Auth token injection (read from session; production uses httpOnly cookies managed by backend)
 *   - Standardized request/response typing via generics
 *   - Consistent error normalization (ApiError)
 *   - Request cancellation via AbortController (signal + timeout)
 *
 * This client is intentionally transport-agnostic about the backend:
 * it only knows how to send requests and parse responses. It does NOT
 * know about mock data. Service layers decide whether to call the client
 * (production) or fall back to isolated mock data (development).
 */

import type {
  ApiClientConfig,
  ApiError,
  ApiResponse,
  HttpMethod,
  RequestOptions,
} from "./types";

/** Default timeout for requests when none is provided. */
const DEFAULT_TIMEOUT_MS = 30000;

/** Key under which the auth session is stored (see src/lib/services/auth.ts). */
const SESSION_STORAGE_KEY = "nexvora_session";

/**
 * Read the access token from the persisted session, if present.
 * Safe to call during SSR (returns undefined when window is unavailable).
 */
function getAuthTokenFromSession(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return undefined;
    const session = JSON.parse(raw) as { accessToken?: string } | null;
    return session?.accessToken;
  } catch {
    return undefined;
  }
}

/**
 * Normalize a fetch error (network or HTTP) into a consistent ApiError.
 */
function normalizeError(
  err: unknown,
  status?: number,
): ApiError {
  // Already a structured API error we produced earlier
  if (err && typeof err === "object" && "message" in err) {
    const candidate = err as { message?: string; status?: number; code?: string; details?: Record<string, string[]> };
    return {
      message: candidate.message ?? "Request failed",
      status: candidate.status ?? status,
      code: candidate.code,
      details: candidate.details,
    };
  }

  // Network error (fetch threw, e.g. DNS, CORS, offline)
  if (err instanceof Error) {
    if (err.name === "AbortError") {
      return { message: "Request was cancelled", status: 0, code: "REQUEST_CANCELLED" };
    }
    if (err.name === "TypeError" && err.message.includes("Failed to fetch")) {
      return { message: "Unable to reach the server. Please check your connection.", status: 0, code: "NETWORK_ERROR" };
    }
    return { message: err.message || "Request failed", status };
  }

  return { message: "An unexpected error occurred", status };
}

/**
 * Parse a response body safely. Returns undefined for empty/204 responses.
 */
async function parseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";
  if (response.status === 204 || response.status === 205) return undefined;
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

export class ApiClient {
  private baseUrl: string;
  private getAuthToken: () => string | undefined | null;
  private defaultHeaders: Record<string, string>;
  private timeoutMs: number;

  constructor(config: ApiClientConfig = {}) {
    this.baseUrl = config.baseUrl ?? "";
    this.getAuthToken = config.getAuthToken ?? getAuthTokenFromSession;
    this.defaultHeaders = config.headers ?? {};
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  /**
   * Build the full URL for a request, merging baseUrl with the path.
   */
  private resolveUrl(url: string): string {
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    const base = this.baseUrl.replace(/\/$/, "");
    const path = url.startsWith("/") ? url : `/${url}`;
    return base ? `${base}${path}` : path;
  }

  /**
   * Merge default headers with request-specific headers and auth.
   */
  private buildHeaders(extra?: Record<string, string>, isJsonBody = false): HeadersInit {
    const headers: Record<string, string> = { ...this.defaultHeaders, ...(extra ?? {}) };
    const token = this.getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    if (isJsonBody) {
      headers["Content-Type"] = "application/json";
      headers.Accept = "application/json";
    }
    return headers;
  }

  /**
   * Core request method. Throws a normalized ApiError on failure.
   */
  async request<T>(
    method: HttpMethod,
    url: string,
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const {
      signal: externalSignal,
      raw = false,
      timeoutMs = this.timeoutMs,
      headers: extraHeaders,
      ...rest
    } = options;

    const fullUrl = this.resolveUrl(url);
    const isJsonBody = method !== "GET" && method !== "DELETE" && !(rest as Record<string, unknown>).formData;

    // Build an AbortController that wires together the external signal and timeout
    const controller = new AbortController();
    const abort = () => controller.abort();

    const externalAbort = () => abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        abort();
      } else {
        externalSignal.addEventListener("abort", externalAbort, { once: true });
      }
    }

    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;
    if (timeoutMs > 0) {
      timeoutHandle = setTimeout(abort, timeoutMs);
    }

    const { body: requestBody, ...fetchRest } = rest;
    const init: RequestInit = {
      method,
      headers: this.buildHeaders(extraHeaders, isJsonBody),
      signal: controller.signal,
      ...(requestBody !== undefined ? { body: requestBody as BodyInit } : {}),
      ...fetchRest,
    };

    try {
      const response = await fetch(fullUrl, init);
      const body = await parseBody(response);

      if (!response.ok) {
        const errBody = body as { message?: string; code?: string; details?: Record<string, string[]> } | undefined;
        throw normalizeError(
          errBody,
          response.status,
        );
      }

      return {
        data: raw ? (body as T) : (body as T),
        status: response.status,
        ok: true,
      };
    } catch (err) {
      throw normalizeError(err);
    } finally {
      if (externalSignal) {
        externalSignal.removeEventListener("abort", externalAbort);
      }
      if (timeoutHandle) clearTimeout(timeoutHandle);
    }
  }

  /** GET request. */
  async get<T>(url: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return this.request<T>("GET", url, options);
  }

  /** POST request with optional JSON body. */
  async post<T>(
    url: string,
    body?: unknown,
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const isFormData = body instanceof FormData;
    return this.request<T>("POST", url, {
      ...options,
      ...(body !== undefined ? { body: isFormData ? body : JSON.stringify(body) } : {}),
      ...(isFormData ? {} : { headers: { ...(options.headers ?? {}), "Content-Type": "application/json" } as Record<string, string> }),
    });
  }

  /** PUT request with optional JSON body. */
  async put<T>(
    url: string,
    body?: unknown,
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    return this.request<T>("PUT", url, {
      ...options,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  }

  /** PATCH request with optional JSON body. */
  async patch<T>(
    url: string,
    body?: unknown,
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    return this.request<T>("PATCH", url, {
      ...options,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  }

  /** DELETE request. */
  async delete<T>(url: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return this.request<T>("DELETE", url, options);
  }
}

/**
 * Singleton client instance configured from environment.
 *
 * BASE_URL comes from NEXT_PUBLIC_API_BASE_URL. When unset, requests are
 * same-origin (relative paths), which is the expected dev behavior before
 * a backend is connected.
 */
export const apiClient = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "",
  getAuthToken: getAuthTokenFromSession,
});

export { getAuthTokenFromSession };
export type { ApiError, ApiResponse, HttpMethod, RequestOptions };
