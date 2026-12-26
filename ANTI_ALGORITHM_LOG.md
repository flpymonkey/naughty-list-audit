# Anti-Algorithm Experiment Log (`exp/anti-algorithm`)

> **Skill installed:** `~/.gemini/config/skills/antialgorithm` (edited to opt-in mode in `SKILL.md` so it never auto-fires on routine `DESIGN.md` work)  
> **Branch:** `exp/anti-algorithm` (branched cleanly off `main`; zero Supabase schema/migration changes)  
> **Goal:** Apply the genuine `mankidev/antialgorithm` workflow (`SKILL.md`, `visuals.md`, `seed.py`, `moves.py`, `rough.py`) to `naughty-list-audit` while keeping **100% of app functionality intact**.

---

## 1. Exact Script Commands & Outputs

### A. Checked Recent Moves (`moves.py`)
```bash
python3 ~/.gemini/config/skills/antialgorithm/scripts/moves.py
```
Output:
```text
no moves saved yet
```

### B. Rolled Visual Seed (`seed.py visual`)
```bash
python3 ~/.gemini/config/skills/antialgorithm/scripts/seed.py visual
```
Output:
```text
method: screen print
color: colors of food
layout: one big shape and nothing else
type: stencil letters
verb: grow
scale: a family
setting: an airport at night
region: Taiwan
anchor: no single object, a crowd of people
```

### C. Rolled Text Seed (`seed.py text`)
```bash
python3 ~/.gemini/config/skills/antialgorithm/scripts/seed.py text
```
Output:
```text
voice: a child explaining it
entry: a question nobody answers
register: blunt
setting: a laundromat
region: Sardinia
anchor: water tank
```

### D. Perturbed Custom Hand-Printed SVGs (`rough.py`)
Because the visual seed landed on **`method: screen print`** (a hand-made print family), `visuals.md` permits `rough.py` on the custom seals, mascot block, and verdict stamp borders — while keeping functional UI text crisp via `data-rough="off"`:

```bash
python3 ~/.gemini/config/skills/antialgorithm/scripts/rough.py customs-seal.svg customs-seal.rough.svg --amount 1.35 --seed 2026
# wrote customs-seal.rough.svg (amp 0.445)

python3 ~/.gemini/config/skills/antialgorithm/scripts/rough.py auditor-stamp.svg auditor-stamp.rough.svg --amount 1.15 --seed 1226
# wrote auditor-stamp.rough.svg (amp 0.367)

python3 ~/.gemini/config/skills/antialgorithm/scripts/rough.py verdict-stamp.svg verdict-stamp.rough.svg --amount 1.45 --seed 88
# wrote verdict-stamp.rough.svg (amp 0.829)
```

### E. Logged the Final Move (`moves.py add`)
```bash
python3 ~/.gemini/config/skills/antialgorithm/scripts/moves.py add \
  "ui: screen-printed after-hours customs docket, butter-yolk & espresso food palette, one big notched tag shape, stencil display + rough.py rubber stamps"
```
Output:
```text
saved: ui: screen-printed after-hours customs docket, butter-yolk & espresso food palette, one big notched tag shape, stencil display + rough.py rubber stamps
```

---

## 2. Named First Picks → Targeted Pivots → Context Anchors

