# Claude Code Assistant Guidelines

Please follow all instructions in the master rules file:
@AGENTS.md

## Sub-Package Guidelines

- Backend REST API: [apps/api/AGENTS.md](apps/api/AGENTS.md)
- Frontend Web App: [apps/web/AGENTS.md](apps/web/AGENTS.md)
- Background Workers: [apps/workers/AGENTS.md](apps/workers/AGENTS.md)
- Model Context Protocol (MCP): [packages/mcp/README.md](packages/mcp/README.md)

## Workspace Quick Reference

- **Development Servers**: `pnpm dev` (runs web on :3000, api on :4000, workers)
- **API Dev Only**: `pnpm dev:api`
- **Web Dev Only**: `pnpm dev:web`
- **Workers Dev Only**: `pnpm dev:workers`
- **Prisma Client Generation**: `pnpm db:generate`
- **Prisma Schema Sync**: `pnpm db:push`
- **Prisma Migrations**: `pnpm db:deploy`
- **MCP Server Build**: `pnpm --filter instance-mcp build`
- **Run Tests**: `pnpm test`
- **Typecheck & Lint**: `pnpm typecheck && pnpm lint`
- **Documentation**: Refer to [docs/](docs/) and [docs/docs.json](docs/docs.json)
