"use client";

import { AnimatePresence, motion } from "motion/react";
import { SPRINGS } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AUDITOR_ROUGH_PATHS } from "./rough-stamps";

export type SantaMood = "idle" | "thinking" | "celebrate" | "oops";

interface SantaSproutProps {
  mood: SantaMood;
  className?: string;
}

/**
 * Screen-printed After-Hours Customs Inspector stamp mascot.
 * Outer block frame, cap, brim, pom-pom, and body paths were perturbed via
 * real Anti-Algorithm rough.py (--amount 1.15 --seed 1226); reactive eyes/brows
 * stay crisp and animate with calibrated spring physics.
 */
export function SantaSprout({ mood, className }: SantaSproutProps) {
  const bodyVariants = {
    idle: { y: 0, rotate: 0, scale: 1 },
    thinking: { y: -1, rotate: -3, scale: 1.02 },
    celebrate: { y: -7, rotate: [0, -5, 5, 0], scale: 1.06 },
    oops: { x: [0, -6, 6, -3, 3, 0], rotate: 4, scale: 0.97 },
  };

  const stampPaperTone = {
    idle: "bg-sand",
    thinking: "bg-marigold-soft",
    celebrate: "bg-emerald-soft",
    oops: "bg-cranberry-soft",
  }[mood];

  return (
    <div
      className={cn(
        "relative flex h-24 w-24 shrink-0 items-center justify-center border-2 border-ink transition-colors docket-shadow-sm sm:h-28 sm:w-28",
        stampPaperTone,
        className
      )}
      aria-label={`Terminal 12 Inspector mood: ${mood}`}
    >
      <AnimatePresence>
        {mood === "celebrate" && (
          <motion.span
            key="cleared-tag"
            initial={{ opacity: 0, scale: 0.7, rotate: -14 }}
            animate={{ opacity: 1, scale: 1, rotate: -8 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={SPRINGS.bouncy}
            className="pointer-events-none absolute -right-3 -top-3 border-2 border-ink bg-emerald px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-on-accent"
          >
            OK
          </motion.span>
        )}
        {mood === "oops" && (
          <motion.span
            key="flagged-tag"
            initial={{ opacity: 0, y: -6, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 6 }}
            exit={{ opacity: 0, y: 4 }}
            transition={SPRINGS.snappy}
            className="pointer-events-none absolute -right-3 -top-3 border-2 border-ink bg-cranberry px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-on-accent"
          >
            FLAG
          </motion.span>
        )}
      </AnimatePresence>

      <motion.svg
        viewBox="0 0 116 116"
        className="h-22 w-22 overflow-visible sm:h-25 sm:w-25"
        animate={bodyVariants[mood]}
        transition={
          mood === "celebrate" || mood === "oops"
            ? { duration: 0.42, ease: "easeOut" }
            : SPRINGS.bouncy
        }
      >
        {/* Hand-jittered outer woodblock frame (rough.py) */}
        <path
          d={AUDITOR_ROUGH_PATHS.frame}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="2.4"
        />

        {/* Tilted chili-red screen-print Santa cap (rough.py) */}
        <motion.g
          animate={{
            rotate: mood === "celebrate" ? -9 : mood === "oops" ? 10 : -3,
            y: mood === "celebrate" ? -2 : 0,
          }}
          style={{ originX: "54px", originY: "38px" }}
          transition={SPRINGS.bouncy}
        >
          <path
            d={AUDITOR_ROUGH_PATHS.hatCrown}
            fill="var(--cranberry)"
            stroke="var(--ink)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d={AUDITOR_ROUGH_PATHS.hatBrim}
            fill="var(--surface)"
            stroke="var(--ink)"
            strokeWidth="2.8"
          />
          <path
            d={AUDITOR_ROUGH_PATHS.pomPom}
            fill="var(--surface)"
            stroke="var(--ink)"
            strokeWidth="2.8"
          />
        </motion.g>

        {/* Screen-printed inspector head & coat collar (rough.py) */}
        <path
          d={AUDITOR_ROUGH_PATHS.body}
          fill="var(--surface)"
          stroke="var(--ink)"
          strokeWidth="3.2"
        />
        <path
          d={AUDITOR_ROUGH_PATHS.collarRule}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="2.2"
        />

        {/* Ink-stamped cheek dots */}
        <circle cx="36" cy="70" r="3.6" fill="var(--coral)" opacity="0.55" />
        <circle cx="72" cy="70" r="3.6" fill="var(--coral)" opacity="0.55" />

        {/* Reactive eyes & deadpan brows (kept crisp, data-rough="off") */}
        <g data-rough="off">
          {mood === "celebrate" ? (
            <>
              <path
                d="M38 62 Q43 56 48 62"
                fill="none"
                stroke="var(--ink)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M60 62 Q65 56 70 62"
                fill="none"
                stroke="var(--ink)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <motion.circle
                cx={mood === "thinking" ? 45 : 43}
                cy={mood === "thinking" ? 61 : 63}
                r={mood === "oops" ? 4.5 : 3.8}
                fill="var(--ink)"
                animate={{ scaleY: [1, 1, 0.15, 1] }}
                transition={{
                  duration: 3.6,
                  repeat: Infinity,
                  times: [0, 0.92, 0.96, 1],
                }}
              />
              <motion.circle
                cx={mood === "thinking" ? 67 : 65}
                cy={mood === "thinking" ? 61 : 63}
                r={mood === "oops" ? 4.5 : 3.8}
                fill="var(--ink)"
                animate={{ scaleY: [1, 1, 0.15, 1] }}
                transition={{
                  duration: 3.6,
                  repeat: Infinity,
                  times: [0, 0.92, 0.96, 1],
                }}
              />
              {/* Deadpan customs-inspector flat brow */}
              <path
                d={
                  mood === "thinking"
                    ? "M37 54 L49 55 M59 53 L71 50"
                    : mood === "oops"
                      ? "M37 53 L48 56 M60 56 L71 53"
                      : "M37 55 L48 55 M60 55 L71 55"
                }
                stroke="var(--ink)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Mouth */}
          {mood === "celebrate" && (
            <path
              d="M46 73 Q54 81 62 73"
              fill="var(--emerald-soft)"
              stroke="var(--ink)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}
          {mood === "idle" && (
            <path
              d="M48 75 L60 75"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}
          {mood === "thinking" && (
            <path
              d="M47 76 L61 73"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}
          {mood === "oops" && (
            <rect
              x="48"
              y="70"
              width="12"
              height="9"
              rx="4"
              fill="var(--cranberry-soft)"
              stroke="var(--ink)"
              strokeWidth="2.8"
            />
          )}
        </g>
      </motion.svg>
    </div>
  );
}
