# Sunseed — Storyboard & Ecological AI Design (`v3`)

A grounded, hopeful 16-bit solarpunk incremental game about a quiet restorer and **Lumen** — a compact, open-source **Solar-Deck Tabletop Rover** — working together to heal polluted regions through small, transparent, community-owned ecological AI.

---

## 1. Character & Hardware Sheet: Lumen (Compact Tabletop Solar Rover)

- **Silhouette**: Compact, non-humanoid boxy-cute tabletop rover on sturdy dark rubber treads so it sits solidly on the workbench or rolls quietly along greenhouse paths.
- **No humanoid neck/arms, no plants growing out of electronics, and no vertical ears.**
- **Power & Solar Geometry**:
  - **Realistic angled top deep-teal photovoltaic deck/canopy** mounted on twin articulated brass tilt struts right above the roof.
  - Lowered flat while resting/sleeping; raised and angled upward toward sunlight (MPPT sun-tracking) when charging or working.
- **Character Voice**: Gentle, earnest, and slightly literal (*Mosscap / Baymax* warmth) — calm, observant, sincere, and unhurried. Emotional scenes stay human and lived-in (zero defensive tech-spec disclaimers outside natural neighbor Q&A).
- **Sensors & Privacy (by physical hardware)**:
  - One small brass **optical/environmental sensor lens** on the upper-right chassis bevel — sees leaf health, soil, sunlight, and you by the bench (NOT blind!), while staying strictly offline and local.
  - Large curved dark-teal **pixel LED face screen** framed in brushed brass with warm golden expressive eyes (`o o`, `^ ^`, `- -`) and soft peach blush.
  - Why Lumen knows your work before seeing you: you and Elena were online research friends (notes & dew-sensor charts only), so Elena used to read `{their}` margin notes aloud to Lumen.