| Layer | 01. Named First Pick (`main` Default) | 02. Targeted Pivot (`seed.py` + `visuals.md`) | 03. Context Anchor (1-Sentence Project Reason) |
| :--- | :--- | :--- | :--- |
| **Palette & Ground** | Dark winter-night navy (`oklch(0.165 0.015 242)`) + white falling CSS snowdots + generic crimson/emerald holiday accents. | **`colors of food` + `screen print`**: Butter-yolk customs-tag stock (`#ECD87E`), unbleached rice-paper sheet (`#FAF5E6`), burnt-espresso ink (`#1B1411`), chili-oil stamp red (`#C43326`), pistachio clearance green (`#2B7A50`), saffron-mustard seal (`#E7B82C`). Avoids *both* winter-night navy *and* Anti-Algorithm's own "beige/cream escape habit." | An after-hours Terminal 12 baggage-claim inspection happens under bright desk lamps on yellow customs forms, not in a quiet snowfall postcard. |
| **Layout Shell** | Sticky frosted-glass top navbar + symmetrical 6+6 dark SaaS hero (text column left, rounded-3xl signup card right) floating over empty space. | **`one big shape and nothing else`**: Removed the floating navbar and separate hero cards; the entire experience lives inside one monumental, heavyweight screen-printed **Customs Inspection Tag** (`3px` espresso border, `6px` offset print shadow, punched eyelet header, dashed tear perforation, compartmentalized hairline intake & live manifest). | An "audit" has a natural physical artifact — a single customs declaration docket you fill out and hand to the room. |
| **Typography** | Rounded geometric sans (`Bricolage Grotesque`) with pill badges and soft `rounded-2xl` / `rounded-3xl` bubbles. | **`stencil letters` + poster scale**: `Stardos Stencil` display face (`DID YOU BEHAVE THIS YEAR?` + oversized `08` item count) paired with `Plus Jakarta Sans` body and `JetBrains Mono` tabular docket readouts. | Stencil ink belongs on shipping tags and late-night customs stamps, while clean sans + mono keep every quiz option and score bar legible. |
| **Mascot & Stamps** | Smooth plotted marshmallow blob (`<rect rx="24">`, perfect circles) and plain pill verdict badge. | **Real `rough.py` SVG paths (`src/components/rough-stamps.tsx` & `santa-sprout.tsx`)**: Hand-jittered outer block frame, tilted chili-red cap, circular Terminal 12 customs seal, and rubber verdict stamp slamming down onto the docket; eyes, brows, and score text stay crisp (`data-rough="off"`). | Screen-print ink should show hand-cut geometry on stamps and seals without ever degrading button pressability or text contrast. |
| **Copy & Voice** | Cheerful quiz-app copy with emoji titles (`Official 2026 Naughty List Audit 🎅`), hype openers (`Step up to the clipboard. Takes 60 seconds.`), and exclamation-mark toasts. | **`entry: a question nobody answers` + `register: blunt`**: Opens directly with *"Did you behave this year?"*, strips all 11 banned AI text marks, uses dry deadpan inspector roasts, renames tabs to `MOST GUILTY` / `LEAST GUILTY`, and stops cleanly when the facts end. | Friends roasting each other at 2 AM want blunt, concrete honesty—not cheerful marketing hype. |

---

## 3. Pre-Flight 3-Question Check (`SKILL.md`)

1. **Could this be the answer to a different project?**  
   No — the Terminal 12 customs declaration tag, `rough.py` verdict rubber stamps, `08 DECLARED ITEMS` counter, and Vouch/Snitch manifest only make sense for an after-hours naughty-list audit.
2. **Is this what most people would make first?**  
   No — it drops dark winter-night blue, falling snowdots, frosted glass navbar, and rounded holiday quiz cards completely.
3. **Can each choice be defended in one sentence from this project?**  
   Yes — every visual and verbal move ties directly to filing a cheeky late-night holiday customs declaration with your friend group.

---

## 4. Files Changed (Zero Schema / Migration Changes)

- `src/app/layout.tsx` — switched display font to `Stardos_Stencil`, updated `themeColor` (`#ECD87E`), sharpened metadata.
- `src/app/globals.css` — updated OKLCH tokens to the butter-yolk/espresso/chili/pistachio food palette, halftone dot paper, tear perforation, and print shadows.
- `src/components/rough-stamps.tsx` — new component containing real `rough.py`-perturbed `CustomsSealSvg`, `VerdictStampSvg`, and `AUDITOR_ROUGH_PATHS`.
- `src/components/santa-sprout.tsx` — rebuilt mascot as a `rough.py` screen-print inspector block stamp while keeping all 4 reactive moods (`idle`, `thinking`, `celebrate`, `oops`) and spring physics.
- `src/components/snowfall.tsx` — replaced midnight white snowdots with subtle screen-print corner crop marks & sparse margin ink flecks (`prefers-reduced-motion` safe).
- `src/components/motion/pressable.tsx`, `progress-bar.tsx`, `spring-tabs.tsx` — sharpened corners, bold espresso ink borders, ruler tick marks, and hard tactile lip weights.
- `src/data/audit-questions.ts` — tightened all 8 prompts, roasts, and verdict copy to blunt non-cliché voice (all 8 question IDs, points, scoring math, `CONFESSION_CHIPS`, and `AVATAR_CHOICES` preserved identically).
- `src/components/naughty-audit-app.tsx` & `src/components/naughty-leaderboard.tsx` — unified single-docket layout with 100% preserved functionality (8 confessions, Sin Box, verdict calculation + `rough.py` stamp, Supabase Realtime `audit_entries`/`audit_votes`, Vouch `-4` / Snitch `+5`, `?room=CODE`, Web Audio cues, Roast Card copy).
- `ANTI_ALGORITHM_LOG.md` — this log.

---

## 5. Switching Back or Keeping This Experiment

- **Return to the original dark winter-night theme (`main`):**
  ```bash
  git checkout main
  ```
- **Compare the full diff against `main`:**
  ```bash
  git diff main..exp/anti-algorithm --stat
  ```
- **Merge into `main` if you prefer this direction:**
  ```bash
  git checkout main && git merge exp/anti-algorithm
  ```
