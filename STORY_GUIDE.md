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

## 2. Character Voice Cards & Canon Backstory

- **Prologue / Field Narrator**: Spare, sensory, unhurried. Rain on glass, cold tea, cedar, brass keys. Show small lived-in details instead of explaining the theme.
- **Elena**: Fast-thinking, hyper-creative, ADHD mind that jumps three steps ahead of her hands. Brilliant with software, not a natural hardware engineer (she only managed to assemble Lumen's working prototype frame by having an AI walk her step-by-step through wiring and schematics). Built Lumen so she'd have a calm, local thought-partner to catch her racing ideas and organize her messy notebooks. Currently offline at her aunt's coastal cabin with her open-hardware friend **Priya** writing up the clean-room proof to shut down her old company's legal claim. Never uses corporate buzzwords.
- **Lumen**: Gentle, modest, slightly literal (*Mosscap / Baymax* warmth). Deeply capable on a 5-watt board (running on Elena's code + `{name}`'s power-routing layout). Works wonderfully on a quiet desk, yet its prototype casing is too delicate for a bumpy bus trip because Elena simply doesn't have steady hands for tiny screws and solder—which is why Lumen stayed behind on the bench and loves collaborating with `{name}` on repairs and valley builds.
- **Player (`{name}`)**: A quiet, steady-handed hardware maker who stopped posting schematics online after getting tired of strangers picking fights. The one person who could read Elena's chaotic shorthand without getting dizzy. Short, natural replies — never thesis statements.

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
