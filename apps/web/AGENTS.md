# Web Agent Guidelines (`apps/web`)

This app is the frontend user dashboard and visual automation canvas for Instance, built with Next.js 16, React 19, Tailwind CSS, HeroUI, and XYFlow.

## Architectural Standards

### 1. App Router & Localized Navigation
- Navigation uses clean dashboard paths: `app/dashboard/[companyId]/...`.
- Always preserve `companyId` context when linking between dashboard sub-pages.
- Edit UI strings only in `apps/web/locales/en.json` and preserve cookie-based `NEXT_LOCALE` routing without locale URL prefixes.

### 2. Client vs Server Boundaries
- Default to Server Components for static layouts, SEO metadata, and read-only data fetching.
- Use `"use client"` only where browser interactivity, hooks, or visual canvas controls are required.

### 3. Visual Flow Builder (`XYFlow`)
- Keep node configuration drawers validated before mutating node state.
- Keep node state serializable so the JSON payload matches the `AutomationNode` schema in PostgreSQL.

### 4. UI/UX Standards (Light Mode Only)
- Use HeroUI components, Lucide/Hugeicons, and the Instance brand palette consistently.
- Keep the application strictly in **light mode** (do not add dark mode toggles or `dark:` theme variants).
- Form inputs must include clear placeholder examples and validation error feedback.

### 5. Documentation Sync
- Any new dashboard page, modal form, or flow node must be documented in `docs/` with real UI navigation paths (e.g. `Dashboard -> Automation -> New Automation`) and synced with [docs.json](../../docs/docs.json).
