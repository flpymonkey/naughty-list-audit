# Anti-Slop UI & Motion Rule

When creating or editing any component, page, or stylesheet in `src/`:
1. Read `DESIGN.md` first and adhere strictly to its OKLCH tokens, font pairing (`font-display`, `font-sans`, `font-mono`), and banned-patterns list.
2. Build tactile interactive controls using `src/components/motion/pressable.tsx` and the spring presets in `src/lib/motion.ts` instead of ad-hoc inline animation numbers.
3. Keep layouts asymmetric and editorial where appropriate; avoid boilerplate 3-column icon grids and fake placeholder stats.
4. Never animate `width`, `height`, `top`, or `left` when `transform` / `opacity` or Motion `layout` can achieve the effect cleanly.
5. After UI changes, run `pnpm visual-check` and visually inspect the captured desktop and mobile screenshots.
