"use client";

import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import type { ReactNode } from "react";

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--surface)",
            color: "var(--ink)",
            border: "2px solid var(--stone-border)",
            borderBottomWidth: "4px",
            borderRadius: "1rem",
            fontFamily: "var(--font-sans)",
            boxShadow: "0 10px 30px -12px rgba(28, 25, 23, 0.14)",
          },
        }}
      />
    </MotionConfig>
  );
}
