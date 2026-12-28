# Nexvora API

NestJS modular-monolith backend foundation for Nexvora Messaging.

## Requirements

- Node.js 20.11+
- npm
- PostgreSQL

## Local setup

1. Copy `.env.example` to `.env` and replace `JWT_ACCESS_SECRET` with a random secret of at least 32 characters.
2. Configure PostgreSQL and S3-compatible object storage using the environment variables below.
3. Install dependencies: `npm install`.
4. Generate Prisma Client: `npm run prisma:generate`.
5. Apply database migrations: `npm run prisma:deploy`.
6. Start the API: `npm run start:dev`.

The API listens on port 4000 by default and uses the `/api` prefix.

## Media upload API

All media endpoints require a bearer access token and an `x-workspace-id` header.

- `POST /api/media/uploads` — body: `{ "fileName": "photo.jpg", "contentType": "image/jpeg", "sizeBytes": 12345 }`. Returns a five-minute presigned PUT URL and asset ID. Upload the file bytes directly to that URL with the exact `Content-Type`.
- `POST /api/media/uploads/complete` — body: `{ "assetId": "..." }`. Verifies the object exists in storage and that its actual size and content type match the upload request.
- `GET /api/media/:assetId/download` — returns a five-minute signed download URL after verifying workspace membership.

Allowed types: JPEG, PNG, WebP, GIF, MP4, QuickTime, WebM, PDF, DOC, DOCX, XLSX and plain text. Maximum size: 25 MB.

## Phase 2 scope and limitations

Workspace membership is checked before media access. The storage bucket must remain private; clients receive short-lived signed URLs only. Configure CORS on the bucket to allow the deployed web origin and PUT requests with the Content-Type header.

This phase establishes secure media upload/download infrastructure. It does not yet deliver media through WhatsApp Cloud API or persist a media attachment on a message. That requires the next messaging integration slice, Meta credentials, and a configured public backend URL/webhook. Do not represent a successful object upload as a delivered WhatsApp message.

Never commit real credentials or production environment files.
