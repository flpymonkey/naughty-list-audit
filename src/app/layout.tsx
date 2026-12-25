import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import Link from "next/link";
import { MotionProvider } from "@/components/motion/motion-provider";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Warm Playful Craft — Next.js + Supabase + Vercel Starter",
  description:
    "Opinionated Next.js 16 + Supabase SSR + Vercel starter pre-wired with AGENTS.md, anti-slop DESIGN.md tokens, tactile Motion springs, and Rive.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-clip bg-paper text-ink">
        <MotionProvider>
          <header className="sticky top-0 z-40 border-b-2 border-stone-border bg-paper/90 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-8">
              <Link
                href="/"
                className="inline-flex shrink-0 items-center gap-2 font-display text-base font-extrabold tracking-tight text-ink sm:gap-2.5 sm:text-lg"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border-2 border-emerald-lip border-b-3 bg-emerald font-mono text-sm font-bold text-surface">
                  S
                </span>
                <span>sprout/starter</span>
              </Link>

              <nav className="flex shrink-0 items-center gap-1.5 text-xs font-semibold sm:gap-2 sm:text-sm">
                <Link
                  href="/"
                  className="rounded-xl px-2.5 py-1.5 text-ink-muted transition-colors hover:bg-sand hover:text-ink sm:px-3"
                >
                  Overview
                </Link>
                <Link
                  href="/styleguide"
                  className="rounded-xl border-2 border-stone-border bg-surface px-3 py-1.5 text-ink transition-colors hover:bg-sand sm:px-3.5"
                >
                  Styleguide
                </Link>
              </nav>
            </div>
          </header>

          <main className="flex-1">{children}</main>

          <footer className="border-t-2 border-stone-border bg-sand/40">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <p className="font-mono">
                Next.js 16.5 · Supabase SSR · Vercel Fluid · Motion + Rive
              </p>
              <p>Edit DESIGN.md + globals.css to stamp your own brand onto this template.</p>
            </div>
          </footer>
        </MotionProvider>
      </body>
    </html>
  );
}
