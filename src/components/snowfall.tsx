import type { CSSProperties } from "react";

interface InkFleck {
  id: number;
  leftPct: number;
  sizePx: number;
  opacity: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  restYPct: number;
}

// Deterministic sparse screen-print ink specks in outer margins (zero blur, zero hydration mismatch)
const FLECKS: InkFleck[] = Array.from({ length: 18 }, (_, i) => {
  const onLeft = i % 2 === 0;
  const seed = (i * 37 + 11) % 100;
  const seed2 = (i * 53 + 23) % 100;
  return {
    id: i,
    leftPct: onLeft ? 1 + (seed % 11) : 88 + (seed % 11),
    sizePx: 2 + (i % 3),
    opacity: 0.16 + (seed2 % 18) / 100,
    durationSec: 18 + (seed % 14),
    delaySec: -((seed2 / 100) * 24),
    driftPx: (onLeft ? 1 : -1) * (6 + (seed % 10)),
    restYPct: 8 + ((i * 19) % 82),
  };
});

/**
 * Replaced generic midnight white snowdots with sparse screen-print registration
 * corner marks and faint margin ink flecks. Respects prefers-reduced-motion.
 */
export function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {/* Screen-print corner crop marks */}
      <span className="fixed left-3 top-3 hidden h-5 w-5 border-l-2 border-t-2 border-ink/35 lg:block" />
      <span className="fixed right-3 top-3 hidden h-5 w-5 border-r-2 border-t-2 border-ink/35 lg:block" />
      <span className="fixed bottom-3 left-3 hidden h-5 w-5 border-b-2 border-l-2 border-ink/35 lg:block" />
      <span className="fixed bottom-3 right-3 hidden h-5 w-5 border-b-2 border-r-2 border-ink/35 lg:block" />

      {FLECKS.map((fleck) => (
        <span
          key={fleck.id}
          className="ink-fleck"
          style={
            {
              left: `${fleck.leftPct.toFixed(1)}%`,
              width: `${fleck.sizePx}px`,
              height: `${fleck.sizePx}px`,
              opacity: fleck.opacity,
              animationDuration: `${fleck.durationSec}s`,
              animationDelay: `${fleck.delaySec.toFixed(2)}s`,
              "--fleck-drift": `${fleck.driftPx}px`,
              "--fleck-rest-y": `${fleck.restYPct}vh`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
