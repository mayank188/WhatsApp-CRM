/**
 * Shared API types for the Nexvora CRM frontend.
 *
 * These types describe the shape of API requests/responses and errors
 * used by the reusable API client. They are transport-agnostic and do
 * not depend on any specific backend contract.
 */

/** Standardized error returned by the API client. */
export interface ApiError {
  /** Human-readable error message. */
  message: string;
  /** HTTP status code, when available. */
  status?: number;
  /** Application-specific error code, when available. */
  code?: string;
  /** Field-level validation errors keyed by field name. */
  details?: Record<string, string[]>;
}

/** Generic successful API response envelope. */
export interface ApiResponse<T> {
  data: T;
  status: number;
  ok: boolean;
}

/** HTTP methods supported by the client. */
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** Optional client configuration. */
export interface ApiClientConfig {
  /** Base URL for all API requests. Defaults to empty (same-origin). */
  baseUrl?: string;
  /** Optional callback that returns the current auth token (if any). */
  getAuthToken?: () => string | undefined | null;
  /** Default headers merged into every request. */
  headers?: Record<string, string>;
  /** Default timeout in milliseconds. Aborts the request if exceeded. */
  timeoutMs?: number;
}

/** Shape of the options accepted by each client method. */
export interface RequestOptions extends Partial<ApiClientConfig> {
  /** Request body (serialized to JSON unless it is FormData/Blob). */
  body?: unknown;
  /** Optional AbortSignal to cancel an in-flight request. */
  signal?: AbortSignal;
  /** When true, the response body is not parsed (useful for 204/Blob). */
  raw?: boolean;
}
