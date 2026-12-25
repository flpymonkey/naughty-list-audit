import type { CSSProperties } from "react";

interface Flake {
  id: number;
  leftPct: number;
  sizePx: number;
  opacity: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  blurPx: number;
  restYPct: number;
}

// Deterministic pseudo-random snow distribution (zero SSR hydration mismatch)
const FLAKES: Flake[] = Array.from({ length: 44 }, (_, i) => {
  const seed = (i * 37 + 13) % 100;
  const seed2 = (i * 61 + 29) % 100;
  const seed3 = (i * 19 + 7) % 100;
  const isForeground = i % 5 === 0;

  return {
    id: i,
    leftPct: ((i * 23.7 + seed * 0.41) % 98) + 1,
    sizePx: isForeground ? 4.5 + (seed % 3) * 0.8 : 2 + (seed % 3) * 0.75,
    opacity: isForeground ? 0.52 + (seed2 % 28) / 100 : 0.22 + (seed2 % 30) / 100,
    durationSec: isForeground ? 10 + (seed3 % 6) : 14 + (seed3 % 11),
    delaySec: -((seed2 / 100) * 20),
    driftPx: (i % 2 === 0 ? 1 : -1) * (10 + (seed % 22)),
    blurPx: isForeground ? 0.6 : 0,
    restYPct: 6 + ((i * 17) % 86),
  };
});

/**
 * Lightweight, GPU-accelerated ambient snowfall layer.
 * Uses pure CSS transforms and respects prefers-reduced-motion.
 */
export function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {FLAKES.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={
            {
              left: `${flake.leftPct.toFixed(2)}%`,
              width: `${flake.sizePx.toFixed(1)}px`,
              height: `${flake.sizePx.toFixed(1)}px`,
              opacity: flake.opacity,
              filter: flake.blurPx ? `blur(${flake.blurPx}px)` : undefined,
              animationDuration: `${flake.durationSec}s`,
              animationDelay: `${flake.delaySec.toFixed(2)}s`,
              "--snow-drift": `${flake.driftPx}px`,
              "--snow-rest-y": `${flake.restYPct}vh`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
