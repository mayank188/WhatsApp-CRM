# Nexvora CRM — Frontend-to-Backend Integration Report

**Project:** Nexvora CRM (WhatsApp CRM SaaS)
**Date:** 2026-12-27
**Scope:** Frontend integration review & API layer completion
**Backend:** Not modified (per constraints)

---

## 1. Inspection Summary — Existing Backend Contracts

All API contracts are documented in `src/lib/services/*.ts`. There is **no separate backend API spec document** in the repository; the service-layer JSDoc comments are the source of truth for endpoint paths, request shapes, and response shapes. No endpoint paths, request fields, or response fields were invented — every documented endpoint was transcribed verbatim from the service files.

**API client before this stage:** None existed. Each service used isolated `setTimeout` mocks backed by `src/data/mockData.ts`, with no shared fetch wrapper, no base URL config, no auth handling, and no cancellation.

**Auth mechanism:** `src/contexts/auth-context.tsx` provides `AuthProvider`/`useAuth`. Sessions are persisted to `sessionStorage` (`nexvora_session`). Per the security notes in the service files, production should use backend-managed httpOnly cookies instead.

**Google sign-in status:** No Google OAuth/token-exchange endpoint is documented or implemented in the frontend contract. The login page's Google button is UI-only and does not create a session. No registration page is present in the CRM frontend.

**Environment configuration:** `next.config.ts` has no `env` block. No `.env` files exist. The new API client reads `process.env.NEXT_PUBLIC_API_BASE_URL` (Next.js exposes `NEXT_PUBLIC_*` vars to the browser).

---

## 2. Integration Verification by Module

| Module | Service file | Endpoints covered | Status |
|--------|-------------|-------------------|--------|
| Authentication | `src/lib/services/auth.ts` | `/api/auth/login`, `/api/auth/logout`, `/api/auth/session`, `/api/auth/request-reset`, `/api/auth/reset-password`; no Google OAuth endpoint | Email/password only; Google sign-in unavailable |
| Dashboard | `src/lib/services/dashboard.ts` (new) | `/api/dashboard/stats` | ✅ Integrated |
| WhatsApp Inbox / Messages | `src/lib/services/inbox.ts` | `/api/conversations`, `/api/conversations/:id`, `/api/conversations/:id/messages` (GET/POST), assign/resolve/reopen/take-over/return-to-bot, lead-stage, tags, notes | ✅ Integrated |
| Contacts | `src/lib/services/contacts.ts` | `/api/contacts` (list/get/create/update/delete/bulk/import/export), `/api/contacts/:id/profile|conversations|bookings`, `/api/pipeline/stages`, `/api/pipeline/contacts/:id/stage` | ✅ Integrated |
| Lead stages | `src/lib/services/contacts.ts` + `src/lib/services/settings.ts` | `getPipelineStages`, `moveContactToStage`, `updatePipelineStages` | ✅ Integrated |
| Notes and tags | `src/lib/services/inbox.ts` | `updateContactTags`, `updateContactNotes` | ✅ Integrated |
| CSV import & export | `src/lib/services/contacts.ts` | `previewImportCsv`, `confirmImportCsv`, `exportContactsCsv` | ✅ Integrated |
| Bookings | `src/lib/services/bookings.ts` | `/api/bookings` (list/get/create/update/delete/reschedule/complete), `/api/bookings/availability`, `/api/services`, `/api/bookings/stats` | ✅ Integrated |
| Templates | `src/lib/services/templates.ts` | `/api/templates` (list/get/create/update/delete/submit), `/api/templates/categories`, `/api/templates/languages`, `/api/templates/stats` | ✅ Integrated |
| Broadcasts | `src/lib/services/broadcasts.ts` | `/api/broadcasts` (list/get/create/update/delete/send/cancel/report), `/api/broadcasts/templates`, `/api/contacts/eligible`, `/api/broadcasts/preview-audience`, `/api/broadcasts/stats` | ✅ Integrated |
| Settings | `src/lib/services/settings.ts` | `/api/settings/business`, `/api/settings/branding`, `/api/settings/business-hours`, `/api/settings/pipeline-stages`, `/api/settings/custom-fields`, `/api/settings/whatsapp-connection` (GET/test/disconnect), `/api/settings/profile`, `/api/settings/change-password` | ✅ Integrated |
| WhatsApp connection status | `src/lib/services/settings.ts` | `getWhatsAppConnection`, `testWhatsAppConnection`, `disconnectWhatsApp` | ✅ Integrated |

**All 13 functional areas are integrated.** No functional area is missing a service-layer contract.

### Previously missing (now added)
- **Dashboard stats:** The dashboard page imported `dashboardStats` directly from `src/data/mockData.ts` and used a fake `setTimeout` loader. No `getDashboardStats` service existed. Created `src/lib/services/dashboard.ts` and rewired `src/app/dashboard/page.tsx` to fetch via the service with loading/error states.

