"use client";

import { useRive } from "@rive-app/react-canvas";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { SPRINGS } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type MascotMood = "idle" | "thinking" | "celebrate" | "oops";

interface RiveMascotSlotProps {
  /** Current semantic state driven from React app state. */
  mood: MascotMood;
  /** Optional `.riv` file path (e.g. `/animations/mascot.riv`) for live Rive playback. */
  rivSrc?: string;
  /** Rive State Machine name matching your `.riv` export. */
  stateMachine?: string;
  /** Numeric input name inside the Rive State Machine (0=idle, 1=thinking, 2=celebrate, 3=oops). */
  moodInputName?: string;
  className?: string;
}

const MOOD_TO_INDEX: Record<MascotMood, number> = {
  idle: 0,
  thinking: 1,
  celebrate: 2,
  oops: 3,
};

function LiveRiveCanvas({
  rivSrc,
  stateMachine,
  moodInputName,
  mood,
}: {
  rivSrc: string;
  stateMachine: string;
  moodInputName: string;
  mood: MascotMood;
}) {
  const { rive, RiveComponent } = useRive({
    src: rivSrc,
    stateMachines: stateMachine,
    autoplay: true,
  });

  useEffect(() => {
    const inputs = rive?.stateMachineInputs(stateMachine);
    const input = inputs?.find((item) => item.name === moodInputName);
    if (input) {
      input.value = MOOD_TO_INDEX[mood];
    }
  }, [rive, stateMachine, moodInputName, mood]);

  return <RiveComponent className="h-full w-full" />;
}

/**
 * Interactive Rive-ready character slot.
 * Renders a real `@rive-app/react-canvas` state machine when `rivSrc` is provided,
 * and falls back to "Sprout" — a spring-animated geometric SVG mascot — out of the box.
 */
export function RiveMascotSlot({
  mood,
  rivSrc,
  stateMachine = "MoodMachine",
  moodInputName = "mood",
  className,
}: RiveMascotSlotProps) {
  if (rivSrc) {
    return (
      <div
        className={cn(
          "relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl border-2 border-stone-border bg-sand/60",
          className
        )}
      >
        <LiveRiveCanvas
          rivSrc={rivSrc}
          stateMachine={stateMachine}
          moodInputName={moodInputName}
          mood={mood}
        />
      </div>
    );
  }

  const bodyVariants = {
    idle: { y: 0, rotate: 0, scale: 1 },
    thinking: { y: -2, rotate: -6, scale: 1.02 },
    celebrate: { y: -10, rotate: [0, -6, 6, 0], scale: 1.08 },
    oops: { x: [0, -6, 6, -4, 4, 0], rotate: 4, scale: 0.96 },
  };

  const badgeTone = {
    idle: "bg-sand/70 border-stone-border",
    thinking: "bg-marigold-soft border-marigold",
    celebrate: "bg-emerald-soft border-emerald",
    oops: "bg-coral-soft border-coral",
  }[mood];

  return (
    <div
      className={cn(
        "relative flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl border-2 border-b-4 transition-colors",
        badgeTone,
        className
      )}
      aria-label={`Mascot state: ${mood}`}
    >
      {/* Celebration sparkles */}
      <AnimatePresence>
        {mood === "celebrate" && (
          <>
            <motion.span
              key="spark-1"
              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
              animate={{ opacity: 1, scale: 1, x: -34, y: -30 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={SPRINGS.bouncy}
              className="pointer-events-none absolute h-3 w-3 rounded-full bg-marigold"
            />
            <motion.span
              key="spark-2"
              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
              animate={{ opacity: 1, scale: 1, x: 36, y: -26 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ ...SPRINGS.bouncy, delay: 0.04 }}
              className="pointer-events-none absolute h-2.5 w-2.5 rotate-45 rounded-xs bg-coral"
            />
            <motion.span
              key="spark-3"
              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
              animate={{ opacity: 1, scale: 1, x: 32, y: 24 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ ...SPRINGS.bouncy, delay: 0.08 }}
              className="pointer-events-none absolute h-2 w-2 rounded-full bg-emerald"
            />
          </>
        )}
      </AnimatePresence>

      {/* Sprout geometric character */}
      <motion.svg
        viewBox="0 0 96 96"
        className="h-20 w-20 overflow-visible"
        animate={bodyVariants[mood]}
        transition={
          mood === "celebrate" || mood === "oops"
            ? { duration: 0.45, ease: "easeOut" }
            : SPRINGS.bouncy
        }
      >
        {/* Little leaf sprout on top */}
        <motion.path
          d="M48 22 C48 10, 62 8, 64 16 C65 22, 54 25, 48 22 Z"
          fill="var(--emerald)"
          stroke="var(--ink)"
          strokeWidth="3"
          strokeLinejoin="round"
          animate={{ rotate: mood === "celebrate" ? 14 : mood === "thinking" ? -10 : 0 }}
          style={{ originX: "48px", originY: "22px" }}
          transition={SPRINGS.bouncy}
        />
        {/* Rounded pebble body */}
        <rect
          x="18"
          y="24"
          width="60"
          height="54"
          rx="24"
          fill="var(--surface)"
          stroke="var(--ink)"
          strokeWidth="3.5"
        />
        {/* Rosy cheeks */}
        <circle cx="31" cy="54" r="4.5" fill="var(--coral-soft)" />
        <circle cx="65" cy="54" r="4.5" fill="var(--coral-soft)" />

        {/* Eyes */}
        {mood === "celebrate" ? (
          <>
            <path
              d="M32 46 Q37 40 42 46"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M54 46 Q59 40 64 46"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <motion.circle
              cx={mood === "thinking" ? 39 : 37}
              cy={mood === "thinking" ? 44 : 46}
              r="4"
              fill="var(--ink)"
              animate={{ scaleY: [1, 1, 0.15, 1] }}
              transition={{
                duration: 3.6,
                repeat: Infinity,
                times: [0, 0.92, 0.96, 1],
              }}
            />
            <motion.circle
              cx={mood === "thinking" ? 61 : 59}
              cy={mood === "thinking" ? 44 : 46}
              r="4"
              fill="var(--ink)"
              animate={{ scaleY: [1, 1, 0.15, 1] }}
              transition={{
                duration: 3.6,
                repeat: Infinity,
                times: [0, 0.92, 0.96, 1],
              }}
            />
          </>
        )}

        {/* Mouth */}
        {mood === "celebrate" && (
          <path
            d="M40 56 Q48 66 56 56"
            fill="var(--emerald-soft)"
            stroke="var(--ink)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}
        {mood === "idle" && (
          <path
            d="M42 57 Q48 62 54 57"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}
        {mood === "thinking" && (
          <circle
            cx="50"
            cy="58"
            r="3.5"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="3.2"
          />
        )}
        {mood === "oops" && (
          <path
            d="M41 61 Q48 55 55 61"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}
      </motion.svg>
    </div>
  );
}
