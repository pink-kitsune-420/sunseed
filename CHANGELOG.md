# Changelog

All notable changes to **Sunseed** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed
- **Context-Gated, Grounded Co-Design Sprints**:
  - Replaced unbuilt-hardware & free-parts sprint prompts with **12 realistic software, calibration, schedule & bench-technique Co-Design Sprints** (**6 baseline Stage 1** sprints + **6 unlock-gated** sprints that only appear once you actually own/unlock **Roof Solar Panel**, **Wind Turbine**, **Micro-Hydro Wheel**, **Algae Photobioreactor**, **Elena’s 3D Printer**, or **Stage 2**).
  - Newly unlocked gear sprints automatically surface first so building new equipment unlocks fresh tuning topics with Lumen.
- **Unified Desktop & Mobile Room + Live Bench Layout & Adaptive Full-Width Bays**:
  - Docked one shared **Greenhouse Care & Live Bays Tray** (`#greenhouse-bench-tray`) directly beneath the `16:9` room on **both desktop and mobile** (hidden cleanly during Prologue & Story Dialogue), eliminating the old desktop-vs-mobile DOM reparenting hack and filling desktop left-stage height cleanly with zero empty margins.
  - Unified the **LUMEN-OS Field Terminal** tabs identically on desktop and mobile: **`Supplies` · `Lumen` · `Build` · `Upgrades` · `Harmony` · `Journal`** (Tab 1 opens **Supplies** directly — no `Bench` tab or `Bays | Supplies` sub-tabs).
  - Replaced separate desktop/mobile chore bars with one symmetrical **3-Chore Bar** (`🧹 Glass` · `♻️ Sort` · `💧 Well`, `2-col` at Stage 0) and kept **`💬 Lumen`** + glowing **`✉ Elena`** on the room’s Smog bezel on **both** devices (compact mobile bezel layout keeps Smog `%` unclipped).
  - Consolidated Lumen’s First-Day Guide into a single shared **`LUMEN · 1/6`** strip right above the Quick-Care Bar so tutorial pulses highlight only the single target button needed (no duplicate `Sort` + `Supplies` pulse).
  - Upgraded Greenhouse Bay cards to a count-aware adaptive flex grid (`flex-wrap: wrap` with `data-count` tuning across narrow phones, tablets, desktop, and `>= 1560px` ultrawide) so unlocked bays fill 100% width with zero vertical 1-by-1 stacking or awkward orphan columns.