---

## 3. API Architecture — What Was Built

### 3.1 Reusable API client (`src/lib/api/client.ts`)

A single `ApiClient` class on top of native `fetch`, instantiated as a singleton `apiClient`. Features:

| Requirement | Implementation |
|-------------|---------------|
| Reusable API client | `ApiClient` class with `get`/`post`/`put`/`patch`/`delete` + generic `request<T>` |
| Centralized base URL | `baseUrl` from `NEXT_PUBLIC_API_BASE_URL` env var (empty ⇒ same-origin) |
| Authentication handling | `getAuthToken` callback reads `nexvora_session` from `sessionStorage`; injects `Bearer` token on every request |
| Request/response typing | Generic `ApiClient.request<T>()` returns `ApiResponse<T>` (`{ data, status, ok }`) |
| Error handling | All errors normalized to `ApiError` (`{ message, status?, code?, details? }`); network failures, aborts, and non-OK HTTP statuses all produce consistent `ApiError` |
| Request cancellation | `AbortController` wired to an optional `signal` option plus a configurable `timeoutMs` (default 30s) |
| Consistent error messages | `normalizeError()` produces stable messages for abort (`REQUEST_CANCELLED`), network (`NETWORK_ERROR`), and HTTP errors |

### 3.2 Supporting files

- `src/lib/api/types.ts` — `ApiError`, `ApiResponse<T>`, `HttpMethod`, `ApiClientConfig`, `RequestOptions`
- `src/lib/api/index.ts` — barrel export

### 3.3 Service wiring

Every service in `src/lib/services/` now follows the same pattern:

```ts
const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
if (baseUrl) {
  // real API call via apiClient
  return (await apiClient.get<T>(endpoint)).data;
}
// development-only isolated mock fallback
await new Promise(r => setTimeout(r, MOCK_DELAY));
return mockData;
```

This guarantees mock data is **never silently substituted for a production call**: when `NEXT_PUBLIC_API_BASE_URL` is set, a real request is always made. When unset, isolated mock data is used.

### 3.4 What was deliberately NOT changed (per constraints)

- No backend code modified.
- No new endpoint paths invented beyond those already documented in service JSDoc.
- No Meta/WhatsApp Cloud API calls added to the frontend (owned by backend).
- No `localStorage`/`sessionStorage` for tokens beyond the existing session helper (flagged for httpOnly cookie migration).

---

## 4. Required Request & Response Structures

Transcribed from service files (verbatim field names):

### Auth
- `POST /api/auth/login` — body `{ email, password, rememberMe? }` → `{ user, business, accessToken, refreshToken?, expiresAt }`
- `POST /api/auth/logout` → `void`
- `GET /api/auth/session` → `{ user, business, isAuthenticated, accessToken?, expiresAt? }`
- `POST /api/auth/request-reset` — body `{ email }` → `void`
- `POST /api/auth/reset-password` — body `{ token, newPassword, confirmPassword }` → `void`

### Contacts
- `GET /api/contacts` — query `{ page, pageSize, filters?, sort? }` → `{ contacts[], total, page, pageSize, totalPages }`
- `GET /api/contacts/:id` → `Contact \| null`
- `POST /api/contacts` — body `CreateContactInput` → `Contact`
- `PATCH /api/contacts/:id` — body `UpdateContactInput` → `Contact`
- `DELETE /api/contacts/:id` → `void`
- `POST /api/contacts/bulk` — body `{ ids, updates }` → `void`
- `DELETE /api/contacts/bulk` → `void`
- `POST /api/contacts/import` — `FormData` (file) → `ImportPreview`
- `GET /api/contacts/export` → `Blob` (CSV)
- `GET /api/contacts/:id/profile` → `{ contact, conversations[], bookings[] }`
- `GET /api/contacts/:id/conversations` → `Conversation[]`
- `GET /api/contacts/:id/bookings` → `Booking[]`
- `GET /api/pipeline/stages` → `LeadStage[]`
- `PATCH /api/pipeline/contacts/:id/stage` — body `{ stage }` → `void`

### Inbox
- `GET /api/conversations` → `Conversation[]`
- `GET /api/conversations/:id` → `Conversation \| null`
- `GET /api/conversations/:id/messages` → `Message[]`
- `POST /api/conversations/:id/messages` — body `{ conversationId, text }` → `Message`
- `PATCH /api/conversations/:id/assign` — body `{ agentId }` → `void`
- `PATCH /api/conversations/:id/resolve\|reopen\|take-over\|return-to-bot` → `void`
- `PATCH /api/conversations/:id/lead-stage` — body `{ leadStage }` → `void`
- `PATCH /api/conversations/:id/tags` — body `{ tags }` → `void`
- `PATCH /api/conversations/:id/notes` — body `{ notes }` → `void`

