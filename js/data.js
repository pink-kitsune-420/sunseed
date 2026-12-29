(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  // 4 Smog Valley Restoration Eras (IDs kept for save & milestone compatibility)
  var BIOMES = [
    {
      id: 'smog_valley',
      name: 'Smog Valley · Mill Basin',
      eraLabel: 'Era I · Mill Basin',
      shortName: 'Era I',
      subtitle: 'Elena’s glasshouse · Old factory basin',
      goal: 6500000,
      baseSeeds: 3,
      aiProblem: 'Soot & heavy metals settle in wind-eddy traps and buried runoff seams; guessing kills seedlings.',
      aiRole: 'Distilled leaf-and-soil models map invisible hotspots & keep roof power efficient on ~5W.',
      stages: [
        'Heavy Smog · Mill Basin',
        'Thinning Haze · First moss returning',
        'Filtered Light · Valley filters humming',
        'Clear Basin · Meadows & wind looms'
      ],
      palette: {
        accent: '#2e8459',
        accentStrong: '#1f6140',
        accentSoft: '#d2edd9'
      },
      blurb: 'Smog hangs low over the old mill basin outside Elena’s glasshouse. A quiet solar-deck rover waits beside the workbench.'
    },
    {
      id: 'rust_harbor',
      name: 'Smog Valley · Creek Locks',
      eraLabel: 'Era II · Creek Locks',
      shortName: 'Era II',
      subtitle: 'Downriver canal locks · Old boathouse reach',
      goal: 16000000,
      baseSeeds: 5,
      aiProblem: 'Oil sheen and runoff plumes shift with every storm surge down the creek locks.',
      aiRole: 'Local tide-curve forecasts warn crews ahead of time so straw booms land in the right bend.',
      stages: [
        'Iridescent Runoff · Quiet locks',
        'Booms Deployed · Creek clearing',
        'Reed & Kelp Beds · Herons circling back',
        'Clear Basin · Bright water & wooden skiffs'
      ],
      palette: {
        accent: '#2b7d8a',
        accentStrong: '#1b5a64',
        accentSoft: '#d5edf0'
      },
      blurb: 'Downstream from Elena’s hill, salt fog and oil sheen linger along the old canal locks. Dockworkers watch closely to see if your small solar tools truly help.'
    },
    {
      id: 'ash_steppe',
      name: 'Smog Valley · Quarry Ridge',
      eraLabel: 'Era III · Quarry Ridge',
      shortName: 'Era III',
      subtitle: 'Upper valley slopes · Cracked cisterns',
      goal: 38000000,
      baseSeeds: 8,
      aiProblem: 'Rare rain rushes straight off the mined quarry slopes; off-angle terraces erode into gullies.',
      aiRole: 'Slope-contour readings align 12° stone swales & frost-safe planting windows for saplings.',
      stages: [
        'Dry Quarry · Silent ridge',
        'Cisterns Sealed · First terraces dug',
        'Dew Catchers · Saplings taking root',
        'Sunlit Orchards · Clear aquifers & bees'
      ],
      palette: {
        accent: '#6f8536',
        accentStrong: '#4f6122',
        accentSoft: '#e6eed0'
      },
      blurb: 'Above the glasshouse lie chalky quarry benches left by old mining crews. Out here the sky opens wide over the valley.'
    },
    {
      id: 'hollow_spire',
      name: 'Smog Valley · Valley Commons',
      eraLabel: 'Era IV · Valley Commons',
      shortName: 'Era IV',
      subtitle: 'Old mill towers · Rooftop commons',
      goal: 85000000,
      baseSeeds: 12,
      aiProblem: 'Brick & concrete towers trap brutal summer glare while older roofs have strict weight limits.',
      aiRole: 'Offline thermal airflow strips angle shade sails & balance neighborhood micro-grids cleanly.',
      stages: [
        'Heat Mirage · Brick & glare',
        'Shade Sails · First rooftop planters',
        'Sky Terraces · Swifts returning',
        'Living Valley · Gardens across the skyline'
      ],
      palette: {
        accent: '#3e7878',
        accentStrong: '#285252',
        accentSoft: '#d5eae9'
      },
      blurb: 'Downtown across the valley bridge, tired neighbors are wary of loud corporate AI. Lumen stays quiet, offline, and open on a porch chalkboard.'
    }
  ];

  // Greenhouse Bench Bio-Systems (cozy & forgiving — zero plant or algae death!)
  var CROPS = [
    {
      id: 'clover',
      name: 'Clover & Sunflowers',
      shortName: 'Sprouts',
      icon: '☘',
      cropKey: 'sprouts',
      bioRatio: 1,
      growSec: 90,
      drainPerSec: 0.36,
      meterIcon: '💧',
      meterLabel: 'Water',
      actionVerb: '💧 Water',
      yield: { sprouts: 24, trust: 2.0 },
      scrubPerSec: 0,
      unlockStage: 0,
      unlockCost: null,
      unlockTitle: null,
      unlockDesc: null,
      guideLabel: '☘ Sprouts: +24 ☘ & +2 ♡ (~90s) · 1→1 🌱',
      desc: 'Native sprouts & blooms (~90s) · +24 ☘ & +2 ♡'
    },
    {
      id: 'algae',
      name: 'Algae Photobioreactor',
      shortName: 'Algae',
      icon: '🧪',
      cropKey: 'algae',
      bioRatio: 2,
      growSec: 150,
      drainPerSec: 0.34,
      meterIcon: '⚖',
      meterLabel: 'pH/Light',
      actionVerb: '⚖ Balance',
      yield: { algae: 24, scrub: 18 },
      scrubPerSec: 0.35,
      unlockStage: 2,
      unlockCost: { solar: 45, bio: 30, parts: 10 },
      unlockTitle: '🧪 Algae Photobioreactor Blueprint',
      unlockDesc: 'Bubbling glass algae tube that scrubs CO₂ live while growing 🧪 Algae (1→2 🌱). Also unlocks the Algae & Reed Bio-Basin in Build!',
      guideLabel: '🧪 Algae: +24 🧪 & clears CO₂ (~2.5m) · 1→2 🌱',
      desc: 'Bubbling glass algae tube (~2.5m) · +24 🧪 & scrubs CO₂ live!'
    },
    {
      id: 'mycelium',
      name: 'Mycelium Biochar Tray',
      shortName: 'Biochar',
      icon: '🍄',
      cropKey: 'biochar',
      bioRatio: 3,
      growSec: 180,
      drainPerSec: 0.32,
      meterIcon: '💧',
      meterLabel: 'Humidity',
      actionVerb: '💧 Mist',
      yield: { biochar: 26 },
      scrubPerSec: 0,
      unlockStage: 3,
      unlockCost: { solar: 140, bio: 85, parts: 24 },
      unlockTitle: '🍄 Mycelium Biochar Blueprint',
      unlockDesc: 'Charcoal & oyster-mushroom tray growing 🍄 Biochar (1→3 🌱). Also unlocks the Solar Biochar & Mycelium Scrubber in Build!',
      guideLabel: '🍄 Biochar: +26 🍄 (~3m) · 1→3 🌱',
      desc: 'Carbon & spore filter cartridges (~3m) · +26 🍄 for scrubbers'
    }
  ];

  // Cost in Salvaged Parts (⚙) for bench bays 0..5 (bays 0..1 start unlocked)
  var PLANTER_SLOT_COSTS = [0, 0, 10, 22, 46, 85];

  // 3 Visible Milestone Hardware Upgrades for Lumen (built right on the Bench!)
  var LUMEN_TIERS = [
    {
      tier: 1,
      id: 'wired_bus',
      name: 'Wired Greenhouse Bus',
      shortName: 'Wired Bus',
      stepLabel: '1. Auto-Water',
      reqEngLevel: 2,
      cost: { solar: 35, parts: 12 },
      effectLabel: 'Auto-waters bays · −15% ⚡ draw · Auto-Process Pantry',
      desc: 'Connects Lumen to drip valves & pantry composter—auto-waters bays, trims power draw by 15%, and unlocks Auto-Process Surplus.'
    },
    {
      tier: 2,
      id: 'brass_arm',
      name: 'Articulated Brass Tending Arm',
      shortName: 'Brass Arm',
      stepLabel: '2. Brass Arm',
      reqEngLevel: 3,
      cost: { solar: 180, bio: 90, parts: 38 },
      effectLabel: 'Auto-harvests & resets bays · ×1.6 yield',
      desc: 'Mounts a delicate brass tending arm so Lumen harvests & resets ripe bays automatically (×1.6 yield).'
    },
    {
      tier: 3,
      id: 'mesh_relay',
      name: 'Community Mesh Relay',
      shortName: 'Mesh Relay',
      stepLabel: '3. Auto-Wash & Bots',
      reqEngLevel: 5,
      cost: { solar: 750, bio: 380, parts: 110, trust: 20 },
      effectLabel: 'Auto-washes roof panels (100%) · ×1.5 Bots & ×1.35 ♡',
      desc: 'Automates rainwater roof-panel washing (stays 100%) and boosts all invited community bots & Trust.'
    }
  ];

  // 8 Curated Human+AI Co-Op Engineering Projects & Neighbor Requests
  var COOP_PROJECTS = [
    {
      id: 'mrs_chen_cistern',
      badge: 'Neighbor Request',
      title: 'Mrs. Chen’s Sooty Cistern',
      prompt: 'Ash from the old mill stack settled in Mrs. Chen’s rainwater barrel. Lumen can map flow rate while you rig a simple filter.',
      minEng: 1,
      minTier: 0,
      analyzeSec: 5,
      craftSec: 4,
      lumenEnergyCost: 6,
      lumenFinding: '“Flow peaks right after light drizzle. Sand + charcoal clears the grit; an overflow baffle keeps the barrel gentle on her porch steps.”',
      choices: [
        {
          label: 'Build a charcoal + gravel screen sleeve',
          rewardText: '+28 Eng XP · +6 ♡ · +10 ⚙ · +6% Smog clear',
          engXp: 28,
          rewards: { trust: 6, parts: 10 },
          permBuff: { scrubMult: 1.06 },
          journal: 'Fitted a washable gravel-and-charcoal sleeve on Mrs. Chen’s rainwater cistern.'
        },
        {
          label: 'Print a plain-paper cleaning guide for the block',
          rewardText: '+28 Eng XP · +10 ♡ · +8% Trust gain',
          engXp: 28,
          rewards: { trust: 10, bio: 6 },
          permBuff: { trustMult: 1.08 },
          journal: 'Shared the rainwater filter sketch across the street over warm ginger tea.'
        }
      ]
    },
    {
      id: 'porch_chalkboard',
      badge: 'Co-Op Design',
      title: 'Porch Air-Quality Chalkboard',
      prompt: 'Neighbors passing the lane wonder what the little sensor box actually measures. Design a clear porch display together.',
      minEng: 1,
      minTier: 0,
      analyzeSec: 5,
      craftSec: 4,
      lumenEnergyCost: 6,
      lumenFinding: '“I can compress twenty-four hours of haze readings into three plain chalk marks—and zero wireless broadcasts.”',
      choices: [
        {
          label: 'Carve a sliding wooden air-clarity arrow',
          rewardText: '+30 Eng XP · +8 ♡ · +12 ⚙ · +8% Trust gain',
          engXp: 30,
          rewards: { trust: 8, parts: 12 },
          permBuff: { trustMult: 1.08 },
          journal: 'Hung a carved wooden air-clarity dial right on Elena’s front porch post.'
        },
        {
          label: 'Paint a solar wattage + daylight comparison chart',
          rewardText: '+30 Eng XP · +30 ⚡ · +8% Solar output',
          engXp: 30,
          rewards: { solar: 30, trust: 5 },
          permBuff: { solarMult: 1.08 },
          journal: 'Set up an open porch chart comparing midday sun vs. our tiny 5W board.'
        }
      ]
    },
    {
      id: 'salvage_battery_pack',
      badge: 'Co-Op Design',
      title: 'Salvaged Cell Battery Refurb',
      prompt: 'A crate of mixed laptop cells turned up near the old depot. Lumen can sort safe voltage curves while you solder the harness.',
      minEng: 2,
      minTier: 0,
      analyzeSec: 5,
      craftSec: 4,
      lumenEnergyCost: 6,
      lumenFinding: '“Fourteen cells still hold steady charge under gentle load. Pairing matched packs cuts heat loss significantly.”',
      choices: [
        {
          label: 'Wire a low-loss greenhouse buffer pack',
          rewardText: '+34 Eng XP · +45 ⚡ · −4% ⚡ draw',
          engXp: 34,
          rewards: { solar: 45, parts: 8 },
          permBuff: { powerUseMult: 0.96 },
          journal: 'Refurbished matched salvaged cells into a cool-running greenhouse buffer pack.'
        },
        {
          label: 'Donate two lantern packs to the evening bus stop',
          rewardText: '+34 Eng XP · +10 ♡ · +10% Recycling haul',
          engXp: 34,
          rewards: { trust: 10, parts: 12 },
          permBuff: { salvageMult: 1.10 },
          journal: 'Shared two refurbished solar lanterns with folks waiting at the dusk bus stop.'
        }
      ]
    },
    {
      id: 'algae_light_curve',
      badge: 'Co-Op Design',
      title: 'Low-Watt Algae Light Curve',
      prompt: 'Overcast mornings slow down bubbling algae tubes. Let Lumen model pulsed daylight timing while you mount the mirror strip.',
      minEng: 2,
      minTier: 1,
      analyzeSec: 5,
      craftSec: 4,
      lumenEnergyCost: 6,
      lumenFinding: '“Brief dark pauses let algae cells reset their reaction centers—so pulsing scrap LEDs yields more growth on less power.”',
      choices: [
        {
          label: 'Angle foil reflectors for dense culture growth',
          rewardText: '+38 Eng XP · +18 🌱 · +10% Bay yield',
          engXp: 38,
          rewards: { bio: 18, solar: 20 },
          permBuff: { planterYieldMult: 1.10 },
          journal: 'Tuned pulsed LED timing and foil reflectors across the glasshouse bays.'
        },
        {
          label: 'Lower duty-cycle to trim greenhouse wattage',
          rewardText: '+38 Eng XP · +35 ⚡ · −4% ⚡ draw',
          engXp: 38,
          rewards: { solar: 35, bio: 10 },
          permBuff: { powerUseMult: 0.96 },
          journal: 'Cut algae lighting draw while holding steady CO₂ scrubbing through clouds.'
        }
      ]
    },
    {
      id: 'creek_silt_probe',
      badge: 'Neighbor Request',
      title: 'Old Mill Creek Silt Sensor',
      prompt: 'A fisherman down the lock road noticed muddy surges after short rains. Help him spot runoff early without installing cameras.',
      minEng: 3,
      minTier: 1,
      analyzeSec: 5,
      craftSec: 4,
      lumenEnergyCost: 6,
      lumenFinding: '“A single optical turbidity bead inside a bamboo float tracks silt depth cleanly—no video, just a simple chalk flag.”',
      choices: [
        {
          label: 'Anchor the bamboo float upstream of the reeds',
          rewardText: '+42 Eng XP · +24 🌱 · +6% Smog clear',
          engXp: 42,
          rewards: { bio: 24, trust: 8 },
          permBuff: { scrubMult: 1.06 },
          journal: 'Launched a camera-free bamboo silt float upstream of the creek lock reeds.'
        },
        {
          label: 'Teach the lock-keeper how to recalibrate it',
          rewardText: '+42 Eng XP · +12 ♡ · +8% Bio output',
          engXp: 42,
          rewards: { trust: 12, parts: 16 },
          permBuff: { bioMult: 1.08 },
          journal: 'Walked the lock-keeper through calibrating our bamboo silt probe by hand.'
        }
      ]
    },
    {
      id: 'tool_library_bench',
      badge: 'Neighbor Request',
      title: 'Weekend Neighborhood Tool Library',
      prompt: 'People have broken kettles, loose lamp switches, and nowhere warm to fix them. Plan a shared pegboard with Lumen.',
      minEng: 3,
      minTier: 1,
      analyzeSec: 5,
      craftSec: 4,
      lumenEnergyCost: 6,
      lumenFinding: '“Grouping screwdrivers, solder tips, and multimeter cards by fix-type cuts repair time almost in half.”',
      choices: [
        {
          label: 'Sort reclaimed hardware bins for faster builds',
          rewardText: '+44 Eng XP · +26 ⚙ · +10% Recycling haul',
          engXp: 44,
          rewards: { parts: 26, trust: 8 },
          permBuff: { salvageMult: 1.10 },
          journal: 'Labeled every reclaimed screw and board bin for the neighborhood tool library.'
        },
        {
          label: 'Set up a cozy kettle & repair-note table',
          rewardText: '+44 Eng XP · +14 ♡ · +8% Trust gain',
          engXp: 44,
          rewards: { trust: 14, bio: 20 },
          permBuff: { trustMult: 1.08 },
          journal: 'Opened the porch tool table with herbal tea and handwritten fix cards.'
        }
      ]
    },
    {
      id: 'schoolhouse_seed_kit',
      badge: 'Neighbor Request',
      title: 'Schoolhouse Window-Box Seed Kit',
      prompt: 'A teacher across the valley bridge asked for easy, soot-hardy windowsill planters her class can monitor without tablets.',
      minEng: 4,
      minTier: 2,
      analyzeSec: 5,
      craftSec: 4,
      lumenEnergyCost: 6,
      lumenFinding: '“Pairing dwarf sunflowers with clover keeps soil cool, while a colored wooden dipstick shows moisture at a glance.”',
      choices: [
        {
          label: 'Pack heirloom seed envelopes & painted dipsticks',
          rewardText: '+50 Eng XP · +32 🌱 · +10% Bay yield',
          engXp: 50,
          rewards: { bio: 32, trust: 12 },
          permBuff: { planterYieldMult: 1.10 },
          journal: 'Delivered cedar seed kits and painted wooden moisture sticks to the schoolhouse.'
        },
        {
          label: 'Sketch a sunny classroom micro-filter poster',
          rewardText: '+50 Eng XP · +16 ♡ · +6% Smog clear',
          engXp: 50,
          rewards: { trust: 16, parts: 22 },
          permBuff: { scrubMult: 1.06 },
          journal: 'Left bright chalk-style filter posters for the schoolhouse window garden.'
        }
      ]
    },
    {
      id: 'wind_loom_dampers',
      badge: 'Co-Op Design',
      title: 'Quiet Wind-Loom Acoustic Dampers',
      prompt: 'Evening gusts make the quilted turbines hum louder than needed. Combine Lumen’s vibration readings with soft felt shims.',
      minEng: 4,
      minTier: 2,
      analyzeSec: 5,
      craftSec: 4,
      lumenEnergyCost: 6,
      lumenFinding: '“Two tiny recycled cork rings under the upper mast drop the resonance peak by nearly half during steady breezes.”',
      choices: [
        {
          label: 'Tune mast tension for higher clean output',
          rewardText: '+55 Eng XP · +80 ⚡ · +8% Solar/Wind',
          engXp: 55,
          rewards: { solar: 80, parts: 18 },
          permBuff: { solarMult: 1.08 },
          journal: 'Balanced the wind-loom masts with recycled cork rings for smoother clean power.'
        },
        {
          label: 'Cut bearing drag & standby power draw',
          rewardText: '+55 Eng XP · +50 ⚡ · −4% ⚡ draw',
          engXp: 55,
          rewards: { solar: 50, bio: 28 },
          permBuff: { powerUseMult: 0.96 },
          journal: 'Quietly hushed the evening turbines while trimming valley standby draw.'
        }
      ]
    }
  ];

  // 3 Grounded Ecological AI Focus Modes for Lumen (Tabletop Solar-Deck Rover)
  var LUMEN_MODES = [
    {
      id: 'sun_track',
      name: 'More Power',
      shortName: 'More Power',
      icon: '☀',
      desc: 'Lumen tilts its solar deck and balances rooftop power so your battery charges faster.',
      effectLabel: '+45% ⚡ · +15% Bay speed',
      solarMult: 1.45,
      bioMult: 1.0,
      trustMult: 1.0,
      scrubMult: 1.0,
      planterSpeedMult: 1.15
    },
    {
      id: 'soil_model',
      name: 'Faster Cleanup',
      shortName: 'Faster Cleanup',
      icon: '🌿',
      desc: 'Lumen focuses on valley smog models and bio-strains to clear air and grow cultures faster.',
      effectLabel: '+45% Clear · +40% 🌱',
      solarMult: 1.0,
      bioMult: 1.40,
      trustMult: 1.0,
      scrubMult: 1.45,
      scanMult: 1.0
    },
    {
      id: 'telemetry',
      name: 'Neighbor Trust',
      shortName: 'Neighbor Trust',
      icon: '♡',
      desc: 'Lumen posts plain daily air and power readings on the porch board to earn community trust.',
      effectLabel: '+55% ♡ · +15% Clear',
      solarMult: 1.0,
      bioMult: 1.0,
      trustMult: 1.55,
      scrubMult: 1.15,
      scanMult: 1.0
    }
  ];

  // 4 One-Time Site Discoveries per Era (~2 min each), each with a 2-option tactical choice!
  var SCAN_FINDINGS = {
    smog_valley: [
      {
        id: 'sv_culvert',
        title: 'North Culvert Wind-Trap',
        detail: 'Low leeward eddy collects heavy ash along the old culvert wall.',
        summary: '“I finished mapping the air currents around the north culvert. Soot settles in one quiet pocket before reaching the road—how would you like to use this?”',
        choices: [
          {
            label: 'Shift extra mycelium crates into the wind-trap',
            rewardText: '×1.35 Mycelium Air Filters & +10% Smog clear',
            buff: { scrubMult: 1.1, unitMult: { mycelium_filter: 1.35 } },
            journal: 'Positioned mycelium crates in the north culvert eddy for faster ash capture.'
          },
          {
            label: 'Pin the wind map openly on the valley porch board',
            rewardText: '+30% Trust gain & +10% Bio-Cultures',
            buff: { trustMult: 1.3, bioMult: 1.1 },
            journal: 'Shared the culvert soot-eddy map openly so neighbors could steer walks around it.'
          }
        ]
      },
      {
        id: 'sv_strain',
        title: 'Oyster Mycelium Strain Match',
        detail: 'Distilled enzyme weights matched local spawn to basin hydrocarbons.',
        summary: '“Our distilled enzyme model found a local oyster strain that handles old mill residue cleanly without solvents. Where should we focus it?”',
        choices: [
          {
            label: 'Propagate denser spore trays on the bench',
            rewardText: '+30% Bio-Cultures & +15% Smog clear',
            buff: { bioMult: 1.3, scrubMult: 1.15 },
            journal: 'Started propagating the matched local oyster strain for valley filters.'
          },
          {
            label: 'Print a plain-paper spawn recipe for gardeners',
            rewardText: '+35% Trust gain & +15% Filter output',
            buff: { trustMult: 1.35, unitMult: { mycelium_filter: 1.15 } },
            journal: 'Passed out simple oyster-spawn sheets to curious neighbors down the hill.'
          }
        ]
      },
      {
        id: 'sv_trim',
        title: 'Low-Watt Model Trim',
        detail: 'Pruning unused weights frees headroom on salvaged solar boards.',
        summary: '“I pruned the unused branches from our sensor net. We have spare daylight margin on the battery now.”',
        choices: [
          {
            label: 'Tune MPPT controllers for overcast morning light',
            rewardText: '+35% Solar Battery charge',
            buff: { solarMult: 1.35 },
            journal: 'Put the pruned power margin toward better overcast solar harvesting.'
          },
          {
            label: 'Route extra battery steadiness to valley reed beds',
            rewardText: '×1.35 Rainwater Reed Beds & +12% Smog clear',
            buff: { scrubMult: 1.12, unitMult: { reed_bed: 1.35 } },
            journal: 'Shared spare low-watt capacity with the valley reed-bed pumps.'
          }
        ]
      },
      {
        id: 'sv_seam',
        title: 'Sunflower & Mustard Seam',
        detail: 'Conductivity probes flagged a buried runoff seam ready for phytoremediation.',
        summary: '“Soil probes traced a narrow strip of old metal runoff beneath the gravel. Sunflowers and wild mustard can pull it out slowly.”',
        choices: [
          {
            label: 'Seed the whole seam before the next warm rain',
            rewardText: '+25% All Smog clearing',
            buff: { scrubMult: 1.25 },
            journal: 'Seeded the buried runoff seam with native mustard and sunflowers.'
          },
          {
            label: 'Invite townsfolk for a quiet Saturday planting',
            rewardText: '+35% Trust gain & +15% Bio-Cultures',
            buff: { trustMult: 1.35, bioMult: 1.15 },
            journal: 'Planted the sunflower seam alongside neighbors carrying folding stools and tea.'
          }
        ]
      }
    ],
    rust_harbor: [
      {
        id: 'rh_pinch',
        title: 'Tidal Pinch Point Forecast',
        detail: 'East lock current gathers oil sheen 25 minutes before slack tide.',
        summary: '“The creek bend pinches drift oil toward the east pier twenty-five minutes ahead of slack tide. How should we coordinate?”',
        choices: [
          {
            label: 'Radio exact drop windows to the straw-boom crews',
            rewardText: '+25% All Smog clearing',
            buff: { scrubMult: 1.25 },
            journal: 'Guided creek crews cleanly into the east-pier pinch window.'
          },
          {
            label: 'Post plain chalkboard tide cards beside the drydock',
            rewardText: '+35% Trust gain & +15% Solar',
            buff: { trustMult: 1.35, solarMult: 1.15 },
            journal: 'Left chalk tide cards out so every boat could read the forecast without apps.'
          }
        ]
      },
      {
        id: 'rh_kelp',
        title: 'Sheltered Kelp Depth Curve',
        detail: 'Cooler eddy shelves anchor native reeds and freshwater kelp faster.',
        summary: '“Salinity and depth readings lined up along a sheltered shelf by lock two—ideal for new reed and kelp rafts.”',
        choices: [
          {
            label: 'Anchor extra rafts along the cool shelf',
            rewardText: '×1.40 Reed Beds & +20% Bio-Cultures',
            buff: { bioMult: 1.2, unitMult: { reed_bed: 1.4 } },
            journal: 'Anchored new reed and kelp rafts along the sheltered creek shelf.'
          },
          {
            label: 'Share the depth curve with local dock mechanics',
            rewardText: '+30% Trust gain & ×1.25 Repair Benches',
            buff: { trustMult: 1.3, unitMult: { repair_bench: 1.25 } },
            journal: 'Co-wrote the creek depth log with Nadia and the dock mechanics.'
          }
        ]
      },
      {
        id: 'rh_sleep',
        title: 'Fog-Safe Buoy Sleep Cycle',
        detail: 'Pausing buoy checks between tides stretches battery through fog.',
        summary: '“When dense creek fog lasts three days, napping the buoys between tide turns preserves almost half their charge.”',
        choices: [
          {
            label: 'Roll out the sleep firmware to every solar rig',
            rewardText: '+35% Solar Battery charge',
            buff: { solarMult: 1.35 },
            journal: 'Saved foggy-morning charge across the creek solar network.'
          },
          {
            label: 'Share spare charge with nearby Dew-Drop Tender Bots',
            rewardText: '×1.35 Tender Bots & +12% Smog clear',
            buff: { scrubMult: 1.12, unitMult: { lumen_sensor: 1.35 } },
            journal: 'Kept the dockside garden bots misty through three gray days.'
          }
        ]
      },
      {
        id: 'rh_reeds',
        title: 'Heron Nest Buffer Alignment',
        detail: 'Wave-angle logs pinpoint where straw mats shelter nesting reeds.',
        summary: '“Wakes from the lock gates clip one quiet patch where herons tried nesting last spring. A curved straw buffer calms it.”',
        choices: [
          {
            label: 'Weave dense reed buffers along the outer curve',
            rewardText: '+25% Bio-Cultures & +15% Smog clear',
            buff: { bioMult: 1.25, scrubMult: 1.15 },
            journal: 'Built calm straw wave-breakers around the nesting reeds.'
          },
          {
            label: 'Mark a quiet boat lane with painted wooden buoys',
            rewardText: '+40% Trust gain',
            buff: { trustMult: 1.4 },
            journal: 'Boaters adopted the gentle painted lane around the heron corner.'
          }
        ]
      }
    ],
    ash_steppe: [
      {
        id: 'as_swale',
        title: '12° Contour Swale Line',
        detail: 'Tilt math aligns stone terraces so rare rain soaks straight down.',
        summary: '“Slope readings point to a 12-degree contour curve across the quarry bench. Rain will soak gently instead of carving gullies.”',
        choices: [
          {
            label: 'Lay heavy stone checks along the full curve',
            rewardText: '+25% All Smog clearing',
            buff: { scrubMult: 1.25 },
            journal: 'Set the first stone check-dams along Lumen’s 12° quarry contour.'
          },
          {
            label: 'Check the contour line alongside Elder Samira',
            rewardText: '+35% Trust gain & +15% Bio-Cultures',
            buff: { trustMult: 1.35, bioMult: 1.15 },
            journal: 'Matched Lumen’s slope lines against Elder Samira’s family cistern notes.'
          }
        ]
      },
      {
        id: 'as_dew',
        title: 'Pre-Dawn Dew Cloth Peak',
        detail: 'Humidity timing catches clean morning water on shaded mesh.',
        summary: '“Air cools fastest just before sunrise along the north rim. Hanging shade cloth at that angle doubles clean dew yield.”',
        choices: [
          {
            label: 'Route extra dew straight to valley nursery trays',
            rewardText: '+35% Bio-Cultures',
            buff: { bioMult: 1.35 },
            journal: 'Piped clean pre-dawn dew into the quarry sapling trays.'
          },
          {
            label: 'Use the rinse water to keep ridge panels spotless',
            rewardText: '+35% Solar Battery charge',
            buff: { solarMult: 1.35 },
            journal: 'Kept the ridge solar glass clear with captured dawn dew.'
          }
        ]
      },
      {
        id: 'as_frost',
        title: 'Frost-Safe Apricot Window',
        detail: 'Seven calm nights ahead let fragile saplings root deeply.',
        summary: '“Local barometer trends show seven calm, frost-free nights ahead on the middle terrace.”',
        choices: [
          {
            label: 'Set out every hardy sapling tray tonight',
            rewardText: '×1.35 Reed Beds & +15% Smog clear',
            buff: { scrubMult: 1.15, unitMult: { reed_bed: 1.35 } },
            journal: 'Planted young apricot saplings inside the seven-night calm window.'
          },
          {
            label: 'Send the weather note down the valley relay',
            rewardText: '+35% Trust gain & +15% Solar',
            buff: { trustMult: 1.35, solarMult: 1.15 },
            journal: 'Shared the calm-night forecast across neighboring ridge orchards.'
          }
        ]
      },
      {
        id: 'as_weir',
        title: 'Cistern Silt-Trap Geometry',
        detail: 'Stepped gravel weir settles chalk dust before it reaches the aquifer.',
        summary: '“A simple two-step gravel weir below the quarry cut traps chalk dust cleanly without motors.”',
        choices: [
          {
            label: 'Build the gravel weir with salvaged iron slats',
            rewardText: '+20% Smog clear & ×1.30 Repair Benches',
            buff: { scrubMult: 1.2, unitMult: { repair_bench: 1.3 } },
            journal: 'Assembled the stepped gravel weir to filter quarry runoff.'
          },
          {
            label: 'Leave open diagrams inside the cistern shelter',
            rewardText: '+35% Trust gain & +15% Bio-Cultures',
            buff: { trustMult: 1.35, bioMult: 1.15 },
            journal: 'Tucked open weir sketches inside the shelter for future repairs.'
          }
        ]
      }
    ],
    hollow_spire: [
      {
        id: 'hs_airflow',
        title: 'Street-Canyon Breeze Map',
        detail: 'Heat strips pinpoint two cool corridors through the old mill towers.',
        summary: '“Thermal readings show two narrow alleyways that act like natural chimneys once dusk hits.”',
        choices: [
          {
            label: 'Hang pale shade sails to pull cool air across the block',
            rewardText: '+25% All Smog clearing',
            buff: { scrubMult: 1.25 },
            journal: 'Angled cream shade sails to funnel dusk breeze across the towers.'
          },
          {
            label: 'Share the heat map with rooftop cooling organizers',
            rewardText: '+40% Trust gain',
            buff: { trustMult: 1.4 },
            journal: 'Shared the street-canyon breeze map openly at the stairwell meeting.'
          }
        ]
      },
      {
        id: 'hs_sails',
        title: 'Zero-Camera Shade Angles',
        detail: 'Simple sun-path math cools benches while keeping skylights bright.',
        summary: '“Using only a brass gnomon and local sun tables cools the stairwell benches by ten degrees—zero cameras needed.”',
        choices: [
          {
            label: 'Pair the sail frames with thin solar fabric strips',
            rewardText: '+35% Solar Battery charge',
            buff: { solarMult: 1.35 },
            journal: 'Threaded light solar strips into the coolest stairwell sails.'
          },
          {
            label: 'Double-layer jasmine trellises beneath the sails',
            rewardText: '+35% Bio-Cultures',
            buff: { bioMult: 1.35 },
            journal: 'Trained jasmine vines underneath the shaded tower walkways.'
          }
        ]
      },
      {
        id: 'hs_peak',
        title: 'Micro-Grid Peak Shaving',
        detail: 'Shifts battery trickle to midday surplus across shared porches.',
        summary: '“By balancing midday wind looms into shared porch batteries, nobody hits brownout during heatwaves.”',
        choices: [
          {
            label: 'Optimize wind-loom balancing across the commons',
            rewardText: '×1.40 Wind Looms & +20% Solar',
            buff: { solarMult: 1.2, unitMult: { wind_loom: 1.4 } },
            journal: 'Shaved evening peaks with Lumen’s quiet wind-loom balancer.'
          },
          {
            label: 'Post plain savings reports on the lobby board',
            rewardText: '+35% Trust gain & +15% Smog clear',
            buff: { trustMult: 1.35, scrubMult: 1.15 },
            journal: 'Neighbors cheered seeing evening grid draw drop on the lobby board.'
          }
        ]
      },
      {
        id: 'hs_load',
        title: 'Lightweight Moss-Box Load Map',
        detail: 'Places soil weight strictly above older structural beams.',
        summary: '“Beam spacing puts heavy planters strictly above steel ribs, keeping older apartment ceilings safe.”',
        choices: [
          {
            label: 'Deploy extra canopy & moss boxes along safe beams',
            rewardText: '×1.40 Canopy Bots & +18% Smog clear',
            buff: { scrubMult: 1.18, unitMult: { canopy_spire: 1.4 } },
            journal: 'Placed lightweight moss boxes cleanly along structural tower beams.'
          },
          {
            label: 'Help neighbors map their own safe roof corners',
            rewardText: '+40% Trust gain & +15% Bio-Cultures',
            buff: { trustMult: 1.4, bioMult: 1.15 },
            journal: 'Helped six neighboring rooftops plan their own safe community gardens.'
          }
        ]
      }
    ]
  };

  // 7 Outdoor Restoration Units (only outdoor units clear Smog Valley pollution!)
  var UNITS = [
    {
      id: 'solar_panel',
      name: 'Roof Solar Panel',
      category: 'human',
      desc: 'Salvaged glass cells mounted on the glasshouse roof to expand ⚡ Battery charge (affected by soot).',
      flavor: 'First thing Lumen’s solar deck helped you angle.',
      baseCost: { solar: 12, parts: 8 },
      costScale: 1.24,
      solarPerSec: 1.6,
      powerUse: 0,
      bioPerSec: 0,
      partsPerSec: 0,
      trustPerSec: 0,
      scrubPerSec: 0,
      unlockAt: { scrubbed: 0 }
    },
    {
      id: 'mycelium_filter',
      name: 'Clover & Sunflower Bio-Strip',
      category: 'human',
      desc: 'Hardy outdoor clover & sunflower strips seeded from your bench sprouts to pull soot and heavy metals out of valley soil.',
      flavor: 'Bright yellow heads turn toward the breaks in the haze.',
      baseCost: { solar: 22, sprouts: 18, parts: 6 },
      costScale: 1.24,
      solarPerSec: 0,
      powerUse: 0,
      sproutsPerSec: 0.25,
      bioPerSec: 0.35,
      partsPerSec: 0,
      trustPerSec: 0,
      scrubPerSec: 1.6,
      unlockAt: { scrubbed: 0 }
    },
    {
      id: 'reed_bed',
      name: 'Algae & Reed Bio-Basin',
      category: 'human',
      desc: 'Sunlit outdoor algae ponds and gravel reed beds filtering heavy runoff & capturing CO₂.',
      flavor: 'Neighbors stop to listen once the tree frogs move in.',
      baseCost: { solar: 85, algae: 18, parts: 18 },
      costScale: 1.24,
      solarPerSec: 0,
      powerUse: 0.35,
      algaePerSec: 0.30,
      bioPerSec: 0.9,
      partsPerSec: 0,
      trustPerSec: 0.12,
      scrubPerSec: 4.5,
      unlockAt: { cropId: 'algae' }
    },
    {
      id: 'biochar_scrubber',
      name: 'Solar Biochar & Mycelium Scrubber',
      category: 'human',
      desc: 'Solar-powered outdoor scrubber pulling heavy valley smog & CO₂ through bench-grown biochar & oyster-mycelium cartridges.',
      flavor: 'Smells pleasantly like wet cedar after rain.',
      baseCost: { solar: 175, biochar: 18, parts: 34 },
      costScale: 1.24,
      solarPerSec: 0,
      powerUse: 0.85,
      biocharPerSec: 0.35,
      bioPerSec: 1.3,
      partsPerSec: 0,
      trustPerSec: 0.14,
      scrubPerSec: 9.5,
      unlockAt: { cropId: 'mycelium' }
    },
    {
      id: 'lumen_sensor',
      name: 'Dew-Drop Tender Bot',
      category: 'bot',
      trustGate: 12,
      trustGateNote: 'Townsfolk want to see Lumen’s open wiring & logs first — reach ♡ 12 Trust so neighbors welcome roaming garden bots.',
      welcomeText: 'The valley reached ♡ 12 Trust! Neighbors painted tiny clovers on the frame and welcomed Dew-Drop Tender Bots into the gardens.',
      desc: 'A tiny solar-deck bot that mists seedlings at dawn, checks leaf health, and gathers small scrap for recycling.',
      flavor: 'Once welcomed, a mini-bot joins your workbench!',
      baseCost: { solar: 220, bio: 95, parts: 42, trust: 4 },
      costScale: 1.25,
      solarPerSec: 0,
      powerUse: 0.45,
      bioPerSec: 1.2,
      partsPerSec: 0.18,
      trustPerSec: 0.24,
      scrubPerSec: 11.0,
      unlockAt: { scrubbed: 250 }
    },
    {
      id: 'repair_bench',
      name: 'Community Recycling & Repair Bench',
      category: 'human',
      desc: 'Neighbors bring broken electronics & scrap to sort together—passively producing ⚙ Recycled Parts, ♡ Trust & clearing valley waste.',
      flavor: 'Two cups of herbal tea usually sit beside the soldering iron.',
      baseCost: { solar: 560, bio: 240, parts: 85, trust: 14 },
      costScale: 1.25,
      solarPerSec: 0,
      powerUse: 0.75,
      bioPerSec: 1.8,
      partsPerSec: 0.55,
      trustPerSec: 0.58,
      scrubPerSec: 22.0,
      unlockAt: { scrubbed: 1500 }
    },
    {
      id: 'wind_loom',
      name: 'Micro-Grid Wind Loom',
      category: 'bot',
      trustGate: 45,
      trustGateNote: 'Shared power grids need community consent — reach ♡ 45 Trust so neighbors welcome Lumen’s automated load-balancer.',
      welcomeText: 'The neighborhood reached ♡ 45 Trust and invited Micro-Grid Wind Looms to share surplus clean power across local porches.',
      desc: 'Quiet quilted turbines paired with Lumen’s power optimizer to grow clean input & clear valley haze.',
      flavor: 'Hums a low soft note when the afternoon breeze rolls in.',
      baseCost: { solar: 1800, bio: 850, parts: 220, trust: 36 },
      costScale: 1.25,
      solarPerSec: 7.5,
      powerUse: 0,
      bioPerSec: 4.5,
      partsPerSec: 0.9,
      trustPerSec: 1.05,
      scrubPerSec: 52.0,
      unlockAt: { scrubbed: 8000 }
    },
    {
      id: 'canopy_spire',
      name: 'Civic Pollinator & Canopy Bot',
      category: 'bot',
      trustGate: 110,
      trustGateNote: 'Roaming rooftop helpers only launch by invitation — reach ♡ 110 Trust to earn a full community welcome.',
      welcomeText: 'At ♡ 110 Trust, the community voted unanimously to welcome Civic Pollinator & Canopy Bots onto every trellis and roof.',
      desc: 'A gentle milliwatt guild of plant-tending bots & canopy towers balancing shade, moisture & wildflowers.',
      flavor: 'Beloved by elders, kids, and sleepy owls alike.',
      baseCost: { solar: 5500, bio: 2600, parts: 580, trust: 90 },
      costScale: 1.25,
      solarPerSec: 14.0,
      powerUse: 0,
      bioPerSec: 14.0,
      partsPerSec: 1.5,
      trustPerSec: 2.1,
      scrubPerSec: 125.0,
      unlockAt: { scrubbed: 40000 }
    }
  ];

  // 14 Run Upgrades — focused on greenhouse planters, solar tuning, parts salvage & local-AI efficiency
  var UPGRADES = [
    {
      id: 'clean_glass',
      name: 'Rainwater Deck Polish',
      desc: 'Wipe baked soot off Lumen’s top solar deck and polish roof glass edges.',
      effectLabel: '×1.5 ⚡ Solar & +25% Planter speed',
      cost: { solar: 40, parts: 10 },
      unlockAt: { unitId: 'solar_panel', count: 1 },
      effect: { solarMult: 1.5, planterSpeedMult: 1.25 }
    },
    {
      id: 'tilt_brackets',
      name: 'MPPT Sun-Angle Firmware',
      desc: 'Tiny open algorithm angles roof panels toward cloud gaps to raise power input.',
      effectLabel: '×1.8 Roof Solar output · −10% ⚡ draw',
      cost: { solar: 95, bio: 25, parts: 16 },
      unlockAt: { unitId: 'solar_panel', count: 2 },
      effect: { unitMult: { solar_panel: 1.8 }, powerUseMult: 0.90 }
    },
    {
      id: 'spore_tea',
      name: 'Compost Clover Tea',
      desc: 'Warm brewed compost tea helps greenhouse trays and outdoor Clover & Sunflower Bio-Strips thrive.',
      effectLabel: '×1.8 Bio-Strip output & ×1.35 Harvest yield',
      cost: { solar: 140, bio: 65, parts: 18 },
      unlockAt: { unitId: 'mycelium_filter', count: 2 },
      effect: { unitMult: { mycelium_filter: 1.8 }, planterYieldMult: 1.35 }
    },
    {
      id: 'chalk_diagrams',
      name: 'Porch Chalkboard Logs',
      desc: 'Show exact wattage, pH & open schematics right on the greenhouse gate chalkboard.',
      effectLabel: '+25% Trust gain & +15% Smog clear',
      cost: { solar: 220, bio: 95, parts: 20 },
      unlockAt: { unitId: 'reed_bed', count: 1 },
      effect: { trustMult: 1.25, scrubMult: 1.15 }
    },
    {
      id: 'sunbeam_lens',
      name: '8-Bit Quantized Soil Model',
      desc: 'Distills frontier ecological models down to compact 8-bit local weights—faster bay growth & cleanup on tiny watts.',
      effectLabel: '+30% Bay speed · +20% Smog clear · −18% ⚡ draw',
      cost: { solar: 360, bio: 160, parts: 35, trust: 5 },
      unlockAt: { scrubbed: 400 },
      effect: { planterSpeedMult: 1.3, scrubMult: 1.2, powerUseMult: 0.82 }
    },
    {
      id: 'reed_guild',
      name: 'Watershed Pollinator Strips',
      desc: 'Native milkweed & mint around every reed basin calm runoff and welcome bees.',
      effectLabel: '×1.85 Reed Bed output',
      cost: { solar: 520, bio: 260, parts: 48, trust: 10 },
      unlockAt: { unitId: 'reed_bed', count: 2 },
      effect: { unitMult: { reed_bed: 1.85 } }
    },
    {
      id: 'offline_readme',
      name: 'Milliwatt Sleep Cycles',
      desc: 'Dew-Drop Tender Bots nap between mistings, trimming energy use down to scraps.',
      effectLabel: '×1.85 Tender Bots · +15% ♡ · −20% ⚡ draw',
      cost: { solar: 900, bio: 420, parts: 72, trust: 18 },
      unlockAt: { unitId: 'lumen_sensor', count: 2 },
      effect: { unitMult: { lumen_sensor: 1.85 }, trustMult: 1.15, powerUseMult: 0.80 }
    },
    {
      id: 'trust_resonance',
      name: 'Open Hardware Listening Circle',
      desc: 'When people actually get to inspect and guide the tools, valley healing moves faster.',
      effectLabel: 'Stronger Trust → Smog clear bonus (+0.15)',
      cost: { solar: 1300, bio: 620, parts: 90, trust: 30 },
      unlockAt: { trust: 25 },
      effect: { trustSynergyBonus: 0.15 }
    },
    {
      id: 'copper_reclaim',
      name: 'Optical E-Waste Sorting Net',
      desc: 'Distilled local vision model spots copper, glass & reusable boards in scrap piles—boosting automated recycling & parts.',
      effectLabel: '×1.6 ⚡ Solar, 🌱 Bio & ⚙ Recycling',
      cost: { solar: 2200, bio: 1100, parts: 120, trust: 45 },
      unlockAt: { unitId: 'repair_bench', count: 2 },
      effect: { solarMult: 1.6, bioMult: 1.6, salvageMult: 1.6 }
    },
    {
      id: 'repair_cafe',
      name: 'Sunday Repair Potluck',
      desc: 'Neighbors bring kettles, old boards & warm bread—learning to sort e-waste and build small bots together.',
      effectLabel: '×2 Recycling Bench output',
      cost: { solar: 3600, bio: 1750, parts: 180, trust: 70 },
      unlockAt: { unitId: 'repair_bench', count: 3 },
      effect: { unitMult: { repair_bench: 2.0 } }
    },
    {
      id: 'silk_blades',
      name: 'Peak-Shaving Micro-Grid',
      desc: 'Lumen routes midday wind surplus straight to trickle chargers so nothing goes unused.',
      effectLabel: '×1.9 Wind Looms · −22% ⚡ draw',
      cost: { solar: 6200, bio: 3100, parts: 280, trust: 105 },
      unlockAt: { unitId: 'wind_loom', count: 2 },
      effect: { unitMult: { wind_loom: 1.9 }, powerUseMult: 0.78 }
    },
    {
      id: 'lumen_chime_net',
      name: 'Gentle Gripper & Dew Nozzles',
      desc: 'Better fine nozzles let plant-tending bots save water while keeping every sprout lush.',
      effectLabel: '×1.5 Smog clearing & ×1.5 Planter yield',
      cost: { solar: 10500, bio: 5200, parts: 420, trust: 160 },
      unlockAt: { scrubbed: 60000 },
      effect: { scrubMult: 1.5, planterYieldMult: 1.5 }
    },
    {
      id: 'heirloom_grafts',
      name: 'Community Bot Paint Day',
      desc: 'Kids paint daisies and names on every rooftop bot—turns machines into neighbors.',
      effectLabel: '×2 Civic Pollinator Bot output',
      cost: { solar: 18000, bio: 9000, parts: 680, trust: 240 },
      unlockAt: { unitId: 'canopy_spire', count: 2 },
      effect: { unitMult: { canopy_spire: 2.0 } }
    },
    {
      id: 'open_horizon',
      name: 'Open-Source Horizon Charter',
      desc: 'Publish every distilled weight, circuit & clean-grid plan free so big and small research alike stay open and green.',
      effectLabel: '×1.5 Smog clearing & ×1.4 Trust',
      cost: { solar: 30000, bio: 14500, parts: 980, trust: 340 },
      unlockAt: { scrubbed: 180000 },
      effect: { scrubMult: 1.5, trustMult: 1.4 }
    }
  ];

  // 8 Permanent Harmony Seed Perks (kept across all Smog Valley Eras & Seasons)
  var PERKS = [
    {
      id: 'inventor_schematics',
      name: 'Elena’s Schematics',
      desc: 'Notes on distilling big ecological models onto low-watt solar boards guide every new Era.',
      effectLabel: '+30% Smog clearing per level',
      baseCost: 1,
      costStep: 2,
      maxLevel: 5,
      effectPerLevel: { scrubPct: 0.30 }
    },
    {
      id: 'gentle_solar',
      name: 'High-Efficiency Solar Deck',
      desc: 'Refined low-glare cells sip even diffuse overcast light effortlessly.',
      effectLabel: '+35% Solar Battery output per level',
      baseCost: 1,
      costStep: 2,
      maxLevel: 5,
      effectPerLevel: { solarPct: 0.35 }
    },
    {
      id: 'seed_library',
      name: 'Travelling Seed Library',
      desc: 'Labeled envelopes of hardy clover, moss, and native wildflowers.',
      effectLabel: '+35% Bio-Cultures output per level',
      baseCost: 1,
      costStep: 2,
      maxLevel: 5,
      effectPerLevel: { bioPct: 0.35 }
    },
    {
      id: 'word_of_mouth',
      name: 'Warm Word of Mouth',
      desc: 'Notes from the last valley district arrive ahead—neighbors welcome Lumen sooner.',
      effectLabel: '+30% Trust gain per level',
      baseCost: 2,
      costStep: 2,
      maxLevel: 5,
      effectPerLevel: { trustPct: 0.30 }
    },
    {
      id: 'memory_core',
      name: 'Workshop Reserve Crate',
      desc: 'Begin each new Era with warm battery charge, starter cultures & recycled parts.',
      effectLabel: '+40 ⚡, +20 🌱 & +12 ⚙ per level',
      baseCost: 2,
      costStep: 2,
      maxLevel: 4,
      effectPerLevel: { startSolar: 40, startBio: 20, startParts: 12 }
    },
    {
      id: 'sunlit_spores',
      name: 'Sunlit Greenhouse Bays',
      desc: 'Carry distilled spatial weights forward so greenhouse bays grow faster and yield more.',
      effectLabel: '+25% Bay speed & +20% Bay yield/lvl',
      baseCost: 2,
      costStep: 3,
      maxLevel: 4,
      effectPerLevel: { planterSpeedPct: 0.25, planterYieldPct: 0.20 }
    },
    {
      id: 'shared_toolbox',
      name: 'Shared Toolbox',
      desc: 'Well-loved tools make every structure & helper bot slightly cheaper.',
      effectLabel: '−6% Unit costs per level',
      baseCost: 3,
      costStep: 3,
      maxLevel: 4,
      effectPerLevel: { costDiscount: 0.06 }
    },
    {
      id: 'overnight_watch',
      name: 'Quiet Overnight Watch',
      desc: 'Lumen’s milliwatt sleep schedule keeps filters humming while you rest.',
      effectLabel: '+15% Offline efficiency per level',
      baseCost: 3,
      costStep: 3,
      maxLevel: 3,
      effectPerLevel: { offlineBonus: 0.15 }
    }
  ];

  function getBiome(index) {
    return BIOMES[((index % BIOMES.length) + BIOMES.length) % BIOMES.length];
  }

  function getBiomeGoal(biomeIndex, season) {
    var b = getBiome(biomeIndex);
    var s = Math.max(1, season || 1);
    return Math.round(b.goal * Math.pow(3.2, s - 1));
  }

  function getBiomeSeedReward(biomeIndex, season) {
    var b = getBiome(biomeIndex);
    var s = Math.max(1, season || 1);
    return b.baseSeeds * s;
  }

  function getCrop(cropId) {
    return CROPS.find(function (c) { return c.id === cropId; }) || CROPS[0];
  }

  function getLumenMode(modeId) {
    return LUMEN_MODES.find(function (m) { return m.id === modeId; }) || LUMEN_MODES[1];
  }

  function getFindingsForBiome(biomeId) {
    return SCAN_FINDINGS[biomeId] || SCAN_FINDINGS.smog_valley;
  }

  Sunseed.BIOMES = BIOMES;
  Sunseed.CROPS = CROPS;
  Sunseed.PLANTER_SLOT_COSTS = PLANTER_SLOT_COSTS;
  Sunseed.LUMEN_TIERS = LUMEN_TIERS;
  Sunseed.COOP_PROJECTS = COOP_PROJECTS;
  Sunseed.LUMEN_MODES = LUMEN_MODES;
  Sunseed.SCAN_FINDINGS = SCAN_FINDINGS;
  Sunseed.UNITS = UNITS;
  Sunseed.UPGRADES = UPGRADES;
  Sunseed.PERKS = PERKS;
  Sunseed.getBiome = getBiome;
  Sunseed.getBiomeGoal = getBiomeGoal;
  Sunseed.getBiomeSeedReward = getBiomeSeedReward;
  Sunseed.getCrop = getCrop;
  Sunseed.getLumenMode = getLumenMode;
  Sunseed.getFindingsForBiome = getFindingsForBiome;
})();