- **Power Budget**: ~5 watts of salvaged sunlight (less than a porch bulb).
- **Local + Frontier AI Bridge**: Everyday greenhouse care runs **local-first** (tiny offline leaf-and-soil vision nets + Lumen's compact local language model on salvaged boards). Sunseed respects **frontier AI** honestly too: big models unlocked the complex ecology, airflow, and enzyme-matching patterns first, and **distillation + clean renewable micro-grids** let those breakthroughs sharpen light local tools so communities do much more with less.

---

## 2. 12-Beat Opening Storyboard (About You → Elena → Lumen)

Opening with **About You** keeps the prologue spoiler-free and lets the story use your name and pronouns from the very first scene.

| Beat | Title | Visual | Story Beat |
| --- | --- | --- | --- |
| **0** | *About You* | `assets/prologue-2.png` + inline identity form (`▸ Begin Story`). | Optional name, gender, pronouns, and live sub-pronoun strip with a spoiler-free preview (zero mention of Lumen or Elena). |
| **1** | *Late Evening* | `assets/prologue-0a.png` — Rain-lit desk POV with soil-sensor breadboard, mini solar cell & tea mug (no envelope or key yet). | A tiny offline leaf-and-soil model runs on a salvaged board; you stopped sharing your AI work online a while back—too much heat, and you'd rather just build in peace. |
| **2** | *One Open Tab* | `assets/prologue-0a.png` | Introduces Elena — warm, scatterbrained, the one person who stayed excited about your solar charts (plus her peppermint-tea message). |
| **3** | *Four Days* | `assets/prologue-0b.png` — Sealed cream envelope & steaming tea mug (no key yet). | Four nights of silence, a gray offline dot, then a heavy cream envelope with something metallic shifting inside. |
| **4–5** | *Elena's Letter (p.1–2)* | Cream letter overlay over `assets/prologue-0.png` (antique brass key on tissue revealed) + 3 focused emotional choices. | Opening the envelope reveals the antique brass key; online threats pushed Elena to leave, with permission to use the Smog Valley greenhouse and a P.S. about *"the little one on the bench."* |
| **6** | *Dawn Bus* | `assets/prologue-1.png` — Rain-streaked bus window tray POV (zero human figure). | Watching streetlights thin out beside the paper tea cup, letter, and green-ribboned key. |
| **7** | *Ridge Path* | `assets/prologue-2.png` — First-person gravel path toward the glasshouse. | Mist over the valley, clover in cracked gravel, stone steps up to the arched glasshouse. |
| **8** | *Glasshouse* | Live Hub Canvas (`explore` stage) — Folded cloth with faint emerald glow + 3 sparkle spots (`mug`, `shelf`, `cloth`). | Optional cozy inspects of Elena's peppermint mug & shelf sketches, or lift the cloth to open the shutter. |
| **9–11** | *Waking, Recognition & Settling In* | Live Hub Canvas (`waking` → `awake`) + 2 gentle choices. | Lumen spots Elena's green ribbon, inches forward cautiously, recognizes `{name}` from the dew-sensor margin notes Elena read aloud, and hands into the `Bench` tab. |

---

## 3. Biome Transition Postcards & Ecological AI Roles

Each region shows a concrete, believable reason **human craft + tiny ecological AI** work better together than either alone:

1. **Smog Valley** (`hub-blooming.png`)
   - *Problem*: Soot and heavy metals collect in invisible wind-eddy traps and buried runoff seams. Guessing wastes years and kills seedlings.
   - *Lumen's Help*: Maps wind-eddy soot traps, matches oyster-mycelium strains to hydrocarbons & sunflowers to lead, trims model wattage down to ~5W.
2. **Rust Harbor** (`postcard-harbor.png` → `hub-harbor.png`)
   - *Problem*: Oil sheen and microplastic plumes shift constantly with wind and tide; crews miss them when rowing to yesterday's spot.
   - *Lumen's Help*: Forecasts tidal pinch points 30 minutes ahead so human skiffs intercept safely; models salinity & depth curves for kelp and mussel rafts.
3. **Ash Steppe** (`postcard-steppe.png` → `hub-steppe.png`)
   - *Problem*: Rare rain flashes off hardpan slopes in minutes; terraces dug slightly off-angle erode into gullies.
   - *Lumen's Help*: Calculates exact 12° micro-contour swales to soak rain underground and predicts frost-safe moisture windows for young orchards.
4. **Hollow Spire** (`postcard-spire.png` → `hub-spire.png`)
   - *Problem*: Concrete heat islands punish summer streets while older roofs have tight weight limits; residents are exhausted by invasive corporate AI.
   - *Lumen's Help*: Maps street-canyon thermal airflow & lightweight moss-box loads with **zero cameras/mics**, optimizes cream solar shade sails, and balances local micro-grid peak shaving.

---

## 4. Human + AI Gameplay Loop (`Bench` Tab)

- **What YOU do (`Gather & Tend`)**: Hands-on stewardship — collecting soil/water samples, weaving filter crates, digging swales, planting seedlings, and tending the bench. Every click gathers resources AND feeds real sample data into Lumen's Field Scan.
- **What LUMEN does (3 Switchable AI Focus Modes)**:
  1. **☀ Sun-Track & Grid** — Raises the top solar deck toward sunlight & balances MPPT micro-grid input (`×1.45 Solar`, `×1.15 Scan speed`).
  2. **🔬 Soil & Strain Model** — Runs 5W TinyML spatial mapping & bioremediation matching (`×1.40 Bio-Matter`, `×1.45 Scrubbing`).
  3. **📡 Open Telemetry** — Posts plain-language offline readings to the porch chalkboard (`×1.55 Trust`, `×1.15 Scrubbing`).
- **Lumen's Field Scans**: Quietly fills to 100% as you work. Clicking **Apply Finding** deploys a concrete biome insight (e.g., *North Culvert Wind-Trap Mapped*), giving a satisfying restoration burst and a gentle stacking local efficiency bonus.
- **Plant-Tending Micro-Bots**: Once unlocked, you and Lumen build **Dew-Drop Tender Bots** and eventually the **Autonomous Tender Guild** — milliwatt, camera-free open-source garden rovers that mist fragile sprouts at dawn and trim waste so the landscape recovers faster without draining the grid.

### Trust-Gated Community AI Bots (Consent & Belonging)

Autonomous bots are **never** deployed into a town uninvited. Human-tended structures (*Salvaged Solar Panel*, *Mycelium Air Filter*, *Rainwater Reed Bed*, *Open-Source Repair Bench*) unlock through restoration progress, while community AI helpers appear as friendly **Community Welcome previews** in the `Build` tab until the neighborhood reaches enough `♡ Trust` to invite them in:

- **Dew-Drop Tender Bot (`lumen_sensor`)** — Previewed at `200` scrubbed, **welcomed at `♡ 12 Trust`**. Roaming milliwatt garden micro-bot that waters fragile sprouts at dawn and checks soil moisture; kids paint little clovers on its shell, and one mini-bot visibly joins the workbench beside the terracotta pots.
- **Micro-Grid Wind Loom (`wind_loom`)** — Previewed at `4,500` scrubbed, **welcomed at `♡ 45 Trust`**. Quiet quilted turbines paired with Lumen’s load-balancer to grow clean power input and share surplus power with neighboring porches.
- **Civic Pollinator & Canopy Bot (`canopy_spire`)** — Previewed at `15,000` scrubbed, **welcomed at `♡ 110 Trust`**. A gentle fleet of milliwatt plant-tending bots accepted onto alley roofs and trellises, becoming a beloved part of the neighborhood.

Once a town welcomes a bot type, it stays welcomed in that biome even after you spend Trust (and resets gently on Journey Onward so every new community gives its own consent!).

---

## 5. Unified Game-Cabinet Layout

- **Slim Top Bar**: Brand & biome/season · inline resource counters (`☀ Solar`, `✦ Bio`, `♡ Trust`, `✿ Harmony`) · Sound / Identity / Settings.
- **Centerpiece 16:9 Screen**: Displays the 4-panel Prologue, Biome Postcards, or the living Greenhouse Hub Room with integrated slim restoration progress bar along the bottom bezel.
- **ONE Unified Bottom Deck**: Cleanly switches between **RPG Dialogue Mode** (during prologue, Lumen chats, and milestones) and the **5-tab Workshop Deck** (`Bench`, `Build`, `Upgrades`, `Harmony`, `Journal`) — zero scattered boxes.
