# Nexvora CRM — WhatsApp CRM SaaS (Phase 1)

A professional, modern, and high-performance WhatsApp CRM SaaS frontend built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**. Designed with visual inspiration from industry leaders like Linear, Intercom, Attio, and Vercel.

---

## 🚀 Features & Modules

1. **Main Dashboard**
   - KPI metrics cards (New Leads, Leads by Stage, Follow-ups Due, Upcoming Bookings, Messages Sent)
   - Interactive analytics charts powered by Recharts (Lead Acquisition, Leads by Pipeline Stage, Conversation Activity)
   - Recent activity feeds (Conversations, Appointments, Follow-ups)

2. **WhatsApp Inbox**
   - Immersive 3-panel layout (Conversation list, live Chat window, Customer details drawer)
   - Real-time search and filter pills (All, Unread, Resolved, Bot, Human)
   - Rich message bubbles with status indicators (sent, delivered, read, failed)
   - Advanced conversation controls (Assign, Resolve, Reopen, Take over from bot, Return to bot, Lead stage, Tags, Notes)

3. **CRM & Contacts Management**
   - Comprehensive contact data table with pagination, sorting, and row selection
   - Quick-add & edit contact forms with full validation
   - Detailed customer profiles with full conversation history and appointment logs
   - CSV Import flow (preview, column mapping, validation) and CSV Export

4. **Lead Management (Kanban Pipeline)**
   - Visual sales pipeline across 5 stages (*New, Warm, Hot, Converted, Lost*)
   - Stage summary counters and drag-and-drop support

5. **Bookings & Appointments**
   - Calendar navigation across Month, Week, Day, and List views
   - Service selection, real-time slot availability checking, and staff assignment
   - Rescheduling, cancellation, and appointment completion controls

6. **WhatsApp Templates**
   - Template management for WhatsApp business notifications
   - Live WhatsApp-style message preview with variable placeholders (`{{1}}`, `{{2}}`)
   - Approval workflow tracking (Draft, Pending, Approved, Rejected)

7. **Broadcast Campaign Management**
   - 5-step campaign wizard (Details, Template, Audience filtering, Schedule, Review)
   - Audience targeting by lead stage and tags with recipient estimates
   - Comprehensive delivery reporting (Sent, Delivered, Read, Failed, Replied)

8. **Authentication**
   - Secure login, forgot password, and reset password flows
   - Protected route guards and session management

9. **Settings Suite**
   - General business profile, branding (colors, logo), and business hours configuration
   - Customizable pipeline stages and custom contact fields
   - WhatsApp Business connection health and status monitoring

---

## 🛠️ Tech Stack

- **Framework:** Next.js (App Router)
- **UI Library:** React 19
- **Styling:** Tailwind CSS with custom CSS variables (light & dark mode support)
- **Icons:** Lucide React
- **Charts:** Recharts
- **Language:** TypeScript

---

## ⚙️ Getting Started

### Prerequisites
- Node.js 18+ installed on your machine.

### Installation

1. Clone or navigate to the project repository:
   ```bash
   cd Nexvora-CRM
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_API_BASE_URL=https://api.nexvora.test
   ```
   *(Note: If `NEXT_PUBLIC_API_BASE_URL` is left unset, the application automatically falls back to isolated development mock data).*

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:3000`.

---

## 🔒 API Integration Architecture

The frontend uses a reusable typed `ApiClient` wrapper around native `fetch` supporting authentication header injection, timeout management, request cancellation (`AbortController`), and centralized error normalization (`ApiError`).

When a backend base URL is provided, all modules communicate directly with real REST endpoints. When unset, isolated mock data is used for rapid offline development.

---

## 📄 License

Proprietary — All rights reserved.
