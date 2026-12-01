# Contributing to Instance

Thank you for your interest in contributing to Instance! We are building the open-source AI Sales CRM and Instagram growth engine, and community contributions are essential to our mission.

---

## Code of Conduct

By participating in this project, you agree to treat everyone with respect, maintain constructive collaboration, and adhere to welcoming, professional communication standards.

---

## Getting Started & Development Setup

You can run Instance locally with Node.js + pnpm or via Docker Compose. See [README.md](README.md) for the quickstart commands and [docs/](docs/) for detailed configuration guides.

---

## Monorepo Project Structure

```text
instance/
├── apps/
│   ├── api/                 # NestJS 11 REST API, AI sales endpoints, and Meta webhooks
│   ├── web/                 # Next.js 16 frontend, CRM, and visual flow builder
│   └── workers/             # BullMQ queue processors and background jobs
├── packages/
│   ├── ai-connectors/       # Multi-provider AI adapters (OpenAI-compatible, Anthropic, Groq)
│   ├── email-connectors/    # ESP adapters (Mailchimp, Klaviyo, Kit, Flodesk, ActiveCampaign)
│   ├── mcp/                 # Official instance-mcp server for AI clients (AGPL-3.0 licensed)
│   ├── prisma/              # Database schema, Prisma client, and migrations
│   └── types/               # Shared TypeScript types and interfaces
└── docs/                    # Documentation files
```

---

## How to Report a Bug

If you find a bug, please submit an issue on GitHub using this format:

1. **Title**: Clear, concise summary (e.g. `[Bug]: Webhook deduplication fails on comment edits`).
2. **Description**: Explanation of what happened versus what you expected to happen.
3. **Steps to Reproduce**:
   - Step 1...
   - Step 2...
   - Step 3...
4. **Affected Component**: `apps/web`, `apps/api`, `apps/workers`, or `packages/*`.
5. **Potential Impact**: Minor visual issue, flow disruption, or critical data failure.
6. **Suggested Solution**: (Optional) Ideas or code pointers for fixing the issue.

---

## How to Suggest a Feature

Have an idea for a new automation trigger, AI connector, email integration, or MCP tool?

1. Open a **Feature Request** on GitHub Issues.
2. Outline the business problem you are solving and who benefits (e.g. creators, e-commerce stores, agencies).
3. Provide proposed mockups or flow logic where applicable.

---

## Pull Request (PR) Workflow

1. **Fork the Repository**: Create your personal fork on GitHub.
2. **Create a Feature Branch**:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. **Keep Changes Focused**: The smallest complete diff wins. Avoid formatting unrelated files.
4. **Run Tests & Checks**:
   ```bash
   pnpm lint
   pnpm typecheck
   pnpm test
   ```
5. **Commit Message Format**: Follow the Conventional Commits specification:
   - `feat:` A new user-facing feature, connector, or automation node
   - `fix:` A bug fix in API, Web, Workers, or Packages
   - `docs:` Documentation additions or corrections
   - `refactor:` Code refactoring without changing behavior
   - `test:` Adding or improving tests
   - `chore:` Dependency updates or build tooling changes
6. **Submit Your PR**: Reference any relevant issues in your PR description.

---

## Security Vulnerabilities

Please do **NOT** report security vulnerabilities via public GitHub issues. Refer to [SECURITY.md](SECURITY.md) for our private disclosure process.
