"use client";

import { motion } from "motion/react";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { playTactileCue, SPRINGS, type SpringName } from "@/lib/motion";
import { Pressable } from "./motion/pressable";
import { TactileProgressBar } from "./motion/progress-bar";
import { RiveMascotSlot, type MascotMood } from "./motion/rive-mascot-slot";
import { SpringTabs } from "./motion/spring-tabs";

const SWATCHES = [
  { name: "Paper", token: "--paper", bg: "bg-paper", note: "Canvas" },
  { name: "Surface", token: "--surface", bg: "bg-surface", note: "Card sheet" },
  { name: "Sand", token: "--sand", bg: "bg-sand", note: "Muted well" },
  { name: "Ink", token: "--ink", bg: "bg-ink", note: "Primary type", dark: true },
  { name: "Emerald", token: "--emerald", bg: "bg-emerald", note: "Action / Win", dark: true },
  { name: "Marigold", token: "--marigold", bg: "bg-marigold", note: "Streak / XP" },
  { name: "Coral", token: "--coral", bg: "bg-coral", note: "Playful accent", dark: true },
];

const MOOD_TABS: { id: MascotMood; label: string }[] = [
  { id: "idle", label: "Idle" },
  { id: "thinking", label: "Thinking" },
  { id: "celebrate", label: "Celebrate" },
  { id: "oops", label: "Oops" },
];

const SPRING_TABS: { id: SpringName; label: string }[] = [
  { id: "snappy", label: "Snappy" },
  { id: "bouncy", label: "Bouncy" },
  { id: "gentle", label: "Gentle" },
];