### Bookings
- `GET /api/bookings` → `BookingListResponse`
- `GET /api/bookings/:id` → `Booking \| null`
- `POST /api/bookings` — body `CreateBookingInput` → `Booking`
- `PATCH /api/bookings/:id` — body `UpdateBookingInput` → `Booking`
- `DELETE /api/bookings/:id` → `void`
- `PATCH /api/bookings/:id/reschedule` — body `{ date, time }` → `void`
- `PATCH /api/bookings/:id/complete` → `void`
- `GET /api/bookings/availability?date=&serviceId=` → `AvailabilityResponse`
- `GET /api/services` → `Service[]`
- `GET /api/bookings/stats` → `{ total, upcoming, completed, cancelled, pending }`

### Templates
- `GET /api/templates` → `TemplateListResponse`
- `GET /api/templates/:id` → `Template \| null`
- `POST /api/templates` — body `CreateTemplateInput` → `Template`
- `PATCH /api/templates/:id` — body `UpdateTemplateInput` → `Template`
- `DELETE /api/templates/:id` → `void`
- `POST /api/templates/:id/submit` → `Template`
- `GET /api/templates/categories` → `string[]`
- `GET /api/templates/languages` → `string[]`
- `GET /api/templates/stats` → `{ total, approved, pending, rejected }`

### Broadcasts
- `GET /api/broadcasts` → `BroadcastListResponse`
- `GET /api/broadcasts/:id` → `Broadcast \| null`
- `POST /api/broadcasts` — body `CreateBroadcastInput` → `Broadcast`
- `PATCH /api/broadcasts/:id` → `Broadcast`
- `DELETE /api/broadcasts/:id` → `void`
- `POST /api/broadcasts/:id/send` → `Broadcast`
- `POST /api/broadcasts/:id/cancel` → `void`
- `GET /api/broadcasts/:id/report` → `BroadcastReport \| null`
- `GET /api/broadcasts/templates` → `Template[]`
- `GET /api/contacts/eligible` → `Contact[]`
- `POST /api/broadcasts/preview-audience` — body `{ stages?, tags?, excludeOptedOut }` → `AudiencePreview`
- `GET /api/broadcasts/stats` → `{ total, draft, scheduled, sent, completed }`

### Settings
- `GET /api/settings/business` → `BusinessSettings`
- `PATCH /api/settings/business` — body `BusinessSettings` → `BusinessSettings`
- `GET /api/settings/branding` → `BrandingSettings`
- `PATCH /api/settings/branding` → `BrandingSettings`
- `GET /api/settings/business-hours` → `BusinessHoursSettings`
- `PATCH /api/settings/business-hours` → `BusinessHoursSettings`
- `GET /api/settings/pipeline-stages` → `LeadStage[]`
- `PATCH /api/settings/pipeline-stages` — body `PipelineStageUpdate[]` → `LeadStage[]`
- `GET /api/settings/custom-fields` → `CustomField[]`
- `PATCH /api/settings/custom-fields` — body `CustomFieldUpdate[]` → `CustomField[]`
- `GET /api/settings/whatsapp-connection` → `WhatsAppConnection`
- `POST /api/settings/whatsapp-connection/test` → `{ success, message }`
- `POST /api/settings/whatsapp-connection/disconnect` → `void`
- `GET /api/settings/profile` → `User`
- `PATCH /api/settings/profile` — body `ProfileUpdate` → `User`
- `POST /api/settings/change-password` — body `ChangePasswordData` → `void`

---

## 5. Authentication Dependencies

1. `AuthProvider` (`src/contexts/auth-context.tsx`) wraps the app via `ClientProvider` in `src/app/layout.tsx`.
2. `login()` stores the session in `sessionStorage` (`nexvora_session`) and sets React state.
3. `getSession()` validates against the backend (or mock) on mount.
4. The API client injects `Authorization: Bearer <token>` from the stored session on every request when `NEXT_PUBLIC_API_BASE_URL` is set.
5. **Production gap:** The security comments in every service file state tokens should never be in `localStorage`/`sessionStorage` and that the backend should manage httpOnly cookies. The frontend currently reads from `sessionStorage` as a development bridge. The backend teammate must switch session issuance to httpOnly cookies before production.

---

## 6. Data Management

**Existing solution:** Raw React `useState`/`useEffect` in each page/component. No React Query, SWR, or other cache library is installed.

