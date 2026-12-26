import type { CSSProperties } from "react";

interface SnowDot {
  id: number;
  leftPct: number;
  sizePx: number;
  opacity: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  restYPct: number;
}

interface SnowCrystal {
  id: number;
  leftPct: number;
  sizePx: number;
  opacity: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  restYPct: number;
}

// Deterministic warm-white screen-print snow dots (crisp hairline ring pops on butter-yolk stock)
const SNOW_DOTS: SnowDot[] = Array.from({ length: 24 }, (_, i) => {
  const seed = (i * 37 + 13) % 100;
  const seed2 = (i * 53 + 29) % 100;
  // Bias 2/3 toward outer margins so the form stays clean, 1/3 gently across the field
  const isMargin = i % 3 !== 0;
  const leftPct = isMargin
    ? i % 2 === 0
      ? 1.5 + (seed % 14)
      : 84.5 + (seed % 14)
    : 18 + (seed % 64);

  return {
    id: i,
    leftPct,
    sizePx: 3.5 + (i % 4) * 1.1,
    opacity: isMargin ? 0.72 + (seed2 % 22) / 100 : 0.48 + (seed2 % 20) / 100,
    durationSec: 15 + (seed % 13),
    delaySec: -((seed2 / 100) * 24),
    swayPx: (i % 2 === 0 ? 1 : -1) * (8 + (seed % 14)),
    restYPct: 6 + ((i * 17) % 86),
  };
});

// 8 woodblock-style 6-point snowflakes drifting in the outer margins
const SNOW_CRYSTALS: SnowCrystal[] = [
  { id: 0, leftPct: 3.5, sizePx: 16, opacity: 0.85, durationSec: 21, delaySec: -3, swayPx: 12, restYPct: 14 },
  { id: 1, leftPct: 9.2, sizePx: 12, opacity: 0.72, durationSec: 26, delaySec: -11, swayPx: -10, restYPct: 46 },
  { id: 2, leftPct: 5.8, sizePx: 14, opacity: 0.78, durationSec: 23, delaySec: -17, swayPx: 14, restYPct: 76 },
  { id: 3, leftPct: 13.0, sizePx: 11, opacity: 0.65, durationSec: 28, delaySec: -7, swayPx: -9, restYPct: 28 },
  { id: 4, leftPct: 87.5, sizePx: 12, opacity: 0.7, durationSec: 25, delaySec: -5, swayPx: -12, restYPct: 20 },
  { id: 5, leftPct: 93.8, sizePx: 17, opacity: 0.86, durationSec: 20, delaySec: -14, swayPx: 11, restYPct: 54 },
  { id: 6, leftPct: 90.4, sizePx: 13, opacity: 0.75, durationSec: 24, delaySec: -19, swayPx: -13, restYPct: 82 },
  { id: 7, leftPct: 96.0, sizePx: 11, opacity: 0.68, durationSec: 27, delaySec: -9, swayPx: 9, restYPct: 35 },
];

function MarginFlakeSvg({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="2.1" strokeLinecap="square">
        <line x1="12" y1="2.5" x2="12" y2="21.5" />
        <line x1="3.8" y1="7.2" x2="20.2" y2="16.8" />
        <line x1="20.2" y1="7.2" x2="3.8" y2="16.8" />
        <path d="M9.6 5.2 L12 7.4 L14.4 5.2" />
        <path d="M9.6 18.8 L12 16.6 L14.4 18.8" />
        <path d="M5.2 10.6 L7.8 9.6 L7.2 7" />
        <path d="M18.8 13.4 L16.2 14.4 L16.8 17" />
        <path d="M18.8 10.6 L16.2 9.6 L16.8 7" />
        <path d="M5.2 13.4 L7.8 14.4 L7.2 17" />
      </g>
    </svg>
  );
}

/**
 * Tactile screen-print snowfall + geometric woodblock snowflake accents
 * layered gently around the Terminal 12 customs docket. Respects prefers-reduced-motion.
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

      {SNOW_DOTS.map((dot) => (
        <span
          key={dot.id}
          className="snow-dot"
          style={
            {
              left: `${dot.leftPct.toFixed(1)}%`,
              width: `${dot.sizePx.toFixed(1)}px`,
              height: `${dot.sizePx.toFixed(1)}px`,
              opacity: dot.opacity,
              animationDuration: `${dot.durationSec}s`,
              animationDelay: `${dot.delaySec.toFixed(2)}s`,
              "--flake-sway": `${dot.swayPx}px`,
              "--flake-rest-y": `${dot.restYPct}vh`,
            } as CSSProperties
          }
        />
      ))}

      {SNOW_CRYSTALS.map((crystal) => (
        <span
          key={crystal.id}
          className="snow-crystal"
          style={
            {
              left: `${crystal.leftPct.toFixed(1)}%`,
              opacity: crystal.opacity,
              animationDuration: `${crystal.durationSec}s`,
              animationDelay: `${crystal.delaySec.toFixed(2)}s`,
              "--flake-sway": `${crystal.swayPx}px`,
              "--flake-rest-y": `${crystal.restYPct}vh`,
            } as CSSProperties
          }
        >
          <MarginFlakeSvg size={crystal.sizePx} />
        </span>
      ))}
    </div>
  );
}
