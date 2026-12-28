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

Allowed types: JPEG, PNG, WebP, GIF, AVIF, HEIC, HEIF, MP4, QuickTime, WebM, 3GPP, PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, CSV and plain text. Maximum size: 25 MB per file; up to 10 files per message.

## Message API

All message endpoints require a bearer access token and an `x-workspace-id` header.

- `GET /api/conversations/:conversationId/messages` — lists messages for a conversation in the selected workspace.
- `POST /api/conversations/:conversationId/messages` — body: `{ "text": "See attached", "mediaAssetIds": ["asset-id"] }`. Text is optional when at least one verified attachment is supplied. Up to 10 attachments are accepted per message.
- Outgoing messages are persisted with `QUEUED` status. This API does **not** yet call the WhatsApp Cloud API, so a queued message is not proof of delivery.

The message endpoint verifies workspace membership, confirms the conversation belongs to that workspace, confirms every media asset belongs to the same workspace, and re-checks the object in private storage before associating it with a message.

## Phase 2 scope and limitations

Workspace membership is checked before media and message access. The storage bucket must remain private; clients receive short-lived signed URLs only. Configure bucket CORS to allow the exact deployed web origin, the PUT method, and the Content-Type request header. The browser's direct PUT to the presigned URL will fail with a CORS/network error if this is missing. Do not make the bucket public. Confirm that the backend's WEB_ORIGIN matches the frontend origin and that NEXT_PUBLIC_API_BASE_URL points to the live backend (not the example placeholder).

The current message endpoint persists text and attachment references. The next integration slice must add WhatsApp Cloud API delivery, webhook status updates, and frontend inbox integration. Meta credentials and a public backend URL are required for real WhatsApp delivery. Do not represent a successful object upload or a queued message as a delivered WhatsApp message.

Never commit real credentials or production environment files.
