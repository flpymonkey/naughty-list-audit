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
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-ink-muted">
          <span>{label}</span>
          <span className="font-mono tabular-nums text-ink">
            {Math.round(clamped * 100)}%
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative h-4 w-full overflow-hidden rounded-full border-2 border-stone-border bg-sand"
      >
        <motion.div
          initial={false}
          animate={{ scaleX: clamped }}
          transition={SPRINGS.bouncy}
          style={{ transformOrigin: "0% 50%" }}
          className={cn(
            "relative h-full w-full rounded-full",
            toneClasses[tone]
          )}
        >
          {/* Crisp top sheen stripe for tactile depth */}
          <span className="pointer-events-none absolute inset-x-2 top-1 h-1 rounded-full bg-white/35" />
        </motion.div>
      </div>
    </div>
  );
}