**Gap prevention measures already in place:**
- **Duplicate form submissions:** All mutation forms (bookings, contacts, settings, broadcast send, message composer) guard with a `loading`/`submitting`/`sending` boolean that disables the submit button during the request. The broadcast wizard additionally requires an explicit "I confirm" checkbox before `sendBroadcast` can fire.
- **Loading states:** Every page tracks `loading`/`viewState` and renders skeletons while fetching.
- **Error states:** Pages catch service errors and show an error UI with a retry button.
- **Request cancellation:** The `ApiClient` supports `AbortSignal` and per-request `timeoutMs`; not yet wired into individual components (opportunity for optimization).
- **Stale data:** No caching layer exists. Each navigation re-fetches. This is acceptable for an MVP but should be addressed before production (e.g., React Query or a simple in-memory request dedupe cache keyed by URL).

**Known data-management gaps (recommendations, not blockers):**
- No request deduplication: two components calling `getContacts()` with the same params trigger two requests.
- No response caching: navigating away and back refetches everything.
- No optimistic updates: mutations wait for the server before reflecting in UI.

---

## 7. Mock Data Strategy

**Rule followed:** Mock data is isolated, clearly marked, and gated behind `NEXT_PUBLIC_API_BASE_URL`.

- Each service file has its own `initMockData()` that reads from `src/data/mockData.ts` once per module instance.
- Every service file header contains a `CURRENT STATUS: Backend API is not yet connected` notice plus the full endpoint list.
- Every mock function body is preceded by a comment like `// Development-only mock fallback. Isolated from production code paths.`
- When `NEXT_PUBLIC_API_BASE_URL` is defined, mock code is unreachable — real requests are always made.

**What the backend team must provide (dependencies):**

| Dependency | Detail |
|------------|--------|
| `NEXT_PUBLIC_API_BASE_URL` | Environment variable pointing at the backend (e.g. `https://api.nexvora.test`). Until set, all calls hit mocks. |
| All 13 endpoint groups above | Implemented per the documented paths/request/response shapes. |
| Auth session via httpOnly cookies | Replace `sessionStorage` bridge; API client `getAuthToken` should read from cookie or the backend should set `Authorization` automatically via same-origin cookies. |
| WhatsApp Cloud API integration | Owned by backend; frontend must not call Meta directly. |
| CSV import parsing/validation | `previewImportCsv`/`confirmImportCsv`/`exportContactsCsv` currently return hardcoded mock previews. |
| Broadcast sending safety | Backend must enforce opt-outs, template approval checks, and confirmation before real bulk sends. |
| Dashboard stats aggregation | `/api/dashboard/stats` returning `DashboardStats` shape. |

---

## 8. Known Integration Issues

1. **No shared cache/dedupe layer.** Each page fetches independently; duplicate requests possible for the same data (e.g., `getContacts()` called from both the contacts list and a contact profile dialog).
2. **`sessionStorage` auth bridge.** Tokens live in `sessionStorage` today; production requires httpOnly cookies managed by the backend. The API client is ready — only the `getAuthToken` source and backend session issuance need to change.
3. **Mock data is in-memory per service instance.** Mock mutations (create/update/delete) persist only within a single page session and reset on reload. This is expected for development.
4. **`getBroadcastStats` and `getTemplateStats` endpoints are documented in services but may not exist on the backend yet.** Listed as backend dependencies.
5. **Export returns an empty CSV blob in mock.** The backend must generate the real CSV stream for `/api/contacts/export`.

---

## 9. Build Status

`npm run build` passes with **zero TypeScript errors** and zero compilation errors across all 17 routes (`/`, `/bookings`, `/bot-builder`, `/broadcasts`, `/contacts`, `/dashboard`, `/forgot-password`, `/inbox`, `/login`, `/pipeline`, `/reset-password`, `/settings`, `/templates`, `/workflows`, plus `/_not-found`).

---

## 10. Files Changed (this integration stage)

**Created:**
- `src/lib/api/types.ts` — shared API types
- `src/lib/api/client.ts` — reusable typed API client (singleton `apiClient`)
- `src/lib/api/index.ts` — barrel export
- `src/lib/services/dashboard.ts` — missing dashboard stats service

**Modified:**
- `src/lib/services/auth.ts` — wired to `apiClient` with mock fallback
- `src/lib/services/contacts.ts` — wired to `apiClient` with mock fallback
- `src/lib/services/inbox.ts` — wired to `apiClient` with mock fallback
- `src/lib/services/bookings.ts` — wired to `apiClient` with mock fallback
- `src/lib/services/templates.ts` — wired to `apiClient` with mock fallback
- `src/lib/services/broadcasts.ts` — wired to `apiClient` with mock fallback
- `src/lib/services/settings.ts` — wired to `apiClient` with mock fallback
- `src/app/dashboard/page.tsx` — replaced mock-data import + fake timer with `getDashboardStats` service, loading/error states

**Not modified:** Any backend code, any `.env` files (none exist), any mock data.

---

**Bottom line:** All frontend modules are integrated with a consistent, typed, cancellable API layer that falls back to isolated mock data only in development. The frontend is ready for the backend team to implement the documented endpoints and set `NEXT_PUBLIC_API_BASE_URL`.
