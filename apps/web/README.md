# Instance Web Dashboard (`apps/web`)

The frontend application, CRM dashboard, and visual automation builder for Instance, built with Next.js 16, React 19, HeroUI, Tailwind CSS, and XYFlow.

## Key Features

- **Visual Flow Builder**: Drag-and-drop automation builder supporting triggers, actions, conditions, delays, and A/B randomizers.
- **AI Sales Chat & Prompts**: Configure AI sales personas, scoring prompts, and monitor live AI DM conversations with human takeover.
- **Instagram CRM & Kanban Pipeline**: Lead details drawer, custom tags, team assignment, whisper notes, and visual deal stages.
- **Audience Lists & Email Connectors**: Segment leads by channel and sync with Mailchimp, Klaviyo, Kit, Flodesk, and ActiveCampaign.
- **Content Scheduler & Bio Links**: Schedule feed posts/Reels/Stories and manage link-in-bio pages with lead capture.
- **Developer API & MCP Keys**: Generate workspace API keys and copy `instance-mcp` client configurations in `Dashboard -> Settings -> API Keys`.
- **Internationalization (i18n)**: 8 supported languages configured under `Dashboard -> Settings -> Account Profile`.

## Local Development

```bash
# Run from repository root
pnpm dev:web

# Build for production
pnpm --filter @instance/web build

# Start production server
pnpm --filter @instance/web start
```

## Related Docs

- [Root README](../../README.md)
- [Web Agent Guidelines](AGENTS.md)
- [Documentation](../../docs/)
