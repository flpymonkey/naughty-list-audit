"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { motion, type HTMLMotionProps } from "motion/react";
import { playTactileCue, SPRINGS } from "@/lib/motion";
import { cn } from "@/lib/utils";

const pressableVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 font-semibold select-none cursor-pointer",
    "rounded-2xl border-2 border-b-4 transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
    "disabled:opacity-50 disabled:cursor-not-allowed",
  ].join(" "),
  {
    variants: {
      variant: {
        emerald:
          "bg-emerald text-on-accent border-emerald-lip hover:brightness-[1.06]",
        marigold:
          "bg-marigold text-on-marigold border-marigold-lip hover:brightness-[1.05]",
        coral:
          "bg-coral text-on-accent border-coral-lip hover:brightness-[1.06]",
        cranberry:
          "bg-cranberry text-on-accent border-cranberry-lip hover:brightness-[1.08]",
        paper:
          "bg-surface text-ink border-stone-border hover:bg-sand/85",
        ink: "bg-ink text-on-marigold border-stone-border hover:brightness-95",
      },
      size: {
        sm: "h-9 px-3.5 text-sm rounded-xl",
        md: "h-11 px-5 text-sm",
        lg: "h-13 px-6 text-base",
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
      whileTap={{ y: 3, scale: 0.97 }}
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
