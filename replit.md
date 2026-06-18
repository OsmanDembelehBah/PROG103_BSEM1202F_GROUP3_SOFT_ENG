# AI LifeOS

AI-powered digital life assistant that manages tasks, calendar, finance, health, learning, email, and AI chat — all in one premium dashboard.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `GEMINI_API_KEY` — Google Gemini API key, `SESSION_SECRET`, `CLERK_SECRET_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Wouter, Tailwind CSS, Framer Motion, Recharts, Clerk Auth
- API: Express 5 + Clerk middleware
- DB: PostgreSQL + Drizzle ORM
- AI: Google Gemini via `@workspace/integrations-gemini-ai` (uses `GEMINI_API_KEY` directly)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (ESM bundle)

## Where things live

- `artifacts/ai-lifeos/` — React/Vite frontend (previewPath `/`)
- `artifacts/api-server/` — Express 5 API (port 8080, path `/api`)
- `lib/db/` — Drizzle ORM schema + DB client
- `lib/api-spec/` — OpenAPI spec source of truth (`openapi.yaml`)
- `lib/api-client-react/` — Orval-generated React Query hooks + Zod schemas
- `lib/api-zod/` — Zod schemas for server-side validation
- `lib/integrations-gemini-ai/` — Gemini AI client (supports direct `GEMINI_API_KEY`)

## Architecture decisions

- **Gemini AI uses direct API key**: The Replit-managed AI integration requires an upgrade; instead `GEMINI_API_KEY` env var is used directly. Both `src/client.ts` and `src/image/client.ts` in the gemini lib accept `GEMINI_API_KEY` as fallback.
- **`@google/genai` must be a direct api-server dep**: The esbuild config externalizes `@google/*`, so the package must be listed in `artifacts/api-server/package.json dependencies` — not just in the gemini lib.
- **Clerk auth is cookie-based**: No Bearer tokens in browser API calls. The Express middleware handles all auth via session cookies.
- **SSE streaming for AI chat**: Gemini chat responses are streamed via SSE. Frontend uses raw `fetch` + `ReadableStream` — not the generated hook.
- **DB table names**: The Drizzle schema exports are `conversations` and `messages` (not `conversationsTable`/`messagesTable`). Import as aliases if needed.

## Product

Landing page, about, contact, sign-in/sign-up (Clerk + Google), and 9 authenticated pages: Dashboard, AI Chat (Gemini streaming), Tasks, Calendar, Finance, Health, Learning, Email Assistant, Profile, Admin Panel.

## User preferences

- Founder: Alhaji Osman Bah
- Color scheme: Deep Navy (#0f172a, #1e293b) + Electric Blue (#3b82f6, #6366f1)
- No emojis in UI
- Dark mode first, glassmorphism cards

## Gotchas

- After installing new packages, restart both workflows (api-server and ai-lifeos).
- `@clerk/themes` must be installed in `@workspace/ai-lifeos` (not root).
- `@google/genai` must be in `@workspace/api-server` dependencies since esbuild externalizes `@google/*`.
- The gemini image client (`src/image/client.ts`) must not throw at load time when `AI_INTEGRATIONS_GEMINI_BASE_URL` is absent — use the `GEMINI_API_KEY` fallback pattern.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
