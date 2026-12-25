import type { Transition } from "motion/react";

/**
 * Shared spring physics presets — see DESIGN.md.
 * Keep every UI interaction anchored to one of these three physical feels.
 */
export const SPRINGS = {
  /** Crisp, tactile pressables, toggles, and active pill glides. */
  snappy: {
    type: "spring",
    stiffness: 520,
    damping: 32,
    mass: 0.7,
  },
  /** Playful overshoot for streak wins, mascot reactions, and milestone badges. */
  bouncy: {
    type: "spring",
    stiffness: 420,
    damping: 18,
    mass: 0.85,
  },
  /** Calm, deliberate entrances for panels, drawers, and content shifts. */
  gentle: {
    type: "spring",
    stiffness: 240,
    damping: 28,
    mass: 1,
  },
} as const satisfies Record<string, Transition>;

export type SpringName = keyof typeof SPRINGS;

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === "suspended") {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

/**
 * Lightweight Web Audio tactile sound cue (zero external audio files).
 * Call only inside user gesture handlers when sound is enabled.
 */
export function playTactileCue(kind: "tap" | "success" | "oops" = "tap") {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (kind === "tap") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
    return;
  }

  if (kind === "success") {
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    });
    return;
  }

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(160, now + 0.14);
  gain.gain.setValueAtTime(0.05, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.16);
}
