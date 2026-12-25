"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Flame, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { playTactileCue, SPRINGS } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Pressable } from "./motion/pressable";
import { TactileProgressBar } from "./motion/progress-bar";
import { RiveMascotSlot, type MascotMood } from "./motion/rive-mascot-slot";

interface Challenge {
  prompt: string;
  options: { id: string; label: string; hint: string }[];
  correctId: string;
  explanation: string;
}

const CHALLENGES: Challenge[] = [
  {
    prompt: "Where do Next.js 16 apps refresh Supabase SSR auth cookies?",
    options: [
      { id: "proxy", label: "src/proxy.ts", hint: "Request proxy before render" },
      { id: "edge", label: "Edge runtime API route", hint: "Legacy workaround" },
      { id: "local", label: "localStorage in useEffect", hint: "Client-only storage" },
    ],
    correctId: "proxy",
    explanation: "Next.js 16 uses proxy.ts to refresh @supabase/ssr cookies cleanly before Server Components run.",
  },
  {
    prompt: "What gives Duolingo-style web buttons their unmistakable physical feel?",
    options: [
      { id: "springs", label: "Spring physics + tactile 3D lip", hint: "Snappy overshoot & press depth" },
      { id: "blur", label: "Neon glow + backdrop blur", hint: "Generic AI template default" },
      { id: "linear", label: "Linear 600ms CSS ease", hint: "Sluggish & disconnected" },
    ],
    correctId: "springs",
    explanation: "Calibrated springs (stiffness + damping) paired with a physical border-b-4 press state feel immediate and alive.",
  },
  {
    prompt: "Which Supabase pattern prevents unauthorized row updates?",
    options: [
      { id: "rls", label: "RLS USING + WITH CHECK + SELECT", hint: "Enforced inside Postgres" },
      { id: "meta", label: "Check user_metadata in JWT", hint: "User-editable — unsafe!" },
      { id: "client", label: "Hide the Edit button in React", hint: "UI-only, easily bypassed" },
    ],
    correctId: "rls",
    explanation: "Postgres RLS with TO authenticated, USING, and WITH CHECK guarantees row ownership at the database layer.",
  },
];