### Added
- **Lumen AI Lab (Co-Design Sprints + Local Mini-Model Training), Night Power Rebalance & Desktop Quick-Action Bar**:
  - Unlocked the **`Lumen`** tab at Stage 1 with a clean 2-pill split (**`🧪 AI Lab`** | **`🛠 Projects & Gear`**) so you always have creative AI work while waiting on scrap or bays.
  - Added **10 Human+AI Co-Design Sprints** (`−30 Wh`, `10s` sim, `25s` cooldown) with 3 concrete prototype options and realistic AI blind spots; every pick grants a 3-minute Tuning Boost (`+20%`) + XP, and catching the human insight triggers **`✨ Sharp Eye!`** (`+35%`, bonus XP & `🪙`/`♡`/`💧`).
  - Added **3 Local Mini-Models** (**🔍 Scrap Vision**, **🌱 Soil Botany**, **⚡ Grid Sense**, Lv.0 → Lv.10) trained directly with surplus stored **`⚡ Wh`** (`30 + lv × 5 Wh`, `+20%` speed per Green Compute Node, persistent across Eras).
  - Rebalanced power (`0.60W` starter solar, `+1.1W` Roof Solar Panel, **`+0.80W` Cozy Night lamp/heater load**) and added live `analyzing`/`researching` animations on Lumen during Sprints & Model Training.
  - Added a compact **Desktop Bench Quick-Action Bar** (`🧹 Glass`, `♻️ Sort`, `💧 Well`) right above Sunlit Bays (mirroring mobile's shortcuts, hidden on phones) and updated the 3D Printer card readout to `−1.4W`.
- **7 Believable Crafting Materials, Weather-Synergy Green Energy Trio & Modular Green Compute Nodes**:
  - Split `🪵 Wood & Glass` into separate **`🪵 Wood`** and **`🪟 Glass`**, and added **`☀️ Solar Cells`**; sorting valley scrap now gives lean, grounded base hauls (`+1🪵 +2⚙` when Cluttered, slower `+5.5/m` pile refill) with genuinely rare, exciting bonus rolls for intact **`🪟 Glass`** (`45%`), **`☀️ Solar Cells`** (`18%`), **`🔋 Battery Cells`** (`20%`), **`🔌 Electronics`** (`24%`), and **`💾 Circuit Boards`** (`10%`).
  - Added **`🌬 Small Rooftop Wind Turbine`** (Stage 1, steady at Night & Rain, `+55%` on Breezy Days, animated outside the left eaves) and **`💧 Rainwater Micro-Hydro Wheel`** (Stage 2, surges to `+2.6W` on Rainy Days, animated along the copper downpipe) alongside **`☀ Roof Solar Panel`**.
  - Added the **`Fanless Green Micro-Cluster`** Co-Op project (with an Elena margin note) unlocking repeatable **`🖥 Green Compute Nodes`** (`−1.2W`, max `6`, visibly mounted as a blinking emerald blade rack in the Left Power Corner), upgrading Research into true **parallel simultaneous jobs** and adding a clean **3-Pill Idle Worker Policy** (`⚡ Grid Tuning`, `🌿 Soil Modeling`, `📡 Open Telemetry`) on the `Lumen` tab.
- **Cozy Real-Time Day & Weather Loop, Meaningful Power/Water Trade-Offs & Valley Standing (`♡`)**:
  - Added a `3.5 min` (`210s`) Day loop (**Morning → Bright Day → Warm Dusk → Cozy Night**) with a Day counter, tomorrow’s forecast from Lumen, starry Night sky with glowing fairy lights & Lumen’s bench lamp, and 4 rotating weathers (**☀ Sunny**, **⛅ Partly Cloudy**, **🌧 Rainy** with falling pixel rain, `+28 L/m` cistern refill & `+4%/m` natural roof rinse, and **🌬 Breezy** boosting Wind Looms `+55%`).
  - Rebalanced power with a greenhouse baseline (`0.45W`) and realistic active loads (`0.75–1.5W` rigs, `0.9W` analysis, `1.1W` research, `1.4W` 3D printing) so Nights & Rainy Days meaningfully draw down Battery Banks; removed constant sunny-day water refill and added Stage 1 **`Rainwater Cistern Barrel` (`+80 L`)** in `Build` (plus exterior companion barrel on canvas).
  - Revamped **`♡ Trust`** into **Community Standing** (**Strangers → Familiar → Neighbors → Partners → Beloved**) that is **never spent** (removed `trust` from all build/upgrade/Lumen costs), unlocking bot invitations, `−5%`–`−20%` Co-Op Barter discounts, richer Neighbor Drops, a 1/day **`🎁 Share Harvest Basket`** porch gift, and a clickable top-bar `♡` Standing modal + `Lumen` Standing card.
- **Elena Narrative Arc, Margin Notes & 4 Follow-Up Letters**: Grounded Elena’s backstory (software/botany friend who shrunk plant models onto 5W boards, caught between corporate legal pressure and online backlash while hiding Lumen quietly off-grid in sleep mode), added Elena’s handwritten margin notes to Lumen Tiers 1–3 and Refurbish Elena’s 3D Printer, added 3 priority tier-unlocked Lumen reaction chats, and added 4 non-interrupting handwritten follow-up letters from Elena (`✉ Elena` button on desktop + mobile banner, inline scrollable cream sheet on mobile, persisted permanently in the Journal across Eras).
- **Native `640×360` Interactive HD Pixel-Art Greenhouse** with 12 two-zone bays (`6` sunlit sill + `6` shaded mushroom rack), audited Left Power Corner (wall-mounted Solar Charge Controller + stacking Salvaged Battery Banks), exterior porch-post Solar E-Ink Air Display, hinged Roof Access Hatch & ladder, and live Lumen LED work expressions.
- **Matte-Black Portrait Field Tablet (`LUMEN-OS`)** hosting both the 6-tab Workshop Deck and in-game Lumen dialogues/milestones without shifting the greenhouse.
- **5 Physical Materials & Valley Co-Op Barter (`🪙 Co-Op Credits`)**: Added `🪵 Wood & Glass` and `🔋 Power Cells` alongside `⚙ Hardware`, `🔌 Simple Electronics`, and `💾 Circuit Boards` across specific bay, unit, Lumen, Co-Op, and upgrade recipes. Earn `🪙 Co-Op Credits` from Bench Pantry crop barter (`→ 🪙`), Neighbor Requests, and 3D-printed spares, and trade them 1-click in **♻️ Recycling & Co-Op** for exact parts (plus `4⚙→1🔋` / `4⚙→1🔌` / `3🔌→1💾` strip/refine).
- **Cozy 6-Step Guided First-Day Checklist**: Inline non-blocking Lumen checklist (`Rinse Glass → Harvest Bay → Sort Scrap → Build Bio-Strip → Process/Barter → Chat with Lumen`) with gentle button pulses and a 1-tap `Skip` option.
- **Physical Rainwater Cistern (`💧 80/100 L`), Unified Glass/Roof Rinse & Cozy Care Moments**: Added live `💧` water tracking in the top bar, **💧 Rainwater Cistern** card, and clickable exterior rain barrel on canvas (Lumen Tier 1 cuts tend water use by `35%`); linked glass/roof soot to both solar power and sunlit bay growth; added calm `60–90s` **Cozy Care Moments** (*Gutter Leaf Screen*, *Warm Vent Steam*, *Neighbor Salvage Drop*, *Clear Sky Sunbeam*) with Lumen Tier 2+ automatically handling routine gutter & vent checks.
- **Unified Timed Workshop Build Queue**: Outdoor units (`6–22s` each, ticking 1 at a time), Sunlit/Shaded Bay expansions (`8s` / `10s`), and Lumen’s 3 hardware tiers (`20s` / `35s` / `55s`) queue cleanly with live progress, Engineering assembly speed boost (`+4%/lvl`), offline completion, and 100%-refund `✕` cancellation.

### Fixed
- **Calm cozy pacing & crystal-clear resource visibility**: Grounded early progression (~2× slower chores at `4.5s`, leaner scrap hauls, `80 XP` for Eng Lv.2, `+14 ☘` starter harvests, `12–45s` unit build times, and modest Care Moment rewards); added a pinned 1-line **Material Stock Strip** inside `Build`/`Upgrades`/`Lumen` plus `(have X)` readouts on missing cost pills; unified tablet naming (**`Supplies`** / **`Recycling & Market`** vs **`🤝 Team Projects`**) to eliminate duplicate "Co-Op" labels.
- **Flush mobile app navigation & decluttered `Bench` split**: Split `Bench` cleanly into **`🌿 Bays`** and **`🧰 Supplies`** (2-pill toggle on desktop; full-width stacked supply cards inside the tablet; hidden redundant Bay Guide / post-harvest footer clutter). On mobile, anchored the uncropped `16:9` room flush under the Top Bar with your live **Greenhouse Care & Bays tray** filling the remaining screen (zero empty voids), kept ONE persistent matte-black bottom nav bar (**`Supplies` · `Lumen` · `Build` · `Upgr` · `Harm` · `Log`**), and constrained the slide-up sheet strictly between the Top Bar and bottom nav bar so resources stay sharp and readable at all times.
- **Consistency audit**: Unlocked `Roof Solar Panel` at Stage 1 (`scrubbed: 0`), renamed `Porch Chalkboard Logs` to `Open Neighborhood Logbook`, and standardized bay/unit terminology across UI and docs.

## [0.1.0-alpha] - 2026-12-28

First playable alpha release of **Sunseed**, packaged for **GitHub Pages** and **itch.io HTML5**.

### Added
- **13-beat interactive Prologue** with inline identity & custom pronoun setup, handwritten letter overlay, inspectable greenhouse intro, and **Skip Prologue ⏭**.
- **Living 16-bit greenhouse diorama** featuring **Lumen** (compact non-humanoid tabletop solar-deck rover), rising mug steam, fairy lights, animated maker tools, Solar 3D Printer, welcome mini-bot, and live weather-tinted sunbeams.
- **4 Smog Valley Restoration Eras** (*Mill Basin*, *Creek Locks*, *Quarry Ridge*, *Valley Commons*) with Harmony Seeds, permanent perks, and endless Season progression.
- **Greenhouse Bays & Crop Pantry** (`☘ Sprouts`, `🧪 Algae`, `🍄 Biochar`) with zero plant death, 1-click `→ 🌱` Bio-Processor, and earned Algae/Biochar blueprints.
- **Pure Physical Power Grid & Battery Bank (`Current / Max Wh`)** with gentle 3-minute Sun/Weather cycle (`Bright Sun 100%` → `Passing Clouds 55%` → `Warm Dusk 35%`), sun-independent Wind Looms, cozy auto-throttle at `0 Wh`, and regenerating Valley Scrap Pile.
- **Co-Op Workbench & Recipe Unlocks** (9 single-upgrade projects + repeatable *Neighbor Quick Fix*): *Salvaged Battery Packs* unlocks & wires your first `Salvaged Battery Bank` (`+150 Wh`), *Refurbish Elena’s 3D Printer* unlocks the CAD print queue (`−0.6W` live draw), and *Porch Tool Table* unlocks the `Community Recycling & Repair Bench` recipe.
- **Lumen Partnership & Upgrades**: Engineering XP (`Lv.1+`), Lumen’s self-recharging battery with **Sun-Nap** animation, 3 visible hardware upgrade tiers with agency toggles, and 3 AI focus modes.
- **Trust-gated community AI bots** and **16 pure roleplay Story Milestones** with balanced rewards.
- **Accessibility & portability**: Web Audio chimes toggle, Reduced Motion toggle, offline progress (up to 24h), base64 Export/Import saves, responsive desktop/mobile layout, and iframe-safe `localStorage` handling.
- **Release badge** (`Sunseed v0.1.0-alpha`) in the footer and updated itch.io / GitHub Pages documentation.
