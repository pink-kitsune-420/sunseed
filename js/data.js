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
      goal: 662800,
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
      blurb: 'Smog hangs low over the old mill basin outside Elena’s glasshouse. A quiet solar rover waits beside the workbench.'
    },
    {
      id: 'rust_harbor',
      name: 'Smog Valley · Creek Locks',
      eraLabel: 'Era II · Creek Locks',
      shortName: 'Era II',
      subtitle: 'Downriver canal locks · Old boathouse reach',
      goal: 1600000,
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
      goal: 4200000,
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
      goal: 10000000,
      baseSeeds: 12,
      aiProblem: 'Brick & concrete towers trap brutal summer glare while older roofs have strict weight limits.',
      aiRole: 'Transparent thermal airflow strips angle shade sails & balance neighborhood micro-grids—tracking only heat, breeze, and watts.',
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
      blurb: 'Downtown across the valley bridge, tired neighbors are wary of extractive corporate AI. Lumen stays transparent, community-led, and open on the porch e-ink display.'
    }
  ];

  // Valley Hotspot Landmarks (5 sites in Era I + 4 each in Eras II–IV)
  // Lumen runs a quick ~12s local scan (−1.0W, 0W in Eco Mode) to activate up to ×1.8 cleanup synergy!
  // Valley Hotspot Landmarks (5 sites in Era I + 4 each in Eras II–IV)
  // Each site starts at 0% until you install its 2 real-world physical setup steps (nursery mats, silt traps, filter boxes, etc.).
  // Once set up, nature + your deployed outdoor units steadily heal the site (+40% for Lumen's bench analysis, +40% for matching AI model = up to ×1.8!).
  var HOTSPOT_SCAN_CONFIG = {
    scanSec: 12,
    scanPowerDrawW: 1.0,
    scanBonus: 0.40,
    modelMatchBonus: 0.40
  };

  var VALLEY_LANDMARKS = [
    /* ERA I: SMOG VALLEY · MILL BASIN (Total = 662,800) */
    {
      id: 'sv_culvert',
      biomeId: 'smog_valley',
      order: 1,
      icon: '🌻',
      name: 'Glasshouse Yard & Ridge Ditch',
      goal: 1800,
      baseSiteScrub: 0.8,
      sampleMode: 'jar',
      pollutionNote: 'Mill ash and rust wash down the ridge ditch right outside Elena’s front steps, choking the soil.',
      scanNote: '“Your sample jar shows heavy-metal ash along the ditch lip. Sunflower and clover roots draw those metals right out of the soil once the silt trap stops fresh runoff.”',
      setupSteps: [
        { id: 'silt_trap', icon: '🪵', label: 'Build Gravel & Cedar Silt Trap', desc: 'Stops fresh mill ash from washing down the hillside ditch.', cost: { timber: 4, parts: 4 } },
        { id: 'root_mats', icon: '🌻', label: 'Plant Sunflower & Clover Root Mats', desc: 'Living roots from your nursery bays pull heavy metals out of the ditch soil.', cost: { sprouts: 16 } }
      ],
      matchModel: 'botany',
      matchModelLabel: 'Soil Botany (or Adaptive Moisture)',
      matchFallbackSoftware: 'sw_adaptive_drip',
      restoreLabel: '🌻 Open the Blooming Glasshouse Yard',
      perkLabel: '−15% roof soot · +10% rain catch',
      perk: { sootMult: 0.85, waterCatchMult: 1.10 },
      reward: { trust: 5, credits: 10 },
      celebrate: 'Bright yellow sunflowers and thick clover line Elena’s front ridge ditch—the first real strip of green outside the glasshouse.'
    },
    {
      id: 'sv_soot_lane',
      biomeId: 'smog_valley',
      order: 2,
      icon: '🏮',
      name: 'Hardware Lane & Bus Stop',
      goal: 9000,
      baseSiteScrub: 2.0,
      sampleMode: 'jar',
      pollutionNote: 'Oily exhaust grit coats the old bus shelter and dims the walk home along Hardware Lane.',
      scanNote: '“The swab you brought up is mostly dry carbon soot. A living cedar moss-wall box filters street-level dust while a clean solar lamp replaces the smoky lantern.”',
      setupSteps: [
        { id: 'moss_wall', icon: '🌿', label: 'Mount Cedar Moss-Wall Planter Box', desc: 'Living moss & clover catch airborne soot right beside the bus shelter.', cost: { timber: 8, sprouts: 18, parts: 6 } },
        { id: 'solar_lamp', icon: '☀', label: 'Wire Bus-Shelter Solar Lamp', desc: 'Replaces smoky kerosene with warm, steady off-grid amber light.', cost: { solarCells: 2, electronics: 2 } }
      ],
      matchModel: 'vision',
      matchModelLabel: 'Scrap Vision (or Micro-MPPT)',
      matchFallbackSoftware: 'sw_dynamo_mppt',
      restoreLabel: '🏮 Light the Bus-Stop Lanterns',
      perkLabel: '−15% roof soot · +15% scrap hauls',
      perk: { sootMult: 0.85, salvageMult: 1.15 },
      reward: { trust: 8, credits: 14 },
      celebrate: 'Warm amber solar light glows over the mossy bus shelter—neighbors pause along Hardware Lane to watch the haze thin out.'
    },
    {
      id: 'sv_creek_bend',
      biomeId: 'smog_valley',
      order: 3,
      icon: '🌿',
      name: 'Mill Culvert & Creek Bend',
      goal: 42000,
      baseSiteScrub: 5.5,
      sampleMode: 'jar',
      pollutionNote: 'Iron-heavy mill runoff pools behind the stone creek bend where native reeds used to clarify the water.',
      scanNote: '“Your creek-water jar is low on oxygen and thick with iron silt. Slowing the flow with a stone weir lets your algae and reed beds scrub the water clean.”',
      setupSteps: [
        { id: 'stone_weir', icon: '🪨', label: 'Stack Cedar & Stone Filter Weir', desc: 'Slows runoff behind the bend so heavy iron silt settles out.', cost: { timber: 10, parts: 10 } },
        { id: 'reed_biofilter', icon: '🧪', label: 'Seed Algae & Reed Bio-Filter', desc: 'Living algae cultures and reeds oxygenate and clarify the creek bend.', cost: { algae: 16, glass: 6 } }
      ],
      matchModel: 'botany',
      matchModelLabel: 'Soil Botany (or Grid Forecaster)',
      matchFallbackSoftware: 'sw_grid_forecaster',
      restoreLabel: '🌿 Open the Clear Creek Weir',
      perkLabel: '+15% renewable power · +15% bay yield',
      perk: { solarMult: 1.15, planterYieldMult: 1.15 },
      reward: { trust: 12, credits: 20 },
      celebrate: 'Clear water slips through the reed weir and two blue dragonflies skim the creek bend for the first time in years.'
    },
    {
      id: 'sv_smelter_yard',
      biomeId: 'smog_valley',
      order: 4,
      icon: '🏭',
      name: 'North Mill Yard & Vent Stacks',
      goal: 160000,
      baseSiteScrub: 14.0,
      sampleMode: 'radio',
      pollutionNote: 'Forty-year-old mill furnaces still belch heavy soot across the basin—the floor crew wants cleaner air too, if someone can prove a retrofit works without cutting shifts.',
      scanNote: '“Mara walked our plain-paper sensor logs straight into the shift office—the foreman actually agreed to test biochar stack scrubbers and solar waste-heat recovery on Stack Two.”',
      setupSteps: [
        { id: 'biochar_beds', icon: '🍄', label: 'Fit Biochar & Mycelium Stack Scrubbers', desc: 'Traps heavy soot and particulate right inside the mill’s active exhaust stacks.', cost: { biochar: 14, timber: 12 } },
        { id: 'repair_canopy', icon: '⚡', label: 'Wire Mill-Yard Solar & Heat Recovery', desc: 'Cuts the mill’s dirty fuel burn while keeping every mechanic’s shift running.', cost: { parts: 12, electronics: 4 } }
      ],
      matchModel: 'sw_grid_forecaster',
      matchModelLabel: 'Grid Forecaster (or Grid Sense)',
      matchFallbackModel: 'grid',
      restoreLabel: '🏭 Switch Stack Two to Clean Scrubbing',
      perkLabel: '−40% roof soot · +20% valley scrubbing · −10% power draw',
      perk: { sootMult: 0.60, scrubMult: 1.20, powerUseMult: 0.90 },
      reward: { trust: 16, credits: 28 },
      celebrate: 'Thick black plumes soften to clean white steam over the North Mill Yard—the tired foreman shakes Mara’s hand while mechanics pore over your open schematics.'
    },
    {
      id: 'sv_basin_meadow',
      biomeId: 'smog_valley',
      order: 5,
      icon: '☀',
      name: 'Mill Basin Clean Retrofit & Meadow',
      goal: 450000,
      baseSiteScrub: 30.0,
      sampleMode: 'radio',
      pollutionNote: 'With Stack Two proving the math, the rest of the mill is ready to convert alongside blooming wildflower meadows across the basin floor.',
      scanNote: '“Valley radio sensors show the remaining mill lines shifting onto clean wind and solar—paired with living meadow wind-breaks, the basin haze can lift for good.”',
      setupSteps: [
        { id: 'meadow_strips', icon: '🪁', label: 'Plant Basin Meadow Wind-Breaks', desc: 'Turns the dusty basin edge into cool, blooming wildflower meadow.', cost: { timber: 20, sprouts: 24, biochar: 12 } },
        { id: 'cluster_sync', icon: '💻', label: 'Link Mill Micro-Grid to Green Cluster', desc: 'Balances the mill’s clean machinery on solar, wind, and local models—zero shifts lost.', cost: { parts: 12, circuits: 4 } }
      ],
      matchModel: 'sw_valley_reasoner',
      matchModelLabel: 'Sparse-MoE Reasoner (or Local Coder)',
      matchFallbackModel: 'sw_coder_worker',
      restoreLabel: '☀ Open Clear Sky Over Mill Basin',
      perkLabel: '+25% valley scrubbing · Mill Basin Restored!',
      perk: { scrubMult: 1.25 },
      reward: { trust: 22, credits: 45 },
      celebrate: 'Clean white steam curls quietly from the retrofitted mill stacks while wildflowers ripple across Mill Basin—not one worker lost a shift, and the sky is bright blue.'
    },

    /* ERA II: CREEK LOCKS (Total = 1,600,000) */
    {
      id: 'rh_lock_gate',
      biomeId: 'rust_harbor',
      order: 1,
      icon: '⚓',
      name: 'Lock Gate Oil Trap',
      goal: 45000,
      baseSiteScrub: 12.0,
      sampleMode: 'jar',
      pollutionNote: 'Diesel sheen collects behind the rusted canal lock gates every rising tide.',
      scanNote: '“Your lock-water jar shows surface hydrocarbons. Oyster-mycelium straw booms catch the oil sheen cleanly before it drifts past Pier Four.”',
      setupSteps: [
        { id: 'straw_booms', icon: '🪵', label: 'Anchor Straw & Cedar Oil Booms', desc: 'Corrals floating diesel sheen inside the quiet lock pocket.', cost: { timber: 14, parts: 10 } },
        { id: 'oil_mycelium', icon: '🍄', label: 'Inoculate Booms with Oyster Mycelium', desc: 'Living mycelium breaks down trapped hydrocarbons naturally.', cost: { biochar: 10, sprouts: 16 } }
      ],
      matchModel: 'botany',
      matchModelLabel: 'Soil Botany',
      restoreLabel: '⚓ Open the Clean Lock Channel',
      perkLabel: '−15% soot · +15% hydro & solar',
      perk: { sootMult: 0.85, solarMult: 1.15 },
      reward: { trust: 10, credits: 20 },
      celebrate: 'Dockhands cheer as clean green water slips past Lock Gate Two without a trace of diesel sheen.'
    },
    {
      id: 'rh_pier_four',
      biomeId: 'rust_harbor',
      order: 2,
      icon: '⛵',
      name: 'Pier Four Timber Slip',
      goal: 180000,
      baseSiteScrub: 28.0,
      sampleMode: 'jar',
      pollutionNote: 'Tangled wire, rust flakes, and weathered scrap pile up beside the old boathouse slipway.',
      scanNote: '“Harbor swab confirms iron scale and salt crust. Reclaiming the scrap and adding solar tide filters clears the slipway fast.”',
      setupSteps: [
        { id: 'pier_sort', icon: '🛠', label: 'Build Pier Salvage & Wash Rack', desc: 'Turns rusted wire and driftwood into clean repair stock.', cost: { timber: 16, parts: 14 } },
        { id: 'slip_planters', icon: '🌿', label: 'Hang Salt-Tolerant Reed Planters', desc: 'Filters dock runoff right along the timber pilings.', cost: { algae: 18, glass: 8 } }
      ],
      matchModel: 'vision',
      matchModelLabel: 'Scrap Vision',
      restoreLabel: '⛵ Reopen the Boathouse Slip',
      perkLabel: '+20% scrap hauls · +15% bay yield',
      perk: { salvageMult: 1.20, planterYieldMult: 1.15 },
      reward: { trust: 14, credits: 28 },
      celebrate: 'Fresh cedar planks line Pier Four and Nadia launches her restored solar skiff at sunrise.'
    },
    {
      id: 'rh_heron_shoal',
      biomeId: 'rust_harbor',
      order: 3,
      icon: '🪶',
      name: 'Kelp & Heron Shoal',
      goal: 475000,
      baseSiteScrub: 55.0,
      sampleMode: 'radio',
      pollutionNote: 'Silted shallows east of the locks struggle to hold kelp or nesting reeds.',
      scanNote: '“Buoy telemetry shows low dissolved oxygen at slack tide. Anchored kelp rafts and solar aerators revive the shallows.”',
      setupSteps: [
        { id: 'kelp_rafts', icon: '🧪', label: 'Launch Anchored Kelp & Algae Rafts', desc: 'Floating nurseries pull excess nitrogen straight from the harbor.', cost: { algae: 24, timber: 18 } },
        { id: 'tide_aerator', icon: '⚡', label: 'Wire Solar Slack-Tide Aerator', desc: 'Keeps the shoal oxygenated overnight without diesel pumps.', cost: { solarCells: 4, electronics: 6 } }
      ],
      matchModel: 'sw_grid_forecaster',
      matchModelLabel: 'Grid Forecaster (or Grid Sense)',
      matchFallbackModel: 'grid',
      restoreLabel: '🪶 Welcome Back the Heron Shoal',
      perkLabel: '+20% valley scrubbing · −10% draw',
      perk: { scrubMult: 1.20, powerUseMult: 0.90 },
      reward: { trust: 18, credits: 36 },
      celebrate: 'Three great blue herons settle onto the kelp rafts as clear tidewater sparkles across the shoal.'
    },
    {
      id: 'rh_channel_clear',
      biomeId: 'rust_harbor',
      order: 4,
      icon: '🌊',
      name: 'Harbor Channel Clear',
      goal: 900000,
      baseSiteScrub: 95.0,
      sampleMode: 'radio',
      pollutionNote: 'Salt fog traps lingering industrial mist across the lower canal basin.',
      scanNote: '“Tide buoy logs show clean offshore breeze ready to sweep the basin once our wind filters and reasoner sync up.”',
      setupSteps: [
        { id: 'harbor_sails', icon: '🪁', label: 'Rig Canal Breeze Filter Sails', desc: 'Captures harbor salt-mist soot using quilted renewable sails.', cost: { timber: 24, parts: 22 } },
        { id: 'harbor_mesh', icon: '💻', label: 'Link Buoy Sensors to Green Cluster', desc: 'Coordinates every lock filter and harbor crew forecast locally.', cost: { electronics: 8, circuits: 4 } }
      ],
      matchModel: 'sw_valley_reasoner',
      matchModelLabel: 'Sparse-MoE Reasoner (or Local Coder)',
      matchFallbackModel: 'sw_coder_worker',
      restoreLabel: '🌊 Open the Bright Channel',
      perkLabel: '+25% scrubbing · Creek Locks Restored!',
      perk: { scrubMult: 1.25 },
      reward: { trust: 24, credits: 50 },
      celebrate: 'Salt and cedar replace diesel fumes across the entire canal reach—a harbor seal pops up right past the buoy!'
    },

    /* ERA III: QUARRY RIDGE (Total = 4,200,000) */
    {
      id: 'as_ridge_cistern',
      biomeId: 'ash_steppe',
      order: 1,
      icon: '💧',
      name: 'Cracked Ridge Cistern',
      goal: 180000,
      baseSiteScrub: 45.0,
      sampleMode: 'jar',
      pollutionNote: 'Rare rain rushes straight off the mined limestone ridge without soaking into the soil.',
      scanNote: '“Soil jar is chalky and bone-dry. Sealing the limestone cistern and laying shade cloth lets every drop linger.”',
      setupSteps: [
        { id: 'seal_cistern', icon: '🪨', label: 'Patch Limestone Cistern Cracks', desc: 'Holds scarce mountain rainfall cleanly instead of losing it to runoff.', cost: { parts: 18, timber: 18 } },
        { id: 'dew_cloth', icon: '💧', label: 'Stretch Ridge Dew-Catcher Nets', desc: 'Harvests cool dawn mist right into the upper basin.', cost: { glass: 12, sprouts: 24 } }
      ],
      matchModel: 'botany',
      matchModelLabel: 'Soil Botany',
      restoreLabel: '💧 Fill the Mended Ridge Cistern',
      perkLabel: '+25% rain catch · −15% soot',
      perk: { waterCatchMult: 1.25, sootMult: 0.85 },
      reward: { trust: 14, credits: 30 },
      celebrate: 'Cool rainwater fills the mended limestone basin, catching stars across its dark mirror at night.'
    },
    {
      id: 'as_east_swales',
      biomeId: 'ash_steppe',
      order: 2,
      icon: '🌱',
      name: 'East Contour Swales',
      goal: 620000,
      baseSiteScrub: 110.0,
      sampleMode: 'radio',
      pollutionNote: 'Chalk dust lifts off the dry eastern benches every windy afternoon.',
      scanNote: '“Slope sensor readings map 12-degree contour lines—biochar mulch and clover roots will lock the chalk dust down.”',
      setupSteps: [
        { id: 'stone_swales', icon: '🪵', label: 'Dig 12° Contour Swales', desc: 'Slows rainwater across the slope so dust turns back into living soil.', cost: { timber: 22, parts: 20 } },
        { id: 'chalk_biochar', icon: '🍄', label: 'Spread Biochar & Wild Thyme Mulch', desc: 'Holds moisture in chalky soil and anchors the afternoon dust.', cost: { biochar: 20, sprouts: 28 } }
      ],
      matchModel: 'vision',
      matchModelLabel: 'Scrap Vision',
      restoreLabel: '🌱 Open the Green Swale Terraces',
      perkLabel: '+20% bay yield · +20% scrap hauls',
      perk: { planterYieldMult: 1.20, salvageMult: 1.20 },
      reward: { trust: 18, credits: 40 },
      celebrate: 'Clover and wild thyme stitch the chalky slope together—the afternoon dust settles for good.'
    },
    {
      id: 'as_apricot_terrace',
      biomeId: 'ash_steppe',
      order: 3,
      icon: '🍑',
      name: 'Apricot Dew Terraces',
      goal: 1300000,
      baseSiteScrub: 210.0,
      sampleMode: 'radio',
      pollutionNote: 'High-elevation chill threatens young orchard saplings along the upper terrace.',
      scanNote: '“Ridge thermometer logs warn of 3 a.m. frost pockets. Thermal rock walls and frost-aware misting keep the saplings thriving.”',
      setupSteps: [
        { id: 'sapling_beds', icon: '🌿', label: 'Plant Hardy Apricot & Clover Guilds', desc: 'Deep roots stabilize the terrace and feed pollinators.', cost: { sprouts: 32, algae: 22 } },
        { id: 'frost_sensors', icon: '⚡', label: 'Mount Solar Frost-Alert Stakes', desc: 'Streams dawn temperature curves to your local Grid Forecaster.', cost: { solarCells: 5, electronics: 10 } }
      ],
      matchModel: 'sw_grid_forecaster',
      matchModelLabel: 'Grid Forecaster (or Grid Sense)',
      matchFallbackModel: 'grid',
      restoreLabel: '🍑 Open the Apricot Orchard',
      perkLabel: '+20% renewable power · +20% scrubbing',
      perk: { solarMult: 1.20, scrubMult: 1.20 },
      reward: { trust: 22, credits: 50 },
      celebrate: 'Pale blossoms open along Terrace Two while Elder Samira brings warm flatbread up the stone steps.'
    },
    {
      id: 'as_quarry_crown',
      biomeId: 'ash_steppe',
      order: 4,
      icon: '✨',
      name: 'Starlit Quarry Crown',
      goal: 2100000,
      baseSiteScrub: 340.0,
      sampleMode: 'radio',
      pollutionNote: 'Dry quarry haze still dulls the upper ridge skyline at dusk.',
      scanNote: '“Upper ridge relays show steady night breeze. Linking our wind towers and Sparse-MoE Reasoner clears the crown.”',
      setupSteps: [
        { id: 'crown_windbreak', icon: '🪁', label: 'Raise Ridge Wind-Break Trellises', desc: 'Shelters young saplings and traps drifting quarry dust.', cost: { timber: 30, biochar: 24 } },
        { id: 'crown_relay', icon: '💻', label: 'Sync Ridge Weather Array', desc: 'Balances dew, wind, and shade across the entire upper ridge.', cost: { parts: 26, circuits: 6 } }
      ],
      matchModel: 'sw_valley_reasoner',
      matchModelLabel: 'Sparse-MoE Reasoner',
      restoreLabel: '✨ Crown the Green Ridge',
      perkLabel: '+25% scrubbing · Quarry Ridge Restored!',
      perk: { scrubMult: 1.25 },
      reward: { trust: 30, credits: 65 },
      celebrate: 'From the ridge crown, clean stars shine clear down to the creek locks and Elena’s hilltop glasshouse.'
    },

    /* ERA IV: VALLEY COMMONS (Total = 10,000,000) */
    {
      id: 'hs_stairwell_seven',
      biomeId: 'hollow_spire',
      order: 1,
      icon: '🪴',
      name: 'Stairwell Seven Courtyard',
      goal: 500000,
      baseSiteScrub: 140.0,
      sampleMode: 'jar',
      pollutionNote: 'Concrete glare bakes the shaded courtyard between the old downtown mill apartments.',
      scanNote: '“Air-dust sample from the courtyard shows fine brick soot. Hanging fern boxes and greywater reeds cool it five degrees.”',
      setupSteps: [
        { id: 'fern_trellis', icon: '🪴', label: 'Hang Cedar Fern & Moss Trellises', desc: 'Cools sun-baked brick walls and catches street dust.', cost: { timber: 26, sprouts: 36 } },
        { id: 'court_reeds', icon: '🧪', label: 'Plumb Courtyard Greywater Reed Box', desc: 'Filters apartment rain runoff right into the planters.', cost: { algae: 28, glass: 16 } }
      ],
      matchModel: 'botany',
      matchModelLabel: 'Soil Botany',
      restoreLabel: '🪴 Open the Courtyard Ferns',
      perkLabel: '−15% soot · +20% bay yield',
      perk: { sootMult: 0.85, planterYieldMult: 1.20 },
      reward: { trust: 20, credits: 45 },
      celebrate: 'Someone paints a crisp sage leaf beside Stairwell Seven as hanging ferns cool the whole breezeway.'
    },
    {
      id: 'hs_alley_heatwall',
      biomeId: 'hollow_spire',
      order: 2,
      icon: '🪁',
      name: 'Alley Heat-Island Wall',
      goal: 1500000,
      baseSiteScrub: 320.0,
      sampleMode: 'radio',
      pollutionNote: 'West-facing brick traps exhausting summer heat across the downtown lane.',
      scanNote: '“Thermal strip sensors map the hottest reflection angles—painted shade sails and solar mist cool the whole alley.”',
      setupSteps: [
        { id: 'shade_sails', icon: '🪁', label: 'Rig Painted Alley Shade Sails', desc: 'Breaks afternoon glare and gives swifts cool nesting ledges.', cost: { timber: 32, parts: 28 } },
        { id: 'wall_solar', icon: '⚡', label: 'Wire Rooftop Micro-Grid Balancers', desc: 'Shares clean shaded breeze power across neighboring porches.', cost: { solarCells: 6, electronics: 14 } }
      ],
      matchModel: 'sw_grid_forecaster',
      matchModelLabel: 'Grid Forecaster',
      restoreLabel: '🪁 Celebrate the Cool Alleyway',
      perkLabel: '+25% renewable power · −10% draw',
      perk: { solarMult: 1.25, powerUseMult: 0.90 },
      reward: { trust: 25, credits: 55 },
      celebrate: 'Terracotta and sage shade sails ripple overhead while swifts tuck nests under the cool ledges.'
    },
    {
      id: 'hs_makers_roof',
      biomeId: 'hollow_spire',
      order: 3,
      icon: '💻',
      name: 'Quiet Makers Roof Garden',
      goal: 3000000,
      baseSiteScrub: 620.0,
      sampleMode: 'radio',
      pollutionNote: 'Neighbors want open, solar-powered tools on the rooftops—not opaque corporate black boxes.',
      scanNote: '“Rooftop load sensors show plenty of margin for lightweight biochar boxes and an open community repair terminal.”',
      setupSteps: [
        { id: 'roof_planters', icon: '🍄', label: 'Install Lightweight Biochar Roof Boxes', desc: 'Turns bare tar roofs into cool, weight-safe green gardens.', cost: { biochar: 30, timber: 36 } },
        { id: 'open_kiosk', icon: '💻', label: 'Set Up Open-Source Rooftop Kiosk', desc: 'Shares plain-paper plans and local solar logs with six roofs.', cost: { electronics: 16, circuits: 8 } }
      ],
      matchModel: 'sw_coder_worker',
      matchModelLabel: 'Local Coder Worker',
      restoreLabel: '💻 Open the Rooftop Commons',
      perkLabel: '+25% scrubbing · +25% scrap hauls',
      perk: { scrubMult: 1.25, salvageMult: 1.25 },
      reward: { trust: 30, credits: 70 },
      celebrate: 'Six neighboring roofs sprout cedar planter boxes and open solar power logs—no secrets, just shared craft.'
    },
    {
      id: 'hs_sky_canopy',
      biomeId: 'hollow_spire',
      order: 4,
      icon: '🌳',
      name: 'Valley Commons Sky Canopy',
      goal: 5000000,
      baseSiteScrub: 1100.0,
      sampleMode: 'radio',
      pollutionNote: 'One last band of urban haze hangs above the downtown bridge.',
      scanNote: '“Full-valley radio sensors show every district ready to link—one last green canopy corridor finishes the skyline.”',
      setupSteps: [
        { id: 'bridge_canopy', icon: '🌳', label: 'Plant the Bridge Trellis Corridor', desc: 'Connects downtown rooftops directly back to the mill basin.', cost: { sprouts: 48, biochar: 34, timber: 40 } },
        { id: 'valley_mesh', icon: '✨', label: 'Unify All Districts on Off-Grid Cluster', desc: 'Runs Elena’s open Sparse-MoE ecology model across the whole valley.', cost: { parts: 40, circuits: 10 } }
      ],
      matchModel: 'sw_valley_reasoner',
      matchModelLabel: 'Sparse-MoE Reasoner',
      restoreLabel: '🌳 Celebrate the Living Valley',
      perkLabel: '+30% scrubbing · All of Smog Valley Blooms!',
      perk: { scrubMult: 1.30 },
      reward: { trust: 40, credits: 100 },
      celebrate: 'From Elena’s hilltop glasshouse to the downtown rooftops, Smog Valley breathes clear, sunlit green!'
    }
  ];

  // 4-Chapter "Elena's Mission" Arc (Clear North Star tying together Valley Landmarks, 5W AI/Cluster & Community Trust)
  var ELENA_MISSION_CHAPTERS = [
    {
      id: 'ch_1_shutter',
      num: 1,
      title: 'Chapter I · Open the Shutter',
      subtitle: 'Wake the glasshouse and heal the ash-choked ridge ditch right outside Elena’s door.',
      rewardLabel: '+6 ♡ Standing · +12 🪙 · +15 Eng XP',
      reward: { trust: 6, credits: 12, engXp: 15 },
      journal: 'Chapter I Complete (Open the Shutter): Sunflowers and clover line the ridge ditch—Elena’s glasshouse is awake again.',
      objectives: [
        { id: 'care', label: 'Rinse the roof glass & harvest your first sprouts' },
        { id: 'strip', label: 'Analyze the yard soil & deploy your first remediation plot (Build tab)' },
        { id: 'site1', label: 'Restore Site #1: Glasshouse Yard & Ridge Ditch' }
      ]
    },
    {
      id: 'ch_2_steady_hands',
      num: 2,
      title: 'Chapter II · Steady Hands',
      subtitle: 'Reinforce Lumen’s hardware, ship Elena’s notebook code, and brighten Hardware Lane for your neighbors.',
      rewardLabel: '+10 ♡ Standing · +20 🪙 · +25 Eng XP',
      reward: { trust: 10, credits: 20, engXp: 25 },
      journal: 'Chapter II Complete (Steady Hands): Hardware Lane glows with solar lanterns and neighbors are stopping by the porch.',
      objectives: [
        { id: 'tier1', label: 'Repair Lumen to Stage 2 (Seal Visor & Wired Bus)' },
        { id: 'sw1', label: 'Ship your first Elena Software Design (AI Lab)' },
        { id: 'coop1', label: 'Complete a Neighbor Request or Team Project' },
        { id: 'site2', label: 'Restore Site #2: Hardware Lane & Bus Stop' }
      ]
    },
    {
      id: 'ch_3_local_compute',
      num: 3,
      title: 'Chapter III · Clean Local Compute',
      subtitle: 'Refurbish Elena’s 3D printer, link Green Compute Nodes, and clarify the Mill Culvert & Creek Bend.',
      rewardLabel: '+14 ♡ Standing · +30 🪙 · +35 Eng XP',
      reward: { trust: 14, credits: 30, engXp: 35 },
      journal: 'Chapter III Complete (Clean Local Compute): Fanless green blades hum beside the battery rack—proving local open AI works.',
      objectives: [
        { id: 'printer', label: 'Refurbish Elena’s Solar 3D Printer (Team Project)' },
        { id: 'node1', label: 'Mount your first Green Compute Node (Build tab)' },
        { id: 'worker1', label: 'Ship a Local Worker Model (Grid, Coder, or Reasoner)' },
        { id: 'site3', label: 'Restore Site #3: Mill Culvert & Creek Bend' }
      ]
    },
    {
      id: 'ch_4_blue_sky',
      num: 4,
      title: 'Chapter IV · Blue Sky Over Smog Valley',
      subtitle: 'Clear the last haze over Mill Basin, unite the neighborhood, and welcome Elena home.',
      rewardLabel: '+25 ♡ Standing · +50 🪙 · +1 ✿ Harmony Seed',
      reward: { trust: 25, credits: 50, harmonySeeds: 1 },
      journal: 'Chapter IV Complete (Blue Sky Over Smog Valley): Sunflowers and clear sky stretch across Mill Basin—Elena is coming home!',
      objectives: [
        { id: 'trust100', label: 'Reach Lv.4 Community Standing (100 ♡)' },
        { id: 'site4', label: 'Restore Site #4: North Mill Yard & Vent Stacks' },
        { id: 'site5', label: 'Restore Site #5: Mill Basin Clean Retrofit & Meadow' }
      ]
    }
  ];

  function getLandmarksForBiome(biomeId) {
    return VALLEY_LANDMARKS.filter(function (l) { return l.biomeId === biomeId; });
  }

  // Greenhouse Bench Bio-Systems (cozy & forgiving — zero plant or algae death!)
  var CROPS = [
    {
      id: 'clover',
      name: 'Clover & Sunflowers',
      shortName: 'Sprouts',
      icon: '☘',
      zone: 'sun',
      cropKey: 'sprouts',
      bioRatio: 1,
      growSec: 105,
      drainPerSec: 0.34,
      meterIcon: '💧',
      meterLabel: 'Water',
      actionVerb: '💧 Water',
      yield: { sprouts: 14 },
      scrubPerSec: 0,
      unlockStage: 0,
      unlockCost: null,
      unlockTitle: null,
      unlockDesc: null,
      guideLabel: '☘ Sprouts: +14 ☘ (~1.8m) · 1→1 🌱 or share Porch Baskets for ♡',
      desc: 'Native sprouts & blooms (~1.8m) · +14 ☘'
    },
    {
      id: 'algae',
      name: 'Algae Photobioreactor',
      shortName: 'Algae',
      icon: '🧪',
      zone: 'sun',
      cropKey: 'algae',
      bioRatio: 2,
      growSec: 170,
      drainPerSec: 0.32,
      meterIcon: '⚖',
      meterLabel: 'pH/Light',
      actionVerb: '⚖ Balance',
      yield: { algae: 14, scrub: 12 },
      scrubPerSec: 0.30,
      unlockStage: 2,
      researchSec: 110,
      unlockCost: { bio: 30, glass: 8, parts: 6 },
      unlockTitle: '🧪 Algae Photobioreactor Blueprint',
      unlockDesc: 'Bubbling glass algae tube that scrubs CO₂ live while growing 🧪 Algae (1→2 🌱). Also unlocks the Algae & Reed Bio-Basin in Build!',
      guideLabel: '🧪 Algae: +14 🧪 & clears CO₂ (~2.8m) · 1→2 🌱',
      desc: 'Bubbling glass algae tube (~2.8m) · +14 🧪 & scrubs CO₂ live!'
    },
    {
      id: 'mycelium',
      name: 'Mycelium Biochar Tray',
      shortName: 'Biochar',
      icon: '🍄',
      zone: 'shade',
      cropKey: 'biochar',
      bioRatio: 3,
      growSec: 210,
      drainPerSec: 0.30,
      meterIcon: '💧',
      meterLabel: 'Humidity',
      actionVerb: '💧 Mist',
      yield: { biochar: 15 },
      scrubPerSec: 0,
      unlockStage: 3,
      researchSec: 165,
      unlockCost: { bio: 85, timber: 14, parts: 12, electronics: 4 },
      unlockTitle: '🍄 Mycelium Biochar Blueprint',
      unlockDesc: 'Opens your first 2 cool, shaded Mushroom Rack bays growing 🍄 Biochar (+15 🍄 · 1→3 🌱 — oyster mushrooms thrive in shade, never direct sun!). Also unlocks the Solar Biochar & Mycelium Scrubber in Build!',
      guideLabel: '🍄 Biochar: +15 🍄 (~3.5m) · 1→3 🌱',
      desc: 'Carbon & spore filter cartridges (~3.5m) · +15 🍄 for scrubbers'
    }
  ];

  // Physical material costs for sunlit bench bays 0..5 (bays 0..1 start unlocked)
  var PLANTER_SLOT_COSTS = [
    null,
    null,
    { timber: 4, glass: 3, parts: 3 },
    { timber: 10, glass: 6, parts: 6 },
    { timber: 20, glass: 12, parts: 12 },
    { timber: 36, glass: 20, parts: 22 }
  ];

  // Physical material costs for shaded lower-rack mushroom bays 6..11 (first 2 open with Biochar)
  var SHADE_SLOT_COSTS = [
    null,
    null,
    { timber: 10, electronics: 2 },
    { timber: 20, electronics: 4 },
    { timber: 38, electronics: 8 },
    { timber: 64, electronics: 14 }
  ];

  var BAY_BUILD_SEC = 15;
  var SHADE_BAY_BUILD_SEC = 18;

  // 7-Material Valley Recycling strip/refine & Community Co-Op Barter prices
  var RECYCLE_RECIPES = {
    cells: { from: 'parts', ratio: 4, unlockStage: 2, label: '4⚙→1🔋' },
    electronics: { from: 'parts', ratio: 4, unlockStage: 2, label: '4⚙→1🔌' },
    circuits: { from: 'electronics', ratio: 3, unlockStage: 3, label: '3🔌→1💾' }
  };

  var COOP_BARTER_SHOP = {
    timber: { creditCost: 5, yield: 3, unlockStage: 1, icon: '🪵', name: 'Wood' },
    glass: { creditCost: 6, yield: 3, unlockStage: 1, icon: '🪟', name: 'Glass' },
    parts: { creditCost: 6, yield: 3, unlockStage: 1, icon: '⚙', name: 'Hardware' },
    solarCells: { creditCost: 10, yield: 2, unlockStage: 1, icon: '☀️', name: 'Solar Cells' },
    cells: { creditCost: 12, yield: 2, unlockStage: 2, icon: '🔋', name: 'Battery Cells' },
    electronics: { creditCost: 10, yield: 2, unlockStage: 2, icon: '🔌', name: 'Electronics' },
    circuits: { creditCost: 18, yield: 1, unlockStage: 3, icon: '💾', name: 'Circuit Boards' }
  };

  // Local Cluster RAM & Active Model Loadout (grounded LPDDR5X unified-memory scale)
  var CLUSTER_RAM_CONFIG = {
    baseRamGb: 8,         // Lumen's 5W unified-memory board
    osRamGb: 2,           // Lumen-OS core (stays awake & chatty even in Eco Mode)
    ramPerLumenTier: 4,   // +4 GB unified RAM per Lumen hardware upgrade (up to 20 GB)
    ramPerComputeNode: 8, // +8 GB unified RAM per wall-mounted Green Compute Node (up to 68 GB total)
    codingPowerDrawW: 2.0 // Live compute draw during Agentic Coding (0W when parked in Eco Mode)
  };

  // 3 Local Mini-Models trained on Lumen's board using live continuous Watt draw (Lv.0 -> Lv.10)
  // Once Lv.1+, each loaded mini-model reserves 2 GB RAM and sips 0.25W standby (0W parked in Eco Mode)
  var MODEL_TRAIN_POWER_DRAW = 1.8; // W live compute draw while training a mini-model
  var MINI_MODELS = [
    {
      id: 'vision',
      icon: '🔍',
      name: 'Scrap Vision',
      ramGb: 2,
      idlePowerW: 0.25,
      maxLevel: 10,
      baseSec: 15,
      secStep: 2,
      trainSec: 15,
      effectPerLv: '+6% Valley scan speed · +12% auto-salvage rares',
      desc: 'Desk: speeds Valley sample/sensor scans & matches salvage sites. Linked (Magnetic Sorter / Salvage Gear): spots intact rare components on automated sorting only.'
    },
    {
      id: 'botany',
      icon: '🌱',
      name: 'Soil Botany',
      ramGb: 2,
      idlePowerW: 0.25,
      maxLevel: 10,
      baseSec: 15,
      secStep: 2,
      trainSec: 15,
      effectPerLv: '+4% bio-gear · +6% auto-bay speed (T1) & yield (T2)',
      desc: 'Desk: tunes outdoor bio-strips & matches soil sites. Wired Bus (T1): dials automated drip bay speed. Brass Arm (T2): boosts automated harvest yield.'
    },
    {
      id: 'grid',
      icon: '⚡',
      name: 'Grid Sense',
      ramGb: 2,
      idlePowerW: 0,
      maxLevel: 10,
      baseSec: 15,
      secStep: 2,
      trainSec: 15,
      effectPerLv: '−3% AI draw · +4% solar/wind MPPT & −3% grid draw (T1)',
      desc: 'Desk: trims Lumen’s own AI compute draw & matches power sites. Wired Bus (T1): optimizes Solar/Wind/Hydro MPPT & trims wired greenhouse rig draw.'
    }
  ];

  // 6 Elena Notebook Software Designs & Agentic Coding Specs (3 permanent 0 GB firmware patches + 3 loadable Local Worker Models)
  var ELENA_SOFTWARE_SPECS = [
    {
      id: 'sw_adaptive_drip',
      kind: 'firmware',
      icon: '💧',
      name: 'Adaptive Moisture Scheduler',
      codeRamGb: 2,
      codeSec: 35,
      requires: { minStage: 1 },
      elenaNote: '“Half our morning pours evaporate before the clover wakes up—a tiny moisture hysteresis loop fixes it.”',
      steps: ['Reading Elena’s moisture-curve notes…', 'Drafting hysteresis loop & unit tests…', 'Running midday sensor bench test…'],
      effectSummary: '−15% water per tend & +12% bay growth (0 GB firmware)',
      reviewPrompt: 'Bench test caught a bug: when warm midday sun hits the metal soil probe, readings drift dry for a few seconds and trigger rapid false watering alerts.',
      choices: [
        {
          label: 'Average readings over a short window and ignore brief single-probe spikes while glass warms',
          cleanCommit: true,
          reply: '“Spot on! Patching the rolling average now—tests should go green in seconds.”'
        },
        {
          label: 'Raise the moisture target by 10% so short dry dips stop tripping the alert',
          cleanCommit: false,
          reply: '“Hmm, that quieted the false alerts, but the soak test flagged over-watering—give me a bit longer to trace the probe drift and fix it cleanly.”'
        }
      ]
    },
    {
      id: 'sw_dynamo_mppt',
      kind: 'firmware',
      icon: '☀',
      name: 'Micro-MPPT Solar Controller',
      codeRamGb: 2,
      codeSec: 45,
      requires: { minStage: 1 },
      elenaNote: '“Basic charge controllers waste a fifth of cloudy-day light. Your board can track the voltage knee in ten lines of C.”',
      steps: ['Mapping cloudy-day voltage curves…', 'Coding low-light MPPT tracker…', 'Running passing-cloud bench test…'],
      effectSummary: '+18% renewable power & +20% backup dynamo crank (0 GB firmware)',
      reviewPrompt: 'Test failed on cloudy light: Lumen’s draft controller kept resetting its search whenever a cloud passed, dropping panel output to zero for two seconds every time.',
      choices: [
        {
          label: 'Lock the controller to a fixed midday voltage whenever cloud cover rolls in',
          cleanCommit: false,
          reply: '“No more dropouts, though the dawn light test failed low—give me extra time to trace the tracking reset and patch it properly.”'
        },
        {
          label: 'Clamp the step size and resume tracking from the last working voltage instead of resetting to zero',
          cleanCommit: true,
          reply: '“That’s the exact bug! Patching the resume clamp now—passing clouds should glide smoothly.”'
        }
      ]
    },
    {
      id: 'sw_quant_weights',
      kind: 'firmware',
      icon: '🗜',
      name: '4-Bit Weight Quantizer',
      codeRamGb: 4,
      codeSec: 55,
      requires: { minTierOrModel: true },
      elenaNote: '“Pack bulk weights cleanly to 4-bit integers and keep sensitive calibration layers in 16-bit—cooler board, faster loops.”',
      steps: ['Profiling weight precision sensitivity…', 'Packing 4-bit quantized kernels…', 'Validating against valley soil tests…'],
      effectSummary: '−25% loaded model standby watts & +30% training/coding speed (0 GB core patch)',
      reviewPrompt: 'Unit tests failed after compressing the model: soil-moisture numbers came back garbled even though the rest of the model ran faster and cooler.',
      choices: [
        {
          label: 'Keep sensor-input and calibration layers at 16-bit while compressing bulk layers to 4-bit',
          cleanCommit: true,
          reply: '“Aha—keeping the sensor layer at 16-bit fixed the drift right away! Finishing the build now.”'
        },
        {
          label: 'Keep uniform 4-bit compression and round the soil probe readings to coarser steps to match',
          cleanCommit: false,
          reply: '“The coarse rounding failed our calibration accuracy check—hang tight while I isolate the sensitive layers and re-quantize cleanly.”'
        }
      ]
    },
    {
      id: 'sw_grid_forecaster',
      kind: 'worker',
      icon: '🌦',
      name: 'Valley Grid Forecaster',
      codeRamGb: 6,
      codeSec: 75,
      workerRamGb: 6,
      workerIdleW: 0.6,
      requires: { computeNodes: 1 },
      elenaNote: '“One wall blade gives us enough RAM for a silent local weather & load forecaster—no cloud APIs, just barometer curves and daylight math.”',
      steps: ['Ingesting local weather & battery logs…', 'Distilling 6 GB local forecaster weights…', 'Running dusk-to-dawn dry-run test…'],
      effectSummary: 'Unlocks 6 GB Local Worker (0.6W): +25% renewable power & −20% load draw while loaded',
      workerPerkLabel: '+25% renewable power · −20% draw',
      reviewPrompt: 'Dry-run bug: the 6 GB forecaster predicted tomorrow’s rain fine, then drained the battery anyway because it forgot the greenhouse night lamp turns on at dusk.',
      choices: [
        {
          label: 'Feed live dusk-load logs into the forecast loop so it reserves headroom before sunset',
          cleanCommit: true,
          reply: '“Clean fix! Wiring the dusk-load log in now—final dry-run will wrap up in just a moment.”'
        },
        {
          label: 'Hard-code a flat 25% reserve floor on the battery meter after 5 PM',
          cleanCommit: false,
          reply: '“That flat floor tripped false alarms on sunny evenings—give me a bit longer to fold the real night-lamp curve into the model.”'
        }
      ]
    },
    {
      id: 'sw_coder_worker',
      kind: 'worker',
      icon: '💻',
      name: 'Local Coder Worker (~12B)',
      codeRamGb: 8,
      codeSec: 95,
      workerRamGb: 8,
      workerIdleW: 0.8,
      requires: { computeNodes: 1 },
      elenaNote: '“A quantized 12B specialist sitting quietly on a wall blade can write tests and check schematics right beside us on sun and wind.”',
      steps: ['Indexing Elena’s open-source code notes…', 'Quantizing 12B local coder specialist…', 'Running sandboxed firmware test suite…'],
      effectSummary: 'Unlocks 8 GB Local Worker (0.8W): +40% Research, Blueprint & Agentic Coding speed while loaded',
      workerPerkLabel: '+40% Research & Coding speed',
      reviewPrompt: 'Sandbox check flagged an issue: the 12B coder wrote a clever vent-timing patch, then tried to overwrite the live relay config before running the safety tests.',
      choices: [
        {
          label: 'Let it write directly to a backup relay slot and auto-revert if the greenhouse controller reboots',
          cleanCommit: false,
          reply: '“The reboot fallback still flickered the vent relays in simulation—give me extra time to build a proper read-only test sandbox instead.”'
        },
        {
          label: 'Put the coder behind a read-only sandbox so patches only flash after tests pass and you approve',
          cleanCommit: true,
          reply: '“Smart call! Locking down the sandbox guard now—green tests coming right up.”'
        }
      ]
    },
    {
      id: 'sw_valley_reasoner',
      kind: 'worker',
      icon: '🌿',
      name: 'Sparse-MoE Valley Reasoner',
      codeRamGb: 12,
      codeSec: 120,
      workerRamGb: 16,
      workerIdleW: 1.4,
      requires: { computeNodes: 2 },
      elenaNote: '“The big one—a sparse Mixture-of-Experts model across your wall blades. Only a tiny slice activates per thought, so sun and wind power frontier-class ecology locally.”',
      steps: ['Linking wall blades into unified memory pool…', 'Routing sparse expert layers (~3B active draw)…', 'Running thermal & load soak test…'],
      effectSummary: 'Unlocks 16 GB Local Worker (1.4W): +35% Valley Scrubbing, +25% Bio-Yield & +20% Standing gains while loaded',
      workerPerkLabel: '+35% Scrub · +25% Bio · +20% ♡',
      reviewPrompt: 'Thermal warning on the wall rack: the 16 GB model woke up too many expert layers at once during a soil query, spiking draw past what your solar panels expect.',
      choices: [
        {
          label: 'Cap active routing to the top two experts per step and unload idle shards between queries',
          cleanCommit: true,
          reply: '“That dropped the spike immediately! Running one quick cool-down soak test before shipping.”'
        },
        {
          label: 'Lower the cluster clock speed across all wall blades so the spike stays under thermal limits',
          cleanCommit: false,
          reply: '“Underclocking kept the blades cool, but latency timed out on soil queries—give me longer to rewrite the sparse router cleanly.”'
        }
      ]
    }
  ];

  // 12 Handcrafted Human-in-the-Loop Field Tunings (−1.6W live draw during 14s simulation)
  // Solved fixes are PERMANENT (+5% standard, +8% Sharp Eye; non-Sharp-Eye notes can be re-tuned later).
  // Blindly following AI at neighbors' expense lowers Valley Standing (−2 ♡) until you re-tune it.
  var CODESIGN_POWER_DRAW = 1.6; // W live compute draw while simulating a Field Tuning
  var CODESIGN_SIM_SEC = 14;
  var CODESIGN_SPRINTS = [
    {
      id: 'sprint_solar_cracks',
      title: 'Dusty Glass & Solar Cells',
      modelId: 'vision',
      boostKind: 'scrap',
      prompt: 'Lumen’s camera keeps tossing aside salvaged glass and solar cells—mill soot settles into tiny surface scratches and looks like deep cracks.',
      choices: [
        {
          label: 'Keep the strict check—better to toss good glass than install a cracked piece',
          sharpEye: false,
          reply: 'Lumen stays cautious and avoids bad pieces, though a few dusty keepers get set aside.',
          boostLabel: '+5% Rare Scrap'
        },
        {
          label: 'Turn down the camera’s sensitivity so fewer panes get flagged',
          sharpEye: false,
          reply: 'More pieces pass through quickly, with a couple of chipped ones you catch by hand.',
          boostLabel: '+5% Rare Scrap'
        },
        {
          label: 'Give each piece a quick wipe and shine a side light so only real cracks cast a shadow',
          sharpEye: true,
          reply: 'Side-lighting makes real hairlines stand out while ignoring harmless dust—Lumen saves the new check right away.',
          boostLabel: '+8% Rare Scrap',
          bonusReward: { credits: 6 }
        }
      ]
    },
    {
      id: 'sprint_watering_rhythm',
      title: 'Midday Watering',
      modelId: 'botany',
      boostKind: 'bay',
      prompt: 'Lumen reminds you to water the sunlit trays right around noon, when the glasshouse is warmest and half the water dries off the soil before roots take it in.',
      choices: [
        {
          label: 'Move the watering reminders to cool morning and evening hours instead',
          sharpEye: true,
          reply: 'Cooler pours sink straight into the roots instead of steaming off the glass—Lumen shifts its schedule.',
          boostLabel: '+8% Bay Speed',
          bonusReward: { water: 12 }
        },
        {
          label: 'Stick with noon reminders so the topsoil never looks dry in bright sun',
          sharpEye: false,
          reply: 'The trays stay damp through the afternoon, though the rain barrel works a little harder.',
          boostLabel: '+5% Bay Speed'
        },
        {
          label: 'Wait until the soil is dry all the way through before watering',
          sharpEye: false,
          reply: 'Stretches each refill a bit, though sprouts pause briefly while waiting for a pour.',
          boostLabel: '+5% Bay Speed'
        }
      ]
    },
    {
      id: 'sprint_porch_card',
      title: 'Porch Clover Notes',
      requires: { minTrust: 12 },
      modelId: 'botany',
      boostKind: 'bay',
      prompt: 'A couple of neighbors asked how to grow clover boxes on their porches. Lumen put together four dense pages of humidity and soil charts on the screen.',
      choices: [
        {
          label: 'Copy out the full charts on scrap paper so none of the numbers are missing',
          sharpEye: false,
          reply: 'A retired engineer down the lane loves the tables, though most neighbors only skim the first line.',
          boostLabel: '+5% Bay Speed'
        },
        {
          label: 'Boil it down to a few leaf sketches and a simple finger-check for damp soil',
          sharpEye: true,
          reply: 'Plain sketches and a quick soil check make sense at a glance—neighbors tuck notes into their pockets right on the porch.',
          boostLabel: '+8% Bay Speed',
          bonusReward: { trust: 2, credits: 5 }
        },
        {
          label: 'Just leave the full charts up on the terminal when people stop by',
          sharpEye: false,
          reply: 'Tidy and paper-free, though folks still tap the glass to ask how much water a tray takes.',
          boostLabel: '+5% Bay Speed'
        }
      ]
    },
    {
      id: 'sprint_night_heater',
      title: 'Chilly Greenhouse Nights',
      requires: { nightOrDay2: true },
      modelId: 'grid',
      boostKind: 'power',
      prompt: 'To save battery overnight, Lumen wants to switch the seedling bench warmer completely off once the sun sets—even though frost creeps up the glass by 3 a.m.',
      choices: [
        {
          label: 'Shut the warmer off at sunset and let the battery stay as full as possible',
          sharpEye: false,
          reply: 'The battery wakes up fuller, though the seedlings shiver and start the morning slowly.',
          boostLabel: '+5% Green Power'
        },
        {
          label: 'Keep the warmer running steady all night so the trays never chill',
          sharpEye: false,
          reply: 'Cozy and warm until dawn, though the battery bank drains faster overnight.',
          boostLabel: '+5% Green Power'
        },
        {
          label: 'Set a gentle 14°C floor and pulse warmth only under active trays',
          sharpEye: true,
          reply: 'Short, targeted pulses save most of the wattage while keeping every root comfortable until sunrise.',
          boostLabel: '+8% Green Power',
          bonusReward: { credits: 6 }
        }
      ]
    },
    {
      id: 'sprint_creek_dew',
      title: 'Morning Creek Mist',
      modelId: 'botany',
      boostKind: 'bay',
      prompt: 'Lumen’s forecast expects dry soil on every sunny day, missing the cool fog that drifts up from the creek each morning.',
      choices: [
        {
          label: 'Jot down three mornings of window dew so Lumen learns the valley’s real rhythm',
          sharpEye: true,
          reply: 'Pairing your own morning notes with Lumen’s weather curve dials in the local dew right away.',
          boostLabel: '+8% Bay Speed',
          bonusReward: { water: 14 }
        },
        {
          label: 'Stick with the standard regional table so the forecast stays consistent',
          sharpEye: false,
          reply: 'Steady enough on rainy weeks, though a little gloomy during dry sunny stretches.',
          boostLabel: '+5% Bay Speed'
        },
        {
          label: 'Ignore the forecast altogether and check every tray by eye',
          sharpEye: false,
          reply: 'Good instincts on the bench, though Lumen keeps guessing off its older table.',
          boostLabel: '+5% Bay Speed'
        }
      ]
    },
    {
      id: 'sprint_scrap_sorting',
      title: 'Sorting Through Mill Soot',
      modelId: 'vision',
      boostKind: 'scrap',
      prompt: 'Lumen wants to rig up a whole bench scanner to spot good salvage inside dusty scrap bins. You look at the pile of soot-covered boxes on the floor.',
      choices: [
        {
          label: 'Skip the camera and sort every bin by hand from top to bottom',
          sharpEye: false,
          reply: 'Reliable enough, though it takes longer to spot intact bits under the dust.',
          boostLabel: '+5% Rare Scrap'
        },
        {
          label: 'Show Lumen simple clues—clean glass edges, brass screws, and maker stamps',
          sharpEye: true,
          reply: 'Simple visual cues beat fancy lab gear—Lumen spots reusable salvage much faster now.',
          boostLabel: '+8% Rare Scrap',
          bonusReward: { credits: 6 }
        },
        {
          label: 'Sort mostly by weight on the old kitchen scale to save time',
          sharpEye: false,
          reply: 'Catches heavy chunks quickly, though lighter glass and cells slip past.',
          boostLabel: '+5% Rare Scrap'
        }
      ]
    },
    {
      id: 'sprint_glare_reflector',
      title: 'Morning Glare on the Roof',
      requires: { unit: 'solar_panel', min: 1 },
      modelId: 'grid',
      boostKind: 'power',
      prompt: 'Lumen angled your Roof Solar Panel steeper to squeeze out extra dawn watts—but looking out the arch, the glare hits Mrs. Chen’s kitchen window.',
      choices: [
        {
          label: 'Leave it at the steepest angle for the extra morning charge',
          sharpEye: false,
          trustDelta: -2,
          reply: 'A few extra morning watts, right up until Mrs. Chen waves a dish towel from across the lane (−2 ♡ Standing until you adjust the tilt).',
          boostLabel: '+5% Green Power'
        },
        {
          label: 'Lay the panel almost flat so it never reflects toward the lane',
          sharpEye: false,
          reply: 'Neighborly and simple, leaving a little easy morning light on the table.',
          boostLabel: '+5% Green Power'
        },
        {
          label: 'Back the tilt off a few degrees and mark Mrs. Chen’s window as a no-glare zone',
          sharpEye: true,
          reply: 'Lumen saves the neighbor window angle—strong morning charge without blinding the kitchen across the lane.',
          boostLabel: '+8% Green Power',
          bonusReward: { trust: 2, credits: 5 }
        }
      ]
    },
    {
      id: 'sprint_wind_gusts',
      title: 'Gusty Nights on the Eaves',
      requires: { unit: 'wind_turbine', min: 1 },
      modelId: 'grid',
      boostKind: 'power',
      prompt: 'Whenever a strong gust hits the roof, Lumen’s safety cutoff brakes the Wind Turbine to a dead stop—cutting power every time the breeze picks up.',
      choices: [
        {
          label: 'Ease the controller into a gradual load curve so gusts slow it gently instead of stopping it',
          sharpEye: true,
          reply: 'Smooth feathering keeps the turbine humming quietly through breezy nights without dropping out.',
          boostLabel: '+8% Green Power',
          bonusReward: { credits: 6 }
        },
        {
          label: 'Keep the hard stop brake so the bearings never see extra stress',
          sharpEye: false,
          reply: 'Gentle on the bearings, though every gust pauses charging for half a minute.',
          boostLabel: '+5% Green Power'
        },
        {
          label: 'Turn the gust cutoff off completely and let the blades spin flat out',
          sharpEye: false,
          trustDelta: -2,
          reply: 'Fast spin on windy nights, though the rattling eaves wake the block (−2 ♡ Standing until you soften the curve).',
          boostLabel: '+5% Green Power'
        }
      ]
    },
    {
      id: 'sprint_leaf_gutter',
      title: 'Autumn Leaves in the Downspout',
      requires: { unit: 'micro_hydro', min: 1 },
      modelId: 'grid',
      boostKind: 'power',
      prompt: 'Lumen’s flow numbers for the Micro-Hydro Wheel assume spotless rainwater, but wet ivy leaves keep swirling straight into the downspout.',
      choices: [
        {
          label: 'Keep the narrow high-pressure flow and pull stray leaves out by hand',
          sharpEye: false,
          reply: 'Good pressure when clear, though one stray ivy leaf slows the wheel until you tap it loose.',
          boostLabel: '+5% Green Power'
        },
        {
          label: 'Angle the intake flow gently so leaves wash past while water still turns the wheel',
          sharpEye: true,
          reply: 'Lumen retunes around the gentler runoff angle—steady spin even in leafy downpours.',
          boostLabel: '+8% Green Power',
          bonusReward: { credits: 5, water: 12 }
        },
        {
          label: 'Dial the downspout intake way back whenever rain starts',
          sharpEye: false,
          reply: 'Rarely clogs, though you miss out on some easy rainy-day wattage.',
          boostLabel: '+5% Green Power'
        }
      ]
    },
    {
      id: 'sprint_quiet_algae',
      title: 'Late-Night Algae Pump',
      requires: { crop: 'algae' },
      modelId: 'botany',
      boostKind: 'scrub',
      prompt: 'Lumen’s schedule runs the algae bubbler at full speed day and night, and after sunset the hum carries straight across the quiet lane.',
      choices: [
        {
          label: 'Leave the pump at full speed overnight to squeeze out every bit of growth',
          sharpEye: false,
          trustDelta: -2,
          reply: 'Lively bubbles, though the all-night hum echoes down the quiet lane (−2 ♡ Standing until you quiet it down).',
          boostLabel: '+5% Smog Clear'
        },
        {
          label: 'Switch the bubbler completely off from dusk until late morning',
          sharpEye: false,
          reply: 'Peaceful and silent overnight, though the tubes take an extra push to perk up at sunrise.',
          boostLabel: '+5% Smog Clear'
        },
        {
          label: 'Drop the pump to soft pulses after dark—algae barely photosynthesize without sun anyway',
          sharpEye: true,
          reply: 'Gentle evening pulses keep the lane whisper-quiet and the algae cultures healthier by morning.',
          boostLabel: '+8% Smog Clear',
          bonusReward: { trust: 2 }
        }
      ]
    },
    {
      id: 'sprint_recycled_brackets',
      title: 'Brittle Recycled Filament',
      requires: { coop: 'refurb_3d_printer' },
      modelId: 'vision',
      boostKind: 'scrap',
      prompt: 'Lumen’s bracket files for Elena’s 3D printer are super thin and sleek—fine for fresh spool plastic, but recycled valley filament cracks at sharp inner corners.',
      choices: [
        {
          label: 'Round the inner corners and add slim support ribs to Lumen’s print profile',
          sharpEye: true,
          reply: 'Lumen saves a recycled-filament preset for every future bracket—sturdy and snap-free.',
          boostLabel: '+8% Rare Scrap',
          bonusReward: { credits: 6 }
        },
        {
          label: 'Keep the thin files to stretch the filament spool and handle them gently',
          sharpEye: false,
          reply: 'Prints quickly, though you have to baby every screw when tightening it down.',
          boostLabel: '+5% Rare Scrap'
        },
        {
          label: 'Print every part as a solid block so nothing can ever snap',
          sharpEye: false,
          reply: 'Rock-solid parts, if a bit chunky and slow on the print bed.',
          boostLabel: '+5% Rare Scrap'
        }
      ]
    },
    {
      id: 'sprint_school_icons',
      title: 'Air Quality on the Porch Board',
      requires: { coop: 'porch_chalkboard' },
      modelId: 'botany',
      boostKind: 'scrub',
      prompt: 'Lumen put a spotless readout on the neighborhood air board: “PM2.5: 42 µg/m³ · RH: 64% · VPD: 0.9 kPa.” Kids walking home from school just stare at it.',
      choices: [
        {
          label: 'Leave the raw numbers up so people gradually pick up the science terms',
          sharpEye: false,
          reply: 'The science teacher likes it, though the younger kids mostly stare at the decimals.',
          boostLabel: '+5% Smog Clear'
        },
        {
          label: 'Pair the numbers with simple leaf and sky icons plus a plain air-quality bar',
          sharpEye: true,
          reply: 'Clear icons alongside the numbers get the whole class checking the sky on their walk home.',
          boostLabel: '+8% Smog Clear',
          bonusReward: { trust: 3 }
        },
        {
          label: 'Hide the numbers completely and show only a single status dot',
          sharpEye: false,
          reply: 'Easy to glance at, though curious kids keep asking what makes the dot change color.',
          boostLabel: '+5% Smog Clear'
        }
      ]
    }
  ];

  // Idle Parallel Worker Background Policies (runs on any free worker slot across Lumen + Green Compute Nodes)
  var IDLE_WORKER_POLICIES = [
    {
      id: 'grid',
      icon: '⚡',
      shortName: 'Grid Tuning',
      effectLabel: '+12% green power & −4% draw / idle worker',
      powerGenPerWorker: 0.12,
      powerCutPerWorker: 0.04,
      desc: 'Idle workers fine-tune solar, wind & hydro inverters and trim wasted draw.'
    },
    {
      id: 'soil',
      icon: '🌿',
      shortName: 'Soil Modeling',
      effectLabel: '+12% bay speed & +10% smog clear / idle worker',
      baySpeedPerWorker: 0.12,
      scrubPerWorker: 0.10,
      desc: 'Idle workers run micro-climate & spore models to boost greenhouse bays and valley cleanup.'
    },
    {
      id: 'telemetry',
      icon: '📡',
      shortName: 'Open Telemetry',
      effectLabel: '+10% Standing & +8% salvage / idle worker',
      trustPerWorker: 0.10,
      salvagePerWorker: 0.08,
      desc: 'Idle workers share open valley weather curves and optimize automated e-waste sorting.'
    }
  ];

  // Cozy Greenhouse Care Moments (60-90s calm rhythm, zero penalty if ignored, Lumen Tier 2+ auto-handles routine checks!)
  var CARE_MOMENTS = [
    {
      id: 'gutter_leaves',
      icon: '🍂',
      title: 'Gutter Leaf Screen',
      actionLabel: 'Clear Gutter (+15L 💧)',
      autoHandledAtTier: 3,
      canvasPos: { x: 508, y: 118 },
      desc: 'Dry leaves collected on the rain-gutter screen—clearing them refills your rain barrel.'
    },
    {
      id: 'vent_steam',
      icon: '🌬',
      title: 'Warm Vent Steam',
      actionLabel: 'Open Vent (+10% Growth)',
      autoHandledAtTier: 3,
      canvasPos: { x: 320, y: 58 },
      desc: 'Warm humid air pooled under the arched glass—cracking the vent gives sunlit bays a gentle boost.'
    },
    {
      id: 'neighbor_drop',
      icon: '📦',
      title: 'Neighbor Salvage Drop',
      actionLabel: 'Unpack Crate (+2🪵 +2⚙)',
      autoHandledAtTier: 0,
      canvasPos: { x: 140, y: 296 },
      desc: 'A neighbor left a tidy crate of reclaimed wood, hardware & salvaged cells by the bench.'
    },
    {
      id: 'sunbeam_peak',
      icon: '☀',
      title: 'Clear Sky Sunbeam',
      actionLabel: 'Catch Sunbeam (+15 Wh)',
      autoHandledAtTier: 0,
      canvasPos: { x: 280, y: 100 },
      desc: 'A bright break in the smog lined straight up with the glasshouse roof!'
    }
  ];

  // 4 Cozy Daily Weather Types + Balanced Forecast Deck (210s / 3.5 min per Day)
  var DAY_WEATHER_TYPES = {
    sunny: {
      id: 'sunny',
      icon: '☀',
      label: 'Sunny Day',
      sunMult: 1.15,
      windMult: 1.0,
      rainPerMin: 0,
      rainWashPerMin: 0,
      scrubMult: 1.0,
      tip: 'Strong solar charging; dry daytime (morning dew only).'
    },
    cloudy: {
      id: 'cloudy',
      icon: '⛅',
      label: 'Partly Cloudy',
      sunMult: 0.75,
      windMult: 1.0,
      rainPerMin: 3,
      rainWashPerMin: 0,
      scrubMult: 1.0,
      tip: 'Gentle sunlight and a light valley mist.'
    },
    rainy: {
      id: 'rainy',
      icon: '🌧',
      label: 'Rainy Day',
      sunMult: 0.30,
      windMult: 1.10,
      rainPerMin: 28,
      rainWashPerMin: 10,
      scrubMult: 1.05,
      tip: 'Fills your rain barrel fast & gently rinses roof soot, while dimming solar.'
    },
    breezy: {
      id: 'breezy',
      icon: '🌬',
      label: 'Breezy Day',
      sunMult: 0.90,
      windMult: 1.55,
      rainPerMin: 0,
      rainWashPerMin: 0,
      scrubMult: 1.12,
      tip: 'Fresh valley wind boosts Wind Looms (+55%) and clears haze faster.'
    }
  };

  var WEATHER_DECK = ['sunny', 'cloudy', 'rainy', 'sunny', 'breezy', 'rainy', 'sunny', 'cloudy', 'breezy', 'rainy'];

  // 5 Community Standing Tiers (♡ Trust is NEVER spent — it measures your relationship with Smog Valley!)
  var TRUST_TIERS = [
    {
      level: 1,
      id: 'strangers',
      name: 'Strangers',
      minTrust: 0,
      barterDiscount: 0,
      dropMult: 1.0,
      scrubBonus: 0,
      perkSummary: 'Just opened the shutter — neighbors are watching from down the lane.'
    },
    {
      level: 2,
      id: 'familiar',
      name: 'Familiar',
      minTrust: 20,
      barterDiscount: 0.05,
      dropMult: 1.15,
      scrubBonus: 0.08,
      perkSummary: '−5% Co-Op Barter · +15% Neighbor Drops · +8% Smog clear warmth'
    },
    {
      level: 3,
      id: 'neighbors',
      name: 'Neighbors',
      minTrust: 50,
      barterDiscount: 0.10,
      dropMult: 1.40,
      scrubBonus: 0.16,
      perkSummary: 'Porch Delivery Cart welcomed at ♡50 (or ♡35 w/ Warm E-Ink Face) · −10% Co-Op Barter · +16% Smog clear'
    },
    {
      level: 4,
      id: 'partners',
      name: 'Partners',
      minTrust: 100,
      barterDiscount: 0.15,
      dropMult: 1.75,
      scrubBonus: 0.25,
      perkSummary: 'Valley Soil Scout (♡90 / ♡63) & Micro-Grid Wind Loom (♡100) welcomed · −15% Co-Op Barter · +25% Smog clear'
    },
    {
      level: 5,
      id: 'beloved',
      name: 'Beloved',
      minTrust: 180,
      barterDiscount: 0.20,
      dropMult: 2.00,
      scrubBonus: 0.40,
      perkSummary: 'Civic Canopy Glider welcomed (♡160 / ♡112) · −20% Co-Op Barter · ×2 Neighbor Drops · +40% Smog clear'
    }
  ];

  // Daily Porch Harvest Basket (1/day human community gift for Standing!)
  var PORCH_BASKET_COSTS = { sprouts: 10, algae: 6, biochar: 5 };

  // 4 Sequential Physical Repair & Upgrade Stages for Lumen (one-of-a-kind companion!)
  var LUMEN_TIERS = [
    {
      tier: 1,
      id: 'stabilize_chassis',
      name: 'Stabilize Chassis & Battery Pack',
      shortName: 'Chassis & Battery',
      stepLabel: '1. Chassis',
      reqEngLevel: 1,
      buildSec: 22,
      cost: { timber: 6, parts: 8, cells: 2 },
      batteryBonus: 30,
      ramBonusGb: 2,
      elenaSketch: '“Taped the battery tray twice so it stops rattling when I laugh too hard near the desk. Note to self: ask {name} for proper cedar braces before a wheel drops off.”',
      effectLabel: '+30 Wh battery buffer · +2 GB RAM · −10% Lumen draw',
      desc: 'Tightens Elena’s wobbly DIY joints with braced cedar & brass screws, and seats the sagging taped battery cells into a vented pack (+30 Wh buffer, +2 GB RAM, −10% draw).'
    },
    {
      tier: 2,
      id: 'wired_bus',
      name: 'Seal Visor Screen & Wire Greenhouse Bus',
      shortName: 'Visor & Bus',
      stepLabel: '2. Visor & Bus',
      reqEngLevel: 2,
      buildSec: 38,
      cost: { glass: 4, parts: 12, cells: 2, electronics: 4 },
      ramBonusGb: 4,
      elenaSketch: '“Hook Lumen straight into the drip valves so the sprouts don’t dry out whenever I forget my timer. Note to self: ask {name} how to bend copper without kinking it.”',
      effectLabel: '2 AI tasks · +4 GB RAM · Auto-Water (−35% 💧) · −15% ⚡ · Auto-Process',
      desc: 'Replaces the flickering visor gasket and loose harness with clean copper bus wiring—auto-waters bays with 35% less water, runs 2 AI tasks at once, adds +4 GB RAM, and trims draw by 15%.'
    },
    {
      tier: 3,
      id: 'brass_arm',
      name: 'Mount Brass Tending Arm & Optical Camera',
      shortName: 'Arm & Camera',
      stepLabel: '3. Arm & Cam',
      reqEngLevel: 3,
      reqRestoredSites: 1,
      buildSec: 58,
      cost: { bio: 90, parts: 26, cells: 5, electronics: 8, circuits: 2 },
      ramBonusGb: 4,
      elenaSketch: '“A light brass arm and leaf camera so Lumen can tend the bench too! Attempt #3 snapped a gear—definitely leaving this one for steadier hands than mine.”',
      effectLabel: '+4 GB RAM · Auto-Harvest (×1.6) · Auto-Gutter/Vent · +30% Research · Unlocks Bot Workshop',
      desc: 'Mounts a delicate brass tending arm, inspection camera, and +4 GB faster RAM—auto-harvests ripe bays (×1.6 yield), speeds Deep Research by 30%, and unlocks custom Bot Workshop assembly (with 3D Printer).'
    },
    {
      tier: 4,
      id: 'mesh_relay',
      name: 'Weatherproof Shell & Community Mesh Radio',
      shortName: 'Mesh Radio',
      stepLabel: '4. Mesh Radio',
      reqEngLevel: 5,
      buildSec: 85,
      cost: { bio: 380, parts: 75, cells: 14, electronics: 20, circuits: 8, credits: 25 },
      ramBonusGb: 4,
      elenaSketch: '“Maybe someday, once the street trusts us, we link the rain rinse and helper bots on one tiny open radio. Worth dreaming about.”',
      effectLabel: '+4 GB RAM · Auto-Rinse Glass (100%) · ×1.4 Bots & ×1.3 ♡',
      desc: 'Weatherproofs Lumen for rough valley air, adds +4 GB RAM, automates rainwater roof & glass rinsing (stays 100%), and boosts all Workshop & Welcomed Community Bots plus Standing.'
    }
  ];

  // 9 Curated Single-Upgrade Cozy Co-Op Engineering Projects & Neighbor Requests (zero FOMO)
  var COOP_ANALYZE_POWER_DRAW = 0.9;
  var COOP_PROJECTS = [
    {
      id: 'mrs_chen_cistern',
      badge: 'Neighbor Request',
      title: 'Mrs. Chen’s Rain Barrel',
      prompt: 'Mill ash keeps washing off Mrs. Chen’s roof into her garden rain barrel, and her old screen clogs whenever it pours. Look over the runoff problem with Lumen to figure out a reliable fix.',
      minEng: 1,
      minTier: 0,
      analyzeSec: 25,
      craftSec: 12,
      lumenEnergyCost: 6,
      analyzeLabel: 'Lumen studying roof runoff & clog flow',
      lumenFinding: '“If the mesh is too fine, a heavy downpour overflows the gutter. Pairing a slanted leaf screen above a pop-out charcoal-and-mesh cartridge catches fine ash cleanly—here are the exact cut lengths for your scrap pipe.”',
      assembleLabel: 'Build & Fit Filter',
      craftLabel: 'Cutting pipe & assembling filter from Lumen’s sketch',
      craftCost: { timber: 3, parts: 3, sprouts: 6 },
      rewardText: '+40 L Max 💧 Rain Barrel · +25 Eng XP · +6 ♡ Standing · +10 🌱 Bio · +12 🪙',
      engXp: 25,
      waterCapBonus: 40,
      rewards: { trust: 6, bio: 10, credits: 12, water: 25 },
      permBuff: null,
      journal: 'Designed and built a rinseable downspout filter with Lumen for Mrs. Chen’s rain barrel—she sent us home with a jar of her rich compost starter and asked for the sketch to share down the lane.'
    },
    {
      id: 'porch_chalkboard',
      badge: 'Lab Upgrade',
      title: 'Solar E-Ink Air Display',
      prompt: 'Neighbors walking down the lane can’t tell when valley smog is low enough for a comfortable walk. Ask Lumen how to share today’s air quality on the porch without draining our battery.',
      minEng: 1,
      minTier: 0,
      analyzeSec: 28,
      craftSec: 12,
      lumenEnergyCost: 6,
      analyzeLabel: 'Lumen checking low-watt display options',
      lumenFinding: '“E-ink only draws power when the screen updates—if I refresh it every fifteen minutes as the wind shifts, one tiny scrap solar cell runs it all week.”',
      assembleLabel: 'Mount Solar E-Ink Display',
      craftLabel: 'Wiring e-ink screen & mounting porch frame',
      craftCost: { timber: 4, glass: 2, solarCells: 1, parts: 3 },
      rewardText: '+32 Eng XP · +7 ♡ Standing · +10% Standing gain',
      engXp: 32,
      rewards: { trust: 7 },
      permBuff: { trustMult: 1.10 },
      journal: 'Mounted a small solar e-ink display on the porch post showing today’s air quality and clear walking windows.'
    },
    {
      id: 'salvage_battery_pack',
      badge: 'Unlocks Recipe',
      title: 'Salvaged Battery Packs',
      prompt: 'A crate of old laptop batteries turned up by the depot, and half look worn out. Have Lumen inspect the cells with you to see if we can safely salvage usable backup storage.',
      minEng: 2,
      minTier: 0,
      analyzeSec: 30,
      craftSec: 14,
      lumenEnergyCost: 6,
      analyzeLabel: 'Lumen testing cell health & matching voltages',
      lumenFinding: '“Fourteen cells still hold a rock-steady charge. Matching their voltages inside a vented steel enclosure with a BMS and thermal fuse gives us a safe, repeatable blueprint whenever we need extra storage.”',
      assembleLabel: 'Wire Prototype Battery Bank',
      craftLabel: 'Wiring matched cells & thermal fuse',
      craftCost: { parts: 8, cells: 2, electronics: 2 },
      rewardText: 'Unlocks Salvaged Battery Bank (+1 built · +150 Wh) · +36 Eng XP · −5% ⚡ draw',
      engXp: 36,
      unlocksUnit: 'battery_bank',
      grantsUnit: true,
      rewards: { solar: 150 },
      permBuff: { powerUseMult: 0.95 },
      journal: 'Matched fourteen healthy depot laptop cells with Lumen to wire our first Salvaged Battery Bank (+150 Wh) and wrote down the recipe in Build.'
    },
    {
      id: 'refurb_3d_printer',
      badge: 'Unlocks Station',
      title: 'Refurbish Elena’s 3D Printer',
      prompt: 'Under a dusty dropcloth in the corner sits Elena’s compact 3D printer, completely stalled and coated in dust. Have Lumen diagnose what’s still working before you take it apart.',
      elenaSketch: '“Third belt jam this week. I can shrink a whole botany library onto five watts, why can’t I level one aluminum bed?!”',
      minEng: 2,
      minTier: 0,
      analyzeSec: 32,
      craftSec: 16,
      lumenEnergyCost: 6,
      analyzeLabel: 'Lumen checking controller board & motor specs',
      lumenFinding: '“The controller board is still healthy—swapping two salvaged steppers and leveling the heated bed will have it printing custom brackets and shells on recycled plastic.”',
      assembleLabel: 'Refurbish 3D Printer',
      craftLabel: 'Swapping belt motors & leveling heated bed',
      craftCost: { parts: 16, electronics: 4 },
      rewardText: 'Unlocks Solar 3D Printer · +40 Eng XP · +6 ♡ Standing',
      engXp: 40,
      rewards: { trust: 6 },
      permBuff: null,
      unlocksPrinter: true,
      journal: 'Got Elena’s compact solar 3D printer humming again—now Lumen can sketch custom parts and we can print them right on the workbench.'
    },
    {
      id: 'algae_light_curve',
      badge: 'Lab Upgrade',
      title: 'Cloudy-Day Algae Lights',
      prompt: 'Gray overcast mornings slow down the bubbling algae tubes on the bench, and steady grow lights drain too much battery. Work with Lumen to find a low-watt way to keep them thriving.',
      minEng: 2,
      minTier: 2,
      reqCrop: 'algae',
      analyzeSec: 32,
      craftSec: 14,
      lumenEnergyCost: 6,
      analyzeLabel: 'Lumen studying algae light & rest cycles',
      lumenFinding: '“Algae thrive with short rests between flashes, so blinking scrap LEDs beside angled reflectors grows denser batches on less battery.”',
      assembleLabel: 'Mount Reflectors & Timer',
      craftLabel: 'Shaping tin reflectors & wiring blink timer',
      craftCost: { parts: 10, electronics: 3, algae: 8 },
      rewardText: '+40 Eng XP · +20 🌱 Bio · +30 Wh ⚡ · +10% Bay yield · −4% ⚡ draw',
      engXp: 40,
      rewards: { bio: 20, solar: 30 },
      permBuff: { planterYieldMult: 1.10, powerUseMult: 0.96 },
      journal: 'Added simple reflectors and a gentle blink timer to the algae tubes so they keep bubbling on overcast mornings.'
    },
    {
      id: 'creek_silt_probe',
      badge: 'Neighbor Request',
      title: 'Creek Mud Float',
      prompt: 'A fisherman down by the locks noticed muddy runoff sneaking into the creek after short rains, long before anyone spots it from the bank. Brainstorm a simple early-warning marker with Lumen.',
      minEng: 3,
      minTier: 2,
      analyzeSec: 35,
      craftSec: 16,
      lumenEnergyCost: 6,
      analyzeLabel: 'Lumen studying creek runoff & visibility',
      lumenFinding: '“A tiny light sensor inside a hollow bamboo float reads silt depth and tips a bright wooden flag visible right from the bank.”',
      assembleLabel: 'Launch Bamboo Float',
      craftLabel: 'Sealing bamboo float & painted warning flag',
      craftCost: { timber: 8, parts: 8, electronics: 3, bio: 15 },
      rewardText: '+36 Eng XP · +9 ♡ Standing · +10 ⚙ · +18 🪙 Credits',
      engXp: 36,
      rewards: { trust: 9, parts: 10, credits: 18 },
      permBuff: null,
      journal: 'Set a bamboo silt float upstream of the creek reeds with the lock-keeper—he insisted we take a crate of salvaged brass fittings from the boathouse in return.'
    },
    {
      id: 'green_compute_cluster',
      badge: 'Unlocks Station',
      title: 'Fanless Green Micro-Cluster',
      prompt: 'One compact board can only juggle so many blueprints and soil models at once. Design a passive-cooled wall rack with Lumen so salvaged low-watt boards can run side by side on clean solar, wind, and rain power.',
      elenaSketch: '“If one five-watt board can tend a greenhouse, a row of quiet salvaged boards on clean wind and rain can model the whole valley without ever touching a dirty grid.”',
      minEng: 3,
      minTier: 2,
      analyzeSec: 36,
      craftSec: 16,
      lumenEnergyCost: 6,
      analyzeLabel: 'Lumen planning passive heatsinks & parallel task bus',
      lumenFinding: '“Mounting salvaged low-watt boards vertically on a copper spine cools them silently with zero fans—each blade adds a full parallel worker slot for just 1.2W of clean power.”',
      assembleLabel: 'Build First Compute Blade',
      craftLabel: 'Mounting copper heatsink spine & wiring first node',
      craftCost: { parts: 12, electronics: 5, circuits: 2 },
      rewardText: 'Unlocks Green Compute Nodes (+1 built · +1 AI Worker) · +48 Eng XP · +6 ♡ Standing',
      engXp: 48,
      unlocksUnit: 'compute_node',
      grantsUnit: true,
      rewards: { trust: 6 },
      permBuff: null,
      journal: 'Mounted our first fanless Green Compute Node on the Left Power Corner—Lumen can now run parallel research and background valley models cleanly on renewable power.'
    },
    {
      id: 'tool_library_bench',
      badge: 'Unlocks Recipe',
      title: 'Porch Tool Table',
      prompt: 'Neighbors keep mentioning broken kettles and loose lamp switches with nowhere easy to fix them—and spare tools keep getting misplaced. Plan a tidy shared repair corner with Lumen.',
      minEng: 3,
      minTier: 2,
      analyzeSec: 38,
      craftSec: 16,
      lumenEnergyCost: 6,
      analyzeLabel: 'Lumen organizing repair flow & tool bins',
      lumenFinding: '“Grouping screwdrivers, tape, and a tester by repair job cuts hunting time in half and leaves room for tea mugs.”',
      assembleLabel: 'Set Up Tool Table',
      craftLabel: 'Setting up shared pegboard & repair guides',
      craftCost: { timber: 14, parts: 14, electronics: 4, circuits: 1 },
      rewardText: 'Unlocks Repair Bench recipe · +46 Eng XP · +8 ♡ Standing · +10% Scrap haul',
      engXp: 46,
      unlocksUnit: 'repair_bench',
      rewards: { trust: 8 },
      permBuff: { salvageMult: 1.10 },
      journal: 'Put together a shared porch tool board with labeled bins and sketches—now we have the Community Recycling & Repair Bench recipe ready in Build.'
    },
    {
      id: 'schoolhouse_seed_kit',
      badge: 'Neighbor Request',
      title: 'Schoolhouse Window Planters',
      prompt: 'A teacher across the bridge asked for tough, easy windowsill planters her students can tend by hand alongside Lumen’s shared valley rain charts.',
      minEng: 4,
      minTier: 3,
      analyzeSec: 42,
      craftSec: 18,
      lumenEnergyCost: 6,
      analyzeLabel: 'Lumen matching hardy companion seeds & sun charts',
      lumenFinding: '“Dwarf sunflowers and clover shade each other nicely, and a painted wooden stick dipped in the pot shows dry soil at a glance.”',
      assembleLabel: 'Pack Classroom Seed Kits',
      craftLabel: 'Packing cedar window boxes & soil-check sticks',
      craftCost: { timber: 16, parts: 8, sprouts: 20 },
      rewardText: '+44 Eng XP · +12 ♡ Standing · +24 🌱 Bio · +24 🪙 Credits',
      engXp: 44,
      rewards: { trust: 12, bio: 24, credits: 24 },
      permBuff: null,
      journal: 'Brought cedar window planters, heirloom seed envelopes, and painted wooden moisture sticks over to the schoolhouse—the class sent back a thank-you basket of heirloom seeds and compost.'
    },
    {
      id: 'wind_loom_dampers',
      badge: 'Lab Upgrade',
      title: 'Quiet Wind-Loom Shims',
      prompt: 'Evening gusts make the quilted turbines hum louder than they need to, vibrating down the mast. Have Lumen trace where the rattle is coming from so you can quiet it down.',
      minEng: 4,
      minTier: 3,
      analyzeSec: 45,
      craftSec: 20,
      lumenEnergyCost: 6,
      analyzeLabel: 'Lumen tracing mast hum & vibration',
      lumenFinding: '“Two thin cork rings under the top collar cut the evening hum nearly in half and let the blades spin much more smoothly.”',
      assembleLabel: 'Fit Cork Shims',
      craftLabel: 'Cutting recycled cork shims & fitting collar',
      craftCost: { parts: 24, electronics: 6, circuits: 2, bio: 30 },
      rewardText: '+58 Eng XP · +80 Wh ⚡ · +8% Wind/Solar · −5% ⚡ draw',
      engXp: 58,
      rewards: { solar: 80 },
      permBuff: { solarMult: 1.08, powerUseMult: 0.95 },
      journal: 'Tucked recycled cork rings beneath the wind-loom collars—now the evening breeze hums softly while generating steadier power.'
    }
  ];

  // Repeatable cozy favor once unlocked permanent projects are checked off
  var COOP_DAILY_FAVOR = {
    id: 'daily_favor',
    badge: 'Daily Favor',
    title: 'Neighbor Quick Fix',
    prompt: 'Lend a hand on a quick porch repair—a dim solar garden lamp, a loose shutter hinge, or a neighbor’s thirsty seedlings.',
    analyzeSec: 20,
    craftSec: 10,
    lumenEnergyCost: 6,
    analyzeLabel: 'Lumen tracing the fault & sketching a quick fix',
    lumenFinding: '“Just two corroded wires and a dusty glass lens—a few calm minutes at the bench will have it shining like new.”',
    assembleLabel: 'Fix at the Bench',
    craftLabel: 'Repairing & testing at the bench',
    rewardText: '+18 Eng XP · +2.5 ♡ · +5 ⚙ · +4 🪵 · +10 🪙',
    engXp: 18,
    rewards: { trust: 2.5, parts: 5, timber: 4, bio: 6, credits: 10 },
    permBuff: null,
    journal: 'Spent a quiet few minutes at the bench with Lumen fixing up a neighbor’s porch lamp over tea.'
  };

  // Solar 3D Printer & Lumen CAD Designs (actively printing draws -1.4W)
  var PRINTER_POWER_DRAW = 1.4;
  var PRINTER_DESIGNS = [
    {
      id: 'drip_nozzles',
      name: 'Custom Drip Nozzles',
      icon: '💧',
      maxPrints: 3,
      printSec: 45,
      baseCost: { parts: 12 },
      costScale: 1.55,
      engXp: 24,
      effectLabel: '+12% Bay growth speed per set',
      desc: 'Fine recycled-plastic nozzles designed by Lumen to keep every bay evenly watered.',
      effectPerLevel: { planterSpeedPct: 0.12 }
    },
    {
      id: 'solar_brackets',
      name: 'Solar Tilt Brackets',
      icon: '☀',
      maxPrints: 3,
      printSec: 55,
      baseCost: { parts: 18 },
      costScale: 1.55,
      engXp: 28,
      effectLabel: '+12% ⚡ Solar generation per set',
      desc: 'Angled roof mounts printed to fit Elena’s frames so panels catch low morning light.',
      effectPerLevel: { solarPct: 0.12 }
    },
    {
      id: 'filter_housings',
      name: 'Biochar Filter Housings',
      icon: '🌬',
      maxPrints: 3,
      printSec: 65,
      baseCost: { parts: 22, electronics: 3 },
      costScale: 1.6,
      engXp: 32,
      effectLabel: '+10% All Smog clearing per set',
      desc: 'Snug snap-fit fan shrouds that pull more valley haze through outdoor scrubbers.',
      effectPerLevel: { scrubPct: 0.10 }
    },
    {
      id: 'bot_shells',
      name: 'Precision Bot Shells',
      icon: '🤖',
      maxPrints: 3,
      minTier: 3,
      printSec: 80,
      baseCost: { parts: 28, electronics: 6, circuits: 2, bio: 25 },
      costScale: 1.6,
      engXp: 38,
      effectLabel: '+15% Bot output & −4% ⚡ draw per set',
      desc: 'Weatherproof curved shells & clips printed for your modular Workshop & Community helper bots.',
      effectPerLevel: { botPct: 0.15, powerCutPct: 0.04 }
    },
    {
      id: 'neighbor_spares',
      name: 'Neighbor Replacement Parts',
      icon: '🔧',
      maxPrints: 0,
      printSec: 50,
      baseCost: { parts: 10 },
      costScale: 1.0,
      engXp: 24,
      effectLabel: '+12 🪙 Credits · +3 ♡ Standing · +18 Eng XP each print',
      desc: 'Print custom kettle knobs, tool clips, and garden hose fittings for folks down the lane.',
      repeatableReward: { trust: 3, credits: 12 }
    }
  ];

  // 3 Grounded Ecological AI Focus Modes for Lumen (Tabletop Solar Rover)
  var LUMEN_MODES = [
    {
      id: 'sun_track',
      name: 'More Power',
      shortName: 'More Power',
      icon: '☀',
      desc: 'Lumen tilts its solar panel and balances rooftop power so your battery charges faster.',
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
            label: 'Shift extra bio-strips into the wind-trap',
            rewardText: '×1.35 Bio-Strips & +10% Smog clear',
            buff: { scrubMult: 1.1, unitMult: { mycelium_filter: 1.35 } },
            journal: 'Positioned clover & sunflower bio-strips along the north culvert eddy for faster ash capture.'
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
            label: 'Route extra battery steadiness to algae bio-basins',
            rewardText: '×1.35 Algae & Reed Bio-Basins & +12% Smog clear',
            buff: { scrubMult: 1.12, unitMult: { reed_bed: 1.35 } },
            journal: 'Shared spare low-watt capacity with the valley algae & reed bio-basins.'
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
            journal: 'Left chalk tide cards out so every boat could read the forecast at a glance.'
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
            label: 'Share spare charge with nearby Valley Soil Scouts',
            rewardText: '+25% Standing gain & +12% Smog clear',
            buff: { scrubMult: 1.12, trustMult: 1.25 },
            journal: 'Kept the dockside scouts running smoothly through three gray days.'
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
        title: 'Sunlight-Path Shade Angles',
        detail: 'Simple sun-path math cools benches while keeping skylights bright.',
        summary: '“Using only a brass gnomon and local sun tables cools the stairwell benches by ten degrees—tracking only sunlight and heat.”',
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
            rewardText: '+20% Standing gain & +22% Smog clear',
            buff: { scrubMult: 1.22, trustMult: 1.2 },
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

  // Outdoor Restoration Units & Battery Storage (only outdoor units clear Smog Valley pollution!)
  var UNITS = [
    {
      id: 'solar_panel',
      name: 'Roof Solar Panel',
      category: 'human',
      zone: 'greenhouse',
      desc: 'Salvaged photovoltaic cells sealed under glass on the roof to generate ⚡ power in daylight (dimmed by soot, rain & night).',
      flavor: 'First thing Lumen’s solar panel helped you angle.',
      buildSec: 12,
      baseCost: { solarCells: 2, glass: 3, parts: 3 },
      costScale: 1.24,
      solarPerSec: 1.1,
      powerUse: 0,
      bioPerSec: 0,
      partsPerSec: 0,
      trustPerSec: 0,
      scrubPerSec: 0,
      unlockAt: { scrubbed: 0 }
    },
    {
      id: 'wind_turbine',
      name: 'Small Rooftop Wind Turbine',
      category: 'human',
      zone: 'greenhouse',
      desc: 'Compact cedar-and-aluminum turbine perched above the eaves — generates steady ⚡ through Night & Rain, and surges +55% on Breezy days.',
      flavor: 'Whirs softly whenever valley air shifts over the ridge.',
      buildSec: 14,
      baseCost: { timber: 5, parts: 5 },
      costScale: 1.25,
      solarPerSec: 1.1,
      sunIndependent: true,
      powerUse: 0,
      bioPerSec: 0,
      partsPerSec: 0,
      trustPerSec: 0,
      scrubPerSec: 0,
      unlockAt: { scrubbed: 0 }
    },
    {
      id: 'micro_hydro',
      name: 'Rainwater Micro-Hydro Wheel',
      category: 'human',
      zone: 'greenhouse',
      desc: 'Small cedar-and-copper dynamo tucked under the rain downpipe — modest base flow (+0.35W) that surges to +2.6W on Rainy Days when solar dims.',
      flavor: 'Turns every gray downpour into quiet clean wattage.',
      buildSec: 18,
      baseCost: { timber: 8, parts: 8, electronics: 2 },
      costScale: 1.26,
      hydroPerSec: 0.35,
      rainHydroPerSec: 2.6,
      solarPerSec: 0,
      powerUse: 0,
      bioPerSec: 0,
      partsPerSec: 0,
      trustPerSec: 0,
      scrubPerSec: 0,
      unlockAt: { scrubbed: 150 }
    },
    {
      id: 'rain_cistern',
      name: 'Extra Rain Barrel',
      category: 'human',
      zone: 'greenhouse',
      desc: 'Cedar-and-copper rain barrel tied into the roof gutter to store extra rainwater (+80 L water storage) for dry sunny stretches.',
      flavor: 'Taps quietly like a drum whenever a valley shower rolls through.',
      buildSec: 14,
      baseCost: { timber: 7, parts: 5 },
      costScale: 1.26,
      waterCap: 80,
      waterPerSec: 0,
      solarPerSec: 0,
      powerUse: 0,
      bioPerSec: 0,
      partsPerSec: 0,
      trustPerSec: 0,
      scrubPerSec: 0,
      unlockAt: { scrubbed: 0 }
    },
    {
      id: 'battery_bank',
      name: 'Salvaged Battery Bank',
      category: 'human',
      zone: 'greenhouse',
      desc: 'Tested depot cells wired into a vented steel enclosure with a thermal fuse to safely store surplus daylight ⚡ for nights, rainy days & 3D prints.',
      flavor: 'Warm to the touch on sunny afternoons, steady all night.',
      buildSec: 16,
      baseCost: { parts: 6, cells: 3, electronics: 2 },
      costScale: 1.28,
      batteryCap: 150,
      solarPerSec: 0,
      powerUse: 0,
      bioPerSec: 0,
      partsPerSec: 0,
      trustPerSec: 0,
      scrubPerSec: 0,
      unlockAt: { coopId: 'salvage_battery_pack' }
    },
    {
      id: 'compute_node',
      name: 'Green Compute Node',
      category: 'human',
      zone: 'greenhouse',
      desc: 'Fanless wall-mounted low-watt blade with +8 GB unified Cluster RAM and +1 AI Worker slot — runs Elena’s local coder, forecaster & sparse-MoE models off-grid on renewable power.',
      flavor: 'Blinks soft emerald beside the battery rack — cool to the touch.',
      buildSec: 26,
      maxCount: 6,
      baseCost: { parts: 10, electronics: 4, circuits: 2 },
      costScale: 1.42,
      workerSlots: 1,
      ramGb: 8,
      solarPerSec: 0,
      powerUse: 1.2,
      bioPerSec: 0,
      partsPerSec: 0,
      trustPerSec: 0,
      scrubPerSec: 0,
      unlockAt: { coopId: 'green_compute_cluster' }
    },
    {
      id: 'mycelium_filter',
      name: 'Clover & Sunflower Bio-Strip',
      category: 'human',
      zone: 'valley',
      desc: 'Hardy outdoor clover & sunflower strips seeded from your bench sprouts to pull soot and heavy metals out of valley soil.',
      flavor: 'Bright yellow heads turn toward the breaks in the haze.',
      buildSec: 14,
      regionCapPerSite: 3,
      baseCost: { sprouts: 18, timber: 5 },
      costScale: 1.24,
      solarPerSec: 0,
      powerUse: 0,
      sproutsPerSec: 0.25,
      bioPerSec: 0.35,
      partsPerSec: 0,
      trustPerSec: 0,
      scrubPerSec: 1.6,
      unlockAt: { anySiteScanned: true }
    },
    {
      id: 'reed_bed',
      name: 'Algae & Reed Bio-Basin',
      category: 'human',
      zone: 'valley',
      desc: 'Sunlit outdoor algae ponds and gravel reed beds filtering heavy runoff, catching clean rainwater (+25 L cistern) & capturing CO₂.',
      flavor: 'Neighbors stop to listen once the tree frogs move in.',
      buildSec: 20,
      regionCapPerSite: 3,
      baseCost: { algae: 18, timber: 6, glass: 6, parts: 6, electronics: 3 },
      costScale: 1.24,
      waterCap: 25,
      waterPerSec: 0.12,
      solarPerSec: 0,
      powerUse: 0.75,
      algaePerSec: 0.30,
      bioPerSec: 0.9,
      partsPerSec: 0,
      trustPerSec: 0.02,
      scrubPerSec: 4.5,
      unlockAt: { cropId: 'algae' }
    },
    {
      id: 'biochar_scrubber',
      name: 'Solar Biochar & Mycelium Scrubber',
      category: 'human',
      zone: 'valley',
      desc: 'Solar-powered outdoor scrubber pulling heavy valley smog & CO₂ through bench-grown biochar & oyster-mycelium cartridges.',
      flavor: 'Smells pleasantly like wet cedar after rain.',
      buildSec: 24,
      regionCapPerSite: 3,
      baseCost: { biochar: 18, timber: 10, parts: 16, electronics: 6, circuits: 2 },
      costScale: 1.24,
      solarPerSec: 0,
      powerUse: 1.5,
      biocharPerSec: 0.35,
      bioPerSec: 1.3,
      partsPerSec: 0,
      trustPerSec: 0.02,
      scrubPerSec: 9.5,
      unlockAt: { cropId: 'mycelium' }
    },
    {
      id: 'repair_bench',
      name: 'Community Recycling & Repair Bench',
      category: 'human',
      zone: 'valley',
      desc: 'Neighbors bring broken electronics, wood, glass & lamps to sort together—passively producing all workshop materials & ♡ Standing.',
      flavor: 'Two cups of herbal tea usually sit beside the soldering iron.',
      buildSec: 32,
      regionCapPerSite: 2,
      baseCost: { bio: 240, timber: 24, glass: 12, parts: 42, electronics: 14, circuits: 4, credits: 20 },
      costScale: 1.25,
      solarPerSec: 0,
      powerUse: 1.2,
      bioPerSec: 1.8,
      timberPerSec: 0.40,
      glassPerSec: 0.35,
      partsPerSec: 0.55,
      solarCellsPerSec: 0.05,
      cellsPerSec: 0.10,
      electronicsPerSec: 0.14,
      circuitsPerSec: 0.05,
      trustPerSec: 0.10,
      scrubPerSec: 22.0,
      unlockAt: { coopId: 'tool_library_bench' }
    },
    {
      id: 'wind_loom',
      name: 'Micro-Grid Wind Loom',
      category: 'human',
      zone: 'greenhouse',
      trustGate: 100,
      trustGateNote: 'Shared power grids need community consent — reach Partners standing (♡ 100) so neighbors welcome rooftop wind looms sharing surplus power.',
      welcomeText: 'The neighborhood reached Partners standing (♡ 100) and welcomed Micro-Grid Wind Looms sharing surplus clean power across local porches.',
      desc: 'Quiet quilted turbines generating steady clean power through rain, clouds & night (extra +55% on Breezy days) while clearing valley haze.',
      flavor: 'Hums a low soft note when the afternoon breeze rolls in.',
      buildSec: 38,
      baseCost: { bio: 850, timber: 55, parts: 120, cells: 14, electronics: 30, circuits: 10, credits: 40 },
      costScale: 1.25,
      solarPerSec: 7.5,
      sunIndependent: true,
      powerUse: 0,
      bioPerSec: 4.5,
      timberPerSec: 0.65,
      glassPerSec: 0.55,
      partsPerSec: 0.9,
      solarCellsPerSec: 0.08,
      cellsPerSec: 0.16,
      electronicsPerSec: 0.22,
      circuitsPerSec: 0.09,
      trustPerSec: 0.14,
      scrubPerSec: 52.0,
      unlockAt: { coopId: 'refurb_3d_printer', scrubbed: 20000 }
    }
  ];

  // 14 Run Upgrades — focused on greenhouse bays, solar tuning, parts salvage & local-AI efficiency
  var RESEARCH_POWER_DRAW = 1.1;
  var UPGRADES = [
    {
      id: 'clean_glass',
      name: 'Low-Iron Diffusing Skylight Glazing',
      desc: 'Fit salvaged low-iron glass panes and sealed roof trim so diffuse daylight reaches both rooftop panels and sunlit bays evenly.',
      effectLabel: '×1.5 ⚡ Solar & +25% Bay speed',
      researchSec: 45,
      cost: { glass: 5, parts: 5 },
      unlockAt: { unitId: 'solar_panel', count: 1 },
      effect: { solarMult: 1.5, planterSpeedMult: 1.25 }
    },
    {
      id: 'tilt_brackets',
      name: 'Seasonal Solar Tilt Mounts',
      desc: 'Calibrated roof mounts and light-tracking relays angle your panels cleanly toward morning and afternoon sun.',
      effectLabel: '×1.8 Roof Solar output · −10% ⚡ draw',
      researchSec: 60,
      cost: { bio: 25, parts: 12, electronics: 2 },
      unlockAt: { unitId: 'solar_panel', count: 2 },
      effect: { unitMult: { solar_panel: 1.8 }, powerUseMult: 0.90 }
    },
    {
      id: 'spore_tea',
      name: 'Compost Clover Tea',
      desc: 'Warm brewed compost tea helps greenhouse trays and outdoor Clover & Sunflower Bio-Strips thrive.',
      effectLabel: '×1.8 Bio-Strip output & ×1.35 Harvest yield',
      researchSec: 70,
      cost: { bio: 65, timber: 10, parts: 10 },
      unlockAt: { unitId: 'mycelium_filter', count: 2 },
      effect: { unitMult: { mycelium_filter: 1.8 }, planterYieldMult: 1.35 }
    },
    {
      id: 'chalk_diagrams',
      name: 'Open Neighborhood Logbook',
      desc: 'Keep printed wattage, pH & open schematics in a weatherproof binder right beneath the porch e-ink display.',
      effectLabel: '+25% Trust gain & +15% Smog clear',
      researchSec: 75,
      cost: { bio: 95, timber: 12, parts: 10 },
      unlockAt: { unitId: 'reed_bed', count: 1 },
      effect: { trustMult: 1.25, scrubMult: 1.15 }
    },
    {
      id: 'sunbeam_lens',
      name: 'Passive Thermal Louvers & Airflow',
      desc: 'Lumen charts greenhouse heat updrafts and automates roof vent louvers—helping bays thrive while cutting fan & heater watts.',
      effectLabel: '+30% Bay speed · +20% Smog clear · −18% ⚡ draw',
      researchSec: 110,
      cost: { bio: 160, parts: 26, electronics: 6, circuits: 2 },
      unlockAt: { scrubbed: 400 },
      effect: { planterSpeedMult: 1.3, scrubMult: 1.2, powerUseMult: 0.82 }
    },
    {
      id: 'reed_guild',
      name: 'Watershed Pollinator Strips',
      desc: 'Native milkweed & mint around every reed basin calm runoff and welcome bees.',
      effectLabel: '×1.85 Bio-Basin output',
      researchSec: 95,
      cost: { bio: 260, timber: 22, parts: 26, electronics: 6 },
      unlockAt: { unitId: 'reed_bed', count: 2 },
      effect: { unitMult: { reed_bed: 1.85 } }
    },
    {
      id: 'offline_readme',
      name: 'Milliwatt Sleep Cycles',
      desc: 'Modular helper bots enter deep sleep between sweeps, trimming energy draw down to scraps.',
      effectLabel: '×1.35 Helper Bots · +15% ♡ · −15% ⚡ draw',
      researchSec: 120,
      cost: { bio: 420, parts: 54, electronics: 12, circuits: 4, credits: 16 },
      unlockAt: { anyBotBuilt: true },
      effect: { botMult: 1.35, trustMult: 1.15, powerUseMult: 0.85 }
    },
    {
      id: 'trust_resonance',
      name: 'Open Hardware Listening Circle',
      desc: 'When people actually get to inspect and guide the tools, valley healing moves faster.',
      effectLabel: 'Stronger Standing → Smog clear bonus (+0.15)',
      researchSec: 120,
      cost: { bio: 620, parts: 76, electronics: 12, credits: 24 },
      unlockAt: { trust: 40 },
      effect: { trustSynergyBonus: 0.15 }
    },
    {
      id: 'copper_reclaim',
      name: 'Closed-Loop E-Waste Reclamation Jig',
      desc: 'Adds a copper separator and solar-cell testing rig to community repair benches—stretching salvaged panels, cultures, and hardware.',
      effectLabel: '×1.6 ⚡ Solar, 🌱 Bio & ⚙ Recycling',
      researchSec: 150,
      cost: { bio: 1100, parts: 90, electronics: 20, circuits: 6, credits: 30 },
      unlockAt: { unitId: 'repair_bench', count: 2 },
      effect: { solarMult: 1.6, bioMult: 1.6, salvageMult: 1.6 }
    },
    {
      id: 'repair_cafe',
      name: 'Sunday Repair Potluck',
      desc: 'Neighbors bring kettles, old boards & warm bread—learning to sort e-waste and build small bots together.',
      effectLabel: '×2 Recycling Bench output',
      researchSec: 150,
      cost: { bio: 1750, parts: 145, electronics: 28, circuits: 8, credits: 40 },
      unlockAt: { unitId: 'repair_bench', count: 3 },
      effect: { unitMult: { repair_bench: 2.0 } }
    },
    {
      id: 'silk_blades',
      name: 'Peak-Shaving Micro-Grid',
      desc: 'Lumen routes midday wind surplus straight to trickle chargers so nothing goes unused.',
      effectLabel: '×1.9 Wind Looms · −22% ⚡ draw',
      researchSec: 180,
      cost: { bio: 3100, parts: 210, electronics: 42, circuits: 14, credits: 55 },
      unlockAt: { unitId: 'wind_loom', count: 2 },
      effect: { unitMult: { wind_loom: 1.9 }, powerUseMult: 0.78 }
    },
    {
      id: 'lumen_chime_net',
      name: 'Gentle Gripper & Dew Nozzles',
      desc: 'Better fine nozzles let plant-tending bots save water while keeping every sprout lush.',
      effectLabel: '×1.5 Smog clearing & ×1.5 Bay yield',
      researchSec: 180,
      cost: { bio: 5200, parts: 320, electronics: 64, circuits: 20, credits: 70 },
      unlockAt: { scrubbed: 60000 },
      effect: { scrubMult: 1.5, planterYieldMult: 1.5 }
    },
    {
      id: 'heirloom_grafts',
      name: 'Community Bot Paint Day',
      desc: 'Kids paint daisies and names on every welcomed helper bot—turns small machines into neighbors.',
      effectLabel: '×1.5 All Helper Bots · +20% ♡',
      researchSec: 210,
      cost: { bio: 9000, parts: 520, electronics: 105, circuits: 32, credits: 95 },
      unlockAt: { anyCommunityBotWelcomed: true },
      effect: { botMult: 1.5, trustMult: 1.2 }
    },
    {
      id: 'open_horizon',
      name: 'Open-Source Horizon Charter',
      desc: 'Publish every distilled weight, circuit & clean-grid plan free so big and small research alike stay open and green.',
      effectLabel: '×1.5 Smog clearing & ×1.4 Standing gain',
      researchSec: 240,
      cost: { bio: 14500, parts: 740, electronics: 150, circuits: 48, credits: 130 },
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
      name: 'High-Efficiency Solar Panel',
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
      desc: 'Begin each new Era with extra battery capacity, starter charge, cultures & recycled parts.',
      effectLabel: '+60 Wh Max Battery & start charge, +20 🌱 & +12 ⚙ per level',
      baseCost: 2,
      costStep: 2,
      maxLevel: 4,
      effectPerLevel: { batteryCap: 60, startSolar: 60, startBio: 20, startParts: 12 }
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
  Sunseed.HOTSPOT_SCAN_CONFIG = HOTSPOT_SCAN_CONFIG;
  Sunseed.VALLEY_LANDMARKS = VALLEY_LANDMARKS;
  Sunseed.ELENA_MISSION_CHAPTERS = ELENA_MISSION_CHAPTERS;
  Sunseed.getLandmarksForBiome = getLandmarksForBiome;
  Sunseed.CROPS = CROPS;
  Sunseed.PLANTER_SLOT_COSTS = PLANTER_SLOT_COSTS;
  Sunseed.SHADE_SLOT_COSTS = SHADE_SLOT_COSTS;
  Sunseed.BAY_BUILD_SEC = BAY_BUILD_SEC;
  Sunseed.SHADE_BAY_BUILD_SEC = SHADE_BAY_BUILD_SEC;
  Sunseed.RECYCLE_RECIPES = RECYCLE_RECIPES;
  Sunseed.COOP_BARTER_SHOP = COOP_BARTER_SHOP;
  Sunseed.CLUSTER_RAM_CONFIG = CLUSTER_RAM_CONFIG;
  Sunseed.ELENA_SOFTWARE_SPECS = ELENA_SOFTWARE_SPECS;
  Sunseed.getSoftwareSpec = function (id) {
    return ELENA_SOFTWARE_SPECS.find(function (s) { return s.id === id; }) || null;
  };
  Sunseed.MINI_MODELS = MINI_MODELS;
  Sunseed.MODEL_TRAIN_POWER_DRAW = MODEL_TRAIN_POWER_DRAW;
  Sunseed.CODESIGN_POWER_DRAW = CODESIGN_POWER_DRAW;
  Sunseed.CODESIGN_SIM_SEC = CODESIGN_SIM_SEC;
  Sunseed.CODESIGN_SPRINTS = CODESIGN_SPRINTS;
  Sunseed.FIELD_TUNINGS = CODESIGN_SPRINTS;
  Sunseed.IDLE_WORKER_POLICIES = IDLE_WORKER_POLICIES;
  Sunseed.CARE_MOMENTS = CARE_MOMENTS;
  Sunseed.DAY_WEATHER_TYPES = DAY_WEATHER_TYPES;
  Sunseed.WEATHER_DECK = WEATHER_DECK;
  Sunseed.TRUST_TIERS = TRUST_TIERS;
  Sunseed.PORCH_BASKET_COSTS = PORCH_BASKET_COSTS;
  Sunseed.LUMEN_TIERS = LUMEN_TIERS;
  Sunseed.COOP_ANALYZE_POWER_DRAW = COOP_ANALYZE_POWER_DRAW;
  Sunseed.COOP_PROJECTS = COOP_PROJECTS;
  Sunseed.COOP_DAILY_FAVOR = COOP_DAILY_FAVOR;
  Sunseed.PRINTER_POWER_DRAW = PRINTER_POWER_DRAW;
  Sunseed.PRINTER_DESIGNS = PRINTER_DESIGNS;
  Sunseed.LUMEN_MODES = LUMEN_MODES;
  Sunseed.SCAN_FINDINGS = SCAN_FINDINGS;
  // Modular Helper Bot Workshop (5 hot-swappable hardware slots, 3 tiers each)
  var BOT_MODULE_SLOTS = [
    {
      id: 'chassis',
      icon: '🧱',
      name: 'Chassis',
      tiers: [
        { tier: 1, name: 'Recycled Plastic', short: 'Plastic', perk: 'Base speed', speedMult: 1.0, outputMult: 1.0 },
        { tier: 2, name: 'Braced Timber-Alloy', short: 'Timber-Alloy', perk: '+25% speed · +20% output', speedMult: 1.25, outputMult: 1.20, buildSec: 16, cost: { timber: 14, parts: 18 } },
        { tier: 3, name: 'Weatherproof Brass-Carbon', short: 'Brass-Carbon', perk: '+55% speed · +45% output', speedMult: 1.55, outputMult: 1.45, buildSec: 26, cost: { timber: 26, parts: 40, electronics: 8, credits: 14 } }
      ]
    },
    {
      id: 'battery',
      icon: '🔋',
      name: 'Battery',
      tiers: [
        { tier: 1, name: 'Salvaged Cell', short: 'Salvaged', perk: 'Pauses Eco & low-batt night', drawMult: 1.0, nightSafe: false, ecoSafe: false },
        { tier: 2, name: 'Matched Li-Ion Pack', short: 'Li-Ion Pack', perk: '−30% W · runs overnight', drawMult: 0.70, nightSafe: true, ecoSafe: false, buildSec: 16, cost: { parts: 12, cells: 5, electronics: 4 } },
        { tier: 3, name: 'Solar-Trickle Pack', short: 'Solar-Trickle', perk: '−60% W · Eco & night safe', drawMult: 0.40, nightSafe: true, ecoSafe: true, buildSec: 26, cost: { parts: 20, cells: 10, solarCells: 3, electronics: 8, circuits: 2 } }
      ]
    },
    {
      id: 'compute',
      icon: '🧠',
      name: 'CPU + RAM',
      tiers: [
        { tier: 1, name: 'Basic Controller', short: 'Controller', perk: '0 GB RAM · base logic', ramGb: 0, outputMult: 1.0, speedMult: 1.0 },
        { tier: 2, name: 'Local 2 GB NPU', short: '2 GB NPU', perk: '2 GB RAM · +30% out · +15% spd', ramGb: 2, outputMult: 1.30, speedMult: 1.15, buildSec: 18, cost: { parts: 12, electronics: 8, circuits: 3 } },
        { tier: 3, name: 'Linked Cluster Core', short: '4 GB Cluster', perk: '4 GB RAM · +70% out · +35% spd', ramGb: 4, outputMult: 1.70, speedMult: 1.35, buildSec: 28, cost: { parts: 22, electronics: 16, circuits: 8, credits: 18 } }
      ]
    },
    {
      id: 'sensor',
      icon: '📷',
      name: 'Camera',
      tiers: [
        { tier: 1, name: 'Bump & Limit Switch', short: 'Bump Switch', perk: 'Base sensing', outputMult: 1.0, rareBonus: 0, scrubMult: 1.0 },
        { tier: 2, name: 'Optical Line Camera', short: 'Line Cam', perk: '+15% out · +20% rares · +25% scrub', outputMult: 1.15, rareBonus: 0.20, scrubMult: 1.25, buildSec: 16, cost: { glass: 6, parts: 12, electronics: 6 } },
        { tier: 3, name: 'Multispectral Cam', short: 'Multi-Spec', perk: '+35% out · +45% rares · +60% scrub', outputMult: 1.35, rareBonus: 0.45, scrubMult: 1.60, buildSec: 26, cost: { glass: 12, parts: 22, electronics: 14, circuits: 5 } }
      ]
    },
    {
      id: 'screen',
      icon: '🖥',
      name: 'Screen',
      tiers: [
        { tier: 1, name: 'Status LED', short: 'Status LED', perk: 'No text · baseline', synergyMult: 1.0, trustGateMult: 1.0, pushbackMult: 1.0, trustBonusMult: 1.0, openText: '' },
        { tier: 2, name: 'Plain E-Ink Badge', short: 'E-Ink Badge', perk: '+10% bench · −15% ♡ gate · −35% pushback', synergyMult: 1.10, trustGateMult: 0.85, pushbackMult: 0.65, trustBonusMult: 1.10, openText: '“Open-source helper · No cloud”', buildSec: 14, cost: { glass: 5, solarCells: 1, parts: 10, electronics: 4 } },
        { tier: 3, name: 'Warm E-Ink Face & Open-Log', short: 'Warm Face', perk: '+20% bench · −30% ♡ gate · −60% pushback · +25% ♡', synergyMult: 1.20, trustGateMult: 0.70, pushbackMult: 0.40, trustBonusMult: 1.25, openText: '“Delivering sprouts · No camera recording”', buildSec: 24, cost: { glass: 10, solarCells: 2, parts: 18, electronics: 10, circuits: 3, credits: 12 } }
      ]
    }
  ];

  // 6 Curated Single-Purpose Helper Bots (simple task controllers — NOT cloned Lumens!)
  var BOT_ROSTER = [
    {
      id: 'scrap_sorter',
      icon: '🧲',
      name: 'Magnetic Scrap Sorter',
      scope: 'workshop',
      role: 'sorter',
      trustGate: 0,
      earlyPushbackPerSec: 0,
      reqRestored: 0,
      buildSec: 34,
      buildCost: { timber: 8, parts: 22, electronics: 5, cells: 2 },
      basePowerW: 0.50,
      desc: 'Quiet tabletop magnet & optical belt that auto-sorts scrap when ≥45% full. Stays indoors—zero neighbor friction.',
      effectSummary: 'Auto-sorts scrap pile · links Scrap Vision · Camera & CPU boost rare finds & speed'
    },
    {
      id: 'greenhouse_tender',
      icon: '🪴',
      name: 'Greenhouse Tender Bot',
      scope: 'workshop',
      role: 'tender',
      trustGate: 0,
      earlyPushbackPerSec: 0,
      reqRestored: 0,
      buildSec: 38,
      buildCost: { timber: 12, glass: 6, parts: 24, cells: 3, electronics: 6, sprouts: 20 },
      basePowerW: 0.65,
      baySpeedBonus: 0.15,
      sproutsPerSec: 0.35,
      bioPerSec: 0.80,
      desc: 'Compact rail helper that gently trims dry leaves and checks soil across your bays. Stays strictly inside the glasshouse.',
      effectSummary: '+15% bay growth speed · +0.35 ☘/s · +0.80 🌱/s (scales w/ modules)'
    },
    {
      id: 'field_builder',
      icon: '🦾',
      name: 'Field Assembly Rover',
      scope: 'workshop',
      role: 'builder',
      trustGate: 0,
      earlyPushbackPerSec: 0,
      reqRestored: 0,
      buildSec: 46,
      buildCost: { timber: 14, parts: 34, cells: 4, electronics: 9, circuits: 2 },
      basePowerW: 1.10,
      buildSlots: 1,
      desc: 'Sturdy yard assembly rover that builds queued greenhouse rigs & Valley steps autonomously—never interrupted by chores.',
      effectSummary: '+1 autonomous Build slot · Chassis & CPU boost build speed (draws W only while building)'
    },
    {
      id: 'porch_courier',
      icon: '🧺',
      name: 'Porch Delivery & Share Cart',
      scope: 'community',
      role: 'community',
      trustGate: 50,
      earlyPushbackPerSec: 0.035,
      reqRestored: 1,
      buildSec: 40,
      buildCost: { timber: 16, parts: 26, cells: 4, electronics: 8, circuits: 2, bio: 60 },
      basePowerW: 0.75,
      creditsPerSec: 0.14,
      partsPerSec: 0.12,
      timberPerSec: 0.10,
      trustPerSec: 0.06,
      scrubPerSec: 4.5,
      openScreenLine: '“Dropping off porch spares · No recording”',
      welcomeText: 'Neighbors warmed up to the Porch Delivery & Share Cart—kids leave chalk clovers on the lid while folks trade spares for credits.',
      desc: 'A slow wooden-slat cart that drops off surplus sprouts and neighbor spares along the lane.',
      effectSummary: '+0.14 🪙/s · +0.12 ⚙/s · +0.10 🪵/s · clears 4.5 smog/s · +0.06 ♡/s when welcomed'
    },
    {
      id: 'soil_scout',
      icon: '🌱',
      name: 'Valley Soil & Dew Scout',
      scope: 'community',
      role: 'community',
      trustGate: 90,
      earlyPushbackPerSec: 0.05,
      reqRestored: 1,
      buildSec: 48,
      buildCost: { bio: 110, solarCells: 2, parts: 34, cells: 6, electronics: 12, circuits: 4, credits: 14 },
      basePowerW: 0.85,
      scrubPerSec: 12.5,
      bioPerSec: 1.4,
      timberPerSec: 0.16,
      glassPerSec: 0.14,
      partsPerSec: 0.22,
      solarCellsPerSec: 0.025,
      cellsPerSec: 0.035,
      electronicsPerSec: 0.045,
      trustPerSec: 0.08,
      openScreenLine: '“Checking soil pH & misting roots”',
      welcomeText: 'Folks along the ridge painted tiny clover marks on the Valley Soil & Dew Scout and welcomed it onto the footpaths.',
      desc: 'A nimble four-wheel scout that tests damp ditches, mists young root mats, and brings back discarded parts.',
      effectSummary: 'clears 12.5 smog/s · +1.4 🌱/s · salvages wood, glass, parts & rare cells · +0.08 ♡/s when welcomed'
    },
    {
      id: 'canopy_glider',
      icon: '🦋',
      name: 'Civic Pollinator & Canopy Glider',
      scope: 'community',
      role: 'community',
      trustGate: 160,
      earlyPushbackPerSec: 0.075,
      reqRestored: 2,
      buildSec: 60,
      buildCost: { bio: 950, timber: 65, glass: 30, solarCells: 5, parts: 140, cells: 16, electronics: 36, circuits: 12, credits: 45 },
      basePowerW: 1.00,
      scrubPerSec: 48.0,
      bioPerSec: 5.0,
      timberPerSec: 0.35,
      glassPerSec: 0.30,
      partsPerSec: 0.45,
      solarCellsPerSec: 0.05,
      cellsPerSec: 0.08,
      electronicsPerSec: 0.12,
      circuitsPerSec: 0.04,
      trustPerSec: 0.18,
      openScreenLine: '“Tending rooftop vines · Quiet flight”',
      welcomeText: 'The valley cheered the first rooftop pass of the Civic Pollinator & Canopy Glider—sunlit trellises are humming across the basin.',
      desc: 'Gentle rooftop & trellis pollinator glider balancing shade, moisture, and wildflower beds across Smog Valley.',
      effectSummary: 'clears 48 smog/s · +5.0 🌱/s · full salvage sweep · +0.18 ♡/s when welcomed'
    }
  ];

  var BOT_PUSHBACK_LINES = [
    'A neighbor squinted at our roaming helper down the lane and shut their gate early—maybe dock it or fit an E-Ink Screen.',
    'Someone pinned a polite note on the porch post: “We don’t mind Lumen, we just don’t know whose little machine is rolling past our fence.”',
    'Two folks near the bus stop stepped wide around the wandering bot. Earning trust first—or giving it a Warm E-Ink Face—will help.',
    'Word drifted up the ridge that a few residents feel uneasy seeing uninvited bots outside before they’ve seen open status logs.'
  ];

  function getBotById(botId) {
    return BOT_ROSTER.find(function (b) { return b.id === botId; }) || null;
  }

  function getBotModuleSlot(slotId) {
    return BOT_MODULE_SLOTS.find(function (s) { return s.id === slotId; }) || null;
  }

  function getBotModuleTier(slotId, tierNum) {
    var slot = getBotModuleSlot(slotId);
    if (!slot) return null;
    return slot.tiers.find(function (t) { return t.tier === tierNum; }) || slot.tiers[0] || null;
  }

  Sunseed.BOT_MODULE_SLOTS = BOT_MODULE_SLOTS;
  Sunseed.BOT_ROSTER = BOT_ROSTER;
  Sunseed.BOT_PUSHBACK_LINES = BOT_PUSHBACK_LINES;
  Sunseed.getBotById = getBotById;
  Sunseed.getBotModuleSlot = getBotModuleSlot;
  Sunseed.getBotModuleTier = getBotModuleTier;
  Sunseed.UNITS = UNITS;
  Sunseed.RESEARCH_POWER_DRAW = RESEARCH_POWER_DRAW;
  Sunseed.UPGRADES = UPGRADES;
  Sunseed.PERKS = PERKS;
  Sunseed.getBiome = getBiome;
  Sunseed.getBiomeGoal = getBiomeGoal;
  Sunseed.getBiomeSeedReward = getBiomeSeedReward;
  Sunseed.getCrop = getCrop;
  Sunseed.getLumenMode = getLumenMode;
  Sunseed.getFindingsForBiome = getFindingsForBiome;
})();
