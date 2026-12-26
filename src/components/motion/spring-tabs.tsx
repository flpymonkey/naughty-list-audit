"use client";

import { motion } from "motion/react";
import { playTactileCue, SPRINGS } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface SpringTabItem<T extends string = string> {
  id: T;
  label: string;
}

interface SpringTabsProps<T extends string> {
  items: SpringTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
  sound?: boolean;
  className?: string;
}

export function SpringTabs<T extends string>({
  items,
  value,
  onChange,
  layoutId = "spring-tab-pill",
  sound = false,
  className,
}: SpringTabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-1 border-2 border-ink bg-sand p-1",
        className
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              if (sound && !active) playTactileCue("tap");
              onChange(item.id);
            }}
            className={cn(
              "relative px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer sm:px-3.5",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink",
              active ? "text-on-accent" : "text-ink-muted hover:text-ink"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRINGS.snappy}
                className="absolute inset-0 bg-ink"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
