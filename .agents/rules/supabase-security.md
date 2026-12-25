# Supabase Security & Schema Rule

When modifying database schemas, auth flows, or Supabase queries:
1. Use `@supabase/ssr` helpers in `src/lib/supabase/` (`server.ts` on server, `client.ts` on client, `proxy.ts` via `src/proxy.ts`).
2. Prefer `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` on the client; never expose `service_role` or secret keys in client bundles.
3. Enable Row Level Security (RLS) on every exposed table in `supabase/schemas/`.
4. Write policies with explicit target roles (`TO authenticated`) and ownership checks (`(select auth.uid()) = user_id`), never deprecated `auth.role()` and never `user_metadata`.
5. `UPDATE` policies require both `USING` and `WITH CHECK` plus a corresponding `SELECT` policy.
6. After schema changes, regenerate `src/types/database.types.ts` via `pnpm db:types` and check Supabase Advisors.
