"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { motion, type HTMLMotionProps } from "motion/react";
import { playTactileCue, SPRINGS } from "@/lib/motion";
import { cn } from "@/lib/utils";

const pressableVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 font-mono font-bold uppercase tracking-wider select-none cursor-pointer",
    "rounded-sm border-2 border-ink border-b-4 transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
    "disabled:opacity-50 disabled:cursor-not-allowed",
  ].join(" "),
  {
    variants: {
      variant: {
        emerald:
          "bg-emerald text-on-accent border-ink hover:brightness-[1.06]",
        marigold:
          "bg-marigold text-on-marigold border-ink hover:brightness-[1.04]",
        coral:
          "bg-coral text-on-accent border-ink hover:brightness-[1.06]",
        cranberry:
          "bg-cranberry text-on-accent border-ink hover:brightness-[1.08]",
        paper:
          "bg-surface text-ink border-ink hover:bg-sand",
        ink: "bg-ink text-on-accent border-ink hover:brightness-110",
      },
      size: {
        sm: "h-9 px-3 text-xs",
        md: "h-11 px-4 text-xs sm:text-sm",
        lg: "h-13 px-5 text-sm",
      },
    },
    defaultVariants: {
      variant: "emerald",
      size: "md",
    },
  }
);

export type PressableProps = HTMLMotionProps<"button"> &
  VariantProps<typeof pressableVariants> & {
    /** Optional subtle Web Audio click sound on press. */
    sound?: boolean;
  };

export function Pressable({
  className,
  variant,
  size,
  sound = false,
  onClick,
  children,
  ...props
}: PressableProps) {
  return (
    <motion.button
      type={props.type ?? "button"}
      whileHover={{ y: -1 }}
      whileTap={{ y: 2, scale: 0.985 }}
      transition={SPRINGS.snappy}
      onClick={(e) => {
        if (sound) playTactileCue("tap");
        onClick?.(e);
      }}
      className={cn(pressableVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </motion.button>
  );
}
