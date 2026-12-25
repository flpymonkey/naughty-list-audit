import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StyleguidePlayground } from "@/components/styleguide-playground";

export const metadata: Metadata = {
  title: "Styleguide & Motion Lab — Warm Playful Craft",
  description:
    "Interactive design tokens, typography scale, tactile pressables, spring presets, and Rive state-machine slot.",
};

export default function StyleguidePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to overview
          </Link>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-[-0.03em] text-ink sm:text-5xl">
            Styleguide & Motion Lab
          </h1>
          <p className="mt-2 max-w-2xl text-base text-ink-muted">
            Dial in your brand tokens and spring feel here first—then run{" "}
            <code className="rounded-md bg-sand px-1.5 py-0.5 font-mono text-xs text-ink">
              pnpm visual-check
            </code>{" "}
            before building product screens.
          </p>
        </div>
      </div>

      <StyleguidePlayground />
    </div>
  );
}
