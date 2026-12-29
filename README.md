# Sunseed

A cozy, hopeful, zero-build 16-bit solarpunk greenhouse & incremental game about healing **Smog Valley** alongside **Lumen** — a compact, open-source tabletop solar rover left behind in Elena’s glasshouse.

Designed to stay calm, accessible, and easy to host anywhere — including **GitHub Pages**, **itch.io HTML5**, or opened straight from disk with no server or build step.

**Live Web Build:** https://pink-kitsune-420.github.io/sunseed/

## Features (`v0.1.0-alpha`)

- **13-Beat Interactive Prologue & Story**: Open Elena’s letter, travel to her arched glasshouse above Smog Valley, inspect the workbench, and wake Lumen (with a **Skip Prologue ⏭** option once you’ve entered your identity).
- **Inclusive Identity & Pronoun Support**: Choose an optional name, gender (`Female`, `Male`, `Non-Binary`), and pronouns (`she/her`, `he/him`, `they/them`, or full **Custom** pronouns with verb conjugation) woven naturally throughout dialogue and Journal entries.
- **4 Smog Valley Restoration Eras**: Stay rooted in Elena’s greenhouse while clearing *Mill Basin*, *Creek Locks*, *Quarry Ridge*, and *Valley Commons*, carrying **Harmony Seeds** & permanent perks across *Season II+*.
- **Interactive `640×360` Modern HD Pixel-Art Greenhouse + Matte-Black Field Tablet**: Click sunlit sill bays (`6`), cool shaded mushroom rack bays (`6`), the wall-mounted Left Power Corner, the hinged Roof Access Hatch & ladder, the arched sky window, the Solar 3D Printer, or Lumen directly in the live room—framed beside a warm e-ink **LUMEN-OS Field Terminal** on desktop, or a room-first **Quick-Care Card + Slide-Up Tablet Drawer & Quick Tab Dock** on mobile.
- **Lumen Tabletop Solar Rover**: Self-recharging battery (`🔋 0–100%` with cozy **Sun-Nap** animation), 3 timed visible hardware upgrade tiers on the live canvas (*Wired Greenhouse Bus*, *Articulated Brass Tending Arm*, *Community Mesh Relay*), **On/Off toggles** for Auto-Water & Auto-Harvest, and 3 AI focus modes.
- **12 Two-Zone Greenhouse Bays & Crop Pantry**: Grow **`☘ Sprouts`** & **`🧪 Algae`** on the sunlit sill (`0..5`) and **`🍄 Biochar`** oyster mushrooms in the shaded lower cedar rack (`6..11`) — zero plant or algae death, dry bays simply pause — and process raw crops into **`🌱 Bio-Cultures`**.
- **5 Physical Materials, Valley Co-Op Barter & Timed Build Queue**: Sort mill salvage into **`🪵 Wood & Glass`**, **`⚙ Hardware`**, **`🔋 Power Cells`**, **`🔌 Simple Electronics`**, and **`💾 Circuit Boards`** — every bay, roof panel, battery bank, scrubber, and bot asks for the specific materials it’s built from. Earn **`🪙 Co-Op Credits`** via surplus crop barter (`→ 🪙`), Neighbor Requests, and 3D-printed spares to trade 1-click for exact materials in **♻️ Recycling & Co-Op** (alongside `4⚙→1🔋`, `4⚙→1🔌`, and `3🔌→1💾` strip/refine). Every outdoor unit, bay expansion, and Lumen hardware tier builds cleanly through the **Workshop Build Queue** (sped up by Engineering, continuing offline, with 100%-refund `✕` cancellation).
- **Physical Rainwater Cistern, Unified Roof/Glass Rinse & Cozy Care Moments**: Track **`💧 Water (Current / Max L)`** live in the top bar and exterior rain-barrel gauge (Lumen Tier 1 smart drip valves cut water use by `35%`). Soot dims both rooftop solar and interior sunlit bay growth until rinsed; occasional non-punishing **Cozy Care Moments** (*Gutter Leaf Screen*, *Warm Vent Steam*, *Neighbor Salvage Drop*, *Clear Sky Sunbeam*) break up the loop, with Lumen Tier 2+ automatically handling routine gutter & vent checks.
- **Pure Physical Power Grid & 3-Minute Sun/Weather Cycle**: Build everything from physical materials (`⚙/🔌/💾`, crops/`🌱`, `♡ Trust`). Your **Battery Bank (`Current / Max Wh`)** charges in **☀ Bright Sun (100%)** and buffers **⛅ Passing Clouds (55%)**, **🌇 Warm Dusk (35%)**, outdoor rigs, Deep Research, and **Solar 3D Prints** (`−0.6W`). Wind Looms stay steady through clouds and dusk!
- **Zero-FOMO Co-Op Workbench & Recipe Unlocks**: 9 single-upgrade Co-Op projects pairing your **Engineering** skill with Lumen’s analysis — including **`Salvaged Battery Packs`** (unlocks & wires your first `Salvaged Battery Bank`, `+150 Wh`), **`Refurbish Elena’s 3D Printer`** (mounts the animated Solar 3D Printer & CAD print queue), and **`Porch Tool Table`** (unlocks the `Community Recycling & Repair Bench` recipe).
- **Trust-Gated Community AI Bots**: Autonomous helper bots (*Dew-Drop Tender Bot*, *Micro-Grid Wind Loom*, *Civic Pollinator & Canopy Bot*) only launch once neighbors build enough `♡ Trust` to invite them in.
- **Pure Roleplay Story Milestones**: 16 balanced story milestones (both choices grant the same boost so you can respond purely as your character) plus offline progress (up to 24h), optional synthesized Web Audio chimes, Reduced Motion toggle, and base64 Export/Import saves.
- **Zero Dependencies & Privacy-First**: Pure HTML, CSS, and Vanilla JS. Zero tracking, zero cloud, zero build step, iframe-safe `localStorage` fallback.

## Play Locally

Open `index.html` in any modern web browser — no install or build required.

## Host on GitHub Pages

1. Push this repository to GitHub.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, pick `main` and `/ (root)`, and click **Save**.

## Upload to itch.io (HTML5)

1. Grab `sunseed-v0.1.0-alpha-itch.zip` (and `sunseed-itch-cover-630x500.png`) from the GitHub Releases page — or build it locally with:
   ```sh
   zip -r dist/sunseed-v0.1.0-alpha-itch.zip index.html styles.css LICENSE js/ assets/
   ```
2. On itch.io, create a new project with **Kind of project: HTML**.
3. Upload the `.zip` and check **This file will be played in the browser**.
4. Recommended embed settings:
   - **Viewport dimensions:** `1280 × 760` (or `Mobile friendly` enabled with fullscreen button)
   - **Enable fullscreen button:** Checked
   - **Mobile friendly:** Checked
5. Upload the `630×500` cover image, set genre to **Idle / Simulation**, and save/publish!

## License

MIT License — see [LICENSE](LICENSE).