export function StyleguidePlayground() {
  const [mood, setMood] = useState<MascotMood>("idle");
  const [springName, setSpringName] = useState<SpringName>("bouncy");
  const [toggled, setToggled] = useState(false);
  const [progress, setProgress] = useState(0.45);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [pressCount, setPressCount] = useState(0);
  const [lastControl, setLastControl] = useState("Click any button below");

  function handleControlPress(label: string, message?: string) {
    setPressCount((c) => c + 1);
    setLastControl(label);
    if (message) toast.success(message);
    else toast(`Pressed "${label}"`);
  }

  async function copyToken(token: string) {
    playTactileCue("tap");
    try {
      await navigator.clipboard.writeText(`var(${token})`);
    } catch {
      // Clipboard may be unavailable in headless environments
    }
    setCopiedToken(token);
    toast.success(`Copied var(${token})`);
    setTimeout(() => setCopiedToken(null), 1400);
  }

  return (
    <div className="space-y-14">
      {/* 1. OKLCH Color System */}
      <section>
        <div className="flex flex-col gap-1 border-b-2 border-stone-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
              01 / Tokens
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">
              OKLCH Color Palette
            </h2>
          </div>
          <p className="text-sm text-ink-muted">
            Click any swatch to copy its CSS variable.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {SWATCHES.map((swatch) => (
            <motion.button
              key={swatch.token}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ y: 1, scale: 0.98 }}
              transition={SPRINGS.snappy}
              onClick={() => copyToken(swatch.token)}
              className="group overflow-hidden rounded-2xl border-2 border-stone-border border-b-4 bg-surface text-left cursor-pointer"
            >
              <div
                className={`flex h-20 items-end justify-end p-2.5 ${swatch.bg}`}
              >
                {copiedToken === swatch.token && (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-surface text-ink shadow-xs">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
              <div className="p-3">
                <div className="text-sm font-bold text-ink">{swatch.name}</div>
                <div className="font-mono text-[11px] text-ink-muted">
                  {swatch.token}
                </div>
                <div className="mt-0.5 text-[11px] text-ink-muted">
                  {swatch.note}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* 2. Typography Pairing */}
      <section>
        <div className="border-b-2 border-stone-border pb-4">
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            02 / Typography
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Editorial & Playful Type Scale
          </h2>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border-2 border-stone-border bg-surface p-6 md:col-span-2">
            <span className="font-mono text-xs text-ink-muted">
              font-display · Bricolage Grotesque
            </span>
            <p className="mt-3 font-display text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-ink sm:text-5xl">
              Craft tactile interfaces people love to press.
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted">
              Body copy uses <strong className="text-ink">Plus Jakarta Sans</strong>{" "}
              for warm geometric legibility, paired with crisp hairline borders and
              generous margins instead of decorative chrome.
            </p>
          </div>
          <div className="flex flex-col justify-between rounded-3xl border-2 border-stone-border bg-sand/60 p-6">
            <div>
              <span className="font-mono text-xs text-ink-muted">
                font-mono · JetBrains Mono
              </span>
              <div className="mt-4 space-y-2 font-mono text-sm tabular-nums">
                <div className="flex justify-between border-b border-stone-border pb-1.5">
                  <span className="text-ink-muted">STREAK</span>
                  <span className="font-bold">14 DAYS</span>
                </div>
                <div className="flex justify-between border-b border-stone-border pb-1.5">
                  <span className="text-ink-muted">STIFFNESS</span>
                  <span className="font-bold">520</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">RUNTIME</span>
                  <span className="font-bold">NODE 26</span>
                </div>
              </div>
            </div>
            <p className="mt-6 text-xs text-ink-muted">
              Tabular numerals keep live counters rock-steady during animations.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Tactile Pressable Buttons */}
      <section>
        <div className="flex flex-col gap-2 border-b-2 border-stone-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
              03 / Controls
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">
              Tactile 3D-Lip Buttons
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-xl border-2 border-stone-border bg-sand/70 px-3 py-1.5 font-mono text-xs text-ink sm:self-auto">
            <span className="text-ink-muted">Presses:</span>
            <motion.span
              key={pressCount}
              initial={{ scale: 1.35, color: "var(--emerald-lip)" }}
              animate={{ scale: 1, color: "var(--ink)" }}
              transition={SPRINGS.bouncy}
              className="font-bold tabular-nums"
            >
              {pressCount}
            </motion.span>
            <span className="text-stone-border">·</span>
            <span className="truncate max-w-[180px] text-ink-muted">
              {lastControl}
            </span>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border-2 border-stone-border bg-surface p-6">
          <div className="flex flex-wrap items-center gap-3">
            <Pressable
              variant="emerald"
              sound
              onClick={() =>
                handleControlPress("Start Lesson", "Emerald tactile press!")
              }
            >
              Start Lesson
              <ArrowRight className="h-4 w-4" />
            </Pressable>
            <Pressable
              variant="marigold"
              sound
              onClick={() =>
                handleControlPress("Claim Streak", "Streak bonus unlocked (+15 XP)")
              }
            >
              Claim Streak
            </Pressable>
            <Pressable
              variant="coral"
              sound
              onClick={() =>
                handleControlPress("Highlight Action", "Coral accent triggered")
              }
            >
              Highlight Action
            </Pressable>
            <Pressable
              variant="paper"
              sound
              onClick={() => handleControlPress("Secondary Paper")}
            >
              Secondary Paper
            </Pressable>
            <Pressable
              variant="ink"
              sound
              onClick={() => handleControlPress("High-Contrast Ink")}
            >
              High-Contrast Ink
            </Pressable>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-stone-border pt-5">
            <Pressable
              variant="paper"
              size="sm"
              sound
              onClick={() => handleControlPress("Small (sm)")}
            >
              Small (sm)
            </Pressable>
            <Pressable
              variant="paper"
              size="md"
              sound
              onClick={() => handleControlPress("Medium (md)")}
            >
              Medium (md)
            </Pressable>
            <Pressable
              variant="paper"
              size="lg"
              sound
              onClick={() => handleControlPress("Large (lg)")}
            >
              Large (lg)
            </Pressable>
          </div>
        </div>
      </section>

      {/* 4. Motion Springs & Rive Mascot Lab */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Spring physics sandbox */}
        <div className="rounded-3xl border-2 border-stone-border bg-surface p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            04 / Spring Physics
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold tracking-tight">
            Compare Named Presets
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            Switch presets and press the pill to compare stiffness & damping live.
          </p>

          <div className="mt-4">
            <SpringTabs
              items={SPRING_TABS}
              value={springName}
              onChange={setSpringName}
              layoutId="spring-preset-tab"
              sound
            />
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-2xl border-2 border-stone-border bg-paper p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative h-14 w-48 shrink-0 rounded-2xl border-2 border-stone-border bg-sand p-1.5">
              <motion.button
                type="button"
                aria-label="Toggle spring demo block"
                onClick={() => {
                  playTactileCue("tap");
                  setToggled((v) => !v);
                }}
                animate={{ x: toggled ? 124 : 0 }}
                transition={SPRINGS[springName]}
                className="flex h-full w-14 items-center justify-center rounded-xl border-2 border-emerald-lip border-b-3 bg-emerald text-surface cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
              </motion.button>
            </div>
            <Pressable
              variant="paper"
              size="sm"
              sound
              onClick={() => setToggled((v) => !v)}
              className="self-start sm:self-auto"
            >
              Trigger ({springName})
            </Pressable>
          </div>

          <div className="mt-6 space-y-3">
            <TactileProgressBar
              progress={progress}
              label="Spring Progress Meter"
              tone="marigold"
            />
            <div className="flex gap-2">
              <Pressable
                variant="paper"
                size="sm"
                sound
                onClick={() => setProgress((p) => Math.max(0.1, +(p - 0.2).toFixed(2)))}
              >
                -20%
              </Pressable>
              <Pressable
                variant="emerald"
                size="sm"
                sound
                onClick={() => setProgress((p) => Math.min(1, +(p + 0.2).toFixed(2)))}
              >
                +20%
              </Pressable>
            </div>
          </div>
        </div>

        {/* Rive / Mascot state machine controller */}
        <div className="rounded-3xl border-2 border-stone-border bg-surface p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            05 / Rive State Machine Slot
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold tracking-tight">
            React-Driven Character Moods
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            Pass a <code className="font-mono text-xs">.riv</code> file to{" "}
            <code className="font-mono text-xs">RiveMascotSlot</code> to swap Sprout
            for your own Rive state machine.
          </p>

          <div className="mt-5 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <RiveMascotSlot mood={mood} className="h-32 w-32" />
            <div className="space-y-3">
              <SpringTabs
                items={MOOD_TABS}
                value={mood}
                onChange={(next) => {
                  setMood(next);
                  if (next === "celebrate") playTactileCue("success");
                  else if (next === "oops") playTactileCue("oops");
                }}
                layoutId="mascot-mood-tab"
                sound
                className="flex-wrap"
              />
              <p className="font-mono text-xs text-ink-muted">
                state = &quot;{mood}&quot;
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
