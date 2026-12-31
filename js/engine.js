(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  var SAVE_KEY = 'sunseed_save_v1';
  var MAX_OFFLINE_SEC = 86400; // 24 hours
  var MAX_JOURNAL = 80;
  var BASE_SOLAR_STARTER = 0.60; // W calm starter trickle from Elena's rooftop glass
  var BASE_GREENHOUSE_LOAD = 0.45; // W baseline greenhouse lamp/pumps & Lumen standby draw
  var NIGHT_CLIMATE_LOAD = 0.65; // W cozy night greenhouse lamp & seedling bench warmer
  var BASE_BATTERY_CAP = 120;    // Wh starter greenhouse battery bank
  var BASE_WATER_CAP = 100;      // L starter greenhouse rainwater cistern
  var DAY_LENGTH_SEC = 210;      // cozy 3.5-min Day: Morning 40s -> Day 95s -> Dusk 35s -> Cozy Night 40s
  var WEATHER_CYCLE_SEC = DAY_LENGTH_SEC;
  var BASE_SCAN_RATE = 0.56;     // ~178s (~3 min) per one-time Site Discovery passively
  var MAX_SUN_BAYS = 6;
  var MAX_SHADE_BAYS = 6;
  var MAX_PLANTERS = MAX_SUN_BAYS + MAX_SHADE_BAYS;
  var CHORE_DURATION = 1.8;      // brisk hands-on duration for physical greenhouse chores
  var CHORE_DURATIONS = {
    wipe_panels: 1.8,
    salvage: 2.0,
    filter_water: 1.6,
    crank_dynamo: 1.5,
    water_bay: 1.2,
    harvest_bay: 1.2,
    water_all_per_bay: 0.85,
    harvest_all_per_bay: 0.85
  };
  var BUILDER_BOT_POWER_DRAW = 1.2; // W per actively running Field Assembly Bot
  var AUTO_SORTER_POWER_DRAW = 0.5; // W standby/active draw for Magnetic Scrap Sorter
  var MAX_SCRAP_POOL = 100;

  function getBayZone(idx) {
    return idx < MAX_SUN_BAYS ? 'sun' : 'shade';
  }

  function isBayUnlocked(state, idx) {
    if (idx < 0 || idx >= MAX_PLANTERS) return false;
    if (idx < MAX_SUN_BAYS) return idx < (state.planterCount || 2);
    return (idx - MAX_SUN_BAYS) < (state.shadeBayCount || 0);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function createEmptyUnits() {
    var map = {};
    for (var i = 0; i < Sunseed.UNITS.length; i++) {
      map[Sunseed.UNITS[i].id] = 0;
    }
    return map;
  }

  function createStarterPlanters() {
    var slots = [{ cropId: 'clover', growth: 100, moisture: 25 }];
    for (var i = 1; i < MAX_PLANTERS; i++) {
      slots.push({ cropId: null, growth: 0, moisture: 40 });
    }
    return slots;
  }

  function createDefaultFindingBuffs() {
    return {
      solarMult: 1,
      bioMult: 1,
      trustMult: 1,
      scrubMult: 1,
      unitMult: {}
    };
  }

  function createDefaultState() {
    return {
      version: 5,
      profile: {
        created: false,
        name: '',
        gender: 'nonbinary',
        pronounKey: 'they',
        customPronouns: {
          subj: 'ze',
          obj: 'hir',
          poss: 'hir',
          possInd: 'hirs',
          refl: 'hirself',
          plural: false
        }
      },
      introComplete: false,
      seenChats: {},
      readLetters: {},
      lumenMode: 'soil_model',
      idleWorkerPolicy: 'soil',
      lumenTier: 0,
      lumenTierV2: true,
      bots: {},
      botPushbackTimer: 25,
      botPushbackIdx: 0,
      panelClarity: 20,
      dayNumber: 1,
      weatherTime: 0,
      lastPorchGiftDay: 0,
      scrapPool: MAX_SCRAP_POOL,
      unlockedCrops: { clover: true, algae: false, mycelium: false },
      planterCount: 2,
      shadeBayCount: 0,
      planters: createStarterPlanters(),
      activeChore: null,
      scanProgress: 0,
      scanIndex: 0,
      mappedSites: {},
      findingBuffs: createDefaultFindingBuffs(),
      insightsApplied: 0,
      welcomedUnits: {},
      biomeIndex: 0,
      season: 1,
      resources: {
        solar: 60,
        water: 80,
        bio: 0,
        sprouts: 0,
        algae: 0,
        biochar: 0,
        timber: 6,
        glass: 5,
        parts: 6,
        solarCells: 2,
        cells: 0,
        electronics: 0,
        circuits: 0,
        credits: 0,
        trust: 0
      },
      activeMoment: null,
      momentTimer: 85,
      lastMomentId: null,
      tutorialDone: false,
      buildQueue: [],
      autoProcessCrops: false,
      autoWaterEnabled: true,
      autoHarvestEnabled: true,
      autoSortEnabled: true,
      autoSortCooldown: 0,
      ecoMode: false,
      autoEcoNight: false,
      lowBattEco: false,
      lowBattEcoMuted: false,
      printerUnlocked: false,
      printedCounts: {},
      activePrint: null,
      activeResearchList: [],
      miniModels: {
        vision: { lv: 0, xp: 0 },
        botany: { lv: 0, xp: 0 },
        grid: { lv: 0, xp: 0 }
      },
      loadedModels: {
        vision: true,
        botany: true,
        grid: true
      },
      shippedSoftware: {},
      activeCoding: null,
      activeTraining: null,
      scannedLandmarks: {},
      restoredLandmarks: {},
      installedSiteSteps: {},
      activeSiteInstall: null,
      activeHotspotScan: null,
      claimedChapters: {},
      codesign: { phase: 'idle', sprintId: null, elapsed: 0, duration: 0, isRetune: false },
      solvedTunings: {},
      engLevel: 1,
      engXp: 0,
      coop: { projectId: null, phase: 'idle', elapsed: 0, duration: 0, choiceIndex: null, cooldown: 0 },
      completedCoopIds: {},
      coopBuffs: {
        solarMult: 1,
        bioMult: 1,
        trustMult: 1,
        scrubMult: 1,
        powerUseMult: 1,
        planterYieldMult: 1,
        salvageMult: 1
      },
      lumenBattery: 100,
      lumenNapping: false,
      unlockStageNotified: 0,
      scrubbed: 0,
      totalScrubbed: 0,
      harmonySeeds: 0,
      totalHarmonyEarned: 0,
      pendingBonusSeeds: 0,
      units: createEmptyUnits(),
      upgrades: {},
      perks: {},
      storyBuffs: {
        solarMult: 1,
        bioMult: 1,
        trustMult: 1,
        scrubMult: 1
      },
      seenMilestones: {},
      activeMilestoneId: null,
      seenAmbient: {},
      completedBiomes: {},
      biomeAnnouncedComplete: false,
      journal: [],
      stats: {
        harvests: 0,
        waters: 0,
        wipes: 0,
        salvages: 0,
        coopCompleted: 0,
        printsCompleted: 0,
        scansApplied: 0,
        sprintsCompleted: 0,
        modelsTrained: 0,
        journeys: 0,
        timePlayedSec: 0
      },
      settings: {
        sound: true,
        reducedMotion: false
      },
      lastSavedAt: Date.now()
    };
  }

  function getPerkLevel(state, perkId) {
    return (state.perks && state.perks[perkId]) || 0;
  }

  function getClarityMult(panelClarity) {
    var c = clamp(panelClarity, 0, 100);
    return 0.25 + (c / 100) * 1.25; // 0.25x diffuse floor at 0% caked soot -> 1.50x at 100% clean
  }

  function getGlassSunMult(panelClarity) {
    var c = clamp(panelClarity, 0, 100);
    return 0.60 + (c / 100) * 0.40; // 0.60x dimmed glass at 0% soot -> 1.00x full sunlight at 100%
  }

  function getMaxWater(state) {
    var maxL = BASE_WATER_CAP;
    var units = (state && state.units) || {};
    for (var i = 0; i < Sunseed.UNITS.length; i++) {
      var u = Sunseed.UNITS[i];
      if (u.waterCap > 0 && units[u.id] > 0) maxL += u.waterCap * units[u.id];
    }
    var doneCoop = (state && state.completedCoopIds) || {};
    var coopList = Sunseed.COOP_PROJECTS || [];
    for (var c = 0; c < coopList.length; c++) {
      var cp = coopList[c];
      if (cp.waterCapBonus > 0 && doneCoop[cp.id]) maxL += cp.waterCapBonus;
    }
    return Math.max(BASE_WATER_CAP, maxL);
  }

  function getDayWeatherDef(dayNum, biomeIndex, season) {
    var deck = Sunseed.WEATHER_DECK || ['sunny', 'cloudy', 'rainy', 'sunny', 'breezy'];
    var types = Sunseed.DAY_WEATHER_TYPES || {};
    var offset = ((Number(biomeIndex) || 0) * 3) + (((Number(season) || 1) - 1) * 2);
    var idx = (Math.max(0, (Math.floor(Number(dayNum) || 1) - 1) + offset)) % deck.length;
    var id = deck[idx] || 'sunny';
    return types[id] || {
      id: 'sunny', icon: '☀', label: 'Sunny Day', sunMult: 1.15, windMult: 1.0,
      rainPerMin: 0, rainWashPerMin: 0, scrubMult: 1.0, tip: 'Strong solar charging.'
    };
  }

  function getWeatherInfo(state) {
    var dayNum = Math.max(1, Math.floor(Number(state && state.dayNumber) || 1));
    var bIdx = (state && state.biomeIndex) || 0;
    var seas = (state && state.season) || 1;
    var t = (((state && Number(state.weatherTime)) || 0) % DAY_LENGTH_SEC + DAY_LENGTH_SEC) % DAY_LENGTH_SEC;
    var wDef = getDayWeatherDef(dayNum, bIdx, seas);
    var nextDef = getDayWeatherDef(dayNum + 1, bIdx, seas);

    var phase = 'sun';
    var phaseLabel = 'Bright Day';
    var phaseIcon = '☀';
    var phaseSunMult = 1.0;
    var nextInSec = Math.ceil(135 - t);
    if (t < 40) {
      phase = 'morning';
      phaseLabel = 'Morning';
      phaseIcon = '🌅';
      phaseSunMult = 0.75;
      nextInSec = Math.ceil(40 - t);
    } else if (t < 135) {
      phase = 'sun';
      phaseLabel = 'Bright Day';
      phaseIcon = '☀';
      phaseSunMult = 1.0;
      nextInSec = Math.ceil(135 - t);
    } else if (t < 170) {
      phase = 'dusk';
      phaseLabel = 'Warm Dusk';
      phaseIcon = '🌇';
      phaseSunMult = 0.40;
      nextInSec = Math.ceil(170 - t);
    } else {
      phase = 'night';
      phaseLabel = 'Cozy Night';
      phaseIcon = '🌙';
      phaseSunMult = 0.0;
      nextInSec = Math.ceil(DAY_LENGTH_SEC - t);
    }

    var rainPerMin = wDef.rainPerMin || 0;
    if (rainPerMin === 0 && phase === 'morning') rainPerMin = 3; // gentle morning dew on dry days

    return {
      dayNumber: dayNum,
      timeInDay: t,
      phase: phase,
      phaseLabel: phaseLabel,
      phaseIcon: phaseIcon,
      phaseSunMult: phaseSunMult,
      weatherId: wDef.id,
      icon: phase === 'night' ? '🌙' : wDef.icon,
      weatherIcon: wDef.icon,
      label: wDef.label,
      tip: wDef.tip,
      sunMult: phaseSunMult * (wDef.sunMult != null ? wDef.sunMult : 1.0),
      windMult: wDef.windMult != null ? wDef.windMult : 1.0,
      rainPerMin: rainPerMin,
      rainWashPerMin: wDef.rainWashPerMin || 0,
      scrubMult: wDef.scrubMult != null ? wDef.scrubMult : 1.0,
      isNight: phase === 'night',
      isRainy: wDef.id === 'rainy',
      nextInSec: nextInSec,
      nextDayInSec: Math.ceil(DAY_LENGTH_SEC - t),
      tomorrow: { id: nextDef.id, icon: nextDef.icon, label: nextDef.label }
    };
  }

  function getLandmarkPerks(state) {
    var out = { sootMult: 1, waterCatchMult: 1, salvageMult: 1, solarMult: 1, planterYieldMult: 1, scrubMult: 1, powerUseMult: 1 };
    if (!state || !state.restoredLandmarks) return out;
    var biome = Sunseed.getBiome(state.biomeIndex || 0);
    var list = Sunseed.getLandmarksForBiome ? Sunseed.getLandmarksForBiome(biome.id) : [];
    for (var i = 0; i < list.length; i++) {
      var lm = list[i];
      if (!state.restoredLandmarks[lm.id] || !lm.perk) continue;
      if (lm.perk.sootMult) out.sootMult *= lm.perk.sootMult;
      if (lm.perk.waterCatchMult) out.waterCatchMult *= lm.perk.waterCatchMult;
      if (lm.perk.salvageMult) out.salvageMult *= lm.perk.salvageMult;
      if (lm.perk.solarMult) out.solarMult *= lm.perk.solarMult;
      if (lm.perk.planterYieldMult) out.planterYieldMult *= lm.perk.planterYieldMult;
      if (lm.perk.scrubMult) out.scrubMult *= lm.perk.scrubMult;
      if (lm.perk.powerUseMult) out.powerUseMult *= lm.perk.powerUseMult;
    }
    return out;
  }

  function isMatchModelActive(state, modelKey) {
    if (!state || !modelKey) return false;
    var loaded = state.loadedModels || {};
    var mm = state.miniModels || {};
    if (mm[modelKey]) {
      return (mm[modelKey].lv || 0) >= 1 && loaded[modelKey] !== false;
    }
    var sw = state.shippedSoftware || {};
    if (sw[modelKey]) {
      var sp = Sunseed.getSoftwareSpec ? Sunseed.getSoftwareSpec(modelKey) : null;
      if (!sp || sp.kind === 'firmware') return true;
      return isWorkerModelRunning(state, modelKey);
    }
    return false;
  }

  function getValleyLandmarksStatus(state) {
    var biome = Sunseed.getBiome((state && state.biomeIndex) || 0);
    var rawList = Sunseed.getLandmarksForBiome ? Sunseed.getLandmarksForBiome(biome.id) : [];
    var goal = Sunseed.getBiomeGoal((state && state.biomeIndex) || 0, (state && state.season) || 1);
    var rawSum = rawList.reduce(function (acc, l) { return acc + (l.goal || 0); }, 0) || 1;
    var scale = goal / rawSum;
    var scrubbed = Math.max(0, (state && state.scrubbed) || 0);
    var scannedMap = (state && state.scannedLandmarks) || {};
    var restoredMap = (state && state.restoredLandmarks) || {};
    var installedSteps = (state && state.installedSiteSteps) || {};
    var cfg = Sunseed.HOTSPOT_SCAN_CONFIG || { scanSec: 12, scanPowerDrawW: 1.0, scanBonus: 0.40, modelMatchBonus: 0.40 };

    var cursor = 0;
    var activeItem = null;
    var restoredCount = 0;
    var readyCount = 0;
    var items = rawList.map(function (lm, idx) {
      var siteGoal = idx === rawList.length - 1 ? Math.max(1, Math.round(goal - cursor)) : Math.max(1, Math.round((lm.goal || 100) * scale));
      var startAt = cursor;
      var endAt = cursor + siteGoal;
      cursor = endAt;

      var restored = Boolean(restoredMap[lm.id]);
      var rawSteps = lm.setupSteps || [];
      var bqList = (state && Array.isArray(state.buildQueue)) ? state.buildQueue : [];
      var botSlots = getBuilderBotCount(state);
      var anyStepInstalled = rawSteps.some(function (stDef) { return Boolean(installedSteps[lm.id + ':' + stDef.id]); });
      var anyStepQueued = rawSteps.some(function (stDef) {
        return bqList.some(function (j) { return j && j.kind === 'site_setup' && j.landmarkId === lm.id && j.stepId === stDef.id; });
      });
      var scanned = Boolean(scannedMap[lm.id] || anyStepInstalled || anyStepQueued || restored);
      var setupSteps = rawSteps.map(function (stDef) {
        var k = lm.id + ':' + stDef.id;
        var isDone = restored || Boolean(installedSteps[k]);
        var qIdx = -1;
        for (var qi = 0; qi < bqList.length; qi++) {
          if (bqList[qi] && bqList[qi].kind === 'site_setup' && bqList[qi].landmarkId === lm.id && bqList[qi].stepId === stDef.id) {
            qIdx = qi;
            break;
          }
        }
        var qJob = qIdx >= 0 ? bqList[qIdx] : null;
        var isInstalling = qIdx >= 0;
        var isActiveNow = qIdx >= 0 && qIdx <= botSlots;
        var baseDur = stDef.buildSec || (8 + (lm.order || 1) * 2);
        return {
          step: stDef,
          done: isDone,
          installing: isInstalling,
          isActiveNow: isActiveNow,
          queueIndex: qIdx,
          job: qJob,
          buildSec: baseDur,
          canAfford: scanned && !isDone && qIdx < 0 && canAfford(state, stDef.cost || {})
        };
      });
      var setupDoneCount = setupSteps.filter(function (s) { return s.done; }).length;
      var setupComplete = restored || setupSteps.length === 0 || setupDoneCount >= setupSteps.length;

      var siteDone = restored ? siteGoal : clamp(scrubbed - startAt, 0, siteGoal);
      var pct = clamp((siteDone / Math.max(1, siteGoal)) * 100, 0, 100);
      var readyToRestore = !restored && setupComplete && scrubbed >= endAt - 0.5;
      if (restored) restoredCount += 1;
      if (readyToRestore) readyCount += 1;

      var modelMatched = Boolean(
        isMatchModelActive(state, lm.matchModel) ||
        isMatchModelActive(state, lm.matchFallbackModel) ||
        isMatchModelActive(state, lm.matchFallbackSoftware)
      );
      var synergyMult = 1.0;
      if (scanned) {
        synergyMult += (cfg.scanBonus != null ? cfg.scanBonus : 0.40);
        if (modelMatched) synergyMult += (cfg.modelMatchBonus != null ? cfg.modelMatchBonus : 0.40);
      }

      var item = {
        landmark: lm,
        index: idx,
        startAt: startAt,
        endAt: endAt,
        siteGoal: siteGoal,
        siteDone: siteDone,
        pct: pct,
        scanned: scanned,
        restored: restored,
        setupSteps: setupSteps,
        setupDoneCount: setupDoneCount,
        setupTotalCount: setupSteps.length,
        setupComplete: setupComplete,
        readyToRestore: readyToRestore,
        modelMatched: modelMatched,
        synergyMult: synergyMult
      };
      if (!restored && !activeItem) activeItem = item;
      return item;
    });

    return {
      biome: biome,
      items: items,
      active: activeItem,
      restoredCount: restoredCount,
      readyCount: readyCount,
      totalCount: items.length,
      activeSynergyMult: activeItem ? activeItem.synergyMult : 1.0,
      activeSetupComplete: activeItem ? activeItem.setupComplete : true,
      activeBaseSiteScrub: (activeItem && activeItem.setupComplete) ? (activeItem.landmark.baseSiteScrub || 0) : 0
    };
  }

  function getTotalRestoredLandmarks(state) {
    if (!state) return 0;
    if ((state.biomeIndex || 0) > 0 || (state.season || 1) > 1) return 5;
    var r = state.restoredLandmarks || {};
    var keys = Object.keys(r);
    var count = 0;
    for (var i = 0; i < keys.length; i++) {
      if (r[keys[i]]) count += 1;
    }
    return count;
  }

  function getLumenTierRamBonus(tier) {
    var t = Math.max(0, Math.floor(Number(tier) || 0));
    if (t >= 4) return 14;
    if (t === 3) return 10;
    if (t === 2) return 6;
    if (t === 1) return 2;
    return 0;
  }

  function defaultBotModules() {
    return { chassis: 1, battery: 1, compute: 1, sensor: 1, screen: 1 };
  }

  function hasAnyBuiltBot(state) {
    var bots = (state && state.bots) || {};
    var keys = Object.keys(bots);
    for (var i = 0; i < keys.length; i++) {
      if (bots[keys[i]] && bots[keys[i]].built) return true;
    }
    return false;
  }

  function hasAnyCommunityBotWelcomed(state) {
    var roster = Sunseed.BOT_ROSTER || [];
    for (var i = 0; i < roster.length; i++) {
      var b = roster[i];
      if (b.scope !== 'community') continue;
      if (isBotWelcomed(state, b.id)) return true;
    }
    return false;
  }

  function getBotEffectiveTrustGate(botDef, botState) {
    if (!botDef || !botDef.trustGate) return 0;
    var mods = (botState && botState.modules) || defaultBotModules();
    var screenTier = Sunseed.getBotModuleTier ? Sunseed.getBotModuleTier('screen', mods.screen || 1) : null;
    var mult = (screenTier && screenTier.trustGateMult) || 1.0;
    return Math.round(botDef.trustGate * mult);
  }

  function isBotWelcomed(state, botId) {
    var def = Sunseed.getBotById ? Sunseed.getBotById(botId) : null;
    if (!def) return false;
    if (def.scope !== 'community' || !def.trustGate) return true;
    var bs = state && state.bots && state.bots[botId];
    if (bs && bs.welcomed) return true;
    return ((state && state.resources && state.resources.trust) || 0) >= getBotEffectiveTrustGate(def, bs);
  }

  function isBotWorkshopUnlocked(state) {
    if (!state) return false;
    if (hasAnyBuiltBot(state)) return true;
    return Boolean(state.printerUnlocked && (state.lumenTier || 0) >= 3 && getTotalRestoredLandmarks(state) >= 1);
  }

  function getBotWorkshopStatus(state) {
    var hasPrinter = Boolean(state && state.printerUnlocked);
    var tier = (state && state.lumenTier) || 0;
    var restored = getTotalRestoredLandmarks(state);
    var unlocked = isBotWorkshopUnlocked(state);
    return {
      unlocked: unlocked,
      hasPrinter: hasPrinter,
      tier: tier,
      hasArmTier: tier >= 3,
      restoredSites: restored,
      hasRestoredSite: restored >= 1
    };
  }

  function getBotRamUsedGb(state) {
    var bots = (state && state.bots) || {};
    var roster = Sunseed.BOT_ROSTER || [];
    var ecoActive = isEcoModeActive(state);
    var used = 0;
    for (var i = 0; i < roster.length; i++) {
      var def = roster[i];
      var bs = bots[def.id];
      if (!bs || !bs.built || bs.active === false) continue;
      var mods = bs.modules || defaultBotModules();
      var battTier = Sunseed.getBotModuleTier ? Sunseed.getBotModuleTier('battery', mods.battery || 1) : null;
      if (ecoActive && !(battTier && battTier.ecoSafe)) continue;
      var compTier = Sunseed.getBotModuleTier ? Sunseed.getBotModuleTier('compute', mods.compute || 1) : null;
      used += (compTier && compTier.ramGb) || 0;
    }
    return used;
  }

  function getBotStats(state, botId) {
    var def = Sunseed.getBotById ? Sunseed.getBotById(botId) : null;
    if (!def) return null;
    var bs = (state && state.bots && state.bots[botId]) || { built: false, active: false, welcomed: false, modules: defaultBotModules() };
    var mods = Object.assign(defaultBotModules(), bs.modules || {});
    var built = Boolean(bs.built);
    var active = built && bs.active !== false;
    var chT = Sunseed.getBotModuleTier('chassis', mods.chassis || 1);
    var baT = Sunseed.getBotModuleTier('battery', mods.battery || 1);
    var coT = Sunseed.getBotModuleTier('compute', mods.compute || 1);
    var seT = Sunseed.getBotModuleTier('sensor', mods.sensor || 1);
    var scT = Sunseed.getBotModuleTier('screen', mods.screen || 1);

    var ecoActive = isEcoModeActive(state);
    var weather = getWeatherInfo(state);
    var battPct = (((state && state.resources && state.resources.solar) || 0) / Math.max(1, getMaxBattery(state))) * 100;
    var nightSafe = Boolean(baT && baT.nightSafe);
    var ecoSafe = Boolean(baT && baT.ecoSafe);
    var pausedByEco = Boolean(ecoActive && !ecoSafe);
    var pausedByNight = Boolean(!nightSafe && weather.isNight && battPct < 25);
    var pausedByNightEco = active && (pausedByEco || pausedByNight);

    var effectiveTrustGate = getBotEffectiveTrustGate(def, bs);
    var welcomed = isBotWelcomed(state, botId);
    var uneasy = Boolean(def.scope === 'community' && built && active && !welcomed);

    var speedMult = ((chT && chT.speedMult) || 1) * ((coT && coT.speedMult) || 1);
    var screenSynergy = def.scope === 'workshop' ? ((scT && scT.synergyMult) || 1) : 1;
    var outputMult = ((chT && chT.outputMult) || 1) * ((coT && coT.outputMult) || 1) * ((seT && seT.outputMult) || 1) * screenSynergy;
    var scrubMult = (seT && seT.scrubMult) || 1;
    var rareBonus = (seT && seT.rareBonus) || 0;
    var powerW = (def.basePowerW || 0.6) * ((baT && baT.drawMult) || 1);
    var ramGb = (coT && coT.ramGb) || 0;
    var pushbackPerSec = uneasy && !pausedByNightEco
      ? (def.earlyPushbackPerSec || 0) * ((scT && scT.pushbackMult) || 1)
      : 0;
    var trustBonusMult = (scT && scT.trustBonusMult) || 1;
    var screenText = (scT && scT.tier >= 2) ? (def.openScreenLine || scT.openText || '') : '';

    return {
      def: def,
      state: bs,
      modules: mods,
      built: built,
      active: active,
      welcomed: welcomed,
      uneasy: uneasy,
      effectiveTrustGate: effectiveTrustGate,
      speedMult: speedMult,
      outputMult: outputMult,
      scrubMult: scrubMult,
      rareBonus: rareBonus,
      powerW: powerW,
      ramGb: ramGb,
      nightSafe: nightSafe,
      ecoSafe: ecoSafe,
      pausedByEco: pausedByEco,
      pausedByNight: pausedByNight,
      pausedByNightEco: pausedByNightEco,
      pushbackPerSec: pushbackPerSec,
      trustBonusMult: trustBonusMult,
      screenText: screenText
    };
  }

  function getValleyWhoIsHelping(state) {
    var bots = (state && state.bots) || {};
    var hasCommBot = ['porch_courier', 'soil_scout', 'canopy_glider'].some(function (id) {
      return Boolean(bots[id] && bots[id].built && bots[id].active !== false);
    });
    if (hasCommBot) return '🤖 You, Valley Neighbors & Deployed Helper Bots';
    var trust = (state && state.resources && state.resources.trust) || 0;
    var coopsDone = Object.keys((state && state.completedCoopIds) || {}).filter(function (k) { return Boolean(state.completedCoopIds[k]); }).length;
    var units = (state && state.units) || {};
    if (trust >= 20 || coopsDone >= 1 || (units.repair_bench || 0) > 0) {
      return '🤝 You, Greenhouse Nursery & Valley Neighbors';
    }
    return '🥾 You (working from Elena’s hilltop greenhouse)';
  }

  function getElenaMissionStatus(state) {
    var chapters = Sunseed.ELENA_MISSION_CHAPTERS || [];
    var stats = (state && state.stats) || {};
    var units = (state && state.units) || {};
    var sw = (state && state.shippedSoftware) || {};
    var coops = (state && state.completedCoopIds) || {};
    var restored = (state && state.restoredLandmarks) || {};
    var claimed = (state && state.claimedChapters) || {};

    var swCount = Object.keys(sw).filter(function (k) { return Boolean(sw[k]); }).length;
    var coopCount = Object.keys(coops).filter(function (k) { return Boolean(coops[k]); }).length;
    var workerShipped = (Sunseed.ELENA_SOFTWARE_SPECS || []).some(function (s) { return s.kind === 'worker' && Boolean(sw[s.id]); });

    function checkObj(id) {
      if (id === 'care') return (stats.harvests || 0) >= 1 && (stats.wipes || 0) >= 1;
      if (id === 'strip') return (units.mycelium_filter || 0) >= 1;
      if (id === 'site1') return Boolean(restored.sv_culvert || (state && (state.biomeIndex || 0) > 0) || (state && (state.season || 1) > 1));
      if (id === 'tier1') return (state && state.lumenTier || 0) >= 2;
      if (id === 'sw1') return swCount >= 1;
      if (id === 'coop1') return coopCount >= 1;
      if (id === 'site2') return Boolean(restored.sv_soot_lane || (state && (state.biomeIndex || 0) > 0) || (state && (state.season || 1) > 1));
      if (id === 'printer') return Boolean(state && state.printerUnlocked);
      if (id === 'node1') return (units.compute_node || 0) >= 1;
      if (id === 'worker1') return workerShipped;
      if (id === 'site3') return Boolean(restored.sv_creek_bend || (state && (state.biomeIndex || 0) > 0) || (state && (state.season || 1) > 1));
      if (id === 'trust100') return ((state && state.resources && state.resources.trust) || 0) >= 100;
      if (id === 'site4') return Boolean(restored.sv_smelter_yard || (state && (state.biomeIndex || 0) > 0) || (state && (state.season || 1) > 1));
      if (id === 'site5') return Boolean(restored.sv_basin_meadow || (state && (state.biomeIndex || 0) > 0) || (state && (state.season || 1) > 1));
      return false;
    }

    var activeChapter = null;
    var claimableCount = 0;
    var doneChapters = 0;
    var list = chapters.map(function (ch) {
      var objs = (ch.objectives || []).map(function (o) {
        return { id: o.id, label: o.label, done: checkObj(o.id) };
      });
      var allDone = objs.every(function (o) { return o.done; });
      var isClaimed = Boolean(claimed[ch.id]);
      if (isClaimed) doneChapters += 1;
      if (allDone && !isClaimed) claimableCount += 1;
      var entry = {
        chapter: ch,
        objectives: objs,
        doneCount: objs.filter(function (o) { return o.done; }).length,
        totalCount: objs.length,
        allDone: allDone,
        claimed: isClaimed,
        canClaim: allDone && !isClaimed
      };
      if (!isClaimed && !activeChapter) activeChapter = entry;
      return entry;
    });

    return {
      chapters: list,
      active: activeChapter || list[list.length - 1] || null,
      allClaimed: doneChapters >= list.length,
      doneChapters: doneChapters,
      totalChapters: list.length,
      claimableCount: claimableCount
    };
  }

  function getWaterRefillPerSec(state) {
    var wInfo = getWeatherInfo(state);
    var weatherCatch = (wInfo.rainPerMin || 0) / 60;
    var units = (state && state.units) || {};
    var unitCatch = 0;
    for (var i = 0; i < Sunseed.UNITS.length; i++) {
      var u = Sunseed.UNITS[i];
      if (u.waterPerSec > 0 && units[u.id] > 0) unitCatch += u.waterPerSec * units[u.id];
    }
    var lmPerks = getLandmarkPerks(state);
    return (weatherCatch + unitCatch) * (lmPerks.waterCatchMult || 1);
  }

  function getWaterCostPerTend(state) {
    var base = (state && state.lumenTier || 0) >= 2 ? 8 : 12; // Stage 2 smart drip valves cut water use by ~35%
    if (state && state.shippedSoftware && state.shippedSoftware.sw_adaptive_drip) {
      base = Math.max(4, Math.round(base * 0.85));
    }
    return base;
  }

  function getTrustStanding(state) {
    var trust = Math.max(0, (state && state.resources && state.resources.trust) || 0);
    var tiers = Sunseed.TRUST_TIERS || [{ level: 1, id: 'strangers', name: 'Strangers', minTrust: 0, barterDiscount: 0, dropMult: 1, scrubBonus: 0, perkSummary: '' }];
    var cur = tiers[0];
    var next = null;
    for (var i = 0; i < tiers.length; i++) {
      if (trust >= tiers[i].minTrust) {
        cur = tiers[i];
        next = tiers[i + 1] || null;
      }
    }
    var pctToNext = 100;
    if (next) {
      var span = Math.max(1, next.minTrust - cur.minTrust);
      pctToNext = clamp(((trust - cur.minTrust) / span) * 100, 0, 100);
    }
    return {
      trust: trust,
      tier: cur,
      nextTier: next,
      pctToNext: pctToNext,
      barterDiscount: cur.barterDiscount || 0,
      dropMult: cur.dropMult || 1,
      scrubBonus: cur.scrubBonus || 0
    };
  }

  function getCoopMaterialCost(state, matKey) {
    var shop = Sunseed.COOP_BARTER_SHOP || {};
    var item = shop[matKey];
    if (!item) return 0;
    var disc = getTrustStanding(state).barterDiscount || 0;
    return Math.max(1, Math.round(item.creditCost * (1 - disc)));
  }

  function getMaxBattery(state) {
    var maxWh = BASE_BATTERY_CAP;
    var units = (state && state.units) || {};
    for (var i = 0; i < Sunseed.UNITS.length; i++) {
      var u = Sunseed.UNITS[i];
      if (u.batteryCap > 0 && units[u.id] > 0) {
        maxWh += u.batteryCap * units[u.id];
      }
    }
    var doneCoop = (state && state.completedCoopIds) || {};
    var coopList = Sunseed.COOP_PROJECTS || [];
    for (var c = 0; c < coopList.length; c++) {
      var cp = coopList[c];
      if (cp.batteryCapBonus > 0 && doneCoop[cp.id]) {
        maxWh += cp.batteryCapBonus;
      }
    }
    if ((state && state.lumenTier || 0) >= 1) maxWh += 30;
    maxWh += getPerkLevel(state || {}, 'memory_core') * 60;
    return Math.max(BASE_BATTERY_CAP, maxWh);
  }

  function getRemainingPollution(state) {
    var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);
    return clamp(1 - (state.scrubbed / goal), 0, 1);
  }

  function getSootRatePerSec(state) {
    if ((state.lumenTier || 0) >= 4) return 0; // Stage 4 Mesh Radio rainwater self-wash
    var lmPerks = getLandmarkPerks(state);
    return 0.133333 * getRemainingPollution(state) * (lmPerks.sootMult || 1); // ~8%/min at 100% smog
  }

  function getScrapRefillPerSec(state) {
    var factoryTrickle = (4.0 + 6.0 * getRemainingPollution(state)) / 60; // ~10%/min at 100% smog -> ~4%/min clear
    var benchDropoff = ((state.units && state.units.repair_bench) || 0) * (4.5 / 60); // +4.5%/min per Repair Bench
    return factoryTrickle + benchDropoff;
  }

  function getScrapHaulInfo(state, isAutoSort) {
    var pool = clamp(state.scrapPool != null ? state.scrapPool : MAX_SCRAP_POOL, 0, MAX_SCRAP_POOL);
    if (pool < 1) {
      return {
        canSort: false, pool: pool, maxPool: MAX_SCRAP_POOL, poolCost: 0,
        timberGain: 0, glassGain: 0, partsGain: 0,
        solarCellsGain: 0, cellsGain: 0, electronicsGain: 0, circuitsGain: 0,
        glassChance: 0, solarCellChance: 0, cellChance: 0, electronicsChance: 0, circuitChance: 0,
        statusLabel: 'Picked Clean'
      };
    }
    var baseTimber = 0;
    var baseParts = 1;
    var baseGlassChance = 0.08;
    var baseSolarChance = 0.03;
    var baseCellChance = 0.04;
    var baseElecChance = 0.05;
    var baseCircChance = 0.02;
    var poolCost = Math.min(pool, 4);
    var statusLabel = 'Nearly Clean';
    if (pool >= 65) {
      baseTimber = 1; baseParts = 2;
      baseGlassChance = 0.45; baseSolarChance = 0.18; baseCellChance = 0.20; baseElecChance = 0.24; baseCircChance = 0.10;
      poolCost = 10; statusLabel = 'Cluttered';
    } else if (pool >= 30) {
      baseTimber = 1; baseParts = 1;
      baseGlassChance = 0.30; baseSolarChance = 0.10; baseCellChance = 0.12; baseElecChance = 0.14; baseCircChance = 0.05;
      poolCost = 8; statusLabel = 'Thinning';
    } else if (pool >= 10) {
      baseTimber = 0; baseParts = 1;
      baseGlassChance = 0.15; baseSolarChance = 0.05; baseCellChance = 0.06; baseElecChance = 0.07; baseCircChance = 0.03;
      poolCost = 6; statusLabel = 'Sparse';
    }
    var rates = computeRates(state);
    var stage = getUnlockStage(state);
    var eng = state.engLevel || 1;
    var scale = 0.8 + 0.2 * rates.mods.salvageMult;
    var timberGain = baseTimber > 0 ? Math.max(1, Math.round(baseTimber * scale)) : 0;
    var partsGain = Math.max(1, Math.round((baseParts + rates.parts * 0.5) * scale));
    var visionAutoBoost = isAutoSort ? (rates.mods.autoScrapRareMult || 1) : 1;
    var sorterBonus = 1;
    if (isAutoSort && state.bots && state.bots.scrap_sorter && state.bots.scrap_sorter.built) {
      var sSt = getBotStats(state, 'scrap_sorter');
      if (sSt) sorterBonus = 1 + (sSt.rareBonus || 0);
    }
    var luckBoost = (0.90 + 0.10 * rates.mods.salvageMult) * (rates.mods.rareScrapMult || 1) * visionAutoBoost * sorterBonus;
    var glassChance = clamp(baseGlassChance * luckBoost, 0, 0.85);
    var solarCellChance = clamp(baseSolarChance * luckBoost, 0, 0.65);
    var cellChance = (stage >= 2 || eng >= 2) ? clamp(baseCellChance * luckBoost, 0, 0.70) : 0;
    var electronicsChance = (stage >= 2 || eng >= 2) ? clamp(baseElecChance * luckBoost, 0, 0.75) : 0;
    var circuitChance = (stage >= 3 || eng >= 3) ? clamp(baseCircChance * luckBoost, 0, 0.55) : 0;
    var bonusQty = rates.mods.salvageMult >= 2.4 ? 2 : 1;
    poolCost = Math.min(pool, poolCost);
    return {
      canSort: true,
      pool: pool,
      maxPool: MAX_SCRAP_POOL,
      poolCost: poolCost,
      timberGain: timberGain,
      glassGain: 0,
      partsGain: partsGain,
      bonusQty: bonusQty,
      glassChance: glassChance,
      solarCellChance: solarCellChance,
      cellChance: cellChance,
      electronicsChance: electronicsChance,
      circuitChance: circuitChance,
      solarCellsGain: solarCellChance > 0 ? bonusQty : 0,
      cellsGain: cellChance > 0 ? bonusQty : 0,
      electronicsGain: electronicsChance > 0 ? bonusQty : 0,
      circuitsGain: circuitChance > 0 ? bonusQty : 0,
      statusLabel: statusLabel
    };
  }

  function getBuildSpeedMult(state) {
    var engBonus = Math.max(0, ((state && state.engLevel) || 1) - 1);
    var mult = 1 + Math.min(0.40, engBonus * 0.04);
    var fb = state && state.bots && state.bots.field_builder;
    if (fb && fb.built && fb.active !== false) {
      var fbSt = getBotStats(state, 'field_builder');
      if (fbSt && !fbSt.pausedByNightEco) {
        var ch = (fbSt.modules.chassis || 1) - 1;
        var co = (fbSt.modules.compute || 1) - 1;
        mult *= 1 + ch * 0.12 + co * 0.12;
      }
    }
    return mult;
  }

  function getQueuedUnitCount(state, unitId) {
    var q = (state && state.buildQueue) || [];
    var total = 0;
    for (var i = 0; i < q.length; i++) {
      if (q[i].kind === 'unit' && q[i].targetId === unitId) total += Math.max(0, q[i].remaining || 0);
    }
    return total;
  }

  function isBuildKindQueued(state, kind) {
    var q = (state && state.buildQueue) || [];
    for (var i = 0; i < q.length; i++) {
      if (q[i].kind === kind) return q[i];
    }
    return null;
  }

  function getOutdoorUnitCount(state) {
    var total = 0;
    for (var i = 0; i < Sunseed.UNITS.length; i++) {
      total += (state.units && state.units[Sunseed.UNITS[i].id]) || 0;
    }
    return total;
  }

  function getEngXpForNext(level) {
    return Math.round(80 * Math.pow(1.62, Math.max(0, (level || 1) - 1)));
  }

  function addEngXp(state, amount, callbacks) {
    var add = Math.max(0, Number(amount) || 0);
    if (add <= 0) return;
    state.engLevel = Math.max(1, Math.floor(Number(state.engLevel) || 1));
    state.engXp = Math.max(0, (Number(state.engXp) || 0) + add);
    var leveled = false;
    while (state.engXp >= getEngXpForNext(state.engLevel)) {
      state.engXp -= getEngXpForNext(state.engLevel);
      state.engLevel += 1;
      leveled = true;
      if (callbacks && callbacks.onEngLevelUp) callbacks.onEngLevelUp(state.engLevel);
    }
    return leveled;
  }

  function getCoopProjectById(projectId) {
    if (projectId === 'daily_favor') return Sunseed.COOP_DAILY_FAVOR || null;
    return (Sunseed.COOP_PROJECTS || []).find(function (p) { return p.id === projectId; }) || null;
  }

  function getUnlockedCoopProjects(state) {
    var list = Sunseed.COOP_PROJECTS || [];
    var eng = state.engLevel || 1;
    var tier = state.lumenTier || 0;
    return list.filter(function (p) {
      return p.minEng <= eng && p.minTier <= tier && (!p.reqCrop || isCropUnlocked(state, p.reqCrop));
    });
  }

  function getCoopCraftCost(state, projectId) {
    var proj = getCoopProjectById(projectId);
    if (!proj || !proj.craftCost) return {};
    var m = computeModifiers(state);
    var discount = 1 - m.costDiscount;
    var cost = {};
    var keys = Object.keys(proj.craftCost);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      cost[k] = Math.ceil(proj.craftCost[k] * discount);
    }
    return cost;
  }

  function getPrinterDesignById(designId) {
    return (Sunseed.PRINTER_DESIGNS || []).find(function (d) { return d.id === designId; }) || null;
  }

  function isPrinterDesignUnlocked(state, design) {
    if (!design) return false;
    return (state.lumenTier || 0) >= (design.minTier || 0);
  }

  function getPrinterDesignCost(state, designId) {
    var d = getPrinterDesignById(designId);
    if (!d) return {};
    var m = computeModifiers(state);
    var count = (state.printedCounts && state.printedCounts[d.id]) || 0;
    var scale = Math.pow(d.costScale || 1, count);
    var discount = 1 - m.costDiscount;
    var cost = {};
    var keys = Object.keys(d.baseCost || {});
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      cost[k] = Math.ceil(d.baseCost[k] * scale * discount);
    }
    return cost;
  }

  function getUnlockStage(state) {
    var outdoor = getOutdoorUnitCount(state);
    var stats = state.stats || {};
    var tier = state.lumenTier || 0;
    var eng = state.engLevel || 1;
    var coopDone = (stats.coopCompleted || 0);
    var hasAlgae = Boolean(state.unlockedCrops && state.unlockedCrops.algae);
    var progressedEra = (state.season || 1) > 1 || (state.biomeIndex || 0) > 0;
    if (eng >= 4 || hasAlgae || coopDone >= 2 || tier >= 3 || progressedEra) return 4;
    if (eng >= 3 || coopDone >= 1 || tier >= 2 || progressedEra) return 3;
    if (eng >= 2 || (state.planterCount || 2) >= 3 || progressedEra) return 2;
    if ((stats.harvests || 0) >= 1 || (stats.wipes || 0) >= 1 || outdoor >= 1) return 1;
    return 0;
  }

  function isCropUnlocked(state, cropId) {
    return Boolean(state.unlockedCrops && state.unlockedCrops[cropId]);
  }

  function getNextCropUnlock(state) {
    var unlocked = state.unlockedCrops || { clover: true, algae: false, mycelium: false };
    var stage = getUnlockStage(state);
    if (!unlocked.algae && stage >= 3) {
      return Sunseed.CROPS.find(function (c) { return c.id === 'algae'; }) || null;
    }
    if (unlocked.algae && !unlocked.mycelium && stage >= 4) {
      return Sunseed.CROPS.find(function (c) { return c.id === 'mycelium'; }) || null;
    }
    return null;
  }

  function getLumenPowerEffScale(state) {
    var scale = 1;
    var lt = (state.lumenTier || 0);
    if (lt >= 1) scale *= 0.90;
    if (lt >= 2) scale *= 0.85;
    for (var i = 0; i < Sunseed.UPGRADES.length; i++) {
      var up = Sunseed.UPGRADES[i];
      if (!state.upgrades || !state.upgrades[up.id]) continue;
      if (up.effect && up.effect.powerUseMult) scale *= up.effect.powerUseMult;
    }
    return Math.max(0.45, scale);
  }

  function hasAutoSalvageHardware(state) {
    if (!state) return false;
    if (hasMagneticSorter(state)) return true;
    var u = state.units || {};
    if ((u.repair_bench || 0) > 0 || (u.wind_loom || 0) > 0) return true;
    var b = state.bots || {};
    return Boolean(
      (b.porch_courier && b.porch_courier.built && b.porch_courier.active !== false) ||
      (b.soil_scout && b.soil_scout.built && b.soil_scout.active !== false) ||
      (b.canopy_glider && b.canopy_glider.built && b.canopy_glider.active !== false)
    );
  }

  function getMiniModelHardwareStatus(state) {
    var tier = (state && state.lumenTier) || 0;
    var mm = (state && state.miniModels) || {};
    var loaded = (state && state.loadedModels) || {};
    var vLv = (loaded.vision !== false && mm.vision && mm.vision.lv) || 0;
    var bLv = (loaded.botany !== false && mm.botany && mm.botany.lv) || 0;
    var gLv = (loaded.grid !== false && mm.grid && mm.grid.lv) || 0;
    var autoSalv = hasAutoSalvageHardware(state);
    var wiredBus = tier >= 2;
    var brassArm = tier >= 3;
    return {
      vision: {
        activeLv: vLv,
        linked: autoSalv,
        badge: autoSalv ? '🧲 Linked: Salvage ✓' : '🧪 Desk · Scans',
        liveSummary: autoSalv
          ? ('+' + (vLv * 6) + '% Valley scans · +' + (vLv * 12) + '% auto-salvage rares')
          : ('+' + (vLv * 6) + '% Valley scans · Build Magnetic Sorter / salvage gear to link sorting'),
        nextHook: autoSalv ? '' : 'Build Magnetic Sorter or Salvage Gear to boost automated sorting'
      },
      botany: {
        activeLv: bLv,
        linked: wiredBus,
        hasBus: wiredBus,
        hasArm: brassArm,
        badge: brassArm ? '🦾 Bus + Arm ✓' : (wiredBus ? '🔌 Wired Bus' : '🧪 Desk · Bio-Gear'),
        liveSummary: brassArm
          ? ('+' + (bLv * 4) + '% bio-gear · +' + (bLv * 6) + '% auto-bay speed & harvest yield')
          : (wiredBus
            ? ('+' + (bLv * 4) + '% bio-gear · +' + (bLv * 6) + '% auto-drip speed (Stage 3 Arm adds yield)')
            : ('+' + (bLv * 4) + '% bio-gear · Repair Lumen Stage 2 Bus to control bay growth')),
        nextHook: !wiredBus ? 'Install Lumen Stage 2 Visor & Bus to guide automated drip bays' : (!brassArm ? 'Install Lumen Stage 3 Arm & Camera to boost automated harvest yield' : '')
      },
      grid: {
        activeLv: gLv,
        linked: wiredBus,
        badge: wiredBus ? '🔌 Wired Grid ✓' : '🧠 Lumen AI',
        liveSummary: wiredBus
          ? ('−' + (gLv * 3) + '% AI & grid draw · +' + (gLv * 4) + '% Solar/Wind/Hydro MPPT')
          : ('−' + (gLv * 3) + '% Lumen AI draw · Repair Lumen Stage 2 Bus for MPPT & grid savings'),
        nextHook: wiredBus ? '' : 'Install Lumen Stage 2 Visor & Bus to optimize Solar/Wind MPPT & rig draw'
      }
    };
  }

  function getLumenTaskCapacity(state) {
    var base = ((state && state.lumenTier) || 0) >= 2 ? 2 : 1;
    var nodes = (state && state.units && state.units.compute_node) || 0;
    return base + nodes;
  }

  function getBuilderBotCount(state) {
    if (!state || !state.bots || !state.bots.field_builder) return 0;
    var fb = state.bots.field_builder;
    return (fb.built && fb.active !== false) ? 1 : 0;
  }

  function hasMagneticSorter(state) {
    if (!state || !state.bots || !state.bots.scrap_sorter) return false;
    var ss = state.bots.scrap_sorter;
    return Boolean(ss.built && ss.active !== false);
  }

  function getPhysicalBuildSlotCount(state) {
    return 1 + getBuilderBotCount(state);
  }

  function getActiveBuilderBotCount(state) {
    var bots = getBuilderBotCount(state);
    if (bots <= 0 || !state || !Array.isArray(state.buildQueue)) return 0;
    return Math.min(bots, Math.max(0, state.buildQueue.length - 1));
  }

  function isEcoModeActive(state) {
    var weather = getWeatherInfo(state);
    return Boolean(state && (state.ecoMode || state.lowBattEco || (state.autoEcoNight && weather.isNight)));
  }

  function getClusterRamStatus(state) {
    var cfg = Sunseed.CLUSTER_RAM_CONFIG || { baseRamGb: 8, osRamGb: 2, ramPerLumenTier: 4, ramPerComputeNode: 8, codingPowerDrawW: 2.0 };
    var tier = (state && state.lumenTier) || 0;
    var nodes = (state && state.units && state.units.compute_node) || 0;
    var totalGb = cfg.baseRamGb + getLumenTierRamBonus(tier) + nodes * cfg.ramPerComputeNode;
    var osGb = cfg.osRamGb;
    var loadedMap = (state && state.loadedModels) || {};
    var mm = (state && state.miniModels) || {};
    var shipped = (state && state.shippedSoftware) || {};
    var quantMult = shipped.sw_quant_weights ? 0.75 : 1.0;
    var ecoActive = isEcoModeActive(state);

    var modelsGb = 0;
    var rawStandbyW = 0;
    var loadedItems = [];
    var installedWorkers = [];

    var miniList = Sunseed.MINI_MODELS || [];
    for (var i = 0; i < miniList.length; i++) {
      var def = miniList[i];
      var lv = (mm[def.id] && mm[def.id].lv) || 0;
      var isLoaded = lv >= 1 && loadedMap[def.id] !== false;
      if (isLoaded) {
        var rGb = def.ramGb || 2;
        var wIdle = (def.idlePowerW != null ? def.idlePowerW : 0.25) * quantMult;
        modelsGb += rGb;
        rawStandbyW += wIdle;
        loadedItems.push({ id: def.id, name: def.name, icon: def.icon, ramGb: rGb, idleW: wIdle, kind: 'mini' });
      }
    }

    var specs = Sunseed.ELENA_SOFTWARE_SPECS || [];
    for (var j = 0; j < specs.length; j++) {
      var sp = specs[j];
      if (sp.kind !== 'worker' || !shipped[sp.id]) continue;
      var wLoaded = Boolean(loadedMap[sp.id]);
      var wRam = sp.workerRamGb || 6;
      var wPower = (sp.workerIdleW || 0.6) * quantMult;
      installedWorkers.push({
        id: sp.id,
        name: sp.name,
        icon: sp.icon,
        ramGb: wRam,
        idleW: wPower,
        perkLabel: sp.workerPerkLabel || sp.effectSummary,
        loaded: wLoaded,
        cleanCommit: Boolean(shipped[sp.id].cleanCommit)
      });
      if (wLoaded) {
        modelsGb += wRam;
        rawStandbyW += wPower;
        loadedItems.push({ id: sp.id, name: sp.name, icon: sp.icon, ramGb: wRam, idleW: wPower, kind: 'worker' });
      }
    }

    var codingGb = 0;
    var activeCodingSpec = null;
    if (state && state.activeCoding && (state.activeCoding.phase === 'coding' || state.activeCoding.phase === 'patching') && state.activeCoding.specId) {
      activeCodingSpec = Sunseed.getSoftwareSpec ? Sunseed.getSoftwareSpec(state.activeCoding.specId) : null;
      if (activeCodingSpec) codingGb = activeCodingSpec.codeRamGb || 2;
    }

    var botsGb = getBotRamUsedGb(state);
    var usedGb = osGb + modelsGb + codingGb + botsGb;
    var freeGb = Math.max(0, totalGb - usedGb);
    return {
      totalGb: totalGb,
      osGb: osGb,
      modelsGb: modelsGb,
      codingGb: codingGb,
      botsGb: botsGb,
      usedGb: usedGb,
      freeGb: freeGb,
      tier: tier,
      nodes: nodes,
      standbyW: ecoActive ? 0 : rawStandbyW,
      rawStandbyW: rawStandbyW,
      ecoParked: ecoActive && (modelsGb > 0 || codingGb > 0),
      loadedItems: loadedItems,
      installedWorkers: installedWorkers,
      activeCodingSpec: activeCodingSpec
    };
  }

  function isWorkerModelRunning(state, specId) {
    if (!state || isEcoModeActive(state)) return false;
    return Boolean(state.shippedSoftware && state.shippedSoftware[specId] && state.loadedModels && state.loadedModels[specId]);
  }

  function trimLoadedModelsToCapacity(state) {
    if (!state) return;
    if (!state.loadedModels) state.loadedModels = { vision: true, botany: true, grid: true };
    var safety = 0;
    while (safety++ < 20) {
      var ram = getClusterRamStatus(state);
      if (ram.usedGb <= ram.totalGb) break;
      // Unload heaviest worker first, then mini-models
      var victims = ram.loadedItems.slice().sort(function (a, b) {
        if (a.kind !== b.kind) return a.kind === 'worker' ? -1 : 1;
        return b.ramGb - a.ramGb;
      });
      if (victims.length === 0) break;
      state.loadedModels[victims[0].id] = false;
    }
  }

  function getLumenResearchSpeedMult(state) {
    var mult = (state && state.lumenTier || 0) >= 3 ? 1.3 : 1.0;
    if (isWorkerModelRunning(state, 'sw_coder_worker')) {
      mult *= 1.40;
    }
    return mult;
  }

  function getActiveResearchList(state) {
    if (!state) return [];
    if (Array.isArray(state.activeResearchList)) return state.activeResearchList;
    return [];
  }

  function getActiveAiTasks(state) {
    var tasks = [];
    if (!state) return tasks;
    var list = getActiveResearchList(state);
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r || r.paused) continue;
      var rItem = r.kind === 'crop'
        ? Sunseed.getCrop(r.id)
        : (Sunseed.UPGRADES || []).find(function (u) { return u.id === r.id; });
      tasks.push({
        kind: 'research',
        id: r.kind + ':' + r.id,
        resKind: r.kind,
        resId: r.id,
        icon: '🔬',
        label: rItem ? rItem.name : 'Research',
        pct: Math.min(100, Math.round(((r.elapsed || 0) / Math.max(1, r.duration || 1)) * 100)),
        elapsed: r.elapsed || 0,
        duration: r.duration || 60,
        tab: 'upgrades'
      });
    }
    if (state.coop && state.coop.phase === 'analyzing') {
      var cp = (Sunseed.COOP_PROJECTS || []).find(function (p) { return p.id === state.coop.projectId; });
      tasks.push({
        kind: 'coop_analyze',
        id: state.coop.projectId || 'coop',
        icon: '🤝',
        label: cp ? cp.title : 'Team Analysis',
        pct: Math.min(100, Math.round(((state.coop.elapsed || 0) / Math.max(1, state.coop.duration || 1)) * 100)),
        elapsed: state.coop.elapsed || 0,
        duration: state.coop.duration || 25,
        tab: 'lumen'
      });
    }
    if (state.activeHotspotScan) {
      var lm = (Sunseed.VALLEY_LANDMARKS || []).find(function (l) { return l.id === state.activeHotspotScan.landmarkId; });
      tasks.push({
        kind: 'hotspot_scan',
        id: state.activeHotspotScan.landmarkId,
        icon: '🧪',
        label: lm ? ('Analyze: ' + lm.name) : 'Sample Analysis',
        pct: Math.min(100, Math.round(((state.activeHotspotScan.elapsed || 0) / Math.max(1, state.activeHotspotScan.duration || 1)) * 100)),
        elapsed: state.activeHotspotScan.elapsed || 0,
        duration: state.activeHotspotScan.duration || 12,
        tab: 'harmony'
      });
    }
    if (state.activeTraining) {
      var mm = (Sunseed.MINI_MODELS || []).find(function (m) { return m.id === state.activeTraining.modelId; });
      tasks.push({
        kind: 'training',
        id: state.activeTraining.modelId,
        icon: '🧠',
        label: mm ? ('Train: ' + mm.name) : 'Model Training',
        pct: Math.min(100, Math.round(((state.activeTraining.elapsed || 0) / Math.max(1, state.activeTraining.duration || 1)) * 100)),
        elapsed: state.activeTraining.elapsed || 0,
        duration: state.activeTraining.duration || 15,
        tab: 'lumen'
      });
    }
    if (state.codesign && state.codesign.phase === 'simulating') {
      var sp = (Sunseed.CODESIGN_SPRINTS || []).find(function (s) { return s.id === state.codesign.sprintId; });
      tasks.push({
        kind: 'codesign',
        id: state.codesign.sprintId || 'tuning',
        icon: '🎛',
        label: sp ? ('Tune: ' + sp.title) : 'Field Tuning',
        pct: Math.min(100, Math.round(((state.codesign.elapsed || 0) / Math.max(1, state.codesign.duration || 1)) * 100)),
        elapsed: state.codesign.elapsed || 0,
        duration: state.codesign.duration || 14,
        tab: 'lumen'
      });
    }
    if (state.activeCoding && (state.activeCoding.phase === 'coding' || state.activeCoding.phase === 'patching')) {
      var sw = Sunseed.getSoftwareSpec ? Sunseed.getSoftwareSpec(state.activeCoding.specId) : null;
      tasks.push({
        kind: 'coding',
        id: state.activeCoding.specId,
        icon: '💻',
        label: (state.activeCoding.phase === 'patching' ? 'Patch: ' : 'Code: ') + (sw ? sw.name : 'Software'),
        pct: Math.min(100, Math.round(((state.activeCoding.elapsed || 0) / Math.max(1, state.activeCoding.duration || 1)) * 100)),
        elapsed: state.activeCoding.elapsed || 0,
        duration: state.activeCoding.duration || 35,
        tab: 'lumen'
      });
    }
    return tasks;
  }

  function getLumenActiveTaskCount(state) {
    return getActiveAiTasks(state).length;
  }

  function getIdleWorkerCount(state) {
    if (!state || state.lumenNapping) return 0;
    return Math.max(0, getLumenTaskCapacity(state) - getLumenActiveTaskCount(state));
  }

  function hasFreeLumenTaskSlot(state) {
    return getLumenActiveTaskCount(state) < getLumenTaskCapacity(state);
  }

  function getLumenBatteryRates(state) {
    var clarity = (state.lumenTier || 0) >= 4 ? 100 : clamp(state.panelClarity != null ? state.panelClarity : 20, 0, 100);
    var clarityFactor = 0.45 + 0.55 * (clarity / 100);
    var weatherFactor = 0.65 + 0.35 * getWeatherInfo(state).sunMult;
    var isSunBoost = Boolean(state.lumenNapping) || state.lumenMode === 'sun_track';
    var rechargePerSec = 0.55 * clarityFactor * weatherFactor * (isSunBoost ? 1.9 : 1.0);
    var rawDrain = 0;
    if (!state.lumenNapping) {
      if ((state.lumenTier || 0) >= 2) rawDrain += 0.28;
      if ((state.lumenTier || 0) >= 3) rawDrain += 0.22;
      if (getUnlockStage(state) >= 4 && state.lumenMode !== 'sun_track') rawDrain += 0.25;
    }
    var drainPerSec = rawDrain * getLumenPowerEffScale(state);
    return {
      rechargePerSec: rechargePerSec,
      drainPerSec: drainPerSec,
      netPerSec: rechargePerSec - drainPerSec
    };
  }

  function computeModifiers(state) {
    var mode = Sunseed.getLumenMode(state.lumenMode);
    var isNapping = Boolean(state.lumenNapping);
    var fb = state.findingBuffs || createDefaultFindingBuffs();
    var cb = state.coopBuffs || {};
    var engBonus = Math.max(0, (state.engLevel || 1) - 1);
    var m = {
      solarMult: ((state.storyBuffs && state.storyBuffs.solarMult) || 1) * (fb.solarMult || 1) * (cb.solarMult || 1) * (isNapping ? 1 : mode.solarMult),
      bioMult: ((state.storyBuffs && state.storyBuffs.bioMult) || 1) * (fb.bioMult || 1) * (cb.bioMult || 1) * (isNapping ? 1 : mode.bioMult),
      trustMult: ((state.storyBuffs && state.storyBuffs.trustMult) || 1) * (fb.trustMult || 1) * (cb.trustMult || 1) * (isNapping ? 1 : mode.trustMult),
      scrubMult: ((state.storyBuffs && state.storyBuffs.scrubMult) || 1) * (fb.scrubMult || 1) * (cb.scrubMult || 1) * (isNapping ? 1 : mode.scrubMult),
      scanMult: 1,
      planterSpeedMult: isNapping ? 1 : (mode.planterSpeedMult || 1),
      planterYieldMult: (cb.planterYieldMult || 1) * (1 + Math.min(0.50, engBonus * 0.05)),
      salvageMult: (cb.salvageMult || 1) * (1 + Math.min(0.50, engBonus * 0.05)),
      botMult: 1,
      powerUseMult: cb.powerUseMult || 1,
      trustSynergySlope: 0.25,
      costDiscount: Math.min(0.20, engBonus * 0.02),
      offlineEfficiency: 0.55,
      unitMult: {}
    };

    // Copy site-discovery unit multipliers
    if (fb.unitMult) {
      var fKeys = Object.keys(fb.unitMult);
      for (var fk = 0; fk < fKeys.length; fk++) {
        m.unitMult[fKeys[fk]] = fb.unitMult[fKeys[fk]];
      }
    }

    // Lumen 4-Stage physical repair & upgrade bonuses
    var lt = state.lumenTier || 0;
    if (lt >= 1) {
      m.powerUseMult *= 0.95;
    }
    if (lt >= 2) {
      m.powerUseMult *= 0.85;
    }
    if (lt >= 3) {
      m.planterYieldMult *= 1.6;
      m.bioMult *= 1.25;
    }
    if (lt >= 4) {
      m.botMult *= 1.4;
      m.trustMult *= 1.3;
    }

    // Greenhouse Tender Bot passive bay-speed assist (strictly indoor!)
    if (state.bots && state.bots.greenhouse_tender && state.bots.greenhouse_tender.built && state.bots.greenhouse_tender.active !== false) {
      var gtSt = getBotStats(state, 'greenhouse_tender');
      if (gtSt && !gtSt.pausedByNightEco) {
        m.planterSpeedMult *= (1 + ((gtSt.def.baySpeedBonus || 0.15) * gtSt.speedMult));
      }
    }

    // Upgrades
    for (var i = 0; i < Sunseed.UPGRADES.length; i++) {
      var up = Sunseed.UPGRADES[i];
      if (!state.upgrades[up.id]) continue;
      var ef = up.effect || {};
      if (ef.solarMult) m.solarMult *= ef.solarMult;
      if (ef.bioMult) m.bioMult *= ef.bioMult;
      if (ef.trustMult) m.trustMult *= ef.trustMult;
      if (ef.scrubMult) m.scrubMult *= ef.scrubMult;
      if (ef.scanMult) m.scanMult *= ef.scanMult;
      if (ef.planterSpeedMult) m.planterSpeedMult *= ef.planterSpeedMult;
      if (ef.planterYieldMult) m.planterYieldMult *= ef.planterYieldMult;
      if (ef.salvageMult) m.salvageMult *= ef.salvageMult;
      if (ef.botMult) m.botMult *= ef.botMult;
      if (ef.powerUseMult) m.powerUseMult *= ef.powerUseMult;
      if (ef.trustSynergyBonus) m.trustSynergySlope += ef.trustSynergyBonus;
      if (ef.unitMult) {
        var uIds = Object.keys(ef.unitMult);
        for (var j = 0; j < uIds.length; j++) {
          var uid = uIds[j];
          m.unitMult[uid] = (m.unitMult[uid] || 1) * ef.unitMult[uid];
        }
      }
    }

    // Permanent Harmony Seed perks
    for (var p = 0; p < Sunseed.PERKS.length; p++) {
      var perk = Sunseed.PERKS[p];
      var lvl = getPerkLevel(state, perk.id);
      if (lvl <= 0) continue;
      var pe = perk.effectPerLevel || {};
      if (pe.scrubPct) m.scrubMult *= 1 + pe.scrubPct * lvl;
      if (pe.solarPct) m.solarMult *= 1 + pe.solarPct * lvl;
      if (pe.bioPct) m.bioMult *= 1 + pe.bioPct * lvl;
      if (pe.trustPct) m.trustMult *= 1 + pe.trustPct * lvl;
      if (pe.scanPct) m.scanMult *= 1 + pe.scanPct * lvl;
      if (pe.planterSpeedPct) m.planterSpeedMult *= 1 + pe.planterSpeedPct * lvl;
      if (pe.planterYieldPct) m.planterYieldMult *= 1 + pe.planterYieldPct * lvl;
      if (pe.costDiscount) m.costDiscount += pe.costDiscount * lvl;
      if (pe.offlineBonus) m.offlineEfficiency += pe.offlineBonus * lvl;
    }

    // Solar 3D Printer permanent design bonuses
    var pDesigns = Sunseed.PRINTER_DESIGNS || [];
    for (var pd = 0; pd < pDesigns.length; pd++) {
      var design = pDesigns[pd];
      var cnt = (state.printedCounts && state.printedCounts[design.id]) || 0;
      if (cnt <= 0 || !design.effectPerLevel) continue;
      var de = design.effectPerLevel;
      if (de.planterSpeedPct) m.planterSpeedMult *= 1 + de.planterSpeedPct * cnt;
      if (de.solarPct) m.solarMult *= 1 + de.solarPct * cnt;
      if (de.scrubPct) m.scrubMult *= 1 + de.scrubPct * cnt;
      if (de.botPct) m.botMult *= 1 + de.botPct * cnt;
      if (de.powerCutPct) m.powerUseMult *= Math.pow(1 - de.powerCutPct, cnt);
    }

    // Idle Parallel Worker Policy (activates whenever capacity >= 2 and workers are idle!)
    var totalWorkers = getLumenTaskCapacity(state);
    var idleWorkers = totalWorkers >= 2 ? getIdleWorkerCount(state) : 0;
    if (idleWorkers > 0) {
      var pol = state.idleWorkerPolicy || 'soil';
      if (pol === 'grid') {
        m.solarMult *= 1 + 0.12 * idleWorkers;
        m.powerUseMult *= Math.max(0.55, 1 - 0.04 * idleWorkers);
      } else if (pol === 'telemetry') {
        m.trustMult *= 1 + 0.10 * idleWorkers;
        m.salvageMult *= 1 + 0.08 * idleWorkers;
      } else {
        m.planterSpeedMult *= 1 + 0.12 * idleWorkers;
        m.scrubMult *= 1 + 0.10 * idleWorkers;
      }
    }
    m.idleWorkers = idleWorkers;

    // Hardware-Wired Local Mini-Models (Pure Automation & AI Scaling — never magically scales bare-handed human work!)
    var mmHw = getMiniModelHardwareStatus(state);
    var visionLv = mmHw.vision.activeLv;
    var botanyLv = mmHw.botany.activeLv;
    var gridLv = mmHw.grid.activeLv;

    // 1. Scrap Vision: Desk = Valley scan speed (+6%/lv) & +40% site match; Linked Salvage Hardware = +12%/lv auto-sort rares & +8%/lv passive salvage output
    m.rareScrapMult = 1.0; // Manual hand-sorting stays strictly driven by Engineering & Field Tunings!
    m.visionScanSpeedMult = 1 + 0.06 * visionLv;
    m.autoScrapRareMult = (mmHw.vision.linked && visionLv > 0) ? (1 + 0.12 * visionLv) : 1.0;
    m.autoSalvageUnitMult = (mmHw.vision.linked && visionLv > 0) ? (1 + 0.08 * visionLv) : 1.0;

    // 2. Soil Botany: Desk = +4%/lv outdoor bio-gear; Tier 1 Wired Bus = +6%/lv auto-drip bay speed; Tier 2 Brass Arm = +6%/lv auto-harvest yield
    m.bioGearMult = 1 + 0.04 * botanyLv;
    m.autoBaySpeedMult = (mmHw.botany.hasBus && botanyLv > 0) ? (1 + 0.06 * botanyLv) : 1.0;
    m.autoHarvestYieldMult = (mmHw.botany.hasArm && botanyLv > 0) ? (1 + 0.06 * botanyLv) : 1.0;

    // 3. Grid Sense: Desk = -3%/lv Lumen AI compute draw; Tier 1 Wired Bus = -3%/lv wired rig draw + +4%/lv Solar/Wind/Hydro MPPT
    m.aiComputePowerMult = gridLv > 0 ? Math.max(0.55, 1 - 0.03 * gridLv) : 1.0;
    if (mmHw.grid.linked && gridLv > 0) {
      m.powerUseMult *= Math.max(0.55, 1 - 0.03 * gridLv);
      m.solarMult *= (1 + 0.04 * gridLv);
    }

    // Elena's Shipped Firmware Patches (0 GB / permanent) & Loaded Local Worker Models (full strength, zero FOMO!)
    var sw = state.shippedSoftware || {};
    if (sw.sw_adaptive_drip) {
      m.planterSpeedMult *= 1.12;
    }
    if (sw.sw_dynamo_mppt) {
      m.solarMult *= 1.18;
    }
    if (isWorkerModelRunning(state, 'sw_grid_forecaster')) {
      m.solarMult *= 1.25;
      m.powerUseMult *= 0.80;
    }
    if (isWorkerModelRunning(state, 'sw_valley_reasoner')) {
      m.scrubMult *= 1.35;
      m.bioMult *= 1.25;
      m.trustMult *= 1.20;
    }

    // Restored Valley Landmark permanent perks & Active Hotspot Scan Synergy (up to ×1.8 scrub!)
    var lmPerks = getLandmarkPerks(state);
    m.solarMult *= lmPerks.solarMult;
    m.salvageMult *= lmPerks.salvageMult;
    m.planterYieldMult *= lmPerks.planterYieldMult;
    m.scrubMult *= lmPerks.scrubMult;
    m.powerUseMult *= lmPerks.powerUseMult;
    var lmStat = getValleyLandmarksStatus(state);
    m.hotspotSynergyMult = lmStat.activeSynergyMult || 1.0;
    m.scrubMult *= m.hotspotSynergyMult;
    var solved = state.solvedTunings || {};
    var solvedKeys = Object.keys(solved);
    for (var si = 0; si < solvedKeys.length; si++) {
      var sv = solved[solvedKeys[si]];
      if (!sv || !sv.pct) continue;
      if (sv.boostKind === 'scrap') m.rareScrapMult *= (1 + sv.pct);
      else if (sv.boostKind === 'bay') m.planterSpeedMult *= (1 + sv.pct);
      else if (sv.boostKind === 'power') m.solarMult *= (1 + sv.pct);
      else if (sv.boostKind === 'scrub') m.scrubMult *= (1 + sv.pct);
    }

    m.powerUseMult = Math.max(0.25, m.powerUseMult);
    m.costDiscount = Math.min(m.costDiscount, 0.55);
    m.offlineEfficiency = Math.min(m.offlineEfficiency, 1.0);

    var trust = Math.max(0, state.resources.trust || 0);
    var standing = getTrustStanding(state);
    m.trustSynergy = (1 + Math.log10(1 + trust) * m.trustSynergySlope) * (1 + (standing.scrubBonus || 0));
    m.standing = standing;
    m.journeyBonus = 1 + Math.min((state.stats.journeys || 0) * 0.08, 0.8);
    var effClarity = (state.lumenTier || 0) >= 4 ? 100 : state.panelClarity;
    m.clarityMult = getClarityMult(effClarity);
    m.glassSunMult = getGlassSunMult(effClarity);

    return m;
  }

  function computeRates(state) {
    var m = computeModifiers(state);
    var weather = getWeatherInfo(state);
    var maxBattery = getMaxBattery(state);
    var ecoActive = isEcoModeActive(state);
    var ecoBaseMult = ecoActive ? 0.40 : 1.0;
    var ecoRigPowerMult = ecoActive ? 0.30 : 1.0;
    var ecoOutputMult = ecoActive ? 0.40 : 1.0;
    var rawSunGen = BASE_SOLAR_STARTER;
    var rawWindGen = 0;
    var rawHydroGen = 0;
    var rawBaseLoad = state && state.introComplete
      ? (BASE_GREENHOUSE_LOAD + (state.lumenTier || 0) * 0.12) * ecoBaseMult
      : 0;
    var rawNightLoad = (state && state.introComplete && weather.isNight)
      ? (NIGHT_CLIMATE_LOAD * ecoBaseMult)
      : 0;
    var rawRigLoad = 0;
    var rawBotsLoad = 0;
    var rawPrinterLoad = 0;
    var rawCoopLoad = 0;
    var rawResearchLoad = 0;
    var rawAiLabLoad = 0;
    var rawModelsLoad = 0;
    var ramStatus = getClusterRamStatus(state);
    var bio = 0;
    var sprouts = 0;
    var algae = 0;
    var biochar = 0;
    var timber = 0;
    var glass = 0;
    var parts = 0;
    var solarCells = 0;
    var cells = 0;
    var electronics = 0;
    var circuits = 0;
    var credits = 0;
    var trust = (state && state.completedCoopIds && state.completedCoopIds.porch_chalkboard) ? 0.025 : 0;
    var botPushbackPerSec = 0;
    var uneasyBotsCount = 0;
    var scrub = 0;

    for (var i = 0; i < Sunseed.UNITS.length; i++) {
      var u = Sunseed.UNITS[i];
      var count = state.units[u.id] || 0;
      if (count <= 0) continue;
      var uMult = (m.unitMult[u.id] || 1) * (u.category === 'bot' ? m.botMult : 1);
      if (u.solarPerSec > 0) {
        if (u.sunIndependent) rawWindGen += u.solarPerSec * count * uMult;
        else rawSunGen += u.solarPerSec * count * uMult;
      }
      if (u.hydroPerSec > 0 || u.rainHydroPerSec > 0) {
        var hBase = weather.isRainy ? (u.rainHydroPerSec || u.hydroPerSec || 0) : (u.hydroPerSec || 0);
        rawHydroGen += hBase * count * uMult;
      }
      if (u.powerUse > 0) rawRigLoad += u.powerUse * count * ecoRigPowerMult;
    }
    var activeBuilderCount = getActiveBuilderBotCount(state);
    var botRoster = Sunseed.BOT_ROSTER || [];
    for (var bi0 = 0; bi0 < botRoster.length; bi0++) {
      var bDef0 = botRoster[bi0];
      var bSt0 = getBotStats(state, bDef0.id);
      if (!bSt0 || !bSt0.built || !bSt0.active || bSt0.pausedByNightEco) continue;
      if (bDef0.role === 'builder') {
        if (activeBuilderCount > 0) rawBotsLoad += bSt0.powerW;
      } else {
        rawBotsLoad += bSt0.powerW;
      }
    }
    if (!ecoActive) {
      if (state.printerUnlocked && state.activePrint) {
        rawPrinterLoad += Sunseed.PRINTER_POWER_DRAW || 1.4;
      }
      if (state.coop && state.coop.phase === 'analyzing' && !state.lumenNapping) {
        rawCoopLoad += Sunseed.COOP_ANALYZE_POWER_DRAW || 0.9;
      }
      if (state.codesign && state.codesign.phase === 'simulating' && !state.lumenNapping) {
        rawAiLabLoad += Sunseed.CODESIGN_POWER_DRAW || 1.6;
      }
      if (state.activeTraining && !state.lumenNapping) {
        rawAiLabLoad += Sunseed.MODEL_TRAIN_POWER_DRAW || 1.8;
      }
      if (state.activeCoding && (state.activeCoding.phase === 'coding' || state.activeCoding.phase === 'patching') && !state.lumenNapping) {
        rawAiLabLoad += (Sunseed.CLUSTER_RAM_CONFIG && Sunseed.CLUSTER_RAM_CONFIG.codingPowerDrawW) || 2.0;
      }
      if (state.activeHotspotScan && !state.lumenNapping) {
        rawAiLabLoad += (Sunseed.HOTSPOT_SCAN_CONFIG && Sunseed.HOTSPOT_SCAN_CONFIG.scanPowerDrawW) || 1.0;
      }
      if (ramStatus.standbyW > 0 && !state.lumenNapping) {
        rawModelsLoad += ramStatus.standbyW;
      }
      var rList = getActiveResearchList(state);
      if (!state.lumenNapping) {
        for (var ri = 0; ri < rList.length; ri++) {
          if (rList[ri] && !rList[ri].paused) rawResearchLoad += Sunseed.RESEARCH_POWER_DRAW || 1.1;
        }
      }
    }
    var rawAiOnlyLoad = (rawCoopLoad + rawResearchLoad + rawAiLabLoad + rawModelsLoad) * (m.aiComputePowerMult || 1.0);
    var rawNonAiLoad = rawBaseLoad + rawNightLoad + rawRigLoad + rawBotsLoad + rawPrinterLoad;
    var rawSolarUse = rawNonAiLoad + rawAiOnlyLoad;

    var sunGen = rawSunGen * m.solarMult * m.clarityMult * weather.sunMult * m.journeyBonus;
    var windGen = rawWindGen * m.solarMult * (weather.windMult || 1.0) * m.journeyBonus;
    var hydroGen = rawHydroGen * m.solarMult * m.journeyBonus;
    var solarGen = sunGen + windGen + hydroGen;
    var solarUse = rawNonAiLoad * m.powerUseMult + rawAiOnlyLoad * Math.min(1, m.powerUseMult / (m.aiComputePowerMult || 1.0));
    var aiLabPowerPaused = Boolean(ecoActive || ((state.resources.solar || 0) <= 0.5 && solarGen < solarUse));
    var gridThrottle = 1.0;
    if (solarUse > 0 && solarGen < solarUse && (state.resources.solar || 0) <= 0.5) {
      gridThrottle = clamp(solarGen / solarUse, 0.25, 1.0);
    }

    for (var k = 0; k < Sunseed.UNITS.length; k++) {
      var uk = Sunseed.UNITS[k];
      var cnt = state.units[uk.id] || 0;
      if (cnt <= 0) continue;
      var ukMult = (m.unitMult[uk.id] || 1) * (uk.category === 'bot' ? m.botMult : 1);
      var unitThrottle = (uk.powerUse > 0 || uk.category === 'bot') ? (gridThrottle * ecoOutputMult) : 1.0;
      var salvVisionMult = (uk.partsPerSec > 0 || uk.glassPerSec > 0 || uk.solarCellsPerSec > 0 || uk.cellsPerSec > 0 || uk.electronicsPerSec > 0 || uk.circuitsPerSec > 0) ? (m.autoSalvageUnitMult || 1) : 1;
      var bioBotanyMult = (uk.id === 'mycelium_filter' || uk.id === 'reed_bed' || uk.id === 'biochar_scrubber') ? (m.bioGearMult || 1) : 1;
      bio += (uk.bioPerSec || 0) * cnt * ukMult * unitThrottle;
      sprouts += (uk.sproutsPerSec || 0) * cnt * ukMult * unitThrottle;
      algae += (uk.algaePerSec || 0) * cnt * ukMult * unitThrottle;
      biochar += (uk.biocharPerSec || 0) * cnt * ukMult * unitThrottle;
      timber += (uk.timberPerSec || 0) * cnt * ukMult * unitThrottle * salvVisionMult;
      glass += (uk.glassPerSec || 0) * cnt * ukMult * unitThrottle * salvVisionMult;
      parts += (uk.partsPerSec || 0) * cnt * ukMult * unitThrottle * salvVisionMult;
      solarCells += (uk.solarCellsPerSec || 0) * cnt * ukMult * unitThrottle * salvVisionMult;
      cells += (uk.cellsPerSec || 0) * cnt * ukMult * unitThrottle * salvVisionMult;
      electronics += (uk.electronicsPerSec || 0) * cnt * ukMult * unitThrottle * salvVisionMult;
      circuits += (uk.circuitsPerSec || 0) * cnt * ukMult * unitThrottle * salvVisionMult;
      trust += (uk.trustPerSec || 0) * cnt * ukMult * unitThrottle;
      scrub += (uk.scrubPerSec || 0) * cnt * ukMult * unitThrottle * bioBotanyMult;
    }

    // Modular Workshop & Community Helper Bots
    for (var mb = 0; mb < botRoster.length; mb++) {
      var bDef = botRoster[mb];
      var bSt = getBotStats(state, bDef.id);
      if (!bSt || !bSt.built || !bSt.active || bSt.pausedByNightEco) continue;
      if (bDef.role === 'sorter' || bDef.role === 'builder') continue;
      var bOut = bSt.outputMult * m.botMult * gridThrottle;
      var bSalv = m.autoSalvageUnitMult || 1;
      bio += (bDef.bioPerSec || 0) * bOut;
      sprouts += (bDef.sproutsPerSec || 0) * bOut;
      timber += (bDef.timberPerSec || 0) * bOut * bSalv;
      glass += (bDef.glassPerSec || 0) * bOut * bSalv;
      parts += (bDef.partsPerSec || 0) * bOut * bSalv;
      solarCells += (bDef.solarCellsPerSec || 0) * bOut * bSalv;
      cells += (bDef.cellsPerSec || 0) * bOut * bSalv;
      electronics += (bDef.electronicsPerSec || 0) * bOut * bSalv;
      circuits += (bDef.circuitsPerSec || 0) * bOut * bSalv;
      credits += (bDef.creditsPerSec || 0) * bOut;
      scrub += (bDef.scrubPerSec || 0) * bOut * bSt.scrubMult;
      if (bDef.scope === 'community') {
        if (bSt.welcomed) {
          trust += (bDef.trustPerSec || 0) * bOut * bSt.trustBonusMult;
        } else {
          uneasyBotsCount += 1;
          botPushbackPerSec += bSt.pushbackPerSec || 0;
        }
      }
    }

    // Live CO2 scrubbing from active Algae Photobioreactor tubes on the bench
    for (var bi = 0; bi < MAX_PLANTERS; bi++) {
      if (!isBayUnlocked(state, bi)) continue;
      var slot = state.planters && state.planters[bi];
      if (!slot || !slot.cropId || slot.moisture <= 0 || slot.growth >= 100) continue;
      var bc = Sunseed.getCrop(slot.cropId);
      if (bc && bc.scrubPerSec > 0) scrub += bc.scrubPerSec;
    }

    // Active Valley Site physical setup gates real site cleanup (installed site setup adds its own phytoremediation rate!)
    var lmRateStat = getValleyLandmarksStatus(state);
    var siteSetupReady = lmRateStat.activeSetupComplete;
    var siteWaitingRestore = Boolean(lmRateStat.active && lmRateStat.active.readyToRestore);
    if (siteSetupReady && !siteWaitingRestore) {
      scrub += lmRateStat.activeBaseSiteScrub || 0;
    } else if (lmRateStat.active) {
      scrub = 0;
    }

    return {
      solar: solarGen - solarUse,
      solarGen: solarGen,
      solarUse: solarUse,
      ecoActive: ecoActive,
      lowBattEco: Boolean(state && state.lowBattEco),
      siteSetupRequired: Boolean(lmRateStat.active && !siteSetupReady),
      siteWaitingRestore: siteWaitingRestore,
      ecoOutputMult: ecoOutputMult,
      loadBreakdown: {
        base: rawBaseLoad * m.powerUseMult,
        night: rawNightLoad * m.powerUseMult,
        rigs: rawRigLoad * m.powerUseMult,
        bots: rawBotsLoad * m.powerUseMult,
        printer: rawPrinterLoad * m.powerUseMult,
        coop: rawCoopLoad * m.powerUseMult,
        research: rawResearchLoad * m.powerUseMult,
        aiLab: rawAiLabLoad * m.powerUseMult,
        models: rawModelsLoad * m.powerUseMult
      },
      aiLabPowerPaused: aiLabPowerPaused,
      sunGen: sunGen,
      windGen: windGen,
      hydroGen: hydroGen,
      maxBattery: maxBattery,
      batteryPct: clamp(((state.resources.solar || 0) / Math.max(1, maxBattery)) * 100, 0, 100),
      weather: weather,
      gridThrottle: gridThrottle,
      bio: bio * m.bioMult * m.journeyBonus,
      sprouts: sprouts * m.bioMult * m.journeyBonus,
      algae: algae * m.bioMult * m.journeyBonus,
      biochar: biochar * m.bioMult * m.journeyBonus,
      timber: timber * m.salvageMult * m.journeyBonus,
      glass: glass * m.salvageMult * m.journeyBonus,
      parts: parts * m.salvageMult * m.journeyBonus,
      solarCells: solarCells * m.salvageMult * m.journeyBonus,
      cells: cells * m.salvageMult * m.journeyBonus,
      electronics: electronics * m.salvageMult * m.journeyBonus,
      circuits: circuits * m.salvageMult * m.journeyBonus,
      credits: credits * m.journeyBonus,
      water: getWaterRefillPerSec(state),
      maxWater: getMaxWater(state),
      trust: (trust * m.trustMult) - botPushbackPerSec,
      botPushbackPerSec: botPushbackPerSec,
      uneasyBotsCount: uneasyBotsCount,
      scrub: scrub * m.scrubMult * m.trustSynergy * (weather.scrubMult || 1.0) * m.journeyBonus,
      trustSynergy: m.trustSynergy,
      mods: m
    };
  }

  function getPowerDiagnosis(state) {
    if (!state || !state.introComplete) {
      return {
        severity: 'ok', code: 'healthy', shouldBanner: false,
        message: 'Grid standing by.', topLoad: null,
        actionKind: null, actionLabel: '', targetUnitId: null,
        netW: 0, batteryPct: 100
      };
    }
    var rates = computeRates(state);
    var lb = rates.loadBreakdown || {};
    var weather = rates.weather || getWeatherInfo(state);
    var battPct = rates.batteryPct || 0;
    var clarity = (state.lumenTier || 0) >= 4 ? 100 : clamp(state.panelClarity != null ? state.panelClarity : 100, 0, 100);
    var loads = [
      { key: 'aiLab', label: 'AI Lab', watts: lb.aiLab || 0 },
      { key: 'rigs', label: 'Outdoor Rigs', watts: lb.rigs || 0 },
      { key: 'bots', label: 'Helper Bots', watts: lb.bots || 0 },
      { key: 'research', label: 'Research', watts: lb.research || 0 },
      { key: 'printer', label: '3D Printer', watts: lb.printer || 0 },
      { key: 'coop', label: 'Team Project', watts: lb.coop || 0 },
      { key: 'models', label: 'Loaded Models', watts: lb.models || 0 },
      { key: 'night', label: 'Night Heat/Lamp', watts: lb.night || 0 },
      { key: 'base', label: 'Greenhouse Base', watts: lb.base || 0 }
    ];
    loads.sort(function (a, b) { return b.watts - a.watts; });
    var topLoad = loads[0] || null;
    var isCritical = Boolean(rates.gridThrottle < 0.99 || state.lowBattEco || (rates.solar < -0.15 && battPct <= 25));
    var isWarn = Boolean(!isCritical && rates.solar < -0.15 && battPct < 65);
    var severity = isCritical ? 'critical' : (isWarn ? 'warn' : 'ok');

    if (severity === 'ok') {
      return {
        severity: 'ok', code: 'healthy', shouldBanner: false,
        message: rates.solar >= -0.01
          ? ('“Grid is healthy! Generating +' + rates.solarGen.toFixed(1) + 'W vs −' + rates.solarUse.toFixed(1) + 'W load.”')
          : ('“Light dip (−' + Math.abs(rates.solar).toFixed(1) + 'W), plenty of battery reserve (' + Math.round(battPct) + '%).”'),
        topLoad: topLoad, actionKind: null, actionLabel: '', targetUnitId: null,
        netW: rates.solar, batteryPct: battPct
      };
    }

    if (!weather.isNight && (state.lumenTier || 0) < 4 && clarity < 65) {
      return {
        severity: severity, code: 'dirty_glass', shouldBanner: true,
        message: '“Soot on the roof glass (' + Math.round(clarity) + '%) is cutting solar output (−' + Math.abs(rates.solar).toFixed(1) + 'W net). Rinse 🧹 Glass to bounce back!”',
        topLoad: topLoad, actionKind: 'rinse', actionLabel: '🧹 Rinse Glass', targetUnitId: null,
        netW: rates.solar, batteryPct: battPct
      };
    }

    if (battPct <= 25 && (rates.solar < -0.05 || rates.gridThrottle < 0.99 || state.lowBattEco)) {
      return {
        severity: severity, code: 'low_battery', shouldBanner: true,
        message: '“Battery is down to ' + Math.round(battPct) + '% (' + (topLoad && topLoad.watts > 0.05 ? ('top draw: ' + topLoad.label + ' ' + topLoad.watts.toFixed(1) + 'W') : ('−' + Math.abs(rates.solar).toFixed(1) + 'W')) + '). Crank ⚡ Dynamo (+15 Wh) or add power/storage.”',
        topLoad: topLoad, actionKind: 'crank', actionLabel: '⚡ Crank Dynamo', targetUnitId: null,
        netW: rates.solar, batteryPct: battPct
      };
    }

    if (weather.isNight || weather.isRainy || (weather.sunMult || 1) <= 0.65) {
      if (weather.isNight && !state.autoEcoNight && !rates.ecoActive) {
        return {
          severity: severity, code: 'weather_deficit', shouldBanner: true,
          message: '“Cozy Night is draining −' + Math.abs(rates.solar).toFixed(1) + 'W (top draw: ' + (topLoad ? topLoad.label : 'Greenhouse') + '). Enable Auto-Eco at Night or add a Wind Turbine / Battery Bank.”',
          topLoad: topLoad, actionKind: 'auto_eco', actionLabel: '🌙 Auto-Eco Night', targetUnitId: null,
          netW: rates.solar, batteryPct: battPct
        };
      }
      var sunContext = weather.isNight
        ? ('After dark (' + (weather.phaseLabel || 'Cozy Night') + ')')
        : ((weather.phase === 'dusk' || weather.phase === 'morning') && !weather.isRainy && weather.weatherId === 'sunny'
          ? ('Low-angle sun (' + weather.phaseLabel + ')')
          : ('Low sun (' + weather.label + ')'));
      var windU = Sunseed.UNITS.find(function (u) { return u.id === 'wind_turbine'; });
      var windOpen = Boolean(windU && isUnitUnlocked(state, windU));
      if (windOpen) {
        return {
          severity: severity, code: 'weather_deficit', shouldBanner: true,
          message: '“' + sunContext + ' puts us at −' + Math.abs(rates.solar).toFixed(1) + 'W. A Small Rooftop Wind Turbine generates power at night & in rain!”',
          topLoad: topLoad, actionKind: 'build_unit', actionLabel: '🌬 Build Wind', targetUnitId: 'wind_turbine',
          netW: rates.solar, batteryPct: battPct
        };
      }
      return {
        severity: severity, code: 'weather_deficit', shouldBanner: true,
        message: '“' + sunContext + ' puts us at −' + Math.abs(rates.solar).toFixed(1) + 'W. A Salvaged Battery Bank stores daytime surplus for dark hours.”',
        topLoad: topLoad, actionKind: 'build_unit', actionLabel: '🔋 Build Battery', targetUnitId: 'battery_bank',
        netW: rates.solar, batteryPct: battPct
      };
    }

    var canAffordSolar = canAfford(state, getUnitBulkCost(state, 'solar_panel', 1));
    if (topLoad && (topLoad.key === 'aiLab' || topLoad.key === 'research' || topLoad.key === 'coop') && !canAffordSolar) {
      return {
        severity: severity, code: 'heavy_load', shouldBanner: true,
        message: '“' + topLoad.label + ' (−' + topLoad.watts.toFixed(1) + 'W) exceeds our solar output (−' + Math.abs(rates.solar).toFixed(1) + 'W net). Tap to pause an AI job or build Roof Solar.”',
        topLoad: topLoad, actionKind: 'activity_drawer', actionLabel: '🧠 Manage AI', targetUnitId: null,
        netW: rates.solar, batteryPct: battPct
      };
    }
    return {
      severity: severity, code: 'heavy_load', shouldBanner: true,
      message: '“' + (topLoad && topLoad.watts > 0.05 ? (topLoad.label + ' (−' + topLoad.watts.toFixed(1) + 'W)') : 'Our workshop') + ' is drawing more than our roof makes (−' + Math.abs(rates.solar).toFixed(1) + 'W). Build a Roof Solar Panel!”',
      topLoad: topLoad, actionKind: 'build_unit', actionLabel: '☀ Build Solar', targetUnitId: 'solar_panel',
      netW: rates.solar, batteryPct: battPct
    };
  }

  function getUnitBulkCostBreakdown(state, unitId, qty) {
    var u = Sunseed.UNITS.find(function (x) { return x.id === unitId; });
    if (!u || qty <= 0) return { total: {}, unitCosts: [] };
    var m = computeModifiers(state);
    var owned = (state.units[unitId] || 0) + getQueuedUnitCount(state, unitId);
    var r = u.costScale;
    var discount = 1 - m.costDiscount;
    var keys = Object.keys(u.baseCost);
    var total = {};
    var unitCosts = [];
    for (var n = 0; n < qty; n++) {
      var factor = Math.pow(r, owned + n) * discount;
      var single = {};
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var v = Math.ceil(u.baseCost[k] * factor);
        single[k] = v;
        total[k] = (total[k] || 0) + v;
      }
      unitCosts.push(single);
    }
    return { total: total, unitCosts: unitCosts };
  }

  function getUnitBulkCost(state, unitId, qty) {
    return getUnitBulkCostBreakdown(state, unitId, qty).total;
  }

  function canAfford(state, costObj) {
    var keys = Object.keys(costObj || {});
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if ((state.resources[k] || 0) + 1e-6 < costObj[k]) return false;
    }
    return true;
  }

  function spend(state, costObj) {
    var keys = Object.keys(costObj || {});
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      state.resources[k] = Math.max(0, (state.resources[k] || 0) - costObj[k]);
    }
  }

  function getOpenedValleySiteCount(state) {
    var lmStatus = getValleyLandmarksStatus(state);
    if (!lmStatus) return 0;
    return Math.min(lmStatus.totalCount || 5, (lmStatus.restoredCount || 0) + (lmStatus.active && lmStatus.active.scanned ? 1 : 0));
  }

  function getUnitMaxCap(state, unit) {
    if (!unit) return 0;
    if (unit.maxCount > 0) return unit.maxCount;
    if (unit.regionCapPerSite > 0) return Math.max(1, getOpenedValleySiteCount(state)) * unit.regionCapPerSite;
    return 0;
  }

  function getMaxAffordable(state, unitId) {
    var u = Sunseed.UNITS.find(function (x) { return x.id === unitId; });
    if (!u) return 0;
    var effMax = getUnitMaxCap(state, u);
    var cap = effMax > 0 ? Math.max(0, effMax - ((state.units[unitId] || 0) + getQueuedUnitCount(state, unitId))) : 1000;
    if (cap <= 0) return 0;
    var low = 0;
    var high = Math.min(100, cap);
    while (high < cap && canAfford(state, getUnitBulkCost(state, unitId, high))) {
      high = Math.min(cap, high * 2);
    }
    while (low < high) {
      var mid = Math.ceil((low + high) / 2);
      if (canAfford(state, getUnitBulkCost(state, unitId, mid))) low = mid;
      else high = mid - 1;
    }
    return low;
  }

  function getPerkCost(state, perkId) {
    var perk = Sunseed.PERKS.find(function (x) { return x.id === perkId; });
    if (!perk) return Infinity;
    var lvl = getPerkLevel(state, perkId);
    if (lvl >= perk.maxLevel) return Infinity;
    return perk.baseCost + lvl * perk.costStep;
  }

  function getFindingsList(state) {
    var biome = Sunseed.getBiome(state.biomeIndex);
    return Sunseed.getFindingsForBiome(biome.id);
  }

  function isAllSitesMapped(state) {
    return (state.scanIndex || 0) >= getFindingsList(state).length;
  }

  function getCurrentFinding(state) {
    var list = getFindingsList(state);
    if ((state.scanIndex || 0) >= list.length) return null;
    return list[state.scanIndex || 0];
  }

  function isUnitWelcomed(state, unit) {
    if (!unit.trustGate) return true;
    if ((state.units[unit.id] || 0) > 0) return true;
    if (state.welcomedUnits && state.welcomedUnits[unit.id]) return true;
    return (state.resources.trust || 0) >= unit.trustGate;
  }

  function isUnitPreviewVisible(state, unit) {
    if ((state.units[unit.id] || 0) > 0) return true;
    if (state.welcomedUnits && state.welcomedUnits[unit.id]) return true;
    var cond = unit.unlockAt || {};
    var hasCond = false;
    if (cond.coopId != null) {
      hasCond = true;
      if (!(state.completedCoopIds && state.completedCoopIds[cond.coopId])) return false;
    }
    if (cond.cropId != null) {
      hasCond = true;
      if (!isCropUnlocked(state, cond.cropId)) return false;
    }
    if (cond.anySiteScanned) {
      hasCond = true;
      var lmSt = getValleyLandmarksStatus(state);
      var anyScanned = Boolean(lmSt && lmSt.items && lmSt.items.some(function (it) { return it.scanned || it.restored; }));
      if (!anyScanned) return false;
    }
    if (cond.scrubbed != null) {
      hasCond = true;
      if (state.scrubbed < cond.scrubbed) return false;
    }
    return hasCond;
  }

  function isUnitUnlocked(state, unit) {
    return isUnitPreviewVisible(state, unit) && isUnitWelcomed(state, unit);
  }

  function isUpgradeUnlocked(state, up) {
    if (state.upgrades[up.id]) return true;
    var cond = up.unlockAt || {};
    if (cond.unitId && (state.units[cond.unitId] || 0) >= (cond.count || 1)) return true;
    if (cond.anyBotBuilt && hasAnyBuiltBot(state)) return true;
    if (cond.anyCommunityBotWelcomed && hasAnyCommunityBotWelcomed(state)) return true;
    if (cond.scrubbed != null && state.scrubbed >= cond.scrubbed) return true;
    if (cond.trust != null && (state.resources.trust || 0) >= cond.trust) return true;
    return false;
  }

  function getNextPlanterCost(state) {
    if ((state.planterCount || 2) >= MAX_SUN_BAYS) return null;
    var raw = Sunseed.PLANTER_SLOT_COSTS[state.planterCount];
    if (!raw) return null;
    return typeof raw === 'number' ? { timber: Math.ceil(raw * 0.6), parts: Math.ceil(raw * 0.4) } : Object.assign({}, raw);
  }

  function getNextShadeBayCost(state) {
    if (!isCropUnlocked(state, 'mycelium')) return null;
    var sc = state.shadeBayCount || 0;
    if (sc >= MAX_SHADE_BAYS) return null;
    var raw = Sunseed.SHADE_SLOT_COSTS && Sunseed.SHADE_SLOT_COSTS[sc];
    if (!raw) return null;
    return typeof raw === 'number' ? { timber: Math.ceil(raw * 0.6), electronics: Math.max(2, Math.ceil(raw * 0.15)) } : Object.assign({}, raw);
  }

  function getNextLumenTier(state) {
    var nextTierNum = (state.lumenTier || 0) + 1;
    return Sunseed.LUMEN_TIERS.find(function (t) { return t.tier === nextTierNum; }) || null;
  }

  function getTutorialStep(state) {
    if (!state || !state.introComplete || state.tutorialDone) return null;
    var stats = state.stats || {};
    var res = state.resources || {};
    if ((stats.wipes || 0) < 1 && (state.lumenTier || 0) < 4) {
      return {
        num: 1, total: 7, id: 'rinse',
        text: '“The roof glass is pretty dusty from the mill haze. If you give 🧹 Glass a quick rinse, both my panel and the sprouts will wake right up.”'
      };
    }
    if ((stats.harvests || 0) < 1) {
      return {
        num: 2, total: 7, id: 'harvest',
        text: '“Look—Elena’s sprouts in Bay #1 are already grown and ready! Go ahead and 🌿 Harvest them whenever you like.”'
      };
    }
    if ((stats.waters || 0) < 1) {
      return {
        num: 3, total: 7, id: 'water',
        text: '“The soil in Bay #1 is pretty dry after sitting closed up. Tap 💧 Water to give the new sprouts a drink from our rain barrel.”'
      };
    }
    if ((stats.salvages || 0) < 1) {
      return {
        num: 4, total: 7, id: 'sort',
        text: '“Nice work! When you’re ready, tap ♻️ Sort to pick 🪵 Wood, ⚙ Hardware (and rare finds like 🪟 Glass & ☀️ Solar Cells) out of the valley scrap pile.”'
      };
    }
    var lmStatus = getValleyLandmarksStatus(state);
    var site1 = lmStatus.items && lmStatus.items[0];
    if (site1 && !site1.restored && !site1.setupComplete) {
      var scanningSite1 = Boolean(state.activeHotspotScan && state.activeHotspotScan.landmarkId === site1.landmark.id);
      var siltDone = Boolean(site1.setupSteps && site1.setupSteps.some(function (s) { return s.step && s.step.id === 'silt_trap' && s.done; }));
      var rootsDone = Boolean(site1.setupSteps && site1.setupSteps.some(function (s) { return s.step && s.step.id === 'root_mats' && s.done; }));
      var step5Text;
      if (!site1.scanned) {
        step5Text = scanningSite1
          ? '“Testing that soil sample from the ridge ditch now—give me just a moment to see what’s choking the roots.”'
          : '“See that ash-choked ridge ditch outside? Click the arched window glass (or open Valley) and bring up a soil sample—I’ll check what’s in it so we know how to help.”';
      } else if (siltDone && !rootsDone) {
        step5Text = '“That silt trap is already catching the worst of the runoff! Next, let’s plant the sunflower and clover root mats so they can start pulling the heavy metals out.”';
      } else if (rootsDone && !siltDone) {
        step5Text = '“Those clover and sunflower roots are in the soil! Let’s build the gravel silt trap next so fresh mill ash stops washing over them.”';
      } else {
        step5Text = '“Got it—the ditch is full of heavy mill ash. Let’s build a gravel silt trap out there first to stop fresh runoff, then get sunflower and clover roots in the soil.”';
      }
      return {
        num: 5, total: 7, id: 'valley_setup',
        targetTab: 'harmony',
        subPhase: site1.scanned ? 'setup' : 'scan',
        text: step5Text
      };
    }
    if (((state.units && state.units.mycelium_filter) || 0) < 1 && getQueuedUnitCount(state, 'mycelium_filter') < 1) {
      var bioCost = getUnitBulkCost(state, 'mycelium_filter', 1);
      var canAffordBio = canAfford(state, bioCost);
      var needSprouts = Math.max(0, Math.ceil((bioCost.sprouts || 0) - (res.sprouts || 0)));
      var needTimber = Math.max(0, Math.ceil((bioCost.timber || 0) - (res.timber || 0)));
      if (!canAffordBio) {
        var missParts = [];
        if (needSprouts > 0) missParts.push(needSprouts + ' ☘ Sprouts');
        if (needTimber > 0) missParts.push(needTimber + ' 🪵 Wood');
        return {
          num: 6, total: 7, id: 'build', ready: false,
          needSprouts: needSprouts, needTimber: needTimber,
          text: '“The yard’s already starting to clear! Once we gather ' + missParts.join(' & ') + ', we can lay down a Clover & Sunflower Bio-Strip to help it along.”'
        };
      }
      return {
        num: 6, total: 7, id: 'build', ready: true,
        targetTab: 'build', focusUnitId: 'mycelium_filter',
        text: '“We’ve got enough sprouts and wood now—head over to Build when you’re ready to lay down our first Clover & Sunflower Bio-Strip.”'
      };
    }
    if ((res.bio || 0) < 1 && (res.credits || 0) < 1) {
      var hasAnyCrop = (res.sprouts || 0) >= 1 || (res.algae || 0) >= 1 || (res.biochar || 0) >= 1;
      return {
        num: 7, total: 7, id: 'pantry', ready: hasAnyCrop,
        text: hasAnyCrop
          ? '“Extra crops never go to waste here—in the Pantry, +🌱 brews 🌱 Bio-Cultures, and +🪙 trades for 🪙 Credits you can spend in Market.”'
          : '“Almost done! Harvest a bay of ☘ Sprouts, then tap +🌱 Bio or +🪙 Co-Op in your pantry to stock up.”'
      };
    }
    if (Object.keys(state.seenChats || {}).length < 1 && (state.engLevel || 1) < 2) {
      return {
        num: 7, total: 7, id: 'chat',
        text: '“You’ve got the hang of the glasshouse already! Tap 💬 Lumen anytime you’d like to talk—as your Engineering grows, we’ll unlock Team Projects together.”'
      };
    }
    return null;
  }

  function getNextStepHint(state) {
    var stage = getUnlockStage(state);
    var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);
    if (state.scrubbed >= goal) {
      return 'Era restored to 0% smog! Open Valley or click Advance Era ✿ to begin the next district.';
    }
    var rates = computeRates(state);
    if (rates.gridThrottle < 0.99) {
      if (state.completedCoopIds && state.completedCoopIds.salvage_battery_pack) {
        return 'Battery drained during ' + rates.weather.label.toLowerCase() + ' — wipe Roof Panels, build a Salvaged Battery Bank, or add a Roof Solar Panel for 100% speed!';
      }
      return 'Battery drained during ' + rates.weather.label.toLowerCase() + ' — wipe Roof Panels, add a Roof Solar Panel, or complete Salvaged Battery Packs on the Lumen tab!';
    }
    var ripeIdx = -1;
    var dryIdx = -1;
    var emptyCount = 0;
    var unlockedCount = 0;
    for (var i = 0; i < MAX_PLANTERS; i++) {
      if (!isBayUnlocked(state, i)) continue;
      unlockedCount += 1;
      var p = state.planters[i];
      if (!p.cropId) emptyCount += 1;
      else if (p.growth >= 100 && ripeIdx < 0) ripeIdx = i;
      else if (p.moisture <= 10 && dryIdx < 0) dryIdx = i;
    }
    var bayLabel = function (idx) {
      return idx < MAX_SUN_BAYS ? ('Sun Bay #' + (idx + 1)) : ('Shade Rack #' + (idx - MAX_SUN_BAYS + 1));
    };
    if (stage === 0) {
      if (state.panelClarity < 40) return 'Soot coats the roof & glass (' + Math.round(state.panelClarity) + '%) — click 🧹 Rinse Roof & Glass for full sunlight & ⚡!';
      if (ripeIdx >= 0) return bayLabel(ripeIdx) + ' is ripe! Click 🌿 Harvest to gather your first ☘ Sprouts and unlock ♻️ Recycling & Co-Op.';
      return 'Wait a moment for your starter Sprouts (or plant Sun Bay #2) — your first harvest or rinse unlocks ♻️ Recycling & Build.';
    }
    if ((state.resources.water || 0) < getWaterCostPerTend(state) && dryIdx >= 0) {
      return 'Rain barrel is low (' + Math.floor(state.resources.water || 0) + ' L) — click 💧 Pump Well to top it up!';
    }
    if (ripeIdx >= 0 && state.lumenTier < 3) {
      return bayLabel(ripeIdx) + ' is ready! Click 🌿 Harvest to collect its batch.';
    }
    if (dryIdx >= 0 && state.lumenTier < 2) {
      var dc = Sunseed.getCrop(state.planters[dryIdx].cropId);
      return bayLabel(dryIdx) + ' paused (' + dc.meterLabel + ' low). Click ' + dc.actionVerb + ' to keep it going.';
    }
    if (emptyCount === unlockedCount) {
      return 'Pick a system in your empty greenhouse bays to grow crops and scrub CO₂.';
    }
    if ((state.units.mycelium_filter || 0) === 0 && getOutdoorUnitCount(state) === 0) {
      var hintLm = getValleyLandmarksStatus(state);
      var hintSite1 = hintLm.items && hintLm.items[0];
      if (hintSite1 && !hintSite1.scanned && !hintSite1.restored) {
        return 'Click the arched window glass (or open Valley) to analyze a soil sample jar with Lumen first.';
      }
      return 'Grow ☘ Sprouts & sort scrap into ⚙ Parts, then open Build to deploy your first Clover & Sunflower Bio-Strip.';
    }
    var nextCrop = getNextCropUnlock(state);
    if (nextCrop && canAfford(state, nextCrop.unlockCost)) {
      return 'Blueprint ready! Open Upgrades to unlock ' + nextCrop.icon + ' ' + nextCrop.name + '.';
    }
    if (nextCrop && state.resources.bio < (nextCrop.unlockCost.bio || 0) && ((state.resources.sprouts || 0) >= 6 || (state.resources.algae || 0) >= 4)) {
      return 'Need 🌱 Bio-Cultures for ' + nextCrop.icon + ' ' + nextCrop.shortName + '? Click → 🌱 in your Bench Pantry to process surplus crops!';
    }
    if (stage === 2) {
      return 'Open the Lumen tab to team up on Co-Op Projects & Neighbor Requests, and wire Tier 1 Auto-Water!';
    }
    if (stage === 3) {
      return 'Open Upgrades to unlock 🧪 Algae Photobioreactor bays and early tech upgrades.';
    }
    if (state.panelClarity < 65 && state.lumenTier < 4) {
      return 'Soot has dimmed the roof panels (' + Math.round(state.panelClarity) + '%). Wipe them back to 100% for ×1.5 ⚡.';
    }
    var nextTier = getNextLumenTier(state);
    if (nextTier && !isBuildKindQueued(state, 'lumen_tier') && (state.engLevel || 1) >= (nextTier.reqEngLevel || 1) && getTotalRestoredLandmarks(state) >= (nextTier.reqRestoredSites || 0) && canAfford(state, nextTier.cost)) {
      return 'Open the Lumen tab — you have enough skill & parts to install ' + nextTier.name + '.';
    }
    if (isBotWorkshopUnlocked(state) && !hasAnyBuiltBot(state)) {
      return 'Bot Workshop unlocked in Build! Assemble your first single-purpose Workshop helper bot.';
    }
    if ((state.units.repair_bench || 0) === 0 && state.scrubbed >= 1500) {
      if (state.completedCoopIds && state.completedCoopIds.tool_library_bench) {
        return 'Build a Community Recycling & Repair Bench in Build to sort ⚙ Recycled Parts automatically.';
      }
      return 'Complete Porch Tool Table on the Lumen tab to unlock the Community Recycling & Repair Bench recipe!';
    }
    return 'Tend your bays, adjust Lumen’s focus, and expand outdoor scrubbers to drive valley smog to 0.0%.';
  }

  function addJournal(state, speaker, role, text) {
    var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);
    var entry = {
      id: Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      speaker: speaker,
      role: role || 'lumen',
      text: text,
      pct: Math.floor((state.scrubbed / goal) * 100)
    };
    state.journal.unshift(entry);
    if (state.journal.length > MAX_JOURNAL) state.journal.length = MAX_JOURNAL;
    return entry;
  }

  function seedIntroJournal(state) {
    if (state.journal.length > 0) return;
    for (var i = Sunseed.INTRO_ENTRIES.length - 1; i >= 0; i--) {
      var e = Sunseed.INTRO_ENTRIES[i];
      state.journal.push({
        id: 'intro_' + i,
        speaker: e.speaker,
        role: e.role,
        text: e.text,
        pct: 0
      });
    }
  }

  function checkCommunityWelcomes(state, callbacks) {
    var trust = state.resources.trust || 0;
    for (var i = 0; i < Sunseed.UNITS.length; i++) {
      var u = Sunseed.UNITS[i];
      if (!u.trustGate) continue;
      if (state.welcomedUnits[u.id]) continue;
      if ((state.units[u.id] || 0) > 0 || (isUnitPreviewVisible(state, u) && trust >= u.trustGate)) {
        state.welcomedUnits[u.id] = true;
        if (u.welcomeText) {
          addJournal(state, 'Community Welcome', 'neighbor', u.welcomeText);
          if (callbacks && callbacks.onWelcome) callbacks.onWelcome(u);
          if (callbacks && callbacks.onJournal) callbacks.onJournal();
        }
      }
    }
  }

  function checkStoryTriggers(state, callbacks) {
    var biome = Sunseed.getBiome(state.biomeIndex);
    var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);
    var progress = state.scrubbed / goal;

    checkCommunityWelcomes(state, callbacks);

    for (var i = 0; i < Sunseed.AMBIENT_NOTES.length; i++) {
      var note = Sunseed.AMBIENT_NOTES[i];
      if (note.biomeId !== biome.id) continue;
      var aKey = note.id + '_s' + state.season;
      if (progress >= note.at && !state.seenAmbient[aKey]) {
        state.seenAmbient[aKey] = true;
        addJournal(state, note.speaker, note.role, note.text);
        if (callbacks && callbacks.onJournal) callbacks.onJournal();
      }
    }

    if (!state.activeMilestoneId) {
      var list = Sunseed.getMilestonesForBiome(biome.id);
      for (var m = 0; m < list.length; m++) {
        var ms = list[m];
        var mKey = ms.id + '_s' + state.season;
        if (progress >= ms.threshold && !state.seenMilestones[mKey]) {
          state.activeMilestoneId = ms.id;
          if (callbacks && callbacks.onMilestone) callbacks.onMilestone(ms);
          break;
        }
      }
    }

    if (progress >= 1 && !state.biomeAnnouncedComplete) {
      state.biomeAnnouncedComplete = true;
      state.completedBiomes[biome.id] = (state.completedBiomes[biome.id] || 0) + 1;
      addJournal(
        state,
        'Lumen',
        'lumen',
        biome.name + ' is clear! Whenever you are ready, we can step into the next restoration era.'
      );
      if (callbacks && callbacks.onBiomeComplete) callbacks.onBiomeComplete(biome);
    }
  }

  function harvestSlotInternal(state, idx, isAuto, callbacks) {
    var p = state.planters[idx];
    if (!p || !p.cropId || p.growth < 100) return null;
    var crop = Sunseed.getCrop(p.cropId);
    var rates = computeRates(state);
    var m = rates.mods;
    var cropKey = crop.cropKey || 'sprouts';
    var baseAmt = (crop.yield && (crop.yield[cropKey] || crop.yield.bio)) || 0;
    var autoYieldBonus = isAuto ? (m.autoHarvestYieldMult || 1) : 1;
    var cropAmount = Math.max(1, Math.round((baseAmt * m.planterYieldMult * m.bioMult * 0.65 + baseAmt * 0.35 * m.planterYieldMult) * autoYieldBonus));
    var gainedTrust = (crop.yield.trust || 0) * m.trustMult;
    var gainedScrub = (crop.yield.scrub || 0) * m.scrubMult;
    state.resources[cropKey] = (state.resources[cropKey] || 0) + cropAmount;
    state.resources.trust += gainedTrust;
    if (gainedScrub > 0) {
      var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);
      state.scrubbed = Math.min(goal, state.scrubbed + gainedScrub);
      state.totalScrubbed += gainedScrub;
    }
    p.growth = 0;
    state.stats.harvests = (state.stats.harvests || 0) + 1;
    addEngXp(state, isAuto ? 2 : 6, callbacks);
    checkStoryTriggers(state, callbacks);
    if (isAuto && callbacks && callbacks.onAutoTend) callbacks.onAutoTend('harvest', idx, { cropKey: cropKey, cropAmount: cropAmount, bio: 0, trust: gainedTrust, scrub: gainedScrub });
    return { crop: crop, cropKey: cropKey, cropAmount: cropAmount, bio: 0, trust: gainedTrust, scrub: gainedScrub };
  }

  function getSafeStorage(optStorage) {
    if (optStorage) return optStorage;
    if (typeof window === 'undefined') return null;
    try { return window.localStorage; } catch (e) { return null; }
  }

  function createEngine(options) {
    var opts = options || {};
    var storage = getSafeStorage(opts.storage);
    var state = createDefaultState();
    seedIntroJournal(state);

    var callbacks = {
      onJournal: null,
      onMilestone: null,
      onWelcome: null,
      onBiomeComplete: null,
      onChoreComplete: null,
      onAutoTend: null,
      onUnlockStage: null,
      onEngLevelUp: null,
      onCoopComplete: null,
      onPrintComplete: null,
      onResearchComplete: null,
      onBuildComplete: null,
      onCareMoment: null,
      onNewDay: null,
      onModelTrained: null,
      onModelLevelUp: null,
      onSave: null,
      onChange: null
    };

    function notifyUnlockStage() {
      var stg = getUnlockStage(state);
      if (stg > (state.unlockStageNotified || 0)) {
        state.unlockStageNotified = stg;
        if (callbacks && callbacks.onUnlockStage) callbacks.onUnlockStage(stg);
      }
    }

    function sanitizeState(raw) {
      var base = createDefaultState();
      if (!raw || typeof raw !== 'object') return base;
      if (raw.profile && typeof raw.profile === 'object') {
        base.profile = Object.assign(base.profile, raw.profile);
        if (raw.profile.customPronouns) {
          base.profile.customPronouns = Object.assign(base.profile.customPronouns, raw.profile.customPronouns);
        }
      }
      base.introComplete = Boolean(raw.introComplete != null ? raw.introComplete : (base.profile && base.profile.created));
      base.seenChats = raw.seenChats && typeof raw.seenChats === 'object' ? Object.assign({}, raw.seenChats) : {};
      base.readLetters = raw.readLetters && typeof raw.readLetters === 'object' ? Object.assign({}, raw.readLetters) : {};
      base.lumenMode = ['sun_track', 'soil_model', 'telemetry'].indexOf(raw.lumenMode) >= 0 ? raw.lumenMode : 'soil_model';
      base.idleWorkerPolicy = ['grid', 'soil', 'telemetry'].indexOf(raw.idleWorkerPolicy) >= 0 ? raw.idleWorkerPolicy : 'soil';
      var rawTier = Math.floor(Number(raw.lumenTier) || 0);
      if (!raw.lumenTierV2 && rawTier >= 1) {
        base.lumenTier = Math.min(4, rawTier + 1);
      } else {
        base.lumenTier = Math.max(0, Math.min(4, rawTier));
      }
      base.lumenTierV2 = true;
      base.bots = {};
      if (raw.bots && typeof raw.bots === 'object') {
        var rBotKeys = Object.keys(raw.bots);
        for (var rbi = 0; rbi < rBotKeys.length; rbi++) {
          var rbk = rBotKeys[rbi];
          if (!Sunseed.getBotById || !Sunseed.getBotById(rbk)) continue;
          var rbe = raw.bots[rbk];
          if (!rbe || typeof rbe !== 'object') continue;
          var rm = rbe.modules || {};
          base.bots[rbk] = {
            built: Boolean(rbe.built),
            active: rbe.active !== false,
            welcomed: Boolean(rbe.welcomed),
            modules: {
              chassis: clamp(Math.floor(Number(rm.chassis) || 1), 1, 3),
              battery: clamp(Math.floor(Number(rm.battery) || 1), 1, 3),
              compute: clamp(Math.floor(Number(rm.compute) || 1), 1, 3),
              sensor: clamp(Math.floor(Number(rm.sensor) || 1), 1, 3),
              screen: clamp(Math.floor(Number(rm.screen) || 1), 1, 3)
            }
          };
        }
      }
      base.botPushbackTimer = raw.botPushbackTimer != null ? clamp(Number(raw.botPushbackTimer), 5, 60) : 25;
      base.botPushbackIdx = Math.max(0, Math.floor(Number(raw.botPushbackIdx) || 0));
      base.panelClarity = raw.panelClarity != null ? clamp(Number(raw.panelClarity), 0, 100) : 20;
      base.dayNumber = Math.max(1, Math.floor(Number(raw.dayNumber) || 1));
      base.weatherTime = ((Number(raw.weatherTime) || 0) % DAY_LENGTH_SEC + DAY_LENGTH_SEC) % DAY_LENGTH_SEC;
      base.lastPorchGiftDay = Math.max(0, Math.floor(Number(raw.lastPorchGiftDay) || 0));
      base.scrapPool = raw.scrapPool != null ? clamp(Number(raw.scrapPool), 0, MAX_SCRAP_POOL) : MAX_SCRAP_POOL;
      base.planterCount = Math.max(2, Math.min(MAX_SUN_BAYS, Math.floor(Number(raw.planterCount) || 2)));
      base.unlockedCrops = { clover: true, algae: false, mycelium: false };
      if (raw.unlockedCrops && typeof raw.unlockedCrops === 'object') {
        base.unlockedCrops.algae = Boolean(raw.unlockedCrops.algae);
        base.unlockedCrops.mycelium = Boolean(raw.unlockedCrops.mycelium);
      }
      if (Array.isArray(raw.planters)) {
        for (var pi = 0; pi < MAX_PLANTERS; pi++) {
          var rp = raw.planters[pi];
          if (rp && typeof rp === 'object') {
            var rawCrop = rp.cropId === 'sunflower' ? 'clover' : rp.cropId;
            var validCrop = rawCrop && Sunseed.CROPS.some(function (c) { return c.id === rawCrop; }) ? rawCrop : null;
            base.planters[pi] = {
              cropId: validCrop,
              growth: clamp(Number(rp.growth) || 0, 0, 100),
              moisture: clamp(rp.moisture != null ? Number(rp.moisture) : 100, 0, 100)
            };
            // Preserve earned/active crops from older saves automatically
            if (validCrop === 'algae') base.unlockedCrops.algae = true;
            if (validCrop === 'mycelium') base.unlockedCrops.mycelium = true;
          }
        }
      }
      // Two-zone migration: move any legacy mycelium trays from sunlit sill (0..5) to shaded rack (6..11)
      base.shadeBayCount = base.unlockedCrops.mycelium
        ? Math.max(2, Math.min(MAX_SHADE_BAYS, Math.floor(Number(raw.shadeBayCount) || 2)))
        : 0;
      for (var si = 0; si < MAX_SUN_BAYS; si++) {
        if (base.planters[si] && base.planters[si].cropId === 'mycelium') {
          var targetShade = -1;
          for (var sh = MAX_SUN_BAYS; sh < MAX_PLANTERS; sh++) {
            if (!base.planters[sh] || !base.planters[sh].cropId) { targetShade = sh; break; }
          }
          if (targetShade < 0) targetShade = MAX_SUN_BAYS;
          base.planters[targetShade] = {
            cropId: 'mycelium',
            growth: base.planters[si].growth,
            moisture: base.planters[si].moisture
          };
          base.shadeBayCount = Math.max(base.shadeBayCount, targetShade - MAX_SUN_BAYS + 1);
          base.unlockedCrops.mycelium = true;
          base.planters[si] = { cropId: 'clover', growth: 0, moisture: 100 };
        }
      }
      if (base.unlockedCrops.mycelium && raw.shadeBayCount == null) {
        if (!base.planters[MAX_SUN_BAYS].cropId) base.planters[MAX_SUN_BAYS] = { cropId: 'mycelium', growth: 0, moisture: 100 };
        if (!base.planters[MAX_SUN_BAYS + 1].cropId) base.planters[MAX_SUN_BAYS + 1] = { cropId: 'mycelium', growth: 0, moisture: 100 };
      }
      base.activeChore = null;
      base.scanProgress = clamp(Number(raw.scanProgress) || 0, 0, 100);
      base.scanIndex = Math.max(0, Math.floor(Number(raw.scanIndex) || 0));
      base.mappedSites = raw.mappedSites && typeof raw.mappedSites === 'object' ? Object.assign({}, raw.mappedSites) : {};
      if (raw.findingBuffs && typeof raw.findingBuffs === 'object') {
        base.findingBuffs = {
          solarMult: Math.max(1, Number(raw.findingBuffs.solarMult) || 1),
          bioMult: Math.max(1, Number(raw.findingBuffs.bioMult) || 1),
          trustMult: Math.max(1, Number(raw.findingBuffs.trustMult) || 1),
          scrubMult: Math.max(1, Number(raw.findingBuffs.scrubMult) || 1),
          unitMult: raw.findingBuffs.unitMult && typeof raw.findingBuffs.unitMult === 'object'
            ? Object.assign({}, raw.findingBuffs.unitMult)
            : {}
        };
      }
      base.insightsApplied = Math.max(0, Math.floor(Number(raw.insightsApplied) || 0));
      base.welcomedUnits = raw.welcomedUnits && typeof raw.welcomedUnits === 'object' ? Object.assign({}, raw.welcomedUnits) : {};

      base.biomeIndex = Math.max(0, Math.min(Sunseed.BIOMES.length - 1, Number(raw.biomeIndex) || 0));
      base.season = Math.max(1, Math.floor(Number(raw.season) || 1));
      if (raw.resources && typeof raw.resources === 'object') {
        base.resources.solar = Math.max(0, Number(raw.resources.solar) || 0);
        base.resources.water = raw.resources.water != null ? Math.max(0, Number(raw.resources.water) || 0) : 80;
        base.resources.bio = Math.max(0, Number(raw.resources.bio) || 0);
        base.resources.sprouts = Math.max(0, Number(raw.resources.sprouts) || 0);
        base.resources.algae = Math.max(0, Number(raw.resources.algae) || 0);
        base.resources.biochar = Math.max(0, Number(raw.resources.biochar) || 0);
        base.resources.parts = raw.resources.parts != null ? Math.max(0, Number(raw.resources.parts) || 0) : 6;
        base.resources.timber = raw.resources.timber != null
          ? Math.max(0, Number(raw.resources.timber) || 0)
          : Math.max(6, Math.round(base.resources.parts * 0.7));
        base.resources.glass = raw.resources.glass != null
          ? Math.max(0, Number(raw.resources.glass) || 0)
          : Math.max(5, Math.round(base.resources.timber * 0.6));
        base.resources.solarCells = raw.resources.solarCells != null
          ? Math.max(0, Number(raw.resources.solarCells) || 0)
          : 2;
        base.resources.cells = Math.max(0, Number(raw.resources.cells) || 0);
        base.resources.electronics = Math.max(0, Number(raw.resources.electronics) || 0);
        base.resources.circuits = Math.max(0, Number(raw.resources.circuits) || 0);
        base.resources.credits = Math.max(0, Number(raw.resources.credits) || 0);
        base.resources.trust = Math.max(0, Number(raw.resources.trust) || 0);
      }
      base.activeMoment = (raw.activeMoment && raw.activeMoment.id) ? { id: String(raw.activeMoment.id) } : null;
      base.momentTimer = raw.momentTimer != null ? clamp(Number(raw.momentTimer), 5, 120) : 85;
      base.lastMomentId = raw.lastMomentId || null;
      base.tutorialDone = raw.tutorialDone != null
        ? Boolean(raw.tutorialDone)
        : Boolean((raw.engLevel || 1) >= 2 || (raw.scrubbed || 0) >= 100);
      base.buildQueue = [];
      if (Array.isArray(raw.buildQueue)) {
        for (var bqi = 0; bqi < raw.buildQueue.length; bqi++) {
          var rq = raw.buildQueue[bqi];
          if (!rq || typeof rq !== 'object') continue;
          if (['unit', 'bay', 'shade_bay', 'lumen_tier', 'site_setup', 'coop_craft', 'bot_build', 'bot_module'].indexOf(rq.kind) < 0) continue;
          var remCnt = Math.max(1, Math.floor(Number(rq.remaining) || 1));
          var dur = Math.max(1, Number(rq.duration) || 8);
          var uCosts = Array.isArray(rq.unitCosts) ? rq.unitCosts.slice(0, remCnt).map(function (c) {
            return c && typeof c === 'object' ? Object.assign({}, c) : {};
          }) : [];
          var qEntry = {
            id: String(rq.id || ('bq_' + bqi)),
            kind: rq.kind,
            targetId: String(rq.targetId || ''),
            tier: rq.tier != null ? Math.floor(Number(rq.tier) || 0) : 0,
            label: String(rq.label || rq.targetId || 'Build'),
            remaining: remCnt,
            totalQty: Math.max(remCnt, Math.floor(Number(rq.totalQty) || remCnt)),
            elapsed: clamp(Number(rq.elapsed) || 0, 0, dur),
            duration: dur,
            unitCosts: uCosts
          };
          if (rq.kind === 'site_setup') {
            qEntry.landmarkId = String(rq.landmarkId || '');
            qEntry.stepId = String(rq.stepId || '');
            qEntry.icon = String(rq.icon || '🛠');
          } else if (rq.kind === 'coop_craft') {
            qEntry.projectId = String(rq.projectId || rq.targetId || '');
            qEntry.icon = String(rq.icon || '🤝');
          } else if (rq.kind === 'bot_module') {
            qEntry.botId = String(rq.botId || '');
            qEntry.slotId = String(rq.slotId || '');
            qEntry.nextTier = clamp(Math.floor(Number(rq.nextTier) || 2), 2, 3);
          }
          base.buildQueue.push(qEntry);
        }
      }
      base.autoProcessCrops = Boolean(raw.autoProcessCrops);
      base.autoWaterEnabled = raw.autoWaterEnabled != null ? Boolean(raw.autoWaterEnabled) : true;
      base.autoHarvestEnabled = raw.autoHarvestEnabled != null ? Boolean(raw.autoHarvestEnabled) : true;
      base.autoSortEnabled = raw.autoSortEnabled != null ? Boolean(raw.autoSortEnabled) : true;
      base.autoSortCooldown = 0;
      base.ecoMode = Boolean(raw.ecoMode);
      base.autoEcoNight = Boolean(raw.autoEcoNight);
      base.lowBattEco = Boolean(raw.lowBattEco);
      base.lowBattEcoMuted = Boolean(raw.lowBattEcoMuted);
      base.engLevel = Math.max(1, Math.floor(Number(raw.engLevel) || 1));
      base.engXp = Math.max(0, Number(raw.engXp) || 0);
      if (raw.coop && typeof raw.coop === 'object') {
        var rawPhase = raw.coop.phase === 'choosing' ? 'ready' : raw.coop.phase;
        var validPhase = ['idle', 'analyzing', 'ready', 'crafting'].indexOf(rawPhase) >= 0 ? rawPhase : 'idle';
        base.coop = {
          projectId: raw.coop.projectId || null,
          phase: validPhase,
          elapsed: Math.max(0, Number(raw.coop.elapsed) || 0),
          duration: Math.max(0, Number(raw.coop.duration) || 0),
          choiceIndex: raw.coop.choiceIndex != null ? Number(raw.coop.choiceIndex) : null,
          cooldown: Math.max(0, Number(raw.coop.cooldown) || 0)
        };
      }
      base.completedCoopIds = raw.completedCoopIds && typeof raw.completedCoopIds === 'object' ? Object.assign({}, raw.completedCoopIds) : {};
      base.printerUnlocked = Boolean(raw.printerUnlocked || base.completedCoopIds.refurb_3d_printer);
      base.printedCounts = raw.printedCounts && typeof raw.printedCounts === 'object' ? Object.assign({}, raw.printedCounts) : {};
      if (raw.activePrint && typeof raw.activePrint === 'object' && getPrinterDesignById(raw.activePrint.designId)) {
        base.activePrint = {
          designId: raw.activePrint.designId,
          elapsed: Math.max(0, Number(raw.activePrint.elapsed) || 0),
          duration: Math.max(1, Number(raw.activePrint.duration) || 45)
        };
      } else {
        base.activePrint = null;
      }
      var rawRList = Array.isArray(raw.activeResearchList)
        ? raw.activeResearchList
        : (raw.activeResearch && typeof raw.activeResearch === 'object' ? [raw.activeResearch] : []);
      base.activeResearchList = [];
      for (var arIdx = 0; arIdx < rawRList.length; arIdx++) {
        var rr = rawRList[arIdx];
        if (!rr || typeof rr !== 'object' || !rr.id || (rr.kind !== 'crop' && rr.kind !== 'upgrade')) continue;
        var rDone = rr.kind === 'crop'
          ? Boolean(base.unlockedCrops[rr.id])
          : Boolean(raw.upgrades && raw.upgrades[rr.id]);
        if (!rDone && !base.activeResearchList.some(function (x) { return x.kind === rr.kind && x.id === rr.id; })) {
          base.activeResearchList.push({
            kind: rr.kind,
            id: rr.id,
            elapsed: Math.max(0, Number(rr.elapsed) || 0),
            duration: Math.max(1, Number(rr.duration) || 60),
            paused: Boolean(rr.paused)
          });
        }
      }
      var validModels = ['vision', 'botany', 'grid'];
      base.miniModels = {
        vision: { lv: 0, xp: 0 },
        botany: { lv: 0, xp: 0 },
        grid: { lv: 0, xp: 0 }
      };
      if (raw.miniModels && typeof raw.miniModels === 'object') {
        for (var mmi = 0; mmi < validModels.length; mmi++) {
          var mid = validModels[mmi];
          var rm = raw.miniModels[mid];
          if (rm && typeof rm === 'object') {
            base.miniModels[mid] = {
              lv: clamp(Math.floor(Number(rm.lv) || 0), 0, 10),
              xp: Math.max(0, Number(rm.xp) || 0)
            };
          }
        }
      }
      if (raw.activeTraining && typeof raw.activeTraining === 'object' && validModels.indexOf(raw.activeTraining.modelId) >= 0) {
        var trDur = Math.max(1, Number(raw.activeTraining.duration) || 12);
        base.activeTraining = {
          modelId: raw.activeTraining.modelId,
          elapsed: clamp(Number(raw.activeTraining.elapsed) || 0, 0, trDur),
          duration: trDur
        };
      } else {
        base.activeTraining = null;
      }
      base.loadedModels = { vision: true, botany: true, grid: true };
      if (raw.loadedModels && typeof raw.loadedModels === 'object') {
        Object.keys(raw.loadedModels).forEach(function (k) {
          base.loadedModels[k] = Boolean(raw.loadedModels[k]);
        });
      }
      base.shippedSoftware = {};
      if (raw.shippedSoftware && typeof raw.shippedSoftware === 'object') {
        Object.keys(raw.shippedSoftware).forEach(function (sk) {
          if (Sunseed.getSoftwareSpec && Sunseed.getSoftwareSpec(sk) && raw.shippedSoftware[sk]) {
            base.shippedSoftware[sk] = {
              cleanCommit: Boolean(raw.shippedSoftware[sk].cleanCommit),
              choiceIndex: Number(raw.shippedSoftware[sk].choiceIndex) || 0
            };
          }
        });
      }
      if (raw.activeCoding && typeof raw.activeCoding === 'object' && Sunseed.getSoftwareSpec && Sunseed.getSoftwareSpec(raw.activeCoding.specId) && !base.shippedSoftware[raw.activeCoding.specId]) {
        var cPhase = ['coding', 'review', 'patching'].indexOf(raw.activeCoding.phase) >= 0 ? raw.activeCoding.phase : 'coding';
        var cDur = Math.max(1, Number(raw.activeCoding.duration) || 35);
        base.activeCoding = {
          specId: raw.activeCoding.specId,
          phase: cPhase,
          elapsed: clamp(Number(raw.activeCoding.elapsed) || 0, 0, cDur),
          duration: cDur,
          sharpDebug: Boolean(raw.activeCoding.sharpDebug),
          choiceIndex: raw.activeCoding.choiceIndex != null ? Number(raw.activeCoding.choiceIndex) : null,
          patchNote: raw.activeCoding.patchNote ? String(raw.activeCoding.patchNote) : ''
        };
      } else {
        base.activeCoding = null;
      }
      if (raw.codesign && typeof raw.codesign === 'object') {
        var csPhase = ['idle', 'simulating', 'review'].indexOf(raw.codesign.phase) >= 0 ? raw.codesign.phase : 'idle';
        var csDur = Math.max(0, Number(raw.codesign.duration) || 0);
        base.codesign = {
          phase: csPhase,
          sprintId: raw.codesign.sprintId || null,
          elapsed: Math.max(0, Math.min(csDur || 14, Number(raw.codesign.elapsed) || 0)),
          duration: csDur,
          isRetune: Boolean(raw.codesign.isRetune)
        };
        if (base.codesign.phase !== 'idle' && !getCodesignSprintById(base.codesign.sprintId)) {
          base.codesign.phase = 'idle';
          base.codesign.sprintId = null;
          base.codesign.isRetune = false;
        }
      }
      base.solvedTunings = {};
      if (raw.solvedTunings && typeof raw.solvedTunings === 'object') {
        var rawStKeys = Object.keys(raw.solvedTunings);
        for (var sti = 0; sti < rawStKeys.length; sti++) {
          var stk = rawStKeys[sti];
          var defT = getCodesignSprintById(stk);
          var rsv = raw.solvedTunings[stk];
          if (defT && rsv && typeof rsv === 'object') {
            var sharp = Boolean(rsv.sharpEye);
            base.solvedTunings[stk] = {
              sharpEye: sharp,
              boostKind: defT.boostKind,
              pct: sharp ? 0.08 : 0.05,
              title: defT.title
            };
          }
        }
      }
      if (raw.coopBuffs && typeof raw.coopBuffs === 'object') {
        base.coopBuffs = {
          solarMult: Math.max(1, Number(raw.coopBuffs.solarMult) || 1),
          bioMult: Math.max(1, Number(raw.coopBuffs.bioMult) || 1),
          trustMult: Math.max(1, Number(raw.coopBuffs.trustMult) || 1),
          scrubMult: Math.max(1, Number(raw.coopBuffs.scrubMult) || 1),
          powerUseMult: clamp(Number(raw.coopBuffs.powerUseMult) || 1, 0.4, 1),
          planterYieldMult: Math.max(1, Number(raw.coopBuffs.planterYieldMult) || 1),
          salvageMult: Math.max(1, Number(raw.coopBuffs.salvageMult) || 1)
        };
      }
      base.lumenBattery = raw.lumenBattery != null ? clamp(Number(raw.lumenBattery), 0, 100) : 100;
      base.lumenNapping = Boolean(raw.lumenNapping);
      // Migrate older v1-v3 saves smoothly
      if (raw.version && raw.version < 4) {
        if (base.resources.solar < 12 && base.scrubbed === 0) base.resources.solar = 12;
        if (base.resources.parts < 6 && base.scrubbed === 0) base.resources.parts = 6;
        base.scanIndex = Math.min(base.scanIndex, getFindingsList(base).length);
      }
      base.scannedLandmarks = raw.scannedLandmarks && typeof raw.scannedLandmarks === 'object' ? Object.assign({}, raw.scannedLandmarks) : {};
      base.restoredLandmarks = raw.restoredLandmarks && typeof raw.restoredLandmarks === 'object' ? Object.assign({}, raw.restoredLandmarks) : {};
      base.installedSiteSteps = raw.installedSiteSteps && typeof raw.installedSiteSteps === 'object' ? Object.assign({}, raw.installedSiteSteps) : {};
      base.activeSiteInstall = null;
      if (raw.activeSiteInstall && typeof raw.activeSiteInstall === 'object' && raw.activeSiteInstall.landmarkId && raw.activeSiteInstall.stepId && !base.installedSiteSteps[raw.activeSiteInstall.landmarkId + ':' + raw.activeSiteInstall.stepId]) {
        var alreadyInBq = base.buildQueue.some(function (j) {
          return j && j.kind === 'site_setup' && j.landmarkId === raw.activeSiteInstall.landmarkId && j.stepId === raw.activeSiteInstall.stepId;
        });
        if (!alreadyInBq) {
          var siDur = Math.max(1, Number(raw.activeSiteInstall.duration) || 10);
          base.buildQueue.unshift({
            id: 'bq_mig_site_' + raw.activeSiteInstall.stepId,
            kind: 'site_setup',
            targetId: String(raw.activeSiteInstall.landmarkId) + ':' + String(raw.activeSiteInstall.stepId),
            landmarkId: String(raw.activeSiteInstall.landmarkId),
            stepId: String(raw.activeSiteInstall.stepId),
            tier: 0,
            icon: String(raw.activeSiteInstall.icon || '🛠'),
            label: String(raw.activeSiteInstall.label || 'Site Setup'),
            remaining: 1,
            totalQty: 1,
            elapsed: clamp(Number(raw.activeSiteInstall.elapsed) || 0, 0, siDur),
            duration: siDur,
            unitCosts: [raw.activeSiteInstall.cost && typeof raw.activeSiteInstall.cost === 'object' ? Object.assign({}, raw.activeSiteInstall.cost) : {}]
          });
        }
      }
      if (base.coop && base.coop.phase === 'crafting' && base.coop.projectId) {
        var hasCoopJob = base.buildQueue.some(function (j) { return j && j.kind === 'coop_craft'; });
        if (!hasCoopJob) {
          var cProjMig = (Sunseed.COOP_PROJECTS || []).find(function (p) { return p.id === base.coop.projectId; });
          var cDurMig = Math.max(1, Number(base.coop.duration) || (cProjMig && cProjMig.craftSec) || 12);
          base.buildQueue.push({
            id: 'bq_mig_coop_' + base.coop.projectId,
            kind: 'coop_craft',
            targetId: base.coop.projectId,
            projectId: base.coop.projectId,
            tier: 0,
            icon: '🤝',
            label: cProjMig ? (cProjMig.assembleLabel || cProjMig.title) : 'Team Craft',
            remaining: 1,
            totalQty: 1,
            elapsed: clamp(Number(base.coop.elapsed) || 0, 0, cDurMig),
            duration: cDurMig,
            unitCosts: []
          });
        }
      }
      base.claimedChapters = raw.claimedChapters && typeof raw.claimedChapters === 'object' ? Object.assign({}, raw.claimedChapters) : {};
      if (raw.activeHotspotScan && typeof raw.activeHotspotScan === 'object' && raw.activeHotspotScan.landmarkId && !base.scannedLandmarks[raw.activeHotspotScan.landmarkId]) {
        var hsDur = Math.max(1, Number(raw.activeHotspotScan.duration) || 12);
        base.activeHotspotScan = {
          landmarkId: String(raw.activeHotspotScan.landmarkId),
          elapsed: clamp(Number(raw.activeHotspotScan.elapsed) || 0, 0, hsDur),
          duration: hsDur
        };
      } else {
        base.activeHotspotScan = null;
      }
      var maxGoalForSave = Sunseed.getBiomeGoal(base.biomeIndex, base.season);
      base.scrubbed = clamp(Number(raw.scrubbed) || 0, 0, maxGoalForSave);
      base.totalScrubbed = Math.max(0, Number(raw.totalScrubbed) || 0);
      base.harmonySeeds = Math.max(0, Math.floor(Number(raw.harmonySeeds) || 0));
      base.totalHarmonyEarned = Math.max(0, Math.floor(Number(raw.totalHarmonyEarned) || 0));
      base.pendingBonusSeeds = Math.max(0, Math.floor(Number(raw.pendingBonusSeeds) || 0));
      if (raw.units && typeof raw.units === 'object') {
        for (var i = 0; i < Sunseed.UNITS.length; i++) {
          var uid = Sunseed.UNITS[i].id;
          base.units[uid] = Math.max(0, Math.floor(Number(raw.units[uid]) || 0));
          if (base.units[uid] > 0 && Sunseed.UNITS[i].trustGate) base.welcomedUnits[uid] = true;
        }
        // Migrate legacy stackable unit bots to curated modular roster
        if ((Number(raw.units.lumen_sensor) || 0) >= 1 && !base.bots.soil_scout) {
          base.bots.soil_scout = { built: true, active: true, welcomed: true, modules: defaultBotModules() };
        }
        if ((Number(raw.units.canopy_spire) || 0) >= 1 && !base.bots.canopy_glider) {
          base.bots.canopy_glider = { built: true, active: true, welcomed: true, modules: defaultBotModules() };
        }
      }
      // Migrate legacy printed bots to curated modular roster
      if (base.printedCounts && (base.printedCounts.magnetic_sorter || 0) >= 1 && !base.bots.scrap_sorter) {
        base.bots.scrap_sorter = { built: true, active: base.autoSortEnabled !== false, welcomed: true, modules: defaultBotModules() };
      }
      if (base.printedCounts && (base.printedCounts.field_builder_bot || 0) >= 1 && !base.bots.field_builder) {
        base.bots.field_builder = { built: true, active: true, welcomed: true, modules: defaultBotModules() };
      }
      base.upgrades = raw.upgrades && typeof raw.upgrades === 'object' ? Object.assign({}, raw.upgrades) : {};
      base.perks = raw.perks && typeof raw.perks === 'object' ? Object.assign({}, raw.perks) : {};
      if (raw.storyBuffs && typeof raw.storyBuffs === 'object') {
        base.storyBuffs.solarMult = Math.max(1, Number(raw.storyBuffs.solarMult) || 1);
        base.storyBuffs.bioMult = Math.max(1, Number(raw.storyBuffs.bioMult) || 1);
        base.storyBuffs.trustMult = Math.max(1, Number(raw.storyBuffs.trustMult) || 1);
        base.storyBuffs.scrubMult = Math.max(1, Number(raw.storyBuffs.scrubMult) || 1);
      }
      base.seenMilestones = raw.seenMilestones && typeof raw.seenMilestones === 'object' ? Object.assign({}, raw.seenMilestones) : {};
      base.activeMilestoneId = raw.activeMilestoneId || null;
      base.seenAmbient = raw.seenAmbient && typeof raw.seenAmbient === 'object' ? Object.assign({}, raw.seenAmbient) : {};
      base.completedBiomes = raw.completedBiomes && typeof raw.completedBiomes === 'object' ? Object.assign({}, raw.completedBiomes) : {};
      base.biomeAnnouncedComplete = Boolean(raw.biomeAnnouncedComplete);
      base.journal = Array.isArray(raw.journal) ? raw.journal.slice(0, MAX_JOURNAL) : [];
      if (base.journal.length === 0) seedIntroJournal(base);
      if (raw.stats && typeof raw.stats === 'object') {
        base.stats = Object.assign(base.stats, raw.stats);
      }
      if (raw.settings && typeof raw.settings === 'object') {
        base.settings = Object.assign(base.settings, raw.settings);
      }
      base.lastSavedAt = Number(raw.lastSavedAt) || Date.now();
      base.unlockStageNotified = Math.max(Number(raw.unlockStageNotified) || 0, getUnlockStage(base));
      base.resources.solar = clamp(base.resources.solar, 0, getMaxBattery(base));
      base.resources.water = clamp(base.resources.water, 0, getMaxWater(base));
      trimLoadedModelsToCapacity(base);
      return base;
    }

    function applyOfflineProgress(elapsedSec) {
      var clamped = Math.max(0, Math.min(MAX_OFFLINE_SEC, elapsedSec));
      if (clamped < 30) return null;
      var rates = computeRates(state);
      var eff = rates.mods.offlineEfficiency;
      var dSolar = rates.solar * clamped * eff;
      var dBio = rates.bio * clamped * eff;
      var dSprouts = (rates.sprouts || 0) * clamped * eff;
      var dAlgae = (rates.algae || 0) * clamped * eff;
      var dBiochar = (rates.biochar || 0) * clamped * eff;
      var dTimber = (rates.timber || 0) * clamped * eff;
      var dGlass = (rates.glass || 0) * clamped * eff;
      var dParts = rates.parts * clamped * eff;
      var dSolarCells = (rates.solarCells || 0) * clamped * eff;
      var dCells = (rates.cells || 0) * clamped * eff;
      var dElec = (rates.electronics || 0) * clamped * eff;
      var dCirc = (rates.circuits || 0) * clamped * eff;
      var dCredits = (rates.credits || 0) * clamped * eff;
      var dTrust = rates.trust * clamped * eff;
      var dScrub = rates.scrub * clamped * eff;

      // Natural offline scrap accumulation (100% rate) + deterministic Magnetic Scrap Sorter catch-up
      var prevScrap = state.scrapPool != null ? state.scrapPool : MAX_SCRAP_POOL;
      var rawScrapAdded = getScrapRefillPerSec(state) * clamped;
      var usedByAuto = 0;
      if (hasMagneticSorter(state) && state.autoSortEnabled !== false) {
        var offSorterSt = getBotStats(state, 'scrap_sorter');
        if (offSorterSt && !offSorterSt.pausedByEco) {
          var availForAuto = Math.max(0, (prevScrap + rawScrapAdded) - 45);
          var autoHaulOff = getScrapHaulInfo(Object.assign({}, state, { scrapPool: Math.min(MAX_SCRAP_POOL, prevScrap + rawScrapAdded) }), true);
          var unitCostOff = Math.max(6, autoHaulOff.poolCost || 8);
          var maxSortsByScrap = Math.floor(availForAuto / unitCostOff);
          var cooldownOff = Math.max(2, 4.5 / (offSorterSt.speedMult || 1));
          var maxSortsByTime = Math.floor((clamped * eff) / cooldownOff);
          var sorts = Math.min(maxSortsByScrap, maxSortsByTime);
          if (sorts > 0 && autoHaulOff.canSort) {
            var bQtyOff = autoHaulOff.bonusQty || 1;
            dTimber += ((autoHaulOff.timberGain || 0) + 0.45) * sorts;
            dParts += (autoHaulOff.partsGain || 0) * sorts;
            dGlass += (autoHaulOff.glassChance || 0) * bQtyOff * sorts;
            dSolarCells += (autoHaulOff.solarCellChance || 0) * bQtyOff * sorts;
            dCells += (autoHaulOff.cellChance || 0) * bQtyOff * sorts;
            dElec += (autoHaulOff.electronicsChance || 0) * bQtyOff * sorts;
            dCirc += (autoHaulOff.circuitChance || 0) * bQtyOff * sorts;
            usedByAuto = sorts * unitCostOff;
          }
        }
      }
      var nextScrap = clamp(prevScrap + rawScrapAdded - usedByAuto, 0, MAX_SCRAP_POOL);
      var scrapPoolAdded = Math.max(0, nextScrap - prevScrap);

      // If Lumen has the Articulated Brass Tending Arm (Stage 3+), planters auto-harvest while away!
      if ((state.lumenTier || 0) >= 3) {
        for (var i = 0; i < MAX_PLANTERS; i++) {
          if (!isBayUnlocked(state, i)) continue;
          var p = state.planters[i];
          if (!p.cropId) continue;
          var crop = Sunseed.getCrop(p.cropId);
          var cycles = (clamped * eff * rates.mods.planterSpeedMult) / crop.growSec;
          var ck = crop.cropKey || 'sprouts';
          var cyAmt = cycles * ((crop.yield && crop.yield[ck]) || 0) * rates.mods.planterYieldMult;
          if (ck === 'sprouts') dSprouts += cyAmt;
          else if (ck === 'algae') dAlgae += cyAmt;
          else if (ck === 'biochar') dBiochar += cyAmt;
          dTrust += cycles * (crop.yield.trust || 0) * rates.mods.trustMult;
        }
      }

      if (Math.abs(dSolar) + dBio + dSprouts + dAlgae + dBiochar + dTimber + dParts + dElec + dCirc + dCredits + dTrust + dScrub + scrapPoolAdded <= 0.5 && !(state.buildQueue && state.buildQueue.length > 0)) return null;

      var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);
      var totalDayT = (state.weatherTime || 0) + clamped;
      state.dayNumber = Math.max(1, (state.dayNumber || 1) + Math.floor(totalDayT / DAY_LENGTH_SEC));
      state.weatherTime = totalDayT % DAY_LENGTH_SEC;
      var prevSolar = state.resources.solar || 0;
      state.resources.solar = clamp(prevSolar + dSolar, 0, getMaxBattery(state));
      var appliedSolar = state.resources.solar - prevSolar;
      state.resources.bio += dBio;
      state.resources.sprouts = (state.resources.sprouts || 0) + dSprouts;
      state.resources.algae = (state.resources.algae || 0) + dAlgae;
      state.resources.biochar = (state.resources.biochar || 0) + dBiochar;
      state.resources.timber = (state.resources.timber || 0) + dTimber;
      state.resources.glass = (state.resources.glass || 0) + dGlass;
      state.resources.parts += dParts;
      state.resources.solarCells = (state.resources.solarCells || 0) + dSolarCells;
      state.resources.cells = (state.resources.cells || 0) + dCells;
      state.resources.electronics = (state.resources.electronics || 0) + dElec;
      state.resources.circuits = (state.resources.circuits || 0) + dCirc;
      state.resources.credits = (state.resources.credits || 0) + dCredits;
      state.resources.water = clamp((state.resources.water || 0) + getWaterRefillPerSec(state) * clamped * eff, 0, getMaxWater(state));
      state.resources.trust += dTrust;
      state.scrubbed = Math.min(goal, state.scrubbed + dScrub);
      state.totalScrubbed += dScrub;
      state.lumenBattery = Math.min(100, (state.lumenBattery != null ? state.lumenBattery : 100) + 15);
      if (state.lumenBattery >= 45) state.lumenNapping = false;
      if ((state.lumenTier || 0) < 4) {
        var sootFloor = Math.min(state.panelClarity, 25);
        state.panelClarity = Math.max(sootFloor, state.panelClarity - getSootRatePerSec(state) * clamped * 0.25);
      }
      state.scrapPool = nextScrap;
      var researchCompleted = [];
      var rListOff = getActiveResearchList(state);
      var rSpdOff = getLumenResearchSpeedMult(state);
      for (var ro = rListOff.length - 1; ro >= 0; ro--) {
        if (rListOff[ro] && !rListOff[ro].paused) {
          rListOff[ro].elapsed += clamped * eff * rSpdOff;
          if (rListOff[ro].elapsed >= rListOff[ro].duration) {
            var doneR = completeResearchAt(ro, true);
            if (doneR) researchCompleted.push(doneR);
          }
        }
      }
      var buildsCompleted = advanceBuildQueue(clamped * eff * getBuildSpeedMult(state), false, !isEcoModeActive(state), true);
      checkStoryTriggers(state, callbacks);

      return {
        seconds: clamped,
        efficiency: eff,
        solar: appliedSolar,
        bio: dBio,
        sprouts: dSprouts,
        algae: dAlgae,
        biochar: dBiochar,
        timber: dTimber,
        glass: dGlass,
        parts: dParts,
        solarCells: dSolarCells,
        cells: dCells,
        electronics: dElec,
        circuits: dCirc,
        credits: dCredits,
        scrapPoolAdded: scrapPoolAdded,
        trust: dTrust,
        scrub: dScrub,
        researchCompleted: researchCompleted,
        buildsCompleted: buildsCompleted
      };
    }

    function save(nowTs) {
      state.lastSavedAt = nowTs || Date.now();
      if (!storage) return false;
      try {
        storage.setItem(SAVE_KEY, JSON.stringify(state));
        if (callbacks.onSave) callbacks.onSave(state.lastSavedAt);
        return true;
      } catch (e) {
        return false;
      }
    }

    function load(nowTs) {
      if (!storage) return { loaded: false, offline: null };
      try {
        var rawStr = storage.getItem(SAVE_KEY);
        if (!rawStr) return { loaded: false, offline: null };
        var parsed = JSON.parse(rawStr);
        state = sanitizeState(parsed);
        var now = nowTs || Date.now();
        var elapsedSec = (now - state.lastSavedAt) / 1000;
        var offline = applyOfflineProgress(elapsedSec);
        state.lastSavedAt = now;
        return { loaded: true, offline: offline };
      } catch (e) {
        return { loaded: false, offline: null };
      }
    }

    function exportSave() {
      var json = JSON.stringify(state);
      try {
        if (typeof btoa === 'function') return btoa(unescape(encodeURIComponent(json)));
      } catch (e) {}
      if (typeof Buffer !== 'undefined') return Buffer.from(json, 'utf8').toString('base64');
      return json;
    }

    function importSave(encoded) {
      var str = String(encoded || '').trim();
      if (!str) return { ok: false, error: 'Please paste a save code first.' };
      var json = str;
      try {
        if (str.charAt(0) !== '{') {
          if (typeof atob === 'function') json = decodeURIComponent(escape(atob(str)));
          else if (typeof Buffer !== 'undefined') json = Buffer.from(str, 'base64').toString('utf8');
        }
        var parsed = JSON.parse(json);
        if (!parsed || typeof parsed !== 'object' || !parsed.resources) {
          return { ok: false, error: 'That does not look like a valid Sunseed save.' };
        }
        state = sanitizeState(parsed);
        save();
        if (callbacks.onChange) callbacks.onChange('import');
        return { ok: true };
      } catch (e) {
        return { ok: false, error: 'Could not read that save code. Check that nothing was cut off.' };
      }
    }

    function hardReset() {
      state = createDefaultState();
      seedIntroJournal(state);
      if (storage) {
        try { storage.removeItem(SAVE_KEY); } catch (e) {}
      }
      save();
      if (callbacks.onChange) callbacks.onChange('reset');
    }

    function completeResearchAt(index, silent) {
      var list = getActiveResearchList(state);
      if (index < 0 || index >= list.length) return null;
      var res = list.splice(index, 1)[0];
      if (!res) return null;
      var item = null;
      if (res.kind === 'crop') {
        item = Sunseed.CROPS.find(function (c) { return c.id === res.id; }) || null;
        if (item) {
          if (!state.unlockedCrops) state.unlockedCrops = { clover: true, algae: false, mycelium: false };
          state.unlockedCrops[item.id] = true;
          if (item.id === 'mycelium') {
            if ((state.shadeBayCount || 0) < 2) state.shadeBayCount = 2;
            for (var ms = MAX_SUN_BAYS; ms < MAX_SUN_BAYS + 2; ms++) {
              if (!state.planters[ms] || !state.planters[ms].cropId) {
                state.planters[ms] = { cropId: 'mycelium', growth: 0, moisture: 100 };
              }
            }
          }
          addEngXp(state, 20, callbacks);
          addJournal(state, 'Greenhouse Blueprint', 'you', 'Lumen finished researching ' + item.name + ' for your greenhouse bays.');
        }
      } else if (res.kind === 'upgrade') {
        item = Sunseed.UPGRADES.find(function (u) { return u.id === res.id; }) || null;
        if (item) {
          state.upgrades[item.id] = true;
          addEngXp(state, 15, callbacks);
          addJournal(state, 'Research Complete', 'lumen', 'Finished researching: ' + item.name + ' (' + item.effectLabel + ').');
        }
      }
      if (!state.tutorialDone && state.introComplete && !getTutorialStep(state)) {
        state.tutorialDone = true;
        if (callbacks && callbacks.onTutorialComplete) callbacks.onTutorialComplete();
      }

      notifyUnlockStage();
      checkStoryTriggers(state, callbacks);
      if (!silent) {
        save();
        if (item && callbacks.onResearchComplete) callbacks.onResearchComplete({ kind: res.kind, item: item });
      }
      return item ? { kind: res.kind, item: item } : null;
    }

    function completeCoopCraftJob(projectId, silent) {
      var proj = getCoopProjectById(projectId);
      var isFavor = Boolean(proj && proj.id === 'daily_favor');
      state.coop = { projectId: null, phase: 'idle', elapsed: 0, duration: 0, choiceIndex: null, cooldown: isFavor ? 60 : 0 };
      if (!proj) return null;
      var cb = silent ? null : callbacks;
      var isFirst = !isFavor && !state.completedCoopIds[proj.id];
      if (!isFavor) state.completedCoopIds[proj.id] = true;
      if (isFirst && proj.unlocksUnit && proj.grantsUnit) {
        state.units[proj.unlocksUnit] = (state.units[proj.unlocksUnit] || 0) + 1;
      }
      var rw = proj.rewards || {};
      if (rw.solar) state.resources.solar = clamp((state.resources.solar || 0) + rw.solar, 0, getMaxBattery(state));
      if (rw.water) state.resources.water = clamp((state.resources.water || 0) + rw.water, 0, getMaxWater(state));
      if (rw.bio) state.resources.bio += rw.bio;
      if (rw.timber) state.resources.timber = (state.resources.timber || 0) + rw.timber;
      if (rw.parts) state.resources.parts += rw.parts;
      if (rw.credits) state.resources.credits = (state.resources.credits || 0) + rw.credits;
      if (rw.trust) state.resources.trust += rw.trust;
      if (isFirst && proj.permBuff) {
        var pb = proj.permBuff;
        if (!state.coopBuffs) state.coopBuffs = { solarMult: 1, bioMult: 1, trustMult: 1, scrubMult: 1, powerUseMult: 1, planterYieldMult: 1, salvageMult: 1 };
        if (pb.solarMult) state.coopBuffs.solarMult *= pb.solarMult;
        if (pb.bioMult) state.coopBuffs.bioMult *= pb.bioMult;
        if (pb.trustMult) state.coopBuffs.trustMult *= pb.trustMult;
        if (pb.scrubMult) state.coopBuffs.scrubMult *= pb.scrubMult;
        if (pb.planterYieldMult) state.coopBuffs.planterYieldMult *= pb.planterYieldMult;
        if (pb.salvageMult) state.coopBuffs.salvageMult *= pb.salvageMult;
        if (pb.powerUseMult) state.coopBuffs.powerUseMult = Math.max(0.4, state.coopBuffs.powerUseMult * pb.powerUseMult);
      }
      if (proj.unlocksPrinter) state.printerUnlocked = true;
      state.stats.coopCompleted = (state.stats.coopCompleted || 0) + 1;
      addEngXp(state, proj.engXp || 25, cb);
      addJournal(state, proj.title, 'neighbor', proj.journal);
      if (!silent && callbacks.onCoopComplete) {
        callbacks.onCoopComplete({ project: proj, isFavor: isFavor, isFirst: isFirst });
      }
      return proj;
    }

    function completeSiteSetupJob(job, silent) {
      if (!job || !job.landmarkId || !job.stepId) return null;
      var cb = silent ? null : callbacks;
      if (!state.installedSiteSteps) state.installedSiteSteps = {};
      state.installedSiteSteps[job.landmarkId + ':' + job.stepId] = true;
      addEngXp(state, 8, cb);
      var instStatus = getValleyLandmarksStatus(state);
      var instItem = instStatus.items.find(function (it) { return it.landmark.id === job.landmarkId; });
      var instLm = instItem ? instItem.landmark : ((Sunseed.VALLEY_LANDMARKS || []).find(function (l) { return l.id === job.landmarkId; }) || null);
      var instStep = instLm && (instLm.setupSteps || []).find(function (s) { return s.id === job.stepId; });
      var nowComplete = Boolean(instItem && instItem.setupComplete);
      if (instLm) {
        addJournal(
          state,
          instLm.name,
          'you',
          'Installed ' + (instStep ? instStep.label : job.label) + ' at ' + instLm.name + (nowComplete ? ' — ecological cleanup is now underway!' : '.')
        );
      }
      if (!silent && callbacks && callbacks.onSiteStepComplete) {
        callbacks.onSiteStepComplete({ landmark: instLm, step: instStep || job, setupComplete: nowComplete });
      }
      return { landmark: instLm, step: instStep || job, setupComplete: nowComplete };
    }

    function advanceSingleBuildSlot(slotIdx, dtScaled, cb, silent, completed) {
      var q = state.buildQueue;
      if (!Array.isArray(q) || slotIdx < 0 || slotIdx >= q.length || dtScaled <= 0) return false;
      var job = q[slotIdx];
      if (!job) return false;
      var dur = Math.max(1, Number(job.duration) || 8);
      var need = Math.max(0, dur - (job.elapsed || 0));
      if (dtScaled + 1e-9 >= need) {
        job.elapsed = 0;
        if (job.kind === 'unit') {
          var u = Sunseed.UNITS.find(function (x) { return x.id === job.targetId; });
          state.units[job.targetId] = (state.units[job.targetId] || 0) + 1;
          if (u && u.trustGate) state.welcomedUnits[job.targetId] = true;
          addEngXp(state, 10, cb);
          job.remaining = Math.max(0, (job.remaining || 1) - 1);
          if (Array.isArray(job.unitCosts) && job.unitCosts.length > 0) job.unitCosts.shift();
          var doneJob = job.remaining <= 0;
          completed.push({ kind: 'unit', targetId: job.targetId, label: job.label, finishedJob: doneJob });
          if (doneJob) q.splice(slotIdx, 1);
        } else if (job.kind === 'bay') {
          if ((state.planterCount || 2) < MAX_SUN_BAYS) {
            state.planterCount = (state.planterCount || 2) + 1;
            state.planters[state.planterCount - 1] = { cropId: 'clover', growth: 0, moisture: 100 };
            addEngXp(state, 15, cb);
            addJournal(state, 'Workbench', 'you', 'Built Sunlit Bay #' + state.planterCount + ' out of spare cedar & glass.');
          }
          completed.push({ kind: 'bay', targetId: job.targetId, label: job.label, finishedJob: true });
          q.splice(slotIdx, 1);
        } else if (job.kind === 'shade_bay') {
          if ((state.shadeBayCount || 0) < MAX_SHADE_BAYS) {
            state.shadeBayCount = (state.shadeBayCount || 0) + 1;
            var slotIdxBay = MAX_SUN_BAYS + state.shadeBayCount - 1;
            state.planters[slotIdxBay] = { cropId: 'mycelium', growth: 0, moisture: 100 };
            addEngXp(state, 15, cb);
            addJournal(state, 'Workbench', 'you', 'Added Shaded Mushroom Rack #' + state.shadeBayCount + ' below the bench for cool oyster-mushroom trays.');
          }
          completed.push({ kind: 'shade_bay', targetId: job.targetId, label: job.label, finishedJob: true });
          q.splice(slotIdx, 1);
        } else if (job.kind === 'lumen_tier') {
          var tDef = Sunseed.LUMEN_TIERS.find(function (t) { return t.tier === job.tier; });
          if ((state.lumenTier || 0) < job.tier) {
            state.lumenTier = job.tier;
            if (job.tier >= 4) state.panelClarity = 100;
            addEngXp(state, 25, cb);
            addJournal(state, 'Lumen Care', 'lumen', 'Completed Stage ' + job.tier + ': ' + (tDef ? tDef.name + ' (' + tDef.effectLabel + ')' : job.label) + '.');
          }
          completed.push({ kind: 'lumen_tier', targetId: job.targetId, tier: job.tier, label: tDef ? tDef.name : job.label, finishedJob: true });
          q.splice(slotIdx, 1);
        } else if (job.kind === 'bot_build') {
          var bDef = Sunseed.getBotById ? Sunseed.getBotById(job.targetId) : null;
          if (bDef) {
            if (!state.bots) state.bots = {};
            var startActive = bDef.scope === 'workshop';
            var startWelcomed = bDef.scope !== 'community' || (state.resources.trust || 0) >= (bDef.trustGate || 0);
            state.bots[bDef.id] = {
              built: true,
              active: startActive,
              welcomed: startWelcomed,
              modules: defaultBotModules()
            };
            if (bDef.id === 'scrap_sorter') state.autoSortEnabled = true;
            addEngXp(state, 30, cb);
            addJournal(
              state,
              'Bot Workshop',
              'you',
              'Assembled ' + bDef.icon + ' ' + bDef.name + (bDef.scope === 'community' ? ' (docked on the porch — ready whenever you choose to deploy).' : ' (online inside the workshop).')
            );
            if (!silent) checkStoryTriggers(state, cb);
          }
          completed.push({ kind: 'bot_build', targetId: job.targetId, label: bDef ? bDef.name : job.label, scope: bDef ? bDef.scope : 'workshop', finishedJob: true });
          q.splice(slotIdx, 1);
        } else if (job.kind === 'bot_module') {
          var mBot = Sunseed.getBotById ? Sunseed.getBotById(job.botId) : null;
          var mSlot = Sunseed.getBotModuleSlot ? Sunseed.getBotModuleSlot(job.slotId) : null;
          var mTier = Sunseed.getBotModuleTier ? Sunseed.getBotModuleTier(job.slotId, job.nextTier) : null;
          if (mBot && state.bots && state.bots[mBot.id]) {
            if (!state.bots[mBot.id].modules) state.bots[mBot.id].modules = defaultBotModules();
            state.bots[mBot.id].modules[job.slotId] = Math.max(state.bots[mBot.id].modules[job.slotId] || 1, job.nextTier || 2);
            trimLoadedModelsToCapacity(state);
            addEngXp(state, 15, cb);
            addJournal(state, 'Bot Workshop', 'you', 'Upgraded ' + mBot.name + ' ' + (mSlot ? mSlot.name : job.slotId) + ' → T' + job.nextTier + ' (' + (mTier ? mTier.name : '') + ').');
          }
          completed.push({ kind: 'bot_module', targetId: job.targetId, botId: job.botId, slotId: job.slotId, nextTier: job.nextTier, label: mBot && mTier ? (mBot.name + ' · ' + mTier.short) : job.label, finishedJob: true });
          q.splice(slotIdx, 1);
        } else if (job.kind === 'site_setup') {
          q.splice(slotIdx, 1);
          completeSiteSetupJob(job, silent);
          completed.push({ kind: 'site_setup', targetId: job.targetId, landmarkId: job.landmarkId, stepId: job.stepId, label: job.label, finishedJob: true });
        } else if (job.kind === 'coop_craft') {
          q.splice(slotIdx, 1);
          completeCoopCraftJob(job.projectId || job.targetId, silent);
          completed.push({ kind: 'coop_craft', targetId: job.targetId, label: job.label, finishedJob: true });
        } else {
          q.splice(slotIdx, 1);
        }
        return true;
      } else {
        job.elapsed = (job.elapsed || 0) + dtScaled;
        if (job.kind === 'coop_craft' && state.coop && state.coop.phase === 'crafting') {
          state.coop.elapsed = job.elapsed;
          state.coop.duration = dur;
        }
        return false;
      }
    }

    function advanceBuildQueue(dtScaled, handsPaused, botsCanRun, silent) {
      var q = state.buildQueue;
      if (!Array.isArray(q) || q.length === 0 || dtScaled <= 0) return [];
      var completed = [];
      var cb = silent ? null : callbacks;
      var botSlots = getBuilderBotCount(state);

      if (silent) {
        // Offline catch-up: process sequentially with effective slot multiplier
        var slotsEff = 1 + (botsCanRun ? botSlots : 0);
        var remTime = dtScaled * slotsEff;
        var guard = 0;
        while (q.length > 0 && remTime > 0 && guard < 100) {
          guard += 1;
          var head = q[0];
          var hDur = Math.max(1, Number(head.duration) || 8);
          var hNeed = Math.max(0, hDur - (head.elapsed || 0));
          var step = Math.min(remTime, hNeed);
          remTime -= step;
          advanceSingleBuildSlot(0, step, cb, true, completed);
        }
      } else {
        // Live tick: advance Field Assembly Bots (indices botSlots..1 backwards) first so splices never shift lower indices,
        // then advance Your Hands (index 0) unless diverted to an active hands-on chore!
        if (botsCanRun && botSlots > 0) {
          var maxBotIdx = Math.min(botSlots, q.length - 1);
          for (var bi = maxBotIdx; bi >= 1; bi--) {
            advanceSingleBuildSlot(bi, dtScaled, cb, false, completed);
          }
        }
        if (!handsPaused && q.length > 0) {
          advanceSingleBuildSlot(0, dtScaled, cb, false, completed);
        }
      }

      if (completed.length > 0) {
        notifyUnlockStage();
        checkStoryTriggers(state, cb);
        if (!silent) {
          save();
          if (callbacks.onBuildComplete) callbacks.onBuildComplete(completed);
        }
      }
      return completed;
    }

    function performScrapSort(isAuto) {
      var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);
      var haul = getScrapHaulInfo(state, Boolean(isAuto));
      if (!haul.canSort) return null;
      state.scrapPool = clamp((state.scrapPool != null ? state.scrapPool : MAX_SCRAP_POOL) - haul.poolCost, 0, MAX_SCRAP_POOL);
      var timberGain = haul.timberGain || (Math.random() < 0.45 ? 1 : 0);
      var partsGain = haul.partsGain;
      var bQty = haul.bonusQty || 1;
      var glassGain = (haul.glassChance > 0 && Math.random() < haul.glassChance) ? bQty : 0;
      var solarCellsGain = (haul.solarCellChance > 0 && Math.random() < haul.solarCellChance) ? bQty : 0;
      var cellsGain = (haul.cellChance > 0 && Math.random() < haul.cellChance) ? bQty : 0;
      var elecGain = (haul.electronicsChance > 0 && Math.random() < haul.electronicsChance) ? bQty : 0;
      var circGain = (haul.circuitChance > 0 && Math.random() < haul.circuitChance) ? bQty : 0;
      var hasBonus = (glassGain + solarCellsGain + cellsGain + elecGain + circGain) > 0;
      var wasteCleared = Math.max(2, Math.round(haul.poolCost * 0.6));
      state.resources.timber = (state.resources.timber || 0) + timberGain;
      state.resources.glass = (state.resources.glass || 0) + glassGain;
      state.resources.parts += partsGain;
      state.resources.solarCells = (state.resources.solarCells || 0) + solarCellsGain;
      state.resources.cells = (state.resources.cells || 0) + cellsGain;
      state.resources.electronics = (state.resources.electronics || 0) + elecGain;
      state.resources.circuits = (state.resources.circuits || 0) + circGain;
      state.scrubbed = Math.min(goal, state.scrubbed + wasteCleared);
      state.totalScrubbed += wasteCleared;
      state.stats.salvages = (state.stats.salvages || 0) + 1;
      if (!isAuto) addEngXp(state, 4, callbacks);
      notifyUnlockStage();
      var payload = {
        type: 'salvage',
        auto: Boolean(isAuto),
        timber: timberGain,
        glass: glassGain,
        parts: partsGain,
        solarCells: solarCellsGain,
        cells: cellsGain,
        electronics: elecGain,
        circuits: circGain,
        hasBonus: hasBonus,
        waste: wasteCleared,
        poolLeft: state.scrapPool
      };
      if (isAuto) {
        if (callbacks.onAutoTend) callbacks.onAutoTend('sort', payload);
      } else if (callbacks.onChoreComplete) {
        callbacks.onChoreComplete(payload);
      }
      return payload;
    }

    function completeActiveChore() {
      var chore = state.activeChore;
      if (!chore) return;
      state.activeChore = null;
      if (chore.type === 'wipe_panels') {
        var sootCleared = Math.max(0, 100 - (state.panelClarity || 0));
        state.panelClarity = 100;
        state.stats.wipes = (state.stats.wipes || 0) + 1;
        var wipeXp = Math.max(1, Math.min(5, Math.round(sootCleared / 12)));
        addEngXp(state, wipeXp, callbacks);
        notifyUnlockStage();
        if (callbacks.onChoreComplete) callbacks.onChoreComplete({ type: 'wipe_panels', sootCleared: Math.round(sootCleared), xp: wipeXp });
      } else if (chore.type === 'crank_dynamo') {
        var beforeBatt = state.resources.solar || 0;
        var maxB = getMaxBattery(state);
        var crankGain = (state.shippedSoftware && state.shippedSoftware.sw_dynamo_mppt) ? 18 : 15;
        state.resources.solar = clamp(beforeBatt + crankGain, 0, maxB);
        var crankPct = (state.resources.solar / Math.max(1, maxB)) * 100;
        if (state.lowBattEcoMuted && crankPct >= 25) state.lowBattEcoMuted = false;
        if (state.lowBattEco && crankPct >= 35) {
          state.lowBattEco = false;
          if (callbacks.onLowBattEco) callbacks.onLowBattEco(false);
        }
        var addedWh = Math.round(state.resources.solar - beforeBatt);
        addEngXp(state, 3, callbacks);
        notifyUnlockStage();
        if (callbacks.onChoreComplete) callbacks.onChoreComplete({ type: 'crank_dynamo', solar: addedWh });
      } else if (chore.type === 'filter_water') {
        var beforeWater = state.resources.water || 0;
        var maxW = getMaxWater(state);
        state.resources.water = clamp(beforeWater + 18, 0, maxW);
        var addedWater = Math.round(state.resources.water - beforeWater);
        addEngXp(state, 3, callbacks);
        notifyUnlockStage();
        if (callbacks.onChoreComplete) callbacks.onChoreComplete({ type: 'filter_water', water: addedWater });
      } else if (chore.type === 'salvage') {
        performScrapSort(false);
      } else if (chore.type === 'water_bay') {
        var okW = waterPlanter(chore.slotIdx);
        if (callbacks.onChoreComplete) callbacks.onChoreComplete({ type: 'water_bay', slotIdx: chore.slotIdx, ok: okW });
      } else if (chore.type === 'harvest_bay') {
        var resH = harvestPlanter(chore.slotIdx);
        if (callbacks.onChoreComplete) callbacks.onChoreComplete({ type: 'harvest_bay', slotIdx: chore.slotIdx, result: resH });
      } else if (chore.type === 'water_all') {
        var wSlots = Array.isArray(chore.slots) ? chore.slots : [];
        var wDone = chore.doneCount || 0;
        for (var wi = wDone; wi < wSlots.length; wi++) {
          if (waterPlanter(wSlots[wi])) wDone += 1;
        }
        if (callbacks.onChoreComplete) callbacks.onChoreComplete({ type: 'water_all', count: wDone });
      } else if (chore.type === 'harvest_all') {
        var hSlots = Array.isArray(chore.slots) ? chore.slots : [];
        var hDone = chore.doneCount || 0;
        var hBio = chore.totalBio || 0;
        var hCropTotal = chore.totalCrop || 0;
        for (var hi = hDone; hi < hSlots.length; hi++) {
          var hr = harvestPlanter(hSlots[hi]);
          if (hr) {
            hDone += 1;
            hBio += hr.bio || 0;
            hCropTotal += hr.cropAmt || 0;
          }
        }
        if (callbacks.onChoreComplete) callbacks.onChoreComplete({ type: 'harvest_all', count: hDone, bio: hBio, cropAmt: hCropTotal });
      }
      save();
      checkStoryTriggers(state, callbacks);
    }

    function tick(dtSec) {
      var dt = Math.max(0, Math.min(dtSec, 5));
      var nextWt = (state.weatherTime || 0) + dt;
      var crossedDay = false;
      if (nextWt >= DAY_LENGTH_SEC) {
        var daysAdded = Math.floor(nextWt / DAY_LENGTH_SEC);
        state.dayNumber = Math.max(1, (state.dayNumber || 1) + daysAdded);
        state.weatherTime = nextWt % DAY_LENGTH_SEC;
        crossedDay = true;
      } else {
        state.weatherTime = nextWt;
      }
      var rates = computeRates(state);
      var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);

      state.resources.solar = clamp((state.resources.solar || 0) + rates.solar * dt, 0, rates.maxBattery);
      if (state.introComplete) {
        var curBattPct = (state.resources.solar / Math.max(1, rates.maxBattery)) * 100;
        if (state.lowBattEcoMuted && curBattPct >= 25) {
          state.lowBattEcoMuted = false;
        }
        if (!state.lowBattEco && !state.lowBattEcoMuted && curBattPct <= 20) {
          state.lowBattEco = true;
          rates = computeRates(state);
          if (callbacks && callbacks.onLowBattEco) callbacks.onLowBattEco(true);
        } else if (state.lowBattEco && curBattPct >= 35) {
          state.lowBattEco = false;
          rates = computeRates(state);
          if (callbacks && callbacks.onLowBattEco) callbacks.onLowBattEco(false);
        }
      }
      state.resources.water = clamp((state.resources.water || 0) + (rates.water || 0) * dt, 0, rates.maxWater || BASE_WATER_CAP);
      state.resources.bio += rates.bio * dt;
      state.resources.sprouts = (state.resources.sprouts || 0) + (rates.sprouts || 0) * dt;
      state.resources.algae = (state.resources.algae || 0) + (rates.algae || 0) * dt;
      state.resources.biochar = (state.resources.biochar || 0) + (rates.biochar || 0) * dt;
      state.resources.timber = (state.resources.timber || 0) + (rates.timber || 0) * dt;
      state.resources.glass = (state.resources.glass || 0) + (rates.glass || 0) * dt;
      state.resources.parts += rates.parts * dt;
      state.resources.solarCells = (state.resources.solarCells || 0) + (rates.solarCells || 0) * dt;
      state.resources.cells = (state.resources.cells || 0) + (rates.cells || 0) * dt;
      state.resources.electronics = (state.resources.electronics || 0) + (rates.electronics || 0) * dt;
      state.resources.circuits = (state.resources.circuits || 0) + (rates.circuits || 0) * dt;
      state.resources.credits = (state.resources.credits || 0) + (rates.credits || 0) * dt;
      state.resources.trust = Math.max(0, (state.resources.trust || 0) + rates.trust * dt);

      // Auto-welcome community bots once trust hits effective threshold; gentle reaction log while uneasy
      var rosterTick = Sunseed.BOT_ROSTER || [];
      for (var bt = 0; bt < rosterTick.length; bt++) {
        var tb = rosterTick[bt];
        if (tb.scope !== 'community') continue;
        var tbs = state.bots && state.bots[tb.id];
        if (!tbs || !tbs.built || tbs.welcomed) continue;
        if ((state.resources.trust || 0) >= getBotEffectiveTrustGate(tb, tbs)) {
          tbs.welcomed = true;
          if (tb.welcomeText) addJournal(state, 'Community Welcome', 'neighbor', tb.welcomeText);
          if (callbacks && callbacks.onBotWelcomed) callbacks.onBotWelcomed(tb);
          if (callbacks && callbacks.onJournal) callbacks.onJournal();
        }
      }
      if ((rates.uneasyBotsCount || 0) > 0) {
        state.botPushbackTimer = (state.botPushbackTimer != null ? state.botPushbackTimer : 25) - dt;
        if (state.botPushbackTimer <= 0) {
          state.botPushbackTimer = 48;
          var lines = Sunseed.BOT_PUSHBACK_LINES || [];
          if (lines.length > 0) {
            var pIdx = (state.botPushbackIdx || 0) % lines.length;
            state.botPushbackIdx = pIdx + 1;
            addJournal(state, 'Down the Lane', 'neighbor', lines[pIdx]);
            if (callbacks && callbacks.onBotUneasy) callbacks.onBotUneasy(lines[pIdx]);
            if (callbacks && callbacks.onJournal) callbacks.onJournal();
          }
        }
      }
      if (state.scrubbed < goal && rates.scrub > 0) {
        var lmCapStat = getValleyLandmarksStatus(state);
        var scrubCap = (lmCapStat.active && lmCapStat.active.endAt) ? Math.min(goal, lmCapStat.active.endAt) : goal;
        var added = Math.min(Math.max(0, scrubCap - state.scrubbed), rates.scrub * dt);
        state.scrubbed += added;
        state.totalScrubbed += added;
      }

      // Lumen's self-recharging solar-deck battery & cozy Sun-Nap cycle
      var bRates = getLumenBatteryRates(state);
      state.lumenBattery = clamp((state.lumenBattery != null ? state.lumenBattery : 100) + bRates.netPerSec * dt, 0, 100);
      if (!state.lumenNapping && state.lumenBattery <= 15) state.lumenNapping = true;
      else if (state.lumenNapping && state.lumenBattery >= 45) state.lumenNapping = false;

      // Auto-Process Pantry surplus into Bio-Cultures (Stage 2+; pauses during Eco Mode!)
      if ((state.lumenTier || 0) >= 2 && state.autoProcessCrops && !state.lumenNapping && !rates.ecoActive) {
        var procMap = [
          { key: 'sprouts', ratio: 1, unitId: 'mycelium_filter' },
          { key: 'algae', ratio: 2, unitId: 'reed_bed' },
          { key: 'biochar', ratio: 3, unitId: 'biochar_scrubber' }
        ];
        for (var pm = 0; pm < procMap.length; pm++) {
          var item = procMap[pm];
          var unitCost = getUnitBulkCost(state, item.unitId, 1);
          var reserve = Math.min(120, Math.max(30, unitCost[item.key] || 30));
          var avail = state.resources[item.key] || 0;
          if (avail > reserve + 1) {
            var batch = Math.min(avail - reserve, 8 * dt);
            state.resources[item.key] -= batch;
            state.resources.bio += batch * item.ratio;
          }
        }
      }

      // Pollution-scaled roof solar soot (or auto-wash at Lumen Stage 4; Rainy Days gently rinse roof soot!)
      if ((state.lumenTier || 0) >= 4) {
        state.panelClarity = 100;
      } else {
        var rainWash = ((rates.weather && rates.weather.rainWashPerMin) || 0) / 60;
        state.panelClarity = clamp(state.panelClarity + (rainWash - getSootRatePerSec(state)) * dt, 0, 100);
      }

      // Regenerating valley scrap pile + Modular Magnetic Scrap Sorter auto-sort!
      state.scrapPool = Math.min(MAX_SCRAP_POOL, (state.scrapPool != null ? state.scrapPool : MAX_SCRAP_POOL) + getScrapRefillPerSec(state) * dt);
      if (state.autoSortCooldown > 0) state.autoSortCooldown = Math.max(0, state.autoSortCooldown - dt);
      if (hasMagneticSorter(state) && state.autoSortEnabled !== false && !state.lumenNapping) {
        var sorterSt = getBotStats(state, 'scrap_sorter');
        if (sorterSt && !sorterSt.pausedByNightEco && (state.autoSortCooldown || 0) <= 0) {
          var autoHaul = getScrapHaulInfo(state, true);
          if (autoHaul.canSort && autoHaul.pool >= Math.max(autoHaul.poolCost, 45)) {
            performScrapSort(true);
            state.autoSortCooldown = Math.max(1.8, 4.5 / (sorterSt.speedMult || 1));
          }
        }
      }

      // Timed physical hands-on chore (brisk 1.2–2.0s; pauses Your Hands' active build & auto-resumes when done!)
      if (state.activeChore) {
        state.activeChore.elapsed += dt;
        // Smooth bay-by-bay progress during Water All / Harvest All sweeps
        if (state.activeChore.type === 'water_all' && Array.isArray(state.activeChore.slots)) {
          var stepDurW = CHORE_DURATIONS.water_all_per_bay || 0.85;
          var targetW = Math.min(state.activeChore.slots.length, Math.floor(state.activeChore.elapsed / stepDurW));
          while ((state.activeChore.doneCount || 0) < targetW) {
            waterPlanter(state.activeChore.slots[state.activeChore.doneCount || 0]);
            state.activeChore.doneCount = (state.activeChore.doneCount || 0) + 1;
          }
        } else if (state.activeChore.type === 'harvest_all' && Array.isArray(state.activeChore.slots)) {
          var stepDurH = CHORE_DURATIONS.harvest_all_per_bay || 0.85;
          var targetH = Math.min(state.activeChore.slots.length, Math.floor(state.activeChore.elapsed / stepDurH));
          while ((state.activeChore.doneCount || 0) < targetH) {
            var hrStep = harvestPlanter(state.activeChore.slots[state.activeChore.doneCount || 0]);
            if (hrStep) {
              state.activeChore.totalBio = (state.activeChore.totalBio || 0) + (hrStep.bio || 0);
              state.activeChore.totalCrop = (state.activeChore.totalCrop || 0) + (hrStep.cropAmt || 0);
            }
            state.activeChore.doneCount = (state.activeChore.doneCount || 0) + 1;
          }
        }
        if (state.activeChore.elapsed >= state.activeChore.duration) {
          completeActiveChore();
        }
      }

      // Unified Timed Construction & Field Installation Queue (Your Hands [0] + Printed Field Assembly Bots [1..N])
      if (state.buildQueue && state.buildQueue.length > 0) {
        var handsDiverted = Boolean(state.activeChore);
        var botsCanBuild = !rates.ecoActive && !rates.aiLabPowerPaused;
        advanceBuildQueue(dt * getBuildSpeedMult(state), handsDiverted, botsCanBuild, false);
      }

      // Greenhouse Bays (Sunlit Sill 0..5 + Shaded Mushroom Rack 6..11)
      var tendWaterCost = getWaterCostPerTend(state);
      for (var i = 0; i < MAX_PLANTERS; i++) {
        if (!isBayUnlocked(state, i)) continue;
        var p = state.planters[i];
        if (!p || !p.cropId) continue;
        var crop = Sunseed.getCrop(p.cropId);
        if ((state.lumenTier || 0) >= 2 && state.autoWaterEnabled !== false && !state.lumenNapping && !rates.ecoActive && p.moisture <= 35 && (state.resources.water || 0) >= tendWaterCost) {
          state.resources.water = Math.max(0, (state.resources.water || 0) - tendWaterCost);
          p.moisture = 100;
          if (callbacks.onAutoTend) callbacks.onAutoTend('water', i);
        }
        if (p.moisture > 0 && p.growth < 100) {
          var sunLightFactor = getBayZone(i) === 'sun' ? (rates.mods.glassSunMult || 1) : 1;
          var wiredAutoDripActive = Boolean((state.lumenTier || 0) >= 2 && state.autoWaterEnabled !== false && !state.lumenNapping && !rates.ecoActive);
          var botanyBaySpeed = wiredAutoDripActive ? (rates.mods.autoBaySpeedMult || 1) : 1;
          p.growth = Math.min(100, p.growth + (100 / crop.growSec) * rates.mods.planterSpeedMult * botanyBaySpeed * sunLightFactor * dt);
          p.moisture = Math.max(0, p.moisture - crop.drainPerSec * dt);
        }
        if ((state.lumenTier || 0) >= 3 && state.autoHarvestEnabled !== false && !state.lumenNapping && !rates.ecoActive && p.growth >= 100) {
          harvestSlotInternal(state, i, true, callbacks);
        }
      }

      // Calm Cozy Greenhouse Care Moments (60-90s rhythm, zero penalty if ignored; Lumen Tier 2+ auto-handles routine Gutter/Vent!)
      var momentDefs = Sunseed.CARE_MOMENTS || [];
      if (momentDefs.length > 0 && !state.activeMoment) {
        state.momentTimer = (state.momentTimer != null ? state.momentTimer : 55) - dt;
        if (state.momentTimer <= 0) {
          var candidates = momentDefs.filter(function (md) { return md.id !== state.lastMomentId; });
          var pick = null;
          if ((state.resources.water || 0) < getMaxWater(state) * 0.55) {
            pick = candidates.find(function (md) { return md.id === 'gutter_leaves'; }) || null;
          }
          if (!pick && state.panelClarity < 65 && (state.lumenTier || 0) < 4) {
            pick = candidates.find(function (md) { return md.id === 'sunbeam_peak'; }) || null;
          }
          if (!pick) {
            pick = candidates[Math.floor(Math.random() * candidates.length)] || momentDefs[0];
          }
          state.lastMomentId = pick.id;
          if (pick.autoHandledAtTier > 0 && (state.lumenTier || 0) >= pick.autoHandledAtTier && !state.lumenNapping) {
            var autoSummary = applyCareMomentReward(pick);
            state.momentTimer = 95 + Math.random() * 35;
            if (callbacks.onCareMoment) callbacks.onCareMoment({ moment: pick, auto: true, summary: autoSummary });
          } else {
            state.activeMoment = { id: pick.id };
            if (callbacks.onCareMoment) callbacks.onCareMoment({ moment: pick, auto: false, spawned: true });
          }
        }
      }

      // Zero-FOMO Co-Op Project Checklist state machine (analyze uses Lumen AI slot; crafting runs in unified buildQueue!)
      if (state.coop) {
        if (state.coop.cooldown > 0) {
          state.coop.cooldown = Math.max(0, state.coop.cooldown - dt);
        }
        if (state.coop.phase === 'analyzing' && !state.lumenNapping && !rates.ecoActive) {
          state.coop.elapsed += dt * rates.gridThrottle;
          if (state.coop.elapsed >= state.coop.duration) {
            state.coop.phase = 'ready';
            state.coop.elapsed = state.coop.duration;
          }
        }
      }

      // Solar 3D Printer active print progress (gently throttles with solar balance)
      if (state.printerUnlocked && state.activePrint && !rates.ecoActive) {
        state.activePrint.elapsed += dt * rates.gridThrottle;
        if (state.activePrint.elapsed >= state.activePrint.duration) {
          var pDesign = getPrinterDesignById(state.activePrint.designId);
          state.activePrint = null;
          if (pDesign) {
            if (!state.printedCounts) state.printedCounts = {};
            state.printedCounts[pDesign.id] = (state.printedCounts[pDesign.id] || 0) + 1;
            state.stats.printsCompleted = (state.stats.printsCompleted || 0) + 1;
            if (pDesign.repeatableReward) {
              if (pDesign.repeatableReward.trust) state.resources.trust += pDesign.repeatableReward.trust;
              if (pDesign.repeatableReward.credits) state.resources.credits = (state.resources.credits || 0) + pDesign.repeatableReward.credits;
            }
            addEngXp(state, pDesign.engXp || 24, callbacks);
            addJournal(state, 'Solar 3D Printer', 'you', 'Printed ' + pDesign.name + ' using Lumen’s CAD schematic.');
            notifyUnlockStage();
            save();
            if (callbacks.onPrintComplete) callbacks.onPrintComplete({ design: pDesign, count: state.printedCounts[pDesign.id] });
          }
        }
      }

      // Parallel Lumen + Green Compute Node Research progress
      var rListTick = getActiveResearchList(state);
      if (rListTick.length > 0 && !state.lumenNapping && !rates.ecoActive) {
        var rSpdTick = getLumenResearchSpeedMult(state);
        for (var rt = rListTick.length - 1; rt >= 0; rt--) {
          if (rListTick[rt] && !rListTick[rt].paused) {
            rListTick[rt].elapsed += dt * rates.gridThrottle * rSpdTick;
            if (rListTick[rt].elapsed >= rListTick[rt].duration) {
              completeResearchAt(rt, false);
            }
          }
        }
      }

      // Local Mini-Model Training progress (live −1.8W draw; pauses safely if battery empties)
      var trSpd = getTrainingSpeedMult(state);
      if (state.activeTraining && !state.lumenNapping && !rates.aiLabPowerPaused) {
        state.activeTraining.elapsed += dt * trSpd;
        if (state.activeTraining.elapsed >= state.activeTraining.duration) {
          var trId = state.activeTraining.modelId;
          state.activeTraining = null;
          var trDef = getMiniModelDef(trId);
          var leveledInfo = addMiniModelXp(state, trId, 30, callbacks);
          addEngXp(state, 6, callbacks);
          state.stats.modelsTrained = (state.stats.modelsTrained || 0) + 1;
          save();
          if (trDef && callbacks.onModelTrained) {
            callbacks.onModelTrained({ model: trDef, xp: 30, lv: leveledInfo.lv, leveled: leveledInfo.leveled });
          }
        }
      }

      // Field Tuning simulation (live −1.6W draw; pauses safely if battery empties)
      if (state.codesign && state.codesign.phase === 'simulating' && !state.lumenNapping && !rates.aiLabPowerPaused) {
        state.codesign.elapsed += dt * trSpd;
        if (state.codesign.elapsed >= state.codesign.duration) {
          state.codesign.phase = 'review';
          state.codesign.elapsed = state.codesign.duration;
        }
      }

      // Elena's Software Designs · Agentic Coding & Post-Debug Patching (live −2.0W draw + reserved RAM)
      if (state.activeCoding && (state.activeCoding.phase === 'coding' || state.activeCoding.phase === 'patching') && !state.lumenNapping && !rates.aiLabPowerPaused) {
        state.activeCoding.elapsed += dt * getCodingSpeedMult(state);
        if (state.activeCoding.elapsed >= state.activeCoding.duration) {
          if (state.activeCoding.phase === 'coding') {
            state.activeCoding.phase = 'review';
            state.activeCoding.elapsed = state.activeCoding.duration;
            save();
          } else if (state.activeCoding.phase === 'patching') {
            finishSoftwarePatch();
          }
        }
      }

      // Valley Hotspot local scan (−1.0W live draw, sped up by Compute Nodes + Scrap Vision, pauses cleanly in Eco Mode)
      if (state.activeHotspotScan && !state.lumenNapping && !rates.aiLabPowerPaused) {
        var scanSpeedMult = getCodingSpeedMult(state) * (rates.mods.visionScanSpeedMult || 1);
        state.activeHotspotScan.elapsed += dt * scanSpeedMult;
        if (state.activeHotspotScan.elapsed >= state.activeHotspotScan.duration) {
          var doneLmId = state.activeHotspotScan.landmarkId;
          state.activeHotspotScan = null;
          if (!state.scannedLandmarks) state.scannedLandmarks = {};
          state.scannedLandmarks[doneLmId] = true;
          var scannedLm = (Sunseed.VALLEY_LANDMARKS || []).find(function (l) { return l.id === doneLmId; }) || null;
          if (scannedLm) {
            addJournal(state, 'Valley Scan', 'lumen', 'Scanned ' + scannedLm.name + ': ' + scannedLm.scanNote);
          }
          save();
          if (callbacks && callbacks.onHotspotScanned) callbacks.onHotspotScanned(scannedLm);
        }
      }

      state.stats.timePlayedSec += dt;

      if (!state.tutorialDone && state.introComplete && !getTutorialStep(state)) {
        state.tutorialDone = true;
        if (callbacks && callbacks.onTutorialComplete) callbacks.onTutorialComplete();
      }

      notifyUnlockStage();
      checkStoryTriggers(state, callbacks);
      if (crossedDay && callbacks && callbacks.onNewDay) {
        callbacks.onNewDay(rates.weather);
      }
    }

    function plantCrop(slotIdx, cropId) {
      if (!isBayUnlocked(state, slotIdx)) return false;
      var crop = Sunseed.CROPS.find(function (c) { return c.id === cropId; });
      if (!crop) return false;
      if (!isCropUnlocked(state, cropId)) return false;
      if ((crop.zone || 'sun') !== getBayZone(slotIdx)) return false;
      var p = state.planters[slotIdx];
      p.cropId = cropId;
      p.growth = 0;
      p.moisture = (state.lumenTier || 0) >= 2 ? 100 : 40;
      save();
      if (callbacks.onChange) callbacks.onChange('plant');
      return true;
    }

    function processCrop(cropKey, amountOpt) {
      var ratioMap = { sprouts: 1, algae: 2, biochar: 3 };
      var ratio = ratioMap[cropKey];
      if (!ratio) return null;
      var avail = Math.floor(state.resources[cropKey] || 0);
      if (avail < 1) return null;
      var used = amountOpt != null ? Math.min(avail, Math.max(1, Math.floor(amountOpt))) : (avail <= 5 ? avail : Math.ceil(avail / 2));
      if (used < 1) return null;
      var gainedBio = used * ratio;
      state.resources[cropKey] = Math.max(0, (state.resources[cropKey] || 0) - used);
      state.resources.bio += gainedBio;
      save();
      if (callbacks.onChange) callbacks.onChange('process');
      return { cropKey: cropKey, used: used, bio: gainedBio };
    }

    function barterCropForCredits(cropKey, amountOpt) {
      var ratioMap = { sprouts: 1, algae: 2, biochar: 3 };
      var ratio = ratioMap[cropKey];
      if (!ratio) return null;
      var avail = Math.floor(state.resources[cropKey] || 0);
      if (avail < 1) return null;
      var used = amountOpt != null ? Math.min(avail, Math.max(1, Math.floor(amountOpt))) : (avail <= 5 ? avail : Math.ceil(avail / 2));
      if (used < 1) return null;
      var gainedCredits = used * ratio;
      state.resources[cropKey] = Math.max(0, (state.resources[cropKey] || 0) - used);
      state.resources.credits = (state.resources.credits || 0) + gainedCredits;
      save();
      if (callbacks.onChange) callbacks.onChange('barter_crop');
      return { cropKey: cropKey, used: used, credits: gainedCredits };
    }

    function buyCoopMaterial(matKey, countOpt) {
      var shop = Sunseed.COOP_BARTER_SHOP || {};
      var item = shop[matKey];
      if (!item) return null;
      var stage = getUnlockStage(state);
      var eng = state.engLevel || 1;
      if (stage < item.unlockStage && eng < item.unlockStage) return null;
      var unitCost = getCoopMaterialCost(state, matKey);
      var avail = Math.floor(state.resources.credits || 0);
      var maxPacks = Math.floor(avail / unitCost);
      if (maxPacks < 1) return null;
      var packs = countOpt != null ? Math.min(maxPacks, Math.max(1, Math.floor(countOpt))) : 1;
      var spent = packs * unitCost;
      var gained = packs * item.yield;
      state.resources.credits = Math.max(0, (state.resources.credits || 0) - spent);
      state.resources[matKey] = (state.resources[matKey] || 0) + gained;
      save();
      if (callbacks.onChange) callbacks.onChange('coop_barter');
      return { matKey: matKey, spent: spent, gained: gained, icon: item.icon, name: item.name };
    }

    function canSharePorchBasket() {
      var curDay = Math.max(1, Math.floor(Number(state.dayNumber) || 1));
      if ((state.lastPorchGiftDay || 0) >= curDay) return { ready: false, reason: 'done_today', cropKey: null, cost: 0 };
      var costs = Sunseed.PORCH_BASKET_COSTS || { sprouts: 10, algae: 6, biochar: 5 };
      var order = ['sprouts', 'algae', 'biochar'];
      for (var i = 0; i < order.length; i++) {
        var k = order[i];
        var need = costs[k] || 10;
        if (Math.floor(state.resources[k] || 0) >= need) {
          return { ready: true, reason: 'ready', cropKey: k, cost: need };
        }
      }
      return { ready: false, reason: 'need_crops', cropKey: 'sprouts', cost: costs.sprouts || 10 };
    }

    function sharePorchBasket() {
      var info = canSharePorchBasket();
      if (!info.ready || !info.cropKey) return null;
      state.resources[info.cropKey] = Math.max(0, (state.resources[info.cropKey] || 0) - info.cost);
      state.lastPorchGiftDay = Math.max(1, Math.floor(Number(state.dayNumber) || 1));
      var m = computeModifiers(state);
      var gainedTrust = Math.round(3 * m.trustMult * 10) / 10;
      state.resources.trust = (state.resources.trust || 0) + gainedTrust;
      addEngXp(state, 10, callbacks);
      var cropNames = { sprouts: '☘ Sprouts', algae: '🧪 Algae', biochar: '🍄 Biochar' };
      addJournal(
        state,
        'Porch Harvest Basket',
        'neighbor',
        'Set out a fresh basket of ' + info.cost + ' ' + (cropNames[info.cropKey] || info.cropKey) + ' on the porch bench for neighbors (+' + gainedTrust + ' ♡ Standing).'
      );
      checkStoryTriggers(state, callbacks);
      save();
      if (callbacks.onChange) callbacks.onChange('porch_basket');
      return { cropKey: info.cropKey, spent: info.cost, trust: gainedTrust };
    }

    function setAutoProcessCrops(enabled) {
      state.autoProcessCrops = Boolean(enabled);
      save();
      if (callbacks.onChange) callbacks.onChange('auto_process');
    }

    function setAutoWaterEnabled(enabled) {
      state.autoWaterEnabled = Boolean(enabled);
      save();
      if (callbacks.onChange) callbacks.onChange('auto_water');
    }

    function setAutoHarvestEnabled(enabled) {
      state.autoHarvestEnabled = Boolean(enabled);
      save();
      if (callbacks.onChange) callbacks.onChange('auto_harvest');
    }

    function setAutoSortEnabled(enabled) {
      state.autoSortEnabled = Boolean(enabled);
      save();
      if (callbacks.onChange) callbacks.onChange('auto_sort');
    }

    function setEcoMode(enabled) {
      state.ecoMode = Boolean(enabled);
      if (!state.ecoMode && state.lowBattEco) {
        state.lowBattEco = false;
        state.lowBattEcoMuted = true;
      } else if (state.ecoMode) {
        state.lowBattEcoMuted = false;
      }
      save();
      if (callbacks.onChange) callbacks.onChange('eco_mode');
    }

    function setAutoEcoNight(enabled) {
      state.autoEcoNight = Boolean(enabled);
      save();
      if (callbacks.onChange) callbacks.onChange('auto_eco_night');
    }

    function startCoopAnalyze(projectId) {
      if (getUnlockStage(state) < 2) return null;
      if (!state.coop || state.coop.phase !== 'idle') return null;
      if (!hasFreeLumenTaskSlot(state)) return null;
      if (state.lumenNapping || (state.lumenBattery != null ? state.lumenBattery : 100) < 16) return null;
      var targetId = projectId;
      if (!targetId) {
        var avail = getUnlockedCoopProjects(state).filter(function (p) { return !state.completedCoopIds[p.id]; });
        targetId = avail.length > 0 ? avail[0].id : 'daily_favor';
      }
      var proj = getCoopProjectById(targetId);
      if (!proj) return null;
      if (proj.id === 'daily_favor') {
        if ((state.coop.cooldown || 0) > 0) return null;
      } else {
        if (proj.minEng > (state.engLevel || 1) || proj.minTier > (state.lumenTier || 0)) return null;
        if (state.completedCoopIds && state.completedCoopIds[proj.id]) return null;
      }
      state.lumenBattery = Math.max(0, (state.lumenBattery != null ? state.lumenBattery : 100) - (proj.lumenEnergyCost || 6));
      state.coop = {
        projectId: proj.id,
        phase: 'analyzing',
        elapsed: 0,
        duration: proj.analyzeSec || 25,
        choiceIndex: null,
        cooldown: state.coop.cooldown || 0
      };
      save();
      if (callbacks.onChange) callbacks.onChange('coop_start');
      return proj;
    }

    function startCoopAssemble() {
      if (!state.coop || state.coop.phase !== 'ready') return false;
      var proj = getCoopProjectById(state.coop.projectId);
      if (!proj) return false;
      var cost = getCoopCraftCost(state, proj.id);
      if (!canAfford(state, cost)) return false;
      spend(state, cost);
      var dur = proj.craftSec || 12;
      state.coop.phase = 'crafting';
      state.coop.elapsed = 0;
      state.coop.duration = dur;
      state.buildQueue.push({
        id: 'bq_coop_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
        kind: 'coop_craft',
        targetId: proj.id,
        projectId: proj.id,
        tier: 0,
        icon: '🤝',
        label: proj.assembleLabel || proj.title,
        remaining: 1,
        totalQty: 1,
        elapsed: 0,
        duration: dur,
        unitCosts: [Object.assign({}, cost)]
      });
      save();
      if (callbacks.onChange) callbacks.onChange('coop_assemble');
      return true;
    }

    function cancelCoopAnalyze() {
      if (!state.coop || state.coop.phase !== 'analyzing') return false;
      state.coop = { projectId: null, phase: 'idle', elapsed: 0, duration: 0, choiceIndex: null, cooldown: state.coop.cooldown || 0 };
      save();
      if (callbacks.onChange) callbacks.onChange('coop_cancel');
      return true;
    }

    function cancelCoopReady() {
      if (!state.coop || state.coop.phase !== 'ready') return false;
      state.coop = { projectId: null, phase: 'idle', elapsed: 0, duration: 0, choiceIndex: null, cooldown: state.coop.cooldown || 0 };
      save();
      if (callbacks.onChange) callbacks.onChange('coop_cancel');
      return true;
    }

    function chooseCoopDesign() {
      return startCoopAssemble();
    }

    function startPrint(designId) {
      if (!state.printerUnlocked || state.activePrint) return null;
      var design = getPrinterDesignById(designId);
      if (!design || !isPrinterDesignUnlocked(state, design)) return null;
      var count = (state.printedCounts && state.printedCounts[design.id]) || 0;
      if (design.maxPrints > 0 && count >= design.maxPrints) return null;
      var cost = getPrinterDesignCost(state, design.id);
      if (!canAfford(state, cost)) return null;
      spend(state, cost);
      state.activePrint = {
        designId: design.id,
        elapsed: 0,
        duration: design.printSec || 45
      };
      save();
      if (callbacks.onChange) callbacks.onChange('print_start');
      return design;
    }

    function chargeLumenFromGrid() {
      if ((state.resources.solar || 0) < 10) return null;
      if ((state.lumenBattery != null ? state.lumenBattery : 100) >= 98) return null;
      state.resources.solar = Math.max(0, state.resources.solar - 10);
      state.lumenBattery = Math.min(100, (state.lumenBattery != null ? state.lumenBattery : 100) + 35);
      state.lumenNapping = false;
      save();
      if (callbacks.onChange) callbacks.onChange('charge_lumen');
      return { spent: 10, battery: state.lumenBattery };
    }

    function isResearchInProgress(kind, id) {
      var list = getActiveResearchList(state);
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].kind === kind && list[i].id === id) return true;
      }
      return false;
    }

    function startResearch(kind, id) {
      if (isResearchInProgress(kind, id)) return null;
      if (!hasFreeLumenTaskSlot(state)) return null;
      if (state.lumenNapping) return null;
      if (!Array.isArray(state.activeResearchList)) state.activeResearchList = [];
      if (kind === 'crop') {
        var next = getNextCropUnlock(state);
        if (!next || next.id !== id || !canAfford(state, next.unlockCost)) return null;
        spend(state, next.unlockCost);
        state.activeResearchList.push({ kind: 'crop', id: next.id, elapsed: 0, duration: next.researchSec || 90, paused: false });
        save();
        if (callbacks.onChange) callbacks.onChange('research_start');
        return next;
      }
      if (kind === 'upgrade') {
        if (state.upgrades[id]) return null;
        var up = Sunseed.UPGRADES.find(function (x) { return x.id === id; });
        if (!up || !isUpgradeUnlocked(state, up) || !canAfford(state, up.cost)) return null;
        spend(state, up.cost);
        state.activeResearchList.push({ kind: 'upgrade', id: up.id, elapsed: 0, duration: up.researchSec || 60, paused: false });
        save();
        if (callbacks.onChange) callbacks.onChange('research_start');
        return up;
      }
      return null;
    }

    function toggleResearchPause(kindOpt, idOpt) {
      var list = getActiveResearchList(state);
      if (list.length === 0) return false;
      var target = null;
      if (kindOpt && idOpt) {
        target = list.find(function (r) { return r.kind === kindOpt && r.id === idOpt; }) || null;
      } else {
        target = list.find(function (r) { return !r.paused; }) || list[0];
      }
      if (!target) return false;
      if (target.paused) {
        if (!hasFreeLumenTaskSlot(state)) return false;
        target.paused = false;
      } else {
        target.paused = true;
      }
      save();
      if (callbacks.onChange) callbacks.onChange('research_pause');
      return true;
    }

    function setIdleWorkerPolicy(policyId) {
      if (['grid', 'soil', 'telemetry'].indexOf(policyId) < 0) return false;
      state.idleWorkerPolicy = policyId;
      save();
      if (callbacks.onChange) callbacks.onChange('worker_policy');
      return true;
    }

    function getMiniModelDef(modelId) {
      return (Sunseed.MINI_MODELS || []).find(function (m) { return m.id === modelId; }) || null;
    }

    function getMiniModelXpNeeded(lv) {
      return Math.round(30 + Math.max(0, Number(lv) || 0) * 20);
    }

    function getMiniModelTrainSec(modelId) {
      var def = getMiniModelDef(modelId);
      if (!def) return 15;
      var slot = (state.miniModels && state.miniModels[modelId]) || { lv: 0, xp: 0 };
      return (def.baseSec || def.trainSec || 15) + (slot.lv || 0) * (def.secStep || 2);
    }

    function getTrainingSpeedMult(st) {
      var nodes = (st && st.units && st.units.compute_node) || 0;
      var mult = 1 + nodes * 0.25;
      if (st && st.shippedSoftware && st.shippedSoftware.sw_quant_weights) {
        mult *= 1.30;
      }
      if (isWorkerModelRunning(st, 'sw_coder_worker')) {
        mult *= 1.40;
      }
      return mult;
    }

    function getCodingSpeedMult(st) {
      return getTrainingSpeedMult(st);
    }

    function addMiniModelXp(st, modelId, xpAmount, cbs) {
      var def = getMiniModelDef(modelId);
      if (!def) return { lv: 0, leveled: false };
      if (!st.miniModels) {
        st.miniModels = { vision: { lv: 0, xp: 0 }, botany: { lv: 0, xp: 0 }, grid: { lv: 0, xp: 0 } };
      }
      if (!st.miniModels[modelId]) st.miniModels[modelId] = { lv: 0, xp: 0 };
      var slot = st.miniModels[modelId];
      var wasZero = (slot.lv || 0) === 0;
      if (slot.lv >= def.maxLevel) return { lv: slot.lv, leveled: false };
      slot.xp += Math.max(0, Number(xpAmount) || 0);
      var leveled = false;
      while (slot.lv < def.maxLevel && slot.xp >= getMiniModelXpNeeded(slot.lv)) {
        slot.xp -= getMiniModelXpNeeded(slot.lv);
        slot.lv += 1;
        leveled = true;
        addJournal(st, 'AI Lab', 'lumen', 'Fine-tuned ' + def.name + ' to Lv.' + slot.lv + ' (' + def.effectPerLv + ')!');
        if (cbs && cbs.onModelLevelUp) cbs.onModelLevelUp(def, slot.lv);
      }
      if (wasZero && slot.lv >= 1) {
        if (!st.loadedModels) st.loadedModels = { vision: true, botany: true, grid: true };
        st.loadedModels[modelId] = false;
        var ramNow = getClusterRamStatus(st);
        if (ramNow.freeGb >= (def.ramGb || 2)) {
          st.loadedModels[modelId] = true;
        }
      }
      if (slot.lv >= def.maxLevel) slot.xp = 0;
      return { lv: slot.lv, leveled: leveled };
    }

    function toggleModelLoaded(modelId) {
      if (!state.loadedModels) state.loadedModels = { vision: true, botany: true, grid: true };
      var mini = getMiniModelDef(modelId);
      var spec = !mini && Sunseed.getSoftwareSpec ? Sunseed.getSoftwareSpec(modelId) : null;
      var ramGb = 0;
      var name = '';
      if (mini) {
        var lv = (state.miniModels && state.miniModels[modelId] && state.miniModels[modelId].lv) || 0;
        if (lv < 1) return { ok: false, reason: 'untrained', name: mini.name };
        ramGb = mini.ramGb || 2;
        name = mini.name;
      } else if (spec && spec.kind === 'worker') {
        if (!state.shippedSoftware || !state.shippedSoftware[modelId]) return { ok: false, reason: 'not_installed', name: spec.name };
        ramGb = spec.workerRamGb || 6;
        name = spec.name;
      } else {
        return { ok: false, reason: 'unknown' };
      }
      var currentlyLoaded = mini ? (state.loadedModels[modelId] !== false) : Boolean(state.loadedModels[modelId]);
      if (currentlyLoaded) {
        state.loadedModels[modelId] = false;
        save();
        if (callbacks.onChange) callbacks.onChange('model_unload');
        return { ok: true, loaded: false, name: name, ramGb: ramGb };
      }
      var ram = getClusterRamStatus(state);
      if (ram.freeGb < ramGb) {
        return { ok: false, reason: 'no_ram', name: name, needGb: ramGb, freeGb: ram.freeGb };
      }
      state.loadedModels[modelId] = true;
      save();
      if (callbacks.onChange) callbacks.onChange('model_load');
      return { ok: true, loaded: true, name: name, ramGb: ramGb };
    }

    function isSoftwareSpecUnlocked(spec) {
      if (!spec) return false;
      var req = spec.requires || {};
      if (req.minStage && getUnlockStage(state) < req.minStage) return false;
      if (req.minTierOrModel) {
        var mm = state.miniModels || {};
        var anyModel = ((mm.vision && mm.vision.lv) || 0) >= 1 || ((mm.botany && mm.botany.lv) || 0) >= 1 || ((mm.grid && mm.grid.lv) || 0) >= 1;
        if ((state.lumenTier || 0) < 2 && !anyModel) return false;
      }
      if (req.computeNodes && ((state.units && state.units.compute_node) || 0) < req.computeNodes) return false;
      return true;
    }

    function getSoftwareSpecLockReason(spec) {
      var req = (spec && spec.requires) || {};
      if (req.computeNodes) return 'Requires ' + req.computeNodes + ' Green Compute Node' + (req.computeNodes > 1 ? 's' : '') + ' (Build tab)';
      if (req.minTierOrModel) return 'Train any Mini-Model to Lv.1 or repair Lumen to Stage 2';
      if (req.minStage) return 'Complete your first greenhouse harvest or glass rinse';
      return '';
    }

    function getSoftwareCatalogStatus() {
      var specs = Sunseed.ELENA_SOFTWARE_SPECS || [];
      var shipped = state.shippedSoftware || {};
      var ram = getClusterRamStatus(state);
      var drawW = (Sunseed.CLUSTER_RAM_CONFIG && Sunseed.CLUSTER_RAM_CONFIG.codingPowerDrawW) || 2.0;
      var powerOk = canPowerAiLabDraw(drawW);
      var shippedCount = 0;
      var hasAiSlot = hasFreeLumenTaskSlot(state);
      var items = specs.map(function (sp) {
        var isShipped = Boolean(shipped[sp.id]);
        if (isShipped) shippedCount += 1;
        var unlocked = isShipped || isSoftwareSpecUnlocked(sp);
        var hasRam = ram.freeGb >= (sp.codeRamGb || 2);
        return {
          spec: sp,
          unlocked: unlocked,
          lockReason: unlocked ? '' : getSoftwareSpecLockReason(sp),
          shipped: isShipped,
          cleanCommit: Boolean(shipped[sp.id] && shipped[sp.id].cleanCommit),
          hasRam: hasRam,
          hasAiSlot: hasAiSlot,
          canStart: unlocked && !isShipped && !state.activeCoding && hasRam && hasAiSlot && powerOk
        };
      });
      return {
        items: items,
        shippedCount: shippedCount,
        totalCount: specs.length,
        drawW: drawW
      };
    }

    function startAgenticCoding(specId) {
      if (state.activeCoding || state.lumenNapping || !hasFreeLumenTaskSlot(state)) return null;
      var spec = Sunseed.getSoftwareSpec ? Sunseed.getSoftwareSpec(specId) : null;
      if (!spec || !isSoftwareSpecUnlocked(spec)) return null;
      if (state.shippedSoftware && state.shippedSoftware[specId]) return null;
      var ram = getClusterRamStatus(state);
      if (ram.freeGb < (spec.codeRamGb || 2)) return null;
      var drawW = (Sunseed.CLUSTER_RAM_CONFIG && Sunseed.CLUSTER_RAM_CONFIG.codingPowerDrawW) || 2.0;
      if (!canPowerAiLabDraw(drawW)) return null;
      var dur = spec.codeSec || 22;
      state.activeCoding = { specId: specId, phase: 'coding', elapsed: 0, duration: dur };
      save();
      if (callbacks.onChange) callbacks.onChange('coding_start');
      return { spec: spec, drawW: drawW, duration: dur };
    }

    function cancelAgenticCoding() {
      if (!state.activeCoding) return false;
      state.activeCoding = null;
      save();
      if (callbacks.onChange) callbacks.onChange('coding_cancel');
      return true;
    }

    function finishSoftwarePatch() {
      if (!state.activeCoding || state.activeCoding.phase !== 'patching') return null;
      var spec = Sunseed.getSoftwareSpec ? Sunseed.getSoftwareSpec(state.activeCoding.specId) : null;
      var sharpDebug = Boolean(state.activeCoding.sharpDebug);
      var choiceIndex = state.activeCoding.choiceIndex != null ? state.activeCoding.choiceIndex : 0;
      state.activeCoding = null;
      if (!spec) return null;
      if (!state.shippedSoftware) state.shippedSoftware = {};
      state.shippedSoftware[spec.id] = {
        cleanCommit: sharpDebug,
        choiceIndex: choiceIndex
      };
      var autoLoaded = false;
      if (spec.kind === 'worker') {
        if (!state.loadedModels) state.loadedModels = { vision: true, botany: true, grid: true };
        var ram = getClusterRamStatus(state);
        if (ram.freeGb >= (spec.workerRamGb || 6)) {
          state.loadedModels[spec.id] = true;
          autoLoaded = true;
        } else {
          state.loadedModels[spec.id] = false;
        }
      }
      addEngXp(state, sharpDebug ? 15 : 12, callbacks);
      state.resources.trust = (state.resources.trust || 0) + 3;
      addJournal(
        state,
        'Software Bench',
        'lumen',
        'Shipped Elena’s ' + spec.name + ' — ' + spec.effectSummary + '.'
      );
      save();
      var payload = { spec: spec, sharpDebug: sharpDebug, autoLoaded: autoLoaded };
      if (callbacks.onSoftwareShipped) callbacks.onSoftwareShipped(payload);
      if (callbacks.onChange) callbacks.onChange('coding_shipped');
      return payload;
    }

    function pickCodingReviewChoice(choiceIndex) {
      if (!state.activeCoding || state.activeCoding.phase !== 'review') return null;
      if (state.lumenNapping || !hasFreeLumenTaskSlot(state)) return null;
      var spec = Sunseed.getSoftwareSpec ? Sunseed.getSoftwareSpec(state.activeCoding.specId) : null;
      if (!spec || !spec.choices || !spec.choices[choiceIndex]) return null;
      var ch = spec.choices[choiceIndex];
      var isSharp = Boolean(ch.cleanCommit);
      var patchSec = isSharp ? 10 : Math.max(28, Math.round((spec.codeSec || 40) * 0.85));
      state.activeCoding = {
        specId: spec.id,
        phase: 'patching',
        elapsed: 0,
        duration: patchSec,
        sharpDebug: isSharp,
        choiceIndex: choiceIndex,
        patchNote: ch.reply || ''
      };
      save();
      if (callbacks.onChange) callbacks.onChange('coding_patching');
      return { spec: spec, choice: ch, sharpDebug: isSharp, patchSec: patchSec };
    }

    function getCodesignSprintById(sprintId) {
      return (Sunseed.CODESIGN_SPRINTS || []).find(function (s) { return s.id === sprintId; }) || null;
    }

    function canPowerAiLabDraw(drawW) {
      if (state.lumenNapping) return false;
      var r = computeRates(state);
      if (r.ecoActive) return false;
      if ((state.resources.solar || 0) >= 2) return true;
      return r.solar >= drawW;
    }

    function startModelTraining(modelId) {
      if (getUnlockStage(state) < 1) return null;
      if (state.activeTraining || state.lumenNapping || !hasFreeLumenTaskSlot(state)) return null;
      var def = getMiniModelDef(modelId);
      if (!def) return null;
      var slot = (state.miniModels && state.miniModels[modelId]) || { lv: 0, xp: 0 };
      if (slot.lv >= def.maxLevel) return null;
      var drawW = Sunseed.MODEL_TRAIN_POWER_DRAW || 1.8;
      if (!canPowerAiLabDraw(drawW)) return null;
      var dur = getMiniModelTrainSec(modelId);
      state.activeTraining = { modelId: modelId, elapsed: 0, duration: dur };
      save();
      if (callbacks.onChange) callbacks.onChange('train_start');
      return { model: def, drawW: drawW, duration: dur };
    }

    function cancelModelTraining() {
      if (!state.activeTraining) return false;
      state.activeTraining = null;
      save();
      if (callbacks.onChange) callbacks.onChange('train_cancel');
      return true;
    }

    function isCodesignSprintEligible(sprint) {
      if (!sprint) return false;
      var req = sprint.requires;
      if (!req) return true;
      if (req.unit && ((state.units && state.units[req.unit]) || 0) < (req.min || 1)) return false;
      if (req.crop && !isCropUnlocked(state, req.crop)) return false;
      if (req.coop && !(state.completedCoopIds && state.completedCoopIds[req.coop])) return false;
      if (req.minStage && getUnlockStage(state) < req.minStage) return false;
      if (req.minTrust && ((state.resources && state.resources.trust) || 0) < req.minTrust) return false;
      if (req.nightOrDay2) {
        var w = getWeatherInfo(state);
        if (!w.isNight && (state.dayNumber || 1) < 2) return false;
      }
      return true;
    }

    function getEligibleCodesignSprints() {
      return (Sunseed.CODESIGN_SPRINTS || []).filter(isCodesignSprintEligible);
    }

    function getFieldTuningStatus() {
      var all = Sunseed.CODESIGN_SPRINTS || [];
      var eligible = getEligibleCodesignSprints();
      var solved = state.solvedTunings || {};
      var unsolvedGear = [];
      var unsolvedBase = [];
      var retuneList = [];
      var solvedList = [];
      var sharpCount = 0;
      for (var i = 0; i < eligible.length; i++) {
        var sp = eligible[i];
        var sv = solved[sp.id];
        if (!sv) {
          if (sp.requires) unsolvedGear.push(sp);
          else unsolvedBase.push(sp);
        } else {
          solvedList.push({ id: sp.id, title: sp.title, sharpEye: Boolean(sv.sharpEye), pct: sv.pct, boostKind: sv.boostKind });
          if (sv.sharpEye) sharpCount += 1;
          else retuneList.push(sp);
        }
      }
      return {
        totalCount: all.length,
        eligibleCount: eligible.length,
        solvedCount: solvedList.length,
        sharpCount: sharpCount,
        nextUnsolved: unsolvedGear[0] || unsolvedBase[0] || null,
        nextRetune: retuneList[0] || null,
        solvedList: solvedList
      };
    }

    function getPermanentTuningTotals() {
      var solved = state.solvedTunings || {};
      var totals = { count: 0, scrapPct: 0, bayPct: 0, powerPct: 0, scrubPct: 0 };
      var ks = Object.keys(solved);
      for (var i = 0; i < ks.length; i++) {
        var sv = solved[ks[i]];
        if (!sv || !sv.pct) continue;
        totals.count += 1;
        var p = Math.round(sv.pct * 100);
        if (sv.boostKind === 'scrap') totals.scrapPct += p;
        else if (sv.boostKind === 'bay') totals.bayPct += p;
        else if (sv.boostKind === 'power') totals.powerPct += p;
        else if (sv.boostKind === 'scrub') totals.scrubPct += p;
      }
      return totals;
    }

    function startCodesignSprint(targetId) {
      if (getUnlockStage(state) < 1) return null;
      if (!state.codesign) state.codesign = { phase: 'idle', sprintId: null, elapsed: 0, duration: 0, isRetune: false };
      if (state.codesign.phase !== 'idle' || state.lumenNapping || !hasFreeLumenTaskSlot(state)) return null;
      var drawW = Sunseed.CODESIGN_POWER_DRAW || 1.6;
      if (!canPowerAiLabDraw(drawW)) return null;
      var status = getFieldTuningStatus();
      var solved = state.solvedTunings || {};
      var pick = null;
      var isRetune = false;
      if (targetId) {
        var explicit = getCodesignSprintById(targetId);
        if (explicit && isCodesignSprintEligible(explicit) && (!solved[explicit.id] || !solved[explicit.id].sharpEye)) {
          pick = explicit;
          isRetune = Boolean(solved[explicit.id]);
        }
      }
      if (!pick) {
        if (status.nextUnsolved) {
          pick = status.nextUnsolved;
          isRetune = false;
        } else if (status.nextRetune) {
          pick = status.nextRetune;
          isRetune = true;
        }
      }
      if (!pick) return null;
      state.codesign.phase = 'simulating';
      state.codesign.sprintId = pick.id;
      state.codesign.elapsed = 0;
      state.codesign.duration = Sunseed.CODESIGN_SIM_SEC || 14;
      state.codesign.isRetune = isRetune;
      save();
      if (callbacks.onChange) callbacks.onChange('codesign_start');
      return pick;
    }

    function cancelCodesignSprint() {
      if (!state.codesign || state.codesign.phase !== 'simulating') return false;
      state.codesign = { phase: 'idle', sprintId: null, elapsed: 0, duration: 0, isRetune: false };
      save();
      if (callbacks.onChange) callbacks.onChange('codesign_cancel');
      return true;
    }

    function pickCodesignChoice(choiceIdx) {
      if (!state.codesign || state.codesign.phase !== 'review') return null;
      var sprint = getCodesignSprintById(state.codesign.sprintId);
      if (!sprint || !sprint.choices || !sprint.choices[choiceIdx]) return null;
      var choice = sprint.choices[choiceIdx];
      var isSharp = Boolean(choice.sharpEye);
      if (!state.solvedTunings) state.solvedTunings = {};
      var prev = state.solvedTunings[sprint.id] || null;
      var upgradedToSharp = Boolean(prev && !prev.sharpEye && isSharp);
      var firstSolve = !prev;
      var pct = isSharp ? 0.08 : 0.05;
      if (prev && prev.sharpEye) {
        isSharp = true;
        pct = 0.08;
      }
      state.solvedTunings[sprint.id] = {
        sharpEye: isSharp,
        boostKind: sprint.boostKind,
        pct: pct,
        title: sprint.title
      };

      var engXp = 0;
      var modelXp = 0;
      if (firstSolve) {
        engXp = isSharp ? 14 : 8;
        modelXp = isSharp ? 24 : 14;
      } else if (upgradedToSharp) {
        engXp = 6;
        modelXp = 10;
      }
      if (engXp > 0) addEngXp(state, engXp, callbacks);
      var lvlRes = modelXp > 0 ? addMiniModelXp(state, sprint.modelId, modelXp, callbacks) : { lv: (state.miniModels && state.miniModels[sprint.modelId] && state.miniModels[sprint.modelId].lv) || 0, leveled: false };

      var trustDelta = 0;
      if ((firstSolve || upgradedToSharp) && choice.bonusReward) {
        var br = choice.bonusReward;
        if (br.credits) state.resources.credits = (state.resources.credits || 0) + br.credits;
        if (br.trust) {
          state.resources.trust = (state.resources.trust || 0) + br.trust;
          trustDelta += br.trust;
        }
        if (br.water) state.resources.water = clamp((state.resources.water || 0) + br.water, 0, getMaxWater(state));
      }
      if (choice.trustDelta && choice.trustDelta < 0) {
        var beforeT = state.resources.trust || 0;
        state.resources.trust = Math.max(0, beforeT + choice.trustDelta);
        trustDelta += Math.round((state.resources.trust - beforeT) * 10) / 10;
      }

      if (firstSolve) state.stats.sprintsCompleted = (state.stats.sprintsCompleted || 0) + 1;
      state.codesign = { phase: 'idle', sprintId: null, elapsed: 0, duration: 0, isRetune: false };
      addJournal(state, 'Field Tuning · ' + sprint.title, 'you', choice.reply);
      checkStoryTriggers(state, callbacks);
      save();
      if (callbacks.onChange) callbacks.onChange('codesign_pick');
      return {
        sprint: sprint,
        choice: choice,
        isSharp: isSharp,
        firstSolve: firstSolve,
        upgradedToSharp: upgradedToSharp,
        trustDelta: trustDelta,
        engXp: engXp,
        modelXp: modelXp,
        modelLv: lvlRes.lv,
        modelLeveled: lvlRes.leveled
      };
    }

    function unlockCropBlueprint(cropId) {
      return startResearch('crop', cropId);
    }

    function applyCareMomentReward(moment) {
      if (!moment) return '';
      if (moment.id === 'gutter_leaves') {
        var bw = state.resources.water || 0;
        state.resources.water = clamp(bw + 15, 0, getMaxWater(state));
        var gw = Math.round(state.resources.water - bw);
        addEngXp(state, 4, callbacks);
        return '+' + (gw > 0 ? gw : 15) + 'L 💧 & +4 Eng XP';
      }
      if (moment.id === 'vent_steam') {
        var nudged = 0;
        for (var bi = 0; bi < MAX_SUN_BAYS; bi++) {
          if (!isBayUnlocked(state, bi)) continue;
          var bp = state.planters[bi];
          if (bp && bp.cropId && bp.growth < 100) {
            bp.growth = Math.min(100, bp.growth + 10);
            nudged += 1;
          }
        }
        addEngXp(state, 4, callbacks);
        return (nudged > 0 ? ('+10% growth on ' + nudged + ' bay' + (nudged === 1 ? '' : 's')) : '+10% warm airflow') + ' & +4 Eng XP';
      }
      if (moment.id === 'neighbor_drop') {
        var dm = getTrustStanding(state).dropMult || 1;
        var tGain = Math.max(2, Math.round(2 * dm));
        var gGain = Math.max(1, Math.round(1.5 * dm));
        var pGain = Math.max(2, Math.round(2 * dm));
        var sGain = Math.max(1, Math.round(1 * Math.min(2, dm)));
        state.resources.timber = (state.resources.timber || 0) + tGain;
        state.resources.glass = (state.resources.glass || 0) + gGain;
        state.resources.parts = (state.resources.parts || 0) + pGain;
        state.resources.solarCells = (state.resources.solarCells || 0) + sGain;
        var extraCell = (getUnlockStage(state) >= 2 || (state.engLevel || 1) >= 2) ? Math.max(1, Math.round(1 * dm)) : 0;
        if (extraCell > 0) state.resources.cells = (state.resources.cells || 0) + extraCell;
        addEngXp(state, 4, callbacks);
        return '+' + tGain + '🪵 +' + gGain + '🪟 +' + pGain + '⚙ +' + sGain + '☀️' + (extraCell > 0 ? (' +' + extraCell + '🔋') : '') + ' & +4 Eng XP';
      }
      if (moment.id === 'sunbeam_peak') {
        var bs = state.resources.solar || 0;
        state.resources.solar = clamp(bs + 15, 0, getMaxBattery(state));
        state.panelClarity = Math.min(100, (state.panelClarity || 0) + 8);
        addEngXp(state, 4, callbacks);
        return '+15 Wh ⚡ & +8% Glass Clean';
      }
      return '';
    }

    function resolveCareMoment() {
      if (!state.activeMoment || !state.activeMoment.id) return null;
      var moment = (Sunseed.CARE_MOMENTS || []).find(function (m) { return m.id === state.activeMoment.id; });
      state.activeMoment = null;
      state.momentTimer = 95 + Math.random() * 35;
      if (!moment) return null;
      var summary = applyCareMomentReward(moment);
      notifyUnlockStage();
      save();
      if (callbacks.onChange) callbacks.onChange('care_moment');
      return { moment: moment, summary: summary };
    }

    function waterPlanter(slotIdx) {
      if (!isBayUnlocked(state, slotIdx)) return false;
      var p = state.planters[slotIdx];
      if (!p || !p.cropId || p.moisture >= 99) return false;
      var wCost = getWaterCostPerTend(state);
      if ((state.resources.water || 0) + 1e-6 < wCost) return false;
      state.resources.water = Math.max(0, (state.resources.water || 0) - wCost);
      p.moisture = 100;
      state.stats.waters = (state.stats.waters || 0) + 1;
      addEngXp(state, 3, callbacks);
      notifyUnlockStage();
      if (callbacks.onChange) callbacks.onChange('water');
      return true;
    }

    function harvestPlanter(slotIdx) {
      if (!isBayUnlocked(state, slotIdx)) return null;
      var res = harvestSlotInternal(state, slotIdx, false, callbacks);
      if (res) {
        notifyUnlockStage();
        save();
        if (callbacks.onChange) callbacks.onChange('harvest');
      }
      return res;
    }

    function buyPlanterSlot() {
      if (isBuildKindQueued(state, 'bay')) return false;
      var cost = getNextPlanterCost(state);
      if (!cost || !canAfford(state, cost)) return false;
      spend(state, cost);
      var dur = Sunseed.BAY_BUILD_SEC || 8;
      state.buildQueue.push({
        id: 'bq_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
        kind: 'bay',
        targetId: 'sun_bay',
        tier: 0,
        label: 'Sunlit Bay #' + ((state.planterCount || 2) + 1),
        remaining: 1,
        totalQty: 1,
        elapsed: 0,
        duration: dur,
        unitCosts: [Object.assign({}, cost)]
      });
      save();
      if (callbacks.onChange) callbacks.onChange('planter_queue');
      return true;
    }

    function buyShadeBay() {
      if (isBuildKindQueued(state, 'shade_bay')) return false;
      var cost = getNextShadeBayCost(state);
      if (!cost || !canAfford(state, cost)) return false;
      spend(state, cost);
      var dur = Sunseed.SHADE_BAY_BUILD_SEC || 10;
      state.buildQueue.push({
        id: 'bq_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
        kind: 'shade_bay',
        targetId: 'shade_bay',
        tier: 0,
        label: 'Shaded Rack #' + ((state.shadeBayCount || 0) + 1),
        remaining: 1,
        totalQty: 1,
        elapsed: 0,
        duration: dur,
        unitCosts: [Object.assign({}, cost)]
      });
      save();
      if (callbacks.onChange) callbacks.onChange('shade_bay_queue');
      return true;
    }

    function craftRecycleMaterial(targetKey, countOpt) {
      var recipes = Sunseed.RECYCLE_RECIPES || {};
      var rec = recipes[targetKey];
      if (!rec) return null;
      var stage = getUnlockStage(state);
      var eng = state.engLevel || 1;
      if (stage < rec.unlockStage && eng < rec.unlockStage) return null;
      var avail = Math.floor(state.resources[rec.from] || 0);
      var maxCraft = Math.floor(avail / rec.ratio);
      if (maxCraft < 1) return null;
      var count = countOpt != null ? Math.min(maxCraft, Math.max(1, Math.floor(countOpt))) : 1;
      var spent = count * rec.ratio;
      state.resources[rec.from] = Math.max(0, (state.resources[rec.from] || 0) - spent);
      state.resources[targetKey] = (state.resources[targetKey] || 0) + count;
      addEngXp(state, 2 * count, callbacks);
      save();
      if (callbacks.onChange) callbacks.onChange('craft_recycle');
      return { from: rec.from, spent: spent, target: targetKey, gained: count };
    }

    function cancelBuildQueueItem(index) {
      if (!Array.isArray(state.buildQueue) || index < 0 || index >= state.buildQueue.length) return null;
      var job = state.buildQueue.splice(index, 1)[0];
      var refunded = {};
      var uCosts = Array.isArray(job.unitCosts) ? job.unitCosts : [];
      for (var i = 0; i < uCosts.length; i++) {
        var c = uCosts[i] || {};
        var ks = Object.keys(c);
        for (var j = 0; j < ks.length; j++) {
          var k = ks[j];
          state.resources[k] = (state.resources[k] || 0) + c[k];
          refunded[k] = (refunded[k] || 0) + c[k];
        }
      }
      if (job.kind === 'coop_craft' && state.coop && state.coop.phase === 'crafting') {
        state.coop.phase = 'ready';
        state.coop.elapsed = 0;
      }
      save();
      if (callbacks.onChange) callbacks.onChange('build_cancel');
      return { ok: true, label: job.label, kind: job.kind, refunded: refunded };
    }

    function prioritizeBuildQueueItem(index) {
      if (!Array.isArray(state.buildQueue) || index <= 0 || index >= state.buildQueue.length) return null;
      var job = state.buildQueue.splice(index, 1)[0];
      state.buildQueue.unshift(job);
      save();
      if (callbacks.onChange) callbacks.onChange('build_prioritize');
      return { ok: true, label: job.label, pausedLabel: state.buildQueue[1] ? state.buildQueue[1].label : null };
    }

    function startChore(type, opts) {
      if (state.activeChore) return false;
      var dur = CHORE_DURATIONS[type] || CHORE_DURATION;
      if (type === 'wipe_panels') {
        if ((state.lumenTier || 0) >= 4 || (state.panelClarity || 0) >= 99) return false;
        state.activeChore = { type: type, label: 'Rinsing Glass', icon: '🧹', elapsed: 0, duration: dur };
      } else if (type === 'crank_dynamo') {
        if ((state.resources.solar || 0) >= getMaxBattery(state) - 0.5) return false;
        state.activeChore = { type: type, label: 'Cranking Dynamo', icon: '⚡', elapsed: 0, duration: dur };
      } else if (type === 'salvage') {
        if ((state.scrapPool != null ? state.scrapPool : MAX_SCRAP_POOL) < 1) return false;
        state.activeChore = { type: type, label: 'Sorting Scrap', icon: '♻️', elapsed: 0, duration: dur };
      } else if (type === 'filter_water') {
        if ((state.resources.water || 0) >= getMaxWater(state) - 0.5) return false;
        state.activeChore = { type: type, label: 'Pumping Well', icon: '💧', elapsed: 0, duration: dur };
      } else if (type === 'water_bay') {
        var wIdx = opts && opts.slotIdx != null ? Number(opts.slotIdx) : -1;
        if (!isBayUnlocked(state, wIdx)) return false;
        var wp = state.planters[wIdx];
        if (!wp || !wp.cropId || wp.moisture >= 99) return false;
        if ((state.resources.water || 0) + 1e-6 < getWaterCostPerTend(state)) return false;
        state.activeChore = {
          type: 'water_bay',
          slotIdx: wIdx,
          label: 'Watering Bay #' + (wIdx < MAX_SUN_BAYS ? (wIdx + 1) : (wIdx - MAX_SUN_BAYS + 1)),
          icon: '💧',
          elapsed: 0,
          duration: CHORE_DURATIONS.water_bay
        };
      } else if (type === 'harvest_bay') {
        var hIdx = opts && opts.slotIdx != null ? Number(opts.slotIdx) : -1;
        if (!isBayUnlocked(state, hIdx)) return false;
        var hp = state.planters[hIdx];
        if (!hp || !hp.cropId || hp.growth < 100) return false;
        state.activeChore = {
          type: 'harvest_bay',
          slotIdx: hIdx,
          label: 'Harvesting Bay #' + (hIdx < MAX_SUN_BAYS ? (hIdx + 1) : (hIdx - MAX_SUN_BAYS + 1)),
          icon: '🌿',
          elapsed: 0,
          duration: CHORE_DURATIONS.harvest_bay
        };
      } else if (type === 'water_all') {
        var tendW = getWaterCostPerTend(state);
        var availW = state.resources.water || 0;
        var wSlots = [];
        for (var wi = 0; wi < MAX_PLANTERS; wi++) {
          if (!isBayUnlocked(state, wi)) continue;
          var pwi = state.planters[wi];
          if (pwi && pwi.cropId && pwi.moisture < 95 && availW + 1e-6 >= tendW) {
            wSlots.push(wi);
            availW -= tendW;
          }
        }
        if (wSlots.length === 0) return false;
        state.activeChore = {
          type: 'water_all',
          slots: wSlots,
          doneCount: 0,
          label: 'Watering ' + wSlots.length + ' Bays',
          icon: '💧',
          elapsed: 0,
          duration: Math.max(0.85, wSlots.length * (CHORE_DURATIONS.water_all_per_bay || 0.85))
        };
      } else if (type === 'harvest_all') {
        var hSlots = [];
        for (var hi = 0; hi < MAX_PLANTERS; hi++) {
          if (!isBayUnlocked(state, hi)) continue;
          var phi = state.planters[hi];
          if (phi && phi.cropId && phi.growth >= 100) hSlots.push(hi);
        }
        if (hSlots.length === 0) return false;
        state.activeChore = {
          type: 'harvest_all',
          slots: hSlots,
          doneCount: 0,
          totalBio: 0,
          totalCrop: 0,
          label: 'Harvesting ' + hSlots.length + ' Bays',
          icon: '🌿',
          elapsed: 0,
          duration: Math.max(0.85, hSlots.length * (CHORE_DURATIONS.harvest_all_per_bay || 0.85))
        };
      } else {
        return false;
      }
      if (callbacks.onChange) callbacks.onChange('chore');
      return true;
    }

    function cancelChore() {
      if (!state.activeChore) return false;
      state.activeChore = null;
      if (callbacks.onChange) callbacks.onChange('chore_cancel');
      return true;
    }

    function buyLumenTier() {
      if (isBuildKindQueued(state, 'lumen_tier')) return null;
      var next = getNextLumenTier(state);
      if (!next || (state.engLevel || 1) < (next.reqEngLevel || 1) || getTotalRestoredLandmarks(state) < (next.reqRestoredSites || 0) || !canAfford(state, next.cost)) return null;
      spend(state, next.cost);
      var dur = next.buildSec || 25;
      state.buildQueue.push({
        id: 'bq_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
        kind: 'lumen_tier',
        targetId: next.id,
        tier: next.tier,
        label: 'Lumen Stage ' + next.tier + ': ' + next.name,
        remaining: 1,
        totalQty: 1,
        elapsed: 0,
        duration: dur,
        unitCosts: [Object.assign({}, next.cost)]
      });
      save();
      if (callbacks.onChange) callbacks.onChange('lumen_tier_queue');
      return next;
    }

    function queueBuildBot(botId) {
      if (!isBotWorkshopUnlocked(state)) return { ok: false, reason: 'locked' };
      var def = Sunseed.getBotById ? Sunseed.getBotById(botId) : null;
      if (!def) return { ok: false, reason: 'unknown' };
      if (state.bots && state.bots[botId] && state.bots[botId].built) return { ok: false, reason: 'built' };
      if (def.reqRestored && getTotalRestoredLandmarks(state) < def.reqRestored) return { ok: false, reason: 'sites' };
      var already = (state.buildQueue || []).some(function (q) { return q.kind === 'bot_build' && q.targetId === botId; });
      if (already) return { ok: false, reason: 'queued' };
      var cost = def.buildCost || {};
      if (!canAfford(state, cost)) return { ok: false, reason: 'cost' };
      spend(state, cost);
      var dur = def.buildSec || 40;
      state.buildQueue.push({
        id: 'bq_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
        kind: 'bot_build',
        targetId: botId,
        label: def.icon + ' Assemble ' + def.name,
        remaining: 1,
        totalQty: 1,
        elapsed: 0,
        duration: dur,
        unitCosts: [Object.assign({}, cost)]
      });
      save();
      if (callbacks.onChange) callbacks.onChange('bot_build_queue');
      return { ok: true, bot: def, duration: dur };
    }

    function queueUpgradeBotModule(botId, slotId) {
      var def = Sunseed.getBotById ? Sunseed.getBotById(botId) : null;
      var bs = state.bots && state.bots[botId];
      if (!def || !bs || !bs.built) return { ok: false, reason: 'not_built' };
      var slot = Sunseed.getBotModuleSlot ? Sunseed.getBotModuleSlot(slotId) : null;
      if (!slot) return { ok: false, reason: 'slot' };
      var curTierNum = (bs.modules && bs.modules[slotId]) || 1;
      if (curTierNum >= 3) return { ok: false, reason: 'maxed' };
      var nextTierNum = curTierNum + 1;
      var curDef = Sunseed.getBotModuleTier(slotId, curTierNum);
      var nextDef = Sunseed.getBotModuleTier(slotId, nextTierNum);
      if (!nextDef) return { ok: false, reason: 'missing' };
      var targetKey = botId + ':' + slotId;
      var already = (state.buildQueue || []).some(function (q) { return q.kind === 'bot_module' && q.targetId === targetKey; });
      if (already) return { ok: false, reason: 'queued' };
      if (slotId === 'compute') {
        var deltaRam = (nextDef.ramGb || 0) - (curDef ? (curDef.ramGb || 0) : 0);
        var ram = getClusterRamStatus(state);
        if (deltaRam > 0 && bs.active !== false && ram.freeGb < deltaRam) {
          return { ok: false, reason: 'ram', needGb: deltaRam, freeGb: ram.freeGb };
        }
      }
      var cost = nextDef.cost || {};
      if (!canAfford(state, cost)) return { ok: false, reason: 'cost' };
      spend(state, cost);
      var dur = nextDef.buildSec || 18;
      state.buildQueue.push({
        id: 'bq_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
        kind: 'bot_module',
        targetId: targetKey,
        botId: botId,
        slotId: slotId,
        nextTier: nextTierNum,
        label: def.icon + ' ' + def.name + ' · ' + slot.name + ' T' + nextTierNum,
        remaining: 1,
        totalQty: 1,
        elapsed: 0,
        duration: dur,
        unitCosts: [Object.assign({}, cost)]
      });
      save();
      if (callbacks.onChange) callbacks.onChange('bot_module_queue');
      return { ok: true, bot: def, slot: slot, tier: nextDef, duration: dur };
    }

    function setBotActive(botId, active) {
      var def = Sunseed.getBotById ? Sunseed.getBotById(botId) : null;
      var bs = state.bots && state.bots[botId];
      if (!def || !bs || !bs.built) return false;
      bs.active = Boolean(active);
      if (botId === 'scrap_sorter') state.autoSortEnabled = Boolean(active);
      if (bs.active && def.scope === 'community' && !isBotWelcomed(state, botId)) {
        addJournal(state, 'Down the Lane', 'lumen', 'Sent ' + def.name + ' out before neighbors fully warmed up—keeping an eye on Standing (♡).');
        state.botPushbackTimer = Math.min(state.botPushbackTimer || 25, 22);
      } else if (!bs.active && def.scope === 'community') {
        addJournal(state, 'Bot Workshop', 'you', 'Recalled ' + def.name + ' back to Elena’s yard.');
      }
      save();
      if (callbacks.onChange) callbacks.onChange('bot_toggle');
      return true;
    }

    function setLumenMode(modeId) {
      if (['sun_track', 'soil_model', 'telemetry'].indexOf(modeId) < 0) return false;
      state.lumenMode = modeId;
      save();
      if (callbacks.onChange) callbacks.onChange('mode');
      return true;
    }

    function resolveSiteFinding(choiceIndex) {
      if (isAllSitesMapped(state) || state.scanProgress < 100) return null;
      var finding = getCurrentFinding(state);
      if (!finding || !finding.choices || !finding.choices[choiceIndex]) return null;
      var ch = finding.choices[choiceIndex];
      var bf = ch.buff || {};
      var fb = state.findingBuffs || createDefaultFindingBuffs();
      if (bf.solarMult) fb.solarMult *= bf.solarMult;
      if (bf.bioMult) fb.bioMult *= bf.bioMult;
      if (bf.trustMult) fb.trustMult *= bf.trustMult;
      if (bf.scrubMult) fb.scrubMult *= bf.scrubMult;
      if (bf.unitMult) {
        var uks = Object.keys(bf.unitMult);
        for (var i = 0; i < uks.length; i++) {
          var uid = uks[i];
          fb.unitMult[uid] = (fb.unitMult[uid] || 1) * bf.unitMult[uid];
        }
      }
      state.findingBuffs = fb;
      state.mappedSites[finding.id] = true;
      state.scanIndex = (state.scanIndex || 0) + 1;
      state.scanProgress = 0;
      state.insightsApplied = (state.insightsApplied || 0) + 1;
      state.stats.scansApplied = (state.stats.scansApplied || 0) + 1;

      addJournal(state, 'Site Discovery · ' + finding.title, 'lumen', ch.journal);
      checkStoryTriggers(state, callbacks);
      save();
      if (callbacks.onChange) callbacks.onChange('scan');
      return { finding: finding, choice: ch };
    }

    function buyUnit(unitId, qtyMode) {
      var u = Sunseed.UNITS.find(function (x) { return x.id === unitId; });
      if (!u || !isUnitUnlocked(state, u)) return { ok: false, qty: 0 };

      var effMax = getUnitMaxCap(state, u);
      var cap = effMax > 0 ? Math.max(0, effMax - ((state.units[unitId] || 0) + getQueuedUnitCount(state, unitId))) : Infinity;
      if (cap <= 0) return { ok: false, qty: 0 };

      var qty = 1;
      if (qtyMode === 'max') {
        qty = getMaxAffordable(state, unitId);
        if (qty <= 0) return { ok: false, qty: 0 };
      } else {
        qty = Math.min(cap, Math.max(1, parseInt(qtyMode, 10) || 1));
      }
      var breakdown = getUnitBulkCostBreakdown(state, unitId, qty);
      if (!canAfford(state, breakdown.total)) return { ok: false, qty: 0 };

      spend(state, breakdown.total);
      var dur = u.buildSec || 8;
      state.buildQueue.push({
        id: 'bq_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
        kind: 'unit',
        targetId: unitId,
        tier: 0,
        label: u.name,
        remaining: qty,
        totalQty: qty,
        elapsed: 0,
        duration: dur,
        unitCosts: breakdown.unitCosts
      });
      save();
      if (callbacks.onChange) callbacks.onChange('buy_queue');
      return { ok: true, qty: qty, queued: true, duration: dur };
    }

    function buyUpgrade(upgradeId) {
      return Boolean(startResearch('upgrade', upgradeId));
    }

    function buyPerk(perkId) {
      var cost = getPerkCost(state, perkId);
      if (!isFinite(cost) || state.harmonySeeds < cost) return false;
      state.harmonySeeds -= cost;
      state.perks[perkId] = getPerkLevel(state, perkId) + 1;
      save();
      if (callbacks.onChange) callbacks.onChange('perk');
      return true;
    }

    function resolveMilestone(milestoneId, choiceIndex) {
      var ms = Sunseed.getMilestoneById(milestoneId);
      if (!ms) return null;
      var choice = ms.choices[choiceIndex];
      if (!choice) return null;

      var mKey = ms.id + '_s' + state.season;
      state.seenMilestones[mKey] = true;
      if (state.activeMilestoneId === ms.id) state.activeMilestoneId = null;

      var bf = choice.buff || {};
      if (bf.solarMult) state.storyBuffs.solarMult *= bf.solarMult;
      if (bf.bioMult) state.storyBuffs.bioMult *= bf.bioMult;
      if (bf.trustMult) state.storyBuffs.trustMult *= bf.trustMult;
      if (bf.scrubMult) state.storyBuffs.scrubMult *= bf.scrubMult;
      if (bf.bonusSeeds) state.pendingBonusSeeds += bf.bonusSeeds;

      addJournal(state, ms.title, 'neighbor', choice.journal);
      save();
      if (callbacks.onChange) callbacks.onChange('milestone');
      return choice;
    }

    function skipTutorial() {
      state.tutorialDone = true;
      save();
      if (callbacks.onChange) callbacks.onChange('tutorial_skip');
    }

    function completeIntro() {
      state.introComplete = true;
      state.profile.created = true;
      if (state.journal.length === 0) seedIntroJournal(state);
      save();
      if (callbacks.onChange) callbacks.onChange('intro');
    }

    function markChatSeen(chatId, choiceObj) {
      var isFirst = !state.seenChats[chatId];
      state.seenChats[chatId] = true;
      if (isFirst && choiceObj && choiceObj.reward) {
        var r = choiceObj.reward;
        if (r.solar) state.resources.solar = clamp((state.resources.solar || 0) + r.solar, 0, getMaxBattery(state));
        if (r.bio) state.resources.bio += r.bio;
        if (r.parts) state.resources.parts += r.parts;
        if (r.credits) state.resources.credits = (state.resources.credits || 0) + r.credits;
        if (r.trust) state.resources.trust += r.trust;
        if (r.engXp) addEngXp(state, r.engXp, callbacks);
      }
      if (choiceObj && choiceObj.journal) {
        addJournal(state, 'Workbench Chat', 'lumen', choiceObj.journal);
      }
      checkCommunityWelcomes(state, callbacks);
      save();
      if (callbacks.onChange) callbacks.onChange('chat');
      return isFirst;
    }

    function markLetterRead(letterObj) {
      if (!letterObj || !letterObj.id) return false;
      if (!state.readLetters) state.readLetters = {};
      var isFirst = !state.readLetters[letterObj.id];
      state.readLetters[letterObj.id] = true;
      if (isFirst && letterObj.reward) {
        var lr = letterObj.reward;
        if (lr.trust) state.resources.trust += lr.trust;
        if (lr.credits) state.resources.credits = (state.resources.credits || 0) + lr.credits;
        if (lr.bio) state.resources.bio += lr.bio;
        if (lr.parts) state.resources.parts += lr.parts;
      }
      if (isFirst && letterObj.journal) {
        addJournal(state, 'Letter · ' + (letterObj.title || 'Elena'), 'inventor', letterObj.journal);
      }
      checkCommunityWelcomes(state, callbacks);
      save();
      if (callbacks.onChange) callbacks.onChange('letter');
      return isFirst;
    }

    function getPendingElenaLetter() {
      var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);
      var progress = Math.max(0, Math.min(1, state.scrubbed / goal));
      return Sunseed.getNextUnreadLetter ? Sunseed.getNextUnreadLetter(state, progress) : null;
    }

    function updateProfile(profileData) {
      state.profile = {
        created: true,
        name: String(profileData.name || '').trim().slice(0, 24),
        gender: profileData.gender || 'nonbinary',
        pronounKey: profileData.pronounKey || 'they',
        customPronouns: {
          subj: String((profileData.customPronouns && profileData.customPronouns.subj) || 'ze').trim().slice(0, 16),
          obj: String((profileData.customPronouns && profileData.customPronouns.obj) || 'hir').trim().slice(0, 16),
          poss: String((profileData.customPronouns && profileData.customPronouns.poss) || 'hir').trim().slice(0, 16),
          possInd: String((profileData.customPronouns && profileData.customPronouns.possInd) || 'hirs').trim().slice(0, 16),
          refl: String((profileData.customPronouns && profileData.customPronouns.refl) || 'hirself').trim().slice(0, 20),
          plural: Boolean(profileData.customPronouns && profileData.customPronouns.plural)
        }
      };
      save();
      if (callbacks.onChange) callbacks.onChange('profile');
    }

    function getPendingSeeds() {
      return Sunseed.getBiomeSeedReward(state.biomeIndex, state.season) + (state.pendingBonusSeeds || 0);
    }

    function startHotspotScan(landmarkId) {
      if (state.activeHotspotScan || state.lumenNapping || !hasFreeLumenTaskSlot(state)) return null;
      var status = getValleyLandmarksStatus(state);
      var target = landmarkId
        ? status.items.find(function (it) { return it.landmark.id === landmarkId; })
        : status.active;
      if (!target || target.scanned || target.restored) return null;
      var cfg = Sunseed.HOTSPOT_SCAN_CONFIG || { scanSec: 12, scanPowerDrawW: 1.0 };
      if (!canPowerAiLabDraw(cfg.scanPowerDrawW)) return null;
      state.activeHotspotScan = {
        landmarkId: target.landmark.id,
        elapsed: 0,
        duration: cfg.scanSec || 12
      };
      save();
      if (callbacks.onChange) callbacks.onChange('hotspot_scan_start');
      return { landmark: target.landmark, drawW: cfg.scanPowerDrawW, duration: cfg.scanSec || 12 };
    }

    function cancelHotspotScan() {
      if (!state.activeHotspotScan) return false;
      state.activeHotspotScan = null;
      save();
      if (callbacks.onChange) callbacks.onChange('hotspot_scan_cancel');
      return true;
    }

    function installSiteSetupStep(landmarkId, stepId) {
      var status = getValleyLandmarksStatus(state);
      var target = landmarkId
        ? status.items.find(function (it) { return it.landmark.id === landmarkId; })
        : status.active;
      if (!target || target.restored || !target.scanned) return null;
      var found = (target.setupSteps || []).find(function (s) { return s.step.id === stepId; });
      if (!found || found.done || found.isQueued || !found.canAfford) return null;
      var costCopy = Object.assign({}, found.step.cost || {});
      spend(state, costCopy);
      var dur = found.buildSec || (8 + (target.landmark.order || 1) * 2);
      var qJob = {
        id: 'bq_site_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
        kind: 'site_setup',
        targetId: target.landmark.id + ':' + found.step.id,
        landmarkId: target.landmark.id,
        stepId: found.step.id,
        tier: 0,
        icon: found.step.icon || '🛠',
        label: found.step.label,
        remaining: 1,
        totalQty: 1,
        elapsed: 0,
        duration: dur,
        unitCosts: [costCopy]
      };
      state.buildQueue.push(qJob);
      var qIdx = state.buildQueue.length - 1;
      var botSlots = getBuilderBotCount(state);
      save();
      if (callbacks.onChange) callbacks.onChange('site_setup_start');
      return {
        landmark: target.landmark,
        step: found.step,
        duration: dur,
        queueIndex: qIdx,
        queuedBehind: qIdx > botSlots
      };
    }

    function cancelSiteInstall(landmarkId, stepId) {
      var q = state.buildQueue || [];
      for (var i = 0; i < q.length; i++) {
        if (q[i] && q[i].kind === 'site_setup') {
          if ((!landmarkId || q[i].landmarkId === landmarkId) && (!stepId || q[i].stepId === stepId)) {
            return Boolean(cancelBuildQueueItem(i));
          }
        }
      }
      return false;
    }

    function cancelAiTask(kind, id) {
      if (kind === 'research' && id) {
        var parts = String(id).split(':');
        if (parts.length >= 2) return toggleResearchPause(parts[0], parts.slice(1).join(':'));
      } else if (kind === 'coop_analyze') {
        return cancelCoopAnalyze();
      } else if (kind === 'hotspot_scan') {
        return cancelHotspotScan();
      } else if (kind === 'training') {
        return cancelModelTraining();
      } else if (kind === 'codesign') {
        return cancelCodesignSprint();
      } else if (kind === 'coding') {
        return cancelAgenticCoding();
      }
      return false;
    }

    function getWorkshopActivityStatus() {
      var rates = computeRates(state);
      var buildSpd = getBuildSpeedMult(state);
      var q = state.buildQueue || [];
      var botSlots = getBuilderBotCount(state);
      var botsPaused = Boolean(rates.ecoActive || rates.aiLabPowerPaused);
      var chore = state.activeChore || null;
      var handsJob = q[0] || null;
      var botJobs = [];
      for (var bi = 1; bi <= botSlots && bi < q.length; bi++) {
        var bj = q[bi];
        botJobs.push({
          queueIndex: bi,
          job: bj,
          pct: Math.min(100, Math.round(((bj.elapsed || 0) / Math.max(1, bj.duration || 1)) * 100)),
          leftSec: Math.max(1, Math.ceil(((bj.duration || 1) - (bj.elapsed || 0)) / buildSpd)),
          paused: botsPaused
        });
      }
      var waitingJobs = [];
      for (var wi = 1 + botSlots; wi < q.length; wi++) {
        var wj = q[wi];
        waitingJobs.push({
          queueIndex: wi,
          job: wj,
          pct: Math.min(100, Math.round(((wj.elapsed || 0) / Math.max(1, wj.duration || 1)) * 100)),
          leftSec: Math.max(1, Math.ceil(((wj.duration || 1) - (wj.elapsed || 0)) / buildSpd))
        });
      }

      var aiTasks = getActiveAiTasks(state);
      var aiCap = getLumenTaskCapacity(state);
      var aiSpdTrain = getTrainingSpeedMult(state);
      var aiSpdRes = getLumenResearchSpeedMult(state);
      var aiList = aiTasks.map(function (t) {
        var spd = t.kind === 'research' ? aiSpdRes : (t.kind === 'coop_analyze' ? (rates.gridThrottle || 1) : aiSpdTrain);
        var left = Math.max(1, Math.ceil(((t.duration || 1) - (t.elapsed || 0)) / Math.max(0.25, spd)));
        var pausedReason = rates.ecoActive ? 'Eco Mode' : (state.lumenNapping ? 'Sun-Nap' : (rates.aiLabPowerPaused && t.kind !== 'research' && t.kind !== 'coop_analyze' ? 'Battery empty' : ''));
        return Object.assign({}, t, { leftSec: left, pausedReason: pausedReason });
      });

      var tier = state.lumenTier || 0;
      var hasSorter = hasMagneticSorter(state);
      var autoItems = [
        { id: 'water', icon: '💧', label: 'Water', unlocked: tier >= 2, active: tier >= 2 && state.autoWaterEnabled !== false && !rates.ecoActive && !state.lumenNapping },
        { id: 'harvest', icon: '🌿', label: 'Harvest', unlocked: tier >= 3, active: tier >= 3 && state.autoHarvestEnabled !== false && !rates.ecoActive && !state.lumenNapping },
        { id: 'sort', icon: '🧲', label: 'Sort', unlocked: hasSorter, active: hasSorter && state.autoSortEnabled !== false && !rates.ecoActive && !state.lumenNapping },
        { id: 'glass', icon: '🌧', label: 'Glass', unlocked: tier >= 4, active: tier >= 4 }
      ];
      var unlockedAuto = autoItems.filter(function (a) { return a.unlocked; }).length;
      var activeAuto = autoItems.filter(function (a) { return a.active; }).length;

      return {
        hands: {
          chore: chore ? {
            type: chore.type,
            icon: chore.icon || '🛠',
            label: chore.label || 'Working',
            pct: Math.min(100, Math.round(((chore.elapsed || 0) / Math.max(0.1, chore.duration || 1)) * 100)),
            leftSec: Math.max(0.1, Math.round(((chore.duration || 1) - (chore.elapsed || 0)) * 10) / 10)
          } : null,
          job: handsJob ? {
            queueIndex: 0,
            job: handsJob,
            pct: Math.min(100, Math.round(((handsJob.elapsed || 0) / Math.max(1, handsJob.duration || 1)) * 100)),
            leftSec: Math.max(1, Math.ceil(((handsJob.duration || 1) - (handsJob.elapsed || 0)) / buildSpd)),
            pausedByChore: Boolean(chore)
          } : null,
          waitingJobs: waitingJobs
        },
        builders: {
          capacity: botSlots,
          activeCount: botJobs.length,
          paused: botsPaused,
          jobs: botJobs
        },
        ai: {
          capacity: aiCap,
          activeCount: aiList.length,
          tasks: aiList,
          ecoActive: rates.ecoActive,
          napping: Boolean(state.lumenNapping)
        },
        autoChores: {
          unlockedCount: unlockedAuto,
          activeCount: activeAuto,
          total: 4,
          items: autoItems
        },
        printer: state.printerUnlocked && state.activePrint ? {
          design: getPrinterDesignById(state.activePrint.designId),
          pct: Math.min(100, Math.round(((state.activePrint.elapsed || 0) / Math.max(1, state.activePrint.duration || 1)) * 100)),
          leftSec: Math.max(1, Math.ceil((state.activePrint.duration || 1) - (state.activePrint.elapsed || 0)))
        } : null
      };
    }

    function restoreLandmark(landmarkId) {
      var status = getValleyLandmarksStatus(state);
      var target = landmarkId
        ? status.items.find(function (it) { return it.landmark.id === landmarkId; })
        : status.active;
      if (!target || !target.readyToRestore || target.restored) return null;
      var lm = target.landmark;
      if (!state.restoredLandmarks) state.restoredLandmarks = {};
      if (!state.scannedLandmarks) state.scannedLandmarks = {};
      state.restoredLandmarks[lm.id] = true;
      state.scannedLandmarks[lm.id] = true;
      if (state.activeHotspotScan && state.activeHotspotScan.landmarkId === lm.id) {
        state.activeHotspotScan = null;
      }
      var rw = lm.reward || {};
      if (rw.trust) state.resources.trust = (state.resources.trust || 0) + rw.trust;
      if (rw.credits) state.resources.credits = (state.resources.credits || 0) + rw.credits;
      addEngXp(state, 18, callbacks);
      addJournal(state, lm.name, 'lumen', lm.celebrate + ' (' + lm.perkLabel + ')');
      save();
      if (callbacks.onChange) callbacks.onChange('landmark_restored');
      return { landmark: lm, reward: rw };
    }

    function claimMissionChapter(chapterId) {
      var status = getElenaMissionStatus(state);
      var target = chapterId
        ? status.chapters.find(function (c) { return c.chapter.id === chapterId; })
        : status.active;
      if (!target || !target.canClaim) return null;
      var ch = target.chapter;
      if (!state.claimedChapters) state.claimedChapters = {};
      state.claimedChapters[ch.id] = true;
      var rw = ch.reward || {};
      if (rw.trust) state.resources.trust = (state.resources.trust || 0) + rw.trust;
      if (rw.credits) state.resources.credits = (state.resources.credits || 0) + rw.credits;
      if (rw.engXp) addEngXp(state, rw.engXp, callbacks);
      if (rw.harmonySeeds) {
        state.harmonySeeds = (state.harmonySeeds || 0) + rw.harmonySeeds;
        state.totalHarmonyEarned = (state.totalHarmonyEarned || 0) + rw.harmonySeeds;
      }
      addJournal(state, ch.title, 'inventor', ch.journal);
      save();
      if (callbacks.onChange) callbacks.onChange('chapter_claimed');
      return { chapter: ch, reward: rw };
    }

    function canJourney() {
      return state.scrubbed >= Sunseed.getBiomeGoal(state.biomeIndex, state.season);
    }

    function journeyOnward() {
      if (!canJourney()) return null;
      var prevBiome = Sunseed.getBiome(state.biomeIndex);
      var reward = getPendingSeeds();

      state.harmonySeeds += reward;
      state.totalHarmonyEarned += reward;
      state.pendingBonusSeeds = 0;
      state.stats.journeys += 1;

      var nextIndex = (state.biomeIndex + 1) % Sunseed.BIOMES.length;
      if (nextIndex === 0) state.season += 1;
      state.biomeIndex = nextIndex;
      var nextBiome = Sunseed.getBiome(state.biomeIndex);

      var memLvl = getPerkLevel(state, 'memory_core');
      state.weatherTime = 0;
      state.units = createEmptyUnits();
      state.completedCoopIds = state.completedCoopIds || {};
      state.resources = {
        solar: 60 + memLvl * 60,
        water: 80,
        bio: memLvl * 20,
        sprouts: 0,
        algae: 0,
        biochar: 0,
        timber: 6 + memLvl * 10,
        glass: 5 + memLvl * 8,
        parts: 6 + memLvl * 12,
        solarCells: 2 + memLvl * 2,
        cells: 0,
        electronics: 0,
        circuits: 0,
        credits: 0,
        trust: 0
      };
      state.activeMoment = null;
      state.momentTimer = 55;
      state.buildQueue = [];
      state.resources.solar = clamp(state.resources.solar, 0, getMaxBattery(state));
      state.lumenBattery = 100;
      state.lumenNapping = false;
      state.scrubbed = 0;
      state.panelClarity = 20;
      state.scrapPool = MAX_SCRAP_POOL;
      state.lumenTier = 0;
      state.lumenTierV2 = true;
      state.bots = {};
      state.botPushbackTimer = 25;
      state.planterCount = 2;
      state.shadeBayCount = isCropUnlocked(state, 'mycelium') ? 2 : 0;
      state.planters = createStarterPlanters();
      if (state.shadeBayCount >= 2) {
        state.planters[MAX_SUN_BAYS] = { cropId: 'mycelium', growth: 0, moisture: 100 };
        state.planters[MAX_SUN_BAYS + 1] = { cropId: 'mycelium', growth: 0, moisture: 100 };
      }
      state.unlockStageNotified = 4;
      state.activeChore = null;
      state.coop = { projectId: null, phase: 'idle', elapsed: 0, duration: 0, choiceIndex: null, cooldown: 0 };
      state.coopBuffs = { solarMult: 1, bioMult: 1, trustMult: 1, scrubMult: 1, powerUseMult: 1, planterYieldMult: 1, salvageMult: 1 };
      state.printedCounts = {};
      state.activePrint = null;
      state.activeResearchList = [];
      state.activeTraining = null;
      state.activeCoding = null;
      state.activeHotspotScan = null;
      state.activeSiteInstall = null;
      state.scannedLandmarks = {};
      state.restoredLandmarks = {};
      state.installedSiteSteps = {};
      state.codesign = { phase: 'idle', sprintId: null, elapsed: 0, duration: 0, isRetune: false };
      state.activeTuning = null;
      trimLoadedModelsToCapacity(state);
      state.scanProgress = 0;
      state.scanIndex = 0;
      state.mappedSites = {};
      state.findingBuffs = createDefaultFindingBuffs();
      state.insightsApplied = 0;
      state.welcomedUnits = {};
      state.upgrades = {};
      state.storyBuffs = { solarMult: 1, bioMult: 1, trustMult: 1, scrubMult: 1 };
      state.activeMilestoneId = null;
      state.biomeAnnouncedComplete = false;

      addJournal(
        state,
        'Lumen',
        'lumen',
        prevBiome.name + ' is breathing clearly (+' + reward + ' Harmony Seeds). Opening our notes onto ' + nextBiome.name + '.'
      );
      save();
      if (callbacks.onChange) callbacks.onChange('journey');
      return { reward: reward, prevBiome: prevBiome, nextBiome: nextBiome, season: state.season };
    }

    return {
      getState: function () { return state; },
      setCallbacks: function (cbs) { callbacks = Object.assign(callbacks, cbs); },
      computeModifiers: function () { return computeModifiers(state); },
      computeRates: function () { return computeRates(state); },
      getUnitBulkCost: function (unitId, qty) { return getUnitBulkCost(state, unitId, qty); },
      getMaxAffordable: function (unitId) { return getMaxAffordable(state, unitId); },
      canAfford: function (costObj) { return canAfford(state, costObj); },
      getPerkLevel: function (perkId) { return getPerkLevel(state, perkId); },
      getPerkCost: function (perkId) { return getPerkCost(state, perkId); },
      getClarityMult: function () { return getClarityMult((state.lumenTier || 0) >= 4 ? 100 : state.panelClarity); },
      getGlassSunMult: function () { return getGlassSunMult((state.lumenTier || 0) >= 4 ? 100 : state.panelClarity); },
      getMaxBattery: function () { return getMaxBattery(state); },
      getMaxWater: function () { return getMaxWater(state); },
      getWaterRefillPerMin: function () { return getWaterRefillPerSec(state) * 60; },
      getWaterCostPerTend: function () { return getWaterCostPerTend(state); },
      resolveCareMoment: resolveCareMoment,
      getWeatherInfo: function () { return getWeatherInfo(state); },
      getTrustStanding: function () { return getTrustStanding(state); },
      getCoopMaterialCost: function (k) { return getCoopMaterialCost(state, k); },
      canSharePorchBasket: canSharePorchBasket,
      sharePorchBasket: sharePorchBasket,
      getSootRatePerMin: function () { return getSootRatePerSec(state) * 60; },
      getScrapHaulInfo: function () { return getScrapHaulInfo(state); },
      getScrapRefillPerMin: function () { return getScrapRefillPerSec(state) * 60; },
      getBuildSpeedMult: function () { return getBuildSpeedMult(state); },
      getQueuedUnitCount: function (unitId) { return getQueuedUnitCount(state, unitId); },
      isBuildKindQueued: function (kind) { return isBuildKindQueued(state, kind); },
      craftRecycleMaterial: craftRecycleMaterial,
      cancelBuildQueueItem: cancelBuildQueueItem,
      prioritizeBuildQueueItem: prioritizeBuildQueueItem,
      getBuilderBotCount: function () { return getBuilderBotCount(state); },
      hasMagneticSorter: function () { return hasMagneticSorter(state); },
      getPhysicalBuildSlotCount: function () { return getPhysicalBuildSlotCount(state); },
      getActiveAiTasks: function () { return getActiveAiTasks(state); },
      getWorkshopActivityStatus: getWorkshopActivityStatus,
      cancelAiTask: cancelAiTask,
      cancelChore: cancelChore,
      cancelCoopAnalyze: cancelCoopAnalyze,
      setAutoSortEnabled: setAutoSortEnabled,
      getLumenBatteryRates: function () { return getLumenBatteryRates(state); },
      getPowerDiagnosis: function () { return getPowerDiagnosis(state); },
      getLumenTaskCapacity: function () { return getLumenTaskCapacity(state); },
      getLumenActiveTaskCount: function () { return getLumenActiveTaskCount(state); },
      getIdleWorkerCount: function () { return getIdleWorkerCount(state); },
      getActiveResearchList: function () { return getActiveResearchList(state); },
      isResearchInProgress: isResearchInProgress,
      hasFreeLumenTaskSlot: function () { return hasFreeLumenTaskSlot(state); },
      getLumenResearchSpeedMult: function () { return getLumenResearchSpeedMult(state); },
      startResearch: startResearch,
      toggleResearchPause: toggleResearchPause,
      setIdleWorkerPolicy: setIdleWorkerPolicy,
      getMiniModelXpNeeded: getMiniModelXpNeeded,
      getMiniModelTrainSec: getMiniModelTrainSec,
      getMiniModelHardwareStatus: function () { return getMiniModelHardwareStatus(state); },
      getTrainingSpeedMult: function () { return getTrainingSpeedMult(state); },
      getCodingSpeedMult: function () { return getCodingSpeedMult(state); },
      getClusterRamStatus: function () { return getClusterRamStatus(state); },
      getValleyLandmarksStatus: function () { return getValleyLandmarksStatus(state); },
      getOpenedValleySiteCount: function () { return getOpenedValleySiteCount(state); },
      getUnitMaxCap: function (unitOrId) {
        var u = typeof unitOrId === 'string' ? Sunseed.UNITS.find(function (x) { return x.id === unitOrId; }) : unitOrId;
        return getUnitMaxCap(state, u);
      },
      getValleyWhoIsHelping: function () { return getValleyWhoIsHelping(state); },
      getElenaMissionStatus: function () { return getElenaMissionStatus(state); },
      startHotspotScan: startHotspotScan,
      cancelHotspotScan: cancelHotspotScan,
      installSiteSetupStep: installSiteSetupStep,
      cancelSiteInstall: cancelSiteInstall,
      restoreLandmark: restoreLandmark,
      claimMissionChapter: claimMissionChapter,
      toggleModelLoaded: toggleModelLoaded,
      isSoftwareSpecUnlocked: isSoftwareSpecUnlocked,
      getSoftwareCatalogStatus: getSoftwareCatalogStatus,
      startAgenticCoding: startAgenticCoding,
      cancelAgenticCoding: cancelAgenticCoding,
      pickCodingReviewChoice: pickCodingReviewChoice,
      canPowerAiLabDraw: canPowerAiLabDraw,
      getCodesignSprintById: getCodesignSprintById,
      startModelTraining: startModelTraining,
      cancelModelTraining: cancelModelTraining,
      startCodesignSprint: startCodesignSprint,
      cancelCodesignSprint: cancelCodesignSprint,
      getEligibleCodesignSprints: getEligibleCodesignSprints,
      getFieldTuningStatus: getFieldTuningStatus,
      getPermanentTuningTotals: getPermanentTuningTotals,
      pickCodesignChoice: pickCodesignChoice,
      getEngXpForNext: function (lv) { return getEngXpForNext(lv != null ? lv : state.engLevel); },
      getUnlockedCoopProjects: function () { return getUnlockedCoopProjects(state); },
      getCoopCraftCost: function (id) { return getCoopCraftCost(state, id); },
      getCoopProjectById: getCoopProjectById,
      startCoopAnalyze: startCoopAnalyze,
      startCoopAssemble: startCoopAssemble,
      cancelCoopReady: cancelCoopReady,
      chooseCoopDesign: chooseCoopDesign,
      getPrinterDesignCost: function (id) { return getPrinterDesignCost(state, id); },
      isPrinterDesignUnlocked: function (d) { return isPrinterDesignUnlocked(state, d); },
      startPrint: startPrint,
      setAutoWaterEnabled: setAutoWaterEnabled,
      setAutoHarvestEnabled: setAutoHarvestEnabled,
      setEcoMode: setEcoMode,
      setAutoEcoNight: setAutoEcoNight,
      getCurrentFinding: function () { return getCurrentFinding(state); },
      isAllSitesMapped: function () { return isAllSitesMapped(state); },
      isScanReady: function () { return !isAllSitesMapped(state) && state.scanProgress >= 100; },
      getNextPlanterCost: function () { return getNextPlanterCost(state); },
      getNextShadeBayCost: function () { return getNextShadeBayCost(state); },
      getBayZone: getBayZone,
      isBayUnlocked: function (idx) { return isBayUnlocked(state, idx); },
      getNextLumenTier: function () { return getNextLumenTier(state); },
      getTutorialStep: function () { return getTutorialStep(state); },
      skipTutorial: skipTutorial,
      getNextStepHint: function () { return getNextStepHint(state); },
      getUnlockStage: function () { return getUnlockStage(state); },
      isCropUnlocked: function (cropId) { return isCropUnlocked(state, cropId); },
      getNextCropUnlock: function () { return getNextCropUnlock(state); },
      isUnitWelcomed: function (unit) { return isUnitWelcomed(state, unit); },
      isUnitPreviewVisible: function (unit) { return isUnitPreviewVisible(state, unit); },
      isUnitUnlocked: function (unit) { return isUnitUnlocked(state, unit); },
      isUpgradeUnlocked: function (up) { return isUpgradeUnlocked(state, up); },
      getPendingSeeds: getPendingSeeds,
      canJourney: canJourney,
      tick: tick,
      plantCrop: plantCrop,
      unlockCropBlueprint: unlockCropBlueprint,
      processCrop: processCrop,
      barterCropForCredits: barterCropForCredits,
      buyCoopMaterial: buyCoopMaterial,
      setAutoProcessCrops: setAutoProcessCrops,
      chargeLumenFromGrid: chargeLumenFromGrid,
      waterPlanter: waterPlanter,
      harvestPlanter: harvestPlanter,
      buyPlanterSlot: buyPlanterSlot,
      buyShadeBay: buyShadeBay,
      startChore: startChore,
      buyLumenTier: buyLumenTier,
      getTotalRestoredLandmarks: function () { return getTotalRestoredLandmarks(state); },
      isBotWorkshopUnlocked: function () { return isBotWorkshopUnlocked(state); },
      getBotWorkshopStatus: function () { return getBotWorkshopStatus(state); },
      getBotStats: function (botId) { return getBotStats(state, botId); },
      queueBuildBot: queueBuildBot,
      queueUpgradeBotModule: queueUpgradeBotModule,
      setBotActive: setBotActive,
      setLumenMode: setLumenMode,
      resolveSiteFinding: resolveSiteFinding,
      buyUnit: buyUnit,
      buyUpgrade: buyUpgrade,
      buyPerk: buyPerk,
      resolveMilestone: resolveMilestone,
      completeIntro: completeIntro,
      markChatSeen: markChatSeen,
      markLetterRead: markLetterRead,
      getPendingElenaLetter: getPendingElenaLetter,
      journeyOnward: journeyOnward,
      updateProfile: updateProfile,
      applyOfflineProgress: applyOfflineProgress,
      save: save,
      load: load,
      exportSave: exportSave,
      importSave: importSave,
      hardReset: hardReset
    };
  }

  Sunseed.VERSION = '0.1.0-alpha';
  Sunseed.SAVE_KEY = SAVE_KEY;
  Sunseed.MAX_OFFLINE_SEC = MAX_OFFLINE_SEC;
  Sunseed.MAX_SUN_BAYS = MAX_SUN_BAYS;
  Sunseed.MAX_SHADE_BAYS = MAX_SHADE_BAYS;
  Sunseed.MAX_PLANTERS = MAX_PLANTERS;
  Sunseed.CHORE_DURATION = CHORE_DURATION;
  Sunseed.MAX_SCRAP_POOL = MAX_SCRAP_POOL;
  Sunseed.BASE_BATTERY_CAP = BASE_BATTERY_CAP;
  Sunseed.BASE_WATER_CAP = BASE_WATER_CAP;
  Sunseed.DAY_LENGTH_SEC = DAY_LENGTH_SEC;
  Sunseed.WEATHER_CYCLE_SEC = WEATHER_CYCLE_SEC;
  Sunseed.getWeatherInfo = getWeatherInfo;
  Sunseed.getTrustStanding = getTrustStanding;
  Sunseed.getMaxBattery = getMaxBattery;
  Sunseed.getMaxWater = getMaxWater;
  Sunseed.createEngine = createEngine;
})();
