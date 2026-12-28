# Nexvora backend foundation — Phase 1

## Decision

Keep the existing Next.js 15 frontend and add a separate NestJS modular monolith under `backend/`. Use PostgreSQL with Prisma. Do not introduce microservices until deployment or scaling evidence requires them.

## Product boundaries

- Personal conversations are Nexvora-to-Nexvora user conversations. They are not synchronized personal WhatsApp accounts.
- Business conversations use the official WhatsApp Business Platform / Cloud API through workspace-owned channel connections.
- A workspace is the tenant boundary for CRM and business data. Personal conversations are participant-scoped.

## Initial modules

- Authentication and user identity
- Workspace membership and authorization (schema foundation; policy enforcement is a follow-up)
- Personal and business conversation data model
- Messages and delivery receipts
- WhatsApp channel connection metadata
- Media metadata
- Webhook event idempotency
- Audit events

## Initial API

- `GET /api/v1/health`
- `GET /api/v1/health/ready`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`

## Security baseline

Validate and whitelist request DTO fields, hash passwords with bcrypt, sign short-lived access tokens, apply Helmet, restrict credentialed CORS to configured origins, and apply global request throttling. Secrets remain server-side.

## Not yet production complete

Refresh-token rotation and revocation, password recovery and email verification, workspace authorization policies, WhatsApp webhook verification and processing, encrypted credential vault, outbound delivery worker, realtime gateway, media storage, migration generation, automated tests, observability, and deployment configuration remain to be implemented and verified.