export function InteractivePracticeCard() {
  const [step, setStep] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mood, setMood] = useState<MascotMood>("idle");
  const [streak, setStreak] = useState(1);
  const [completed, setCompleted] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  const current = CHALLENGES[step];
  const isCorrect = selectedId === current.correctId;

  function handleSelect(id: string) {
    setSelectedId(id);
    if (id === current.correctId) {
      setMood("celebrate");
      setStreak((s) => s + 1);
      if (soundOn) playTactileCue("success");
    } else {
      setMood("oops");
      if (soundOn) playTactileCue("oops");
    }
  }

  function handleNext() {
    if (soundOn) playTactileCue("tap");
    if (step + 1 >= CHALLENGES.length) {
      setCompleted(true);
      setMood("celebrate");
      toast.success("Starter drill complete — +30 XP!", {
        description: "Now inspect the full token & motion sandbox on /styleguide.",
      });
      return;
    }
    setStep((s) => s + 1);
    setSelectedId(null);
    setMood("thinking");
  }

  function handleReset() {
    if (soundOn) playTactileCue("tap");
    setStep(0);
    setSelectedId(null);
    setMood("idle");
    setCompleted(false);
  }

  const progress = completed
    ? 1
    : (step + (isCorrect ? 1 : 0)) / CHALLENGES.length;

  return (
    <div className="rounded-3xl border-2 border-stone-border border-b-4 bg-surface p-6 shadow-sm">
      {/* Header bar: progress + streak + sound toggle */}
      <div className="flex items-center gap-3">
        <TactileProgressBar progress={progress} tone="emerald" />
        <motion.div
          key={streak}
          initial={{ scale: 0.85 }}
          animate={{ scale: 1 }}
          transition={SPRINGS.bouncy}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border-2 border-marigold bg-marigold-soft px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-ink"
        >
          <Flame className="h-3.5 w-3.5 text-coral" />
          {streak}
        </motion.div>
        <button
          type="button"
          onClick={() => setSoundOn((v) => !v)}
          aria-label={soundOn ? "Mute tactile sound cues" : "Enable tactile sound cues"}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-stone-border bg-paper text-ink-muted transition-colors hover:text-ink cursor-pointer"
        >
          {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      {/* Mascot + Prompt */}
      <div className="mt-5 flex items-start gap-4">
        <RiveMascotSlot mood={mood} />
        <div className="min-w-0 flex-1 pt-1">
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            {completed
              ? "All checks green"
              : `Quick check ${step + 1} of ${CHALLENGES.length}`}
          </p>
          <AnimatePresence mode="wait">
            <motion.h2
              key={completed ? "done" : step}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={SPRINGS.gentle}
              className="mt-1 font-display text-xl font-bold leading-snug tracking-tight text-ink"
            >
              {completed
                ? "Your stack & motion primitives are wired up."
                : current.prompt}
            </motion.h2>
          </AnimatePresence>
        </div>
      </div>

      {/* Options or completion state */}
      <AnimatePresence mode="wait">
        {completed ? (
          <motion.div
            key="completed-panel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={SPRINGS.gentle}
            className="mt-6 rounded-2xl border-2 border-emerald bg-emerald-soft/70 p-4"
          >
            <p className="text-sm font-medium text-ink">
              Swap in your own <code className="font-mono text-xs">.riv</code> file inside{" "}
              <code className="font-mono text-xs">RiveMascotSlot</code> whenever you’re ready for custom character animation.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Pressable variant="paper" size="sm" sound={soundOn} onClick={handleReset}>
                <RotateCcw className="h-3.5 w-3.5" />
                Replay drill
              </Pressable>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`step-${step}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={SPRINGS.gentle}
            className="mt-5 space-y-2.5"
          >
            {current.options.map((option, idx) => {
              const chosen = selectedId === option.id;
              const right = chosen && option.id === current.correctId;
              const wrong = chosen && option.id !== current.correctId;

              return (
                <motion.button
                  key={option.id}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ y: 2, scale: 0.99 }}
                  transition={SPRINGS.snappy}
                  onClick={() => handleSelect(option.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-b-4 px-4 py-3 text-left transition-colors cursor-pointer",
                    right && "border-emerald-lip bg-emerald-soft text-ink",
                    wrong && "border-coral-lip bg-coral-soft text-ink",
                    !chosen &&
                      "border-stone-border bg-paper/70 text-ink hover:bg-sand/70"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-stone-border bg-surface font-mono text-xs font-semibold text-ink-muted">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-sm font-semibold">{option.label}</div>
                      <div className="text-xs text-ink-muted">{option.hint}</div>
                    </div>
                  </div>
                  {right && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={SPRINGS.bouncy}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald text-surface"
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </motion.span>
                  )}
                </motion.button>
              );
            })}

            {/* Feedback footer */}
            <AnimatePresence>
              {selectedId && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={SPRINGS.snappy}
                  className={cn(
                    "mt-3 flex flex-col gap-3 rounded-2xl border-2 p-3.5 sm:flex-row sm:items-center sm:justify-between",
                    isCorrect
                      ? "border-emerald bg-emerald-soft/60"
                      : "border-coral bg-coral-soft/60"
                  )}
                >
                  <p className="text-xs leading-relaxed text-ink">
                    {isCorrect
                      ? current.explanation
                      : "Close — try another option to feel the celebration spring."}
                  </p>
                  {isCorrect && (
                    <Pressable
                      variant="emerald"
                      size="sm"
                      sound={soundOn}
                      onClick={handleNext}
                      className="shrink-0"
                    >
                      {step + 1 === CHALLENGES.length ? "Finish" : "Continue"}
                    </Pressable>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
