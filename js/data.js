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
      stages: [
        'Heavy Smog · Lumen waking up',
        'Thinning Haze · First moss returning',
        'Filtered Light · Greenhouses humming',
        'Clear Valley · Meadows & wind turbines'
      ],
      palette: {
        pollutedSkyTop: '#6e6a68',
        pollutedSkyBot: '#b59d88',
        cleanSkyTop: '#5ca9c8',
        cleanSkyBot: '#dff3e4',
        pollutedGround: '#5d534d',
        cleanGround: '#569c5d',
        pollutedHill: '#746a64',
        cleanHill: '#3f7f56',
        accent: '#3d7a5b',
        accentStrong: '#2b6147',
        accentSoft: '#dcebe1'
      },
      blurb: 'Smog hangs low over shuttered smokestacks. Inside a cracked greenhouse, a small solar bot waits beside a dusty wrench.'
    },
    {
      id: 'rust_harbor',
      name: 'Rust Harbor',
      subtitle: 'Oil-slicked shipping coast · Old drydock',
      goal: 3800000,
      baseSeeds: 5,
      stages: [
        'Iridescent Slick · Quiet docks',
        'Booms Deployed · Tide beginning to clear',
        'Kelp Beds · Herons circling back',
        'Turquoise Cove · Sailboats & bright water'
      ],
      palette: {
        pollutedSkyTop: '#5e6d78',
        pollutedSkyBot: '#b4a595',
        cleanSkyTop: '#4a9ec7',
        cleanSkyBot: '#dcf2f4',
        pollutedGround: '#4a4f52',
        cleanGround: '#3b8c91',
        pollutedHill: '#635c56',
        cleanHill: '#3b7970',
        accent: '#2e7d87',
        accentStrong: '#1f5e66',
        accentSoft: '#d8ecef'
      },
      blurb: 'Salt fog drifts past rusted cranes. Dockworkers watch warily from the pier, wondering if a tiny solar AI can really be on their side.'
    },
    {
      id: 'ash_steppe',
      name: 'Ash Steppe',
      subtitle: 'Strip-mined drylands · Cracked cisterns',
      goal: 8500000,
      baseSeeds: 8,
      stages: [
        'Dry Ash · Silent wind',
        'Cisterns Sealed · First terraces dug',
        'Dew Catchers · Saplings taking root',
        'Sunlit Orchards · Clear aquifers & bees'
      ],
      palette: {
        pollutedSkyTop: '#7d6e63',
        pollutedSkyBot: '#cbb092',
        cleanSkyTop: '#59a6c9',
        cleanSkyBot: '#f5eed2',
        pollutedGround: '#756254',
        cleanGround: '#7da355',
        pollutedHill: '#8d7564',
        cleanHill: '#5f8746',
        accent: '#7a8a3e',
        accentStrong: '#576627',
        accentSoft: '#e8eed2'
      },
      blurb: 'Mining companies left chalky craters and hollow promises behind. The sky out here is huge and quiet—somewhere you and Lumen can finally breathe.'
    },
    {
      id: 'hollow_spire',
      name: 'Hollow Spire',
      subtitle: 'Heat-island concrete city · Rooftop commons',
      goal: 18000000,
      baseSeeds: 12,
      stages: [
        'Heat Mirage · Concrete & glare',
        'Shade Sails · First rooftop planters',
        'Sky Terraces · Swifts returning',
        'Living Spire · Hanging gardens in the clouds'
      ],
      palette: {
        pollutedSkyTop: '#6c6876',
        pollutedSkyBot: '#c7a495',
        cleanSkyTop: '#4c93be',
        cleanSkyBot: '#e3f1ea',
        pollutedGround: '#595860',
        cleanGround: '#4a8f6a',
        pollutedHill: '#706e7a',
        cleanHill: '#397362',
        accent: '#4a7a78',
        accentStrong: '#305756',
        accentSoft: '#dcebe9'
      },
      blurb: 'Billboards hum above sweltering towers. People here are tired of loud, invasive corporate AI—so Lumen keeps its code offline, small, and open on a chalk clipboard.'
    }
  ];

  // 7 Restoration Units — costScale 1.25 gives classic cozy idle curves (~25-35 min per biome)
  var UNITS = [
    {
      id: 'solar_panel',
      name: 'Salvaged Solar Panel',
      desc: 'Wiped clean with rainwater and propped toward the breaks in the haze.',
      flavor: 'First thing Lumen taught you how to angle.',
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
      desc: 'Living fungal mats woven into scrap crate frames that drink soot.',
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
      desc: 'Gravel-and-cattail basins that turn oily runoff into clear pondwater.',
      flavor: 'A pair of shy tree frogs moved in overnight.',
      baseCost: { solar: 95, bio: 45 },
      costScale: 1.25,
      solarPerSec: 0.24,
      bioPerSec: 1.6,
      trustPerSec: 0.05,
      scrubPerSec: 1.7,
      unlockAt: { scrubbed: 120 }
    },
    {
      id: 'lumen_sensor',
      name: 'Lumen Field Sensor',
      desc: 'Tiny open-source weather chimes with zero microphones and zero tracking.',
      flavor: 'Neighbors can read every line printed right on the lid.',
      baseCost: { solar: 240, bio: 110, trust: 4 },
      costScale: 1.25,
      solarPerSec: 0.88,
      bioPerSec: 1.4,
      trustPerSec: 0.18,
      scrubPerSec: 3.6,
      unlockAt: { scrubbed: 450 }
    },
    {
      id: 'repair_bench',
      name: 'Open-Source Repair Bench',
      desc: 'A shaded wooden table where anyone can fix tools, fans, or small bots.',
      flavor: 'Two cups of herbal tea usually sit beside the soldering iron.',
      baseCost: { solar: 680, bio: 340, trust: 18 },
      costScale: 1.25,
      solarPerSec: 1.8,
      bioPerSec: 3.6,
      trustPerSec: 0.44,
      scrubPerSec: 8.0,
      unlockAt: { scrubbed: 1800 }
    },
    {
      id: 'wind_loom',
      name: 'Community Wind Loom',
      desc: 'Silent ribbon-sail turbines painted in faded quilt colors by local kids.',
      flavor: 'Hums a low soft note when the afternoon breeze rolls in.',
      baseCost: { solar: 2100, bio: 1050, trust: 55 },
      costScale: 1.25,
      solarPerSec: 6.4,
      bioPerSec: 7.2,
      trustPerSec: 0.8,
      scrubPerSec: 18.0,
      unlockAt: { scrubbed: 6500 }
    },
    {
      id: 'canopy_spire',
      name: 'Living Canopy Spire',
      desc: 'A vine-wrapped solar greenhouse tower seeding wildflowers across miles.',
      flavor: 'From the top balcony, you can finally see the whole horizon smile.',
      baseCost: { solar: 6500, bio: 3200, trust: 150 },
      costScale: 1.25,
      solarPerSec: 15.2,
      bioPerSec: 18.0,
      trustPerSec: 1.8,
      scrubPerSec: 44.0,
      unlockAt: { scrubbed: 20000 }
    }
  ];

  // 14 Run Upgrades — revealed progressively as you play
  var UPGRADES = [
    {
      id: 'clean_glass',
      name: 'Vinegar & Rag Polish',
      desc: 'Clean the thick dust off Lumen’s ears and your first panels.',
      effectLabel: '×2 Scrub Cycle clicks',
      cost: { solar: 35 },
      unlockAt: { unitId: 'solar_panel', count: 1 },
      effect: { clickMult: 2 }
    },
    {
      id: 'tilt_brackets',
      name: 'Cardboard Sun-Tracking Jigs',
      desc: 'Low-tech wedges that let your salvaged panels follow the afternoon sun.',
      effectLabel: '×1.75 Solar Panel output',
      cost: { solar: 85, bio: 20 },
      unlockAt: { unitId: 'solar_panel', count: 3 },
      effect: { unitMult: { solar_panel: 1.75 } }
    },
    {
      id: 'spore_tea',
      name: 'Compost Spore Tea',
      desc: 'Feed the mycelium mats warm brewed scraps so they breathe twice as fast.',
      effectLabel: '×1.8 Mycelium Filter output',
      cost: { solar: 140, bio: 65 },
      unlockAt: { unitId: 'mycelium_filter', count: 2 },
      effect: { unitMult: { mycelium_filter: 1.8 } }
    },
    {
      id: 'chalk_diagrams',
      name: 'Chalkboard Schematics',
      desc: 'Draw exactly how Lumen works on a sidewalk board for passing neighbors.',
      effectLabel: '+25% Trust gain & +15% Scrub',
      cost: { solar: 220, bio: 95 },
      unlockAt: { unitId: 'reed_bed', count: 1 },
      effect: { trustMult: 1.25, scrubMult: 1.15 }
    },
    {
      id: 'sunbeam_lens',
      name: 'Prism Window Chimes',
      desc: 'Catch drifting sunbeams more vividly and amplify every click burst.',
      effectLabel: '×2.5 Sunbeam & click rewards',
      cost: { solar: 380, bio: 160, trust: 5 },
      unlockAt: { scrubbed: 600 },
      effect: { sunbeamMult: 2.5, clickMult: 2.5 }
    },
    {
      id: 'reed_guild',
      name: 'Watershed Pollinator Strips',
      desc: 'Tuck native milkweed and mint around every reed basin.',
      effectLabel: '×1.85 Reed Bed output',
      cost: { solar: 520, bio: 260, trust: 10 },
      unlockAt: { unitId: 'reed_bed', count: 3 },
      effect: { unitMult: { reed_bed: 1.85 } }
    },
    {
      id: 'offline_readme',
      name: 'Printed Plain-Language Manual',
      desc: 'Stapled zines explaining Lumen’s tiny offline code with zero jargon.',
      effectLabel: '×1.85 Field Sensor output & +15% Trust',
      cost: { solar: 900, bio: 420, trust: 20 },
      unlockAt: { unitId: 'lumen_sensor', count: 2 },
      effect: { unitMult: { lumen_sensor: 1.85 }, trustMult: 1.15 }
    },
    {
      id: 'trust_resonance',
      name: 'Shared Listening Circle',
      desc: 'When people stop fearing the tool, everyone’s hands move together.',
      effectLabel: 'Stronger Trust → Scrub bonus (+0.15)',
      cost: { solar: 1300, bio: 620, trust: 32 },
      unlockAt: { trust: 25 },
      effect: { trustSynergyBonus: 0.15 }
    },
    {
      id: 'copper_reclaim',
      name: 'Gentle Copper Salvage',
      desc: 'Carefully unspool dead cables into sturdy connectors for the workshop.',
      effectLabel: '×1.6 Solar & Bio-Matter',
      cost: { solar: 2200, bio: 1100, trust: 48 },
      unlockAt: { unitId: 'repair_bench', count: 2 },
      effect: { solarMult: 1.6, bioMult: 1.6 }
    },
    {
      id: 'repair_cafe',
      name: 'Sunday Repair Potluck',
      desc: 'Neighbors bring broken kettles, stories, and warm bread to the bench.',
      effectLabel: '×2 Repair Bench output',
      cost: { solar: 3600, bio: 1750, trust: 75 },
      unlockAt: { unitId: 'repair_bench', count: 4 },
      effect: { unitMult: { repair_bench: 2.0 } }
    },
    {
      id: 'silk_blades',
      name: 'Quiet Quilted Sails',
      desc: 'Feather the trailing edges so owls and sleepers love the wind looms.',
      effectLabel: '×1.9 Wind Loom output',
      cost: { solar: 6200, bio: 3100, trust: 115 },
      unlockAt: { unitId: 'wind_loom', count: 2 },
      effect: { unitMult: { wind_loom: 1.9 } }
    },
    {
      id: 'lumen_chime_net',
      name: 'Low-Power Mesh Hum',
      desc: 'Lumen’s sensors whisper weather readings over sunlight-sipping relays.',
      effectLabel: '×1.5 All Scrubbing',
      cost: { solar: 10500, bio: 5200, trust: 175 },
      unlockAt: { scrubbed: 18000 },
      effect: { scrubMult: 1.5 }
    },
    {
      id: 'heirloom_grafts',
      name: 'Heirloom Canopy Grafts',
      desc: 'Fruit trees and flowering vines gifted by elders from across the region.',
      effectLabel: '×2 Living Canopy Spire output',
      cost: { solar: 18000, bio: 9000, trust: 260 },
      unlockAt: { unitId: 'canopy_spire', count: 2 },
      effect: { unitMult: { canopy_spire: 2.0 } }
    },
    {
      id: 'open_horizon',
      name: 'Open-Source Horizon Charter',
      desc: 'Publish every schematic for free so nobody can ever lock the sky behind a paywall.',
      effectLabel: '×1.5 Scrubbing & ×1.4 Trust',
      cost: { solar: 30000, bio: 14500, trust: 380 },
      unlockAt: { scrubbed: 36000 },
      effect: { scrubMult: 1.5, trustMult: 1.4 }
    }
  ];

  // 8 Permanent Harmony Seed Perks (kept across all Journeys & Seasons)
  var PERKS = [
    {
      id: 'inventor_schematics',
      name: 'Inventor’s Schematics',
      desc: 'Margin notes from Lumen’s creator guide every new biome you visit.',
      effectLabel: '+30% Scrubbing per level',
      baseCost: 1,
      costStep: 2,
      maxLevel: 5,
      effectPerLevel: { scrubPct: 0.30 }
    },
    {
      id: 'gentle_solar',
      name: 'Gentle Solar Cells',
      desc: 'Fine-tuned low-glare cells sip even diffuse morning fog effortlessly.',
      effectLabel: '+35% Solar output per level',
      baseCost: 1,
      costStep: 2,
      maxLevel: 5,
      effectPerLevel: { solarPct: 0.35 }
    },
    {
      id: 'seed_library',
      name: 'Travelling Seed Library',
      desc: 'Tiny labeled envelopes of resilient clover, moss, and wildflowers.',
      effectLabel: '+35% Bio-Matter output per level',
      baseCost: 1,
      costStep: 2,
      maxLevel: 5,
      effectPerLevel: { bioPct: 0.35 }
    },
    {
      id: 'word_of_mouth',
      name: 'Warm Word of Mouth',
      desc: 'Letters from the last town arrive ahead of you—people already smile at Lumen.',
      effectLabel: '+30% Trust gain per level',
      baseCost: 2,
      costStep: 2,
      maxLevel: 5,
      effectPerLevel: { trustPct: 0.30 }
    },
    {
      id: 'memory_core',
      name: 'Lumen’s Memory Core',
      desc: 'Start each new biome with warm baseline energy and a calmer pulse.',
      effectLabel: '+40 starting Solar & +20 Bio per level',
      baseCost: 2,
      costStep: 2,
      maxLevel: 4,
      effectPerLevel: { startSolar: 40, startBio: 20 }
    },
    {
      id: 'sunlit_spores',
      name: 'Sunlit Wild Spores',
      desc: 'Drifting sunbeams bloom brighter and carry richer bursts of life.',
      effectLabel: '+50% Sunbeam & click rewards per level',
      baseCost: 2,
      costStep: 3,
      maxLevel: 4,
      effectPerLevel: { clickPct: 0.50 }
    },
    {
      id: 'shared_toolbox',
      name: 'Shared Toolbox',
      desc: 'Well-loved tools make every structure slightly cheaper to raise.',
      effectLabel: '−6% Unit costs per level',
      baseCost: 3,
      costStep: 3,
      maxLevel: 4,
      effectPerLevel: { costDiscount: 0.06 }
    },
    {
      id: 'overnight_watch',
      name: 'Quiet Overnight Watch',
      desc: 'Lumen gets even better at tending the filters peacefully while you rest.',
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

  function getCostScale(unitId) {
    var u = UNITS.find(function (x) { return x.id === unitId; });
    return u ? u.costScale : 1.15;
  }

  Sunseed.BIOMES = BIOMES;
  Sunseed.UNITS = UNITS;
  Sunseed.UPGRADES = UPGRADES;
  Sunseed.PERKS = PERKS;
  Sunseed.getBiome = getBiome;
  Sunseed.getBiomeGoal = getBiomeGoal;
  Sunseed.getBiomeSeedReward = getBiomeSeedReward;
  Sunseed.getCostScale = getCostScale;
})();
