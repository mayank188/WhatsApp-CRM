# Nexvora API

NestJS modular-monolith backend foundation for Nexvora Messaging.

## Requirements

- Node.js 20.11+
- npm
- Docker (for the local PostgreSQL service)

## Local setup

1. Copy `.env.example` to `.env` and replace `JWT_ACCESS_SECRET` with a random secret of at least 32 characters.
2. Start PostgreSQL from this directory: `docker compose up -d`.
3. Install dependencies: `npm install`.
4. Generate Prisma Client: `npm run prisma:generate`.
5. Create the first local migration: `npm run prisma:migrate -- --name init`.
6. Start the API: `npm run start:dev`.

The API listens on port 4000 by default and uses the `/api` prefix to match the existing frontend service routes. Set `API_PREFIX` explicitly if a different prefix is required.

## Initial endpoints

- `GET /api/v1/health` — process liveness.
- `GET /api/v1/health/ready` — database readiness.
- `POST /api/auth/register` — create a user and initial workspace.
- `POST /api/auth/login` — authenticate and receive a short-lived bearer access token plus the frontend-compatible user/business response.
- `GET /api/auth/session` — return the authenticated user's current session.
- `POST /api/auth/logout` — acknowledge client logout. Access tokens remain valid until their short expiry; server-side revocation is not implemented yet.

## Security and implementation status

This is an initial backend foundation, not a production-ready messaging service. It includes request validation, Helmet, credentialed CORS allowlisting, global rate limiting, bcrypt password hashing, and signed short-lived access tokens.

Before production, implement secure refresh-token rotation using HttpOnly cookies, password reset and email verification, workspace-scoped authorization on every business resource, encrypted channel credential storage, WhatsApp Cloud API webhook signature verification and idempotent processing, outbound message queues/retries, media storage, realtime delivery, audit coverage, and automated integration/e2e tests.

Never commit real credentials or production environment files.
