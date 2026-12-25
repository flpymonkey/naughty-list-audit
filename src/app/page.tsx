import { ArrowUpRight, Palette, Terminal } from "lucide-react";
import Link from "next/link";
import { InteractivePracticeCard } from "@/components/interactive-practice-card";
import { Pressable } from "@/components/motion/pressable";

const ARCHITECTURE_LEDGER = [
  {
    index: "01",
    file: "AGENTS.md + .agents/",
    title: "Agent Guardrails & Curated Skills",
    detail:
      "Pre-loaded with frontend-design, Emil Kowalski motion skills, next-dev-loop, and shadcn awareness—plus strict RLS and Next.js 16 doc lookup rules.",
  },
  {
    index: "02",
    file: "DESIGN.md + globals.css",
    title: "Anti-Slop Token Contract",
    detail:
      "Warm paper OKLCH palette, Bricolage Grotesque + Plus Jakarta Sans + JetBrains Mono pairing, and an explicit ban on generic AI gradients and filler grids.",
  },
  {
    index: "03",
    file: "src/proxy.ts + supabase/",
    title: "Supabase SSR + RLS Schema",
    detail:
      "Next.js 16 proxy.ts refreshes auth cookies before Server Components render, backed by a declarative Postgres profiles schema with full USING + WITH CHECK RLS.",
  },
  {
    index: "04",
    file: "src/components/motion/",
    title: "Tactile Springs & Rive Slot",
    detail:
      "Three calibrated spring presets (snappy, bouncy, gentle), physical 3D-lip pressables, layoutId tabs, and a drop-in Rive state-machine wrapper.",
  },
  {
    index: "05",
    file: "scripts/visual-check.mjs",
    title: "Evidence-Gated Visual QA",
    detail:
      "Run `pnpm visual-check` to capture 1440×900 desktop and 390×844 mobile screenshots with zero-console-error and horizontal-overflow checks.",
  },
];

export default function HomePage() {
  return (
    <div className="bg-drafting-paper">
      {/* Asymmetric Editorial Hero */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-8 lg:pt-16">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial column */}
          <div className="lg:col-span-6 lg:pt-3">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
              <span className="h-2 w-2 rounded-full bg-emerald" />
              Warm Playful Craft · Starter Template
            </p>

            <h1 className="mt-4 font-display text-5xl font-extrabold leading-[1.03] tracking-[-0.035em] text-ink sm:text-6xl">
              Ship apps that feel alive, not generated.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-muted sm:text-lg">
              A lean Next.js 16, Supabase SSR, and Vercel Fluid Compute template
              pre-wired with an anti-slop{" "}
              <code className="rounded-md bg-sand px-1.5 py-0.5 font-mono text-sm text-ink">
                DESIGN.md
              </code>
              , tactile spring physics, and Playwright visual QA so your AI
              agents build distinctive software from commit one.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/styleguide">
                <Pressable variant="emerald" size="lg">
                  <Palette className="h-4 w-4" />
                  Open Styleguide
                </Pressable>
              </Link>
              <a href="#architecture">
                <Pressable variant="paper" size="lg">
                  <Terminal className="h-4 w-4" />
                  Inspect Architecture
                </Pressable>
              </a>
            </div>

            {/* Compact mono stack ledger */}
            <dl className="mt-10 grid grid-cols-2 gap-4 border-t-2 border-stone-border pt-6 sm:grid-cols-4">
              <div>
                <dt className="font-mono text-[11px] uppercase text-ink-muted">
                  Framework
                </dt>
                <dd className="mt-1 font-mono text-sm font-bold text-ink">
                  Next 16.5
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase text-ink-muted">
                  Database
                </dt>
                <dd className="mt-1 font-mono text-sm font-bold text-ink">
                  Supabase SSR
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase text-ink-muted">
                  Motion
                </dt>
                <dd className="mt-1 font-mono text-sm font-bold text-ink">
                  Motion + Rive
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase text-ink-muted">
                  Deploy
                </dt>
                <dd className="mt-1 font-mono text-sm font-bold text-ink">
                  Vercel Fluid
                </dd>
              </div>
            </dl>
          </div>

          {/* Right interactive tactile demo card */}
          <div className="lg:col-span-6">
            <InteractivePracticeCard />
          </div>
        </div>
      </section>

      {/* Editorial 2-column Architecture Ledger (no generic 3-col icon cards) */}
      <section
        id="architecture"
        className="border-t-2 border-stone-border bg-surface"
      >
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-24">
                <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                  Inside the repo
                </p>
                <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
                  Built for human taste and agent velocity.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  Every file exists to prevent drift: strong defaults for
                  typography, springs, database security, and automated visual
                  verification.
                </p>
                <Link
                  href="/styleguide"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink underline decoration-2 underline-offset-4 hover:text-emerald-lip"
                >
                  Test every primitive in /styleguide
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="divide-y-2 divide-stone-border border-y-2 border-stone-border lg:col-span-8">
              {ARCHITECTURE_LEDGER.map((item) => (
                <div
                  key={item.index}
                  className="grid gap-3 py-6 sm:grid-cols-12 sm:items-baseline"
                >
                  <div className="font-mono text-xs font-bold text-ink-muted sm:col-span-2">
                    {item.index}
                  </div>
                  <div className="sm:col-span-10">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-xl font-bold tracking-tight text-ink">
                        {item.title}
                      </h3>
                      <code className="rounded-lg border border-stone-border bg-paper px-2 py-0.5 font-mono text-xs text-ink-muted">
                        {item.file}
                      </code>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
