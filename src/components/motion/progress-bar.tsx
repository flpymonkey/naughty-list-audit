"use client";

import { motion } from "motion/react";
import { SPRINGS } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface TactileProgressBarProps {
  /** Progress ratio between 0 and 1. */
  progress: number;
  label?: string;
  tone?: "emerald" | "marigold" | "coral" | "cranberry";
  className?: string;
}

const toneClasses = {
  emerald: "bg-emerald",
  marigold: "bg-marigold",
  coral: "bg-coral",
  cranberry: "bg-cranberry",
};

export function TactileProgressBar({
  progress,
  label,
  tone = "emerald",
  className,
}: TactileProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <div className={cn("w-full", className)}>
      {label && (
        <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          <span>{label}</span>
          <span className="tabular-nums text-ink">
            {Math.round(clamped * 100)}%
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative h-4 w-full overflow-hidden border-2 border-ink bg-sand"
      >
        {/* Subtle customs ruler tick marks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-25"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to right, transparent 0 24%, var(--ink) 24% 25%)",
          }}
        />
        <motion.div
          initial={false}
          animate={{ scaleX: clamped }}
          transition={SPRINGS.bouncy}
          style={{ transformOrigin: "0% 50%" }}
          className={cn("relative h-full w-full", toneClasses[tone])}
        />
      </div>
    </div>
  );
}
