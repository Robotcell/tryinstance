# Instance Background Workers (`apps/workers`)

The asynchronous job processor for Instance, powered by BullMQ, Redis, and Prisma ORM.

## Key Responsibilities

- **Outbound Message Delivery**: Sends direct messages, carousels, videos, audio notes, and PDFs via the Instagram Graph API.
- **AI Sales & Lead Scoring Workers**: Processes autonomous AI DM replies and lead qualification scoring jobs via `@instance/ai-connectors`.
- **Content Publishing Workers**: Publishes scheduled Instagram feed posts, carousels, Stories, and Reels.
- **Lead Profile Enrichment**: Fetches public Instagram bios, follower counts, and avatars in the background.
- **Rate Limit Enforcement**: Pre-flight quota verification using `InstagramAccountHealth` before every message dispatch.
- **Anti-Ban Jitter & Circuit Breaker**: Injects randomized delays between outgoing messages and backs off automatically on Meta rate-limit error codes (4 or 429).

## Local Development

```bash
# Run from repository root
pnpm dev:workers

# Build workers
pnpm --filter @instance/workers build
```

## Related Docs

- [Root README](../../README.md)
- [Workers Agent Guidelines](AGENTS.md)
- [Documentation](../../docs/)
