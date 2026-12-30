# Sunseed — Story Writing & Version Control Guide

A lightweight writer's bible and safety net for collaborating on Sunseed's story (solo or with AI writing assistants) without accidentally overwriting scenes you already love.

---

## 1. Story Architecture

All game dialogue lives in small, focused modules under `js/story/`:

- `js/story/prologue.js` — Opening beats (`intro_0`..`intro_11`), inspect flavor, and Era postcards
- `js/story/chats.js` — Anytime workbench chats with Lumen (`chat_*`)
- `js/story/milestones.js` — Multi-beat neighborhood milestones across all 4 Eras
- `js/story/letters.js` — Elena's 4 handwritten follow-up letters, ambient notes, and Lumen moods
- `js/story/locks.js` — **Approved/Locked scene IDs** (protected from accidental edits)
- `story-review.html` — Live browser reader, interactive scene previewer, and Before/After diff tool

---

## 2. World, Theme & Character Voice Cards

### The World & The Mill
- **Smog Valley & The Mill**: The mill down in the basin is **still active** — a 40-year-old local foundry and workshop run by tired, stubborn shift mechanics and a thin-margin foreman, *not* a cartoon evil megacorp. Its smoke and scrap represent ordinary human short-sightedness, self-interest, and apathy (*"it's always been this way, cleaning up costs too much"*).
- **The Hope Arc**: Rather than tearing the mill down or putting people out of work, `{name}`, Lumen, and neighbors like Mara prove cheap, open-source scrubbing and clean power work in the real world — until Mara walks your plain-paper numbers straight into the mill's shift office and the crew retrofits their own stacks cleanly without losing a single shift.
- **Elena's Grandfather & The Glasshouse**: A retired mill machinist and stubborn gardener who worked the valley for thirty years, built the arched cedar glasshouse on the ridge above the soot to keep growing tomatoes and clover, and left Elena his workbench and tools.

### Core Theme (Show, Never Preach)
- Humans naturally protect their own corner, fall into bias, and split into fabricated *"us vs. them"* sides.
- AI is simply a **tool** — calmer and more logical than humans, yet missing steady hands, lived warmth, and human judgment. What matters is who holds it and how it is used.
- Everyone has flaws — humans and AI alike. When people drop the fabricated sides and **cover each other's weaknesses**, they become capable of what none of them could pull off alone.

### Character Voices
- **Prologue / Field Narrator**: Spare, sensory, unhurried. Rain on glass, cold tea, cedar, brass keys. Show small lived-in details instead of explaining the theme.
- **Elena**: Fast-thinking, creative ADHD mind who lives in software and code (assembled Lumen's prototype with AI guidance rather than hardware experience). Built Lumen to help catch her racing thoughts and keep her ideas organized. Currently offline at her aunt's coastal cabin with her friend **Priya** writing up the clean-room proof. Warm, casual, never corporate.
- **Lumen**: Gentle, modest, slightly literal (*Mosscap / Baymax* warmth). Runs on a 5-watt board (Elena's code + `{name}`'s power-routing notes). Calm, logical, never preachy — aware of its own blind spots and glad to team up with `{name}` on repairs and valley builds.
- **Player (`{name}`)**: Quiet, steady-handed hardware maker who stopped posting schematics online after getting tired of strangers picking fights. Short, natural replies — never thesis statements.

---

## 3. Rules for AI Writing Assistance

1. **Edit only the scene ID(s) requested.** Never rewrite neighboring scenes unless explicitly asked.
2. **Respect `js/story/locks.js`.** Never alter any scene listed in `STORY_LOCKS` without explicit permission.
3. **Run the story guard before committing:**
   ```bash
   node scripts/story-guard.js check
   ```
   This prints a clean line-by-line `BEFORE` / `AFTER` dialogue diff and fails with exit code `2` if any locked scene was modified.

---

## 4. Helpful Story Version-Control Commands

- **Save a named story checkpoint** (updates `story-snapshots/baseline.json` + timestamped archive):
  ```bash
  node scripts/story-guard.js snapshot "prologue-v1"
  ```
- **See exact dialogue changes** since `HEAD`, `baseline`, or any commit:
  ```bash
  node scripts/story-guard.js diff HEAD
  node scripts/story-guard.js diff baseline
  ```
- **View every past draft of a single scene** (great for restoring a favorite line!):
  ```bash
  node scripts/story-guard.js history intro_5
  node scripts/story-guard.js history chat_why_elena_left
  ```
- **List locked scenes**:
  ```bash
  node scripts/story-guard.js locks
  ```
- **Export the full script as readable Markdown**:
  ```bash
  node scripts/story-guard.js export-md
  ```

You can also use the **📸 Save Snapshot** and **🔍 Diff** controls directly inside `story-review.html` to compare changes visually in your browser and copy surgical AI prompts for any single scene.
