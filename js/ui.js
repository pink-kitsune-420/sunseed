(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  function fmtNum(n) {
    if (!isFinite(n)) return '0';
    var abs = Math.abs(n);
    if (abs >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (abs >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (abs >= 1e4) return (n / 1e3).toFixed(1) + 'K';
    if (abs >= 100) return Math.round(n).toLocaleString();
    if (abs >= 10) return n.toFixed(1);
    return n.toFixed(abs % 1 === 0 ? 0 : 1);
  }

  function fmtDuration(sec) {
    var s = Math.max(0, Math.floor(sec));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    if (h > 0) return h + 'h ' + m + 'm';
    if (m > 0) return m + 'm ' + (s % 60) + 's';
    return s + 's';
  }

  function toRoman(num) {
    var pairs = [
      [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
    ];
    var out = '';
    var n = num;
    for (var i = 0; i < pairs.length; i++) {
      while (n >= pairs[i][0]) {
        out += pairs[i][1];
        n -= pairs[i][0];
      }
    }
    return out || String(num);
  }

  function formatCostLabel(key, val) {
    var icon = key === 'solar' ? '☀' : (key === 'bio' ? '✦' : '♡');
    return icon + ' ' + fmtNum(val);
  }

  function describeUnitOutput(u) {
    var parts = [];
    if (u.solarPerSec > 0) parts.push('+' + u.solarPerSec + ' ☀/s');
    if (u.bioPerSec > 0) parts.push('+' + u.bioPerSec + ' ✦/s');
    if (u.trustPerSec > 0) parts.push('+' + u.trustPerSec + ' ♡/s');
    if (u.scrubPerSec > 0) parts.push('+' + u.scrubPerSec + ' scrub/s');
    return parts.join(' · ');
  }

  function boot() {
    var engine = Sunseed.createEngine();
    var loadRes = engine.load();
    var activeTab = 'restore';
    var buyQty = '1';
    var showBoughtUpgrades = false;
    var hardResetArmed = false;
    var moodTick = 0;
    var lastMoodSeed = 0;

    // Cache DOM refs
    var el = {
      biomeBadge: document.getElementById('biome-badge'),
      seasonBadge: document.getElementById('season-badge'),
      playerPill: document.getElementById('player-pill'),
      btnSound: document.getElementById('btn-sound'),
      soundIcon: document.getElementById('sound-icon'),
      btnProfile: document.getElementById('btn-profile'),
      btnSettings: document.getElementById('btn-settings'),
      canvas: document.getElementById('horizon-canvas'),
      stageLabel: document.getElementById('stage-label'),
      sunbeamHint: document.getElementById('sunbeam-hint'),
      biomeTitleText: document.getElementById('biome-title-text'),
      restorationPct: document.getElementById('restoration-pct'),
      restorationProgressbar: document.getElementById('restoration-progressbar'),
      restorationFill: document.getElementById('restoration-fill'),
      pollutionCounter: document.getElementById('pollution-counter'),
      scrubRate: document.getElementById('scrub-rate'),
      journeyBanner: document.getElementById('journey-banner'),
      journeyBannerSub: document.getElementById('journey-banner-sub'),
      btnJourneyOpen: document.getElementById('btn-journey-open'),
      resSolarVal: document.getElementById('res-solar-val'),
      resSolarRate: document.getElementById('res-solar-rate'),
      resBioVal: document.getElementById('res-bio-val'),
      resBioRate: document.getElementById('res-bio-rate'),
      resTrustVal: document.getElementById('res-trust-val'),
      resTrustRate: document.getElementById('res-trust-rate'),
      resHarmonyCard: document.getElementById('res-harmony-card'),
      resHarmonyVal: document.getElementById('res-harmony-val'),
      btnScrub: document.getElementById('btn-scrub'),
      scrubClickInfo: document.getElementById('scrub-click-info'),
      lumenMoodLine: document.getElementById('lumen-mood-line'),
      storyCard: document.getElementById('story-moment-card'),
      storySpeaker: document.getElementById('story-moment-speaker'),
      storyPct: document.getElementById('story-moment-pct'),
      storyTitle: document.getElementById('story-moment-title'),
      storyBody: document.getElementById('story-moment-body'),
      storyChoices: document.getElementById('story-moment-choices'),
      journalCount: document.getElementById('journal-count'),
      journalFeed: document.getElementById('journal-feed'),
      unitsList: document.getElementById('units-list'),
      upgradesList: document.getElementById('upgrades-list'),
      upgradesBadge: document.getElementById('upgrades-badge'),
      upgradesSummary: document.getElementById('upgrades-summary'),
      toggleShowBought: document.getElementById('toggle-show-bought'),
      harmonyBadge: document.getElementById('harmony-badge'),
      harmonySeedsBig: document.getElementById('harmony-seeds-big'),
      harmonyPending: document.getElementById('harmony-pending'),
      btnJourneyPanel: document.getElementById('btn-journey-panel'),
      perksList: document.getElementById('perks-list'),
      atlasList: document.getElementById('atlas-list'),
      autosaveStatus: document.getElementById('autosave-status'),
      toastBox: document.getElementById('toast-box'),

      // Modals
      modalIdentity: document.getElementById('modal-identity'),
      identityForm: document.getElementById('identity-form'),
      inputName: document.getElementById('input-name'),
      genderChoices: document.getElementById('gender-choices'),
      pronounChoices: document.getElementById('pronoun-choices'),
      customPronounFields: document.getElementById('custom-pronoun-fields'),
      cpSubj: document.getElementById('cp-subj'),
      cpObj: document.getElementById('cp-obj'),
      cpPoss: document.getElementById('cp-poss'),
      cpPossInd: document.getElementById('cp-poss-ind'),
      cpRefl: document.getElementById('cp-refl'),
      cpPlural: document.getElementById('cp-plural'),
      pronounPreview: document.getElementById('pronoun-preview'),
      btnIdentityCancel: document.getElementById('btn-identity-cancel'),
      btnIdentitySave: document.getElementById('btn-identity-save'),

      modalOffline: document.getElementById('modal-offline'),
      offlineSummary: document.getElementById('offline-summary'),
      offlineGains: document.getElementById('offline-gains'),
      btnOfflineClose: document.getElementById('btn-offline-close'),

      modalJourney: document.getElementById('modal-journey'),
      journeyModalKicker: document.getElementById('journey-modal-kicker'),
      journeyModalBody: document.getElementById('journey-modal-body'),
      journeyNextName: document.getElementById('journey-next-name'),
      journeyRewardSeeds: document.getElementById('journey-reward-seeds'),
      btnJourneyCancel: document.getElementById('btn-journey-cancel'),
      btnJourneyConfirm: document.getElementById('btn-journey-confirm'),

      modalSettings: document.getElementById('modal-settings'),
      setSound: document.getElementById('set-sound'),
      setReducedMotion: document.getElementById('set-reduced-motion'),
      btnSettingsIdentity: document.getElementById('btn-settings-identity'),
      btnSaveNow: document.getElementById('btn-save-now'),
      btnExport: document.getElementById('btn-export'),
      btnImport: document.getElementById('btn-import'),
      saveTextarea: document.getElementById('save-textarea'),
      btnHardReset: document.getElementById('btn-hard-reset'),
      btnSettingsClose: document.getElementById('btn-settings-close')
    };

    function showToast(msg) {
      var node = document.createElement('div');
      node.className = 'toast';
      node.textContent = msg;
      el.toastBox.appendChild(node);
      window.setTimeout(function () {
        node.style.opacity = '0';
        window.setTimeout(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 250);
      }, 2800);
    }

    function applySettingsUI() {
      var st = engine.getState();
      Sunseed.audio.setEnabled(st.settings.sound);
      el.soundIcon.textContent = st.settings.sound ? '♪' : '🔇';
      el.btnSound.classList.toggle('muted', !st.settings.sound);
      el.setSound.checked = Boolean(st.settings.sound);
      el.setReducedMotion.checked = Boolean(st.settings.reducedMotion);
      document.body.classList.toggle('reduced-motion', Boolean(st.settings.reducedMotion));
    }

    function applyBiomeTheme() {
      var st = engine.getState();
      var biome = Sunseed.getBiome(st.biomeIndex);
      var pal = biome.palette;
      document.documentElement.style.setProperty('--accent', pal.accent);
      document.documentElement.style.setProperty('--accent-strong', pal.accentStrong);
      document.documentElement.style.setProperty('--accent-soft', pal.accentSoft);
    }

    // Track structural DOM nodes so tick updates never destroy buttons mid-click
    var unitNodeMap = {};
    var upgradeNodeMap = {};
    var perkNodeMap = {};
    var lastRenderedUnlockedUnits = '';
    var lastRenderedUpgradesKey = '';
    var lastRenderedStoryId = null;

    function renderJournal() {
      var st = engine.getState();
      el.journalCount.textContent = st.journal.length + ' notes';
      el.journalFeed.innerHTML = '';
      for (var i = 0; i < st.journal.length; i++) {
        var entry = st.journal[i];
        var div = document.createElement('div');
        div.className = 'journal-entry speaker-' + (entry.role || 'lumen');

        var meta = document.createElement('div');
        meta.className = 'journal-meta';
        var sp = document.createElement('span');
        sp.textContent = entry.speaker;
        var pc = document.createElement('span');
        pc.textContent = (entry.pct || 0) + '%';
        meta.appendChild(sp);
        meta.appendChild(pc);

        var body = document.createElement('div');
        body.textContent = Sunseed.formatText(entry.text, st.profile);

        div.appendChild(meta);
        div.appendChild(body);
        el.journalFeed.appendChild(div);
      }
    }

    function renderStoryMoment() {
      var st = engine.getState();
      var ms = st.activeMilestoneId ? Sunseed.getMilestoneById(st.activeMilestoneId) : null;
      if (!ms) {
        el.storyCard.hidden = true;
        lastRenderedStoryId = null;
        return;
      }
      el.storyCard.hidden = false;
      if (lastRenderedStoryId === ms.id) return;
      lastRenderedStoryId = ms.id;

      el.storySpeaker.textContent = ms.speaker;
      el.storyPct.textContent = Math.round(ms.threshold * 100) + '% Milestone';
      el.storyTitle.textContent = Sunseed.formatText(ms.title, st.profile);
      el.storyBody.textContent = Sunseed.formatText(ms.body, st.profile);
      el.storyChoices.innerHTML = '';

      ms.choices.forEach(function (choice, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';

        var lbl = document.createElement('span');
        lbl.className = 'choice-label';
        lbl.textContent = Sunseed.formatText(choice.label, st.profile);

        var rew = document.createElement('span');
        rew.className = 'choice-reward';
        rew.textContent = choice.rewardText;

        btn.appendChild(lbl);
        btn.appendChild(rew);
        btn.addEventListener('click', function () {
          Sunseed.audio.playBuy();
          engine.resolveMilestone(ms.id, idx);
          lastRenderedStoryId = null;
          renderStoryMoment();
          renderJournal();
          updateNumbers();
          showToast('Choice saved · ' + choice.rewardText);
        });
        el.storyChoices.appendChild(btn);
      });
    }

    function rebuildUnitsList() {
      var st = engine.getState();
      var unlocked = Sunseed.UNITS.filter(function (u) { return engine.isUnitUnlocked(u); });
      var sig = unlocked.map(function (u) { return u.id; }).join(',');
      if (sig === lastRenderedUnlockedUnits) return;
      lastRenderedUnlockedUnits = sig;
      unitNodeMap = {};
      el.unitsList.innerHTML = '';

      unlocked.forEach(function (u) {
        var card = document.createElement('div');
        card.className = 'item-card';

        var top = document.createElement('div');
        top.className = 'item-top';
        var tw = document.createElement('div');
        tw.className = 'item-title-wrap';
        var nm = document.createElement('span');
        nm.className = 'item-name';
        nm.textContent = u.name;
        var ds = document.createElement('span');
        ds.className = 'item-desc';
        ds.textContent = u.desc;
        tw.appendChild(nm);
        tw.appendChild(ds);

        var cnt = document.createElement('span');
        cnt.className = 'item-count';
        cnt.textContent = '0';
        top.appendChild(tw);
        top.appendChild(cnt);

        var eff = document.createElement('div');
        eff.className = 'item-effect';
        eff.textContent = describeUnitOutput(u);

        var bot = document.createElement('div');
        bot.className = 'item-bottom';
        var costs = document.createElement('div');
        costs.className = 'cost-pills';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'buy-btn';
        btn.textContent = 'Build';
        btn.addEventListener('click', function () {
          var res = engine.buyUnit(u.id, buyQty);
          if (res.ok) {
            Sunseed.audio.playBuy();
            updateNumbers();
            rebuildUpgradesList();
          }
        });

        bot.appendChild(costs);
        bot.appendChild(btn);

        card.appendChild(top);
        card.appendChild(eff);
        card.appendChild(bot);
        el.unitsList.appendChild(card);

        unitNodeMap[u.id] = { card: card, count: cnt, costs: costs, btn: btn };
      });
    }

    function rebuildUpgradesList() {
      var st = engine.getState();
      var visible = Sunseed.UPGRADES.filter(function (up) {
        if (st.upgrades[up.id]) return showBoughtUpgrades;
        return engine.isUpgradeUnlocked(up);
      });
      var key = visible.map(function (u) { return u.id + (st.upgrades[u.id] ? '!' : ''); }).join(',') + '|' + showBoughtUpgrades;
      if (key === lastRenderedUpgradesKey) return;
      lastRenderedUpgradesKey = key;
      upgradeNodeMap = {};
      el.upgradesList.innerHTML = '';

      if (visible.length === 0) {
        var empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = 'Keep restoring the biome to uncover gentle upgrades and new ideas with Lumen.';
        el.upgradesList.appendChild(empty);
        return;
      }

      visible.forEach(function (up) {
        var bought = Boolean(st.upgrades[up.id]);
        var card = document.createElement('div');
        card.className = 'item-card' + (bought ? ' bought' : '');

        var top = document.createElement('div');
        top.className = 'item-top';
        var tw = document.createElement('div');
        tw.className = 'item-title-wrap';
        var nm = document.createElement('span');
        nm.className = 'item-name';
        nm.textContent = up.name;
        var ds = document.createElement('span');
        ds.className = 'item-desc';
        ds.textContent = up.desc;
        tw.appendChild(nm);
        tw.appendChild(ds);
        top.appendChild(tw);

        var eff = document.createElement('div');
        eff.className = 'item-effect';
        eff.textContent = up.effectLabel;

        var bot = document.createElement('div');
        bot.className = 'item-bottom';
        var costs = document.createElement('div');
        costs.className = 'cost-pills';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'buy-btn';
        btn.textContent = bought ? 'Done ✓' : 'Unlock';
        btn.disabled = bought;
        btn.addEventListener('click', function () {
          if (engine.buyUpgrade(up.id)) {
            Sunseed.audio.playBuy();
            showToast('Unlocked: ' + up.name);
            rebuildUpgradesList();
            renderJournal();
            updateNumbers();
          }
        });
        bot.appendChild(costs);
        bot.appendChild(btn);

        card.appendChild(top);
        card.appendChild(eff);
        card.appendChild(bot);
        el.upgradesList.appendChild(card);

        upgradeNodeMap[up.id] = { card: card, costs: costs, btn: btn, bought: bought };
      });
    }

    function rebuildPerksList() {
      perkNodeMap = {};
      el.perksList.innerHTML = '';
      Sunseed.PERKS.forEach(function (perk) {
        var card = document.createElement('div');
        card.className = 'item-card';

        var top = document.createElement('div');
        top.className = 'item-top';
        var tw = document.createElement('div');
        tw.className = 'item-title-wrap';
        var nm = document.createElement('span');
        nm.className = 'item-name';
        nm.textContent = perk.name;
        var ds = document.createElement('span');
        ds.className = 'item-desc';
        ds.textContent = perk.desc;
        tw.appendChild(nm);
        tw.appendChild(ds);

        var cnt = document.createElement('span');
        cnt.className = 'item-count';
        cnt.textContent = '0/' + perk.maxLevel;
        top.appendChild(tw);
        top.appendChild(cnt);

        var eff = document.createElement('div');
        eff.className = 'item-effect';
        eff.textContent = perk.effectLabel;

        var bot = document.createElement('div');
        bot.className = 'item-bottom';
        var costSpan = document.createElement('span');
        costSpan.className = 'cost-pill';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'buy-btn perk-btn';
        btn.textContent = 'Bloom';
        btn.addEventListener('click', function () {
          if (engine.buyPerk(perk.id)) {
            Sunseed.audio.playSunbeam();
            showToast(perk.name + ' strengthened!');
            updateNumbers();
          }
        });
        bot.appendChild(costSpan);
        bot.appendChild(btn);

        card.appendChild(top);
        card.appendChild(eff);
        card.appendChild(bot);
        el.perksList.appendChild(card);

        perkNodeMap[perk.id] = { card: card, count: cnt, cost: costSpan, btn: btn };
      });
    }

    function renderAtlas() {
      var st = engine.getState();
      el.atlasList.innerHTML = '';
      Sunseed.BIOMES.forEach(function (b, idx) {
        var card = document.createElement('div');
        var times = st.completedBiomes[b.id] || 0;
        var isCurr = st.biomeIndex === idx;
        card.className = 'atlas-card' + (times > 0 ? ' healed' : '') + (isCurr ? ' current' : '');

        var title = document.createElement('strong');
        title.textContent = b.name;
        var status = document.createElement('span');
        if (isCurr) {
          status.textContent = 'Current biome' + (times > 0 ? ' · Healed ×' + times : '');
        } else if (times > 0) {
          status.textContent = 'Healed ×' + times + ' ✿';
        } else {
          status.textContent = 'Ahead on the road';
        }
        card.appendChild(title);
        card.appendChild(status);
        el.atlasList.appendChild(card);
      });
    }

    function updateCostPills(container, costObj, state) {
      container.innerHTML = '';
      var keys = Object.keys(costObj || {});
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var pill = document.createElement('span');
        var ok = (state.resources[k] || 0) + 1e-6 >= costObj[k];
        pill.className = 'cost-pill ' + (ok ? 'met' : 'missing');
        pill.textContent = formatCostLabel(k, costObj[k]);
        container.appendChild(pill);
      }
    }

    function updateNumbers() {
      var st = engine.getState();
      var biome = Sunseed.getBiome(st.biomeIndex);
      var goal = Sunseed.getBiomeGoal(st.biomeIndex, st.season);
      var progress = Math.max(0, Math.min(1, st.scrubbed / goal));
      var pct = progress * 100;
      var rates = engine.computeRates();
      var clickGain = engine.getClickGain();

      // Header pills
      el.biomeBadge.textContent = biome.name;
      el.seasonBadge.textContent = 'Season ' + toRoman(st.season);
      if (st.profile.created) {
        el.playerPill.hidden = false;
        el.playerPill.textContent = Sunseed.getDisplayName(st.profile);
      } else {
        el.playerPill.hidden = true;
      }

      // Stage label
      var stageIdx = Math.min(biome.stages.length - 1, Math.floor(progress * biome.stages.length));
      el.stageLabel.textContent = biome.stages[stageIdx];

      // Progress bar
      el.biomeTitleText.textContent = biome.name + ' Restoration';
      el.restorationPct.textContent = pct.toFixed(1) + '%';
      el.restorationFill.style.width = pct.toFixed(2) + '%';
      el.restorationProgressbar.setAttribute('aria-valuenow', pct.toFixed(1));
      el.pollutionCounter.textContent = fmtNum(st.scrubbed) + ' / ' + fmtNum(goal) + ' pollution scrubbed';
      el.scrubRate.textContent = fmtNum(rates.scrub) + ' /s';

      // Resources
      el.resSolarVal.textContent = fmtNum(st.resources.solar);
      el.resSolarRate.textContent = '+' + fmtNum(rates.solar) + ' /s';
      el.resBioVal.textContent = fmtNum(st.resources.bio);
      el.resBioRate.textContent = '+' + fmtNum(rates.bio) + ' /s';
      el.resTrustVal.textContent = fmtNum(st.resources.trust);
      el.resTrustRate.textContent = '+' + fmtNum(rates.trust) + ' /s · ×' + rates.trustSynergy.toFixed(2);

      var showHarmony = st.totalHarmonyEarned > 0 || st.harmonySeeds > 0 || engine.canJourney();
      el.resHarmonyCard.hidden = !showHarmony;
      el.resHarmonyVal.textContent = fmtNum(st.harmonySeeds);

      // Scrub button info
      el.scrubClickInfo.textContent = '+' + fmtNum(clickGain.solar) + ' Solar · +' + fmtNum(clickGain.bio) + ' Bio · +' + fmtNum(clickGain.scrub) + ' Scrub';

      // Lumen mood line
      var nextSeed = Math.floor(moodTick / 16);
      if (nextSeed !== lastMoodSeed || !el.lumenMoodLine.textContent) {
        lastMoodSeed = nextSeed;
        el.lumenMoodLine.textContent = Sunseed.getMoodLine(progress, nextSeed, st.profile);
      }

      // Journey banner & button
      var ready = engine.canJourney();
      var pending = engine.getPendingSeeds();
      el.journeyBanner.hidden = !ready;
      el.harmonyBadge.hidden = !ready;
      el.harmonySeedsBig.textContent = '✿ ' + fmtNum(st.harmonySeeds);
      el.harmonyPending.textContent = ready ? ('+' + pending + ' ✿ ready!') : ('+' + pending + ' ✿ at 100%');
      el.btnJourneyPanel.disabled = !ready;
      el.btnJourneyPanel.textContent = ready ? ('Journey Onward (+' + pending + ' ✿)') : 'Reach 100% to Journey Onward';
      if (ready) {
        var nextBiome = Sunseed.getBiome((st.biomeIndex + 1) % Sunseed.BIOMES.length);
        el.journeyBannerSub.textContent = 'Travel to ' + nextBiome.name + ' and keep +' + pending + ' Harmony Seeds forever.';
      }

      // Rebuild unit/upgrade lists if unlocks changed
      rebuildUnitsList();
      rebuildUpgradesList();

      // Update unit cards in-place
      Object.keys(unitNodeMap).forEach(function (uid) {
        var refs = unitNodeMap[uid];
        var owned = st.units[uid] || 0;
        refs.count.textContent = String(owned);
        var qty = buyQty === 'max' ? Math.max(1, engine.getMaxAffordable(uid)) : parseInt(buyQty, 10);
        var cost = engine.getUnitBulkCost(uid, qty);
        var ok = engine.canAfford(cost);
        refs.card.classList.toggle('affordable', ok);
        refs.btn.disabled = !ok;
        refs.btn.textContent = buyQty === 'max' ? ('Build ×' + qty) : ('Build ×' + qty);
        updateCostPills(refs.costs, cost, st);
      });

      // Update upgrade cards in-place + badge count
      var availUpgrades = 0;
      var boughtUpgrades = 0;
      Sunseed.UPGRADES.forEach(function (up) {
        if (st.upgrades[up.id]) {
          boughtUpgrades += 1;
        } else if (engine.isUpgradeUnlocked(up) && engine.canAfford(up.cost)) {
          availUpgrades += 1;
        }
        var refs = upgradeNodeMap[up.id];
        if (!refs) return;
        if (refs.bought) {
          refs.costs.innerHTML = '';
          return;
        }
        var ok = engine.canAfford(up.cost);
        refs.card.classList.toggle('affordable', ok);
        refs.btn.disabled = !ok;
        updateCostPills(refs.costs, up.cost, st);
      });

      el.upgradesBadge.hidden = availUpgrades <= 0;
      el.upgradesBadge.textContent = String(availUpgrades);
      var discovered = Sunseed.UPGRADES.filter(function (u) { return engine.isUpgradeUnlocked(u); }).length;
      el.upgradesSummary.textContent = boughtUpgrades + ' / ' + Sunseed.UPGRADES.length + ' done · ' + discovered + ' discovered';

      // Update Harmony perks
      Object.keys(perkNodeMap).forEach(function (pid) {
        var perk = Sunseed.PERKS.find(function (x) { return x.id === pid; });
        var refs = perkNodeMap[pid];
        var lvl = engine.getPerkLevel(pid);
        var cost = engine.getPerkCost(pid);
        var maxed = lvl >= perk.maxLevel;
        refs.count.textContent = lvl + '/' + perk.maxLevel;
        refs.card.classList.toggle('bought', maxed);
        refs.card.classList.toggle('affordable', !maxed && st.harmonySeeds >= cost);
        refs.btn.disabled = maxed || st.harmonySeeds < cost;
        refs.btn.textContent = maxed ? 'Maxed' : 'Bloom';
        refs.cost.textContent = maxed ? 'Complete ✿' : ('✿ ' + cost);
        refs.cost.className = 'cost-pill ' + (maxed || st.harmonySeeds >= cost ? 'met' : 'missing');
      });
    }

    // Identity Modal Logic
    var draftGender = 'nonbinary';
    var draftPronoun = 'they';

    function updateIdentityPreview() {
      var mockProfile = {
        name: el.inputName.value,
        gender: draftGender,
        pronounKey: draftPronoun,
        customPronouns: {
          subj: el.cpSubj.value || 'ze',
          obj: el.cpObj.value || 'hir',
          poss: el.cpPoss.value || 'hir',
          possInd: el.cpPossInd.value || 'hirs',
          refl: el.cpRefl.value || 'hirself',
          plural: el.cpPlural.checked
        }
      };
      var sample = 'Lumen tilts its solar ears: “{name}? {They} look{s} a little tired—{they} {is} welcome to share this patch of sunlight with me.”';
      el.pronounPreview.textContent = Sunseed.formatText(sample, mockProfile);
    }

    function openIdentityModal(isEdit) {
      var st = engine.getState();
      el.inputName.value = st.profile.name || '';
      draftGender = st.profile.gender || 'nonbinary';
      draftPronoun = st.profile.pronounKey || 'they';
      var cp = st.profile.customPronouns || {};
      el.cpSubj.value = cp.subj || 'ze';
      el.cpObj.value = cp.obj || 'hir';
      el.cpPoss.value = cp.poss || 'hir';
      el.cpPossInd.value = cp.possInd || 'hirs';
      el.cpRefl.value = cp.refl || 'hirself';
      el.cpPlural.checked = Boolean(cp.plural);

      el.genderChoices.querySelectorAll('.choice-pill').forEach(function (b) {
        b.classList.toggle('active', b.dataset.gender === draftGender);
      });
      el.pronounChoices.querySelectorAll('.choice-pill').forEach(function (b) {
        b.classList.toggle('active', b.dataset.pronoun === draftPronoun);
      });
      el.customPronounFields.hidden = draftPronoun !== 'custom';
      el.btnIdentityCancel.hidden = !isEdit;
      el.btnIdentitySave.textContent = isEdit ? 'Save Identity' : 'Wake Lumen & Begin';
      updateIdentityPreview();
      el.modalIdentity.hidden = false;
    }

    el.genderChoices.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.choice-pill');
      if (!btn) return;
      draftGender = btn.dataset.gender;
      el.genderChoices.querySelectorAll('.choice-pill').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      updateIdentityPreview();
    });

    el.pronounChoices.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.choice-pill');
      if (!btn) return;
      draftPronoun = btn.dataset.pronoun;
      el.pronounChoices.querySelectorAll('.choice-pill').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      el.customPronounFields.hidden = draftPronoun !== 'custom';
      updateIdentityPreview();
    });

    [el.inputName, el.cpSubj, el.cpObj, el.cpPoss, el.cpPossInd, el.cpRefl, el.cpPlural].forEach(function (inp) {
      inp.addEventListener('input', updateIdentityPreview);
      inp.addEventListener('change', updateIdentityPreview);
    });

    el.identityForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      Sunseed.audio.playBuy();
      engine.updateProfile({
        name: el.inputName.value,
        gender: draftGender,
        pronounKey: draftPronoun,
        customPronouns: {
          subj: el.cpSubj.value,
          obj: el.cpObj.value,
          poss: el.cpPoss.value,
          possInd: el.cpPossInd.value,
          refl: el.cpRefl.value,
          plural: el.cpPlural.checked
        }
      });
      el.modalIdentity.hidden = true;
      lastRenderedStoryId = null;
      renderJournal();
      renderStoryMoment();
      updateNumbers();
      showToast('Lumen smiles warmly: “Nice to meet you, ' + Sunseed.getDisplayName(engine.getState().profile) + '.”');
    });

    el.btnIdentityCancel.addEventListener('click', function () {
      el.modalIdentity.hidden = true;
    });

    // Journey Modal
    function openJourneyModal() {
      if (!engine.canJourney()) return;
      var st = engine.getState();
      var curr = Sunseed.getBiome(st.biomeIndex);
      var nextIdx = (st.biomeIndex + 1) % Sunseed.BIOMES.length;
      var next = Sunseed.getBiome(nextIdx);
      var nextSeason = nextIdx === 0 ? st.season + 1 : st.season;
      var reward = engine.getPendingSeeds();

      el.journeyModalKicker.textContent = curr.name + ' · 100% Restored';
      el.journeyModalBody.textContent = Sunseed.formatText(
        'The people of ' + curr.name + ' can tend the solar rig and gardens now. Pack up Lumen and carry your shared memories toward ' + next.name + ' (Season ' + toRoman(nextSeason) + ')?',
        st.profile
      );
      el.journeyNextName.textContent = next.name + ' (Season ' + toRoman(nextSeason) + ')';
      el.journeyRewardSeeds.textContent = '+' + reward + ' ✿';
      el.modalJourney.hidden = false;
    }

    el.btnJourneyOpen.addEventListener('click', openJourneyModal);
    el.btnJourneyPanel.addEventListener('click', openJourneyModal);
    el.btnJourneyCancel.addEventListener('click', function () { el.modalJourney.hidden = true; });
    el.btnJourneyConfirm.addEventListener('click', function () {
      var res = engine.journeyOnward();
      el.modalJourney.hidden = true;
      if (res) {
        Sunseed.audio.playComplete();
        applyBiomeTheme();
        lastRenderedUnlockedUnits = '';
        lastRenderedUpgradesKey = '';
        lastRenderedStoryId = null;
        renderJournal();
        renderStoryMoment();
        renderAtlas();
        updateNumbers();
        showToast('Arrived in ' + res.nextBiome.name + ' (+' + res.reward + ' ✿)');
      }
    });

    // Settings Modal
    el.btnSettings.addEventListener('click', function () {
      hardResetArmed = false;
      el.btnHardReset.textContent = 'Reset All Progress';
      el.modalSettings.hidden = false;
    });
    el.btnSettingsClose.addEventListener('click', function () {
      el.modalSettings.hidden = true;
    });
    el.btnSettingsIdentity.addEventListener('click', function () {
      el.modalSettings.hidden = true;
      openIdentityModal(true);
    });
    el.btnProfile.addEventListener('click', function () {
      openIdentityModal(true);
    });

    el.setSound.addEventListener('change', function () {
      engine.getState().settings.sound = el.setSound.checked;
      applySettingsUI();
      engine.save();
    });
    el.setReducedMotion.addEventListener('change', function () {
      engine.getState().settings.reducedMotion = el.setReducedMotion.checked;
      applySettingsUI();
      engine.save();
    });
    el.btnSound.addEventListener('click', function () {
      var st = engine.getState();
      st.settings.sound = !st.settings.sound;
      applySettingsUI();
      if (st.settings.sound) Sunseed.audio.playScrub();
      engine.save();
    });

    el.btnSaveNow.addEventListener('click', function () {
      engine.save();
      showToast('Saved locally in your browser.');
    });
    el.btnExport.addEventListener('click', function () {
      el.saveTextarea.value = engine.exportSave();
      el.saveTextarea.select();
      showToast('Save code generated — copy it anywhere safe.');
    });
    el.btnImport.addEventListener('click', function () {
      var res = engine.importSave(el.saveTextarea.value);
      if (!res.ok) {
        showToast(res.error);
        return;
      }
      applySettingsUI();
      applyBiomeTheme();
      lastRenderedUnlockedUnits = '';
      lastRenderedUpgradesKey = '';
      lastRenderedStoryId = null;
      renderJournal();
      renderStoryMoment();
      renderAtlas();
      updateNumbers();
      showToast('Save imported successfully!');
    });
    el.btnHardReset.addEventListener('click', function () {
      if (!hardResetArmed) {
        hardResetArmed = true;
        el.btnHardReset.textContent = 'Click Again to Confirm Reset';
        return;
      }
      engine.hardReset();
      hardResetArmed = false;
      el.btnHardReset.textContent = 'Reset All Progress';
      el.modalSettings.hidden = true;
      applyBiomeTheme();
      lastRenderedUnlockedUnits = '';
      lastRenderedUpgradesKey = '';
      lastRenderedStoryId = null;
      renderJournal();
      renderStoryMoment();
      renderAtlas();
      updateNumbers();
      openIdentityModal(false);
    });

    // Offline modal close
    el.btnOfflineClose.addEventListener('click', function () {
      el.modalOffline.hidden = true;
    });

    // Tabs
    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach(function (b) {
          var isAct = b === btn;
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
        document.querySelectorAll('.tab-pane').forEach(function (pane) {
          var show = pane.id === 'tab-' + activeTab;
          pane.hidden = !show;
          pane.classList.toggle('active', show);
        });
        if (activeTab === 'harmony') renderAtlas();
      });
    });

    // Buy Qty toggle
    document.querySelectorAll('.qty-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        buyQty = btn.dataset.qty;
        document.querySelectorAll('.qty-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        updateNumbers();
      });
    });

    el.toggleShowBought.addEventListener('change', function () {
      showBoughtUpgrades = el.toggleShowBought.checked;
      lastRenderedUpgradesKey = '';
      rebuildUpgradesList();
      updateNumbers();
    });

    // Horizon Canvas
    var horizon = Sunseed.createHorizon(el.canvas, {
      getState: function () { return engine.getState(); },
      onSunbeamChange: function (count) {
        el.sunbeamHint.hidden = count <= 0;
      },
      onSunbeamClick: function () {
        var gain = engine.collectSunbeam();
        Sunseed.audio.playSunbeam();
        updateNumbers();
        return '+' + fmtNum(gain.solar) + '☀ +' + fmtNum(gain.bio) + '✦ +' + fmtNum(gain.trust) + '♡';
      },
      onCanvasTap: function () {
        var gain = engine.scrubClick();
        Sunseed.audio.playScrub();
        updateNumbers();
        return '+' + fmtNum(gain.scrub) + ' scrub';
      }
    });

    // Scrub Button
    el.btnScrub.addEventListener('click', function () {
      engine.scrubClick();
      Sunseed.audio.playScrub();
      if (horizon) horizon.triggerScrubFx();
      updateNumbers();
    });

    // Engine callbacks
    engine.setCallbacks({
      onJournal: function () { renderJournal(); },
      onMilestone: function () {
        Sunseed.audio.playMilestone();
        renderStoryMoment();
        showToast('A gentle moment unfolded below.');
      },
      onBiomeComplete: function (biome) {
        Sunseed.audio.playComplete();
        renderJournal();
        renderAtlas();
        showToast(biome.name + ' is 100% restored! ✿');
      },
      onSave: function () {
        var d = new Date();
        el.autosaveStatus.textContent = 'Saved ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
    });

    // Initial render
    applySettingsUI();
    applyBiomeTheme();
    rebuildPerksList();
    rebuildUnitsList();
    rebuildUpgradesList();
    renderJournal();
    renderStoryMoment();
    renderAtlas();
    updateNumbers();

    if (!engine.getState().profile.created) {
      openIdentityModal(false);
    } else if (loadRes.offline) {
      var off = loadRes.offline;
      var st = engine.getState();
      el.offlineSummary.textContent = Sunseed.formatText(
        'While {name} was away for ' + fmtDuration(off.seconds) + ', Lumen kept the filters humming softly at ' + Math.round(off.efficiency * 100) + '% efficiency.',
        st.profile
      );
      el.offlineGains.innerHTML =
        '<div class="offline-gain-chip"><strong>+' + fmtNum(off.solar) + '</strong><span>☀ Solar</span></div>' +
        '<div class="offline-gain-chip"><strong>+' + fmtNum(off.bio) + '</strong><span>✦ Bio-Matter</span></div>' +
        '<div class="offline-gain-chip"><strong>+' + fmtNum(off.trust) + '</strong><span>♡ Trust</span></div>' +
        '<div class="offline-gain-chip"><strong>+' + fmtNum(off.scrub) + '</strong><span>Scrubbed</span></div>';
      el.modalOffline.hidden = false;
    }

    // 100ms game simulation loop + 10s autosave
    var lastTick = Date.now();
    var saveAcc = 0;
    window.setInterval(function () {
      var now = Date.now();
      var dt = Math.min((now - lastTick) / 1000, 1.0);
      lastTick = now;
      moodTick += dt;
      saveAcc += dt;
      engine.tick(dt);
      updateNumbers();
      if (saveAcc >= 10) {
        saveAcc = 0;
        engine.save(now);
      }
    }, 100);

    window.addEventListener('beforeunload', function () {
      engine.save();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
