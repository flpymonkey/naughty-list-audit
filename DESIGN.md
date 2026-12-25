# DESIGN.md — Warm Playful Craft

> Every UI decision in this repository must follow this contract. Update tokens here and in `src/app/globals.css` first before changing components.

## 1. Aesthetic Point of View
**Warm editorial clarity meets tactile, Duolingo-inspired physicality.**
- Surfaces feel like crisp warm paper and matte stoneware—never generic white-with-purple-glow SaaS templates.
- Interactive controls have physical weight: a clean `border-b-4` tactile lip that visibly depresses on press and snaps back with calibrated spring physics.
- Playful delight is **focused and restrained**: 1–2 focal micro-interactions per viewport (mascot/Rive slot, progress meter, tactile choices), surrounded by generous breathing room and sharp typography.

## 2. Color Tokens (OKLCH in `src/app/globals.css`)
- **Canvas (`--paper`):** `oklch(0.978 0.008 82)` — warm off-white paper (`#FAF7F2`)
- **Surface (`--surface`):** `oklch(0.996 0.003 85)` — elevated card sheet (`#FFFDF9`)
- **Muted Surface (`--sand`):** `oklch(0.946 0.014 80)` — warm sand wells & subtle chips
- **Border (`--stone-border`):** `oklch(0.885 0.014 78)` — crisp 1.5px–2px structural edges
- **Ink (`--ink`):** `oklch(0.215 0.012 52)` — deep warm charcoal (never harsh `#000`)
- **Muted Ink (`--ink-muted`):** `oklch(0.495 0.014 60)` — secondary copy & captions
- **Primary Accent (`--emerald` / `--emerald-lip`):** `oklch(0.64 0.175 152)` / `oklch(0.51 0.15 152)` — confident action & completion green
- **Warm Highlight (`--marigold` / `--marigold-lip`):** `oklch(0.77 0.16 74)` / `oklch(0.64 0.15 68)` — streaks, XP, milestones
- **Playful Accent (`--coral` / `--coral-lip`):** `oklch(0.66 0.18 35)` / `oklch(0.54 0.17 33)` — highlights, alerts, expressive accents

## 3. Typography
- **Display (`--font-display`):** `Bricolage Grotesque` — bold, quirky-geometric headlines (`tracking-[-0.03em]`, `leading-[1.05]`).
- **Body & UI (`--font-sans`):** `Plus Jakarta Sans` — crisp, friendly, high-legibility UI copy.
- **Mono (`--font-mono`):** `JetBrains Mono` — counters, badges, tokens, code (`tabular-nums`).

## 4. Motion Personality (`src/lib/motion.ts`)
- **`snappy` (`stiffness: 520, damping: 32, mass: 0.7`):** Tactile buttons, toggles, switches, selection pills.
- **`bouncy` (`stiffness: 420, damping: 18, mass: 0.85`):** Streak milestones, mascot reactions, completion badges, pop-ins.
- **`gentle` (`stiffness: 240, damping: 28, mass: 1`):** Page section reveals, drawers, layout shifts.
- **Rules:**
  - Always honor `prefers-reduced-motion` via root `<MotionConfig reducedMotion="user">`.
  - Use `layoutId` for sliding active indicators (tabs, segmented controls).
  - Use Rive (`@rive-app/react-canvas`) selectively for state-machine-driven characters or celebration art.

## 5. Explicitly Banned “AI Slop” Patterns
- **No** purple-to-indigo or rainbow-neon hero gradients.
- **No** dark-mode glassmorphism with glowing cyan/magenta drop shadows.
- **No** floating `✨ Powered by AI` pill badges above every headline.
- **No** generic 3-column icon-in-a-circle feature grids with symmetrical 2-line filler paragraphs.
- **No** centered multi-sentence body copy on desktop viewports.
- **No** invented testimonials, fake logos, or fabricated metrics ("Trusted by 10,000+ teams").
- **No** Inter-only typography or arbitrary un-tokenized hex colors.

## 6. Visual Verification Protocol
Before shipping any UI change:
1. Preview atomic components on `/styleguide` first.
2. Run `pnpm visual-check` to capture desktop (`1440×900`) and mobile (`390×844`) screenshots in `.visual-qa/`.
3. Inspect the actual images for hierarchy, alignment, contrast, overflow, and zero console errors.
