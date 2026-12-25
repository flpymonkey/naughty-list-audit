"use client";

import { AnimatePresence, motion } from "motion/react";
import { SPRINGS } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type SantaMood = "idle" | "thinking" | "celebrate" | "oops";

interface SantaSproutProps {
  mood: SantaMood;
  className?: string;
}

/**
 * Festive holiday Sprout mascot wearing a tilted cranberry Santa hat.
 * Reacts with spring physics to innocent vs. chaotic confessions.
 */
export function SantaSprout({ mood, className }: SantaSproutProps) {
  const bodyVariants = {
    idle: { y: 0, rotate: 0, scale: 1 },
    thinking: { y: -2, rotate: -5, scale: 1.02 },
    celebrate: { y: -10, rotate: [0, -7, 7, 0], scale: 1.08 },
    oops: { x: [0, -7, 7, -4, 4, 0], rotate: 5, scale: 0.96 },
  };

  const badgeTone = {
    idle: "bg-sand/80 border-stone-border",
    thinking: "bg-marigold-soft border-marigold",
    celebrate: "bg-emerald-soft border-emerald",
    oops: "bg-cranberry-soft border-cranberry",
  }[mood];

  return (
    <div
      className={cn(
        "relative flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border-2 border-b-4 transition-colors sm:h-28 sm:w-28",
        badgeTone,
        className
      )}
      aria-label={`Santa Sprout mood: ${mood}`}
    >
      <AnimatePresence>
        {mood === "celebrate" && (
          <>
            <motion.span
              key="spark-1"
              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
              animate={{ opacity: 1, scale: 1, x: -34, y: -28 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={SPRINGS.bouncy}
              className="pointer-events-none absolute h-3 w-3 rounded-full bg-marigold"
            />
            <motion.span
              key="spark-2"
              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
              animate={{ opacity: 1, scale: 1, x: 36, y: -24 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ ...SPRINGS.bouncy, delay: 0.04 }}
              className="pointer-events-none absolute h-2.5 w-2.5 rotate-45 rounded-xs bg-cranberry"
            />
            <motion.span
              key="spark-3"
              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
              animate={{ opacity: 1, scale: 1, x: 32, y: 24 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ ...SPRINGS.bouncy, delay: 0.08 }}
              className="pointer-events-none absolute h-2.5 w-2.5 rounded-full bg-emerald"
            />
          </>
        )}
        {mood === "oops" && (
          <motion.span
            key="sweat"
            initial={{ opacity: 0, y: -6, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4 }}
            transition={SPRINGS.snappy}
            className="pointer-events-none absolute -right-2 -top-2 inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-cranberry-lip bg-cranberry text-xs font-bold text-surface"
          >
            !
          </motion.span>
        )}
      </AnimatePresence>

      <motion.svg
        viewBox="0 0 104 104"
        className="h-20 w-20 overflow-visible sm:h-24 sm:w-24"
        animate={bodyVariants[mood]}
        transition={
          mood === "celebrate" || mood === "oops"
            ? { duration: 0.45, ease: "easeOut" }
            : SPRINGS.bouncy
        }
      >
        {/* Tilted cranberry Santa hat */}
        <motion.g
          animate={{
            rotate: mood === "celebrate" ? -10 : mood === "oops" ? 12 : -4,
            y: mood === "celebrate" ? -3 : 0,
          }}
          style={{ originX: "52px", originY: "32px" }}
          transition={SPRINGS.bouncy}
        >
          <path
            d="M28 32 C34 10, 62 6, 78 22 C70 24, 66 28, 68 32 Z"
            fill="var(--cranberry)"
            stroke="var(--ink)"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* White hat brim */}
          <rect
            x="24"
            y="28"
            width="50"
            height="10"
            rx="5"
            fill="var(--surface)"
            stroke="var(--ink)"
            strokeWidth="3"
          />
          {/* Bouncy white pom-pom */}
          <circle
            cx="81"
            cy="22"
            r="6.5"
            fill="var(--surface)"
            stroke="var(--ink)"
            strokeWidth="3"
          />
        </motion.g>

        {/* Warm pebble body */}
        <rect
          x="20"
          y="34"
          width="60"
          height="54"
          rx="24"
          fill="var(--surface)"
          stroke="var(--ink)"
          strokeWidth="3.5"
        />

        {/* Rosy cheeks */}
        <circle cx="33" cy="64" r="4.8" fill="var(--coral-soft)" />
        <circle cx="67" cy="64" r="4.8" fill="var(--coral-soft)" />

        {/* Eyes */}
        {mood === "celebrate" ? (
          <>
            <path
              d="M34 56 Q39 50 44 56"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M56 56 Q61 50 66 56"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <motion.circle
              cx={mood === "thinking" ? 41 : 39}
              cy={mood === "thinking" ? 54 : 56}
              r={mood === "oops" ? 4.8 : 4}
              fill="var(--ink)"
              animate={{ scaleY: [1, 1, 0.15, 1] }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                times: [0, 0.92, 0.96, 1],
              }}
            />
            <motion.circle
              cx={mood === "thinking" ? 63 : 61}
              cy={mood === "thinking" ? 54 : 56}
              r={mood === "oops" ? 4.8 : 4}
              fill="var(--ink)"
              animate={{ scaleY: [1, 1, 0.15, 1] }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                times: [0, 0.92, 0.96, 1],
              }}
            />
            {/* Raised judgmental brow when thinking */}
            {mood === "thinking" && (
              <path
                d="M56 47 L67 45"
                stroke="var(--ink)"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}
          </>
        )}

        {/* Mouth */}
        {mood === "celebrate" && (
          <path
            d="M42 66 Q50 76 58 66"
            fill="var(--emerald-soft)"
            stroke="var(--ink)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}
        {mood === "idle" && (
          <path
            d="M44 67 Q50 72 56 67"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}
        {mood === "thinking" && (
          <path
            d="M44 69 L56 67"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        )}
        {mood === "oops" && (
          <ellipse
            cx="50"
            cy="70"
            rx="5.5"
            ry="6.5"
            fill="var(--cranberry-soft)"
            stroke="var(--ink)"
            strokeWidth="3.2"
          />
        )}
      </motion.svg>
    </div>
  );
}
