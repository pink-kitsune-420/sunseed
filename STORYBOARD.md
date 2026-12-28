# Sunseed — Storyboard & Ecological AI Design (`v3`)

A grounded, hopeful 16-bit solarpunk incremental game about a quiet restorer and **Lumen** — a 5-watt, open-source **Folding Solar-Wing Rover** — working together to heal polluted regions through small, transparent, community-owned ecological AI.

---

## 1. Character & Hardware Sheet: Lumen (Folding Solar-Wing Rover)

- **Silhouette**: Compact tabletop/garden rover built on small dark rubber treads so it sits cleanly on the workbench or rolls quietly along greenhouse paths.
- **No plants growing out of electronics** and **no vertical side ears**.
- **Power & Solar Geometry**:
  - **Two horizontal articulated deep-teal photovoltaic wings** mounted on top-back brass hinges.
  - Folded down cleanly against its flanks while resting/sleeping.
  - Unfolded wide and tilted toward the sunlight (MPPT sun-tracking) when charging or working.
- **Sensors & Privacy (by physical hardware)**:
  - One small brass **optical/particulate sensor lens** on the upper brow (dust, soil, moisture, pH calibration).
  - Dark-teal curved glass **pixel LED face screen** showing warm golden expressive eyes (`o o`, `^ ^`, `- -`) and soft peach blush.
  - **Zero cloud antenna, zero microphone, zero face-recognition camera** — every schematic sits open in plain sight on the workshop wall.
- **Power Budget**: ~5 watts of salvaged sunlight (less than a porch bulb).

---

## 2. 4-Panel Prologue Storyboard (New Game Opening)

| Panel | Title | Visual | Story Beat |
| --- | --- | --- | --- |
| **1** | *The Quiet Exit* | `assets/prologue-1.png` — Rain-slick blue-hour city bus stop; lone figure in an olive utility jacket with a canvas tool satchel; blurred neon billboard glare reflecting in puddles; warm early regional bus approaching. | Leaving a noisy place where building gentle things only got side-eyes or slammed doors. Quietly choosing somewhere slower to work with your hands. |
| **2** | *Smog Valley Road* | `assets/prologue-2.png` — Weed-cracked hillside road descending toward a hazy amber industrial valley; distant silent smokestacks; an overgrown arched glasshouse catching a single pale sunbeam. | The valley looks tired, not hopeless. Under compacted soot, the soil is still waiting for patient hands. |
| **3** | *Left Behind* | Live Hub Canvas (`sleeping` stage over `hub-polluted.png`) — Dim dusty workbench; the compact cream-and-brass rover with horizontal solar wings folded down; faint dimmed `- -` sleep eyes beside a pinned notebook page. | Elena's brief note: *"Guessing where lead hides in a whole valley takes ten years. Mapping it on five watts of sun takes an afternoon. Folks here got scared before I could explain. Please don't leave them in the dark."* |
| **4** | *First Light* | Live Hub Canvas (`waking` → `awake` stage) — Morning sunlight pours through the arched window onto the bench; the rover's horizontal solar wings unfold open toward the light and warm golden pixel eyes blink awake. | Lumen greets you softly, asks your **name, gender, and pronouns** in-character, and opens straight into the living Greenhouse Hub Room. |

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
  1. **☀ Sun-Track & Grid** — Unfolds solar wings toward sunlight & balances MPPT micro-grid input (`×1.45 Solar`, `×1.15 Scan speed`).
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
