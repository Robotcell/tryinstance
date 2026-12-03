
## Areas Audited & Found Solid (No Worthwhile Issues Needed)
- `apps/api/src/admin` — Proper `@Roles('OWNER', 'ADMIN')`, `verifyAdmin`, and `companyId` scoping.
- `apps/api/src/cron` — `InternalSecretGuard` uses `timingSafeEqual` and fails closed in production; follow-ups use atomic `updateMany`.
- `apps/api/src/notifications` & `apps/api/src/contact` — Properly scoped, rate-limited, and bounded.
- `apps/api/src/instagram/instagram.controller.ts` (Icebreakers) — Properly gated to `OWNER | ADMIN | MAINTAINER`.
- `apps/workers/src/workers/profile-worker.ts`, `dm-rate-limiter.ts`, `ai-scoring.service.ts` — Clean atomic pacing, null-safe updates, and prompt-injection guards.
- `apps/web/app/dashboard/[companyId]/crm/components/leads/LeadProfileDrawer.tsx` & Story Mentions — Properly scoped by `companyId`.

Now Let's Think About #2: Model & Custom AI Pricing

Why asking the AI model itself ("What is your price?") does NOT work well:

Models hallucinate / have old data: If you ask GPT, Llama, or a new model its own price, it often guesses an old price or doesn't know (especially for brand-new models or self-hosted models like Ollama where the real API cost is $0).
Wastes money & fails on non-JSON replies: Every test ping would burn tokens and could return text you can't reliably parse.

What actually works cleanly in production (3-Layer Approach):

Layer 1 — Read real price from the provider when they give it (Best & Free):
OpenRouter /models API literally returns pricing.prompt and pricing.completion per token in JSON! (Your fetchModels already calls /models.)
Some gateways (OpenRouter, LiteLLM) also return usage.cost directly inside the completion response — if usage.cost is present, use it directly!
Layer 2 — Model-ID Pricing Table for Standard Providers (Not flat provider rate):
Keep a modelId lookup table (with prefix matching like gpt-4o-mini, gpt-4o, claude-3-5-haiku, claude-3-5-sonnet, llama-3.1-8b, deepseek-chat, etc.) synced from a trusted source (like LiteLLM's open-source model_prices_and_context_window.json) instead of one flat rate per provider.
Layer 3 — Let the user set optional Custom Pricing (or Unknown / $0):
When someone adds a Custom AI (Ollama, vLLM, private server, Azure), add optional Input $/1M tokens and Output $/1M tokens fields in the Provider Drawer.
If left blank, mark cost as $0 / Unknown instead of faking a $10 bill for a free local model!

Husky Setup (.husky/pre-commit)
  • package.json:28 mein "prepare": "husky" hai, toh jo bhi contributor
  pnpm install karega uske machine par hook automatically lag jayega.
  • Pre-commit hook abhi pnpm typecheck aur pnpm lint chalata hai.
  • Dhyan dene wali baat: Poora monorepo typecheck + lint har commit par
  chalana contributors ke liye slow ho sakta hai (log --no-verify se skip
  karne lagte hain). Aur yeh pnpm test nahi chalata, isliye ci.yml hi
  final gatekeeper hai.


create project