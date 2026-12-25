# AGENTS.md — Next.js + Supabase + Vercel Starter

## Commands
- Dev server: `pnpm dev`
- Typecheck: `pnpm typecheck`
- Lint: `pnpm lint`
- Production build: `pnpm build`
- Visual QA screenshots (desktop + mobile): `pnpm visual-check` (requires dev/start server running on `http://localhost:3000`)
- Regenerate Supabase DB types: `pnpm db:types`

## Stack
- **Next.js 16** (App Router, React Server Components, `cacheComponents: true`, `src/proxy.ts`)
- **Supabase** (`@supabase/ssr`, Postgres declarative schemas in `supabase/schemas/`, Row Level Security)
- **Vercel** (Fluid Compute default Node.js runtime — never add `export const runtime = 'edge'`; typed config in `vercel.ts`)
- **Styling & Motion** (Tailwind CSS v4 `@theme` OKLCH tokens in `src/app/globals.css`, `motion/react` spring presets in `src/lib/motion.ts`, `@rive-app/react-canvas`)

## Rules & Workflows
1. **Design Contract First:** Before creating or modifying UI, read `DESIGN.md` and follow its palette, typography, spacing, tactile spring presets, and banned AI-slop rules.
2. **Server vs. Client Boundaries:** Default to React Server Components. Push `"use client"` to the smallest interactive leaf.
3. **Supabase Auth & Security:**
   - Use `src/lib/supabase/server.ts` in Server Components / Server Actions / Route Handlers and `src/lib/supabase/client.ts` in Client Components.
   - Use `src/proxy.ts` (never legacy `middleware.ts`) to refresh auth cookies.
   - Authenticate inside every Server Action and validate inputs with `zod`.
   - Enable RLS on every exposed table; never use `user_metadata` for authorization; `UPDATE` policies require both `USING` and `WITH CHECK` plus a `SELECT` policy.
4. **Motion Craft:** Use the shared spring presets in `src/lib/motion.ts` (`snappy`, `bouncy`, `gentle`). Animate only GPU-composited properties (`transform`, `opacity`) and respect `<MotionConfig reducedMotion="user">`.
5. **Boundaries:**
   - **Always:** Run `pnpm typecheck && pnpm lint && pnpm build` before marking work done; for UI changes, run `pnpm visual-check` and inspect the screenshots in `.visual-qa/`.
   - **Ask First:** Before modifying database schemas, installing new npm packages, or changing auth/RLS policies.
   - **Never:** Commit `.env*` files, expose `service_role` keys, bypass RLS, or add `runtime = 'edge'`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
