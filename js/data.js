(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  var BIOMES = [
    {
      id: 'smog_valley',
      name: 'Smog Valley',
      subtitle: 'Old factory basin · Abandoned glasshouse',
      goal: 1600000,
      baseSeeds: 3,
      aiProblem: 'Soot & heavy metals hide in wind-eddy traps and buried runoff seams; guessing kills seedlings.',
      aiRole: 'Lumen maps invisible hotspots & matches native bioremediators on ~5W of sunlight.',
      stages: [
        'Heavy Smog · Rover awakening',
        'Thinning Haze · First moss returning',
        'Filtered Light · Greenhouses humming',
        'Clear Valley · Meadows & wind looms'
      ],
      palette: {
        accent: '#2e8459',
        accentStrong: '#1f6140',
        accentSoft: '#d2edd9'
      },
      blurb: 'Smog hangs low over shuttered smokestacks. Inside a cracked greenhouse, a folded solar-deck rover waits beside a brass bolt.'
    },
    {
      id: 'rust_harbor',
      name: 'Rust Harbor',
      subtitle: 'Oil-slicked shipping coast · Old drydock',
      goal: 3800000,
      baseSeeds: 5,
      aiProblem: 'Oil sheen and microplastic plumes shift constantly with wind and tide before boats arrive.',
      aiRole: 'Lumen forecasts tidal pinch points 30 min ahead so human skiffs intercept slicks safely.',
      stages: [
        'Iridescent Slick · Quiet docks',
        'Booms Deployed · Tide beginning to clear',
        'Kelp Beds · Herons circling back',
        'Turquoise Cove · Sailboats & bright water'
      ],
      palette: {
        accent: '#2b7d8a',
        accentStrong: '#1b5a64',
        accentSoft: '#d5edf0'
      },
      blurb: 'Salt fog drifts past rusted cranes. Dockworkers watch warily from the pier, wondering if a tiny solar rover is truly on their side.'
    },
    {
      id: 'ash_steppe',
      name: 'Ash Steppe',
      subtitle: 'Strip-mined drylands · Cracked cisterns',
      goal: 8500000,
      baseSeeds: 8,
      aiProblem: 'Rare rain flashes off hardpan slopes in minutes; off-contour terraces erode into gullies.',
      aiRole: 'Lumen calculates exact 12° micro-contour swales & frost-safe moisture windows for saplings.',
      stages: [
        'Dry Ash · Silent wind',
        'Cisterns Sealed · First terraces dug',
        'Dew Catchers · Saplings taking root',
        'Sunlit Orchards · Clear aquifers & bees'
      ],
      palette: {
        accent: '#6f8536',
        accentStrong: '#4f6122',
        accentSoft: '#e6eed0'
      },
      blurb: 'Mining companies left chalky craters behind. Out here the sky is wide and quiet—somewhere you and Lumen can finally breathe.'
    },
    {
      id: 'hollow_spire',
      name: 'Hollow Spire',
      subtitle: 'Heat-island concrete city · Rooftop commons',
      goal: 18000000,
      baseSeeds: 12,
      aiProblem: 'Concrete traps brutal heat while older roofs have strict weight limits for gardens.',
      aiRole: 'Zero-tracking thermal airflow strips optimize shade-sail angles & cut micro-grid peak waste.',
      stages: [
        'Heat Mirage · Concrete & glare',
        'Shade Sails · First rooftop planters',
        'Sky Terraces · Swifts returning',
        'Living Spire · Hanging gardens in the clouds'
      ],
      palette: {
        accent: '#3e7878',
        accentStrong: '#285252',
        accentSoft: '#d5eae9'
      },
      blurb: 'Billboards glare above warm towers. People are tired of invasive corporate AI—so Lumen stays offline, camera-free, and open on a chalkboard.'
    }
  ];

  // 3 Grounded Ecological AI Focus Modes for Lumen (Tabletop Solar-Deck Rover)
  var LUMEN_MODES = [
    {
      id: 'sun_track',
      name: 'Sun-Track & Grid',
      shortName: 'Sun-Track',
      icon: '☀',
      desc: 'Tilts the top solar deck & runs MPPT balancing to boost clean power input.',
      effectLabel: '×1.45 Solar · ×1.15 Scan speed',
      solarMult: 1.45,
      bioMult: 1.0,
      trustMult: 1.0,
      scrubMult: 1.0,
      scanMult: 1.15
    },
    {
      id: 'soil_model',
      name: 'Soil & Strain Model',
      shortName: 'Soil Model',
      icon: '🔬',
      desc: 'Runs distilled leaf-and-soil TinyML nets on Lumen’s local board to multiply cleanup.',
      effectLabel: '×1.40 Bio · ×1.45 Scrubbing',
      solarMult: 1.0,
      bioMult: 1.40,
      trustMult: 1.0,
      scrubMult: 1.45,
      scanMult: 1.0
    },
    {
      id: 'telemetry',
      name: 'Open Telemetry',
      shortName: 'Telemetry',
      icon: '📡',
      desc: 'Posts plain-language offline air, water & watt logs on the porch chalkboard.',
      effectLabel: '×1.55 Trust · ×1.15 Scrubbing',
      solarMult: 1.0,
      bioMult: 1.0,
      trustMult: 1.55,
      scrubMult: 1.15,
      scanMult: 1.0
    }
  ];

  // Concrete biome-specific ecological findings produced by Lumen's Field Scans (4 per biome)
  var SCAN_FINDINGS = {
    smog_valley: [
      {
        title: 'North Culvert Wind-Trap Mapped',
        detail: 'Soot piles up in a quiet leeward eddy—shifting mycelium trays catches 2× airborne ash.'
      },
      {
        title: 'Oyster Mycelium Strain Matched',
        detail: 'Distilled enzyme-matching weights pair hydrocarbon pockets with fast-growing local spawn.'
      },
      {
        title: '5W Quantized Model Power Trim',
        detail: 'Pruned unused weights so Lumen sips less power than a porch night-light.'
      },
      {
        title: 'Sunflower & Mustard Lead Seam',
        detail: 'Conductivity probes flagged a buried runoff seam ready for phytoremediation planting.'
      }
    ],
    rust_harbor: [
      {
        title: 'Tidal Pinch Point Forecast',
        detail: 'East jetty current gathers oil sheen in 25 min—human skiffs can intercept cleanly.'
      },
      {
        title: 'Kelp Salinity Depth Curve',
        detail: 'Mapped the cool sheltered shelf where native kelp anchors thrive fastest.'
      },
      {
        title: 'Low-Draw Buoy Sleep Cycle',
        detail: 'Buoys nap between tide checks, extending battery life through three foggy days.'
      },
      {
        title: 'Marsh Reed Buffer Alignment',
        detail: 'Wave-angle logs pinpoint where woven straw mats protect nesting herons.'
      }
    ],
    ash_steppe: [
      {
        title: '12° Contour Swale Calculation',
        detail: 'Tilt readings line up stone channels so rare rain soaks down instead of gullies.'
      },
      {
        title: 'Overnight Dew-Cloth Yield Peak',
        detail: 'Humidity timing harvests clean pre-dawn water along the shaded ridge.'
      },
      {
        title: 'Frost-Safe Apricot Window',
        detail: 'Predicted seven calm nights so fragile saplings root safely before wind picks up.'
      },
      {
        title: 'Cistern Silt-Trap Geometry',
        detail: 'Simple stepped gravel weir settles chalk dust before it reaches the aquifer.'
      }
    ],
    hollow_spire: [
      {
        title: 'Street-Canyon Thermal Airflow',
        detail: 'Heat-strip logs show two breeze corridors that drop plaza heat dramatically.'
      },
      {
        title: 'Zero-Camera Shade Sail Angle',
        detail: 'Sun-path math cools Stairwell Seven benches while keeping skylight bright.'
      },
      {
        title: 'Micro-Grid Peak Shaving',
        detail: 'Shifts battery trickle to midday surplus, trimming waste across shared porches.'
      },
      {
        title: 'Lightweight Moss-Box Load Map',
        detail: 'Places soil weight strictly above roof beams so elders’ ceilings stay safe.'
      }
    ]
  };

  // 7 Restoration Units — explicit Human Craft + Ecological AI partnership,
  // with Trust-Gated Community AI Bots (neighbors welcome bots only once Trust is earned!)
  var UNITS = [
    {
      id: 'solar_panel',
      name: 'Salvaged Solar Panel',
      category: 'human',
      desc: 'You clean & wire glass cells; Lumen tracks cloud breaks to boost clean power input.',
      flavor: 'First thing Lumen’s solar deck helped you angle.',
      baseCost: { solar: 15 },
      costScale: 1.25,
      solarPerSec: 0.56,
      bioPerSec: 0,
      trustPerSec: 0,
      scrubPerSec: 0.18,
      unlockAt: { scrubbed: 0 }
    },
    {
      id: 'mycelium_filter',
      name: 'Mycelium Air Filter',
      category: 'human',
      desc: 'You weave cedar crates & spores; Lumen maps wind eddies so each box catches peak soot.',
      flavor: 'Smells pleasantly like wet cedar after rain.',
      baseCost: { solar: 28, bio: 12 },
      costScale: 1.25,
      solarPerSec: 0,
      bioPerSec: 0.64,
      trustPerSec: 0,
      scrubPerSec: 0.70,
      unlockAt: { scrubbed: 15 }
    },
    {
      id: 'reed_bed',
      name: 'Rainwater Reed Bed',
      category: 'human',
      desc: 'You dig gravel basins; Lumen tracks runoff pH so native reeds clean water without shock.',
      flavor: 'Neighbors stop to listen once the tree frogs move in.',
      baseCost: { solar: 95, bio: 45 },
      costScale: 1.25,
      solarPerSec: 0.24,
      bioPerSec: 1.6,
      trustPerSec: 0.14,
      scrubPerSec: 1.7,
      unlockAt: { scrubbed: 120 }
    },
    {
      id: 'lumen_sensor',
      name: 'Dew-Drop Tender Bot',
      category: 'bot',
      trustGate: 12,
      trustGateNote: 'Townsfolk want to see Lumen’s open wiring & logs first — reach ♡ 12 Trust so neighbors welcome roaming garden bots.',
      welcomeText: 'The town reached ♡ 12 Trust! Neighbors painted tiny clovers on the frame and welcomed Dew-Drop Tender Bots into the gardens.',
      desc: 'A tiny solar-deck plant-tending bot that mists seedlings at dawn & checks leaf moisture (local sensor only, zero recording).',
      flavor: 'Once welcomed, a mini-bot joins your workbench!',
      baseCost: { solar: 240, bio: 110, trust: 4 },
      costScale: 1.25,
      solarPerSec: 0.88,
      bioPerSec: 1.4,
      trustPerSec: 0.26,
      scrubPerSec: 3.6,
      unlockAt: { scrubbed: 200 }
    },
    {
      id: 'repair_bench',
      name: 'Open-Source Repair Bench',
      category: 'human',
      desc: 'A shaded workshop table where neighbors mend tools, trim power waste & read Lumen’s open code.',
      flavor: 'Two cups of herbal tea usually sit beside the soldering iron.',
      baseCost: { solar: 680, bio: 340, trust: 16 },
      costScale: 1.25,
      solarPerSec: 1.8,
      bioPerSec: 3.6,
      trustPerSec: 0.65,
      scrubPerSec: 8.0,
      unlockAt: { scrubbed: 1400 }
    },
    {
      id: 'wind_loom',
      name: 'Micro-Grid Wind Loom',
      category: 'bot',
      trustGate: 45,
      trustGateNote: 'Shared power grids need community consent — reach ♡ 45 Trust so neighbors welcome Lumen’s automated load-balancer.',
      welcomeText: 'The neighborhood reached ♡ 45 Trust and invited Micro-Grid Wind Looms to share surplus clean power across local porches.',
      desc: 'Quiet quilted turbines paired with Lumen’s power optimizer to grow clean input with zero waste.',
      flavor: 'Hums a low soft note when the afternoon breeze rolls in.',
      baseCost: { solar: 2100, bio: 1050, trust: 38 },
      costScale: 1.25,
      solarPerSec: 6.4,
      bioPerSec: 7.2,
      trustPerSec: 1.15,
      scrubPerSec: 18.0,
      unlockAt: { scrubbed: 4500 }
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
      baseCost: { solar: 6500, bio: 3200, trust: 95 },
      costScale: 1.25,
      solarPerSec: 15.2,
      bioPerSec: 18.0,
      trustPerSec: 2.2,
      scrubPerSec: 44.0,
      unlockAt: { scrubbed: 15000 }
    }
  ];

  // 14 Run Upgrades — focused on power optimization, reduced draw, solar input & gentle plant-tending bots
  var UPGRADES = [
    {
      id: 'clean_glass',
      name: 'Rainwater Deck Polish',
      desc: 'Wipe baked soot off Lumen’s top solar deck so every click harvests brighter.',
      effectLabel: '×2 Gather & Tend clicks',
      cost: { solar: 35 },
      unlockAt: { unitId: 'solar_panel', count: 1 },
      effect: { clickMult: 2 }
    },
    {
      id: 'tilt_brackets',
      name: 'MPPT Sun-Angle Firmware',
      desc: 'Tiny open algorithm angles every panel toward cloud gaps to raise power input.',
      effectLabel: '×1.75 Solar Panel output',
      cost: { solar: 85, bio: 20 },
      unlockAt: { unitId: 'solar_panel', count: 3 },
      effect: { unitMult: { solar_panel: 1.75 } }
    },
    {
      id: 'spore_tea',
      name: 'Compost Spore Tea',
      desc: 'Warm brewed scraps help the mapped mycelium trays drink soot twice as fast.',
      effectLabel: '×1.8 Mycelium Filter output',
      cost: { solar: 140, bio: 65 },
      unlockAt: { unitId: 'mycelium_filter', count: 2 },
      effect: { unitMult: { mycelium_filter: 1.8 } }
    },
    {
      id: 'chalk_diagrams',
      name: 'Porch Chalkboard Logs',
      desc: 'Show exact wattage, pH & zero-cloud design openly on the gate chalkboard.',
      effectLabel: '+25% Trust gain & +15% Scrub',
      cost: { solar: 220, bio: 95 },
      unlockAt: { unitId: 'reed_bed', count: 1 },
      effect: { trustMult: 1.25, scrubMult: 1.15 }
    },
    {
      id: 'sunbeam_lens',
      name: '8-Bit Quantized Soil Model',
      desc: 'Distills frontier ecological models down to compact 8-bit local weights—faster scans on less sunlight.',
      effectLabel: '×2.5 Sunbeam/click & +30% Scan speed',
      cost: { solar: 380, bio: 160, trust: 5 },
      unlockAt: { scrubbed: 600 },
      effect: { sunbeamMult: 2.5, clickMult: 2.5, scanMult: 1.3 }
    },
    {
      id: 'reed_guild',
      name: 'Watershed Pollinator Strips',
      desc: 'Native milkweed & mint around every reed basin calm runoff and welcome bees.',
      effectLabel: '×1.85 Reed Bed output',
      cost: { solar: 520, bio: 260, trust: 10 },
      unlockAt: { unitId: 'reed_bed', count: 3 },
      effect: { unitMult: { reed_bed: 1.85 } }
    },
    {
      id: 'offline_readme',
      name: 'Milliwatt Sleep Cycles',
      desc: 'Dew-Drop Tender Bots nap between mistings, trimming energy use down to scraps.',
      effectLabel: '×1.85 Tender Bot output & +15% Trust',
      cost: { solar: 900, bio: 420, trust: 18 },
      unlockAt: { unitId: 'lumen_sensor', count: 2 },
      effect: { unitMult: { lumen_sensor: 1.85 }, trustMult: 1.15 }
    },
    {
      id: 'trust_resonance',
      name: 'Open Hardware Listening Circle',
      desc: 'When people actually get to inspect and guide the tools, healing moves faster.',
      effectLabel: 'Stronger Trust → Scrub bonus (+0.15)',
      cost: { solar: 1300, bio: 620, trust: 30 },
      unlockAt: { trust: 25 },
      effect: { trustSynergyBonus: 0.15 }
    },
    {
      id: 'copper_reclaim',
      name: 'Gentle Copper & Cell Salvage',
      desc: 'Lower-loss salvaged cabling cuts waste across every bench and battery pack.',
      effectLabel: '×1.6 Solar & Bio-Matter',
      cost: { solar: 2200, bio: 1100, trust: 45 },
      unlockAt: { unitId: 'repair_bench', count: 2 },
      effect: { solarMult: 1.6, bioMult: 1.6 }
    },
    {
      id: 'repair_cafe',
      name: 'Sunday Repair Potluck',
      desc: 'Neighbors bring kettles, curiosity & warm bread—learning to build small bots together.',
      effectLabel: '×2 Repair Bench output',
      cost: { solar: 3600, bio: 1750, trust: 70 },
      unlockAt: { unitId: 'repair_bench', count: 4 },
      effect: { unitMult: { repair_bench: 2.0 } }
    },
    {
      id: 'silk_blades',
      name: 'Peak-Shaving Micro-Grid',
      desc: 'Lumen routes midday wind surplus straight to trickle chargers so nothing goes unused.',
      effectLabel: '×1.9 Wind Loom output',
      cost: { solar: 6200, bio: 3100, trust: 105 },
      unlockAt: { unitId: 'wind_loom', count: 2 },
      effect: { unitMult: { wind_loom: 1.9 } }
    },
    {
      id: 'lumen_chime_net',
      name: 'Gentle Gripper & Dew Nozzles',
      desc: 'Better fine nozzles let plant-tending bots save water while keeping every sprout lush.',
      effectLabel: '×1.5 All Scrubbing',
      cost: { solar: 10500, bio: 5200, trust: 160 },
      unlockAt: { scrubbed: 18000 },
      effect: { scrubMult: 1.5 }
    },
    {
      id: 'heirloom_grafts',
      name: 'Community Bot Paint Day',
      desc: 'Kids paint daisies and names on every rooftop bot—turns machines into neighbors.',
      effectLabel: '×2 Civic Pollinator Bot output',
      cost: { solar: 18000, bio: 9000, trust: 240 },
      unlockAt: { unitId: 'canopy_spire', count: 2 },
      effect: { unitMult: { canopy_spire: 2.0 } }
    },
    {
      id: 'open_horizon',
      name: 'Open-Source Horizon Charter',
      desc: 'Publish every distilled weight, circuit & clean-grid plan free so big and small research alike stay open and green.',
      effectLabel: '×1.5 Scrubbing & ×1.4 Trust',
      cost: { solar: 30000, bio: 14500, trust: 340 },
      unlockAt: { scrubbed: 36000 },
      effect: { scrubMult: 1.5, trustMult: 1.4 }
    }
  ];

  // 8 Permanent Harmony Seed Perks (kept across all Journeys & Seasons)
  var PERKS = [
    {
      id: 'inventor_schematics',
      name: 'Elena’s Schematics',
      desc: 'Notes on distilling big ecological models onto low-watt solar boards guide every new biome.',
      effectLabel: '+30% Scrubbing per level',
      baseCost: 1,
      costStep: 2,
      maxLevel: 5,
      effectPerLevel: { scrubPct: 0.30 }
    },
    {
      id: 'gentle_solar',
      name: 'High-Efficiency Solar Deck',
      desc: 'Refined low-glare cells sip even diffuse overcast light effortlessly.',
      effectLabel: '+35% Solar output per level',
      baseCost: 1,
      costStep: 2,
      maxLevel: 5,
      effectPerLevel: { solarPct: 0.35 }
    },
    {
      id: 'seed_library',
      name: 'Travelling Seed Library',
      desc: 'Labeled envelopes of hardy clover, moss, and native wildflowers.',
      effectLabel: '+35% Bio-Matter output per level',
      baseCost: 1,
      costStep: 2,
      maxLevel: 5,
      effectPerLevel: { bioPct: 0.35 }
    },
    {
      id: 'word_of_mouth',
      name: 'Warm Word of Mouth',
      desc: 'Letters from the last town arrive ahead—folks welcome Lumen sooner.',
      effectLabel: '+30% Trust gain per level',
      baseCost: 2,
      costStep: 2,
      maxLevel: 5,
      effectPerLevel: { trustPct: 0.30 }
    },
    {
      id: 'memory_core',
      name: 'Rover Battery Reserve',
      desc: 'Start each new biome with warm baseline charge & spare compost.',
      effectLabel: '+40 starting Solar & +20 Bio per level',
      baseCost: 2,
      costStep: 2,
      maxLevel: 4,
      effectPerLevel: { startSolar: 40, startBio: 20 }
    },
    {
      id: 'sunlit_spores',
      name: 'Faster Field Scans',
      desc: 'Carry distilled spatial weights forward so Lumen finishes scans sooner.',
      effectLabel: '+40% click/sunbeam & +25% scan speed/lvl',
      baseCost: 2,
      costStep: 3,
      maxLevel: 4,
      effectPerLevel: { clickPct: 0.40, scanPct: 0.25 }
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
    return Math.round(b.goal * Math.pow(3.5, s - 1));
  }

  function getBiomeSeedReward(biomeIndex, season) {
    var b = getBiome(biomeIndex);
    var s = Math.max(1, season || 1);
    return b.baseSeeds * s;
  }

  function getLumenMode(modeId) {
    return LUMEN_MODES.find(function (m) { return m.id === modeId; }) || LUMEN_MODES[1];
  }

  function getFindingsForBiome(biomeId) {
    return SCAN_FINDINGS[biomeId] || SCAN_FINDINGS.smog_valley;
  }

  Sunseed.BIOMES = BIOMES;
  Sunseed.LUMEN_MODES = LUMEN_MODES;
  Sunseed.SCAN_FINDINGS = SCAN_FINDINGS;
  Sunseed.UNITS = UNITS;
  Sunseed.UPGRADES = UPGRADES;
  Sunseed.PERKS = PERKS;
  Sunseed.getBiome = getBiome;
  Sunseed.getBiomeGoal = getBiomeGoal;
  Sunseed.getBiomeSeedReward = getBiomeSeedReward;
  Sunseed.getLumenMode = getLumenMode;
  Sunseed.getFindingsForBiome = getFindingsForBiome;
})();
