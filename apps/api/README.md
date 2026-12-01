# Instance API Server (`apps/api`)

The backend REST API, AI sales engine, and webhook ingestion service for Instance, built with NestJS 11, TypeScript, and Prisma ORM.

## Key Responsibilities

- **Meta Webhook Ingestion**: Receives live Instagram events (`messages`, `messaging_postbacks`, `comments`, `mention`).
- **Cryptographic Security**: Validates `X-Hub-Signature-256` HMAC signatures on all incoming Meta payloads.
- **Webhook Deduplication**: Uses Redis idempotency locks to prevent duplicate event executions.
- **AI Sales Chat & Lead Scoring**: Orchestrates multi-provider AI sales replies, prompt sanitization, and lead qualification via `@instance/ai-connectors`.
- **REST APIs**: Powers the Next.js dashboard with CRM pipelines, audience lists, bio links, content scheduling, email connector syncs (`@instance/email-connectors`), and automation management.
- **Public Developer REST API & Outbound Webhooks**: Exposes `/api/v1/` endpoints with API key authentication and rate limiting for external integrations and `instance-mcp`.
- **Queue Dispatch**: Offloads outbound DMs, comment replies, profile enrichments, AI scoring, and scheduled publishing to BullMQ workers.

## Local Development

```bash
# Run from repository root
pnpm dev:api

# Run tests
pnpm --filter @instance/api test

# Typecheck
pnpm --filter @instance/api typecheck
```

## Related Docs

- [Root README](../../README.md)
- [API Agent Guidelines](AGENTS.md)
- [Documentation](../../docs/)
