(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  var SAVE_KEY = 'sunseed_save_v1';
  var MAX_OFFLINE_SEC = 86400; // 24 hours
  var MAX_JOURNAL = 80;

  function createEmptyUnits() {
    var map = {};
    for (var i = 0; i < Sunseed.UNITS.length; i++) {
      map[Sunseed.UNITS[i].id] = 0;
    }
    return map;
  }

  function createDefaultState() {
    return {
      version: 1,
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
      biomeIndex: 0,
      season: 1,
      resources: {
        solar: 0,
        bio: 0,
        trust: 0
      },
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
        clicks: 0,
        sunbeams: 0,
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

  function computeModifiers(state) {
    var m = {
      solarMult: (state.storyBuffs && state.storyBuffs.solarMult) || 1,
      bioMult: (state.storyBuffs && state.storyBuffs.bioMult) || 1,
      trustMult: (state.storyBuffs && state.storyBuffs.trustMult) || 1,
      scrubMult: (state.storyBuffs && state.storyBuffs.scrubMult) || 1,
      clickMult: 1,
      sunbeamMult: 1,
      trustSynergySlope: 0.25,
      costDiscount: 0,
      offlineEfficiency: 0.55,
      unitMult: {}
    };

    // Upgrades
    for (var i = 0; i < Sunseed.UPGRADES.length; i++) {
      var up = Sunseed.UPGRADES[i];
      if (!state.upgrades[up.id]) continue;
      var ef = up.effect || {};
      if (ef.solarMult) m.solarMult *= ef.solarMult;
      if (ef.bioMult) m.bioMult *= ef.bioMult;
      if (ef.trustMult) m.trustMult *= ef.trustMult;
      if (ef.scrubMult) m.scrubMult *= ef.scrubMult;
      if (ef.clickMult) m.clickMult *= ef.clickMult;
      if (ef.sunbeamMult) m.sunbeamMult *= ef.sunbeamMult;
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
      if (pe.clickPct) {
        m.clickMult *= 1 + pe.clickPct * lvl;
        m.sunbeamMult *= 1 + pe.clickPct * lvl;
      }
      if (pe.costDiscount) m.costDiscount += pe.costDiscount * lvl;
      if (pe.offlineBonus) m.offlineEfficiency += pe.offlineBonus * lvl;
    }

    m.costDiscount = Math.min(m.costDiscount, 0.45);
    m.offlineEfficiency = Math.min(m.offlineEfficiency, 1.0);

    // Gentle Trust synergy bonus (logarithmic, never explodes)
    var trust = Math.max(0, state.resources.trust || 0);
    m.trustSynergy = 1 + Math.log10(1 + trust) * m.trustSynergySlope;

    // Small seasonal harmony momentum from total completed journeys
    m.journeyBonus = 1 + Math.min((state.stats.journeys || 0) * 0.08, 0.8);

    return m;
  }

  function computeRates(state) {
    var m = computeModifiers(state);
    var solar = 0;
    var bio = 0;
    var trust = 0;
    var scrub = 0;

    for (var i = 0; i < Sunseed.UNITS.length; i++) {
      var u = Sunseed.UNITS[i];
      var count = state.units[u.id] || 0;
      if (count <= 0) continue;
      var uMult = m.unitMult[u.id] || 1;
      solar += u.solarPerSec * count * uMult;
      bio += u.bioPerSec * count * uMult;
      trust += u.trustPerSec * count * uMult;
      scrub += u.scrubPerSec * count * uMult;
    }

    return {
      solar: solar * m.solarMult * m.journeyBonus,
      bio: bio * m.bioMult * m.journeyBonus,
      trust: trust * m.trustMult,
      scrub: scrub * m.scrubMult * m.trustSynergy * m.journeyBonus,
      trustSynergy: m.trustSynergy,
      mods: m
    };
  }

  function getUnitBulkCost(state, unitId, qty) {
    var u = Sunseed.UNITS.find(function (x) { return x.id === unitId; });
    if (!u || qty <= 0) return {};
    var m = computeModifiers(state);
    var owned = state.units[unitId] || 0;
    var r = u.costScale;
    var discount = 1 - m.costDiscount;
    var sumFactor = (Math.pow(r, owned) * (Math.pow(r, qty) - 1)) / (r - 1);
    var cost = {};
    var keys = Object.keys(u.baseCost);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      cost[k] = Math.ceil(u.baseCost[k] * sumFactor * discount);
    }
    return cost;
  }

  function canAfford(state, costObj) {
    var keys = Object.keys(costObj || {});
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if ((state.resources[k] || 0) + 1e-6 < costObj[k]) return false;
    }
    return true;
  }

  function getMaxAffordable(state, unitId) {
    var u = Sunseed.UNITS.find(function (x) { return x.id === unitId; });
    if (!u) return 0;
    var low = 0;
    var high = 100;
    while (canAfford(state, getUnitBulkCost(state, unitId, high)) && high < 1000) {
      high *= 2;
    }
    while (low < high) {
      var mid = Math.ceil((low + high) / 2);
      if (canAfford(state, getUnitBulkCost(state, unitId, mid))) {
        low = mid;
      } else {
        high = mid - 1;
      }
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

  function getClickGain(state) {
    var rates = computeRates(state);
    var m = rates.mods;
    // Scales gently with passive production so clicking always feels warm & helpful
    return {
      solar: Math.max(2, Math.round((2 + rates.solar * 0.14) * m.clickMult)),
      bio: Math.max(1, Math.round((1 + rates.bio * 0.14) * m.clickMult)),
      scrub: Math.max(1, Math.round((1.5 + rates.scrub * 0.12) * m.clickMult))
    };
  }

  function getSunbeamGain(state) {
    var rates = computeRates(state);
    var m = rates.mods;
    var solar = Math.max(15, Math.round((15 + rates.solar * 12) * m.sunbeamMult));
    var bio = Math.max(8, Math.round((8 + rates.bio * 12) * m.sunbeamMult));
    var trust = Math.max(1, Math.round((1 + rates.trust * 6) * m.trustMult));
    var scrub = Math.max(12, Math.round((12 + rates.scrub * 10) * m.sunbeamMult));
    return { solar: solar, bio: bio, trust: trust, scrub: scrub };
  }

  function isUnitUnlocked(state, unit) {
    if ((state.units[unit.id] || 0) > 0) return true;
    var cond = unit.unlockAt || {};
    if (cond.scrubbed != null && state.scrubbed >= cond.scrubbed) return true;
    return false;
  }

  function isUpgradeUnlocked(state, up) {
    if (state.upgrades[up.id]) return true;
    var cond = up.unlockAt || {};
    if (cond.unitId && (state.units[cond.unitId] || 0) >= (cond.count || 1)) return true;
    if (cond.scrubbed != null && state.scrubbed >= cond.scrubbed) return true;
    if (cond.trust != null && (state.resources.trust || 0) >= cond.trust) return true;
    return false;
  }

  function addJournal(state, speaker, role, text) {
    var entry = {
      id: Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      speaker: speaker,
      role: role || 'lumen',
      text: text,
      pct: Math.floor((state.scrubbed / Sunseed.getBiomeGoal(state.biomeIndex, state.season)) * 100)
    };
    state.journal.unshift(entry);
    if (state.journal.length > MAX_JOURNAL) {
      state.journal.length = MAX_JOURNAL;
    }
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

  function checkStoryTriggers(state, callbacks) {
    var biome = Sunseed.getBiome(state.biomeIndex);
    var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);
    var progress = state.scrubbed / goal;

    // Ambient notes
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

    // Milestone choice card (only one active at a time so players never feel overwhelmed)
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

    // Biome 100% completion celebration
    if (progress >= 1 && !state.biomeAnnouncedComplete) {
      state.biomeAnnouncedComplete = true;
      state.completedBiomes[biome.id] = (state.completedBiomes[biome.id] || 0) + 1;
      addJournal(
        state,
        'Lumen',
        'lumen',
        biome.name + ' is breathing freely again! Whenever {name} is ready, we can pack our solar rig and journey onward together.'
      );
      if (callbacks && callbacks.onBiomeComplete) callbacks.onBiomeComplete(biome);
    }
  }

  function createEngine(options) {
    var opts = options || {};
    var storage = opts.storage || (typeof window !== 'undefined' ? window.localStorage : null);
    var state = createDefaultState();
    seedIntroJournal(state);

    var callbacks = {
      onJournal: null,
      onMilestone: null,
      onBiomeComplete: null,
      onSave: null,
      onChange: null
    };

    function sanitizeState(raw) {
      var base = createDefaultState();
      if (!raw || typeof raw !== 'object') return base;
      if (raw.profile && typeof raw.profile === 'object') {
        base.profile = Object.assign(base.profile, raw.profile);
        if (raw.profile.customPronouns) {
          base.profile.customPronouns = Object.assign(
            base.profile.customPronouns,
            raw.profile.customPronouns
          );
        }
      }
      base.introComplete = Boolean(raw.introComplete != null ? raw.introComplete : (base.profile && base.profile.created));
      base.seenChats = raw.seenChats && typeof raw.seenChats === 'object' ? Object.assign({}, raw.seenChats) : {};
      base.biomeIndex = Math.max(0, Math.min(Sunseed.BIOMES.length - 1, Number(raw.biomeIndex) || 0));
      base.season = Math.max(1, Math.floor(Number(raw.season) || 1));
      if (raw.resources && typeof raw.resources === 'object') {
        base.resources.solar = Math.max(0, Number(raw.resources.solar) || 0);
        base.resources.bio = Math.max(0, Number(raw.resources.bio) || 0);
        base.resources.trust = Math.max(0, Number(raw.resources.trust) || 0);
      }
      base.scrubbed = Math.max(0, Number(raw.scrubbed) || 0);
      base.totalScrubbed = Math.max(0, Number(raw.totalScrubbed) || 0);
      base.harmonySeeds = Math.max(0, Math.floor(Number(raw.harmonySeeds) || 0));
      base.totalHarmonyEarned = Math.max(0, Math.floor(Number(raw.totalHarmonyEarned) || 0));
      base.pendingBonusSeeds = Math.max(0, Math.floor(Number(raw.pendingBonusSeeds) || 0));
      if (raw.units && typeof raw.units === 'object') {
        for (var i = 0; i < Sunseed.UNITS.length; i++) {
          var uid = Sunseed.UNITS[i].id;
          base.units[uid] = Math.max(0, Math.floor(Number(raw.units[uid]) || 0));
        }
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
      return base;
    }

    function applyOfflineProgress(elapsedSec) {
      var clamped = Math.max(0, Math.min(MAX_OFFLINE_SEC, elapsedSec));
      if (clamped < 30) return null;
      var rates = computeRates(state);
      var eff = rates.mods.offlineEfficiency;
      var dSolar = rates.solar * clamped * eff;
      var dBio = rates.bio * clamped * eff;
      var dTrust = rates.trust * clamped * eff;
      var dScrub = rates.scrub * clamped * eff;
      if (dSolar + dBio + dTrust + dScrub <= 0) return null;

      var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);
      state.resources.solar += dSolar;
      state.resources.bio += dBio;
      state.resources.trust += dTrust;
      state.scrubbed = Math.min(goal, state.scrubbed + dScrub);
      state.totalScrubbed += dScrub;
      checkStoryTriggers(state, callbacks);

      return {
        seconds: clamped,
        efficiency: eff,
        solar: dSolar,
        bio: dBio,
        trust: dTrust,
        scrub: dScrub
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
        if (typeof btoa === 'function') {
          return btoa(unescape(encodeURIComponent(json)));
        }
      } catch (e) {}
      if (typeof Buffer !== 'undefined') {
        return Buffer.from(json, 'utf8').toString('base64');
      }
      return json;
    }

    function importSave(encoded) {
      var str = String(encoded || '').trim();
      if (!str) return { ok: false, error: 'Please paste a save code first.' };
      var json = str;
      try {
        if (str.charAt(0) !== '{') {
          if (typeof atob === 'function') {
            json = decodeURIComponent(escape(atob(str)));
          } else if (typeof Buffer !== 'undefined') {
            json = Buffer.from(str, 'base64').toString('utf8');
          }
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

    function tick(dtSec) {
      var dt = Math.max(0, Math.min(dtSec, 5));
      var rates = computeRates(state);
      var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);

      state.resources.solar += rates.solar * dt;
      state.resources.bio += rates.bio * dt;
      state.resources.trust += rates.trust * dt;
      if (state.scrubbed < goal) {
        var added = Math.min(goal - state.scrubbed, rates.scrub * dt);
        state.scrubbed += added;
        state.totalScrubbed += added;
      }
      state.stats.timePlayedSec += dt;

      checkStoryTriggers(state, callbacks);
    }

    function scrubClick() {
      var gain = getClickGain(state);
      var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);
      state.resources.solar += gain.solar;
      state.resources.bio += gain.bio;
      state.scrubbed = Math.min(goal, state.scrubbed + gain.scrub);
      state.totalScrubbed += gain.scrub;
      state.stats.clicks += 1;
      checkStoryTriggers(state, callbacks);
      return gain;
    }

    function collectSunbeam() {
      var gain = getSunbeamGain(state);
      var goal = Sunseed.getBiomeGoal(state.biomeIndex, state.season);
      state.resources.solar += gain.solar;
      state.resources.bio += gain.bio;
      state.resources.trust += gain.trust;
      state.scrubbed = Math.min(goal, state.scrubbed + gain.scrub);
      state.totalScrubbed += gain.scrub;
      state.stats.sunbeams += 1;
      checkStoryTriggers(state, callbacks);
      return gain;
    }

    function buyUnit(unitId, qtyMode) {
      var qty = 1;
      if (qtyMode === 'max') {
        qty = getMaxAffordable(state, unitId);
        if (qty <= 0) return { ok: false, qty: 0 };
      } else {
        qty = Math.max(1, parseInt(qtyMode, 10) || 1);
      }
      var cost = getUnitBulkCost(state, unitId, qty);
      if (!canAfford(state, cost)) return { ok: false, qty: 0 };

      var keys = Object.keys(cost);
      for (var i = 0; i < keys.length; i++) {
        state.resources[keys[i]] -= cost[keys[i]];
      }
      state.units[unitId] = (state.units[unitId] || 0) + qty;
      save();
      if (callbacks.onChange) callbacks.onChange('buy');
      return { ok: true, qty: qty };
    }

    function buyUpgrade(upgradeId) {
      if (state.upgrades[upgradeId]) return false;
      var up = Sunseed.UPGRADES.find(function (x) { return x.id === upgradeId; });
      if (!up || !canAfford(state, up.cost)) return false;

      var keys = Object.keys(up.cost);
      for (var i = 0; i < keys.length; i++) {
        state.resources[keys[i]] -= up.cost[keys[i]];
      }
      state.upgrades[upgradeId] = true;
      addJournal(state, 'Field Note', 'you', 'Completed: ' + up.name + ' (' + up.effectLabel + ').');
      save();
      if (callbacks.onChange) callbacks.onChange('upgrade');
      return true;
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
      if (state.activeMilestoneId === ms.id) {
        state.activeMilestoneId = null;
      }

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

    function getPendingSeeds() {
      var base = Sunseed.getBiomeSeedReward(state.biomeIndex, state.season);
      return base + (state.pendingBonusSeeds || 0);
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
      if (nextIndex === 0) {
        state.season += 1;
      }
      state.biomeIndex = nextIndex;
      var nextBiome = Sunseed.getBiome(state.biomeIndex);

      var memLvl = getPerkLevel(state, 'memory_core');
      state.resources = {
        solar: memLvl * 40,
        bio: memLvl * 20,
        trust: 0
      };
      state.scrubbed = 0;
      state.units = createEmptyUnits();
      state.upgrades = {};
      state.storyBuffs = { solarMult: 1, bioMult: 1, trustMult: 1, scrubMult: 1 };
      state.activeMilestoneId = null;
      state.biomeAnnouncedComplete = false;

      addJournal(
        state,
        'Lumen',
        'lumen',
        'We left ' + prevBiome.name + ' smiling behind us (+' + reward + ' Harmony Seeds). Now ' + nextBiome.name + ' awaits, {name}.'
      );
      save();
      if (callbacks.onChange) callbacks.onChange('journey');
      return { reward: reward, prevBiome: prevBiome, nextBiome: nextBiome, season: state.season };
    }

    function completeIntro() {
      state.introComplete = true;
      state.profile.created = true;
      if (state.journal.length === 0) {
        seedIntroJournal(state);
      }
      save();
      if (callbacks.onChange) callbacks.onChange('intro');
    }

    function markChatSeen(chatId, choiceObj) {
      var isFirst = !state.seenChats[chatId];
      state.seenChats[chatId] = true;
      if (isFirst && choiceObj && choiceObj.reward) {
        var r = choiceObj.reward;
        if (r.solar) state.resources.solar += r.solar;
        if (r.bio) state.resources.bio += r.bio;
        if (r.trust) state.resources.trust += r.trust;
      }
      if (choiceObj && choiceObj.journal) {
        addJournal(state, 'Workbench Chat', 'lumen', choiceObj.journal);
      }
      save();
      if (callbacks.onChange) callbacks.onChange('chat');
      return isFirst;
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
      getClickGain: function () { return getClickGain(state); },
      getSunbeamGain: function () { return getSunbeamGain(state); },
      isUnitUnlocked: function (unit) { return isUnitUnlocked(state, unit); },
      isUpgradeUnlocked: function (up) { return isUpgradeUnlocked(state, up); },
      getPendingSeeds: getPendingSeeds,
      canJourney: canJourney,
      tick: tick,
      scrubClick: scrubClick,
      collectSunbeam: collectSunbeam,
      buyUnit: buyUnit,
      buyUpgrade: buyUpgrade,
      buyPerk: buyPerk,
      resolveMilestone: resolveMilestone,
      completeIntro: completeIntro,
      markChatSeen: markChatSeen,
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

  Sunseed.SAVE_KEY = SAVE_KEY;
  Sunseed.MAX_OFFLINE_SEC = MAX_OFFLINE_SEC;
  Sunseed.createEngine = createEngine;
})();
