# API Agent Guidelines (`apps/api`)

This app is the core REST backend, AI sales orchestration, and webhook ingestion engine for Instance, built with NestJS 11, TypeScript, Prisma ORM, and Redis.

## Architectural Standards

### 1. Webhook Ingestion & Deduplication
- **Immediate 200 OK**: Meta webhooks will timeout and retry if not acknowledged within 3 seconds. Ingest the payload, reserve the event key, enqueue downstream jobs, and return `200 OK` immediately.
- **HMAC Signature Verification**: All requests to `/api/webhook/instagram` must verify `X-Hub-Signature-256` against `INSTAGRAM_APP_SECRET` using `crypto.timingSafeEqual`.
- **Redis Idempotency**: Always reserve/deduplicate webhook event IDs before executing logic for comment IDs or message IDs to prevent duplicate triggers from Meta webhook retries.

### 2. Database & Multi-Tenant Isolation
- Use Prisma transactions (`prisma.$transaction`) for operations that span multiple tables (e.g. creating a lead profile, recording a story mention, and enqueueing background jobs).
- Ensure all queries filter by `companyId` or verify workspace ownership to enforce strict multi-tenant isolation.

### 3. AI & Email Connectors
- Route all LLM calls through `@instance/ai-connectors` and keep untrusted user input sanitized.
- Route all ESP syncs through `@instance/email-connectors` with encrypted credential storage.

### 4. Queue Enqueueing
- Heavy tasks (fetching profile avatars/bios, sending outbound DMs, AI scoring, publishing media, outbound webhook delivery) must be dispatched to background workers via BullMQ, never executed synchronously in the HTTP request path.

### 5. Health & Error Logging
- Record Instagram Graph API call failures via `ApiErrorLog` with endpoint and error code.
- Update `InstagramAccountHealth` counters and trigger throttling status on error codes 4 or 429.

### 6. Documentation Sync
- Any new controller endpoint, webhook topic, or cron job must be documented in `docs/` and synced with [docs.json](../../docs/docs.json).
