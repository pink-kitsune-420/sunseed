# Sunseed — Storyboard & Ecological AI Design (`v3`)

A grounded, hopeful 16-bit solarpunk incremental game about a quiet restorer and **Lumen** — a 5-watt, open-source **Folding Solar-Wing Rover** — working together to heal polluted regions through small, transparent, community-owned ecological AI.

---

## 1. Character & Hardware Sheet: Lumen (Compact Tabletop Solar Rover)

- **Silhouette**: Compact, non-humanoid boxy-cute tabletop rover on sturdy dark rubber treads so it sits solidly on the workbench or rolls quietly along greenhouse paths.
- **No humanoid neck/arms, no plants growing out of electronics, and no vertical ears.**
- **Power & Solar Geometry**:
  - **Realistic angled top deep-teal photovoltaic deck/canopy** mounted on twin articulated brass tilt struts right above the roof.
  - Lowered flat while resting/sleeping; raised and angled upward toward sunlight (MPPT sun-tracking) when charging or working.
- **Sensors & Privacy (by physical hardware)**:
  - One small brass **optical/particulate sensor lens** on the upper-right chassis bevel (dust, soil, moisture, pH calibration).
  - Large curved dark-teal **pixel LED face screen** framed in brushed brass with warm golden expressive eyes (`o o`, `^ ^`, `- -`) and soft peach blush.
  - **Zero cloud antenna, zero microphone, zero face-recognition camera** — every schematic sits open in plain sight on the workshop wall.
- **Power Budget**: ~5 watts of salvaged sunlight (less than a porch bulb).

---

## 2. 4-Panel First-Person Prologue Storyboard (Gender-Neutral POV)

For two quiet years, you and **Elena** traded 5-watt circuit notes on a tiny open-source makers' thread. When she posted a short demo of her soil-mapping rover online, her inbox flooded with escalating harassment and threats. Rattled and unsafe, she deleted her accounts and privately transferred her **$1/year community land-trust caretaker lease** and brass key to *you* — the one friend she trusted — before moving quietly east. The Prologue stays quiet and atmospheric; you discover the full story organically in a Workbench Chat with Lumen.

| Panel | Title | Visual | Story Beat |
| --- | --- | --- | --- |
| **1** | *The Brass Key* | `assets/prologue-1.png` — First-person dawn bus window POV (zero human figure); Elena's leaf-sealed cream letter, `$1/yr` land-trust lease slip, brass key on a sage ribbon, and travel mug. | Quiet departure on the early bus; just the lease transfer and a faded green ribbon. |
| **2** | *Smog Valley Path* | `assets/prologue-2.png` — Pure first-person gravel path overlooking hazy Smog Valley toward the sunlit arched glasshouse (zero human figure). | Elena's accounts went dark three days after her last message; one folded line: *"Don't feel like you have to stay."* |
| **3** | *Left Behind* | Live Hub Canvas (`sleeping` stage over `hub-polluted.png`) — Cold cedar, damp glass, silent benches, compact tabletop rover resting with its top solar deck lowered flat. | Opening the shutter quietly after the key sticks once in the lock. |
| **4** | *First Light* | Live Hub Canvas (`waking` → `awake` stage) — Morning sunlight pours onto the bench; the rover's top solar deck tilts up toward the sun and warm golden pixel eyes blink awake. | Lumen recognizes Elena's ribbon, gently asks your **name, gender, and pronouns** inline, and opens straight into the living Greenhouse Hub Room. |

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
