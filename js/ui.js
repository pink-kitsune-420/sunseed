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
    var pairs = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    var out = '';
    var n = num;
    for (var i = 0; i < pairs.length; i++) {
      while (n >= pairs[i][0]) { out += pairs[i][1]; n -= pairs[i][0]; }
    }
    return out || String(num);
  }

  function formatCostLabel(key, val) {
    var label = key === 'solar' ? '⚡ Wh'
      : (key === 'water' ? '💧 L'
      : (key === 'bio' ? '🌱 Bio'
      : (key === 'sprouts' ? '☘ Sprouts'
      : (key === 'algae' ? '🧪 Algae'
      : (key === 'biochar' ? '🍄 Biochar'
      : (key === 'timber' ? '🪵 Wood'
      : (key === 'glass' ? '🪟 Glass'
      : (key === 'parts' ? '⚙ Hardware'
      : (key === 'solarCells' ? '☀️ Solar Cells'
      : (key === 'cells' ? '🔋 Cells'
      : (key === 'electronics' ? '🔌 Elec'
      : (key === 'circuits' ? '💾 Circuits'
      : (key === 'credits' ? '🪙 Credits' : '♡ Standing')))))))))))));
    return fmtNum(val) + ' ' + label;
  }

  function formatCompactCost(costObj) {
    var icons = { timber: '🪵', glass: '🪟', parts: '⚙', solarCells: '☀️', cells: '🔋', electronics: '🔌', circuits: '💾', bio: '🌱', credits: '🪙' };
    return Object.keys(costObj || {}).map(function (k) {
      return (icons[k] || '') + fmtNum(costObj[k]);
    }).join(' ');
  }

  function describeUnitOutput(u) {
    var parts = [];
    if (u.batteryCap > 0) parts.push('+' + u.batteryCap + ' Wh max battery');
    if (u.waterCap > 0) parts.push('+' + u.waterCap + ' L rain barrel');
    if (u.workerSlots > 0) parts.push('+' + u.workerSlots + ' AI Worker (max ' + (u.maxCount || 6) + ')');
    if (u.waterPerSec > 0) parts.push('+' + u.waterPerSec + 'L/s 💧');
    if (u.hydroPerSec > 0 || u.rainHydroPerSec > 0) parts.push('+' + (u.hydroPerSec || 0) + 'W (+' + (u.rainHydroPerSec || 0) + 'W in 🌧 Rain)');
    if (u.solarPerSec > 0) parts.push('+' + u.solarPerSec + 'W' + (u.sunIndependent ? ' (Night & Rain · +55% Breezy)' : ''));
    if (u.powerUse > 0) parts.push('−' + u.powerUse + 'W');
    if (u.sproutsPerSec > 0) parts.push('+' + u.sproutsPerSec + '☘/s');
    if (u.algaePerSec > 0) parts.push('+' + u.algaePerSec + '🧪/s');
    if (u.biocharPerSec > 0) parts.push('+' + u.biocharPerSec + '🍄/s');
    if (u.bioPerSec > 0) parts.push('+' + u.bioPerSec + '🌱/s');
    if (u.timberPerSec > 0) parts.push('+' + u.timberPerSec + '🪵/s');
    if (u.glassPerSec > 0) parts.push('+' + u.glassPerSec + '🪟/s');
    if (u.partsPerSec > 0) parts.push('+' + u.partsPerSec + '⚙/s');
    if (u.solarCellsPerSec > 0) parts.push('+' + u.solarCellsPerSec + '☀️/s');
    if (u.cellsPerSec > 0) parts.push('+' + u.cellsPerSec + '🔋/s');
    if (u.electronicsPerSec > 0) parts.push('+' + u.electronicsPerSec + '🔌/s');
    if (u.circuitsPerSec > 0) parts.push('+' + u.circuitsPerSec + '💾/s');
    if (u.trustPerSec > 0) parts.push('+' + u.trustPerSec + '♡/s');
    if (u.scrubPerSec > 0) parts.push('clears ' + u.scrubPerSec + ' smog/s');
    if (u.buildSec > 0) parts.push('⏱ ' + u.buildSec + 's');
    return parts.join(' · ');
  }

  function boot() {
    var engine = Sunseed.createEngine();
    var loadRes = engine.load();
    var activeTab = 'bench';
    var activeLumenSub = 'lab';
    var buyQty = '1';
    var showBoughtUpgrades = false;
    var hardResetArmed = false;
    var moodTick = 0;
    var lastMoodSeed = -1;
    var inspectedExplore = {};
    var mobileTabletOpen = false;
    var mobileDialogueWasOpen = false;
    var mobileTabletWasOpenBeforeDialogue = false;
    var unseenTabs = {};
    var activeBannerTarget = null;

    var el = {
      cabinetRoot: document.getElementById('cabinet-root'),
      stageLeft: document.querySelector('.stage-left'),
      workshopShell: document.getElementById('workshop-shell'),
      terminalFoot: document.querySelector('.terminal-bezel-foot'),
      termLed: document.getElementById('term-led'),
      termBrandLabel: document.getElementById('term-brand-label'),
      termStatusReadout: document.getElementById('term-status-readout'),
      biomeBadge: document.getElementById('biome-badge'),
      seasonBadge: document.getElementById('season-badge'),
      resSolarVal: document.getElementById('res-solar-val'),
      resSolarRate: document.getElementById('res-solar-rate'),
      pillSolar: document.getElementById('pill-solar'),
      modalPower: document.getElementById('modal-power'),
      btnOpenPowerDiag: document.getElementById('btn-open-power-diag'),
      btnPowerClose: document.getElementById('btn-power-close'),
      btnModalEco: document.getElementById('btn-modal-eco'),
      toggleModalAutoEco: document.getElementById('toggle-modal-auto-eco'),
      marketWeatherLine: document.getElementById('market-weather-line'),
      marketForecastLine: document.getElementById('market-forecast-line'),
      pillWater: document.getElementById('pill-water'),
      resWaterVal: document.getElementById('res-water-val'),
      resWaterRate: document.getElementById('res-water-rate'),
      resBioVal: document.getElementById('res-bio-val'),
      resBioRate: document.getElementById('res-bio-rate'),
      pillParts: document.getElementById('pill-parts'),
      resPartsVal: document.getElementById('res-parts-val'),
      resPartsRate: document.getElementById('res-parts-rate'),
      pillTrust: document.getElementById('pill-trust'),
      resTrustVal: document.getElementById('res-trust-val'),
      resTrustRate: document.getElementById('res-trust-rate'),
      resHarmonyCard: document.getElementById('res-harmony-card'),
      resHarmonyVal: document.getElementById('res-harmony-val'),
      btnSound: document.getElementById('btn-sound'),
      soundIcon: document.getElementById('sound-icon'),
      btnProfile: document.getElementById('btn-profile'),
      btnSettings: document.getElementById('btn-settings'),

      canvas: document.getElementById('horizon-canvas'),
      letterOverlay: document.getElementById('letter-overlay'),
      letterBody: document.getElementById('letter-body'),
      stageLabel: document.getElementById('stage-label'),
      hoverHint: document.getElementById('hover-hint'),
      dayWeatherChip: document.getElementById('day-weather-chip'),
      btnCareMoment: document.getElementById('btn-care-moment'),
      careMomentIcon: document.getElementById('care-moment-icon'),
      careMomentText: document.getElementById('care-moment-text'),
      greenhouseBenchTray: document.getElementById('greenhouse-bench-tray'),
      lumenGuideStrip: document.getElementById('lumen-guide-strip'),
      lumenGuideSpeaker: document.getElementById('lumen-guide-speaker'),
      lumenGuideText: document.getElementById('lumen-guide-text'),
      btnSkipTut: document.getElementById('btn-skip-tut'),
      workshopActivityBar: document.getElementById('workshop-activity-bar'),
      actPillHands: document.getElementById('act-pill-hands'),
      actPillAi: document.getElementById('act-pill-ai'),
      workshopActivityDrawer: document.getElementById('workshop-activity-drawer'),
      activityDrawerTitle: document.getElementById('activity-drawer-title'),
      activityDrawerBody: document.getElementById('activity-drawer-body'),
      btnCloseActivityDrawer: document.getElementById('btn-close-activity-drawer'),
      autoSortToggleWrap: document.getElementById('auto-sort-toggle-wrap'),
      toggleAutoSort: document.getElementById('toggle-auto-sort'),
      quickCareActions: document.getElementById('quick-care-actions'),
      btnQuickWipe: document.getElementById('btn-quick-wipe'),
      quickWipeFill: document.getElementById('quick-wipe-fill'),
      quickWipeLabel: document.getElementById('quick-wipe-label'),
      quickWipeSub: document.getElementById('quick-wipe-sub'),
      btnQuickSalvage: document.getElementById('btn-quick-salvage'),
      quickSalvageFill: document.getElementById('quick-salvage-fill'),
      quickSalvageLabel: document.getElementById('quick-salvage-label'),
      quickSalvageSub: document.getElementById('quick-salvage-sub'),
      btnQuickWater: document.getElementById('btn-quick-water'),
      quickWaterFill: document.getElementById('quick-water-fill'),
      quickWaterLabel: document.getElementById('quick-water-label'),
      quickWaterSub: document.getElementById('quick-water-sub'),
      btnQuickDynamo: document.getElementById('btn-quick-dynamo'),
      quickDynamoFill: document.getElementById('quick-dynamo-fill'),
      quickDynamoLabel: document.getElementById('quick-dynamo-label'),
      quickDynamoSub: document.getElementById('quick-dynamo-sub'),
      btnQuickEco: document.getElementById('btn-quick-eco'),
      quickEcoLabel: document.getElementById('quick-eco-label'),
      quickEcoSub: document.getElementById('quick-eco-sub'),
      stewardStrip: document.getElementById('steward-strip'),
      btnStewardHarvestAll: document.getElementById('btn-steward-harvest-all'),
      btnStewardWaterAll: document.getElementById('btn-steward-water-all'),
      btnStewardTuning: document.getElementById('btn-steward-tuning'),
      btnStewardBasket: document.getElementById('btn-steward-basket'),
      btnStewardCoop: document.getElementById('btn-steward-coop'),
      terminalDrawerHandle: document.getElementById('terminal-drawer-handle'),
      btnTabletMinimize: document.getElementById('btn-tablet-minimize'),
      mobileTabletDock: document.getElementById('mobile-tablet-dock'),
      dockBtnBench: document.getElementById('dock-btn-bench'),
      dockDotSupply: document.getElementById('dock-dot-supply'),
      dockBtnLumen: document.getElementById('dock-btn-lumen'),
      dockBtnBuild: document.getElementById('dock-btn-build'),
      dockBtnUpgrades: document.getElementById('dock-btn-upgrades'),
      dockBtnHarmony: document.getElementById('dock-btn-harmony'),
      dockBtnJournal: document.getElementById('dock-btn-journal'),
      dockDotLumen: document.getElementById('dock-dot-lumen'),
      dockDotBuild: document.getElementById('dock-dot-build'),
      dockDotUpgrades: document.getElementById('dock-dot-upgrades'),
      dockDotHarmony: document.getElementById('dock-dot-harmony'),
      biomeTitleText: document.getElementById('biome-title-text'),
      pollutionCounter: document.getElementById('pollution-counter'),
      bezelValleyJump: document.getElementById('bezel-valley-jump'),
      bezelTrackJump: document.getElementById('bezel-track-jump'),
      bezelLandmarkPips: document.getElementById('bezel-landmark-pips'),
      btnBezelRestore: document.getElementById('btn-bezel-restore'),
      restorationProgressbar: document.getElementById('restoration-progressbar'),
      restorationFill: document.getElementById('restoration-fill'),
      restorationPct: document.getElementById('restoration-pct'),
      scrubRate: document.getElementById('scrub-rate'),
      btnJourneyOpen: document.getElementById('btn-journey-open'),

      workshopDeck: document.getElementById('workshop-deck'),
      tabletStockStrip: document.getElementById('tablet-stock-strip'),
      dlgBox: document.getElementById('dialogue-box'),
      dlgPortraitFrame: document.getElementById('dlg-portrait-frame'),
      dlgPortraitImg: document.getElementById('dlg-portrait-img'),
      dlgPortraitGlyph: document.getElementById('dlg-portrait-glyph'),
      dlgSpeaker: document.getElementById('dlg-speaker'),
      dlgBodyArea: document.getElementById('dlg-body-area'),
      dlgTag: document.getElementById('dlg-tag'),
      dlgSkipBtn: document.getElementById('dlg-skip-btn'),
      dlgNextBtn: document.getElementById('dlg-next-btn'),
      dlgLetterCard: document.getElementById('dlg-letter-card'),
      dlgText: document.getElementById('dlg-text'),
      dlgChoices: document.getElementById('dlg-choices'),
      dlgInlineIdentity: document.getElementById('dlg-inline-identity'),

      inName: document.getElementById('in-name'),
      inGenderChoices: document.getElementById('in-gender-choices'),
      inPronounChoices: document.getElementById('in-pronoun-choices'),
      inCustomFields: document.getElementById('in-custom-fields'),
      inSubSummary: document.getElementById('in-sub-summary'),
      inCpSubj: document.getElementById('in-cp-subj'),
      inCpObj: document.getElementById('in-cp-obj'),
      inCpPoss: document.getElementById('in-cp-poss'),
      inCpPossInd: document.getElementById('in-cp-poss-ind'),
      inCpRefl: document.getElementById('in-cp-refl'),
      inCpPlural: document.getElementById('in-cp-plural'),
      inPronounPreview: document.getElementById('in-pronoun-preview'),
      btnInlineSkip: document.getElementById('btn-inline-skip'),

      // Interactive Greenhouse Bench & Field Terminal Supplies
      supplyAlertDot: document.getElementById('supply-alert-dot'),
      lumenSubtabs: document.getElementById('lumen-subtabs'),
      btnLumenSubLab: document.getElementById('btn-lumen-sub-lab'),
      btnLumenSubGear: document.getElementById('btn-lumen-sub-gear'),
      labReadyDot: document.getElementById('lab-ready-dot'),
      gearReadyDot: document.getElementById('gear-ready-dot'),
      lumenLabCol: document.getElementById('lumen-lab-col'),
      lumenGearCol: document.getElementById('lumen-gear-col'),
      lumenGearLockedNote: document.getElementById('lumen-gear-locked-note'),
      tuningBoostBanner: document.getElementById('tuning-boost-banner'),
      tuningBoostText: document.getElementById('tuning-boost-text'),
      ramUsageChip: document.getElementById('ram-usage-chip'),
      ramUsageFill: document.getElementById('ram-usage-fill'),
      ramCapSub: document.getElementById('ram-cap-sub'),
      clusterWorkersList: document.getElementById('cluster-workers-list'),
      miniModelsSection: document.getElementById('mini-models-section'),
      miniModelsLockedHint: document.getElementById('mini-models-locked-hint'),
      codingCountChip: document.getElementById('coding-count-chip'),
      codingActiveWrap: document.getElementById('coding-active-wrap'),
      codingActiveTitle: document.getElementById('coding-active-title'),
      codingActiveNote: document.getElementById('coding-active-note'),
      codingActiveStep: document.getElementById('coding-active-step'),
      codingActivePct: document.getElementById('coding-active-pct'),
      codingActiveFill: document.getElementById('coding-active-fill'),
      codingActiveMeta: document.getElementById('coding-active-meta'),
      btnCancelCoding: document.getElementById('btn-cancel-coding'),
      codingReviewWrap: document.getElementById('coding-review-wrap'),
      codingRevTitle: document.getElementById('coding-rev-title'),
      codingRevPrompt: document.getElementById('coding-rev-prompt'),
      codingChoices: document.getElementById('coding-choices'),
      codingSpecsList: document.getElementById('coding-specs-list'),
      codingShippedChips: document.getElementById('coding-shipped-chips'),
      codingLockedHint: document.getElementById('coding-locked-hint'),
      codesignStatusChip: document.getElementById('codesign-status-chip'),
      codesignIdleWrap: document.getElementById('codesign-idle-wrap'),
      btnStartCodesign: document.getElementById('btn-start-codesign'),
      tuningsSolvedList: document.getElementById('tunings-solved-list'),
      codesignSimWrap: document.getElementById('codesign-sim-wrap'),
      codesignSimTitle: document.getElementById('codesign-sim-title'),
      codesignSimPct: document.getElementById('codesign-sim-pct'),
      codesignSimFill: document.getElementById('codesign-sim-fill'),
      codesignSimDraw: document.getElementById('codesign-sim-draw'),
      btnCancelCodesign: document.getElementById('btn-cancel-codesign'),
      codesignReviewWrap: document.getElementById('codesign-review-wrap'),
      codesignRevTitle: document.getElementById('codesign-rev-title'),
      codesignRevPrompt: document.getElementById('codesign-rev-prompt'),
      codesignChoices: document.getElementById('codesign-choices'),
      modelsSpeedChip: document.getElementById('models-speed-chip'),
      modelsList: document.getElementById('models-list'),
      benchLayout: document.getElementById('bench-layout'),
      benchBaysCol: document.getElementById('bench-bays-col'),
      benchSupplyCol: document.getElementById('bench-supply-col'),
      benchNoDeathHint: document.getElementById('bench-no-death-hint'),
      planterCountLabel: document.getElementById('planter-count-label'),
      btnAddPlanter: document.getElementById('btn-add-planter'),
      bayGuideBar: document.getElementById('bay-guide-bar'),
      pantrySprouts: document.getElementById('pantry-sprouts'),
      pantrySproutsVal: document.getElementById('pantry-sprouts-val'),
      btnProcSprouts: document.getElementById('btn-proc-sprouts'),
      btnBarterSprouts: document.getElementById('btn-barter-sprouts'),
      pantryAlgae: document.getElementById('pantry-algae'),
      pantryAlgaeVal: document.getElementById('pantry-algae-val'),
      btnProcAlgae: document.getElementById('btn-proc-algae'),
      btnBarterAlgae: document.getElementById('btn-barter-algae'),
      pantryBiochar: document.getElementById('pantry-biochar'),
      pantryBiocharVal: document.getElementById('pantry-biochar-val'),
      btnProcBiochar: document.getElementById('btn-proc-biochar'),
      btnBarterBiochar: document.getElementById('btn-barter-biochar'),
      pantryCreditsChip: document.getElementById('pantry-credits-chip'),
      pantryCreditsVal: document.getElementById('pantry-credits-val'),
      pantryAutoWrap: document.getElementById('pantry-auto-wrap'),
      toggleAutoProcess: document.getElementById('toggle-auto-process'),
      cropUnlockCard: document.getElementById('crop-unlock-card'),
      cropUnlockTitle: document.getElementById('crop-unlock-title'),
      cropUnlockDesc: document.getElementById('crop-unlock-desc'),
      cropUnlockCosts: document.getElementById('crop-unlock-costs'),
      btnUnlockCrop: document.getElementById('btn-unlock-crop'),
      plantersGrid: document.getElementById('planters-grid'),
      pantryBar: document.getElementById('pantry-bar'),
      shadeRackSection: document.getElementById('shade-rack-section'),
      shadeCountLabel: document.getElementById('shade-count-label'),
      btnAddShadeBay: document.getElementById('btn-add-shade-bay'),
      shadePlantersGrid: document.getElementById('shade-planters-grid'),
      clarityPctChip: document.getElementById('clarity-pct-chip'),
      weatherStatus: document.getElementById('weather-status'),
      batteryWhLabel: document.getElementById('battery-wh-label'),
      batteryBankFill: document.getElementById('battery-bank-fill'),
      claritySub: document.getElementById('clarity-sub'),
      weatherForecastLine: document.getElementById('weather-forecast-line'),
      powerBalanceLine: document.getElementById('power-balance-line'),
      powerLoadsLine: document.getElementById('power-loads-line'),
      powerDiagBox: document.getElementById('power-diag-box'),
      powerDiagText: document.getElementById('power-diag-text'),
      btnPowerDiagFix: document.getElementById('btn-power-diag-fix'),
      btnEcoMode: document.getElementById('btn-eco-mode'),
      toggleAutoEcoNight: document.getElementById('toggle-auto-eco-night'),
      waterCapChip: document.getElementById('water-cap-chip'),
      waterCostSub: document.getElementById('water-cost-sub'),
      waterRefillRate: document.getElementById('water-refill-rate'),
      waterCisternFill: document.getElementById('water-cistern-fill'),
      coopCreditsChip: document.getElementById('coop-credits-chip'),
      stationSalvage: document.getElementById('station-salvage'),
      scrapPileStatus: document.getElementById('scrap-pile-status'),
      scrapRefillRate: document.getElementById('scrap-refill-rate'),
      scrapPileFill: document.getElementById('scrap-pile-fill'),
      recycleBinBar: document.getElementById('recycle-bin-bar'),
      binTimber: document.getElementById('bin-timber'),
      binTimberVal: document.getElementById('bin-timber-val'),
      btnBuyTimber: document.getElementById('btn-buy-timber'),
      binGlass: document.getElementById('bin-glass'),
      binGlassVal: document.getElementById('bin-glass-val'),
      btnBuyGlass: document.getElementById('btn-buy-glass'),
      binParts: document.getElementById('bin-parts'),
      binPartsVal: document.getElementById('bin-parts-val'),
      btnBuyParts: document.getElementById('btn-buy-parts'),
      binSolarCells: document.getElementById('bin-solar-cells'),
      binSolarCellsVal: document.getElementById('bin-solar-cells-val'),
      btnBuySolarCells: document.getElementById('btn-buy-solar-cells'),
      binCells: document.getElementById('bin-cells'),
      binCellsVal: document.getElementById('bin-cells-val'),
      btnCraftCells: document.getElementById('btn-craft-cells'),
      btnBuyCells: document.getElementById('btn-buy-cells'),
      binElectronics: document.getElementById('bin-electronics'),
      binElectronicsVal: document.getElementById('bin-electronics-val'),
      btnCraftElec: document.getElementById('btn-craft-elec'),
      btnBuyElec: document.getElementById('btn-buy-elec'),
      binCircuits: document.getElementById('bin-circuits'),
      binCircuitsVal: document.getElementById('bin-circuits-val'),
      btnCraftCirc: document.getElementById('btn-craft-circ'),
      btnBuyCirc: document.getElementById('btn-buy-circ'),
      salvageHaulLine: document.getElementById('salvage-haul-line'),
      salvageSub: document.getElementById('salvage-sub'),

      lumenTierSection: document.getElementById('lumen-tier-section'),
      lumenModesSection: document.getElementById('lumen-modes-section'),
      tabBtnLumen: document.getElementById('tab-btn-lumen'),
      lumenNewDot: document.getElementById('lumen-new-dot'),
      tabBtnBuild: document.getElementById('tab-btn-build'),
      buildNewDot: document.getElementById('build-new-dot'),
      tabBtnUpgrades: document.getElementById('tab-btn-upgrades'),
      upgradesNewDot: document.getElementById('upgrades-new-dot'),
      tabBtnHarmony: document.getElementById('tab-btn-harmony'),
      lumenUnlockBanner: document.getElementById('lumen-unlock-banner'),
      unlockBannerTitle: document.getElementById('unlock-banner-title'),
      unlockBannerText: document.getElementById('unlock-banner-text'),
      btnUnlockBannerGo: document.getElementById('btn-unlock-banner-go'),
      btnUnlockBannerClose: document.getElementById('btn-unlock-banner-close'),

      engLevelChip: document.getElementById('eng-level-chip'),
      engXpFill: document.getElementById('eng-xp-fill'),
      engBonusSub: document.getElementById('eng-bonus-sub'),
      lumenTasksChip: document.getElementById('lumen-tasks-chip'),
      lumenBattChip: document.getElementById('lumen-batt-chip'),
      lumenBattFill: document.getElementById('lumen-batt-fill'),
      lumenBattSub: document.getElementById('lumen-batt-sub'),
      btnChargeLumen: document.getElementById('btn-charge-lumen'),
      workerPolicyCard: document.getElementById('worker-policy-card'),
      workerPolicyChip: document.getElementById('worker-policy-chip'),
      workerPolicyRow: document.getElementById('worker-policy-row'),
      workerPolicyDesc: document.getElementById('worker-policy-desc'),
      standingCard: document.getElementById('standing-card'),
      standingTierChip: document.getElementById('standing-tier-chip'),
      standingXpFill: document.getElementById('standing-xp-fill'),
      standingSub: document.getElementById('standing-sub'),
      standingPerksLine: document.getElementById('standing-perks-line'),
      standingBotsLine: document.getElementById('standing-bots-line'),
      btnShareBasket: document.getElementById('btn-share-basket'),
      coopCard: document.getElementById('coop-card'),
      coopCountChip: document.getElementById('coop-count-chip'),
      coopActiveBox: document.getElementById('coop-active-box'),
      coopActiveBadge: document.getElementById('coop-active-badge'),
      coopActiveTitle: document.getElementById('coop-active-title'),
      coopActivePrompt: document.getElementById('coop-active-prompt'),
      coopProgressWrap: document.getElementById('coop-progress-wrap'),
      coopPhaseLabel: document.getElementById('coop-phase-label'),
      coopPhasePct: document.getElementById('coop-phase-pct'),
      coopProgressFill: document.getElementById('coop-progress-fill'),
      coopReadyWrap: document.getElementById('coop-ready-wrap'),
      coopFindingLine: document.getElementById('coop-finding-line'),
      coopReadyReward: document.getElementById('coop-ready-reward'),
      coopReadyCosts: document.getElementById('coop-ready-costs'),
      btnCoopCancel: document.getElementById('btn-coop-cancel'),
      btnCoopAssemble: document.getElementById('btn-coop-assemble'),
      coopBusyResearchBar: document.getElementById('coop-busy-research-bar'),
      coopBusyResearchText: document.getElementById('coop-busy-research-text'),
      btnCoopPauseResearch: document.getElementById('btn-coop-pause-research'),
      researchActiveCard: document.getElementById('research-active-card'),
      researchActiveHeader: document.getElementById('research-active-header'),
      researchSlotsChip: document.getElementById('research-slots-chip'),
      researchActiveList: document.getElementById('research-active-list'),
      toggleShowCoopDone: document.getElementById('toggle-show-coop-done'),
      coopChecklist: document.getElementById('coop-checklist'),
      printerCard: document.getElementById('printer-card'),
      printerStatusChip: document.getElementById('printer-status-chip'),
      printerActiveWrap: document.getElementById('printer-active-wrap'),
      printerActiveLabel: document.getElementById('printer-active-label'),
      printerActivePct: document.getElementById('printer-active-pct'),
      printerProgressFill: document.getElementById('printer-progress-fill'),
      printerList: document.getElementById('printer-list'),
      lumenTogglesRow: document.getElementById('lumen-toggles-row'),
      toggleAutoWater: document.getElementById('toggle-auto-water'),
      toggleAutoHarvestWrap: document.getElementById('toggle-autoharvest-wrap'),
      toggleAutoHarvest: document.getElementById('toggle-auto-harvest'),
      lumenTierChip: document.getElementById('lumen-tier-chip'),
      stepTier1: document.getElementById('step-tier-1'),
      stepTier2: document.getElementById('step-tier-2'),
      stepTier3: document.getElementById('step-tier-3'),
      stepTier4: document.getElementById('step-tier-4'),
      lumenTierCard: document.getElementById('lumen-tier-card'),
      lumenTierName: document.getElementById('lumen-tier-name'),
      lumenTierEff: document.getElementById('lumen-tier-eff'),
      lumenTierDesc: document.getElementById('lumen-tier-desc'),
      lumenTierSketch: document.getElementById('lumen-tier-sketch'),
      lumenTierProgressWrap: document.getElementById('lumen-tier-progress-wrap'),
      lumenTierProgressLabel: document.getElementById('lumen-tier-progress-label'),
      lumenTierProgressPct: document.getElementById('lumen-tier-progress-pct'),
      lumenTierProgressFill: document.getElementById('lumen-tier-progress-fill'),
      lumenTierCosts: document.getElementById('lumen-tier-costs'),
      btnLumenTier: document.getElementById('btn-lumen-tier'),

      btnElenaLetter: document.getElementById('btn-elena-letter'),
      btnChatLumen: document.getElementById('btn-chat-lumen'),
      chatUnreadDot: document.getElementById('chat-unread-dot'),
      lumenModeRow: document.getElementById('lumen-mode-row'),
      modeDescLine: document.getElementById('mode-desc-line'),

      buildQueueCard: document.getElementById('build-queue-card'),
      buildQueueCount: document.getElementById('build-queue-count'),
      buildActiveLabel: document.getElementById('build-active-label'),
      buildActivePct: document.getElementById('build-active-pct'),
      buildProgressFill: document.getElementById('build-progress-fill'),
      btnCancelHeadBuild: document.getElementById('btn-cancel-head-build'),
      buildQueueList: document.getElementById('build-queue-list'),
      buildBadge: document.getElementById('build-badge'),
      unitsList: document.getElementById('units-list'),
      botWorkshopSection: document.getElementById('bot-workshop-section'),
      upgradesBadge: document.getElementById('upgrades-badge'),
      upgradesSummary: document.getElementById('upgrades-summary'),
      toggleShowBought: document.getElementById('toggle-show-bought'),
      upgradesList: document.getElementById('upgrades-list'),

      harmonyBadge: document.getElementById('harmony-badge'),
      missionChapterCard: document.getElementById('mission-chapter-card'),
      missionChapterTitle: document.getElementById('mission-chapter-title'),
      missionChapterChip: document.getElementById('mission-chapter-chip'),
      missionChapterSub: document.getElementById('mission-chapter-sub'),
      missionObjectivesList: document.getElementById('mission-objectives-list'),
      missionRewardLine: document.getElementById('mission-reward-line'),
      btnClaimChapter: document.getElementById('btn-claim-chapter'),
      hotspotsCountChip: document.getElementById('hotspots-count-chip'),
      hotspotActiveBox: document.getElementById('hotspot-active-box'),
      hotspotActiveName: document.getElementById('hotspot-active-name'),
      hotspotSynergyChip: document.getElementById('hotspot-synergy-chip'),
      hotspotWhoLine: document.getElementById('hotspot-who-line'),
      hotspotActiveDesc: document.getElementById('hotspot-active-desc'),
      hotspotProgressText: document.getElementById('hotspot-progress-text'),
      hotspotProgressPct: document.getElementById('hotspot-progress-pct'),
      hotspotProgressFill: document.getElementById('hotspot-progress-fill'),
      hotspotSetupWrap: document.getElementById('hotspot-setup-wrap'),
      hotspotSetupHead: document.getElementById('hotspot-setup-head'),
      hotspotSetupList: document.getElementById('hotspot-setup-list'),
      hotspotScanIdle: document.getElementById('hotspot-scan-idle'),
      hotspotScanHint: document.getElementById('hotspot-scan-hint'),
      btnScanHotspot: document.getElementById('btn-scan-hotspot'),
      hotspotScanRunning: document.getElementById('hotspot-scan-running'),
      hotspotScanLabel: document.getElementById('hotspot-scan-label'),
      hotspotScanPct: document.getElementById('hotspot-scan-pct'),
      hotspotScanFill: document.getElementById('hotspot-scan-fill'),
      hotspotScanDraw: document.getElementById('hotspot-scan-draw'),
      btnCancelScan: document.getElementById('btn-cancel-scan'),
      hotspotMatchBox: document.getElementById('hotspot-match-box'),
      hotspotScanNote: document.getElementById('hotspot-scan-note'),
      hotspotMatchChips: document.getElementById('hotspot-match-chips'),
      hotspotRestoreWrap: document.getElementById('hotspot-restore-wrap'),
      hotspotRestorePerk: document.getElementById('hotspot-restore-perk'),
      btnRestoreHotspot: document.getElementById('btn-restore-hotspot'),
      landmarksList: document.getElementById('landmarks-list'),
      harmonySectionWrap: document.getElementById('harmony-section-wrap'),
      harmonySeedsBig: document.getElementById('harmony-seeds-big'),
      harmonyPending: document.getElementById('harmony-pending'),
      btnJourneyPanel: document.getElementById('btn-journey-panel'),
      biomeAiSummary: document.getElementById('biome-ai-summary'),
      perksList: document.getElementById('perks-list'),
      atlasList: document.getElementById('atlas-list'),

      journalCount: document.getElementById('journal-count'),
      journalFeed: document.getElementById('journal-feed'),
      autosaveStatus: document.getElementById('autosave-status'),
      toastBox: document.getElementById('toast-box'),

      modalIdentity: document.getElementById('modal-identity'),
      identityForm: document.getElementById('identity-form'),
      inputName: document.getElementById('input-name'),
      genderChoices: document.getElementById('gender-choices'),
      pronounChoices: document.getElementById('pronoun-choices'),
      modalSubSummary: document.getElementById('modal-sub-summary'),
      customPronounFields: document.getElementById('custom-pronoun-fields'),
      cpSubj: document.getElementById('cp-subj'),
      cpObj: document.getElementById('cp-obj'),
      cpPoss: document.getElementById('cp-poss'),
      cpPossInd: document.getElementById('cp-poss-ind'),
      cpRefl: document.getElementById('cp-refl'),
      cpPlural: document.getElementById('cp-plural'),
      pronounPreview: document.getElementById('pronoun-preview'),
      btnIdentityCancel: document.getElementById('btn-identity-cancel'),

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
      btnReplayPrologue: document.getElementById('btn-replay-prologue'),
      btnSaveNow: document.getElementById('btn-save-now'),
      btnExport: document.getElementById('btn-export'),
      btnImport: document.getElementById('btn-import'),
      saveTextarea: document.getElementById('save-textarea'),
      btnHardReset: document.getElementById('btn-hard-reset'),
      btnSettingsClose: document.getElementById('btn-settings-close'),

      modalStanding: document.getElementById('modal-standing'),
      modalStandingKicker: document.getElementById('modal-standing-kicker'),
      standingModalTitle: document.getElementById('standing-modal-title'),
      modalStandingDesc: document.getElementById('modal-standing-desc'),
      modalStandingFill: document.getElementById('modal-standing-fill'),
      modalStandingProgress: document.getElementById('modal-standing-progress'),
      modalStandingTiers: document.getElementById('modal-standing-tiers'),
      btnModalShareBasket: document.getElementById('btn-modal-share-basket'),
      btnStandingClose: document.getElementById('btn-standing-close')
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
      el.biomeAiSummary.textContent = 'Problem: ' + biome.aiProblem + ' Lumen’s role: ' + biome.aiRole;
    }

    // Build Lumen's 3 Focus Mode buttons once
    var modeBtnMap = {};
    Sunseed.LUMEN_MODES.forEach(function (m) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mode-btn';
      btn.innerHTML = m.icon + ' ' + m.shortName + '<span>' + m.effectLabel.split(' · ')[0] + '</span>';
      btn.addEventListener('click', function () {
        Sunseed.audio.playBuy();
        engine.setLumenMode(m.id);
        updateNumbers();
      });
      el.lumenModeRow.appendChild(btn);
      modeBtnMap[m.id] = btn;
    });

    // Build Idle Parallel Worker Policy buttons once
    var workerPolicyBtnMap = {};
    (Sunseed.IDLE_WORKER_POLICIES || []).forEach(function (pol) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mode-btn';
      btn.innerHTML = pol.icon + ' ' + pol.shortName + '<span>' + pol.effectLabel.split(' / ')[0] + '</span>';
      btn.addEventListener('click', function () {
        if (engine.setIdleWorkerPolicy(pol.id)) {
          Sunseed.audio.playScrub();
          updateNumbers();
        }
      });
      el.workerPolicyRow.appendChild(btn);
      workerPolicyBtnMap[pol.id] = btn;
    });

    function syncPrologueClass(activeQueue) {
      var isPrologue = Boolean((activeQueue && activeQueue.mode === 'intro') || !engine.getState().introComplete);
      el.cabinetRoot.classList.toggle('mode-prologue', isPrologue);
    }

    function showUnlockBanner(title, text, targetTab, btnLabel) {
      activeBannerTarget = targetTab || null;
      el.unlockBannerTitle.textContent = title;
      el.unlockBannerText.textContent = text;
      el.btnUnlockBannerGo.hidden = !targetTab;
      el.btnUnlockBannerGo.textContent = btnLabel || 'Open Tab →';
      el.lumenUnlockBanner.hidden = false;
      if (isMobileViewport() && !mobileTabletOpen) {
        showToast('✨ ' + title);
      }
    }

    function isMobileViewport() {
      return typeof window !== 'undefined' && window.innerWidth <= 680;
    }

    function setLumenSub(sub) {
      activeLumenSub = sub === 'gear' ? 'gear' : 'lab';
      if (el.btnLumenSubLab) el.btnLumenSubLab.classList.toggle('active', activeLumenSub === 'lab');
      if (el.btnLumenSubGear) el.btnLumenSubGear.classList.toggle('active', activeLumenSub === 'gear');
      if (el.lumenLabCol) el.lumenLabCol.hidden = activeLumenSub !== 'lab';
      if (el.lumenGearCol) el.lumenGearCol.hidden = activeLumenSub !== 'gear';
    }

    var modelRowMap = {};
    var lastCodesignSprintSig = '';
    var lastSolvedTuningsSig = '';
    var lastClusterWorkersSig = '';
    var lastCodingSpecsSig = '';
    var lastCodingRevSig = '';
    var lastBezelPipsSig = '';
    var lastMissionSig = '';
    var lastLandmarksSig = '';
    var lastMatchChipsSig = '';
    var lastSetupStepsSig = '';
    var activityDrawerOpen = false;
    var lastActivityDrawerSig = '';
    var dismissedDiagCode = null;
    var highlightedUnitId = null;
    var highlightedUnitUntil = 0;
    function rebuildMiniModelsList() {
      if (!el.modelsList) return;
      modelRowMap = {};
      el.modelsList.innerHTML = '';
      (Sunseed.MINI_MODELS || []).forEach(function (def) {
        var row = document.createElement('div');
        row.className = 'model-row compact';
        var top = document.createElement('div');
        top.className = 'model-compact-top';

        var left = document.createElement('div');
        left.className = 'model-compact-left';
        var titleRow = document.createElement('div');
        titleRow.className = 'model-title-row';
        var nm = document.createElement('strong');
        nm.className = 'coop-title';
        nm.textContent = def.icon + ' ' + def.name;
        var hwChip = document.createElement('span');
        hwChip.className = 'hw-link-chip';
        titleRow.appendChild(nm);
        titleRow.appendChild(hwChip);
        var sub = document.createElement('span');
        sub.className = 'station-sub';
        sub.title = def.desc;
        left.appendChild(titleRow);
        left.appendChild(sub);

        var actions = document.createElement('div');
        actions.className = 'model-compact-actions';
        var chip = document.createElement('span');
        chip.className = 'tiny-chip';
        var ramBtn = document.createElement('button');
        ramBtn.type = 'button';
        ramBtn.className = 'ram-toggle-btn';
        ramBtn.addEventListener('click', function () {
          var res = engine.toggleModelLoaded(def.id);
          if (res.ok) {
            Sunseed.audio.playScrub();
            showToast(res.loaded ? ('🧠 Loaded ' + def.name + ' (' + res.ramGb + ' GB RAM)') : ('⏏ Unloaded ' + def.name + ' (freed ' + res.ramGb + ' GB RAM)'));
            updateNumbers();
          } else if (res.reason === 'no_ram') {
            showToast('Need ' + res.needGb + ' GB free RAM (only ' + res.freeGb + ' GB free) — unload a model or add a Green Compute Node.');
          }
        });
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'buy-btn';
        btn.addEventListener('click', function () {
          var stNow = engine.getState();
          if (stNow.activeTraining && stNow.activeTraining.modelId === def.id) {
            if (engine.cancelModelTraining()) {
              Sunseed.audio.playScrub();
              showToast('⏹ Stopped ' + def.name + ' training (power draw released).');
              updateNumbers();
            }
            return;
          }
          var res = engine.startModelTraining(def.id);
          if (res) {
            Sunseed.audio.playScrub();
            showToast('🧠 Training ' + def.name + ' (−' + res.drawW.toFixed(1) + 'W live draw)…');
            updateNumbers();
          }
        });
        actions.appendChild(chip);
        actions.appendChild(ramBtn);
        actions.appendChild(btn);

        top.appendChild(left);
        top.appendChild(actions);
        row.appendChild(top);

        var trk = document.createElement('div');
        trk.className = 'meter-track';
        var fl = document.createElement('div');
        fl.className = 'meter-fill model';
        trk.appendChild(fl);
        row.appendChild(trk);

        el.modelsList.appendChild(row);
        modelRowMap[def.id] = { row: row, chip: chip, hwChip: hwChip, ramBtn: ramBtn, trk: trk, fl: fl, sub: sub, btn: btn, def: def };
      });
    }

    function syncTerminalHeaderTitle() {
      if (!el.termBrandLabel) return;
      if (!isMobileViewport()) {
        el.termBrandLabel.textContent = 'LUMEN-OS · FIELD TERMINAL';
        return;
      }
      if (dialogue && dialogue.isOpen()) {
        el.termBrandLabel.textContent = 'LUMEN-OS · LUMEN';
        return;
      }
      var names = {
        bench: 'MARKET',
        lumen: 'LUMEN',
        build: 'BUILD',
        upgrades: 'UPGRADES',
        harmony: 'VALLEY',
        journal: 'JOURNAL'
      };
      el.termBrandLabel.textContent = 'LUMEN-OS · ' + (names[activeTab] || 'TERMINAL');
    }

    function setMobileTabletOpen(open) {
      mobileTabletOpen = Boolean(open);
      el.cabinetRoot.classList.toggle('mobile-tablet-open', mobileTabletOpen);
      if (el.workshopShell) {
        el.workshopShell.style.transform = '';
        el.workshopShell.style.transition = '';
      }
      syncTerminalHeaderTitle();
      syncDockActiveStates();
    }

    function syncDockActiveStates() {
      var showActive = mobileTabletOpen && !(dialogue && dialogue.isOpen());
      el.dockBtnBench.classList.toggle('active', showActive && activeTab === 'bench');
      el.dockBtnLumen.classList.toggle('active', showActive && activeTab === 'lumen');
      el.dockBtnBuild.classList.toggle('active', showActive && activeTab === 'build');
      el.dockBtnUpgrades.classList.toggle('active', showActive && activeTab === 'upgrades');
      el.dockBtnHarmony.classList.toggle('active', showActive && activeTab === 'harmony');
      el.dockBtnJournal.classList.toggle('active', showActive && activeTab === 'journal');
    }

    function scrollElementIntoView(targetEl) {
      if (!targetEl || typeof targetEl.scrollIntoView !== 'function') return;
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function focusTutorialTarget(tutStep, openTabIfNeeded) {
      if (!tutStep) return;
      var runScroll = function (fn) {
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
          window.requestAnimationFrame(fn);
        } else {
          fn();
        }
      };
      if (tutStep.id === 'valley_setup') {
        if (openTabIfNeeded) {
          switchTab('harmony');
          if (isMobileViewport()) setMobileTabletOpen(true);
        }
        runScroll(function () {
          scrollElementIntoView(tutStep.subPhase === 'scan' ? el.btnScanHotspot : el.hotspotSetupWrap);
        });
      } else if (tutStep.id === 'build' && tutStep.ready) {
        if (openTabIfNeeded) {
          switchTab('build');
          if (isMobileViewport()) setMobileTabletOpen(true);
        }
        runScroll(function () {
          rebuildUnitsList();
          var targetRef = unitNodeMap[tutStep.focusUnitId || 'mycelium_filter'];
          scrollElementIntoView(targetRef && targetRef.card);
        });
      } else if (tutStep.id === 'build' && !tutStep.ready) {
        if (isMobileViewport() && mobileTabletOpen) setMobileTabletOpen(false);
        runScroll(function () {
          scrollElementIntoView(tutStep.needTimber > 0 ? el.quickCareActions : el.plantersGrid);
        });
      } else if (tutStep.id === 'rinse' || tutStep.id === 'sort') {
        if (isMobileViewport() && mobileTabletOpen) setMobileTabletOpen(false);
        runScroll(function () { scrollElementIntoView(el.quickCareActions); });
      } else if (tutStep.id === 'harvest' || tutStep.id === 'water') {
        if (isMobileViewport() && mobileTabletOpen) setMobileTabletOpen(false);
        runScroll(function () { scrollElementIntoView(el.plantersGrid); });
      } else if (tutStep.id === 'pantry') {
        if (isMobileViewport() && mobileTabletOpen) setMobileTabletOpen(false);
        runScroll(function () { scrollElementIntoView(el.pantryBar); });
      }
    }

    function applyPowerDiagnosisAction(diag, fromModal) {
      if (!diag || !diag.actionKind) return;
      if (el.modalPower) el.modalPower.hidden = true;
      var runScroll = function (fn) {
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
          window.requestAnimationFrame(fn);
        } else {
          fn();
        }
      };
      if (diag.actionKind === 'rinse') {
        if (fromModal && engine.startChore('wipe_panels')) {
          showToast('🧹 Rinsing roof & glass…');
          updateNumbers();
        } else {
          if (isMobileViewport() && mobileTabletOpen) setMobileTabletOpen(false);
          runScroll(function () { scrollElementIntoView(el.quickCareActions); });
        }
      } else if (diag.actionKind === 'crank') {
        if (fromModal && engine.startChore('crank_dynamo')) {
          showToast('⚡ Cranking backup dynamo (+15 Wh)…');
          updateNumbers();
        } else {
          if (isMobileViewport() && mobileTabletOpen) setMobileTabletOpen(false);
          runScroll(function () { scrollElementIntoView(el.quickCareActions); });
        }
      } else if (diag.actionKind === 'auto_eco') {
        engine.setAutoEcoNight(true);
        Sunseed.audio.playSunbeam();
        showToast('🌙 Auto-Eco at Night enabled!');
        updateNumbers();
      } else if (diag.actionKind === 'build_unit' && diag.targetUnitId) {
        highlightedUnitId = diag.targetUnitId;
        highlightedUnitUntil = Date.now() + 4000;
        switchTab('build');
        if (isMobileViewport()) setMobileTabletOpen(true);
        runScroll(function () {
          rebuildUnitsList();
          var targetRef = unitNodeMap[diag.targetUnitId];
          scrollElementIntoView(targetRef && targetRef.card);
        });
      } else if (diag.actionKind === 'activity_drawer') {
        if (isMobileViewport() && mobileTabletOpen) setMobileTabletOpen(false);
        activityDrawerOpen = true;
        lastActivityDrawerSig = '';
        updateNumbers();
        runScroll(function () { scrollElementIntoView(el.workshopActivityDrawer); });
      }
    }

    function switchTab(tabName) {
      activeTab = tabName;
      unseenTabs[tabName] = false;
      if (activeBannerTarget && activeBannerTarget === tabName) {
        el.lumenUnlockBanner.hidden = true;
        activeBannerTarget = null;
      }
      document.querySelectorAll('.tab-btn').forEach(function (b) {
        var isAct = b.dataset.tab === tabName;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });
      document.querySelectorAll('.tab-pane').forEach(function (pane) {
        var show = pane.id === 'tab-' + activeTab;
        pane.hidden = !show;
        pane.classList.toggle('active', show);
      });
      syncTerminalHeaderTitle();
      syncDockActiveStates();
      if (activeTab === 'harmony') renderAtlas();
      updateNumbers();
      var curTut = engine.getTutorialStep();
      if (tabName === 'build' && curTut && curTut.id === 'build' && curTut.ready) {
        focusTutorialTarget(curTut, false);
      } else if (tabName === 'harmony' && curTut && curTut.id === 'valley_setup') {
        focusTutorialTarget(curTut, false);
      }
    }

    function syncDialoguePresentation(open, activeQueue) {
      var isPrologue = Boolean((activeQueue && activeQueue.mode === 'intro') || !engine.getState().introComplete);
      syncPrologueClass(activeQueue);
      if (open && !isPrologue) {
        if (!mobileDialogueWasOpen) {
          mobileDialogueWasOpen = true;
          mobileTabletWasOpenBeforeDialogue = mobileTabletOpen;
          if (isMobileViewport()) setMobileTabletOpen(true);
        }
        if (el.dlgBox.parentNode !== el.workshopShell) {
          el.workshopShell.insertBefore(el.dlgBox, el.terminalFoot);
        }
        el.dlgBox.classList.add('dialogue-in-tablet');
        el.workshopShell.hidden = false;
        el.workshopDeck.hidden = true;
        el.btnChatLumen.hidden = true;
        if (el.btnElenaLetter) el.btnElenaLetter.hidden = true;
        el.cabinetRoot.classList.remove('mode-dialogue');
        el.cabinetRoot.classList.remove('mode-identity');
      } else if (open && isPrologue) {
        mobileDialogueWasOpen = false;
        setMobileTabletOpen(false);
        if (el.dlgBox.parentNode !== el.stageLeft) {
          el.stageLeft.appendChild(el.dlgBox);
        }
        el.dlgBox.classList.remove('dialogue-in-tablet');
        el.workshopDeck.hidden = true;
        el.workshopShell.hidden = true;
        el.btnChatLumen.hidden = true;
        if (el.btnElenaLetter) el.btnElenaLetter.hidden = true;
        el.cabinetRoot.classList.add('mode-dialogue');
      } else {
        if (mobileDialogueWasOpen) {
          mobileDialogueWasOpen = false;
          if (isMobileViewport() && !mobileTabletWasOpenBeforeDialogue) {
            setMobileTabletOpen(false);
          }
        }
        if (el.dlgBox.parentNode !== el.stageLeft) {
          el.stageLeft.appendChild(el.dlgBox);
        }
        el.dlgBox.classList.remove('dialogue-in-tablet');
        el.workshopDeck.hidden = false;
        el.workshopShell.hidden = false;
        el.btnChatLumen.hidden = !engine.getState().introComplete;
        el.cabinetRoot.classList.remove('mode-dialogue');
        el.cabinetRoot.classList.remove('mode-identity');
      }
    }

    function syncDeckMode() {
      syncDialoguePresentation(dialogue.isOpen(), null);
    }

    var horizon = Sunseed.createHorizon(el.canvas, {
      getState: function () { return engine.getState(); },
      hasUnreadChat: function () {
        var st = engine.getState();
        var biome = Sunseed.getBiome(st.biomeIndex);
        return Boolean(st.activeMilestoneId || Sunseed.getNextChat(biome.id, st.seenChats, st).hasUnread);
      },
      canOpenTab: function (tab) {
        var s = engine.getUnlockStage();
        return tab === 'build' ? s >= 1 : (tab === 'upgrades' ? s >= 3 : true);
      },
      onHoverChange: function (target) {
        if (target === 'mug') {
          el.hoverHint.hidden = false;
          el.hoverHint.textContent = '☕ Inspect mug & tools';
        } else if (target === 'shelf') {
          el.hoverHint.hidden = false;
          el.hoverHint.textContent = '📜 Inspect shelf blueprints';
        } else if (target === 'cloth') {
          el.hoverHint.hidden = false;
          el.hoverHint.textContent = '✦ Lift folded cloth';
        } else if (target === 'lumen' && engine.getState().introComplete) {
          el.hoverHint.hidden = false;
          el.hoverHint.textContent = '💬 Click Lumen to chat';
        } else if (target && target.indexOf('bay_') === 0) {
          var bIdx = parseInt(target.slice(4), 10);
          var bSt = engine.getState();
          var bSlot = bSt.planters && bSt.planters[bIdx];
          var bZone = engine.getBayZone(bIdx);
          var bName = bZone === 'sun' ? ('Sun Bay #' + (bIdx + 1)) : ('Shade Rack #' + (bIdx - Sunseed.MAX_SUN_BAYS + 1));
          el.hoverHint.hidden = false;
          if (!bSlot || !bSlot.cropId) {
            el.hoverHint.textContent = '🌱 Click to plant ' + bName;
          } else {
            var bCrop = Sunseed.getCrop(bSlot.cropId);
            if (bSlot.growth >= 100) el.hoverHint.textContent = '🌿 Click to harvest ' + bName + ' (' + bCrop.icon + ')';
            else if (bSlot.moisture < 95) el.hoverHint.textContent = bCrop.actionVerb + ' ' + bName + ' (' + Math.round(bSlot.moisture) + '%)';
            else el.hoverHint.textContent = bCrop.icon + ' ' + bName + ' · ' + Math.round(bSlot.growth) + '%';
          }
        } else if (target === 'ladder') {
          var skSt = engine.getState();
          var skClarity = Math.round(skSt.lumenTier >= 4 ? 100 : skSt.panelClarity);
          el.hoverHint.hidden = false;
          el.hoverHint.textContent = skSt.lumenTier >= 4
            ? '✨ Roof & glass auto-rinsed (100%)'
            : ('🪜 Climb ladder to rinse roof & glass (' + skClarity + '%)');
        } else if (target === 'rain_barrel') {
          var wSt = engine.getState();
          el.hoverHint.hidden = false;
          el.hoverHint.textContent = '💧 Rain Barrel & Yard Well · ' + Math.round(wSt.resources.water || 0) + '/' + Math.round(engine.getMaxWater()) + ' L (Click to Pump Well)';
        } else if (target === 'care_moment') {
          var cmSt = engine.getState();
          var cmDef = (cmSt.activeMoment && Sunseed.CARE_MOMENTS) ? Sunseed.CARE_MOMENTS.find(function (m) { return m.id === cmSt.activeMoment.id; }) : null;
          el.hoverHint.hidden = !cmDef;
          if (cmDef) el.hoverHint.textContent = cmDef.icon + ' ' + cmDef.actionLabel;
        } else if (target === 'battery') {
          var stBat = engine.getState();
          var curWhB = Math.round(stBat.resources.solar || 0);
          var maxWhB = Math.round(engine.getMaxBattery());
          var banksB = (stBat.units && stBat.units.battery_bank) || 0;
          el.hoverHint.hidden = false;
          el.hoverHint.textContent = curWhB < maxWhB - 1
            ? ('⚡ Wall Power Panel · ' + curWhB + '/' + maxWhB + ' Wh (Click to Crank +15 Wh)')
            : ('🔋 Wall Power Panel · ' + curWhB + '/' + maxWhB + ' Wh (Click for Power Details)');
        } else if (target === 'tools') {
          el.hoverHint.hidden = false;
          el.hoverHint.textContent = '♻️ Scrap Crate · Click to Sort Scrap';
        } else if (target === 'shelf_upg') {
          el.hoverHint.hidden = false;
          el.hoverHint.textContent = '🔬 Research & Blueprints';
        } else if (target === 'printer') {
          el.hoverHint.hidden = false;
          el.hoverHint.textContent = '🖨 Solar 3D Printer';
        } else if (target === 'window') {
          el.hoverHint.hidden = false;
          el.hoverHint.textContent = '🌄 Look out at Smog Valley (Open Valley)';
        } else {
          el.hoverHint.hidden = true;
        }
      },
      onBayClick: function (slotIdx) {
        var stB = engine.getState();
        var slot = stB.planters && stB.planters[slotIdx];
        var zone = engine.getBayZone(slotIdx);
        if (!slot || !slot.cropId) {
          var defCrop = zone === 'shade' ? 'mycelium' : 'clover';
          if (engine.plantCrop(slotIdx, defCrop)) {
            Sunseed.audio.playScrub();
            if (horizon) horizon.spawnBayFeedback(slotIdx, '🌱 Planted!', '#9cf0b4');
            updateNumbers();
          }
        } else if (slot.growth >= 100) {
          if (engine.startChore('harvest_bay', { slotIdx: slotIdx })) {
            Sunseed.audio.playScrub();
            if (horizon) horizon.spawnBayFeedback(slotIdx, '🌿 Harvesting…', '#ffe384');
            updateNumbers();
          }
        } else if (slot.moisture < 99) {
          var cB = Sunseed.getCrop(slot.cropId);
          if (engine.startChore('water_bay', { slotIdx: slotIdx })) {
            Sunseed.audio.playScrub();
            if (horizon) {
              var verbTxt = cB.id === 'algae' ? '⚖ Balancing…' : (cB.id === 'mycelium' ? '💧 Misting…' : '💧 Watering…');
              horizon.spawnBayFeedback(slotIdx, verbTxt, '#8ceee2');
            }
            updateNumbers();
          } else if ((stB.resources.water || 0) < engine.getWaterCostPerTend()) {
            if (engine.startChore('filter_water')) {
              Sunseed.audio.playScrub();
              showToast('💧 Rain barrel low — pumping yard well (+18 L)…');
              updateNumbers();
            } else {
              showToast('💧 Rain barrel low — need ' + engine.getWaterCostPerTend() + ' L water!');
            }
          }
        } else {
          if (horizon) horizon.spawnBayFeedback(slotIdx, Math.round(slot.growth) + '%', '#e8f5c4');
        }
      },
      onRainBarrelClick: function () {
        if (engine.startChore('filter_water')) {
          Sunseed.audio.playScrub();
          if (horizon) horizon.spawnFloatingText(510, 126, '💧 Pumping well…', '#8ceee2');
          updateNumbers();
        } else {
          var wSt2 = engine.getState();
          if ((wSt2.resources.water || 0) >= engine.getMaxWater() - 0.5) {
            if (horizon) horizon.spawnFloatingText(510, 126, '💧 Rain barrel full!', '#9ef5cb');
          }
        }
      },
      onCareMomentClick: function () {
        handleCareMomentTrigger();
      },
      onLadderClick: function () {
        var stS = engine.getState();
        if (stS.lumenTier >= 4) {
          if (horizon) horizon.spawnFloatingText(595, 54, '✨ Auto-Rinse Active!', '#9ef5cb');
          return;
        }
        if (engine.startChore('wipe_panels')) {
          Sunseed.audio.playScrub();
          if (horizon) horizon.spawnFloatingText(595, 54, '🪜 Rinsing roof & glass…', '#ffe89c');
          updateNumbers();
        } else if (stS.activeChore && stS.activeChore.type === 'wipe_panels') {
          if (horizon) horizon.spawnFloatingText(595, 54, 'Rinsing glass…', '#fff8dc');
        } else if ((stS.panelClarity || 0) >= 99) {
          if (horizon) horizon.spawnFloatingText(595, 54, '✨ Glass Already Clean!', '#9ef5cb');
        }
      },
      onScrapClick: function () {
        var uStg = engine.getUnlockStage();
        if (uStg < 1) {
          showToast('Complete your first harvest or glass rinse to start sorting scrap!');
          return;
        }
        if (engine.startChore('salvage')) {
          Sunseed.audio.playScrub();
          if (horizon) horizon.spawnFloatingText(140, 276, '♻️ Sorting scrap…', '#f7dfb0');
          updateNumbers();
        } else {
          var haulNow = engine.getScrapHaulInfo();
          if (!haulNow.canSort) {
            if (horizon) horizon.spawnFloatingText(140, 276, 'Scrap refilling…', '#e8d8b4');
          }
        }
      },
      onBatteryClick: function () {
        var stB2 = engine.getState();
        var maxB2 = Sunseed.getMaxBattery ? Sunseed.getMaxBattery(stB2) : 120;
        if ((stB2.resources.solar || 0) < maxB2 - 1 && engine.startChore('crank_dynamo')) {
          Sunseed.audio.playScrub();
          if (horizon) horizon.spawnFloatingText(52, 168, '⚡ Cranking +15 Wh…', '#ffe384');
          updateNumbers();
        } else if (el.modalPower) {
          Sunseed.audio.playScrub();
          el.modalPower.hidden = false;
          updateNumbers();
        }
      },
      onSceneSpotClick: function (spotId) {
        Sunseed.audio.playScrub();
        if (spotId === 'battery' || spotId === 'tools') {
          switchTab('build');
          if (isMobileViewport()) setMobileTabletOpen(true);
        } else if (spotId === 'shelf_upg') {
          switchTab('upgrades');
          if (isMobileViewport()) setMobileTabletOpen(true);
        } else if (spotId === 'printer') {
          switchTab('lumen');
          if (isMobileViewport()) setMobileTabletOpen(true);
          if (el.printerCard && el.printerCard.scrollIntoView) {
            el.printerCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } else if (spotId === 'window') {
          if (engine.getUnlockStage() >= 1) {
            switchTab('harmony');
            if (isMobileViewport()) setMobileTabletOpen(true);
          } else {
            var stW = engine.getState();
            var wW = engine.getWeatherInfo();
            var goalW = Sunseed.getBiomeGoal(stW.biomeIndex, stW.season);
            var smogW = Math.max(0, 100 - (stW.scrubbed / goalW) * 100);
            showToast('Day ' + wW.dayNumber + ' · ' + wW.phaseIcon + ' ' + wW.phaseLabel + ' · ' + wW.weatherIcon + ' ' + wW.label + ' · ' + smogW.toFixed(1) + '% Smog');
          }
        }
      },
      isSpotInspected: function (spotId) {
        return Boolean(inspectedExplore[spotId]);
      },
      onIntroInspect: function (spotId) {
        if (spotId === 'cloth') {
          Sunseed.audio.playMilestone();
          dialogue.advance();
          return;
        }
        markExploreSpot(spotId);
      },
      onLumenClick: function () { openChatWithLumen(); }
    });

    function handleCareMomentTrigger() {
      var res = engine.resolveCareMoment();
      if (!res || !res.moment) return;
      Sunseed.audio.playSunbeam();
      if (horizon && res.moment.canvasPos) {
        horizon.spawnFloatingText(res.moment.canvasPos.x, res.moment.canvasPos.y - 10, res.moment.icon + ' ' + res.summary, '#ffe89c');
      }
      showToast(res.moment.icon + ' ' + res.moment.title + ': ' + res.summary);
      updateNumbers();
    }

    function markExploreSpot(spotId) {
      if (inspectedExplore[spotId]) return;
      inspectedExplore[spotId] = true;
      el.hoverHint.hidden = true;
      var btn = el.dlgChoices.querySelector('[data-explore-spot="' + spotId + '"]');
      if (btn) btn.hidden = true;
      var info = Sunseed.INTRO_EXPLORE_FLAVOR && Sunseed.INTRO_EXPLORE_FLAVOR[spotId];
      if (info) {
        Sunseed.audio.playScrub();
        dialogue.setTemporaryLine(info.speaker, info.portrait, info.text);
      }
    }

    var dialogue = Sunseed.createDialogueController({
      box: el.dlgBox,
      portraitFrame: el.dlgPortraitFrame,
      portraitImg: el.dlgPortraitImg,
      portraitGlyph: el.dlgPortraitGlyph,
      speaker: el.dlgSpeaker,
      bodyClickArea: el.dlgBodyArea,
      tag: el.dlgTag,
      nextBtn: el.dlgNextBtn,
      text: el.dlgText,
      choices: el.dlgChoices,
      inlineIdentity: el.dlgInlineIdentity
    }, {
      getProfile: function () { return engine.getState().profile; },
      isReducedMotion: function () { return engine.getState().settings.reducedMotion; },
      onClickSound: function () { Sunseed.audio.playScrub(); },
      onShowInlineIdentity: function () {
        var st = engine.getState();
        inDraftGender = st.profile.gender || 'nonbinary';
        inDraftPronoun = st.profile.pronounKey || 'they';
        el.inName.value = st.profile.name || '';
        fillSubPronouns(inFields, inDraftPronoun, st.profile.customPronouns);
        el.inCustomFields.hidden = inDraftPronoun !== 'custom';
        syncInlinePills();
        updateInlinePreview();
        el.inName.focus();
      },
      onStepChange: function (step, activeQueue) {
        el.dlgSkipBtn.hidden = !Boolean(step && activeQueue && activeQueue.mode === 'intro' && step.type !== 'identity');
        if (!step) {
          horizon.setSceneImage(null);
          horizon.setIntroStage('awake');
          el.letterOverlay.hidden = true;
          if (el.dlgLetterCard) el.dlgLetterCard.hidden = true;
          el.stageLabel.hidden = false;
          syncDialoguePresentation(false, activeQueue);
          return;
        }
        syncDialoguePresentation(true, activeQueue);
        var isPrologueStep = Boolean((activeQueue && activeQueue.mode === 'intro') || !engine.getState().introComplete);
        el.cabinetRoot.classList.toggle('mode-identity', Boolean(isPrologueStep && step.type === 'identity'));
        el.stageLabel.hidden = Boolean(activeQueue && activeQueue.mode === 'intro');
        horizon.setSceneImage(step.sceneImage || null);
        if (step.hubIntroStage) horizon.setIntroStage(step.hubIntroStage);
        if (step.exploreMode) inspectedExplore = {};
        if (step.letter) {
          var formattedLetter = Sunseed.formatText(step.letter, engine.getState().profile);
          if (activeQueue && activeQueue.mode === 'letter' && isMobileViewport() && el.dlgLetterCard) {
            el.dlgLetterCard.textContent = formattedLetter;
            el.dlgLetterCard.hidden = false;
            el.letterOverlay.hidden = true;
          } else {
            el.letterBody.textContent = formattedLetter;
            el.letterOverlay.hidden = false;
            if (el.dlgLetterCard) el.dlgLetterCard.hidden = true;
          }
        } else {
          el.letterOverlay.hidden = true;
          if (el.dlgLetterCard) el.dlgLetterCard.hidden = true;
        }
      },
      onExploreRender: function (container, onLiftCloth) {
        var makeBtn = function (label, isPrimary, spotId, onClick) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'dlg-choice-btn' + (isPrimary ? ' dlg-action-btn' : '');
          if (spotId) b.dataset.exploreSpot = spotId;
          b.textContent = label;
          b.addEventListener('click', function (ev) {
            ev.stopPropagation();
            onClick();
          });
          container.appendChild(b);
        };
        if (!inspectedExplore.mug) {
          makeBtn('☕ Check the chipped mug & brass wrench', false, 'mug', function () {
            markExploreSpot('mug');
          });
        }
        if (!inspectedExplore.shelf) {
          makeBtn('📜 Look at the rolled shelf blueprints', false, 'shelf', function () {
            markExploreSpot('shelf');
          });
        }
        makeBtn('▸ Lift the folded cloth & prop open the shutter', true, null, function () {
          Sunseed.audio.playMilestone();
          onLiftCloth();
        });
      },
      onChatPicked: function (chatObj, choiceObj) {
        var wasFirst = engine.markChatSeen(chatObj.id, choiceObj);
        renderJournal();
        updateNumbers();
        if (wasFirst && choiceObj.reward) {
          var parts = [];
          if (choiceObj.reward.solar) parts.push('+' + choiceObj.reward.solar + ' Wh');
          if (choiceObj.reward.bio) parts.push('+' + choiceObj.reward.bio + '🌱');
          if (choiceObj.reward.parts) parts.push('+' + choiceObj.reward.parts + '⚙');
          if (choiceObj.reward.credits) parts.push('+' + choiceObj.reward.credits + '🪙');
          if (choiceObj.reward.engXp) parts.push('+' + choiceObj.reward.engXp + ' 🛠 XP');
          if (choiceObj.reward.trust) parts.push('+' + choiceObj.reward.trust + '♡');
          if (parts.length > 0) showToast('Warm moment · ' + parts.join(' '));
        }
      }
    });

    function checkAndShowPendingMilestone() {
      var st = engine.getState();
      if (!st.introComplete || dialogue.isOpen() || !st.activeMilestoneId) return;
      var ms = Sunseed.getMilestoneById(st.activeMilestoneId);
      if (!ms) return;
      dialogue.startMilestone(ms, function (m, idx) {
        engine.resolveMilestone(m.id, idx);
        renderJournal();
        updateNumbers();
        showToast('Moment remembered · ' + m.title);
      }, function () {
        syncDeckMode();
        updateNumbers();
      });
      syncDeckMode();
    }

    function openChatWithLumen() {
      var st = engine.getState();
      if (!st.introComplete || dialogue.isOpen()) return;
      if (st.activeMilestoneId) {
        checkAndShowPendingMilestone();
        return;
      }
      var biome = Sunseed.getBiome(st.biomeIndex);
      var pick = Sunseed.getNextChat(biome.id, st.seenChats, st);
      if (!pick.chat) return;
      Sunseed.audio.playMilestone();
      dialogue.startChat(pick.chat, function () {
        syncDeckMode();
        updateNumbers();
        checkAndShowPendingMilestone();
      });
      syncDeckMode();
    }

    function openElenaLetter() {
      var st = engine.getState();
      if (!st.introComplete || dialogue.isOpen()) return;
      var lt = engine.getPendingElenaLetter();
      if (!lt) return;
      Sunseed.audio.playMilestone();
      dialogue.startLetter(lt, function () {
        var wasFirst = engine.markLetterRead(lt);
        renderJournal();
        syncDeckMode();
        updateNumbers();
        if (wasFirst && lt.reward) {
          var bits = [];
          if (lt.reward.trust) bits.push('+' + lt.reward.trust + ' ♡');
          if (lt.reward.credits) bits.push('+' + lt.reward.credits + ' 🪙');
          showToast('✉ Saved Elena’s letter' + (bits.length ? (' (' + bits.join(' · ') + ')') : '') + '!');
        }
        checkAndShowPendingMilestone();
      });
      syncDeckMode();
    }

    function startPrologue() {
      inspectedExplore = {};
      dialogue.startIntro(function () {
        engine.completeIntro();
        syncDeckMode();
        updateNumbers();
        showToast('Lumen tilted up its solar panel! Tend pots & deploy filters to clear the smog.');
      });
      syncDeckMode();
    }

    // Live-syncing Identity & Sub-Pronoun controller
    function fillSubPronouns(fields, presetKey, profileCustom) {
      var preset = presetKey === 'custom'
        ? (profileCustom || { subj: 'ze', obj: 'hir', poss: 'hir', possInd: 'hirs', refl: 'hirself', plural: false })
        : (Sunseed.PRONOUN_PRESETS[presetKey] || Sunseed.PRONOUN_PRESETS.they);
      fields.subj.value = preset.subj;
      fields.obj.value = preset.obj;
      fields.poss.value = preset.poss;
      fields.possInd.value = preset.possInd;
      fields.refl.value = preset.refl;
      fields.plural.checked = Boolean(preset.plural);
    }

    function readSubPronouns(fields) {
      return {
        subj: fields.subj.value.trim() || 'they',
        obj: fields.obj.value.trim() || 'them',
        poss: fields.poss.value.trim() || 'their',
        possInd: fields.possInd.value.trim() || 'theirs',
        refl: fields.refl.value.trim() || 'themselves',
        plural: Boolean(fields.plural.checked)
      };
    }

    function buildPreview(name, gender, pronounKey, fields, mode) {
      var mock = { name: name, gender: gender, pronounKey: pronounKey, customPronouns: readSubPronouns(fields) };
      var template = mode === 'intro'
        ? 'Preview: “{name} keeps {their} garden sketches beside the lamp—{they} {is} careful with what {they} build{s}, even when few people understand {them}.”'
        : 'Lumen: “{name}? {They} {is} the friend Elena trusted—I kept {their} bench tidy and saved a spot for {them}.”';
      return Sunseed.formatText(template, mock);
    }

    function updateSubSummary(node, fields) {
      if (!node) return;
      var p = readSubPronouns(fields);
      var verb = p.plural ? 'plural verbs' : 'singular verbs';
      node.innerHTML =
        'Active: <strong>' + p.subj + '</strong> · ' +
        '<strong>' + p.obj + '</strong> · ' +
        '<strong>' + p.poss + '</strong> · ' +
        '<strong>' + p.possInd + '</strong> · ' +
        '<strong>' + p.refl + '</strong> ' +
        '<span>(' + verb + ')</span>';
    }

    // Inline identity wiring (Prologue Step 0: About You)
    var inDraftGender = 'nonbinary';
    var inDraftPronoun = 'they';
    var inFields = {
      subj: el.inCpSubj, obj: el.inCpObj, poss: el.inCpPoss,
      possInd: el.inCpPossInd, refl: el.inCpRefl, plural: el.inCpPlural
    };
    function updateInlinePreview() {
      updateSubSummary(el.inSubSummary, inFields);
      el.inPronounPreview.textContent = buildPreview(el.inName.value, inDraftGender, inDraftPronoun, inFields, 'intro');
    }
    function syncInlinePills() {
      el.inGenderChoices.querySelectorAll('.choice-pill').forEach(function (b) { b.classList.toggle('active', b.dataset.gender === inDraftGender); });
      el.inPronounChoices.querySelectorAll('.choice-pill').forEach(function (b) { b.classList.toggle('active', b.dataset.pronoun === inDraftPronoun); });
    }
    el.inGenderChoices.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.choice-pill');
      if (!btn) return;
      ev.stopPropagation();
      inDraftGender = btn.dataset.gender;
      syncInlinePills();
      updateInlinePreview();
    });
    el.inPronounChoices.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.choice-pill');
      if (!btn) return;
      ev.stopPropagation();
      inDraftPronoun = btn.dataset.pronoun;
      fillSubPronouns(inFields, inDraftPronoun, engine.getState().profile.customPronouns);
      el.inCustomFields.hidden = inDraftPronoun !== 'custom';
      syncInlinePills();
      updateInlinePreview();
    });
    el.inName.addEventListener('input', updateInlinePreview);
    el.inName.addEventListener('click', function (e) { e.stopPropagation(); });
    [el.inCpSubj, el.inCpObj, el.inCpPoss, el.inCpPossInd, el.inCpRefl, el.inCpPlural].forEach(function (inp) {
      var evtName = inp.type === 'checkbox' ? 'change' : 'input';
      inp.addEventListener(evtName, function () {
        inDraftPronoun = 'custom';
        syncInlinePills();
        updateInlinePreview();
      });
      inp.addEventListener('click', function (e) { e.stopPropagation(); });
    });
    function skipPrologueNow(ev) {
      if (ev) ev.stopPropagation();
      if (!el.dlgInlineIdentity.hidden) {
        engine.updateProfile({
          name: el.inName.value,
          gender: inDraftGender,
          pronounKey: inDraftPronoun,
          customPronouns: readSubPronouns(inFields)
        });
      }
      Sunseed.audio.playBuy();
      dialogue.skip();
    }
    el.dlgSkipBtn.addEventListener('click', skipPrologueNow);
    el.btnInlineSkip.addEventListener('click', skipPrologueNow);
    el.dlgInlineIdentity.addEventListener('submit', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      Sunseed.audio.playBuy();
      engine.updateProfile({
        name: el.inName.value,
        gender: inDraftGender,
        pronounKey: inDraftPronoun,
        customPronouns: readSubPronouns(inFields)
      });
      dialogue.advance();
    });

    // DOM node caches (surgical updates — zero dropped clicks!)
    var planterNodes = [];
    var lastPlanterCount = '';
    var unitNodeMap = {};
    var upgradeNodeMap = {};
    var perkNodeMap = {};
    var lastUnitsSig = '';
    var lastBotWorkshopSig = '';
    var botUneasyConfirmId = null;
    var botWorkshopRefs = {};
    var lastUpgradesSig = '';
    var lastBayGuideSig = '';
    var lastCoopListSig = '';
    var showCoopDone = false;
    var coopBtnMap = {};
    var lastPrinterSig = '';
    var printerNodeMap = {};
    var lastBuildQueueSig = '';
    var lastResearchListSig = '';
    var researchRowMap = {};
    var lastTierShown = -1;

    function buildBayCard(slotIdx, zone, container) {
      var isShade = zone === 'shade';
      var card = document.createElement('div');
      card.className = 'planter-card' + (isShade ? ' is-shade' : '');

      var top = document.createElement('div');
      top.className = 'planter-top';
      var title = document.createElement('span');
      title.textContent = isShade ? ('Shade #' + (slotIdx - Sunseed.MAX_SUN_BAYS + 1)) : ('Bay #' + (slotIdx + 1));
      var badge = document.createElement('span');
      badge.textContent = '';
      top.appendChild(title);
      top.appendChild(badge);
      card.appendChild(top);

      var vis = document.createElement('div');
      vis.className = 'planter-visual';
      card.appendChild(vis);

      var cropRow = document.createElement('div');
      cropRow.className = 'planter-crop-row';
      var cropBtns = {};
      if (!isShade) {
        Sunseed.CROPS.filter(function (c) { return (c.zone || 'sun') === 'sun'; }).forEach(function (c) {
          var cb = document.createElement('button');
          cb.type = 'button';
          cb.className = 'crop-pill';
          cb.title = c.name + ' — ' + c.desc;
          cb.textContent = c.icon + ' ' + c.shortName;
          cb.addEventListener('click', function () {
            Sunseed.audio.playScrub();
            engine.plantCrop(slotIdx, c.id);
            updateNumbers();
          });
          cropRow.appendChild(cb);
          cropBtns[c.id] = cb;
        });
      }
      cropRow.hidden = isShade;
      card.appendChild(cropRow);

      var meters = document.createElement('div');
      meters.className = 'planter-meters';

      var mRow = document.createElement('div');
      mRow.className = 'meter-row';
      var mLbl = document.createElement('span'); mLbl.textContent = '💧';
      var mTrack = document.createElement('div'); mTrack.className = 'meter-track';
      var mFill = document.createElement('div'); mFill.className = 'meter-fill moist';
      mTrack.appendChild(mFill);
      var mPct = document.createElement('span'); mPct.textContent = '100%';
      mRow.appendChild(mLbl); mRow.appendChild(mTrack); mRow.appendChild(mPct);

      var gRow = document.createElement('div');
      gRow.className = 'meter-row';
      var gLbl = document.createElement('span'); gLbl.textContent = '↗';
      var gTrack = document.createElement('div'); gTrack.className = 'meter-track';
      var gFill = document.createElement('div'); gFill.className = 'meter-fill grow';
      gTrack.appendChild(gFill);
      var gPct = document.createElement('span'); gPct.textContent = '0%';
      gRow.appendChild(gLbl); gRow.appendChild(gTrack); gRow.appendChild(gPct);

      meters.appendChild(mRow);
      meters.appendChild(gRow);
      card.appendChild(meters);

      var actBtn = document.createElement('button');
      actBtn.type = 'button';
      actBtn.className = 'buy-btn planter-act-btn';
      actBtn.addEventListener('click', function () {
        var cur = engine.getState().planters[slotIdx];
        if (!cur || !cur.cropId) {
          Sunseed.audio.playScrub();
          engine.plantCrop(slotIdx, isShade ? 'mycelium' : 'clover');
          if (horizon) horizon.spawnBayFeedback(slotIdx, '🌱 Planted!', '#9cf0b4');
        } else if (cur.growth >= 100) {
          if (engine.startChore('harvest_bay', { slotIdx: slotIdx })) {
            Sunseed.audio.playScrub();
            if (horizon) horizon.spawnBayFeedback(slotIdx, '🌿 Harvesting…', '#ffe384');
          }
        } else if (cur.moisture < 99) {
          if (engine.startChore('water_bay', { slotIdx: slotIdx })) {
            Sunseed.audio.playScrub();
            if (horizon) horizon.spawnBayFeedback(slotIdx, isShade ? '💧 Misting…' : '💧 Watering…', '#8ceee2');
          } else if ((engine.getState().resources.water || 0) < engine.getWaterCostPerTend()) {
            if (engine.startChore('filter_water')) {
              Sunseed.audio.playScrub();
              showToast('💧 Rain barrel low — pumping yard well (+18 L)…');
            }
          }
        }
        updateNumbers();
      });
      card.appendChild(actBtn);
      container.appendChild(card);

      planterNodes.push({
        slotIdx: slotIdx, zone: zone, card: card, badge: badge, vis: vis,
        cropRow: cropRow, cropBtns: cropBtns, mLbl: mLbl, mFill: mFill,
        mPct: mPct, gFill: gFill, gPct: gPct, actBtn: actBtn
      });
    }

    function rebuildPlanters() {
      var st = engine.getState();
      var shadeCount = st.shadeBayCount || 0;
      var sig = st.planterCount + '|' + shadeCount;
      if (sig === lastPlanterCount) return;
      lastPlanterCount = sig;
      planterNodes = [];
      el.plantersGrid.innerHTML = '';
      el.shadePlantersGrid.innerHTML = '';
      el.plantersGrid.dataset.count = String(st.planterCount);
      el.shadePlantersGrid.dataset.count = String(shadeCount);

      for (var i = 0; i < st.planterCount; i++) {
        buildBayCard(i, 'sun', el.plantersGrid);
      }
      for (var j = 0; j < shadeCount; j++) {
        buildBayCard(Sunseed.MAX_SUN_BAYS + j, 'shade', el.shadePlantersGrid);
      }
    }

    function renderJournal() {
      var st = engine.getState();
      el.journalCount.textContent = String(st.journal.length);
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
        pc.textContent = 'Valley ' + (entry.pct || 0) + '%';
        meta.appendChild(sp);
        meta.appendChild(pc);
        var body = document.createElement('div');
        body.textContent = Sunseed.formatText(entry.text, st.profile);
        div.appendChild(meta);
        div.appendChild(body);
        el.journalFeed.appendChild(div);
      }
    }

    function rebuildUnitsList() {
      var st = engine.getState();
      var visible = Sunseed.UNITS.filter(function (u) { return engine.isUnitPreviewVisible(u); });
      var openedSites = engine.getOpenedValleySiteCount();
      var sig = visible.map(function (u) { return u.id + (engine.isUnitWelcomed(u) ? '+' : '?'); }).join(',') + '|os:' + openedSites;
      if (sig === lastUnitsSig) return;
      lastUnitsSig = sig;
      unitNodeMap = {};
      el.unitsList.innerHTML = '';

      var lmStBuild = engine.getValleyLandmarksStatus();
      var groups = [
        { zone: 'greenhouse', title: '🏠 Greenhouse & Power', sub: 'Installed on or inside Elena’s hilltop glasshouse' },
        { zone: 'valley', title: '🌿 Deployed in Valley', sub: 'Sites opened: ' + openedSites + '/' + lmStBuild.totalCount + ' · Each analyzed Valley site adds room for more outdoor scrubbers' }
      ];

      groups.forEach(function (grp) {
        var list = visible.filter(function (u) {
          var z = u.zone || (u.category === 'bot' ? 'bot' : (u.scrubPerSec > 0 ? 'valley' : 'greenhouse'));
          return z === grp.zone;
        });
        if (list.length === 0 && grp.zone !== 'valley') return;
        var hdr = document.createElement('div');
        hdr.className = 'build-section-head';
        var tEl = document.createElement('span');
        tEl.className = 'build-section-title';
        tEl.textContent = grp.title;
        var sEl = document.createElement('span');
        sEl.className = 'build-section-sub';
        sEl.textContent = grp.sub;
        hdr.appendChild(tEl);
        hdr.appendChild(sEl);
        el.unitsList.appendChild(hdr);
        if (list.length === 0 && grp.zone === 'valley') {
          var emptyHint = document.createElement('div');
          emptyHint.className = 'item-card';
          var emptyTxt = document.createElement('div');
          emptyTxt.className = 'item-desc';
          emptyTxt.textContent = '🧪 Analyze a soil sample in the Valley tab first — Lumen will diagnose the pollutant and unlock outdoor remediation recipes here.';
          emptyHint.appendChild(emptyTxt);
          el.unitsList.appendChild(emptyHint);
          return;
        }

        list.forEach(function (u) {
        var welcomed = engine.isUnitWelcomed(u);
        var card = document.createElement('div');
        card.className = 'item-card' + (welcomed ? '' : ' trust-locked');

        var top = document.createElement('div');
        top.className = 'item-top';
        var tw = document.createElement('div');
        var nr = document.createElement('div');
        nr.className = 'item-name-row';
        var nm = document.createElement('span');
        nm.className = 'item-name';
        nm.textContent = u.name;
        nr.appendChild(nm);
        if (u.category === 'bot') {
          var bt = document.createElement('span');
          bt.className = 'bot-tag';
          bt.textContent = welcomed ? 'AI Bot · Welcomed' : 'AI Bot · Needs ♡';
          nr.appendChild(bt);
        }
        var ds = document.createElement('span');
        ds.className = 'item-desc';
        ds.textContent = u.desc;
        tw.appendChild(nr);
        tw.appendChild(ds);

        var cnt = document.createElement('span');
        cnt.className = 'item-count';
        cnt.textContent = '0';
        top.appendChild(tw);
        top.appendChild(cnt);
        card.appendChild(top);

        var gateNote = null;
        if (!welcomed && u.trustGate) {
          gateNote = document.createElement('div');
          gateNote.className = 'trust-gate-banner';
          gateNote.textContent = 'Community Welcome needed: ♡ ' + u.trustGate + ' Trust';
          card.appendChild(gateNote);
        }

        var eff = document.createElement('div');
        eff.className = 'item-effect';
        eff.textContent = describeUnitOutput(u);
        card.appendChild(eff);

        var bot = document.createElement('div');
        bot.className = 'item-bottom';
        var costs = document.createElement('div');
        costs.className = 'cost-pills';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'buy-btn';
        btn.addEventListener('click', function () {
          var res = engine.buyUnit(u.id, buyQty);
          if (res.ok) {
            Sunseed.audio.playBuy();
            var spd = engine.getBuildSpeedMult();
            var est = Math.max(1, Math.ceil((res.duration || 8) / spd));
            showToast('🛠 Queued ' + u.name + ' ×' + res.qty + ' (~' + fmtDuration(est) + ' each)');
            updateNumbers();
            rebuildUpgradesList();
          }
        });
        bot.appendChild(costs);
        bot.appendChild(btn);
        card.appendChild(bot);
        el.unitsList.appendChild(card);

        unitNodeMap[u.id] = { card: card, count: cnt, costs: costs, btn: btn, gateNote: gateNote, welcomed: welcomed };
        });
      });
    }

    function findQueuedBotBuild(st, botId) {
      var q = (st && st.buildQueue) || [];
      for (var i = 0; i < q.length; i++) {
        if (q[i].kind === 'bot_build' && q[i].targetId === botId) return q[i];
      }
      return null;
    }

    function findQueuedBotModule(st, botId, slotId) {
      var q = (st && st.buildQueue) || [];
      var key = botId + ':' + slotId;
      for (var i = 0; i < q.length; i++) {
        if (q[i].kind === 'bot_module' && q[i].targetId === key) return q[i];
      }
      return null;
    }

    function renderBotWorkshop() {
      if (!el.botWorkshopSection) return;
      var st = engine.getState();
      var ws = engine.getBotWorkshopStatus();
      var uStage = engine.getUnlockStage();
      var roster = Sunseed.BOT_ROSTER || [];
      var slotsDef = Sunseed.BOT_MODULE_SLOTS || [];
      var ramNow = engine.getClusterRamStatus();
      var buildSpd = engine.getBuildSpeedMult();

      if (!ws.unlocked && uStage < 2) {
        el.botWorkshopSection.hidden = true;
        return;
      }
      el.botWorkshopSection.hidden = false;

      var sigParts = [ws.unlocked ? 'U' : 'L', ws.hasPrinter ? 1 : 0, ws.hasArmTier ? 1 : 0, ws.restoredSites, botUneasyConfirmId || ''];
      roster.forEach(function (b) {
        var bs = engine.getBotStats(b.id);
        var qB = findQueuedBotBuild(st, b.id);
        sigParts.push(
          b.id + ':' + (bs.built ? 1 : 0) + (bs.active ? 1 : 0) + (bs.welcomed ? 1 : 0) + (bs.pausedByNightEco ? 1 : 0) +
          (qB ? 1 : 0) + ':' + bs.modules.chassis + bs.modules.battery + bs.modules.compute + bs.modules.sensor + bs.modules.screen +
          ':' + slotsDef.map(function (sl) { return findQueuedBotModule(st, b.id, sl.id) ? 1 : 0; }).join('')
        );
      });
      var sig = sigParts.join('|');

      if (sig !== lastBotWorkshopSig) {
        lastBotWorkshopSig = sig;
        botWorkshopRefs = { bots: {} };
        el.botWorkshopSection.innerHTML = '';

        var hdr = document.createElement('div');
        hdr.className = 'build-section-head';
        var tEl = document.createElement('span');
        tEl.className = 'build-section-title';
        tEl.textContent = '🤖 Modular Bot Workshop';
        var sEl = document.createElement('span');
        sEl.className = 'build-section-sub';
        sEl.textContent = ws.unlocked
          ? 'Simple single-purpose helpers (Lumen stays one-of-a-kind) · Hot-swap 5 hardware modules anytime'
          : 'Repair Lumen & restore your first site to unlock custom modular bot assembly';
        hdr.appendChild(tEl);
        hdr.appendChild(sEl);
        el.botWorkshopSection.appendChild(hdr);

        if (!ws.unlocked) {
          var lockCard = document.createElement('div');
          lockCard.className = 'bot-locked-card';
          var lockText = document.createElement('div');
          lockText.className = 'item-desc';
          lockText.textContent = 'Elena’s helper bots require three real workshop milestones before assembling your first rover:';
          var chips = document.createElement('div');
          chips.className = 'bot-req-chips';
          [
            { ok: ws.hasArmTier, label: '🔧 Lumen Stage 3: Arm & Camera (' + ws.tier + '/3)' },
            { ok: ws.hasPrinter, label: '🖨 Refurbish 3D Printer' },
            { ok: ws.hasRestoredSite, label: '🗺 Restore 1 Valley Site (' + ws.restoredSites + '/1)' }
          ].forEach(function (req) {
            var ch = document.createElement('span');
            ch.className = 'cost-pill ' + (req.ok ? 'met' : 'missing');
            ch.textContent = (req.ok ? '✓ ' : '') + req.label;
            chips.appendChild(ch);
          });
          lockCard.appendChild(lockText);
          lockCard.appendChild(chips);
          el.botWorkshopSection.appendChild(lockCard);
          return;
        }

        [
          { scope: 'workshop', title: '🏠 Workshop & Greenhouse Bots', sub: 'Stay on Elena’s property · zero neighbor friction' },
          { scope: 'community', title: '🏘 Community & Valley Bots', sub: 'Deployable early, but wary neighbors push back (−♡) until welcomed or fitted w/ Warm E-Ink Face' }
        ].forEach(function (grp) {
          var subHdr = document.createElement('div');
          subHdr.className = 'build-section-head';
          var stEl = document.createElement('span');
          stEl.className = 'build-section-title';
          stEl.textContent = grp.title;
          var ssEl = document.createElement('span');
          ssEl.className = 'build-section-sub';
          ssEl.textContent = grp.sub;
          subHdr.appendChild(stEl);
          subHdr.appendChild(ssEl);
          el.botWorkshopSection.appendChild(subHdr);

          roster.filter(function (b) { return b.scope === grp.scope; }).forEach(function (def) {
            var bSt = engine.getBotStats(def.id);
            var qBuild = findQueuedBotBuild(st, def.id);
            var card = document.createElement('div');
            card.className = 'bot-card' + (bSt.built && !bSt.active ? ' docked' : '') + (bSt.uneasy ? ' uneasy' : '');

            var head = document.createElement('div');
            head.className = 'bot-card-head';
            var titleCol = document.createElement('div');
            var titleRow = document.createElement('div');
            titleRow.className = 'bot-card-title-row';
            var nm = document.createElement('span');
            nm.className = 'bot-card-name';
            nm.textContent = def.icon + ' ' + def.name;
            var scopeTag = document.createElement('span');
            scopeTag.className = 'bot-scope-tag' + (def.scope === 'community' ? ' community' : '');
            scopeTag.textContent = def.scope === 'community' ? 'Valley' : 'Indoors';
            titleRow.appendChild(nm);
            titleRow.appendChild(scopeTag);
            var desc = document.createElement('div');
            desc.className = 'item-desc';
            desc.textContent = def.desc;
            titleCol.appendChild(titleRow);
            titleCol.appendChild(desc);

            var statusPill = document.createElement('span');
            statusPill.className = 'bot-status-pill';
            if (!bSt.built) {
              statusPill.classList.add('docked');
              statusPill.textContent = qBuild ? 'Assembling…' : (def.scope === 'community' && !bSt.welcomed ? ('♡ ' + bSt.effectiveTrustGate + ' to welcome') : 'Unbuilt');
            } else if (!bSt.active) {
              statusPill.classList.add('docked');
              statusPill.textContent = def.scope === 'community' ? '⏸ Docked' : '⏸ Off';
            } else if (bSt.pausedByNightEco) {
              statusPill.classList.add('paused');
              statusPill.textContent = bSt.pausedByEco ? '🌙 Eco Sleep' : '🔋 Night Sleep';
            } else if (bSt.uneasy) {
              statusPill.classList.add('uneasy');
              statusPill.textContent = '⚠ Uneasy (−' + (bSt.pushbackPerSec * 60).toFixed(1) + '♡/m)';
            } else if (def.scope === 'community') {
              statusPill.classList.add('welcomed');
              statusPill.textContent = '✓ Welcomed';
            } else {
              statusPill.classList.add('active');
              statusPill.textContent = '✓ Active';
            }
            head.appendChild(titleCol);
            head.appendChild(statusPill);
            card.appendChild(head);

            var effLine = document.createElement('div');
            effLine.className = 'item-effect';
            effLine.textContent = def.effectSummary + ' · −' + bSt.powerW.toFixed(2) + 'W' + (bSt.ramGb > 0 ? (' · ' + bSt.ramGb + ' GB RAM') : '');
            card.appendChild(effLine);

            if (bSt.built && bSt.screenText) {
              var quote = document.createElement('div');
              quote.className = 'bot-screen-quote';
              quote.textContent = '🖥 E-Ink: ' + bSt.screenText;
              card.appendChild(quote);
            }

            var ref = { card: card, statusPill: statusPill, buildBtn: null, buildCosts: null, buildProgText: null, buildProgFill: null, modRefs: {} };

            if (!bSt.built) {
              if (qBuild) {
                var pWrap = document.createElement('div');
                pWrap.className = 'coop-progress-wrap';
                var pRow = document.createElement('div');
                pRow.className = 'scrap-pile-row';
                var pLbl = document.createElement('span');
                pLbl.textContent = 'Assembling…';
                var pPct = document.createElement('span');
                pPct.textContent = '0%';
                pRow.appendChild(pLbl);
                pRow.appendChild(pPct);
                var pTrack = document.createElement('div');
                pTrack.className = 'meter-track';
                var pFill = document.createElement('div');
                pFill.className = 'meter-fill build';
                pTrack.appendChild(pFill);
                pWrap.appendChild(pRow);
                pWrap.appendChild(pTrack);
                card.appendChild(pWrap);
                ref.buildProgText = pPct;
                ref.buildProgFill = pFill;
              } else {
                var actRow = document.createElement('div');
                actRow.className = 'bot-action-row';
                var costsDiv = document.createElement('div');
                costsDiv.className = 'cost-pills';
                var bBtn = document.createElement('button');
                bBtn.type = 'button';
                bBtn.className = 'buy-btn';
                var needsSites = def.reqRestored && ws.restoredSites < def.reqRestored;
                bBtn.textContent = needsSites
                  ? ('Restore ' + def.reqRestored + ' Sites')
                  : ('🔧 Assemble (~' + fmtDuration(Math.ceil((def.buildSec || 40) / buildSpd)) + ')');
                bBtn.disabled = Boolean(needsSites) || !engine.canAfford(def.buildCost || {});
                bBtn.addEventListener('click', function () {
                  var res = engine.queueBuildBot(def.id);
                  if (res && res.ok) {
                    Sunseed.audio.playBuy();
                    showToast('🔧 Queued ' + def.name + ' (~' + fmtDuration(Math.ceil(res.duration / engine.getBuildSpeedMult())) + ')');
                    lastBotWorkshopSig = '';
                    updateNumbers();
                  }
                });
                actRow.appendChild(costsDiv);
                actRow.appendChild(bBtn);
                card.appendChild(actRow);
                ref.buildBtn = bBtn;
                ref.buildCosts = costsDiv;
                updateCostPills(costsDiv, def.buildCost || {}, st);
              }
            } else {
              var toggleRow = document.createElement('div');
              toggleRow.className = 'bot-action-row';
              var infoSpan = document.createElement('span');
              infoSpan.className = 'station-sub';
              if (def.scope === 'community' && !bSt.welcomed) {
                infoSpan.textContent = 'Neighbors warm up at ♡ ' + bSt.effectiveTrustGate + ' (have ' + Math.floor(st.resources.trust || 0) + ') · Warm E-Ink Face lowers gate';
              } else {
                infoSpan.textContent = 'Speed ×' + bSt.speedMult.toFixed(2) + ' · Output ×' + bSt.outputMult.toFixed(2);
              }
              var tBtn = document.createElement('button');
              tBtn.type = 'button';
              tBtn.className = bSt.active ? 'btn btn-ghost btn-sm' : 'buy-btn';
              tBtn.textContent = bSt.active
                ? (def.scope === 'community' ? '↩ Recall to Yard' : '⏸ Pause Bot')
                : (def.scope === 'community' ? (bSt.welcomed ? '▶ Deploy to Valley' : '⚠ Deploy to Valley') : '▶ Start Bot');
              tBtn.addEventListener('click', function () {
                if (!bSt.active && def.scope === 'community' && !bSt.welcomed) {
                  botUneasyConfirmId = def.id;
                  lastBotWorkshopSig = '';
                  renderBotWorkshop();
                  return;
                }
                botUneasyConfirmId = null;
                engine.setBotActive(def.id, !bSt.active);
                Sunseed.audio.playBuy();
                lastBotWorkshopSig = '';
                updateNumbers();
              });
              toggleRow.appendChild(infoSpan);
              toggleRow.appendChild(tBtn);
              card.appendChild(toggleRow);

              if (botUneasyConfirmId === def.id && !bSt.active && def.scope === 'community' && !bSt.welcomed) {
                var warnBox = document.createElement('div');
                warnBox.className = 'bot-uneasy-confirm';
                var warnMsg = document.createElement('div');
                warnMsg.textContent = 'Lumen: “Neighbors aren’t quite sure about roaming bots yet (need ♡ ' + bSt.effectiveTrustGate + ' — upgrading Screen to Warm E-Ink Face lowers this & cuts pushback). Deploy anyway?”';
                var btnWrap = document.createElement('div');
                btnWrap.className = 'bot-uneasy-btns';
                var goBtn = document.createElement('button');
                goBtn.type = 'button';
                goBtn.className = 'buy-btn';
                goBtn.textContent = 'Deploy Anyway (⚠ Uneasy)';
                goBtn.addEventListener('click', function () {
                  botUneasyConfirmId = null;
                  engine.setBotActive(def.id, true);
                  showToast('⚠ ' + def.name + ' deployed early — watch Standing (♡)!');
                  lastBotWorkshopSig = '';
                  updateNumbers();
                });
                var cancelBtn = document.createElement('button');
                cancelBtn.type = 'button';
                cancelBtn.className = 'btn btn-ghost btn-sm';
                cancelBtn.textContent = 'Keep Docked';
                cancelBtn.addEventListener('click', function () {
                  botUneasyConfirmId = null;
                  lastBotWorkshopSig = '';
                  renderBotWorkshop();
                });
                btnWrap.appendChild(goBtn);
                btnWrap.appendChild(cancelBtn);
                warnBox.appendChild(warnMsg);
                warnBox.appendChild(btnWrap);
                card.appendChild(warnBox);
              }

              var modGrid = document.createElement('div');
              modGrid.className = 'bot-modules-grid';
              slotsDef.forEach(function (sl) {
                var curT = bSt.modules[sl.id] || 1;
                var curDef = Sunseed.getBotModuleTier(sl.id, curT);
                var nextDef = curT < 3 ? Sunseed.getBotModuleTier(sl.id, curT + 1) : null;
                var qMod = findQueuedBotModule(st, def.id, sl.id);

                var mBox = document.createElement('div');
                mBox.className = 'bot-mod-slot';
                var mTop = document.createElement('div');
                mTop.className = 'bot-mod-top';
                var mLabel = document.createElement('span');
                mLabel.textContent = sl.icon + ' ' + sl.name;
                var mTier = document.createElement('span');
                mTier.className = 'bot-mod-tier';
                mTier.textContent = 'T' + curT + '/3';
                mTop.appendChild(mLabel);
                mTop.appendChild(mTier);
                var mName = document.createElement('div');
                mName.className = 'bot-mod-name';
                mName.textContent = curDef ? curDef.short : '';
                var mPerk = document.createElement('div');
                mPerk.className = 'bot-mod-perk';
                mPerk.textContent = curDef ? curDef.perk : '';
                mBox.appendChild(mTop);
                mBox.appendChild(mName);
                mBox.appendChild(mPerk);

                if (qMod) {
                  var qLbl = document.createElement('div');
                  qLbl.className = 'bot-mod-max';
                  qLbl.textContent = '🔧 Upgrading → T' + qMod.nextTier + '…';
                  mBox.appendChild(qLbl);
                  ref.modRefs[sl.id] = { qLbl: qLbl, slot: sl, qMod: qMod };
                } else if (nextDef) {
                  var mCosts = document.createElement('div');
                  mCosts.className = 'bot-mod-costs';
                  updateCostPills(mCosts, nextDef.cost || {}, st);
                  var deltaRam = sl.id === 'compute' ? ((nextDef.ramGb || 0) - ((curDef && curDef.ramGb) || 0)) : 0;
                  var needRamBlock = sl.id === 'compute' && bSt.active && deltaRam > 0 && ramNow.freeGb < deltaRam;
                  var mBtn = document.createElement('button');
                  mBtn.type = 'button';
                  mBtn.className = 'bot-mod-btn';
                  mBtn.textContent = needRamBlock
                    ? ('Need ' + deltaRam + ' GB RAM')
                    : ('↑ T' + nextDef.tier + ' ' + nextDef.short + ' (~' + Math.ceil((nextDef.buildSec || 16) / buildSpd) + 's)');
                  mBtn.disabled = needRamBlock || !engine.canAfford(nextDef.cost || {});
                  mBtn.addEventListener('click', function () {
                    var res = engine.queueUpgradeBotModule(def.id, sl.id);
                    if (res && res.ok) {
                      Sunseed.audio.playBuy();
                      showToast('🔧 Queued ' + def.name + ' ' + sl.name + ' → T' + res.tier.tier);
                      lastBotWorkshopSig = '';
                      updateNumbers();
                    } else if (res && res.reason === 'ram') {
                      showToast('Need ' + res.needGb + ' GB free Cluster RAM (have ' + res.freeGb + ' GB).');
                    }
                  });
                  mBox.appendChild(mCosts);
                  mBox.appendChild(mBtn);
                  ref.modRefs[sl.id] = { costs: mCosts, btn: mBtn, nextDef: nextDef, curDef: curDef, slot: sl, bSt: bSt };
                } else {
                  var maxLbl = document.createElement('div');
                  maxLbl.className = 'bot-mod-max';
                  maxLbl.textContent = '✓ Max T3';
                  mBox.appendChild(maxLbl);
                }
                modGrid.appendChild(mBox);
              });
              card.appendChild(modGrid);
            }

            el.botWorkshopSection.appendChild(card);
            botWorkshopRefs.bots[def.id] = ref;
          });
        });
        return;
      }

      // Live tick updates (no DOM thrash!)
      if (!ws.unlocked) return;
      roster.forEach(function (def) {
        var ref = botWorkshopRefs.bots && botWorkshopRefs.bots[def.id];
        if (!ref) return;
        var bSt = engine.getBotStats(def.id);
        var qBuild = findQueuedBotBuild(st, def.id);
        if (qBuild && ref.buildProgFill && ref.buildProgText) {
          var pct = Math.min(100, Math.round(((qBuild.elapsed || 0) / Math.max(1, qBuild.duration || 1)) * 100));
          ref.buildProgFill.style.width = pct + '%';
          ref.buildProgText.textContent = pct + '%';
        } else if (ref.buildBtn && ref.buildCosts) {
          var needsSites = def.reqRestored && ws.restoredSites < def.reqRestored;
          ref.buildBtn.disabled = Boolean(needsSites) || !engine.canAfford(def.buildCost || {});
          updateCostPills(ref.buildCosts, def.buildCost || {}, st);
        }
        if (ref.modRefs) {
          Object.keys(ref.modRefs).forEach(function (slId) {
            var mr = ref.modRefs[slId];
            if (mr.qLbl && mr.qMod) {
              var qLive = findQueuedBotModule(st, def.id, slId);
              if (qLive) {
                var qPct = Math.min(100, Math.round(((qLive.elapsed || 0) / Math.max(1, qLive.duration || 1)) * 100));
                mr.qLbl.textContent = '🔧 Upgrading → T' + qLive.nextTier + ' (' + qPct + '%)';
              }
            } else if (mr.btn && mr.nextDef) {
              var deltaRam = slId === 'compute' ? ((mr.nextDef.ramGb || 0) - ((mr.curDef && mr.curDef.ramGb) || 0)) : 0;
              var needRamBlock = slId === 'compute' && bSt.active && deltaRam > 0 && ramNow.freeGb < deltaRam;
              mr.btn.disabled = needRamBlock || !engine.canAfford(mr.nextDef.cost || {});
              mr.btn.textContent = needRamBlock
                ? ('Need ' + deltaRam + ' GB RAM')
                : ('↑ T' + mr.nextDef.tier + ' ' + mr.nextDef.short + ' (~' + Math.ceil((mr.nextDef.buildSec || 16) / buildSpd) + 's)');
              updateCostPills(mr.costs, mr.nextDef.cost || {}, st);
            }
          });
        }
      });
    }

    function rebuildUpgradesList() {
      var st = engine.getState();
      var visible = Sunseed.UPGRADES.filter(function (up) {
        if (st.upgrades[up.id]) return showBoughtUpgrades;
        return engine.isUpgradeUnlocked(up);
      });
      var sig = visible.map(function (u) { return u.id + (st.upgrades[u.id] ? '!' : ''); }).join(',') + '|' + showBoughtUpgrades;
      if (sig === lastUpgradesSig) return;
      lastUpgradesSig = sig;
      upgradeNodeMap = {};
      el.upgradesList.innerHTML = '';

      if (visible.length === 0) {
        var empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = 'Keep tending your greenhouse & deploying valley rigs to uncover efficiency upgrades.';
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
        var nm = document.createElement('span');
        nm.className = 'item-name';
        nm.textContent = up.name;
        var ds = document.createElement('span');
        ds.className = 'item-desc';
        ds.textContent = up.desc;
        tw.appendChild(nm);
        tw.appendChild(document.createElement('br'));
        tw.appendChild(ds);
        top.appendChild(tw);
        card.appendChild(top);

        var eff = document.createElement('div');
        eff.className = 'item-effect';
        eff.textContent = up.effectLabel;
        card.appendChild(eff);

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
            Sunseed.audio.playScrub();
            showToast('🔬 Lumen started researching ' + up.name + ' (~' + fmtDuration(up.researchSec || 60) + ')');
            updateNumbers();
          }
        });
        bot.appendChild(costs);
        bot.appendChild(btn);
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
        var nm = document.createElement('span');
        nm.className = 'item-name';
        nm.textContent = perk.name;
        var ds = document.createElement('span');
        ds.className = 'item-desc';
        ds.textContent = perk.desc;
        tw.appendChild(nm);
        tw.appendChild(document.createElement('br'));
        tw.appendChild(ds);
        var cnt = document.createElement('span');
        cnt.className = 'item-count';
        cnt.textContent = '0/' + perk.maxLevel;
        top.appendChild(tw);
        top.appendChild(cnt);
        card.appendChild(top);

        var eff = document.createElement('div');
        eff.className = 'item-effect';
        eff.textContent = perk.effectLabel;
        card.appendChild(eff);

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
        title.textContent = b.eraLabel || b.name;
        var status = document.createElement('span');
        status.textContent = isCurr ? 'Current Era' : (times > 0 ? ('Cleared ×' + times + ' ✿') : 'Ahead');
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
        var have = Math.floor(state.resources[k] || 0);
        var ok = (state.resources[k] || 0) + 1e-6 >= costObj[k];
        pill.className = 'cost-pill ' + (ok ? 'met' : 'missing');
        pill.textContent = ok
          ? formatCostLabel(k, costObj[k])
          : (formatCostLabel(k, costObj[k]) + ' (have ' + fmtNum(have) + ')');
        container.appendChild(pill);
      }
    }

    var lastStockStripHtml = '';
    function updateTabletStockStrip(st, uStage) {
      if (!el.tabletStockStrip) return;
      var showStrip = (activeTab === 'build' || activeTab === 'upgrades' || activeTab === 'lumen') && uStage >= 1;
      el.tabletStockStrip.hidden = !showStrip;
      if (!showStrip) return;
      var engLv = st.engLevel || 1;
      var showT2 = uStage >= 2 || engLv >= 2 || (st.resources.electronics || 0) > 0 || (st.resources.cells || 0) > 0;
      var showT3 = uStage >= 3 || engLv >= 3 || (st.resources.circuits || 0) > 0;
      var items = [
        { icon: '🪵', val: Math.floor(st.resources.timber || 0), title: 'Wood' },
        { icon: '🪟', val: Math.floor(st.resources.glass || 0), title: 'Glass' },
        { icon: '⚙', val: Math.floor(st.resources.parts || 0), title: 'Hardware' },
        { icon: '☀️', val: Math.floor(st.resources.solarCells || 0), title: 'Solar Cells' }
      ];
      if (showT2) {
        items.push({ icon: '🔋', val: Math.floor(st.resources.cells || 0), title: 'Battery Cells' });
        items.push({ icon: '🔌', val: Math.floor(st.resources.electronics || 0), title: 'Electronics' });
      }
      if (showT3) {
        items.push({ icon: '💾', val: Math.floor(st.resources.circuits || 0), title: 'Circuit Boards' });
      }
      if (activeTab === 'build') {
        items.push({ icon: '☘', val: Math.floor(st.resources.sprouts || 0), title: 'Sprouts' });
        if (engine.isCropUnlocked('algae')) items.push({ icon: '🧪', val: Math.floor(st.resources.algae || 0), title: 'Algae' });
        if (engine.isCropUnlocked('mycelium')) items.push({ icon: '🍄', val: Math.floor(st.resources.biochar || 0), title: 'Biochar' });
      }
      items.push({ icon: '🪙', val: Math.floor(st.resources.credits || 0), title: 'Co-Op Credits', cls: 'is-credits' });
      var sig = items.map(function (it) { return it.icon + ':' + it.val; }).join('|');
      if (sig === lastStockStripHtml) return;
      lastStockStripHtml = sig;
      el.tabletStockStrip.innerHTML = '';
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var sp = document.createElement('span');
        sp.className = 'stock-chip' + (it.cls ? (' ' + it.cls) : (it.val <= 0 ? ' is-zero' : ''));
        sp.title = it.title + ': ' + it.val;
        sp.textContent = it.icon + ' ' + fmtNum(it.val);
        el.tabletStockStrip.appendChild(sp);
      }
    }

    function updateNumbers() {
      var st = engine.getState();
      var biome = Sunseed.getBiome(st.biomeIndex);
      var goal = Sunseed.getBiomeGoal(st.biomeIndex, st.season);
      var progress = Math.max(0, Math.min(1, st.scrubbed / goal));
      var smogLeftPct = Math.max(0, 100 - progress * 100);
      var rates = engine.computeRates();
      var mode = Sunseed.getLumenMode(st.lumenMode);

      // Top bar (physical meters: Battery Wh, Water L, Bio, Hardware, Trust)
      var curWh = Math.round(st.resources.solar || 0);
      var maxWh = Math.round(rates.maxBattery || 120);
      var battFull = curWh >= maxWh && rates.solar >= 0;
      var curWater = Math.round(st.resources.water != null ? st.resources.water : 80);
      var maxWater = Math.round(rates.maxWater || 100);
      var waterRateMin = engine.getWaterRefillPerMin();
      var waterCost = engine.getWaterCostPerTend();
      el.biomeBadge.textContent = biome.eraLabel || biome.name;
      el.seasonBadge.textContent = 'S' + st.season;
      el.resSolarVal.textContent = curWh + '/' + maxWh + ' Wh';
      el.resSolarRate.textContent = battFull ? 'Full' : ((rates.solar >= -0.005 ? '+' : '−') + fmtNum(Math.abs(rates.solar)) + 'W');
      var solarPillEl = el.resSolarVal.closest('.r-solar');
      if (solarPillEl) {
        solarPillEl.classList.toggle('rate-deficit', rates.solar < -0.01 || rates.gridThrottle < 0.99);
        solarPillEl.classList.toggle('is-eco', Boolean(rates.ecoActive));
      }
      el.resWaterVal.textContent = curWater + '/' + maxWater + ' L';
      el.resWaterRate.textContent = curWater >= maxWater ? 'Full' : ('+' + Math.round(waterRateMin) + '/m');
      el.pillWater.classList.toggle('is-low', curWater < waterCost);
      el.resBioVal.textContent = fmtNum(st.resources.bio);
      el.resBioRate.textContent = '+' + fmtNum(rates.bio) + '/s';
      el.resPartsVal.textContent = fmtNum(st.resources.parts);
      el.resPartsRate.textContent = '+' + fmtNum(rates.parts) + '/s';
      var standing = engine.getTrustStanding();
      var weatherNow = rates.weather || engine.getWeatherInfo();
      el.resTrustVal.textContent = fmtNum(st.resources.trust);
      el.resTrustRate.textContent = standing.tier.name;
      el.resHarmonyCard.hidden = !(st.totalHarmonyEarned > 0 || st.harmonySeeds > 0 || engine.canJourney());
      el.resHarmonyVal.textContent = fmtNum(st.harmonySeeds);

      // Live Day & Weather Chip on greenhouse screen
      if (el.dayWeatherChip) {
        var showWeatherChip = Boolean(st.introComplete && !(dialogue && dialogue.isOpen() && dialogue.getMode() === 'intro'));
        el.dayWeatherChip.hidden = !showWeatherChip;
        if (showWeatherChip) {
          var shortW = weatherNow.label.replace(' Day', '');
          el.dayWeatherChip.textContent = 'Day ' + weatherNow.dayNumber + ' · ' + weatherNow.phaseIcon + ' ' + weatherNow.weatherIcon + ' ' + shortW;
          el.dayWeatherChip.classList.toggle('is-rainy', Boolean(weatherNow.isRainy));
          el.dayWeatherChip.classList.toggle('is-night', Boolean(weatherNow.isNight));
          el.dayWeatherChip.title = weatherNow.phaseLabel + ' · ' + weatherNow.tip + ' · Tomorrow: ' + weatherNow.tomorrow.icon + ' ' + weatherNow.tomorrow.label;
        }
      }

      // Valley Smog bezel (shows active Hotspot progress + clickable Landmark pips!)
      var lmStatus = engine.getValleyLandmarksStatus();
      var missionStatus = engine.getElenaMissionStatus();
      var activeLm = lmStatus.active;
      var stageIdx = Math.min(biome.stages.length - 1, Math.floor(progress * biome.stages.length));
      el.stageLabel.textContent = biome.stages[stageIdx];
      if (activeLm) {
        el.biomeTitleText.textContent = activeLm.landmark.icon + ' ' + activeLm.landmark.name;
        if (!activeLm.scanned) {
          el.pollutionCounter.textContent = 'Site ' + (activeLm.index + 1) + '/' + lmStatus.totalCount + ' · Needs sample analysis (Open Valley)';
          el.restorationPct.textContent = 'Analyze';
        } else if (!activeLm.setupComplete) {
          el.pollutionCounter.textContent = 'Site ' + (activeLm.index + 1) + '/' + lmStatus.totalCount + ' · Setup ' + activeLm.setupDoneCount + '/' + activeLm.setupTotalCount + ' (Open Valley to prep)';
          el.restorationPct.textContent = 'Setup ' + activeLm.setupDoneCount + '/' + activeLm.setupTotalCount;
        } else {
          el.pollutionCounter.textContent = 'Site ' + (activeLm.index + 1) + '/' + lmStatus.totalCount + ' · ' + fmtNum(activeLm.siteDone) + ' / ' + fmtNum(activeLm.siteGoal) + ' (' + (progress * 100).toFixed(1) + '% Valley)';
          el.restorationPct.textContent = activeLm.readyToRestore ? 'Ready ✓' : (Math.round(activeLm.pct) + '% Site');
        }
        el.restorationFill.style.width = activeLm.pct.toFixed(1) + '%';
        el.restorationProgressbar.setAttribute('aria-valuenow', activeLm.pct.toFixed(1));
      } else {
        el.biomeTitleText.textContent = biome.name;
        el.pollutionCounter.textContent = fmtNum(st.scrubbed) + ' / ' + fmtNum(goal) + ' cleared';
        el.restorationFill.style.width = (progress * 100).toFixed(2) + '%';
        el.restorationProgressbar.setAttribute('aria-valuenow', (progress * 100).toFixed(1));
        el.restorationPct.textContent = smogLeftPct <= 0.05 ? '0.0% Clear!' : (smogLeftPct.toFixed(1) + '% Smog');
      }
      el.scrubRate.textContent = fmtNum(rates.scrub) + '/s' + (lmStatus.activeSynergyMult > 1.01 ? (' (' + lmStatus.activeSynergyMult.toFixed(1) + '×)') : '');
      if (el.bezelLandmarkPips) {
        var pSig = lmStatus.items.map(function (it) {
          return it.landmark.id + ':' + (it.restored ? 'd' : (it.readyToRestore ? 'r' : (activeLm && activeLm.landmark.id === it.landmark.id ? 'a' : 'p')));
        }).join('|');
        if (pSig !== lastBezelPipsSig) {
          lastBezelPipsSig = pSig;
          el.bezelLandmarkPips.innerHTML = '';
          lmStatus.items.forEach(function (it) {
            var pip = document.createElement('span');
            var cls = 'lm-pip';
            if (it.restored) cls += ' is-done';
            else if (it.readyToRestore) cls += ' is-ready';
            else if (activeLm && activeLm.landmark.id === it.landmark.id) cls += ' is-active';
            pip.className = cls;
            pip.title = it.landmark.icon + ' ' + it.landmark.name + (it.restored ? ' (Restored ✓)' : (' (' + Math.round(it.pct) + '%)'));
            el.bezelLandmarkPips.appendChild(pip);
          });
        }
      }
      if (el.btnBezelRestore) {
        var showBezelRestore = Boolean(activeLm && activeLm.readyToRestore);
        el.btnBezelRestore.hidden = !showBezelRestore;
        if (showBezelRestore) {
          el.btnBezelRestore.textContent = activeLm.landmark.icon + ' Restore Site!';
        }
      }

      var ready = engine.canJourney();
      var pending = engine.getPendingSeeds();
      var valleyAlert = Boolean(ready || lmStatus.readyCount > 0 || missionStatus.claimableCount > 0);
      el.btnJourneyOpen.hidden = !ready;
      el.harmonyBadge.hidden = !valleyAlert;
      if (el.dockDotHarmony) el.dockDotHarmony.hidden = !valleyAlert;
      el.harmonySeedsBig.textContent = '✿ ' + fmtNum(st.harmonySeeds);
      el.harmonyPending.textContent = ready ? ('+' + pending + ' ✿ ready!') : ('+' + pending + ' ✿ at 0% smog');
      el.btnJourneyPanel.disabled = !ready;
      el.btnJourneyPanel.textContent = ready ? ('Advance Era (+' + pending + ' ✿)') : 'Clear to 0%';
      if (el.harmonySectionWrap) {
        el.harmonySectionWrap.hidden = !(progress >= 0.40 || st.totalHarmonyEarned > 0 || st.harmonySeeds > 0 || ready);
      }

      // Calm 1-at-a-time unlock ladder (0 -> 4)
      var uStage = engine.getUnlockStage();
      updateTabletStockStrip(st, uStage);
      el.pillParts.hidden = uStage < 1;
      el.pillTrust.hidden = uStage < 1 && (st.resources.trust || 0) <= 0;
      if (el.stationSalvage) el.stationSalvage.hidden = false;
      el.btnAddPlanter.hidden = uStage < 1;
      el.tabBtnBuild.hidden = uStage < 1;
      el.tabBtnLumen.hidden = uStage < 1;
      el.lumenTierSection.hidden = uStage < 2;
      if (el.lumenGearLockedNote) el.lumenGearLockedNote.hidden = uStage >= 2;
      if (el.coopCard) el.coopCard.hidden = uStage < 2;
      el.tabBtnUpgrades.hidden = uStage < 3;
      if (el.lumenModesSection) el.lumenModesSection.hidden = true; // Retired redundant Focus Mode card
      el.tabBtnHarmony.hidden = uStage < 1;
      if (el.dockBtnHarmony) el.dockBtnHarmony.hidden = uStage < 1;

      // Render Valley Tab: Elena's Mission Chapter + Active Hotspot + Landmark List
      if (el.missionChapterCard && missionStatus.active) {
        var mAct = missionStatus.active;
        el.missionChapterTitle.textContent = '📓 ' + mAct.chapter.title;
        el.missionChapterChip.textContent = missionStatus.allClaimed
          ? 'All 4 Complete ✓'
          : ('Ch. ' + mAct.chapter.num + '/' + missionStatus.totalChapters + ' · ' + mAct.doneCount + '/' + mAct.totalCount);
        el.missionChapterSub.textContent = mAct.chapter.subtitle;
        el.missionRewardLine.textContent = mAct.claimed ? '✓ Chapter reward claimed' : ('Reward: ' + mAct.chapter.rewardLabel);
        if (el.btnClaimChapter) {
          el.btnClaimChapter.hidden = !mAct.canClaim;
          el.btnClaimChapter.textContent = '🎁 Claim Chapter ' + mAct.chapter.num + ' Reward';
        }
        var mSig = mAct.chapter.id + ':' + mAct.objectives.map(function (o) { return o.done ? '1' : '0'; }).join('') + ':' + (mAct.claimed ? 'c' : 'u');
        if (mSig !== lastMissionSig && el.missionObjectivesList) {
          lastMissionSig = mSig;
          el.missionObjectivesList.innerHTML = '';
          mAct.objectives.forEach(function (o) {
            var r = document.createElement('div');
            r.className = 'mission-obj-row' + (o.done ? ' is-done' : '');
            r.textContent = (o.done ? '✓ ' : '○ ') + o.label;
            el.missionObjectivesList.appendChild(r);
          });
        }
      }

      if (el.hotspotsCountChip) {
        el.hotspotsCountChip.textContent = lmStatus.restoredCount + '/' + lmStatus.totalCount + ' Restored';
      }
      if (el.hotspotActiveBox) {
        if (el.hotspotWhoLine) {
          el.hotspotWhoLine.textContent = engine.getValleyWhoIsHelping();
        }
        if (!activeLm) {
          el.hotspotActiveBox.classList.add('is-ready');
          el.hotspotActiveName.textContent = '☀ All ' + biome.name + ' Landmarks Restored!';
          el.hotspotSynergyChip.textContent = '100% Clear ✓';
          el.hotspotActiveDesc.textContent = 'Every polluted site in this district is blooming. Advance Era below whenever you are ready!';
          el.hotspotProgressText.textContent = fmtNum(goal) + ' / ' + fmtNum(goal) + ' cleared';
          el.hotspotProgressPct.textContent = '100%';
          el.hotspotProgressFill.style.width = '100%';
          if (el.hotspotSetupWrap) el.hotspotSetupWrap.hidden = true;
          el.hotspotScanIdle.hidden = true;
          el.hotspotScanRunning.hidden = true;
          el.hotspotMatchBox.hidden = true;
          el.hotspotRestoreWrap.hidden = true;
        } else {
          var lm = activeLm.landmark;
          var activeScan = st.activeHotspotScan;
          var isScanningThis = Boolean(activeScan && activeScan.landmarkId === lm.id);
          var isJarMode = lm.sampleMode !== 'radio';
          var scanDrawW = (Sunseed.HOTSPOT_SCAN_CONFIG && Sunseed.HOTSPOT_SCAN_CONFIG.scanPowerDrawW) || 1.0;
          el.hotspotActiveBox.classList.toggle('is-ready', activeLm.readyToRestore);
          el.hotspotActiveName.textContent = lm.icon + ' ' + lm.name + ' (Site ' + (activeLm.index + 1) + '/' + lmStatus.totalCount + ')';
          el.hotspotSynergyChip.textContent = !activeLm.scanned
            ? 'Step 1 · Analyze'
            : (!activeLm.setupComplete
              ? ('Step 2 · Setup ' + activeLm.setupDoneCount + '/' + activeLm.setupTotalCount)
              : (activeLm.synergyMult >= 1.79 ? '✨ ×1.8 Full Match!' : '✨ ×1.4 Healing'));
          el.hotspotActiveDesc.textContent = lm.pollutionNote;
          el.hotspotProgressText.textContent = !activeLm.scanned
            ? ('Analyze a sample with Lumen first to plan this site’s remediation (' + fmtNum(activeLm.siteGoal) + ' goal)')
            : (!activeLm.setupComplete
              ? ('Install both physical steps below to start cleaning (' + fmtNum(activeLm.siteGoal) + ' goal)')
              : (fmtNum(activeLm.siteDone) + ' / ' + fmtNum(activeLm.siteGoal) + ' cleared · +' + fmtNum(rates.scrub) + '/s'));
          el.hotspotProgressPct.textContent = Math.round(activeLm.pct) + '%';
          el.hotspotProgressFill.style.width = activeLm.pct.toFixed(1) + '%';

          // 2-Step Real-World Physical Site Setup checklist (revealed AFTER Lumen analyzes the sample!)
          if (el.hotspotSetupWrap && el.hotspotSetupList) {
            el.hotspotSetupWrap.hidden = !activeLm.scanned || activeLm.readyToRestore;
            el.hotspotSetupList.hidden = activeLm.setupComplete;
            if (el.hotspotSetupHead) {
              el.hotspotSetupHead.textContent = activeLm.setupComplete
                ? ('✓ Site Setup Complete (' + activeLm.setupDoneCount + '/' + activeLm.setupTotalCount + ' — nature & outdoor gear are clearing this site!)')
                : ('Remediation Plan (' + activeLm.setupDoneCount + '/' + activeLm.setupTotalCount + ' installed — required to begin cleanup)');
            }
            var buildSpdNow = engine.getBuildSpeedMult();
            var botSlotsNow = engine.getBuilderBotCount();
            var choreActiveNow = Boolean(st.activeChore);
            var sSig = lm.id + ':' + (choreActiveNow ? 1 : 0) + ':' + (rates.ecoActive ? 1 : 0) + ':' + activeLm.setupSteps.map(function (s) {
              var pb = s.job ? Math.floor(((s.job.elapsed || 0) / Math.max(1, s.job.duration || 1)) * 20) : -1;
              return s.step.id + ':' + (s.done ? '1' : (s.installing ? ('q' + s.queueIndex + '_' + pb) : '0')) + ':' + (s.canAfford ? 'a' : 'n');
            }).join('|') + ':' + (st.buildQueue ? st.buildQueue.length : 0);
            if (sSig !== lastSetupStepsSig) {
              lastSetupStepsSig = sSig;
              el.hotspotSetupList.innerHTML = '';
              activeLm.setupSteps.forEach(function (stItem) {
                var sd = stItem.step;
                var qJob = stItem.job;
                var row = document.createElement('div');
                row.className = 'site-step-row' + (stItem.done ? ' is-done' : (stItem.installing ? ' is-training' : ''));
                var top = document.createElement('div');
                top.className = 'ai-head';
                var nm = document.createElement('strong');
                nm.className = 'coop-title';
                nm.textContent = (stItem.done ? '✓ ' : (sd.icon + ' ')) + sd.label;
                var stTag = document.createElement('span');
                stTag.className = 'tiny-chip';
                var estInstSec = Math.max(1, Math.ceil((stItem.buildSec || 10) / buildSpdNow));
                if (stItem.done) {
                  stTag.textContent = 'Installed ✓';
                } else if (stItem.installing) {
                  stTag.textContent = stItem.queueIndex === 0
                    ? (choreActiveNow ? '⏸ Paused' : '🧑‍🔧 Hands')
                    : (stItem.isActiveNow ? '🦾 Bot' : ('Queued #' + (stItem.queueIndex + 1)));
                } else {
                  stTag.textContent = '~' + estInstSec + 's';
                }
                top.appendChild(nm);
                top.appendChild(stTag);
                row.appendChild(top);

                var ds = document.createElement('div');
                ds.className = 'item-desc';
                ds.textContent = sd.desc;
                row.appendChild(ds);

                if (stItem.installing && qJob) {
                  var iPct = Math.min(100, Math.round(((qJob.elapsed || 0) / Math.max(1, qJob.duration || 1)) * 100));
                  var iLeft = Math.max(1, Math.ceil(((qJob.duration || 1) - (qJob.elapsed || 0)) / buildSpdNow));
                  var trk = document.createElement('div');
                  trk.className = 'meter-track';
                  var fl = document.createElement('div');
                  fl.className = 'meter-fill build';
                  fl.style.width = iPct + '%';
                  trk.appendChild(fl);
                  row.appendChild(trk);

                  var ftRun = document.createElement('div');
                  ftRun.className = 'sim-foot-row';
                  var lblRun = document.createElement('span');
                  lblRun.className = 'station-sub';
                  if (stItem.queueIndex === 0) {
                    lblRun.textContent = choreActiveNow
                      ? ('⏸ Paused while doing chore (' + iPct + '% — auto-resumes!)')
                      : ('🧑‍🔧 Installing on site… ' + iPct + '% (' + iLeft + 's)');
                  } else if (stItem.isActiveNow) {
                    lblRun.textContent = rates.ecoActive
                      ? ('🌙 Assembly Bot paused in Eco Mode (' + iPct + '%)')
                      : ('🦾 Assembly Bot installing… ' + iPct + '% (' + iLeft + 's)');
                  } else {
                    lblRun.textContent = 'Queued #' + (stItem.queueIndex + 1) + ' (' + iPct + '% done)';
                  }
                  var actWrap = document.createElement('span');
                  actWrap.className = 'act-drawer-actions';
                  if (stItem.queueIndex > 0) {
                    var swBtn = document.createElement('button');
                    swBtn.type = 'button';
                    swBtn.className = 'act-mini-btn is-primary';
                    swBtn.textContent = '⬆ Do Now';
                    swBtn.title = 'Pause current Hands build and work on this immediately';
                    swBtn.addEventListener('click', function () {
                      var swRes = engine.prioritizeBuildQueueItem(stItem.queueIndex);
                      if (swRes) {
                        lastSetupStepsSig = '';
                        lastBuildQueueSig = '';
                        Sunseed.audio.playScrub();
                        showToast('Switched Hands to ' + swRes.label + (swRes.pausedLabel ? (' (paused ' + swRes.pausedLabel + ')') : '') + '.');
                        updateNumbers();
                      }
                    });
                    actWrap.appendChild(swBtn);
                  }
                  var cBtn = document.createElement('button');
                  cBtn.type = 'button';
                  cBtn.className = 'tut-skip-btn';
                  cBtn.textContent = '✕ Cancel';
                  cBtn.addEventListener('click', function () {
                    if (engine.cancelSiteInstall(lm.id, sd.id)) {
                      lastSetupStepsSig = '';
                      lastBuildQueueSig = '';
                      Sunseed.audio.playScrub();
                      showToast('Canceled install (materials refunded).');
                      updateNumbers();
                    }
                  });
                  actWrap.appendChild(cBtn);
                  ftRun.appendChild(lblRun);
                  ftRun.appendChild(actWrap);
                  row.appendChild(ftRun);
                } else if (!stItem.done) {
                  var ft = document.createElement('div');
                  ft.className = 'site-step-foot';
                  var cWrap = document.createElement('div');
                  cWrap.className = 'cost-pills';
                  updateCostPills(cWrap, sd.cost || {}, st);
                  var btn = document.createElement('button');
                  btn.type = 'button';
                  btn.className = 'buy-btn';
                  btn.disabled = !stItem.canAfford;
                  var bqLenNow = (st.buildQueue || []).length;
                  var willQueue = bqLenNow >= (1 + botSlotsNow);
                  btn.textContent = willQueue ? ('➕ Queue (~' + estInstSec + 's)') : ('🛠 Install (~' + estInstSec + 's)');
                  btn.addEventListener('click', function () {
                    var res = engine.installSiteSetupStep(lm.id, sd.id);
                    if (res) {
                      lastSetupStepsSig = '';
                      lastBuildQueueSig = '';
                      Sunseed.audio.playScrub();
                      showToast(res.queuedBehind
                        ? ('➕ Queued ' + sd.label + ' (tap ⬆ Do Now anytime to pause current build & switch!)')
                        : ('🛠 Installing ' + sd.label + ' at ' + lm.name + ' (~' + Math.max(1, Math.ceil(res.duration / engine.getBuildSpeedMult())) + 's)…'));
                      updateNumbers();
                    }
                  });
                  ft.appendChild(cWrap);
                  ft.appendChild(btn);
                  row.appendChild(ft);
                }
                el.hotspotSetupList.appendChild(row);
              });
            }
          }

          el.hotspotScanIdle.hidden = activeLm.scanned || isScanningThis || activeLm.readyToRestore;
          el.hotspotScanRunning.hidden = !isScanningThis;
          el.hotspotMatchBox.hidden = !activeLm.scanned;
          el.hotspotRestoreWrap.hidden = !activeLm.readyToRestore;

          if (!activeLm.scanned && !isScanningThis && el.btnScanHotspot) {
            var scanSpd = engine.getCodingSpeedMult();
            var scanEst = Math.max(1, Math.ceil(((Sunseed.HOTSPOT_SCAN_CONFIG && Sunseed.HOTSPOT_SCAN_CONFIG.scanSec) || 12) / scanSpd));
            var aiHasSlotScan = engine.hasFreeLumenTaskSlot();
            var canScan = !activeScan && aiHasSlotScan && engine.canPowerAiLabDraw(scanDrawW);
            if (el.hotspotScanHint) {
              el.hotspotScanHint.textContent = isJarMode
                ? 'Step 1: Bring a soil/water sample jar up to Lumen’s bench to diagnose the pollutant and plan what to build:'
                : 'Step 1: Read valley radio sensor & neighbor logs on Lumen’s bench to plan this site’s retrofit:';
            }
            el.btnScanHotspot.disabled = !canScan;
            el.btnScanHotspot.textContent = rates.ecoActive
              ? '🌙 Eco Standby'
              : (!aiHasSlotScan
                ? ('🧠 Lumen Busy (' + engine.getLumenActiveTaskCount() + '/' + engine.getLumenTaskCapacity() + ')')
                : ((isJarMode ? '🧪 Analyze Sample Jar' : '📡 Read Valley Sensors') + ' (−' + scanDrawW.toFixed(1) + 'W · ~' + scanEst + 's)'));
          }
          if (isScanningThis) {
            var scPct = Math.min(100, Math.round((activeScan.elapsed / Math.max(1, activeScan.duration)) * 100));
            var scLeft = Math.max(0, Math.ceil((activeScan.duration - activeScan.elapsed) / engine.getCodingSpeedMult()));
            el.hotspotScanLabel.textContent = rates.ecoActive
              ? '🌙 Bench analysis paused in Eco Mode (0W)'
              : (rates.aiLabPowerPaused ? 'Paused · Battery empty' : ((isJarMode ? '🧪 Lumen analyzing sample jar… (' : '📡 Lumen reading valley sensors… (') + scLeft + 's)'));
            el.hotspotScanPct.textContent = scPct + '%';
            el.hotspotScanFill.style.width = scPct + '%';
          }
          if (activeLm.scanned) {
            el.hotspotScanNote.textContent = lm.scanNote;
            var mcSig = lm.id + ':' + (activeLm.modelMatched ? 1 : 0);
            if (mcSig !== lastMatchChipsSig && el.hotspotMatchChips) {
              lastMatchChipsSig = mcSig;
              el.hotspotMatchChips.innerHTML = '';
              var c1 = document.createElement('span');
              c1.className = 'match-chip is-matched';
              c1.textContent = '✓ Bench Analysis (+40%)';
              var c2 = document.createElement('span');
              c2.className = 'match-chip' + (activeLm.modelMatched ? ' is-matched' : '');
              c2.textContent = (activeLm.modelMatched ? '✓ ' : '○ ') + 'AI Match: ' + lm.matchModelLabel + ' (+40%)';
              el.hotspotMatchChips.appendChild(c1);
              el.hotspotMatchChips.appendChild(c2);
            }
          }
          if (activeLm.readyToRestore) {
            var rwBits = [];
            if (lm.reward && lm.reward.trust) rwBits.push('+' + lm.reward.trust + ' ♡');
            if (lm.reward && lm.reward.credits) rwBits.push('+' + lm.reward.credits + ' 🪙');
            el.hotspotRestorePerk.textContent = 'Permanent Valley Perk: ' + lm.perkLabel + (rwBits.length ? (' · ' + rwBits.join(' ')) : '');
            el.btnRestoreHotspot.textContent = lm.restoreLabel;
          }
        }
      }
      if (el.landmarksList) {
        var lmListSig = lmStatus.items.map(function (it) {
          return it.landmark.id + ':' + (it.restored ? 'd' : (it.readyToRestore ? 'r' : (activeLm && activeLm.landmark.id === it.landmark.id ? 'a' : 'p'))) + ':' + Math.floor(it.pct);
        }).join('|');
        if (lmListSig !== lastLandmarksSig) {
          lastLandmarksSig = lmListSig;
          el.landmarksList.innerHTML = '';
          lmStatus.items.forEach(function (it) {
            var row = document.createElement('div');
            var isAct = Boolean(activeLm && activeLm.landmark.id === it.landmark.id);
            row.className = 'landmark-row' + (it.restored ? ' is-done' : (isAct ? ' is-active' : ''));
            var left = document.createElement('div');
            left.className = 'landmark-row-left';
            var nm = document.createElement('strong');
            nm.textContent = (it.restored ? '✓ ' : (isAct ? '● ' : '○ ')) + it.landmark.icon + ' ' + it.landmark.name;
            var sub = document.createElement('span');
            sub.className = 'station-sub';
            sub.textContent = it.restored ? ('Perk active: ' + it.landmark.perkLabel) : ('Goal: ' + fmtNum(it.siteGoal) + ' · Perk: ' + it.landmark.perkLabel);
            left.appendChild(nm);
            left.appendChild(sub);
            var stChip = document.createElement('span');
            stChip.className = 'tiny-chip';
            stChip.textContent = it.restored ? 'Restored' : (it.readyToRestore ? 'Ready!' : (Math.round(it.pct) + '%'));
            row.appendChild(left);
            row.appendChild(stChip);
            el.landmarksList.appendChild(row);
          });
        }
      }

      el.buildNewDot.hidden = !unseenTabs.build;
      el.lumenNewDot.hidden = !unseenTabs.lumen;
      el.upgradesNewDot.hidden = !unseenTabs.upgrades;

      // Lumen's 7-step First-Day Guide + Smart Power Diagnostics Advisor (non-nagging, clickable!)
      var tutStep = engine.getTutorialStep();
      var powerDiag = engine.getPowerDiagnosis();
      if (powerDiag.code === 'healthy') dismissedDiagCode = null;
      if (el.pillSolar) el.pillSolar.classList.toggle('is-deficit', powerDiag.severity !== 'ok');
      if (el.powerDiagBox) {
        el.powerDiagBox.classList.toggle('is-warn', powerDiag.severity === 'warn');
        el.powerDiagBox.classList.toggle('is-critical', powerDiag.severity === 'critical');
      }
      if (el.powerDiagText) el.powerDiagText.textContent = '🤖 Lumen: ' + powerDiag.message;
      if (el.btnPowerDiagFix) {
        el.btnPowerDiagFix.hidden = !powerDiag.actionKind;
        if (powerDiag.actionKind) el.btnPowerDiagFix.textContent = powerDiag.actionLabel;
      }

      var urgentAlert = null;
      var activeDiagAlert = null;
      if (!tutStep) {
        if (ready) urgentAlert = '“Era restored to 0% smog! Open Harmony or click Advance Era ✿ whenever you’re ready.”';
        else if (powerDiag.shouldBanner && dismissedDiagCode !== powerDiag.code) {
          activeDiagAlert = powerDiag;
          urgentAlert = powerDiag.message;
        } else if (curWater < waterCost) {
          for (var wi = 0; wi < Sunseed.MAX_PLANTERS; wi++) {
            if (engine.isBayUnlocked(wi) && st.planters[wi] && st.planters[wi].cropId && st.planters[wi].moisture <= 10) {
              urgentAlert = '“Our rain barrel is low (' + curWater + ' L)—tap 💧 Water to pump the yard well so thirsty bays can drink!”';
              break;
            }
          }
        }
      }
      var showGuideBar = Boolean(tutStep || urgentAlert);
      var guideText = tutStep ? tutStep.text : (urgentAlert || '');
      var speakerText = tutStep
        ? ('LUMEN · ' + tutStep.num + '/' + tutStep.total + (tutStep.targetTab ? ' · Tap to open ▸' : ''))
        : (activeDiagAlert
          ? ('LUMEN · ⚡ GRID · ' + (activeDiagAlert.actionLabel ? (activeDiagAlert.actionLabel + ' ▸') : 'Check Power'))
          : 'LUMEN');
      if (el.lumenGuideSpeaker) el.lumenGuideSpeaker.textContent = speakerText;
      if (el.lumenGuideText) el.lumenGuideText.textContent = guideText;
      if (el.lumenGuideStrip) {
        el.lumenGuideStrip.hidden = !showGuideBar;
        el.lumenGuideStrip.classList.toggle('is-tutorial', Boolean(tutStep));
        el.lumenGuideStrip.classList.toggle('is-alert', Boolean(!tutStep && activeDiagAlert));
      }
      if (el.btnSkipTut) {
        el.btnSkipTut.hidden = !(tutStep || activeDiagAlert);
        el.btnSkipTut.textContent = tutStep ? 'Skip' : 'Dismiss';
      }

      // Gentle non-blocking golden pulse on the exact single target tutorial/diagnostic action
      var tid = tutStep ? tutStep.id : '';
      var buildReady = Boolean(tid === 'build' && tutStep && tutStep.ready);
      var buildNeedTimber = Boolean(tid === 'build' && tutStep && !tutStep.ready && tutStep.needTimber > 0);
      var buildNeedSprouts = Boolean(tid === 'build' && tutStep && !tutStep.ready && tutStep.needSprouts > 0);
      if (el.btnQuickWipe) el.btnQuickWipe.classList.toggle('tut-pulse', tid === 'rinse' || Boolean(activeDiagAlert && activeDiagAlert.actionKind === 'rinse'));
      if (el.btnQuickDynamo) el.btnQuickDynamo.classList.toggle('tut-pulse', Boolean(activeDiagAlert && activeDiagAlert.actionKind === 'crank' && !el.btnQuickDynamo.disabled));
      if (el.btnQuickSalvage) el.btnQuickSalvage.classList.toggle('tut-pulse', tid === 'sort' || (buildNeedTimber && !el.btnQuickSalvage.disabled));
      if (el.tabBtnHarmony) el.tabBtnHarmony.classList.toggle('tut-pulse', tid === 'valley_setup' && activeTab !== 'harmony');
      if (el.dockBtnHarmony) el.dockBtnHarmony.classList.toggle('tut-pulse', tid === 'valley_setup' && !mobileTabletOpen);
      if (el.btnScanHotspot) el.btnScanHotspot.classList.toggle('tut-pulse', tid === 'valley_setup' && tutStep.subPhase === 'scan' && !el.btnScanHotspot.disabled);
      if (el.hotspotSetupWrap) el.hotspotSetupWrap.classList.toggle('tut-pulse', tid === 'valley_setup' && tutStep.subPhase === 'setup');
      el.tabBtnBuild.classList.toggle('tut-pulse', buildReady && activeTab !== 'build');
      el.dockBtnBuild.classList.toggle('tut-pulse', buildReady && !mobileTabletOpen);
      el.btnProcSprouts.classList.toggle('tut-pulse', tid === 'pantry' && !el.btnProcSprouts.disabled);
      el.btnBarterSprouts.classList.toggle('tut-pulse', tid === 'pantry' && !el.btnBarterSprouts.disabled);
      el.btnChatLumen.classList.toggle('tut-pulse', tid === 'chat');
      if (el.btnStewardHarvestAll) {
        el.btnStewardHarvestAll.classList.toggle('tut-pulse', buildNeedSprouts && !el.btnStewardHarvestAll.disabled);
      }
      for (var tpi = 0; tpi < planterNodes.length; tpi++) {
        var tpn = planterNodes[tpi];
        if (!tpn || !tpn.actBtn) continue;
        var tpSlot = st.planters && st.planters[tpn.slotIdx];
        var pulseThisBay = (tid === 'water' && tpn.slotIdx === 0 && tpSlot && tpSlot.moisture <= 60)
          || ((tid === 'harvest' && tpn.slotIdx === 0 || buildNeedSprouts) && tpSlot && tpSlot.growth >= 100);
        tpn.actBtn.classList.toggle('tut-pulse', Boolean(pulseThisBay));
      }

      // Greenhouse Bays: decluttered Bay Guide (only shown once multiple crops are unlocked) & no-death hint (hidden after 1st harvest)
      var unlockedCropsList = Sunseed.CROPS.filter(function (c) { return engine.isCropUnlocked(c.id); });
      el.bayGuideBar.hidden = unlockedCropsList.length <= 1;
      if (el.benchNoDeathHint) el.benchNoDeathHint.hidden = (st.stats && (st.stats.harvests || 0) >= 1);
      var bayGuideSig = unlockedCropsList.map(function (c) { return c.id; }).join(',');
      if (bayGuideSig !== lastBayGuideSig) {
        lastBayGuideSig = bayGuideSig;
        el.bayGuideBar.innerHTML = '';
        unlockedCropsList.forEach(function (c) {
          var chip = document.createElement('span');
          chip.className = 'bay-guide-chip';
          chip.textContent = c.guideLabel || (c.icon + ' ' + c.shortName);
          el.bayGuideBar.appendChild(chip);
        });
      }
      var unlockedCropCount = unlockedCropsList.length;

      // Bench Crop Pantry, Bio-Processor & Co-Op Barter
      var spVal = Math.floor(st.resources.sprouts || 0);
      var alVal = Math.floor(st.resources.algae || 0);
      var biVal = Math.floor(st.resources.biochar || 0);
      var credVal = Math.floor(st.resources.credits || 0);
      var showBarter = uStage >= 1 || credVal > 0;
      el.pantrySproutsVal.textContent = String(spVal);
      el.btnProcSprouts.disabled = spVal < 1;
      el.btnBarterSprouts.hidden = !showBarter;
      el.btnBarterSprouts.disabled = spVal < 1;
      el.pantryAlgae.hidden = !engine.isCropUnlocked('algae');
      el.pantryAlgaeVal.textContent = String(alVal);
      el.btnProcAlgae.disabled = alVal < 1;
      el.btnBarterAlgae.hidden = !showBarter;
      el.btnBarterAlgae.disabled = alVal < 1;
      el.pantryBiochar.hidden = !engine.isCropUnlocked('mycelium');
      el.pantryBiocharVal.textContent = String(biVal);
      el.btnProcBiochar.disabled = biVal < 1;
      el.btnBarterBiochar.hidden = !showBarter;
      el.btnBarterBiochar.disabled = biVal < 1;
      el.pantryCreditsChip.hidden = !showBarter;
      el.pantryCreditsVal.textContent = fmtNum(credVal);
      el.pantryAutoWrap.hidden = (st.lumenTier || 0) < 2;
      if (el.toggleAutoProcess.checked !== Boolean(st.autoProcessCrops)) {
        el.toggleAutoProcess.checked = Boolean(st.autoProcessCrops);
      }

      var nextCrop = engine.getNextCropUnlock();
      var rList = engine.getActiveResearchList();
      var activeResearchJobs = rList.filter(function (r) { return r && !r.paused; });
      var hasTaskSlot = engine.hasFreeLumenTaskSlot();
      var activeTasks = engine.getLumenActiveTaskCount();
      var maxTasks = engine.getLumenTaskCapacity();
      var idleWorkers = engine.getIdleWorkerCount();
      var researchSpd = engine.getLumenResearchSpeedMult();
      var nextCropActive = Boolean(nextCrop && engine.isResearchInProgress('crop', nextCrop.id));
      if (nextCrop && !nextCropActive) {
        el.cropUnlockCard.hidden = false;
        el.cropUnlockTitle.textContent = nextCrop.unlockTitle || (nextCrop.icon + ' ' + nextCrop.name);
        el.cropUnlockDesc.textContent = nextCrop.unlockDesc || nextCrop.desc;
        updateCostPills(el.cropUnlockCosts, nextCrop.unlockCost, st);
        var cropCanStart = hasTaskSlot && !st.lumenNapping && engine.canAfford(nextCrop.unlockCost);
        el.btnUnlockCrop.disabled = !cropCanStart;
        if (!hasTaskSlot) el.btnUnlockCrop.textContent = 'Workers Busy (' + activeTasks + '/' + maxTasks + ')';
        else el.btnUnlockCrop.textContent = '🔬 Research (~' + fmtDuration((nextCrop.researchSec || 90) / researchSpd) + ')';
      } else {
        el.cropUnlockCard.hidden = true;
      }

      // Parallel Active Research list on Upgrades tab
      if (rList.length > 0) {
        el.researchActiveCard.hidden = false;
        el.researchActiveHeader.textContent = rList.length > 1 ? ('🔬 Parallel Research (' + rList.length + ' active)') : '🔬 Active Research';
        el.researchSlotsChip.textContent = 'Workers ' + activeTasks + '/' + maxTasks;
        var rSig = rList.map(function (r) { return r.kind + ':' + r.id; }).join(',');
        if (rSig !== lastResearchListSig) {
          lastResearchListSig = rSig;
          researchRowMap = {};
          el.researchActiveList.innerHTML = '';
          rList.forEach(function (job) {
            var key = job.kind + ':' + job.id;
            var rItem = job.kind === 'crop'
              ? Sunseed.CROPS.find(function (c) { return c.id === job.id; })
              : Sunseed.UPGRADES.find(function (u) { return u.id === job.id; });
            var row = document.createElement('div');
            row.className = 'research-job-row';
            var top = document.createElement('div');
            top.className = 'ai-head';
            var ttl = document.createElement('strong');
            ttl.className = 'coop-title';
            ttl.textContent = '🔬 ' + (rItem ? rItem.name : job.id);
            var pw = document.createElement('span');
            pw.className = 'tiny-chip';
            top.appendChild(ttl);
            top.appendChild(pw);
            row.appendChild(top);

            var sub = document.createElement('div');
            sub.className = 'scrap-pile-row';
            var lbl = document.createElement('span');
            var pct = document.createElement('span');
            sub.appendChild(lbl);
            sub.appendChild(pct);
            row.appendChild(sub);

            var trk = document.createElement('div');
            trk.className = 'meter-track';
            var fl = document.createElement('div');
            fl.className = 'meter-fill research';
            trk.appendChild(fl);
            row.appendChild(trk);

            var ft = document.createElement('div');
            ft.className = 'coop-ready-foot';
            var ht = document.createElement('span');
            ht.className = 'muted-note';
            ht.textContent = '1 AI Worker · continues offline when active';
            var pBtn = document.createElement('button');
            pBtn.type = 'button';
            pBtn.className = 'btn btn-ghost btn-sm';
            pBtn.addEventListener('click', function () {
              if (engine.toggleResearchPause(job.kind, job.id)) {
                Sunseed.audio.playScrub();
                updateNumbers();
              }
            });
            ft.appendChild(ht);
            ft.appendChild(pBtn);
            row.appendChild(ft);
            el.researchActiveList.appendChild(row);

            researchRowMap[key] = { row: row, pw: pw, lbl: lbl, pct: pct, fl: fl, pBtn: pBtn };
          });
        }
        var rDrawW = ((Sunseed.RESEARCH_POWER_DRAW || 1.1) * (rates.mods.powerUseMult || 1)).toFixed(2);
        var rRate = Math.max(0.25, rates.gridThrottle) * researchSpd;
        rList.forEach(function (job) {
          var refs = researchRowMap[job.kind + ':' + job.id];
          if (!refs) return;
          var rLeft = Math.max(0, Math.ceil((job.duration - job.elapsed) / rRate));
          var rPct = Math.min(100, Math.round((job.elapsed / Math.max(1, job.duration)) * 100));
          refs.row.classList.toggle('is-paused', Boolean(job.paused));
          refs.pw.textContent = job.paused ? 'Paused · 0W' : ('−' + rDrawW + 'W');
          refs.pw.classList.toggle('soot-warn', Boolean(job.paused || rates.gridThrottle < 0.99));
          refs.lbl.textContent = job.paused
            ? 'Paused — progress saved'
            : (st.lumenNapping ? 'Paused (Lumen sun-napping)…' : ('Researching… ' + fmtDuration(rLeft) + ' left'));
          refs.pct.textContent = rPct + '%';
          refs.fl.style.width = rPct + '%';
          refs.pBtn.textContent = job.paused ? '▶ Resume' : '⏸ Pause';
          refs.pBtn.disabled = Boolean(job.paused && !hasTaskSlot);
        });
      } else {
        el.researchActiveCard.hidden = true;
        if (lastResearchListSig !== '') {
          lastResearchListSig = '';
          researchRowMap = {};
          el.researchActiveList.innerHTML = '';
        }
      }

      // Greenhouse Bays (Sunlit Sill 0..5 + Shaded Mushroom Rack 6..11)
      rebuildPlanters();
      var buildSpd = engine.getBuildSpeedMult();
      var queuedBay = engine.isBuildKindQueued('bay');
      var queuedShade = engine.isBuildKindQueued('shade_bay');
      var unlockedSunCrops = Sunseed.CROPS.filter(function (c) { return (c.zone || 'sun') === 'sun' && engine.isCropUnlocked(c.id); }).length;
      el.planterCountLabel.textContent = st.planterCount + '/' + Sunseed.MAX_SUN_BAYS;
      var nextPotCost = engine.getNextPlanterCost();
      if (queuedBay) {
        var bLeft = Math.max(1, Math.ceil((queuedBay.duration - queuedBay.elapsed) / buildSpd));
        el.btnAddPlanter.disabled = true;
        el.btnAddPlanter.textContent = '🔨 Building… ' + bLeft + 's';
      } else if (!nextPotCost) {
        el.btnAddPlanter.disabled = true;
        el.btnAddPlanter.textContent = 'All 6 Sun Bays Built';
      } else {
        el.btnAddPlanter.disabled = !engine.canAfford(nextPotCost);
        el.btnAddPlanter.textContent = '+ Sun Bay (' + formatCompactCost(nextPotCost) + ' · ' + Math.ceil((Sunseed.BAY_BUILD_SEC || 8) / buildSpd) + 's)';
      }

      var hasMycelium = engine.isCropUnlocked('mycelium');
      el.shadeRackSection.hidden = !hasMycelium;
      if (hasMycelium) {
        el.shadeCountLabel.textContent = (st.shadeBayCount || 0) + '/' + Sunseed.MAX_SHADE_BAYS;
        var nextShadeCost = engine.getNextShadeBayCost();
        if (queuedShade) {
          var sLeft = Math.max(1, Math.ceil((queuedShade.duration - queuedShade.elapsed) / buildSpd));
          el.btnAddShadeBay.disabled = true;
          el.btnAddShadeBay.textContent = '🔨 Building… ' + sLeft + 's';
        } else if (!nextShadeCost) {
          el.btnAddShadeBay.disabled = true;
          el.btnAddShadeBay.textContent = 'All 6 Shade Bays Built';
        } else {
          el.btnAddShadeBay.disabled = !engine.canAfford(nextShadeCost);
          el.btnAddShadeBay.textContent = '+ Shade Bay (' + formatCompactCost(nextShadeCost) + ' · ' + Math.ceil((Sunseed.SHADE_BAY_BUILD_SEC || 10) / buildSpd) + 's)';
        }
      }

      var manualRipeCount = 0;
      var manualThirstyCount = 0;
      var autoWaterOn = Boolean(st.lumenTier >= 2 && st.autoWaterEnabled !== false && !st.lumenNapping && !rates.ecoActive);
      var autoHarvestOn = Boolean(st.lumenTier >= 3 && st.autoHarvestEnabled !== false && !st.lumenNapping && !rates.ecoActive);

      for (var pi = 0; pi < planterNodes.length; pi++) {
        var pn = planterNodes[pi];
        var p = st.planters[pn.slotIdx];
        var crop = p && p.cropId ? Sunseed.getCrop(p.cropId) : null;
        var isRipe = Boolean(crop && p.growth >= 100);
        var isDry = Boolean(crop && p.moisture <= 5 && !isRipe);

        pn.card.classList.toggle('is-ripe', isRipe);
        pn.card.classList.toggle('is-dry', isDry);
        pn.badge.textContent = isRipe ? 'Ripe!' : (isDry ? 'Paused' : (crop ? crop.shortName : 'Empty'));
        pn.vis.textContent = !crop ? '🟫' : (isRipe ? crop.icon : (crop.id === 'algae' ? '🫧' : (crop.id === 'mycelium' ? '🍄' : (p.growth >= 50 ? '🌿' : '🌱'))));
        pn.mLbl.textContent = crop ? (crop.meterIcon || '💧') : '💧';

        if (pn.zone === 'sun') {
          pn.cropRow.hidden = unlockedSunCrops <= 1;
          Object.keys(pn.cropBtns).forEach(function (cid) {
            var cb = pn.cropBtns[cid];
            cb.hidden = !engine.isCropUnlocked(cid);
            cb.classList.toggle('active', p && p.cropId === cid);
          });
        }

        pn.mFill.style.width = Math.round(p ? p.moisture : 100) + '%';
        pn.mFill.classList.toggle('low', p && p.moisture <= 30);
        pn.mPct.textContent = Math.round(p ? p.moisture : 100) + '%';
        pn.gFill.style.width = Math.round(p ? p.growth : 0) + '%';
        pn.gPct.textContent = Math.round(p ? p.growth : 0) + '%';

        var bayChoreNow = st.activeChore;
        var isThisWatering = Boolean(bayChoreNow && ((bayChoreNow.type === 'water_bay' && bayChoreNow.slotIdx === pn.slotIdx) || (bayChoreNow.type === 'water_all' && Array.isArray(bayChoreNow.slots) && bayChoreNow.slots.indexOf(pn.slotIdx) >= (bayChoreNow.doneCount || 0))));
        var isThisHarvesting = Boolean(bayChoreNow && ((bayChoreNow.type === 'harvest_bay' && bayChoreNow.slotIdx === pn.slotIdx) || (bayChoreNow.type === 'harvest_all' && Array.isArray(bayChoreNow.slots) && bayChoreNow.slots.indexOf(pn.slotIdx) >= (bayChoreNow.doneCount || 0))));
        var bayChorePct = bayChoreNow ? Math.min(100, Math.round(((bayChoreNow.elapsed || 0) / Math.max(0.1, bayChoreNow.duration || 1)) * 100)) : 0;

        pn.actBtn.classList.remove('water', 'ripe', 'is-status', 'is-auto');
        if (!crop) {
          pn.actBtn.disabled = false;
          pn.actBtn.textContent = pn.zone === 'shade' ? '🍄 Plant Biochar' : '🌱 Plant Sprouts';
        } else if (isThisHarvesting) {
          pn.actBtn.disabled = true;
          pn.actBtn.classList.add('ripe');
          pn.actBtn.textContent = '🌿 Harvesting… ' + bayChorePct + '%';
        } else if (isThisWatering) {
          pn.actBtn.disabled = true;
          pn.actBtn.classList.add('water');
          pn.actBtn.textContent = '💧 Watering… ' + bayChorePct + '%';
        } else if (isRipe) {
          manualRipeCount += 1;
          pn.actBtn.disabled = Boolean(bayChoreNow);
          pn.actBtn.classList.add('ripe');
          pn.actBtn.textContent = '🌿 Harvest';
        } else if (autoWaterOn && p.moisture <= 55 && curWater >= waterCost) {
          pn.actBtn.disabled = true;
          pn.actBtn.classList.add('is-auto');
          pn.actBtn.textContent = '🤖 Lumen Drip';
        } else if (p.moisture <= 60) {
          if (curWater >= waterCost) manualThirstyCount += 1;
          pn.actBtn.disabled = Boolean(bayChoreNow);
          pn.actBtn.classList.add('water');
          pn.actBtn.textContent = curWater < waterCost ? '💧 Refill Water' : ((crop.actionVerb || '💧 Water') + ' (−' + waterCost + 'L)');
        } else if (autoHarvestOn) {
          pn.actBtn.disabled = true;
          pn.actBtn.classList.add('is-auto');
          pn.actBtn.textContent = '🤖 Brass Arm · Auto';
        } else {
          pn.actBtn.disabled = true;
          pn.actBtn.classList.add('is-status');
          pn.actBtn.textContent = crop.id === 'algae' ? '🫧 Scrubbing CO₂' : (crop.id === 'mycelium' ? '🍄 In Shade' : '🌱 Growing…');
        }
      }

      // Solar & Battery + Salvage chore cards
      var clarity = st.lumenTier >= 4 ? 100 : st.panelClarity;
      var sootMin = engine.getSootRatePerMin();
      var weather = rates.weather || engine.getWeatherInfo();
      el.clarityPctChip.textContent = Math.round(clarity) + '%';
      el.clarityPctChip.classList.toggle('soot-warn', clarity < 45);
      el.weatherStatus.textContent = 'Day ' + weather.dayNumber + ' · ' + weather.phaseIcon + ' ' + weather.phaseLabel + ' · ' + weather.weatherIcon + ' ' + weather.label + ' (' + Math.round(weather.sunMult * 100) + '%)';
      el.batteryWhLabel.textContent = curWh + '/' + maxWh + ' Wh';
      el.batteryBankFill.style.width = Math.round(rates.batteryPct || 0) + '%';
      el.batteryBankFill.classList.toggle('low', (rates.batteryPct || 0) <= 20 || rates.gridThrottle < 0.99);
      el.claritySub.textContent = 'Solar ×' + engine.getClarityMult().toFixed(2) + ' · Glass ×' + engine.getGlassSunMult().toFixed(2) + ' · ' + (st.lumenTier >= 4 ? 'Auto-rinse ✓' : (weather.rainWashPerMin > 0 ? ('Rain wash +' + weather.rainWashPerMin + '%/m') : ('Soot -' + sootMin.toFixed(0) + '%/m')));
      if (el.weatherForecastLine && weather.tomorrow) {
        el.weatherForecastLine.textContent = 'Tomorrow (Day ' + (weather.dayNumber + 1) + '): ' + weather.tomorrow.icon + ' ' + weather.tomorrow.label + ' (in ' + fmtDuration(weather.nextDayInSec || 0) + ')';
      }
      if (el.marketWeatherLine) {
        el.marketWeatherLine.textContent = 'Day ' + weather.dayNumber + ' · ' + weather.phaseIcon + ' ' + weather.phaseLabel + ' · ' + weather.weatherIcon + ' ' + weather.label + ' (' + Math.round(weather.sunMult * 100) + '%)';
      }
      if (el.marketForecastLine && weather.tomorrow) {
        el.marketForecastLine.textContent = 'Tomorrow (Day ' + (weather.dayNumber + 1) + '): ' + weather.tomorrow.icon + ' ' + weather.tomorrow.label + ' (in ' + fmtDuration(weather.nextDayInSec || 0) + ') · Glass ' + Math.round(clarity) + '%';
      }
      if (el.btnModalEco) {
        el.btnModalEco.classList.toggle('is-on', Boolean(rates.ecoActive));
        el.btnModalEco.textContent = st.ecoMode
          ? '☀ Exit Eco Mode (Manual)'
          : (st.lowBattEco
            ? '🔋 Low-Batt Eco (≤20%) · Tap to Wake'
            : (rates.ecoActive ? '🌙 Auto-Eco ON (Night)' : '🌙 Eco Mode: OFF (Auto at ≤20% Batt)'));
      }
      if (el.toggleModalAutoEco) el.toggleModalAutoEco.checked = Boolean(st.autoEcoNight);
      var isThrottled = rates.gridThrottle < 0.99;
      var ecoPrefix = st.lowBattEco ? '🔋 Low-Batt Eco · ' : (rates.ecoActive ? '🌙 Eco · ' : '');
      if (isThrottled) {
        el.powerBalanceLine.textContent = ecoPrefix + 'Throttled ' + Math.round(rates.gridThrottle * 100) + '% · Gen +' + fmtNum(rates.solarGen) + ' / Load −' + fmtNum(rates.solarUse) + 'W';
      } else if (rates.solar < -0.01) {
        el.powerBalanceLine.textContent = ecoPrefix + 'Discharging −' + fmtNum(Math.abs(rates.solar)) + 'W · Gen +' + fmtNum(rates.solarGen) + ' / Load −' + fmtNum(rates.solarUse) + 'W';
      } else if (battFull) {
        el.powerBalanceLine.textContent = ecoPrefix + 'Full ✓ · Gen +' + fmtNum(rates.solarGen) + ' / Load −' + fmtNum(rates.solarUse) + 'W';
      } else {
        el.powerBalanceLine.textContent = ecoPrefix + 'Charging +' + fmtNum(rates.solar) + 'W · Gen +' + fmtNum(rates.solarGen) + ' / Load −' + fmtNum(rates.solarUse) + 'W';
      }
      el.powerBalanceLine.classList.toggle('is-throttled', isThrottled || rates.solar < -0.01);

      // Clear live load breakdown so the player always knows what draws power
      if (el.powerLoadsLine && rates.loadBreakdown) {
        var lb = rates.loadBreakdown;
        var lBits = [];
        if (lb.base > 0.01) lBits.push('Greenhouse ' + lb.base.toFixed(2) + 'W');
        if (lb.night > 0.01) lBits.push('Night Heat/Lamp ' + lb.night.toFixed(2) + 'W');
        if (lb.rigs > 0.01) lBits.push('Rigs ' + lb.rigs.toFixed(2) + 'W');
        if (lb.models > 0.01) lBits.push('Models ' + lb.models.toFixed(2) + 'W');
        if (lb.aiLab > 0.01) lBits.push('AI Lab ' + lb.aiLab.toFixed(2) + 'W');
        if (lb.research > 0.01) lBits.push('Research ' + lb.research.toFixed(2) + 'W');
        if (lb.printer > 0.01) lBits.push('3D Printer ' + lb.printer.toFixed(2) + 'W');
        if (lb.coop > 0.01) lBits.push('Team Project ' + lb.coop.toFixed(2) + 'W');
        el.powerLoadsLine.textContent = (rates.ecoActive ? 'Loads (Eco −60%): ' : 'Loads: ') + (lBits.length > 0 ? lBits.join(' · ') : '0W');
      }
      if (el.btnEcoMode) {
        el.btnEcoMode.classList.toggle('is-on', Boolean(rates.ecoActive));
        if (st.ecoMode) {
          el.btnEcoMode.textContent = '🌙 Eco Mode: ON (AI & Bots Standby)';
        } else if (st.lowBattEco) {
          el.btnEcoMode.textContent = '🔋 Low-Batt Eco (≤20% → wakes 35%)';
        } else if (rates.ecoActive) {
          el.btnEcoMode.textContent = '🌙 Auto-Eco Active Tonight (AI Standby)';
        } else {
          el.btnEcoMode.textContent = '🌙 Eco Mode: OFF (Auto at ≤20% Batt)';
        }
      }
      if (el.toggleAutoEcoNight && el.toggleAutoEcoNight.checked !== Boolean(st.autoEcoNight)) {
        el.toggleAutoEcoNight.checked = Boolean(st.autoEcoNight);
      }

      // Rainwater Cistern card
      var waterPct = Math.round((curWater / Math.max(1, maxWater)) * 100);
      el.waterCapChip.textContent = curWater + '/' + maxWater + ' L';
      el.waterCapChip.classList.toggle('soot-warn', curWater < waterCost);
      el.waterCostSub.textContent = 'Bay tend: ' + waterCost + ' L' + (st.lumenTier >= 2 ? ' (Smart Drip −35%)' : '');
      var rainNote = weather.isRainy ? '🌧 Rain ' : (weather.rainPerMin > 0 ? '💧 Mist/Dew ' : (waterRateMin > 0.05 ? '🌿 Basins ' : '☀ Dry '));
      el.waterRefillRate.textContent = rainNote + '+' + waterRateMin.toFixed(1) + ' L/m';
      el.waterCisternFill.style.width = waterPct + '%';
      el.waterCisternFill.classList.toggle('low', curWater < waterCost);

      // Cozy Care Moment floating pill over canvas
      var activeMom = (st.introComplete && st.activeMoment && Sunseed.CARE_MOMENTS)
        ? Sunseed.CARE_MOMENTS.find(function (m) { return m.id === st.activeMoment.id; })
        : null;
      if (activeMom && !(dialogue && dialogue.isOpen())) {
        el.btnCareMoment.hidden = false;
        el.careMomentIcon.textContent = activeMom.icon;
        el.careMomentText.textContent = activeMom.title + ' · ' + activeMom.actionLabel;
      } else {
        el.btnCareMoment.hidden = true;
      }

      el.coopCreditsChip.textContent = fmtNum(credVal) + ' 🪙';
      var haul = engine.getScrapHaulInfo();
      var refillMin = engine.getScrapRefillPerMin();
      el.scrapPileStatus.textContent = 'Scrap pile: ' + Math.floor(haul.pool) + '/' + haul.maxPool + ' · ' + haul.statusLabel;
      el.scrapRefillRate.textContent = '+' + refillMin.toFixed(1) + '/m';
      el.scrapPileFill.style.width = ((haul.pool / haul.maxPool) * 100).toFixed(1) + '%';
      el.scrapPileFill.classList.toggle('low', haul.pool < 30);

      // 7-Material Recycling & Valley Co-Op Barter rack
      var engLvNow = st.engLevel || 1;
      var showElec = uStage >= 2 || engLvNow >= 2 || (st.resources.electronics || 0) > 0 || (st.resources.cells || 0) > 0;
      var showCirc = uStage >= 3 || engLvNow >= 3 || (st.resources.circuits || 0) > 0;
      var timbVal = Math.floor(st.resources.timber || 0);
      var glassVal = Math.floor(st.resources.glass || 0);
      var partVal = Math.floor(st.resources.parts || 0);
      var scVal = Math.floor(st.resources.solarCells || 0);
      var cellVal = Math.floor(st.resources.cells || 0);
      var elecVal = Math.floor(st.resources.electronics || 0);
      var circVal = Math.floor(st.resources.circuits || 0);
      var timbCost = engine.getCoopMaterialCost('timber');
      var glassCost = engine.getCoopMaterialCost('glass');
      var partCost = engine.getCoopMaterialCost('parts');
      var scCost = engine.getCoopMaterialCost('solarCells');
      var cellCost = engine.getCoopMaterialCost('cells');
      var elecCost = engine.getCoopMaterialCost('electronics');
      var circCost = engine.getCoopMaterialCost('circuits');
      el.binTimberVal.textContent = String(timbVal);
      el.binGlassVal.textContent = String(glassVal);
      el.binPartsVal.textContent = String(partVal);
      el.binSolarCellsVal.textContent = String(scVal);
      el.btnBuyTimber.textContent = timbCost + '🪙→+3🪵';
      el.btnBuyTimber.disabled = credVal < timbCost;
      el.btnBuyGlass.textContent = glassCost + '🪙→+3🪟';
      el.btnBuyGlass.disabled = credVal < glassCost;
      el.btnBuyParts.textContent = partCost + '🪙→+3⚙';
      el.btnBuyParts.disabled = credVal < partCost;
      el.btnBuySolarCells.textContent = scCost + '🪙→+2☀️';
      el.btnBuySolarCells.disabled = credVal < scCost;
      el.binCells.hidden = !showElec;
      el.binCellsVal.textContent = String(cellVal);
      el.btnCraftCells.disabled = !showElec || partVal < 4;
      el.btnBuyCells.textContent = cellCost + '🪙→+2🔋';
      el.btnBuyCells.disabled = !showElec || credVal < cellCost;
      el.binElectronics.hidden = !showElec;
      el.binCircuits.hidden = !showCirc;
      el.binElectronicsVal.textContent = String(elecVal);
      el.binCircuitsVal.textContent = String(circVal);
      el.btnCraftElec.disabled = !showElec || partVal < 4;
      el.btnBuyElec.textContent = elecCost + '🪙→+2🔌';
      el.btnBuyElec.disabled = !showElec || credVal < elecCost;
      el.btnCraftCirc.disabled = !showCirc || elecVal < 3;
      el.btnBuyCirc.textContent = circCost + '🪙→+1💾';
      el.btnBuyCirc.disabled = !showCirc || credVal < circCost;

      var basePieces = [];
      if (haul.timberGain > 0) basePieces.push('+' + haul.timberGain + '🪵');
      basePieces.push('+' + haul.partsGain + '⚙');
      var baseHaulSummary = basePieces.join(' ');
      var chancePieces = [];
      if (haul.glassChance > 0) chancePieces.push('🪟' + Math.round(haul.glassChance * 100) + '%');
      if (haul.solarCellChance > 0) chancePieces.push('☀️' + Math.round(haul.solarCellChance * 100) + '%');
      if (haul.cellChance > 0) chancePieces.push('🔋' + Math.round(haul.cellChance * 100) + '%');
      if (haul.electronicsChance > 0) chancePieces.push('🔌' + Math.round(haul.electronicsChance * 100) + '%');
      if (haul.circuitChance > 0) chancePieces.push('💾' + Math.round(haul.circuitChance * 100) + '%');
      var haulSummary = baseHaulSummary + (chancePieces.length > 0 ? ' +?' : '');
      el.salvageHaulLine.textContent = haul.canSort
        ? ('Base (−' + Math.round(haul.poolCost) + ' pile): ' + baseHaulSummary + (chancePieces.length > 0 ? (' · Rare: ' + chancePieces.join(' ')) : ''))
        : 'Scrap pile empty — waiting for fresh mill waste (+' + refillMin.toFixed(1) + '/m)';
      if (rates.timber > 0 || rates.glass > 0 || rates.parts > 0 || rates.solarCells > 0 || rates.cells > 0 || rates.electronics > 0 || rates.circuits > 0) {
        var rParts = [];
        if (rates.timber > 0) rParts.push('+' + fmtNum(rates.timber) + '🪵/s');
        if (rates.glass > 0) rParts.push('+' + fmtNum(rates.glass) + '🪟/s');
        if (rates.parts > 0) rParts.push('+' + fmtNum(rates.parts) + '⚙/s');
        if (rates.solarCells > 0) rParts.push('+' + fmtNum(rates.solarCells) + '☀️/s');
        if (rates.cells > 0) rParts.push('+' + fmtNum(rates.cells) + '🔋/s');
        if (rates.electronics > 0) rParts.push('+' + fmtNum(rates.electronics) + '🔌/s');
        if (rates.circuits > 0) rParts.push('+' + fmtNum(rates.circuits) + '💾/s');
        el.salvageSub.hidden = false;
        el.salvageSub.textContent = 'Passive: ' + rParts.join(' · ');
      } else {
        el.salvageSub.hidden = true;
      }

      var chore = st.activeChore;
      var wipeBusy = chore && chore.type === 'wipe_panels';
      var dynamoBusy = chore && chore.type === 'crank_dynamo';
      var waterBusy = chore && chore.type === 'filter_water';
      var salvBusy = chore && chore.type === 'salvage';
      var glassAuto = st.lumenTier >= 4;
      var glassClean = glassAuto || clarity >= 99;
      var waterFull = curWater >= maxWater;
      var chorePct = chore ? Math.min(100, Math.round((chore.elapsed / Math.max(0.1, chore.duration)) * 100)) : 0;

      if (el.autoSortToggleWrap && el.toggleAutoSort) {
        var hasMagSorter = engine.hasMagneticSorter();
        el.autoSortToggleWrap.hidden = !hasMagSorter;
        if (hasMagSorter) el.toggleAutoSort.checked = st.autoSortEnabled !== false;
      }

      // Fixed 2-Slot Workshop Activity Bar (never wraps or shifts!)
      var act = engine.getWorkshopActivityStatus();
      if (el.actPillHands) {
        var hChore = act.hands.chore;
        var hJob = act.hands.job;
        var hText = '🧑‍🔧 Hands: Idle';
        if (hChore && hJob) {
          hText = hChore.icon + ' ' + hChore.label + ' · ⏸ ' + hJob.job.label;
        } else if (hChore) {
          hText = hChore.icon + ' ' + hChore.label + ' ' + hChore.pct + '%';
        } else if (hJob) {
          hText = '🧑‍🔧 ' + hJob.job.label + ' ' + hJob.pct + '% (' + hJob.leftSec + 's)';
        }
        if (act.builders.capacity > 0) {
          hText += ' · 🦾' + act.builders.activeCount + '/' + act.builders.capacity;
        }
        el.actPillHands.textContent = hText;
        el.actPillHands.classList.toggle('is-busy', Boolean(hChore || hJob || act.builders.activeCount > 0));
        el.actPillHands.classList.toggle('is-diverted', Boolean(hChore && hJob));
      }
      if (el.actPillAi) {
        var aiText = act.ai.ecoActive
          ? ('🌙 AI 0/' + act.ai.capacity + ' Eco')
          : ('🧠 AI ' + act.ai.activeCount + '/' + act.ai.capacity + ': Idle');
        if (act.ai.activeCount > 0) {
          var firstAi = act.ai.tasks[0];
          aiText = '🧠 AI ' + act.ai.activeCount + '/' + act.ai.capacity + ': ' + firstAi.label + (act.ai.activeCount > 1 ? (' +' + (act.ai.activeCount - 1)) : (' ' + firstAi.pct + '%'));
        }
        if (uStage >= 1) {
          aiText += ' · ' + (act.autoChores.activeCount >= 4 ? '✓' : '⚙') + act.autoChores.activeCount + '/4';
        }
        el.actPillAi.textContent = aiText;
        el.actPillAi.classList.toggle('is-busy', act.ai.activeCount > 0);
        el.actPillAi.classList.toggle('is-full', act.ai.activeCount >= act.ai.capacity);
      }
      if (el.workshopActivityDrawer) {
        el.workshopActivityDrawer.hidden = !activityDrawerOpen;
        if (activityDrawerOpen && el.activityDrawerBody) {
          var dSig = JSON.stringify({
            hc: act.hands.chore ? [act.hands.chore.type, Math.floor(act.hands.chore.pct / 10)] : null,
            hj: act.hands.job ? [act.hands.job.job.id, Math.floor(act.hands.job.pct / 5), act.hands.job.pausedByChore] : null,
            bj: act.builders.jobs.map(function (b) { return [b.job.id, Math.floor(b.pct / 5), b.paused]; }),
            wj: act.hands.waitingJobs.map(function (w) { return [w.job.id, w.queueIndex]; }),
            ai: act.ai.tasks.map(function (t) { return [t.kind, t.id, Math.floor(t.pct / 5), t.pausedReason]; }),
            au: act.autoChores.items.map(function (a) { return [a.id, a.unlocked, a.active]; }),
            pr: act.printer ? [act.printer.design && act.printer.design.id, Math.floor(act.printer.pct / 10)] : null
          });
          if (dSig !== lastActivityDrawerSig) {
            lastActivityDrawerSig = dSig;
            el.activityDrawerBody.innerHTML = '';
            var addDrawerRow = function (cls, text, buttons) {
              var r = document.createElement('div');
              r.className = 'act-drawer-row' + (cls ? (' ' + cls) : '');
              var sp = document.createElement('span');
              sp.textContent = text;
              r.appendChild(sp);
              if (buttons && buttons.length) {
                var acts = document.createElement('span');
                acts.className = 'act-drawer-actions';
                buttons.forEach(function (b) { acts.appendChild(b); });
                r.appendChild(acts);
              }
              el.activityDrawerBody.appendChild(r);
            };
            var mkMiniBtn = function (txt, cls, fn) {
              var b = document.createElement('button');
              b.type = 'button';
              b.className = 'act-mini-btn' + (cls ? (' ' + cls) : '');
              b.textContent = txt;
              b.addEventListener('click', fn);
              return b;
            };

            // Hands active chore
            if (act.hands.chore) {
              addDrawerRow('', '🧑‍🔧 Hands: ' + act.hands.chore.icon + ' ' + act.hands.chore.label + ' (' + act.hands.chore.pct + '%)', [
                mkMiniBtn('✕ Stop', '', function () { engine.cancelChore(); lastActivityDrawerSig = ''; updateNumbers(); })
              ]);
            }
            // Hands active build
            if (act.hands.job) {
              var hj = act.hands.job;
              addDrawerRow(
                hj.pausedByChore ? 'is-paused' : '',
                (hj.pausedByChore ? '⏸ Hands (Paused for chore): ' : '🧑‍🔧 Hands Building: ') + hj.job.label + ' · ' + hj.pct + '% (' + hj.leftSec + 's)',
                [mkMiniBtn('✕ Cancel', '', function () {
                  var cRes = engine.cancelBuildQueueItem(0);
                  if (cRes) { lastActivityDrawerSig = ''; lastBuildQueueSig = ''; lastSetupStepsSig = ''; showToast('Cancelled ' + cRes.label + ' (refunded).'); updateNumbers(); }
                })]
              );
            } else if (!act.hands.chore) {
              addDrawerRow('', '🧑‍🔧 Hands: Idle — ready for greenhouse chores, builds, or Valley site installs.', []);
            }
            // Field Assembly Bots
            act.builders.jobs.forEach(function (bj) {
              addDrawerRow('is-bot', (bj.paused ? '🌙 Bot (Eco): ' : '🦾 Assembly Bot: ') + bj.job.label + ' · ' + bj.pct + '% (' + bj.leftSec + 's)', [
                mkMiniBtn('✕', '', function () {
                  var cRes = engine.cancelBuildQueueItem(bj.queueIndex);
                  if (cRes) { lastActivityDrawerSig = ''; lastBuildQueueSig = ''; lastSetupStepsSig = ''; showToast('Cancelled ' + cRes.label + ' (refunded).'); updateNumbers(); }
                })
              ]);
            });
            // Waiting physical queue items
            act.hands.waitingJobs.forEach(function (wj) {
              addDrawerRow('', '⏳ Queued #' + (wj.queueIndex + 1) + ': ' + wj.job.label + (wj.pct > 0 ? (' (' + wj.pct + '% saved)') : ''), [
                mkMiniBtn('⬆ Do Now', 'is-primary', function () {
                  var sw = engine.prioritizeBuildQueueItem(wj.queueIndex);
                  if (sw) { lastActivityDrawerSig = ''; lastBuildQueueSig = ''; lastSetupStepsSig = ''; showToast('Switched Hands to ' + sw.label + '.'); updateNumbers(); }
                }),
                mkMiniBtn('✕', '', function () {
                  var cRes = engine.cancelBuildQueueItem(wj.queueIndex);
                  if (cRes) { lastActivityDrawerSig = ''; lastBuildQueueSig = ''; lastSetupStepsSig = ''; showToast('Cancelled ' + cRes.label + ' (refunded).'); updateNumbers(); }
                })
              ]);
            });
            // Lumen AI tasks
            if (act.ai.tasks.length > 0) {
              act.ai.tasks.forEach(function (t) {
                addDrawerRow('is-ai', '🧠 Lumen AI: ' + t.icon + ' ' + t.label + ' · ' + t.pct + '%' + (t.pausedReason ? (' (' + t.pausedReason + ')') : (' (' + t.leftSec + 's)')), [
                  mkMiniBtn('Open', '', function () {
                    switchTab(t.tab || 'lumen');
                    if (isMobileViewport()) setMobileTabletOpen(true);
                  }),
                  mkMiniBtn(t.kind === 'research' ? '⏸ Pause' : '⏹ Stop', '', function () {
                    engine.cancelAiTask(t.kind, t.id);
                    lastActivityDrawerSig = '';
                    lastCodingSpecsSig = '';
                    updateNumbers();
                  })
                ]);
              });
            } else {
              addDrawerRow('is-ai', '🧠 Lumen AI (' + act.ai.activeCount + '/' + act.ai.capacity + '): Idle — free for Sample Analysis, Coding, Training, Tuning, or Research.', []);
            }
            // Auto-Chores summary
            var autoBits = act.autoChores.items.map(function (a) {
              return a.icon + ' ' + a.label + ': ' + (a.active ? 'AUTO ✓' : (a.unlocked ? 'Paused' : 'Manual'));
            }).join(' · ');
            addDrawerRow('', '⚙ Automated Chores (' + act.autoChores.activeCount + '/4): ' + autoBits, []);
            if (act.printer && act.printer.design) {
              addDrawerRow('', '🖨 3D Printer (Unattended): ' + act.printer.design.name + ' · ' + act.printer.pct + '% (' + act.printer.leftSec + 's)', []);
            }
          }
        }
      }

      // Fixed 5-Slot Rim Switchboard (Glass · Sort · Pump · Crank · Eco — NEVER shifts position!)
      var pilePct = Math.round((haul.pool / haul.maxPool) * 100);
      var wipeFillW = wipeBusy ? ((chore.elapsed / chore.duration) * 100).toFixed(1) + '%' : '0%';
      var waterFillW = waterBusy ? ((chore.elapsed / chore.duration) * 100).toFixed(1) + '%' : '0%';
      var salvFillW = salvBusy ? ((chore.elapsed / chore.duration) * 100).toFixed(1) + '%' : '0%';
      if (el.quickCareActions) {
        el.btnQuickWipe.disabled = Boolean(chore) || glassClean;
        el.btnQuickWipe.classList.toggle('is-running', Boolean(wipeBusy));
        el.btnQuickWipe.classList.toggle('is-auto', Boolean(glassAuto && !wipeBusy));
        el.btnQuickWipe.classList.toggle('is-clean', Boolean(!glassAuto && glassClean && !wipeBusy));
        el.quickWipeFill.style.width = wipeFillW;
        el.quickWipeLabel.textContent = wipeBusy ? '🧹' : (glassAuto ? '🌧 Glass' : '🧹 Glass');
        if (el.quickWipeSub) {
          el.quickWipeSub.textContent = wipeBusy
            ? (chorePct + '%')
            : (glassAuto ? 'AUTO' : (glassClean ? '100%' : (Math.round(clarity) + '%')));
        }

        el.btnQuickSalvage.disabled = uStage < 1 || Boolean(chore) || !haul.canSort;
        el.btnQuickSalvage.classList.toggle('is-running', Boolean(salvBusy));
        el.btnQuickSalvage.classList.toggle('is-auto', Boolean(uStage >= 1 && !haul.canSort && !salvBusy && (rates.parts > 0 || rates.timber > 0 || engine.hasMagneticSorter())));
        el.quickSalvageFill.style.width = salvFillW;
        el.quickSalvageLabel.textContent = salvBusy ? '♻️' : (engine.hasMagneticSorter() && st.autoSortEnabled !== false ? '🧲 Sort' : '♻️ Sort');
        el.quickSalvageSub.textContent = uStage < 1
          ? 'Soon'
          : (salvBusy
            ? (chorePct + '%')
            : (haul.canSort ? (pilePct + '%') : ('+' + refillMin.toFixed(0) + '/m')));

        el.btnQuickWater.disabled = Boolean(chore) || waterFull;
        el.btnQuickWater.classList.toggle('is-running', Boolean(waterBusy));
        el.btnQuickWater.classList.toggle('is-clean', Boolean(waterFull && !waterBusy));
        el.quickWaterFill.style.width = waterFillW;
        el.quickWaterLabel.textContent = waterBusy ? '💧' : '💧 Pump';
        if (el.quickWaterSub) {
          el.quickWaterSub.textContent = waterBusy
            ? (chorePct + '%')
            : (waterFull ? 'Full' : (curWater + 'L'));
        }

        if (el.btnQuickDynamo) {
          el.btnQuickDynamo.disabled = Boolean(chore) || battFull;
          el.btnQuickDynamo.classList.toggle('is-running', Boolean(dynamoBusy));
          el.btnQuickDynamo.classList.toggle('is-clean', Boolean(battFull && !dynamoBusy));
          if (el.quickDynamoFill) el.quickDynamoFill.style.width = dynamoBusy ? ((chore.elapsed / chore.duration) * 100).toFixed(1) + '%' : '0%';
          if (el.quickDynamoLabel) el.quickDynamoLabel.textContent = dynamoBusy ? '⚡' : '⚡ Crank';
          if (el.quickDynamoSub) el.quickDynamoSub.textContent = dynamoBusy ? (chorePct + '%') : (battFull ? 'Full' : '+15');
        }

        if (el.btnQuickEco) {
          el.btnQuickEco.classList.toggle('is-on', Boolean(rates.ecoActive));
          if (el.quickEcoLabel) el.quickEcoLabel.textContent = '🌙 Eco';
          if (el.quickEcoSub) {
            el.quickEcoSub.textContent = st.ecoMode
              ? 'ON'
              : (st.lowBattEco ? 'LOW' : (rates.ecoActive ? 'AUTO' : 'OFF'));
          }
        }
      }

      // Lumen AI Lab: Permanent Field Tunings & Live-Draw Mini-Model Training
      var cs = st.codesign || { phase: 'idle' };
      var tuningTotals = engine.getPermanentTuningTotals();
      var tuningStatus = engine.getFieldTuningStatus();
      var trainSpd = engine.getTrainingSpeedMult();
      var csDrawW = Sunseed.CODESIGN_POWER_DRAW || 1.6;
      var trDrawW = Sunseed.MODEL_TRAIN_POWER_DRAW || 1.8;
      if (el.tuningBoostBanner) {
        el.tuningBoostBanner.hidden = tuningTotals.count <= 0;
        if (tuningTotals.count > 0) {
          var tBits = [];
          if (tuningTotals.scrapPct > 0) tBits.push('+' + tuningTotals.scrapPct + '% Rare Scrap');
          if (tuningTotals.bayPct > 0) tBits.push('+' + tuningTotals.bayPct + '% Bay Speed');
          if (tuningTotals.powerPct > 0) tBits.push('+' + tuningTotals.powerPct + '% Green Power');
          if (tuningTotals.scrubPct > 0) tBits.push('+' + tuningTotals.scrubPct + '% Smog Clear');
          el.tuningBoostText.textContent = '✨ Field Tunings (' + tuningTotals.count + '): ' + tBits.join(' · ');
        }
      }
      var hasTuningTarget = Boolean(tuningStatus.nextUnsolved || tuningStatus.nextRetune);
      var aiSlotFreeNow = engine.hasFreeLumenTaskSlot();
      var csReady = Boolean(uStage >= 1 && cs.phase === 'idle' && hasTuningTarget && aiSlotFreeNow && engine.canPowerAiLabDraw(csDrawW));
      if (el.labReadyDot) {
        var codingReviewReady = Boolean(st.activeCoding && st.activeCoding.phase === 'review');
        el.labReadyDot.hidden = !(codingReviewReady || cs.phase === 'review' || (cs.phase === 'idle' && Boolean(tuningStatus.nextUnsolved) && engine.canPowerAiLabDraw(csDrawW)));
      }

      // Compact Mini-Bay Batch Buttons + Floating Room Corner Ready Alerts (zero layout shift!)
      var harvestAllBusy = Boolean(chore && chore.type === 'harvest_all');
      var waterAllBusy = Boolean(chore && chore.type === 'water_all');
      if (el.btnStewardHarvestAll) {
        var canHarvestBatch = manualRipeCount >= 1 && !chore;
        el.btnStewardHarvestAll.disabled = !canHarvestBatch;
        el.btnStewardHarvestAll.classList.toggle('is-auto', Boolean(autoHarvestOn && manualRipeCount === 0 && !harvestAllBusy));
        el.btnStewardHarvestAll.classList.toggle('is-idle', !harvestAllBusy && !canHarvestBatch && !autoHarvestOn);
        el.btnStewardHarvestAll.textContent = harvestAllBusy
          ? ('🌿 ' + chorePct + '%')
          : (autoHarvestOn && manualRipeCount === 0
            ? '🤖 Auto 🌿'
            : ('🌿 All (' + manualRipeCount + ')'));
      }
      if (el.btnStewardWaterAll) {
        var canWaterBatch = manualThirstyCount >= 1 && curWater >= waterCost && !chore;
        el.btnStewardWaterAll.disabled = !canWaterBatch;
        el.btnStewardWaterAll.classList.toggle('is-auto', Boolean(autoWaterOn && manualThirstyCount === 0 && !waterAllBusy));
        el.btnStewardWaterAll.classList.toggle('is-idle', !waterAllBusy && !canWaterBatch && !autoWaterOn);
        el.btnStewardWaterAll.textContent = waterAllBusy
          ? ('💧 ' + chorePct + '%')
          : (autoWaterOn && manualThirstyCount === 0
            ? '🤖 Auto 💧'
            : ('💧 All (' + manualThirstyCount + ')'));
      }

      if (el.stewardStrip) {
        var tuningReady = Boolean(uStage >= 1 && !rates.ecoActive && (cs.phase === 'review' || (cs.phase === 'idle' && Boolean(tuningStatus.nextUnsolved) && aiSlotFreeNow && engine.canPowerAiLabDraw(csDrawW))));
        var basketCheck = uStage >= 1 ? engine.canSharePorchBasket() : { ready: false };
        var basketReady = Boolean(basketCheck && basketCheck.ready);
        var coopReady = Boolean(uStage >= 2 && st.coop && st.coop.phase === 'ready');

        el.btnStewardTuning.hidden = !tuningReady;
        if (tuningReady) el.btnStewardTuning.textContent = cs.phase === 'review' ? '🧪 Pick Fix!' : '🧪 Tuning Ready';
        el.btnStewardBasket.hidden = !basketReady;
        if (basketReady) el.btnStewardBasket.textContent = '🎁 Basket +3♡';
        el.btnStewardCoop.hidden = !coopReady;
        if (coopReady) el.btnStewardCoop.textContent = '🤝 Build Ready!';
        el.stewardStrip.hidden = !(tuningReady || basketReady || coopReady);
      }
      if (el.codesignStatusChip) {
        if (cs.phase === 'simulating') {
          el.codesignStatusChip.textContent = rates.aiLabPowerPaused ? 'Paused · Battery' : ('Live −' + csDrawW.toFixed(1) + 'W');
        } else if (cs.phase === 'review') {
          el.codesignStatusChip.textContent = 'Choose Approach';
        } else {
          el.codesignStatusChip.textContent = tuningStatus.solvedCount + '/' + tuningStatus.eligibleCount + ' Solved';
        }
        el.codesignStatusChip.classList.toggle('soot-warn', cs.phase === 'review' || (cs.phase === 'simulating' && rates.aiLabPowerPaused));
      }
      if (el.codesignIdleWrap) el.codesignIdleWrap.hidden = cs.phase !== 'idle';
      if (el.codesignSimWrap) el.codesignSimWrap.hidden = cs.phase !== 'simulating';
      if (el.codesignReviewWrap) el.codesignReviewWrap.hidden = cs.phase !== 'review';
      if (cs.phase === 'idle' && el.btnStartCodesign) {
        el.btnStartCodesign.disabled = !csReady;
        var estSim = Math.max(1, Math.ceil((Sunseed.CODESIGN_SIM_SEC || 14) / trainSpd));
        if (st.lumenNapping) {
          el.btnStartCodesign.textContent = 'Lumen Sun-Napping…';
        } else if (rates.ecoActive) {
          el.btnStartCodesign.textContent = '🌙 Paused in Eco Mode (Exit Eco to run)';
        } else if (!hasTuningTarget) {
          var lockedMore = tuningStatus.totalCount - tuningStatus.eligibleCount;
          el.btnStartCodesign.textContent = lockedMore > 0
            ? ('All ' + tuningStatus.eligibleCount + '/' + tuningStatus.eligibleCount + ' Mastered ✨ (Build new gear for more)')
            : ('All ' + tuningStatus.totalCount + '/' + tuningStatus.totalCount + ' Field Tunings Mastered ✨');
        } else if (!aiSlotFreeNow) {
          el.btnStartCodesign.textContent = '🧠 Lumen Busy (' + engine.getLumenActiveTaskCount() + '/' + engine.getLumenTaskCapacity() + ')';
        } else if (!engine.canPowerAiLabDraw(csDrawW)) {
          el.btnStartCodesign.textContent = 'Needs Battery Power (−' + csDrawW.toFixed(1) + 'W)';
        } else if (tuningStatus.nextUnsolved) {
          el.btnStartCodesign.textContent = '⚡ Run Field Tuning (−' + csDrawW.toFixed(1) + 'W · ~' + estSim + 's)';
        } else {
          el.btnStartCodesign.textContent = '🔄 Re-tune Saved Fix (−' + csDrawW.toFixed(1) + 'W · ~' + estSim + 's)';
        }
        if (el.tuningsSolvedList) {
          var solvedSig = tuningStatus.solvedList.map(function (s) { return s.id + (s.sharpEye ? 'S' : 'N'); }).join(',') + '|' + (csReady ? '1' : '0');
          el.tuningsSolvedList.hidden = tuningStatus.solvedList.length === 0;
          if (solvedSig !== lastSolvedTuningsSig) {
            lastSolvedTuningsSig = solvedSig;
            el.tuningsSolvedList.innerHTML = '';
            tuningStatus.solvedList.forEach(function (item) {
              if (item.sharpEye) {
                var spEl = document.createElement('span');
                spEl.className = 'tuning-chip';
                spEl.title = 'Mastered (+8% permanent)';
                spEl.textContent = '✓ ' + item.title;
                el.tuningsSolvedList.appendChild(spEl);
              } else {
                var rtBtn = document.createElement('button');
                rtBtn.type = 'button';
                rtBtn.className = 'tuning-chip is-retune';
                rtBtn.disabled = !csReady;
                rtBtn.title = 'Re-tune to refine from +5% to +8% Sharp Eye';
                rtBtn.textContent = '🔄 ' + item.title;
                rtBtn.addEventListener('click', function () {
                  var started = engine.startCodesignSprint(item.id);
                  if (started) {
                    Sunseed.audio.playScrub();
                    showToast('🔄 Re-tuning “' + started.title + '” (−' + csDrawW.toFixed(1) + 'W live draw)…');
                    updateNumbers();
                  }
                });
                el.tuningsSolvedList.appendChild(rtBtn);
              }
            });
          }
        }
      } else if (cs.phase === 'simulating') {
        var simSp = engine.getCodesignSprintById(cs.sprintId);
        var simPct = Math.min(100, Math.round((cs.elapsed / Math.max(1, cs.duration)) * 100));
        var simLeft = Math.max(0, Math.ceil((cs.duration - cs.elapsed) / trainSpd));
        el.codesignSimTitle.textContent = (cs.isRetune ? 'Re-tuning: ' : 'Simulating: ') + (simSp ? simSp.title : 'Field Tuning') + (rates.aiLabPowerPaused ? ' (Paused)' : (' · ' + simLeft + 's'));
        el.codesignSimPct.textContent = simPct + '%';
        el.codesignSimFill.style.width = simPct + '%';
        if (el.codesignSimDraw) {
          el.codesignSimDraw.textContent = rates.ecoActive
            ? 'Paused · Eco Mode ON (progress saved)'
            : (rates.aiLabPowerPaused
              ? 'Battery empty — paused until power returns'
              : ('Drawing −' + csDrawW.toFixed(1) + 'W live power'));
        }
      } else if (cs.phase === 'review') {
        var revSp = engine.getCodesignSprintById(cs.sprintId);
        if (revSp && lastCodesignSprintSig !== revSp.id) {
          lastCodesignSprintSig = revSp.id;
          el.codesignRevTitle.textContent = revSp.title;
          el.codesignRevPrompt.textContent = revSp.prompt;
          el.codesignChoices.innerHTML = '';
          revSp.choices.forEach(function (ch, idx) {
            var cb = document.createElement('button');
            cb.type = 'button';
            cb.className = 'codesign-choice-btn';
            cb.textContent = ch.label;
            cb.addEventListener('click', function () {
              var picked = engine.pickCodesignChoice(idx);
              if (picked) {
                lastCodesignSprintSig = '';
                var xpBit = (picked.engXp > 0 || picked.modelXp > 0) ? (' (+' + picked.engXp + ' Eng XP · +' + picked.modelXp + ' Model XP)') : '';
                if (picked.isSharp) {
                  Sunseed.audio.playComplete();
                  showToast('✨ Sharp Eye! Permanent ' + picked.choice.boostLabel + xpBit);
                } else if (picked.trustDelta < 0) {
                  Sunseed.audio.playScrub();
                  showToast('Saved ' + picked.choice.boostLabel + ' · ' + picked.trustDelta + ' ♡ Standing (you can re-tune anytime)');
                } else {
                  Sunseed.audio.playSunbeam();
                  showToast('Saved Permanent ' + picked.choice.boostLabel + xpBit);
                }
                renderJournal();
                updateNumbers();
              }
            });
            el.codesignChoices.appendChild(cb);
          });
        }
      }
      if (cs.phase !== 'review' && lastCodesignSprintSig !== '') {
        lastCodesignSprintSig = '';
      }

      // AI Lab Card 0: Cluster RAM & Loaded Local Worker Models
      var ramInfo = engine.getClusterRamStatus();
      var ramPct = Math.min(100, Math.round((ramInfo.usedGb / Math.max(1, ramInfo.totalGb)) * 100));
      if (el.ramUsageChip) {
        el.ramUsageChip.textContent = ramInfo.usedGb + ' / ' + ramInfo.totalGb + ' GB' + (ramInfo.ecoParked ? ' · 🌙 0W' : '');
        el.ramUsageChip.classList.toggle('soot-warn', ramInfo.freeGb <= 0);
      }
      if (el.ramUsageFill) {
        el.ramUsageFill.style.width = ramPct + '%';
        el.ramUsageFill.classList.toggle('full', ramInfo.freeGb <= 0);
      }
      if (el.ramCapSub) {
        var tierRam = ramInfo.tier >= 4 ? 14 : (ramInfo.tier === 3 ? 10 : (ramInfo.tier === 2 ? 6 : (ramInfo.tier === 1 ? 2 : 0)));
        var boardGb = (Sunseed.CLUSTER_RAM_CONFIG ? Sunseed.CLUSTER_RAM_CONFIG.baseRamGb : 8) + tierRam;
        var nodePart = ramInfo.nodes > 0 ? (' + ' + ramInfo.nodes + ' Node' + (ramInfo.nodes > 1 ? 's' : '') + ' (' + (ramInfo.nodes * 8) + ' GB)') : '';
        var botPart = (ramInfo.botsGb || 0) > 0 ? (' · ' + ramInfo.botsGb + ' GB Bots') : '';
        var wNote = ramInfo.ecoParked
          ? ' · Models parked 0W (Eco)'
          : (ramInfo.standbyW > 0.01 ? (' · Standby ' + ramInfo.standbyW.toFixed(2) + 'W') : '');
        el.ramCapSub.textContent = 'Lumen ' + boardGb + ' GB' + nodePart + ' · ' + ramInfo.osGb + ' GB OS' + botPart + ' · ' + ramInfo.freeGb + ' GB Free' + wNote;
      }
      if (el.clusterWorkersList) {
        var workers = ramInfo.installedWorkers || [];
        el.clusterWorkersList.hidden = workers.length === 0;
        var wSig = workers.map(function (w) { return w.id + ':' + (w.loaded ? 1 : 0) + ':' + (rates.ecoActive ? 1 : 0) + ':' + ramInfo.freeGb; }).join('|');
        if (wSig !== lastClusterWorkersSig) {
          lastClusterWorkersSig = wSig;
          el.clusterWorkersList.innerHTML = '';
          workers.forEach(function (w) {
            var wr = document.createElement('div');
            wr.className = 'worker-row' + (w.loaded ? ' is-loaded' : '');
            var inf = document.createElement('div');
            inf.className = 'worker-row-info';
            var wTitle = document.createElement('strong');
            wTitle.className = 'coop-title';
            wTitle.textContent = w.icon + ' ' + w.name + (w.cleanCommit ? ' ✨' : '');
            var wSub = document.createElement('span');
            wSub.className = 'station-sub';
            wSub.textContent = w.perkLabel + ' · ' + w.ramGb + ' GB · ' + (rates.ecoActive && w.loaded ? '🌙 0W parked' : (w.idleW.toFixed(2) + 'W'));
            inf.appendChild(wTitle);
            inf.appendChild(wSub);
            var wBtn = document.createElement('button');
            wBtn.type = 'button';
            wBtn.className = 'ram-toggle-btn' + (w.loaded ? (rates.ecoActive ? ' is-eco' : ' is-loaded') : '');
            wBtn.textContent = w.loaded ? (rates.ecoActive ? '🌙 Parked' : 'Loaded ✓') : ('Load (' + w.ramGb + ' GB)');
            wBtn.disabled = !w.loaded && ramInfo.freeGb < w.ramGb;
            wBtn.addEventListener('click', function () {
              var tr = engine.toggleModelLoaded(w.id);
              if (tr.ok) {
                Sunseed.audio.playScrub();
                showToast(tr.loaded ? ('🧠 Loaded ' + w.name + ' (' + w.ramGb + ' GB RAM)') : ('⏏ Unloaded ' + w.name + ' (freed ' + w.ramGb + ' GB RAM)'));
                updateNumbers();
              } else if (tr.reason === 'no_ram') {
                showToast('Need ' + tr.needGb + ' GB free RAM — unload a model or add a Green Compute Node.');
              }
            });
            wr.appendChild(inf);
            wr.appendChild(wBtn);
            el.clusterWorkersList.appendChild(wr);
          });
        }
      }

      // AI Lab Card 1: Elena's Software Designs & Agentic Coding Bench
      var swCat = engine.getSoftwareCatalogStatus();
      var ac = st.activeCoding;
      var codeSpd = engine.getCodingSpeedMult();
      if (el.codingCountChip) {
        el.codingCountChip.textContent = swCat.shippedCount + '/' + swCat.totalCount + ' Shipped';
      }
      if (el.codingActiveWrap && el.codingReviewWrap) {
        var acSpec = (ac && Sunseed.getSoftwareSpec) ? Sunseed.getSoftwareSpec(ac.specId) : null;
        var isCodingNow = Boolean(ac && (ac.phase === 'coding' || ac.phase === 'patching') && acSpec);
        var isCodingRev = Boolean(ac && ac.phase === 'review' && acSpec);
        el.codingActiveWrap.hidden = !isCodingNow;
        el.codingReviewWrap.hidden = !isCodingRev;
        if (isCodingNow) {
          var isPatching = ac.phase === 'patching';
          var cPct = Math.min(100, Math.round((ac.elapsed / Math.max(1, ac.duration)) * 100));
          var cLeft = Math.max(0, Math.ceil((ac.duration - ac.elapsed) / codeSpd));
          var cLeftStr = cLeft >= 60 ? (Math.floor(cLeft / 60) + 'm ' + (cLeft % 60) + 's') : (cLeft + 's');
          var steps = acSpec.steps || ['Drafting & testing…'];
          var stepIdx = Math.min(steps.length - 1, Math.floor((cPct / 100) * steps.length));
          el.codingActiveTitle.textContent = (isPatching ? (ac.sharpDebug ? '✨ Fast Patch · ' : '🔧 Deep Debug · ') : '') + acSpec.icon + ' ' + acSpec.name;
          el.codingActiveNote.textContent = isPatching ? (ac.patchNote || '') : (acSpec.elenaNote || '');
          var activeLabel = isPatching
            ? (ac.sharpDebug ? ('✅ Applying clean fix & re-testing… (' + cLeftStr + ')') : ('🐞 Lumen tracing root cause & re-testing… (' + cLeftStr + ')'))
            : ('⌨️ ' + steps[stepIdx] + ' (' + cLeftStr + ')');
          el.codingActiveStep.textContent = rates.ecoActive
            ? '🌙 Paused in Eco Mode (0W — resumes at dawn)'
            : (rates.aiLabPowerPaused ? 'Paused · Battery empty' : activeLabel);
          el.codingActivePct.textContent = cPct + '%';
          el.codingActiveFill.style.width = cPct + '%';
          el.codingActiveMeta.textContent = (acSpec.codeRamGb || 2) + ' GB RAM reserved · −' + swCat.drawW.toFixed(1) + 'W live';
        }
        if (isCodingRev) {
          var rSig = acSpec.id;
          if (rSig !== lastCodingRevSig) {
            lastCodingRevSig = rSig;
            el.codingRevTitle.textContent = '🐞 Debug Check · ' + acSpec.icon + ' ' + acSpec.name;
            el.codingRevPrompt.textContent = acSpec.reviewPrompt;
            el.codingChoices.innerHTML = '';
            (acSpec.choices || []).forEach(function (ch, idx) {
              var cb = document.createElement('button');
              cb.type = 'button';
              cb.className = 'codesign-choice-btn';
              cb.textContent = ch.label;
              cb.addEventListener('click', function () {
                var res = engine.pickCodingReviewChoice(idx);
                if (res) {
                  lastCodingRevSig = '';
                  lastCodingSpecsSig = '';
                  var estPatch = Math.max(1, Math.ceil(res.patchSec / engine.getCodingSpeedMult()));
                  if (res.sharpDebug) {
                    Sunseed.audio.playSunbeam();
                    showToast('✨ Sharp Debug! Fast patch & green tests (~' + estPatch + 's)…');
                  } else {
                    Sunseed.audio.playScrub();
                    showToast('🔧 Workaround snagged — Lumen is tracing the root bug (~' + estPatch + 's)…');
                  }
                  updateNumbers();
                } else if (!engine.hasFreeLumenTaskSlot()) {
                  showToast('🧠 Lumen AI slots are full (' + engine.getLumenActiveTaskCount() + '/' + engine.getLumenTaskCapacity() + ') — finish or pause a task to run this patch.');
                }
              });
              el.codingChoices.appendChild(cb);
            });
          }
        } else if (lastCodingRevSig !== '') {
          lastCodingRevSig = '';
        }
      }
      if (el.codingSpecsList) {
        var specsSig = swCat.items.map(function (it) {
          return it.spec.id + ':' + (it.unlocked ? 1 : 0) + ':' + (it.shipped ? 1 : 0) + ':' + (it.canStart ? 1 : 0) + ':' + (it.hasRam ? 1 : 0) + ':' + (it.hasAiSlot ? 1 : 0);
        }).join('|') + '::' + (ac ? ac.specId + ':' + ac.phase : 'idle') + '::' + (rates.ecoActive ? 1 : 0) + '::' + Math.round(codeSpd * 10);
        if (specsSig !== lastCodingSpecsSig) {
          lastCodingSpecsSig = specsSig;
          el.codingSpecsList.innerHTML = '';
          if (el.codingShippedChips) el.codingShippedChips.innerHTML = '';
          var actionable = [];
          var shippedList = [];
          var lockedList = [];
          swCat.items.forEach(function (it) {
            if (it.shipped) shippedList.push(it);
            else if (it.unlocked) actionable.push(it);
            else lockedList.push(it);
          });

          // Hide busy idle cards while a coding/debug/patching job is active so the card stays calm & uncluttered
          el.codingSpecsList.hidden = Boolean(ac) || actionable.length === 0;
          if (!ac) {
            actionable.forEach(function (it) {
              var sp = it.spec;
              var row = document.createElement('div');
              row.className = 'coding-row';
              var top = document.createElement('div');
              top.className = 'ai-head';
              var nm = document.createElement('strong');
              nm.className = 'coop-title';
              nm.textContent = sp.icon + ' ' + sp.name;
              var tag = document.createElement('span');
              tag.className = 'tiny-chip';
              tag.textContent = sp.kind === 'worker' ? (sp.workerRamGb + ' GB Worker') : '0 GB Firmware';
              top.appendChild(nm);
              top.appendChild(tag);
              row.appendChild(top);

              var ds = document.createElement('div');
              ds.className = 'item-desc';
              ds.textContent = sp.effectSummary;
              row.appendChild(ds);

              var foot = document.createElement('div');
              foot.className = 'model-foot';
              var estSec = Math.max(1, Math.ceil((sp.codeSec || 35) / codeSpd));
              var estStr = estSec >= 60 ? (Math.floor(estSec / 60) + 'm ' + (estSec % 60) + 's') : (estSec + 's');
              var sub = document.createElement('span');
              sub.className = 'station-sub';
              sub.textContent = sp.codeRamGb + ' GB RAM · −' + swCat.drawW.toFixed(1) + 'W · ~' + estStr;
              var btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'buy-btn';
              btn.disabled = !it.canStart;
              if (rates.ecoActive) {
                btn.textContent = '🌙 Eco Standby';
              } else if (!it.hasAiSlot) {
                btn.textContent = '🧠 Lumen Busy (' + engine.getLumenActiveTaskCount() + '/' + engine.getLumenTaskCapacity() + ')';
              } else if (!it.hasRam) {
                btn.textContent = 'Need ' + sp.codeRamGb + ' GB RAM';
              } else {
                btn.textContent = '▶ Code with Lumen';
              }
              btn.addEventListener('click', function () {
                var started = engine.startAgenticCoding(sp.id);
                if (started) {
                  Sunseed.audio.playScrub();
                  showToast('💻 Co-writing ' + sp.name + ' (' + sp.codeRamGb + ' GB RAM · −' + started.drawW.toFixed(1) + 'W)…');
                  updateNumbers();
                }
              });
              foot.appendChild(sub);
              foot.appendChild(btn);
              row.appendChild(foot);
              el.codingSpecsList.appendChild(row);
            });
          }

          if (el.codingShippedChips) {
            el.codingShippedChips.hidden = shippedList.length === 0;
            shippedList.forEach(function (it) {
              var chip = document.createElement('span');
              chip.className = 'shipped-chip';
              chip.textContent = '✓ ' + it.spec.icon + ' ' + it.spec.name;
              chip.title = it.spec.effectSummary;
              el.codingShippedChips.appendChild(chip);
            });
          }

          if (el.codingLockedHint) {
            if (ac) {
              var waitingCnt = Math.max(0, actionable.length - 1);
              el.codingLockedHint.hidden = waitingCnt === 0;
              el.codingLockedHint.textContent = waitingCnt + ' other notebook design' + (waitingCnt > 1 ? 's' : '') + ' waiting when this build finishes.';
            } else if (lockedList.length === 0) {
              el.codingLockedHint.hidden = true;
            } else {
              el.codingLockedHint.hidden = false;
              var nextLocked = lockedList[0];
              el.codingLockedHint.textContent = '🔒 ' + lockedList.length + ' more design' + (lockedList.length > 1 ? 's' : '') + ' ahead — next: ' + nextLocked.lockReason + '.';
            }
          }
        }
      }

      if (el.modelsSpeedChip) {
        el.modelsSpeedChip.textContent = trainSpd.toFixed(1) + '× Speed';
      }
      var hasMiniUnlock = swCat.shippedCount > 0
        || tuningStatus.solvedCount > 0
        || (st.lumenTier || 0) >= 2
        || Boolean(st.activeTraining)
        || Boolean(st.miniModels && ((st.miniModels.vision && (st.miniModels.vision.lv > 0 || st.miniModels.vision.xp > 0))
          || (st.miniModels.botany && (st.miniModels.botany.lv > 0 || st.miniModels.botany.xp > 0))
          || (st.miniModels.grid && (st.miniModels.grid.lv > 0 || st.miniModels.grid.xp > 0))));
      if (el.miniModelsSection) el.miniModelsSection.hidden = !hasMiniUnlock;
      if (el.miniModelsLockedHint) el.miniModelsLockedHint.hidden = hasMiniUnlock;

      var activeTr = st.activeTraining;
      var loadedMapUi = st.loadedModels || {};
      var mmHwUi = engine.getMiniModelHardwareStatus();
      Object.keys(modelRowMap).forEach(function (mid) {
        var mr = modelRowMap[mid];
        var def = mr.def;
        var hw = mmHwUi && mmHwUi[mid];
        var slot = (st.miniModels && st.miniModels[mid]) || { lv: 0, xp: 0 };
        var needXp = engine.getMiniModelXpNeeded(slot.lv);
        var maxed = slot.lv >= def.maxLevel;
        var estSec = Math.max(1, Math.ceil(engine.getMiniModelTrainSec(mid) / trainSpd));
        var isThisTr = Boolean(activeTr && activeTr.modelId === mid);
        var mLoaded = slot.lv >= 1 && loadedMapUi[mid] !== false;
        mr.row.classList.toggle('is-training', isThisTr);
        mr.row.classList.toggle('is-maxed', maxed);
        mr.chip.textContent = 'Lv.' + slot.lv + '/' + def.maxLevel;
        if (mr.hwChip && hw) {
          mr.hwChip.textContent = hw.badge;
          mr.hwChip.className = 'hw-link-chip' + (hw.linked ? ' is-linked' : '');
          mr.hwChip.title = hw.nextHook || def.desc;
        }
        if (mr.ramBtn) {
          var mRamGb = def.ramGb || 2;
          if (slot.lv < 1) {
            mr.ramBtn.textContent = mRamGb + ' GB';
            mr.ramBtn.className = 'ram-toggle-btn';
            mr.ramBtn.disabled = true;
          } else {
            mr.ramBtn.textContent = mLoaded ? (rates.ecoActive ? ('🌙 ' + mRamGb + ' GB') : (mRamGb + ' GB ✓')) : ('Load ' + mRamGb + ' GB');
            mr.ramBtn.className = 'ram-toggle-btn' + (mLoaded ? (rates.ecoActive ? ' is-eco' : ' is-loaded') : '');
            mr.ramBtn.disabled = !mLoaded && ramInfo.freeGb < mRamGb;
          }
        }
        var effectLine = (slot.lv >= 1 && mLoaded && hw)
          ? hw.liveSummary
          : (slot.lv >= 1 && !mLoaded
            ? ('Unloaded (0W · load ' + (def.ramGb || 2) + ' GB RAM to run)')
            : def.effectPerLv);
        if (mr.trk) mr.trk.hidden = !isThisTr && slot.xp <= 0 && !maxed;
        if (isThisTr) {
          var trPct = Math.min(100, Math.round((activeTr.elapsed / Math.max(1, activeTr.duration)) * 100));
          var trLeft = Math.max(0, Math.ceil((activeTr.duration - activeTr.elapsed) / trainSpd));
          mr.fl.style.width = trPct + '%';
          mr.sub.textContent = rates.ecoActive
            ? ('Paused · Eco Mode (' + trPct + '%)')
            : (rates.aiLabPowerPaused
              ? ('Paused · Battery empty (' + trPct + '%)')
              : ('Training −' + trDrawW.toFixed(1) + 'W · ' + trPct + '% (' + trLeft + 's)'));
          mr.btn.disabled = false;
          mr.btn.textContent = '⏹ Stop';
        } else if (maxed) {
          mr.fl.style.width = '100%';
          mr.sub.textContent = effectLine + ' · Maxed ✓';
          mr.btn.disabled = true;
          mr.btn.textContent = 'Max ✓';
        } else {
          mr.fl.style.width = Math.min(100, Math.round((slot.xp / Math.max(1, needXp)) * 100)) + '%';
          mr.sub.textContent = effectLine + (slot.xp > 0 ? (' · XP ' + Math.floor(slot.xp) + '/' + needXp) : '');
          var canTr = !activeTr && aiSlotFreeNow && engine.canPowerAiLabDraw(trDrawW);
          mr.btn.disabled = !canTr;
          mr.btn.textContent = activeTr
            ? 'Busy'
            : (rates.ecoActive
              ? '🌙 Eco'
              : (!aiSlotFreeNow
                ? ('🧠 Busy ' + engine.getLumenActiveTaskCount() + '/' + engine.getLumenTaskCapacity())
                : ('⚡ Train (~' + estSec + 's)')));
        }
      });

      // Card 0: Partnership (Your Engineering <-> Lumen Battery)
      var engLv = st.engLevel || 1;
      var engNeed = engine.getEngXpForNext(engLv);
      var engDisc = Math.min(20, (engLv - 1) * 2);
      var engYield = Math.min(50, (engLv - 1) * 5);
      var engBuildPct = Math.round((buildSpd - 1) * 100);
      el.engLevelChip.textContent = 'Lv.' + engLv;
      el.engXpFill.style.width = Math.min(100, Math.round(((st.engXp || 0) / Math.max(1, engNeed)) * 100)) + '%';
      el.engBonusSub.textContent = 'XP ' + Math.floor(st.engXp || 0) + '/' + engNeed + ' · −' + engDisc + '% cost · +' + engYield + '% yield · +' + engBuildPct + '% build';

      var batt = st.lumenBattery != null ? st.lumenBattery : 100;
      var bRates = engine.getLumenBatteryRates();
      el.lumenTasksChip.textContent = 'Tasks ' + activeTasks + '/' + maxTasks;
      el.lumenTasksChip.classList.toggle('soot-warn', activeTasks >= maxTasks);
      el.lumenBattChip.textContent = st.lumenNapping ? ('☀ Sun-Nap ' + Math.round(batt) + '%') : ('🔋 ' + Math.round(batt) + '%');
      el.lumenBattChip.classList.toggle('soot-warn', batt < 25 || Boolean(st.lumenNapping));
      el.lumenBattFill.style.width = Math.round(batt) + '%';
      el.lumenBattFill.classList.toggle('low', batt < 25 || Boolean(st.lumenNapping));
      var netStr = (bRates.netPerSec >= 0 ? '+' : '−') + Math.abs(bRates.netPerSec).toFixed(2) + '%/s';
      el.lumenBattSub.textContent = st.lumenNapping
        ? ('Resting in sun until 45% (' + netStr + ')')
        : ('Solar panel ' + netStr);
      el.btnChargeLumen.disabled = st.resources.solar < 10 || batt >= 98;

      // Card 0a: Parallel AI Workers & Idle Policy (visible once capacity >= 2!)
      if (el.workerPolicyCard) {
        el.workerPolicyCard.hidden = maxTasks < 2;
        if (maxTasks >= 2) {
          var activePolId = st.idleWorkerPolicy || 'soil';
          var activePol = (Sunseed.IDLE_WORKER_POLICIES || []).find(function (p) { return p.id === activePolId; }) || (Sunseed.IDLE_WORKER_POLICIES && Sunseed.IDLE_WORKER_POLICIES[1]);
          el.workerPolicyChip.textContent = idleWorkers + ' Idle · ' + activeTasks + ' Busy';
          (Sunseed.IDLE_WORKER_POLICIES || []).forEach(function (pol) {
            if (workerPolicyBtnMap[pol.id]) workerPolicyBtnMap[pol.id].classList.toggle('active', pol.id === activePolId);
          });
          if (activePol) {
            el.workerPolicyDesc.textContent = idleWorkers > 0
              ? (idleWorkers + ' idle worker' + (idleWorkers === 1 ? '' : 's') + ' running ' + activePol.shortName + ': ' + activePol.desc)
              : ('All ' + maxTasks + ' workers are busy right now — build Green Compute Nodes in Build for extra parallel slots!');
          }
        }
      }

      // Card 0b: Valley Standing (♡ Relationship Meter — Never Spent!)
      var basketInfo = engine.canSharePorchBasket();
      var basketCropIcon = basketInfo.cropKey === 'algae' ? '🧪' : (basketInfo.cropKey === 'biochar' ? '🍄' : '☘');
      var basketBtnLabel = basketInfo.reason === 'done_today'
        ? ('✓ Shared Day ' + weatherNow.dayNumber)
        : (basketInfo.ready
          ? ('🎁 Share ' + basketInfo.cost + ' ' + basketCropIcon + ' (+3 ♡)')
          : ('🎁 Need ' + basketInfo.cost + ' ☘'));
      if (el.standingCard) {
        el.standingTierChip.textContent = 'Lv.' + standing.tier.level + ' · ' + standing.tier.name;
        el.standingXpFill.style.width = Math.round(standing.pctToNext) + '%';
        el.standingSub.textContent = standing.nextTier
          ? (fmtNum(standing.trust) + ' / ' + standing.nextTier.minTrust + ' ♡ to ' + standing.nextTier.name + ' · Never spent')
          : (fmtNum(standing.trust) + ' ♡ · Max Standing · Never spent');
        el.standingPerksLine.textContent = standing.tier.perkSummary;
        var pcSt = engine.getBotStats('porch_courier');
        var ssSt = engine.getBotStats('soil_scout');
        var cgSt = engine.getBotStats('canopy_glider');
        var b1 = (pcSt && pcSt.welcomed) ? '✓ Cart' : ('♡' + (pcSt ? pcSt.effectiveTrustGate : 50) + ' Cart');
        var b2 = (ssSt && ssSt.welcomed) ? '✓ Scout' : ('♡' + (ssSt ? ssSt.effectiveTrustGate : 90) + ' Scout');
        var b3 = (st.welcomedUnits && st.welcomedUnits.wind_loom) ? '✓ Wind' : '♡100 Wind';
        var b4 = (cgSt && cgSt.welcomed) ? '✓ Glider' : ('♡' + (cgSt ? cgSt.effectiveTrustGate : 160) + ' Glider');
        el.standingBotsLine.textContent = 'Community welcome: ' + b1 + ' · ' + b2 + ' · ' + b3 + ' · ' + b4;
        el.btnShareBasket.disabled = !basketInfo.ready;
        el.btnShareBasket.textContent = basketBtnLabel;
      }
      if (el.modalStanding && !el.modalStanding.hidden) {
        el.standingModalTitle.textContent = 'Smog Valley · ' + standing.tier.name + ' (Lv.' + standing.tier.level + ')';
        el.modalStandingDesc.textContent = standing.tier.perkSummary;
        el.modalStandingFill.style.width = Math.round(standing.pctToNext) + '%';
        el.modalStandingProgress.textContent = standing.nextTier
          ? (fmtNum(standing.trust) + ' / ' + standing.nextTier.minTrust + ' ♡ to ' + standing.nextTier.name + ' (earned from chats, Neighbor Requests, Porch Baskets & clear air — never spent)')
          : (fmtNum(standing.trust) + ' ♡ — Beloved across Smog Valley!');
        el.btnModalShareBasket.disabled = !basketInfo.ready;
        el.btnModalShareBasket.textContent = basketBtnLabel;
      }

      // Card 1: Zero-FOMO Co-Op Project Checklist (single cozy upgrade per project)
      var coop = st.coop || { phase: 'idle', cooldown: 0 };
      var unlockedCoop = engine.getUnlockedCoopProjects();
      var doneTotal = Object.keys(st.completedCoopIds || {}).filter(function (k) { return st.completedCoopIds[k]; }).length;
      el.coopCountChip.textContent = doneTotal + '/' + Sunseed.COOP_PROJECTS.length + ' Done';

      var activeProj = (coop.phase !== 'idle' && coop.projectId) ? engine.getCoopProjectById(coop.projectId) : null;
      if (activeProj) {
        el.coopActiveBox.hidden = false;
        el.coopActiveBadge.textContent = activeProj.badge || 'Co-Op';
        el.coopActiveBadge.classList.toggle('chip-unlock', Boolean(activeProj.unlocksUnit || activeProj.unlocksPrinter));
        el.coopActiveBadge.classList.toggle('chip-lab', activeProj.badge === 'Lab Upgrade');
        el.coopActiveTitle.textContent = activeProj.title;
        el.coopActivePrompt.textContent = activeProj.prompt;
        if (coop.phase === 'analyzing') {
          el.coopProgressWrap.hidden = false;
          el.coopReadyWrap.hidden = true;
          var aLeft = Math.max(0, Math.ceil((coop.duration - coop.elapsed) / Math.max(0.25, rates.gridThrottle)));
          var apct = Math.min(100, Math.round((coop.elapsed / Math.max(0.1, coop.duration)) * 100));
          el.coopPhaseLabel.textContent = st.lumenNapping ? 'Paused (Lumen sun-napping)…' : ((activeProj.analyzeLabel || 'Lumen analyzing') + '… ' + aLeft + 's left');
          el.coopPhasePct.textContent = apct + '%';
          el.coopProgressFill.style.width = apct + '%';
        } else if (coop.phase === 'ready') {
          el.coopProgressWrap.hidden = true;
          el.coopReadyWrap.hidden = false;
          el.coopFindingLine.textContent = activeProj.lumenFinding;
          el.coopReadyReward.textContent = 'Reward: ' + activeProj.rewardText;
          var craftCost = engine.getCoopCraftCost(activeProj.id);
          updateCostPills(el.coopReadyCosts, craftCost, st);
          var costLbl = document.createElement('span');
          costLbl.className = 'cost-prefix';
          costLbl.textContent = Object.keys(craftCost).length > 0 ? 'Cost:' : 'Cost: Free';
          el.coopReadyCosts.insertBefore(costLbl, el.coopReadyCosts.firstChild);
          el.btnCoopAssemble.disabled = !engine.canAfford(craftCost);
          el.btnCoopAssemble.textContent = '🛠 ' + (activeProj.assembleLabel || 'Assemble Together') + ' (~' + activeProj.craftSec + 's)';
        } else if (coop.phase === 'crafting') {
          el.coopProgressWrap.hidden = false;
          el.coopReadyWrap.hidden = true;
          var cLeft = Math.max(0, Math.ceil(coop.duration - coop.elapsed));
          var cpct = Math.min(100, Math.round((coop.elapsed / Math.max(0.1, coop.duration)) * 100));
          el.coopPhaseLabel.textContent = (activeProj.craftLabel || 'Assembling together') + '… ' + cLeft + 's left';
          el.coopPhasePct.textContent = cpct + '%';
          el.coopProgressFill.style.width = cpct + '%';
        }
      } else {
        el.coopActiveBox.hidden = true;
      }

      var activeCoopId = activeProj ? activeProj.id : '';
      var pendingUnlocked = unlockedCoop.filter(function (p) { return !st.completedCoopIds[p.id]; });
      var listItems = unlockedCoop.filter(function (p) {
        if (activeCoopId && p.id === activeCoopId) return false;
        return showCoopDone || !st.completedCoopIds[p.id];
      });
      if (pendingUnlocked.length === 0 && Sunseed.COOP_DAILY_FAVOR && activeCoopId !== 'daily_favor') {
        listItems = [Sunseed.COOP_DAILY_FAVOR].concat(listItems);
      }
      var coopSig = listItems.map(function (p) { return p.id + (st.completedCoopIds[p.id] ? '!' : ''); }).join(',') + '|' + showCoopDone + '|' + activeCoopId;
      if (coopSig !== lastCoopListSig) {
        lastCoopListSig = coopSig;
        coopBtnMap = {};
        el.coopChecklist.innerHTML = '';
        listItems.forEach(function (p) {
          var isDone = Boolean(p.id !== 'daily_favor' && st.completedCoopIds[p.id]);
          var item = document.createElement('div');
          item.className = 'coop-item' + (isDone ? ' is-done' : '');

          var head = document.createElement('div');
          head.className = 'ai-head';
          var ttl = document.createElement('strong');
          ttl.className = 'coop-title';
          ttl.textContent = p.title;
          var bd = document.createElement('span');
          bd.className = 'tiny-chip' + (!isDone && (p.unlocksUnit || p.unlocksPrinter) ? ' chip-unlock' : (!isDone && p.badge === 'Lab Upgrade' ? ' chip-lab' : ''));
          bd.textContent = isDone ? '✓ Done' : p.badge;
          head.appendChild(ttl);
          head.appendChild(bd);
          item.appendChild(head);

          var pr = document.createElement('div');
          pr.className = 'item-desc';
          pr.textContent = p.prompt;
          item.appendChild(pr);

          if (p.elenaSketch) {
            var sk = document.createElement('div');
            sk.className = 'elena-sketch-note';
            sk.textContent = 'Elena’s note: ' + Sunseed.formatText(p.elenaSketch, st.profile);
            item.appendChild(sk);
          }

          var foot = document.createElement('div');
          foot.className = 'coop-item-foot';
          var rw = document.createElement('span');
          rw.className = 'item-effect';
          rw.textContent = p.rewardText;
          foot.appendChild(rw);

          if (!isDone) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'buy-btn';
            btn.addEventListener('click', function () {
              if (engine.startCoopAnalyze(p.id)) {
                Sunseed.audio.playScrub();
                updateNumbers();
              }
            });
            foot.appendChild(btn);
            coopBtnMap[p.id] = { btn: btn, proj: p };
          }
          item.appendChild(foot);
          el.coopChecklist.appendChild(item);
        });
      }

      var coopBusy = coop.phase !== 'idle';
      var researchBlockingCoop = Boolean(activeResearchJobs.length > 0 && !hasTaskSlot && !coopBusy);
      el.coopBusyResearchBar.hidden = !researchBlockingCoop;
      if (researchBlockingCoop) {
        var firstAr = activeResearchJobs[0];
        var brItem = firstAr.kind === 'crop'
          ? Sunseed.CROPS.find(function (c) { return c.id === firstAr.id; })
          : Sunseed.UPGRADES.find(function (u) { return u.id === firstAr.id; });
        el.coopBusyResearchText.textContent = 'All workers (' + activeTasks + '/' + maxTasks + ') are researching ' + (brItem ? brItem.name : 'a blueprint') + '. Pause one to analyze a Co-Op project.';
      }
      Object.keys(coopBtnMap).forEach(function (pid) {
        var entry = coopBtnMap[pid];
        var p = entry.proj;
        var isFavorCd = pid === 'daily_favor' && coop.cooldown > 0;
        var blocked = coopBusy || !hasTaskSlot || Boolean(st.lumenNapping) || batt < 16 || isFavorCd;
        entry.btn.disabled = blocked;
        if (coopBusy) {
          entry.btn.textContent = coop.projectId === pid ? 'In Progress…' : 'Bench Busy';
        } else if (isFavorCd) {
          entry.btn.textContent = 'Next in ' + Math.ceil(coop.cooldown) + 's';
        } else if (st.lumenNapping) {
          entry.btn.textContent = 'Lumen Napping…';
        } else if (!hasTaskSlot) {
          entry.btn.textContent = 'Lumen Busy (' + activeTasks + '/' + maxTasks + ')';
        } else if (batt < 16) {
          entry.btn.textContent = 'Needs 16% 🔋';
        } else {
          var analyzeDrawW = ((Sunseed.COOP_ANALYZE_POWER_DRAW || 0.4) * (rates.mods.powerUseMult || 1)).toFixed(2);
          entry.btn.textContent = '🔍 Analyze (~' + p.analyzeSec + 's · −' + analyzeDrawW + 'W)';
        }
      });

      // Card 2: Solar 3D Printer & Lumen CAD Queue
      el.printerCard.hidden = !st.printerUnlocked;
      if (st.printerUnlocked) {
        var ap = st.activePrint;
        var drawW = (Sunseed.PRINTER_POWER_DRAW || 0.6) * (rates.mods.powerUseMult || 1);
        if (ap) {
          var apDesign = (Sunseed.PRINTER_DESIGNS || []).find(function (d) { return d.id === ap.designId; });
          var pLeft = Math.max(0, Math.ceil((ap.duration - ap.elapsed) / Math.max(0.25, rates.gridThrottle)));
          var ppct = Math.min(100, Math.round((ap.elapsed / Math.max(1, ap.duration)) * 100));
          el.printerStatusChip.textContent = 'Printing · −' + drawW.toFixed(2) + 'W';
          el.printerStatusChip.classList.toggle('soot-warn', rates.gridThrottle < 0.99);
          el.printerActiveWrap.hidden = false;
          el.printerActiveLabel.textContent = (apDesign ? (apDesign.icon + ' ' + apDesign.name) : 'Printing') + '… ' + pLeft + 's left';
          el.printerActivePct.textContent = ppct + '%';
          el.printerProgressFill.style.width = ppct + '%';
        } else {
          el.printerStatusChip.textContent = 'Idle · 0W';
          el.printerStatusChip.classList.remove('soot-warn');
          el.printerActiveWrap.hidden = true;
        }

        var visDesigns = (Sunseed.PRINTER_DESIGNS || []).filter(function (d) { return engine.isPrinterDesignUnlocked(d); });
        var pSig = visDesigns.map(function (d) { return d.id + ':' + ((st.printedCounts && st.printedCounts[d.id]) || 0); }).join(',');
        if (pSig !== lastPrinterSig) {
          lastPrinterSig = pSig;
          printerNodeMap = {};
          el.printerList.innerHTML = '';
          visDesigns.forEach(function (d) {
            var count = (st.printedCounts && st.printedCounts[d.id]) || 0;
            var maxed = d.maxPrints > 0 && count >= d.maxPrints;
            var card = document.createElement('div');
            card.className = 'printer-item' + (maxed ? ' is-done' : '');

            var hd = document.createElement('div');
            hd.className = 'ai-head';
            var nm = document.createElement('strong');
            nm.className = 'coop-title';
            nm.textContent = d.icon + ' ' + d.name;
            var ct = document.createElement('span');
            ct.className = 'tiny-chip';
            ct.textContent = d.maxPrints > 0 ? (count + '/' + d.maxPrints) : ('Done ' + count);
            hd.appendChild(nm);
            hd.appendChild(ct);
            card.appendChild(hd);

            var ds = document.createElement('div');
            ds.className = 'item-desc';
            ds.textContent = d.desc;
            card.appendChild(ds);

            var ef = document.createElement('div');
            ef.className = 'item-effect';
            ef.textContent = d.effectLabel;
            card.appendChild(ef);

            var bot = document.createElement('div');
            bot.className = 'item-bottom';
            var costs = document.createElement('div');
            costs.className = 'cost-pills';
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'buy-btn';
            btn.addEventListener('click', function () {
              var started = engine.startPrint(d.id);
              if (started) {
                Sunseed.audio.playBuy();
                updateNumbers();
              }
            });
            bot.appendChild(costs);
            bot.appendChild(btn);
            card.appendChild(bot);
            el.printerList.appendChild(card);

            printerNodeMap[d.id] = { costs: costs, btn: btn, design: d, maxed: maxed };
          });
        }
        Object.keys(printerNodeMap).forEach(function (did) {
          var pn = printerNodeMap[did];
          var d = pn.design;
          var cost = engine.getPrinterDesignCost(did);
          updateCostPills(pn.costs, cost, st);
          if (pn.maxed) {
            pn.btn.disabled = true;
            pn.btn.textContent = 'Maxed ✓';
          } else if (ap) {
            pn.btn.disabled = true;
            pn.btn.textContent = ap.designId === did ? 'Printing…' : 'Printer Busy';
          } else {
            var ok = engine.canAfford(cost);
            pn.btn.disabled = !ok;
            pn.btn.textContent = '🖨 Print (~' + d.printSec + 's)';
          }
        });
      }

      // Card 3: Repair & Upgrade Lumen (visual 1→2→3→4 stepper + agency toggles)
      el.lumenTierChip.textContent = st.lumenTier + '/4';
      var stepEls = [el.stepTier1, el.stepTier2, el.stepTier3, el.stepTier4];
      for (var si = 0; si < stepEls.length; si++) {
        if (!stepEls[si]) continue;
        var tierDef = Sunseed.LUMEN_TIERS[si];
        var isDoneStep = st.lumenTier >= si + 1;
        var isCurStep = st.lumenTier === si;
        stepEls[si].classList.toggle('done', isDoneStep);
        stepEls[si].classList.toggle('current', isCurStep);
        stepEls[si].textContent = (isDoneStep ? '✓ ' : '') + tierDef.stepLabel;
      }
      var nextTier = engine.getNextLumenTier();
      var queuedTier = engine.isBuildKindQueued('lumen_tier');
      if (!nextTier) {
        el.lumenTierCard.classList.add('done');
        el.lumenTierName.textContent = '✓ Lumen Fully Restored & Upgraded';
        el.lumenTierEff.textContent = 'Chassis + Bus + Brass Arm + Mesh Radio';
        el.lumenTierDesc.textContent = 'Steady frame, auto-waters & auto-harvests bays, auto-washes roof glass, and boosts helper bots & Standing.';
        if (el.lumenTierSketch) el.lumenTierSketch.hidden = true;
        el.lumenTierProgressWrap.hidden = true;
        el.lumenTierCosts.innerHTML = '';
        el.btnLumenTier.disabled = true;
        el.btnLumenTier.textContent = 'Maxed';
      } else {
        el.lumenTierCard.classList.remove('done');
        el.lumenTierName.textContent = 'Stage ' + nextTier.tier + ': ' + nextTier.name;
        el.lumenTierEff.textContent = nextTier.effectLabel;
        el.lumenTierDesc.textContent = nextTier.desc;
        if (el.lumenTierSketch) {
          if (nextTier.elenaSketch) {
            el.lumenTierSketch.textContent = 'Elena’s note: ' + Sunseed.formatText(nextTier.elenaSketch, st.profile);
            el.lumenTierSketch.hidden = false;
          } else {
            el.lumenTierSketch.hidden = true;
          }
        }
        var reqLv = nextTier.reqEngLevel || 1;
        var meetsLv = engLv >= reqLv;
        var reqSites = nextTier.reqRestoredSites || 0;
        var curSites = engine.getTotalRestoredLandmarks();
        var meetsSites = curSites >= reqSites;
        if (queuedTier) {
          var isHeadTier = st.buildQueue && st.buildQueue[0] === queuedTier;
          var tPct = Math.min(100, Math.round((queuedTier.elapsed / Math.max(1, queuedTier.duration)) * 100));
          var tLeft = Math.max(1, Math.ceil((queuedTier.duration - queuedTier.elapsed) / buildSpd));
          el.lumenTierProgressWrap.hidden = false;
          el.lumenTierProgressLabel.textContent = isHeadTier ? ('Installing ' + nextTier.shortName + '… ' + fmtDuration(tLeft) + ' left') : 'Queued in Workshop…';
          el.lumenTierProgressPct.textContent = tPct + '%';
          el.lumenTierProgressFill.style.width = tPct + '%';
          el.lumenTierCosts.innerHTML = '';
          el.btnLumenTier.disabled = true;
          el.btnLumenTier.textContent = isHeadTier ? ('🔧 ' + fmtDuration(tLeft)) : 'Queued…';
        } else {
          el.lumenTierProgressWrap.hidden = true;
          var canBuyTier = meetsLv && meetsSites && engine.canAfford(nextTier.cost);
          el.btnLumenTier.disabled = !canBuyTier;
          var estTierSec = Math.ceil((nextTier.buildSec || 25) / buildSpd);
          el.btnLumenTier.textContent = !meetsLv
            ? ('Needs Eng Lv.' + reqLv)
            : (!meetsSites ? ('Restore ' + reqSites + ' Site') : ('🔧 Repair (~' + fmtDuration(estTierSec) + ')'));
          updateCostPills(el.lumenTierCosts, nextTier.cost, st);
          if (reqLv > 1) {
            var lvPill = document.createElement('span');
            lvPill.className = 'cost-pill ' + (meetsLv ? 'met' : 'missing');
            lvPill.textContent = '🛠 Eng Lv.' + reqLv;
            el.lumenTierCosts.appendChild(lvPill);
          }
          if (reqSites > 0) {
            var sPill = document.createElement('span');
            sPill.className = 'cost-pill ' + (meetsSites ? 'met' : 'missing');
            sPill.textContent = '🗺 ' + curSites + '/' + reqSites + ' Site Restored';
            el.lumenTierCosts.appendChild(sPill);
          }
        }
      }
      el.lumenTogglesRow.hidden = (st.lumenTier || 0) < 2;
      if (el.toggleAutoWater.checked !== (st.autoWaterEnabled !== false)) {
        el.toggleAutoWater.checked = st.autoWaterEnabled !== false;
      }
      el.toggleAutoHarvestWrap.hidden = (st.lumenTier || 0) < 3;
      if (el.toggleAutoHarvest.checked !== (st.autoHarvestEnabled !== false)) {
        el.toggleAutoHarvest.checked = st.autoHarvestEnabled !== false;
      }

      // Card 2: What Lumen Focuses On
      Sunseed.LUMEN_MODES.forEach(function (m) {
        modeBtnMap[m.id].classList.toggle('active', m.id === st.lumenMode);
      });
      el.modeDescLine.textContent = mode.desc + ' (' + mode.effectLabel + ')';

      // Inline bezel chat & Elena letter buttons + Field Terminal status LED
      var nextChat = Sunseed.getNextChat(biome.id, st.seenChats, st);
      var hasUnread = Boolean(st.introComplete && (nextChat.hasUnread || st.activeMilestoneId));
      el.chatUnreadDot.hidden = !hasUnread;
      var pendingLetter = engine.getPendingElenaLetter();
      if (el.btnElenaLetter) {
        el.btnElenaLetter.hidden = !pendingLetter || dialogue.isOpen();
        if (pendingLetter) el.btnElenaLetter.title = 'New letter from Elena: ' + pendingLetter.title;
      }
      var nextSeed = Math.floor(moodTick / 16);
      if (nextSeed !== lastMoodSeed) {
        lastMoodSeed = nextSeed;
        el.btnChatLumen.title = Sunseed.getMoodLine(progress, nextSeed, st.profile);
      }
      el.termLed.classList.toggle('is-warn', Boolean(st.lumenNapping || rates.gridThrottle < 0.99));
      el.termStatusReadout.textContent = rates.gridThrottle < 0.99
        ? '5W LOCAL · THROTTLED'
        : ('5W LOCAL · TASKS ' + activeTasks + '/' + maxTasks);

      // Supplies Alert Dot & Persistent Matte-Black Bottom Nav Bar
      var supplyNeedsAttention = (st.lumenTier < 4 && clarity < 50) || (rates.gridThrottle < 0.99) || curWater < waterCost;
      if (el.supplyAlertDot) el.supplyAlertDot.hidden = !supplyNeedsAttention;
      if (el.dockDotSupply) {
        el.dockDotSupply.hidden = !supplyNeedsAttention;
        el.dockDotSupply.textContent = supplyNeedsAttention ? '!' : '';
      }

      el.dockBtnBench.firstChild.nodeValue = 'Supplies';
      el.dockBtnLumen.hidden = el.tabBtnLumen.hidden;
      el.dockBtnBuild.hidden = el.tabBtnBuild.hidden;
      el.dockBtnUpgrades.hidden = el.tabBtnUpgrades.hidden;
      el.dockBtnHarmony.hidden = el.tabBtnHarmony.hidden;
      syncDockActiveStates();
      syncTerminalHeaderTitle();
      el.dockDotLumen.hidden = !unseenTabs.lumen;
      el.dockDotLumen.textContent = unseenTabs.lumen ? '!' : '';
      el.dockDotHarmony.hidden = !valleyAlert;
      el.dockDotHarmony.textContent = valleyAlert ? '!' : '';
      el.dockDotHarmony.textContent = ready ? '✿' : '';

      // Active Build Queue Card (Build tab — unified Hands [0] + Field Assembly Bots [1..N] + Pause & Switch!)
      var bq = st.buildQueue || [];
      if (bq.length > 0) {
        var headJob = bq[0];
        var botCapBq = engine.getBuilderBotCount();
        var totalQueuedItems = 0;
        for (var qi = 0; qi < bq.length; qi++) totalQueuedItems += (bq[qi].remaining || 1);
        var hPct = Math.min(100, Math.round((headJob.elapsed / Math.max(1, headJob.duration)) * 100));
        var hLeft = Math.max(1, Math.ceil((headJob.duration - headJob.elapsed) / buildSpd));
        el.buildQueueCard.hidden = false;
        el.buildQueueCount.textContent = totalQueuedItems + ' in queue' + (botCapBq > 0 ? (' · ' + Math.min(botCapBq, Math.max(0, bq.length - 1)) + '/' + botCapBq + ' 🦾') : '');
        el.buildActiveLabel.textContent = (st.activeChore ? '⏸ Paused (chore) · ' : '🧑‍🔧 ') + headJob.label + (headJob.remaining > 1 ? (' (×' + headJob.remaining + ' left)') : '') + ' · ' + fmtDuration(hLeft);
        el.buildActivePct.textContent = hPct + '%';
        el.buildProgressFill.style.width = hPct + '%';

        var tailSig = botCapBq + '|' + bq.slice(1).map(function (j) { return j.id + ':' + j.remaining + ':' + Math.floor(((j.elapsed || 0) / Math.max(1, j.duration || 1)) * 10); }).join(',');
        if (tailSig !== lastBuildQueueSig) {
          lastBuildQueueSig = tailSig;
          el.buildQueueList.innerHTML = '';
          el.buildQueueList.hidden = bq.length <= 1;
          for (var ti = 1; ti < bq.length; ti++) {
            (function (idx, job) {
              var isBotSlot = idx <= botCapBq;
              var jPct = Math.min(100, Math.round(((job.elapsed || 0) / Math.max(1, job.duration || 1)) * 100));
              var chip = document.createElement('span');
              chip.className = 'build-queue-chip';
              chip.textContent = (isBotSlot ? '🦾 ' : '') + job.label + (job.remaining > 1 ? (' ×' + job.remaining) : '') + (jPct > 0 ? (' ' + jPct + '%') : '');
              if (!isBotSlot) {
                var upBtn = document.createElement('button');
                upBtn.type = 'button';
                upBtn.className = 'build-chip-up';
                upBtn.title = 'Pause current Hands build & switch to this immediately';
                upBtn.textContent = '⬆';
                upBtn.addEventListener('click', function () {
                  var sw = engine.prioritizeBuildQueueItem(idx);
                  if (sw && sw.ok) {
                    Sunseed.audio.playScrub();
                    lastBuildQueueSig = '';
                    lastSetupStepsSig = '';
                    showToast('Switched Hands to ' + sw.label + (sw.pausedLabel ? (' (paused ' + sw.pausedLabel + ')') : '') + '.');
                    updateNumbers();
                  }
                });
                chip.appendChild(upBtn);
              }
              var xBtn = document.createElement('button');
              xBtn.type = 'button';
              xBtn.className = 'build-chip-x';
              xBtn.title = 'Cancel & refund';
              xBtn.textContent = '✕';
              xBtn.addEventListener('click', function () {
                var cRes = engine.cancelBuildQueueItem(idx);
                if (cRes && cRes.ok) {
                  Sunseed.audio.playScrub();
                  lastBuildQueueSig = '';
                  lastSetupStepsSig = '';
                  showToast('Cancelled ' + cRes.label + ' — materials refunded.');
                  updateNumbers();
                }
              });
              chip.appendChild(xBtn);
              el.buildQueueList.appendChild(chip);
            })(ti, bq[ti]);
          }
        }
      } else {
        el.buildQueueCard.hidden = true;
        if (lastBuildQueueSig !== '') {
          lastBuildQueueSig = '';
          el.buildQueueList.innerHTML = '';
        }
      }

      // Build list & Modular Bot Workshop
      rebuildUnitsList();
      renderBotWorkshop();
      var newlyLockedCount = 0;
      Object.keys(unitNodeMap).forEach(function (uid) {
        var u = Sunseed.UNITS.find(function (x) { return x.id === uid; });
        var refs = unitNodeMap[uid];
        var ownedU = st.units[uid] || 0;
        var queuedU = engine.getQueuedUnitCount(uid);
        var maxCap = engine.getUnitMaxCap(u);
        var isTutUnit = Boolean(buildReady && uid === (tutStep.focusUnitId || 'mycelium_filter'));
        var isDiagUnit = Boolean(highlightedUnitId === uid && Date.now() < highlightedUnitUntil);
        if (refs.card) refs.card.classList.toggle('tut-pulse', isTutUnit || isDiagUnit);
        if (refs.btn) refs.btn.classList.toggle('tut-pulse', isTutUnit || isDiagUnit);
        refs.count.textContent = maxCap > 0
          ? (ownedU + '/' + maxCap + (queuedU > 0 ? (' (+' + queuedU + ')') : ''))
          : (queuedU > 0 ? (String(ownedU) + ' (+' + queuedU + ')') : String(ownedU));
        if (!refs.welcomed) {
          newlyLockedCount += 1;
          refs.btn.disabled = true;
          refs.btn.textContent = 'Locked (♡' + u.trustGate + ')';
          if (refs.gateNote) {
            refs.gateNote.textContent = 'Valley Standing: ♡ ' + Math.floor(st.resources.trust) + ' / ' + u.trustGate + ' to welcome';
          }
          updateCostPills(refs.costs, u.baseCost, st);
          return;
        }
        if (maxCap > 0 && ownedU + queuedU >= maxCap) {
          refs.card.classList.remove('affordable');
          refs.btn.disabled = true;
          if (u.regionCapPerSite > 0) {
            var lmNowU = engine.getValleyLandmarksStatus();
            var openNowU = engine.getOpenedValleySiteCount();
            var hasMoreSites = openNowU < (lmNowU.totalCount || 5);
            refs.btn.textContent = hasMoreSites ? 'Region Full · Next Site' : 'Valley Full ✓';
            refs.costs.innerHTML = hasMoreSites ? ('<span class="station-sub">Restore &amp; analyze next Valley site for +' + u.regionCapPerSite + ' plots</span>') : '';
          } else {
            refs.btn.textContent = 'Maxed ✓';
            refs.costs.innerHTML = '';
          }
          return;
        }
        var capLeft = maxCap > 0 ? Math.max(1, maxCap - (ownedU + queuedU)) : 1000;
        var qty = buyQty === 'max' ? Math.max(1, engine.getMaxAffordable(uid)) : Math.min(capLeft, parseInt(buyQty, 10));
        var cost = engine.getUnitBulkCost(uid, qty);
        var ok = engine.canAfford(cost);
        var estSec = Math.max(1, Math.ceil((u.buildSec || 8) / buildSpd));
        refs.card.classList.toggle('affordable', ok);
        refs.btn.disabled = !ok;
        refs.btn.textContent = 'Build ×' + qty + ' (' + estSec + 's)';
        updateCostPills(refs.costs, cost, st);
      });
      el.buildBadge.hidden = Boolean(unseenTabs.build) || newlyLockedCount === 0;
      var buildDockAlert = Boolean(unseenTabs.build) || newlyLockedCount > 0 || (st.buildQueue && st.buildQueue.length > 0);
      el.dockDotBuild.hidden = !buildDockAlert;
      el.dockDotBuild.textContent = unseenTabs.build ? '!' : ((st.buildQueue && st.buildQueue.length > 0) ? String(st.buildQueue.length) : '!');

      // Upgrades (parallel research slots + affordable Bay Blueprint)
      rebuildUpgradesList();
      var availUpgrades = (nextCrop && !nextCropActive && hasTaskSlot && engine.canAfford(nextCrop.unlockCost)) ? 1 : 0;
      var boughtUpgrades = 0;
      Sunseed.UPGRADES.forEach(function (up) {
        if (st.upgrades[up.id]) boughtUpgrades += 1;
        else if (!engine.isResearchInProgress('upgrade', up.id) && hasTaskSlot && engine.isUpgradeUnlocked(up) && engine.canAfford(up.cost)) availUpgrades += 1;
        var refs = upgradeNodeMap[up.id];
        if (!refs || refs.bought) return;
        var activeEntry = rList.find(function (r) { return r.kind === 'upgrade' && r.id === up.id; }) || null;
        var ok = !activeEntry && hasTaskSlot && !st.lumenNapping && engine.canAfford(up.cost);
        refs.card.classList.toggle('affordable', ok);
        refs.btn.disabled = !ok;
        if (activeEntry) refs.btn.textContent = activeEntry.paused ? 'Paused…' : 'Researching…';
        else if (!hasTaskSlot) refs.btn.textContent = 'Workers Busy (' + activeTasks + '/' + maxTasks + ')';
        else refs.btn.textContent = '🔬 ~' + fmtDuration((up.researchSec || 60) / researchSpd);
        updateCostPills(refs.costs, up.cost, st);
      });
      el.upgradesBadge.hidden = Boolean(unseenTabs.upgrades) || availUpgrades <= 0;
      el.upgradesBadge.textContent = String(availUpgrades);
      var upgDockAlert = Boolean(unseenTabs.upgrades) || availUpgrades > 0;
      el.dockDotUpgrades.hidden = !upgDockAlert;
      el.dockDotUpgrades.textContent = unseenTabs.upgrades ? '!' : String(availUpgrades);
      var disc = Sunseed.UPGRADES.filter(function (u) { return engine.isUpgradeUnlocked(u); }).length;
      el.upgradesSummary.textContent = boughtUpgrades + ' / ' + Sunseed.UPGRADES.length + ' done · ' + disc + ' discovered';

      // Perks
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
        refs.cost.textContent = maxed ? 'Done ✿' : ('✿ ' + cost);
        refs.cost.className = 'cost-pill ' + (maxed || st.harmonySeeds >= cost ? 'met' : 'missing');
      });

      if (st.lumenTier !== lastTierShown) {
        lastTierShown = st.lumenTier;
      }
    }

    // Bench action listeners
    el.btnAddPlanter.addEventListener('click', function () {
      if (engine.buyPlanterSlot()) {
        Sunseed.audio.playBuy();
        var est = Math.ceil((Sunseed.BAY_BUILD_SEC || 8) / engine.getBuildSpeedMult());
        updateNumbers();
        showToast('🔨 Building new sunlit bay (~' + est + 's)…');
      }
    });
    el.btnAddShadeBay.addEventListener('click', function () {
      if (engine.buyShadeBay()) {
        Sunseed.audio.playBuy();
        var est = Math.ceil((Sunseed.SHADE_BAY_BUILD_SEC || 10) / engine.getBuildSpeedMult());
        updateNumbers();
        showToast('🔨 Building shaded mushroom bay (~' + est + 's)…');
      }
    });
    el.btnCraftCells.addEventListener('click', function () {
      var res = engine.craftRecycleMaterial('cells', 1);
      if (res) {
        Sunseed.audio.playScrub();
        updateNumbers();
        showToast('Tested 4 ⚙ Hardware → +1 🔋 Salvaged Power Cell!');
      }
    });
    el.btnCraftElec.addEventListener('click', function () {
      var res = engine.craftRecycleMaterial('electronics', 1);
      if (res) {
        Sunseed.audio.playScrub();
        updateNumbers();
        showToast('Stripped 4 ⚙ Hardware → +1 🔌 Simple Electronics!');
      }
    });
    el.btnCraftCirc.addEventListener('click', function () {
      var res = engine.craftRecycleMaterial('circuits', 1);
      if (res) {
        Sunseed.audio.playScrub();
        updateNumbers();
        showToast('Salvaged 3 🔌 Electronics → +1 💾 Circuit Board!');
      }
    });
    function wireCoopBuy(btn, key) {
      btn.addEventListener('click', function () {
        var res = engine.buyCoopMaterial(key, 1);
        if (res) {
          Sunseed.audio.playBuy();
          updateNumbers();
          showToast('Traded ' + res.spent + ' 🪙 → +' + res.gained + ' ' + res.icon + ' ' + res.name + '!');
        }
      });
    }
    wireCoopBuy(el.btnBuyTimber, 'timber');
    wireCoopBuy(el.btnBuyGlass, 'glass');
    wireCoopBuy(el.btnBuyParts, 'parts');
    wireCoopBuy(el.btnBuySolarCells, 'solarCells');
    wireCoopBuy(el.btnBuyCells, 'cells');
    wireCoopBuy(el.btnBuyElec, 'electronics');
    wireCoopBuy(el.btnBuyCirc, 'circuits');
    function wireBarterBtn(btn, key, icon) {
      btn.addEventListener('click', function () {
        var res = engine.barterCropForCredits(key);
        if (res) {
          Sunseed.audio.playSunbeam();
          updateNumbers();
          showToast('Bartered ' + res.used + ' ' + icon + ' → +' + res.credits + ' 🪙 Co-Op Credits!');
        }
      });
    }
    wireBarterBtn(el.btnBarterSprouts, 'sprouts', '☘');
    wireBarterBtn(el.btnBarterAlgae, 'algae', '🧪');
    wireBarterBtn(el.btnBarterBiochar, 'biochar', '🍄');
    el.btnCancelHeadBuild.addEventListener('click', function () {
      var cRes = engine.cancelBuildQueueItem(0);
      if (cRes && cRes.ok) {
        Sunseed.audio.playScrub();
        lastBuildQueueSig = '';
        updateNumbers();
        showToast('Cancelled ' + cRes.label + ' — materials refunded.');
      }
    });
    function wireProcBtn(btn, key, icon) {
      btn.addEventListener('click', function () {
        var res = engine.processCrop(key);
        if (res) {
          Sunseed.audio.playScrub();
          updateNumbers();
          showToast('Processed ' + res.used + ' ' + icon + ' → +' + res.bio + ' 🌱 Bio-Cultures!');
        }
      });
    }
    wireProcBtn(el.btnProcSprouts, 'sprouts', '☘');
    wireProcBtn(el.btnProcAlgae, 'algae', '🧪');
    wireProcBtn(el.btnProcBiochar, 'biochar', '🍄');
    el.toggleAutoProcess.addEventListener('change', function () {
      engine.setAutoProcessCrops(el.toggleAutoProcess.checked);
      showToast(el.toggleAutoProcess.checked ? 'Auto-Process Surplus enabled!' : 'Auto-Process Surplus paused.');
    });
    el.btnChargeLumen.addEventListener('click', function () {
      var res = engine.chargeLumenFromGrid();
      if (res) {
        Sunseed.audio.playSunbeam();
        updateNumbers();
        showToast('Topped up Lumen’s battery (+35% 🔋)!');
      }
    });
    function handleSharePorchBasket() {
      var res = engine.sharePorchBasket();
      if (res) {
        Sunseed.audio.playSunbeam();
        renderJournal();
        updateNumbers();
        var icon = res.cropKey === 'algae' ? '🧪' : (res.cropKey === 'biochar' ? '🍄' : '☘');
        showToast('🎁 Shared ' + res.spent + ' ' + icon + ' on the porch (+' + res.trust + ' ♡ Standing & +10 Eng XP)!');
      }
    }
    el.btnShareBasket.addEventListener('click', handleSharePorchBasket);
    el.btnModalShareBasket.addEventListener('click', handleSharePorchBasket);
    function openStandingModal() {
      var stNow = engine.getState();
      var standing = engine.getTrustStanding();
      var tiers = Sunseed.TRUST_TIERS || [];
      el.modalStandingTiers.innerHTML = '';
      for (var ti = 0; ti < tiers.length; ti++) {
        var t = tiers[ti];
        var reached = (stNow.resources.trust || 0) >= t.minTrust;
        var isCur = standing.tier.level === t.level;
        var row = document.createElement('div');
        row.className = 'standing-tier-row' + (reached ? ' is-reached' : '') + (isCur ? ' is-current' : '');
        var hd = document.createElement('div');
        hd.className = 'standing-tier-head';
        var nm = document.createElement('span');
        nm.textContent = (reached ? '✓ ' : '') + 'Lv.' + t.level + ' ' + t.name;
        var rq = document.createElement('span');
        rq.textContent = '♡ ' + t.minTrust + '+';
        hd.appendChild(nm);
        hd.appendChild(rq);
        var pk = document.createElement('div');
        pk.textContent = t.perkSummary;
        row.appendChild(hd);
        row.appendChild(pk);
        el.modalStandingTiers.appendChild(row);
      }
      el.modalStanding.hidden = false;
      updateNumbers();
    }
    el.pillTrust.addEventListener('click', openStandingModal);
    el.btnStandingClose.addEventListener('click', function () { el.modalStanding.hidden = true; });
    el.btnCoopCancel.addEventListener('click', function () {
      if (engine.cancelCoopReady()) {
        Sunseed.audio.playScrub();
        updateNumbers();
      }
    });
    el.btnCoopAssemble.addEventListener('click', function () {
      if (engine.startCoopAssemble()) {
        Sunseed.audio.playBuy();
        updateNumbers();
      }
    });
    el.toggleShowCoopDone.addEventListener('change', function () {
      showCoopDone = el.toggleShowCoopDone.checked;
      lastCoopListSig = '';
      updateNumbers();
    });
    el.toggleAutoWater.addEventListener('change', function () {
      engine.setAutoWaterEnabled(el.toggleAutoWater.checked);
      showToast(el.toggleAutoWater.checked ? 'Lumen Auto-Water enabled.' : 'Auto-Water paused — manual watering active.');
    });
    el.toggleAutoHarvest.addEventListener('change', function () {
      engine.setAutoHarvestEnabled(el.toggleAutoHarvest.checked);
      showToast(el.toggleAutoHarvest.checked ? 'Lumen Auto-Harvest enabled.' : 'Auto-Harvest paused — manual harvest active.');
    });
    el.btnCoopPauseResearch.addEventListener('click', function () {
      var listNow = engine.getActiveResearchList();
      var running = listNow.find(function (r) { return r && !r.paused; });
      if (running && engine.toggleResearchPause(running.kind, running.id)) {
        Sunseed.audio.playScrub();
        showToast('Paused 1 research job — freed up a worker slot for Co-Op!');
        updateNumbers();
      }
    });
    el.btnUnlockCrop.addEventListener('click', function () {
      var nextCrop = engine.getNextCropUnlock();
      if (!nextCrop) return;
      var started = engine.unlockCropBlueprint(nextCrop.id);
      if (started) {
        Sunseed.audio.playScrub();
        updateNumbers();
        showToast('🔬 Lumen started researching ' + started.icon + ' ' + started.name + ' (~' + fmtDuration(started.researchSec || 90) + ')');
      }
    });
    var toggleEcoHandler = function () {
      var stNow = engine.getState();
      var currentlyOn = Boolean(stNow.ecoMode || stNow.lowBattEco);
      var nextOn = !currentlyOn;
      engine.setEcoMode(nextOn);
      Sunseed.audio.playScrub();
      showToast(nextOn
        ? '🌙 Eco Mode ON — Lumen & powered AI rest in standby (−60%W). Plants grow normally & Lumen can still chat!'
        : '☀ Eco Mode OFF — Lumen & AI systems back online.');
      updateNumbers();
    };
    if (el.btnEcoMode) el.btnEcoMode.addEventListener('click', toggleEcoHandler);
    if (el.btnModalEco) el.btnModalEco.addEventListener('click', toggleEcoHandler);
    if (el.btnQuickEco) el.btnQuickEco.addEventListener('click', toggleEcoHandler);
    var toggleAutoEcoNightHandler = function (checked) {
      engine.setAutoEcoNight(Boolean(checked));
      Sunseed.audio.playScrub();
      showToast(checked
        ? '🌙 Auto-Eco enabled — Lumen will automatically dim into Low-Power Mode at Cozy Night.'
        : 'Auto-Eco at Night turned off.');
      updateNumbers();
    };
    if (el.toggleAutoEcoNight) el.toggleAutoEcoNight.addEventListener('change', function () {
      toggleAutoEcoNightHandler(el.toggleAutoEcoNight.checked);
    });
    if (el.toggleModalAutoEco) el.toggleModalAutoEco.addEventListener('change', function () {
      toggleAutoEcoNightHandler(el.toggleModalAutoEco.checked);
    });
    var openPowerModal = function () {
      if (!el.modalPower) return;
      Sunseed.audio.playScrub();
      el.modalPower.hidden = false;
      updateNumbers();
    };
    if (el.pillSolar) el.pillSolar.addEventListener('click', openPowerModal);
    if (el.btnOpenPowerDiag) el.btnOpenPowerDiag.addEventListener('click', openPowerModal);
    if (el.btnPowerClose) el.btnPowerClose.addEventListener('click', function () {
      if (el.modalPower) el.modalPower.hidden = true;
    });
    if (el.modalPower) el.modalPower.addEventListener('click', function (ev) {
      if (ev.target === el.modalPower) el.modalPower.hidden = true;
    });
    el.btnCareMoment.addEventListener('click', handleCareMomentTrigger);
    el.btnElenaLetter.addEventListener('click', openElenaLetter);
    var handleSkipTutorial = function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      if (engine.getTutorialStep()) {
        engine.skipTutorial();
        Sunseed.audio.playScrub();
        showToast('First-Day Guide hidden — you’ve got this!');
        updateNumbers();
        return;
      }
      var curDiag = engine.getPowerDiagnosis();
      if (curDiag && curDiag.shouldBanner) {
        dismissedDiagCode = curDiag.code;
        Sunseed.audio.playScrub();
        updateNumbers();
      }
    };
    if (el.btnSkipTut) el.btnSkipTut.addEventListener('click', handleSkipTutorial);
    if (el.lumenGuideStrip) el.lumenGuideStrip.addEventListener('click', function (ev) {
      if (ev && ev.target && ev.target.closest && ev.target.closest('#btn-skip-tut')) return;
      var curTut = engine.getTutorialStep();
      if (curTut) {
        Sunseed.audio.playScrub();
        focusTutorialTarget(curTut, true);
        return;
      }
      var d = engine.getPowerDiagnosis();
      if (d && d.shouldBanner) {
        Sunseed.audio.playScrub();
        applyPowerDiagnosisAction(d, false);
      }
    });
    if (el.btnPowerDiagFix) el.btnPowerDiagFix.addEventListener('click', function () {
      var d = engine.getPowerDiagnosis();
      if (d && d.actionKind) {
        Sunseed.audio.playScrub();
        applyPowerDiagnosisAction(d, true);
      }
    });
    if (el.btnLumenSubLab) el.btnLumenSubLab.addEventListener('click', function () { setLumenSub('lab'); });
    if (el.btnLumenSubGear) el.btnLumenSubGear.addEventListener('click', function () { setLumenSub('gear'); });
    if (el.btnQuickWipe) el.btnQuickWipe.addEventListener('click', function () {
      if (engine.startChore('wipe_panels')) {
        Sunseed.audio.playScrub();
        updateNumbers();
      }
    });
    if (el.btnQuickSalvage) el.btnQuickSalvage.addEventListener('click', function () {
      if (engine.startChore('salvage')) {
        Sunseed.audio.playScrub();
        updateNumbers();
      }
    });
    if (el.btnQuickWater) el.btnQuickWater.addEventListener('click', function () {
      if (engine.startChore('filter_water')) {
        Sunseed.audio.playScrub();
        updateNumbers();
      }
    });
    if (el.btnQuickDynamo) el.btnQuickDynamo.addEventListener('click', function () {
      if (engine.startChore('crank_dynamo')) {
        Sunseed.audio.playScrub();
        updateNumbers();
      }
    });
    var toggleActivityDrawer = function () {
      activityDrawerOpen = !activityDrawerOpen;
      lastActivityDrawerSig = '';
      Sunseed.audio.playScrub();
      updateNumbers();
    };
    if (el.actPillHands) el.actPillHands.addEventListener('click', toggleActivityDrawer);
    if (el.actPillAi) el.actPillAi.addEventListener('click', toggleActivityDrawer);
    if (el.btnCloseActivityDrawer) el.btnCloseActivityDrawer.addEventListener('click', function () {
      activityDrawerOpen = false;
      updateNumbers();
    });
    if (el.toggleAutoSort) el.toggleAutoSort.addEventListener('change', function () {
      engine.setAutoSortEnabled(el.toggleAutoSort.checked);
      Sunseed.audio.playScrub();
      showToast(el.toggleAutoSort.checked ? '🧲 Magnetic Auto-Sort enabled.' : '🧲 Magnetic Auto-Sort paused.');
      updateNumbers();
    });
    if (el.btnStewardHarvestAll) el.btnStewardHarvestAll.addEventListener('click', function () {
      if (engine.startChore('harvest_all')) {
        Sunseed.audio.playScrub();
        updateNumbers();
      }
    });
    if (el.btnStewardWaterAll) el.btnStewardWaterAll.addEventListener('click', function () {
      if (engine.startChore('water_all')) {
        Sunseed.audio.playScrub();
        updateNumbers();
      }
    });
    if (el.btnStewardTuning) el.btnStewardTuning.addEventListener('click', function () {
      Sunseed.audio.playScrub();
      switchTab('lumen');
      setLumenSub('lab');
      if (isMobileViewport()) setMobileTabletOpen(true);
    });
    if (el.btnStewardBasket) el.btnStewardBasket.addEventListener('click', function () {
      var res = engine.sharePorchBasket();
      if (res) {
        Sunseed.audio.playComplete();
        showToast('🎁 Shared a Porch Harvest Basket! +' + res.trust + ' ♡ Valley Standing');
        renderJournal();
        updateNumbers();
      }
    });
    if (el.btnStewardCoop) el.btnStewardCoop.addEventListener('click', function () {
      Sunseed.audio.playScrub();
      switchTab('lumen');
      setLumenSub('gear');
      if (isMobileViewport()) setMobileTabletOpen(true);
    });
    if (el.btnStartCodesign) el.btnStartCodesign.addEventListener('click', function () {
      var sp = engine.startCodesignSprint();
      if (sp) {
        Sunseed.audio.playScrub();
        showToast('🧪 Simulating “' + sp.title + '” (−' + (Sunseed.CODESIGN_POWER_DRAW || 1.6).toFixed(1) + 'W live draw)…');
        updateNumbers();
      }
    });
    if (el.btnCancelCoding) el.btnCancelCoding.addEventListener('click', function () {
      if (engine.cancelAgenticCoding()) {
        Sunseed.audio.playScrub();
        showToast('⏹ Stopped coding session (RAM & power released).');
        updateNumbers();
      }
    });
    var openValleyTab = function () {
      if (engine.getUnlockStage() < 1) return;
      Sunseed.audio.playScrub();
      switchTab('harmony');
      if (isMobileViewport()) setMobileTabletOpen(true);
    };
    if (el.bezelValleyJump) el.bezelValleyJump.addEventListener('click', openValleyTab);
    if (el.bezelTrackJump) el.bezelTrackJump.addEventListener('click', openValleyTab);
    if (el.btnScanHotspot) el.btnScanHotspot.addEventListener('click', function () {
      var res = engine.startHotspotScan();
      if (res) {
        Sunseed.audio.playScrub();
        var isJar = res.landmark.sampleMode !== 'radio';
        showToast((isJar ? '🧪 Lumen analyzing sample jar for ' : '📡 Lumen reading valley sensors for ') + res.landmark.name + ' (−' + res.drawW.toFixed(1) + 'W)…');
        updateNumbers();
      }
    });
    if (el.btnCancelScan) el.btnCancelScan.addEventListener('click', function () {
      if (engine.cancelHotspotScan()) {
        Sunseed.audio.playScrub();
        showToast('⏹ Stopped hotspot scan.');
        updateNumbers();
      }
    });
    var handleRestoreHotspot = function () {
      var res = engine.restoreLandmark();
      if (res) {
        lastUnitsSig = '';
        lastBezelPipsSig = '';
        lastLandmarksSig = '';
        lastMissionSig = '';
        Sunseed.audio.playComplete();
        showToast(res.landmark.icon + ' Restored ' + res.landmark.name + '! (' + res.landmark.perkLabel + ')');
        renderJournal();
        updateNumbers();
      }
    };
    if (el.btnRestoreHotspot) el.btnRestoreHotspot.addEventListener('click', handleRestoreHotspot);
    if (el.btnBezelRestore) el.btnBezelRestore.addEventListener('click', handleRestoreHotspot);
    if (el.btnClaimChapter) el.btnClaimChapter.addEventListener('click', function () {
      var res = engine.claimMissionChapter();
      if (res) {
        lastMissionSig = '';
        Sunseed.audio.playComplete();
        showToast('📓 ' + res.chapter.title + ' complete! (' + res.chapter.rewardLabel + ')');
        renderJournal();
        updateNumbers();
      }
    });
    if (el.btnCancelCodesign) el.btnCancelCodesign.addEventListener('click', function () {
      if (engine.cancelCodesignSprint()) {
        Sunseed.audio.playScrub();
        showToast('⏹ Stopped Field Tuning simulation (power draw released).');
        updateNumbers();
      }
    });
    el.btnTabletMinimize.addEventListener('click', function () {
      setMobileTabletOpen(false);
    });
    document.querySelectorAll('.dock-tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.dataset.dockTab;
        if (mobileTabletOpen && !(dialogue && dialogue.isOpen()) && activeTab === target) {
          setMobileTabletOpen(false);
          return;
        }
        switchTab(target);
        setMobileTabletOpen(true);
      });
    });
    window.addEventListener('resize', function () {
      syncTerminalHeaderTitle();
      syncDockActiveStates();
    });

    // 1-thumb swipe down on the dark LUMEN-OS sheet header to minimize on mobile
    var dragStartY = null;
    var dragDeltaY = 0;
    el.terminalDrawerHandle.addEventListener('touchstart', function (ev) {
      if (!isMobileViewport() || !mobileTabletOpen || !ev.touches || ev.touches.length !== 1) return;
      if (ev.target && ev.target.closest('button')) return;
      dragStartY = ev.touches[0].clientY;
      dragDeltaY = 0;
      el.workshopShell.style.transition = 'none';
    }, { passive: true });
    el.terminalDrawerHandle.addEventListener('touchmove', function (ev) {
      if (dragStartY == null || !ev.touches || ev.touches.length !== 1) return;
      dragDeltaY = Math.max(0, ev.touches[0].clientY - dragStartY);
      if (dragDeltaY > 0) {
        el.workshopShell.style.transform = 'translateY(' + dragDeltaY + 'px)';
      }
    }, { passive: true });
    var finishDrawerDrag = function () {
      if (dragStartY == null) return;
      var dy = dragDeltaY;
      dragStartY = null;
      dragDeltaY = 0;
      el.workshopShell.style.transition = '';
      el.workshopShell.style.transform = '';
      if (dy > 44) setMobileTabletOpen(false);
    };
    el.terminalDrawerHandle.addEventListener('touchend', finishDrawerDrag, { passive: true });
    el.terminalDrawerHandle.addEventListener('touchcancel', finishDrawerDrag, { passive: true });

    el.btnLumenTier.addEventListener('click', function () {
      var queued = engine.buyLumenTier();
      if (queued) {
        Sunseed.audio.playBuy();
        var est = Math.ceil((queued.buildSec || 25) / engine.getBuildSpeedMult());
        updateNumbers();
        showToast('🔧 Installing ' + queued.name + ' (~' + fmtDuration(est) + ')…');
      }
    });
    el.btnChatLumen.addEventListener('click', openChatWithLumen);
    el.btnUnlockBannerGo.addEventListener('click', function () {
      if (activeBannerTarget) switchTab(activeBannerTarget);
      el.lumenUnlockBanner.hidden = true;
    });
    el.btnUnlockBannerClose.addEventListener('click', function () {
      el.lumenUnlockBanner.hidden = true;
    });

    // Tabs
    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.dataset.tab);
      });
    });

    document.querySelectorAll('.qty-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        buyQty = btn.dataset.qty;
        document.querySelectorAll('.qty-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        updateNumbers();
      });
    });

    el.toggleShowBought.addEventListener('change', function () {
      showBoughtUpgrades = el.toggleShowBought.checked;
      lastUpgradesSig = '';
      rebuildUpgradesList();
      updateNumbers();
    });

    // Edit Identity Modal
    var draftGender = 'nonbinary';
    var draftPronoun = 'they';
    var modalFields = {
      subj: el.cpSubj, obj: el.cpObj, poss: el.cpPoss,
      possInd: el.cpPossInd, refl: el.cpRefl, plural: el.cpPlural
    };
    function updateIdentityPreview() {
      updateSubSummary(el.modalSubSummary, modalFields);
      el.pronounPreview.textContent = buildPreview(el.inputName.value, draftGender, draftPronoun, modalFields, 'modal');
    }
    function syncModalPills() {
      el.genderChoices.querySelectorAll('.choice-pill').forEach(function (b) { b.classList.toggle('active', b.dataset.gender === draftGender); });
      el.pronounChoices.querySelectorAll('.choice-pill').forEach(function (b) { b.classList.toggle('active', b.dataset.pronoun === draftPronoun); });
    }
    function openIdentityModal() {
      var st = engine.getState();
      el.inputName.value = st.profile.name || '';
      draftGender = st.profile.gender || 'nonbinary';
      draftPronoun = st.profile.pronounKey || 'they';
      fillSubPronouns(modalFields, draftPronoun, st.profile.customPronouns);
      el.customPronounFields.hidden = draftPronoun !== 'custom';
      syncModalPills();
      updateIdentityPreview();
      el.modalIdentity.hidden = false;
    }
    el.genderChoices.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.choice-pill');
      if (!btn) return;
      draftGender = btn.dataset.gender;
      syncModalPills();
      updateIdentityPreview();
    });
    el.pronounChoices.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.choice-pill');
      if (!btn) return;
      draftPronoun = btn.dataset.pronoun;
      fillSubPronouns(modalFields, draftPronoun, engine.getState().profile.customPronouns);
      el.customPronounFields.hidden = draftPronoun !== 'custom';
      syncModalPills();
      updateIdentityPreview();
    });
    el.inputName.addEventListener('input', updateIdentityPreview);
    [el.cpSubj, el.cpObj, el.cpPoss, el.cpPossInd, el.cpRefl, el.cpPlural].forEach(function (inp) {
      var evtName = inp.type === 'checkbox' ? 'change' : 'input';
      inp.addEventListener(evtName, function () {
        draftPronoun = 'custom';
        syncModalPills();
        updateIdentityPreview();
      });
    });
    el.identityForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      Sunseed.audio.playBuy();
      engine.updateProfile({
        name: el.inputName.value,
        gender: draftGender,
        pronounKey: draftPronoun,
        customPronouns: readSubPronouns(modalFields)
      });
      el.modalIdentity.hidden = true;
      renderJournal();
      updateNumbers();
      showToast('Updated · Hello, ' + Sunseed.getDisplayName(engine.getState().profile) + '!');
    });
    el.btnIdentityCancel.addEventListener('click', function () { el.modalIdentity.hidden = true; });
    el.btnProfile.addEventListener('click', openIdentityModal);

    // Era Advance Modal
    function openJourneyModal() {
      if (!engine.canJourney()) return;
      var st = engine.getState();
      var curr = Sunseed.getBiome(st.biomeIndex);
      var nextIdx = (st.biomeIndex + 1) % Sunseed.BIOMES.length;
      var next = Sunseed.getBiome(nextIdx);
      var nextSeason = nextIdx === 0 ? st.season + 1 : st.season;
      var reward = engine.getPendingSeeds();
      el.journeyModalKicker.textContent = (curr.eraLabel || curr.name) + ' · 0.0% Smog';
      el.journeyModalBody.textContent = Sunseed.formatText(
        curr.name + ' is clear and neighbors can tend it now. Stay at Elena’s greenhouse and open our notes onto ' + next.name + ' (Season ' + toRoman(nextSeason) + ')?',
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
        lastUnitsSig = '';
        lastUpgradesSig = '';
        lastPlanterCount = '';
        renderJournal();
        renderAtlas();
        updateNumbers();
        var pc = Sunseed.BIOME_POSTCARDS[res.nextBiome.id];
        if (pc) {
          dialogue.startPostcard(pc, function () {
            syncDeckMode();
            updateNumbers();
          });
          syncDeckMode();
        }
        showToast('Entered ' + (res.nextBiome.eraLabel || res.nextBiome.name) + ' (+' + res.reward + ' ✿)');
      }
    });

    // Settings Modal
    el.btnSettings.addEventListener('click', function () {
      hardResetArmed = false;
      el.btnHardReset.textContent = 'Reset All Progress';
      el.modalSettings.hidden = false;
    });
    el.btnSettingsClose.addEventListener('click', function () { el.modalSettings.hidden = true; });
    el.btnSettingsIdentity.addEventListener('click', function () { el.modalSettings.hidden = true; openIdentityModal(); });
    el.btnReplayPrologue.addEventListener('click', function () {
      el.modalSettings.hidden = true;
      startPrologue();
    });
    el.setSound.addEventListener('change', function () { engine.getState().settings.sound = el.setSound.checked; applySettingsUI(); engine.save(); });
    el.setReducedMotion.addEventListener('change', function () { engine.getState().settings.reducedMotion = el.setReducedMotion.checked; applySettingsUI(); engine.save(); });
    el.btnSound.addEventListener('click', function () {
      var st = engine.getState();
      st.settings.sound = !st.settings.sound;
      applySettingsUI();
      if (st.settings.sound) Sunseed.audio.playScrub();
      engine.save();
    });
    el.btnSaveNow.addEventListener('click', function () { engine.save(); showToast('Saved locally in your browser.'); });
    el.btnExport.addEventListener('click', function () { el.saveTextarea.value = engine.exportSave(); el.saveTextarea.select(); showToast('Save code ready to copy.'); });
    el.btnImport.addEventListener('click', function () {
      var res = engine.importSave(el.saveTextarea.value);
      if (!res.ok) { showToast(res.error); return; }
      applySettingsUI();
      applyBiomeTheme();
      lastUnitsSig = '';
      lastUpgradesSig = '';
      lastPlanterCount = '';
      lastBuildQueueSig = '';
      renderJournal();
      renderAtlas();
      updateNumbers();
      showToast('Save imported!');
    });
    el.btnHardReset.addEventListener('click', function () {
      if (!hardResetArmed) { hardResetArmed = true; el.btnHardReset.textContent = 'Click Again to Confirm'; return; }
      engine.hardReset();
      hardResetArmed = false;
      el.btnHardReset.textContent = 'Reset All Progress';
      el.modalSettings.hidden = true;
      applyBiomeTheme();
      lastUnitsSig = '';
      lastUpgradesSig = '';
      lastPlanterCount = '';
      lastBuildQueueSig = '';
      renderJournal();
      renderAtlas();
      updateNumbers();
      startPrologue();
    });
    el.btnOfflineClose.addEventListener('click', function () { el.modalOffline.hidden = true; });

    engine.setCallbacks({
      onJournal: function () { renderJournal(); },
      onWelcome: function (u) {
        Sunseed.audio.playComplete();
        lastUnitsSig = '';
        showToast('♡ Community welcomed ' + u.name + '!');
      },
      onChoreComplete: function (res) {
        Sunseed.audio.playSunbeam();
        if (res.type === 'wipe_panels') {
          if (horizon) horizon.spawnFloatingText(580, 62, '✨ Roof & Glass 100%!', '#ffe384');
          showToast('Rinsed roof & glass to 100% — full sunlight restored!');
        } else if (res.type === 'crank_dynamo') {
          if (horizon) horizon.spawnFloatingText(92, 215, '+' + (res.solar || 15) + ' Wh ⚡', '#ffe384');
          showToast('⚡ Cranked backup dynamo: +' + (res.solar || 15) + ' Wh stored in Battery Bank!');
        } else if (res.type === 'filter_water') {
          if (horizon) horizon.spawnFloatingText(510, 126, '+' + (res.water || 18) + 'L 💧', '#8ceee2');
          showToast('💧 Pumped +' + (res.water || 18) + ' L from the yard well into your rain barrel!');
        } else if (res.type === 'salvage') {
          var baseBits = [];
          if (res.timber > 0) baseBits.push('+' + res.timber + ' 🪵');
          baseBits.push('+' + res.parts + ' ⚙');
          var bonusBits = [];
          if (res.glass > 0) bonusBits.push('+' + res.glass + ' 🪟');
          if (res.solarCells > 0) bonusBits.push('+' + res.solarCells + ' ☀️');
          if (res.cells > 0) bonusBits.push('+' + res.cells + ' 🔋');
          if (res.electronics > 0) bonusBits.push('+' + res.electronics + ' 🔌');
          if (res.circuits > 0) bonusBits.push('+' + res.circuits + ' 💾');
          if (bonusBits.length > 0) {
            showToast('✨ Rare find! ' + baseBits.join(' ') + ' · Bonus: ' + bonusBits.join(' ') + '!');
          } else {
            showToast('Sorted ' + baseBits.join(' ') + (res.waste ? (' · -' + res.waste + ' waste') : '') + '!');
          }
        } else if (res.type === 'water_bay' && res.ok) {
          if (horizon) horizon.spawnBayFeedback(res.slotIdx, '💧 Watered!', '#8ceee2');
        } else if (res.type === 'harvest_bay' && res.result) {
          var hr = res.result;
          if (horizon) horizon.spawnBayFeedback(res.slotIdx, '+' + (hr.cropAmount || 0) + ' ' + hr.crop.icon, '#ffe384');
          var hParts = ['+' + (hr.cropAmount || 0) + ' ' + hr.crop.icon];
          if (hr.trust > 0) hParts.push('+' + fmtNum(hr.trust) + '♡');
          if (hr.scrub > 0) hParts.push('-' + fmtNum(hr.scrub) + ' CO₂');
          showToast('Harvested ' + hr.crop.name + ': ' + hParts.join(' '));
        } else if (res.type === 'water_all' && res.count > 0) {
          showToast('💧 Watered ' + res.count + ' thirsty bays!');
        } else if (res.type === 'harvest_all' && res.count > 0) {
          showToast('🌿 Harvested ' + res.count + ' ripe bays!');
        }
        updateNumbers();
      },
      onCareMoment: function (info) {
        if (!info || !info.moment) return;
        if (info.auto) {
          if (horizon && info.moment.canvasPos) {
            horizon.spawnFloatingText(info.moment.canvasPos.x, info.moment.canvasPos.y - 10, '🤖 ' + info.moment.icon + ' Lumen handled!', '#9ef5cb');
          }
          showToast('🤖 Lumen handled ' + info.moment.title + ': ' + info.summary);
        }
        updateNumbers();
      },
      onNewDay: function (weather) {
        if (!weather) return;
        showToast('🌅 Day ' + weather.dayNumber + ' · ' + weather.weatherIcon + ' ' + weather.label + ' — ' + weather.tip);
        updateNumbers();
      },
      onModelTrained: function (info) {
        if (!info || !info.model) return;
        Sunseed.audio.playSunbeam();
        showToast('🧠 ' + info.model.name + ' +' + info.xp + ' XP' + (info.leveled ? (' → Lv.' + info.lv + '!') : ''));
        updateNumbers();
      },
      onModelLevelUp: function (def, lv) {
        Sunseed.audio.playComplete();
        renderJournal();
        showToast('✨ ' + def.name + ' reached Lv.' + lv + ' (' + def.effectPerLv + ')!');
      },
      onSoftwareShipped: function (info) {
        if (!info || !info.spec) return;
        lastCodingSpecsSig = '';
        lastClusterWorkersSig = '';
        Sunseed.audio.playComplete();
        var loadMsg = info.spec.kind === 'worker'
          ? (info.autoLoaded ? ' · Loaded in RAM!' : ' · Installed (free RAM to load)')
          : ' · Flashed (0 GB firmware)!';
        showToast('✅ Shipped ' + info.spec.name + loadMsg);
        renderJournal();
        updateNumbers();
      },
      onLowBattEco: function (entered) {
        Sunseed.audio.playScrub();
        showToast(entered
          ? '🔋 Battery hit 20% — Auto Power-Saving ON (AI & models resting at 0W until 35%).'
          : '☀ Battery back to 35% — Auto Power-Saving OFF, Lumen systems back online!');
        updateNumbers();
      },
      onHotspotScanned: function (lm) {
        if (!lm) return;
        lastUnitsSig = '';
        lastMatchChipsSig = '';
        Sunseed.audio.playSunbeam();
        if (lm.order === 1 && (engine.getState().units.mycelium_filter || 0) === 0) {
          unseenTabs.build = true;
        }
        showToast(lm.order === 1
          ? '🧪 Sample analyzed! Unlocked 🌻 Clover & Sunflower Bio-Strip in Build + site remediation plan!'
          : ('🧪 Bench analysis done for ' + lm.name + ' (+40% cleanup · match ' + lm.matchModelLabel + ' for ×1.8)!'));
        renderJournal();
        updateNumbers();
      },
      onSiteStepComplete: function (info) {
        if (!info || !info.landmark) return;
        lastSetupStepsSig = '';
        lastBezelPipsSig = '';
        Sunseed.audio.playComplete();
        showToast(info.setupComplete
          ? ('🌿 Installed ' + info.step.label + ' — ' + info.landmark.name + ' is now actively healing!')
          : ('🛠 Installed ' + info.step.label + ' at ' + info.landmark.name + ' (+8 Eng XP)'));
        renderJournal();
        updateNumbers();
      },
      onBuildComplete: function (completedList) {
        lastBuildQueueSig = '';
        lastBotWorkshopSig = '';
        var hasTier = false;
        var hasBot = false;
        var lastItem = completedList[completedList.length - 1];
        for (var ci = 0; ci < completedList.length; ci++) {
          if (completedList[ci].kind === 'lumen_tier') hasTier = true;
          if (completedList[ci].kind === 'bot_build') hasBot = true;
        }
        if (hasTier || hasBot) {
          Sunseed.audio.playComplete();
          if (horizon) horizon.triggerUpgradeFx();
        } else {
          Sunseed.audio.playBuy();
        }
        rebuildUpgradesList();
        renderJournal();
        updateNumbers();
        if (lastItem) {
          if (lastItem.kind === 'lumen_tier') {
            showToast('✨ Completed ' + lastItem.label + ' — Lumen wants to talk!');
          } else if (lastItem.kind === 'bot_build') {
            showToast(lastItem.scope === 'community'
              ? ('🤖 Assembled ' + lastItem.label + ' — docked on porch until you deploy!')
              : ('🤖 Assembled ' + lastItem.label + ' — online in the workshop!'));
          } else if (lastItem.kind === 'bot_module') {
            showToast('🔧 Installed ' + lastItem.label + '!');
          } else {
            showToast('✅ Built ' + lastItem.label + '!');
          }
        }
      },
      onBotWelcomed: function (bot) {
        lastBotWorkshopSig = '';
        Sunseed.audio.playMilestone();
        showToast('🎉 Neighbors welcomed ' + bot.icon + ' ' + bot.name + '!');
      },
      onBotUneasy: function (line) {
        showToast('⚠ ' + line);
      },
      onAutoTend: function (kind) {
        if (horizon && kind === 'harvest') horizon.triggerArmMistFx();
      },
      onEngLevelUp: function (lv) {
        Sunseed.audio.playMilestone();
        showToast('🛠 Engineering Lv.' + lv + '! (−' + Math.min(20, (lv - 1) * 2) + '% parts · +' + Math.min(50, (lv - 1) * 5) + '% craft)');
      },
      onCoopComplete: function (res) {
        Sunseed.audio.playComplete();
        lastCoopListSig = '';
        if (res.project.unlocksPrinter) {
          lastPrinterSig = '';
          if (horizon) horizon.triggerPrintFx();
          showToast('🖨 Refurbished Elena’s Solar 3D Printer! Check the Lumen tab to start printing.');
        } else if (res.project.unlocksUnit) {
          unseenTabs.build = true;
          lastUnitsSig = '';
          rebuildUnitsList();
          var unlockedUnit = Sunseed.UNITS.find(function (u) { return u.id === res.project.unlocksUnit; });
          var uName = unlockedUnit ? unlockedUnit.name : res.project.unlocksUnit;
          if (res.project.grantsUnit) {
            if (unlockedUnit && unlockedUnit.batteryCap > 0) {
              showToast('🔋 Learned Build Recipe: ' + uName + ' (+1 built · +' + unlockedUnit.batteryCap + ' Wh)!');
            } else if (unlockedUnit && unlockedUnit.workerSlots > 0) {
              showToast('🖥 Mounted ' + uName + ' (+1 AI Worker) — build more in Build or set Idle Workers in Lumen!');
            } else {
              showToast('🔧 Learned Build Recipe: ' + uName + ' (+1 built)!');
            }
          } else {
            showToast('🔧 Learned Build Recipe: ' + uName + ' — check Build!');
          }
        } else {
          showToast('Co-Op Complete: ' + res.project.title + ' (+' + res.project.engXp + ' Eng XP)');
        }
        renderJournal();
        updateNumbers();
      },
      onPrintComplete: function (res) {
        Sunseed.audio.playComplete();
        lastPrinterSig = '';
        if (horizon) horizon.triggerPrintFx();
        renderJournal();
        updateNumbers();
        showToast('🖨 Printed ' + res.design.name + ' (+' + res.design.engXp + ' Eng XP)');
      },
      onResearchComplete: function (res) {
        Sunseed.audio.playComplete();
        if (res.kind === 'crop') {
          unseenTabs.build = true;
          rebuildUnitsList();
          var cMsg = res.item.id === 'algae'
            ? '🔬 Researched 🧪 Algae bays & Algae & Reed Bio-Basin in Build!'
            : (res.item.id === 'mycelium'
              ? '🔬 Opened 2 Shaded Mushroom Rack bays (🍄 Biochar) & unlocked the Scrubber in Build!'
              : ('🔬 Researched ' + res.item.icon + ' ' + res.item.name + '!'));
          showToast(cMsg);
        } else {
          lastUpgradesSig = '';
          rebuildUpgradesList();
          showToast('🔬 Research Complete: ' + res.item.name + '!');
        }
        renderJournal();
        updateNumbers();
      },
      onUnlockStage: function (stage) {
        Sunseed.audio.playMilestone();
        if (stage === 1) {
          unseenTabs.build = true;
          unseenTabs.lumen = true;
          showUnlockBanner(
            'Unlocked: Build, Recycling & AI Lab',
            'Sort scrap, build your first outdoor rig, or open Lumen → AI Lab to run Field Tunings & train Lumen’s Mini-Models!',
            'lumen',
            'Open AI Lab →'
          );
        } else if (stage === 2) {
          unseenTabs.lumen = true;
          if (el.gearReadyDot) el.gearReadyDot.hidden = false;
          showUnlockBanner(
            'Unlocked: Lumen → Projects & Gear',
            'Your hands-on Engineering skill opened Team Projects & Upgrade Lumen inside the Lumen tab!',
            'lumen',
            'Open Lumen →'
          );
        } else if (stage === 3) {
          unseenTabs.upgrades = true;
          showUnlockBanner(
            'Unlocked: Upgrades & Algae Blueprint',
            'Open Upgrades to research the 🧪 Algae Photobioreactor Blueprint (live CO₂ clearing) and early tech upgrades.',
            'upgrades',
            'Open Upgrades →'
          );
        } else if (stage === 4) {
          unseenTabs.lumen = true;
          unseenTabs.upgrades = true;
          showUnlockBanner(
            'New Options in Lumen & Upgrades',
            'You can now switch What Lumen Focuses On in the Lumen tab, and unlock the 🍄 Mycelium Biochar Blueprint in Upgrades.',
            'lumen',
            'Open Lumen →'
          );
        }
        updateNumbers();
      },
      onTutorialComplete: function () {
        Sunseed.audio.playComplete();
        showToast('✨ First-Day Guide complete! You & Lumen are ready to heal Smog Valley.');
        updateNumbers();
      },
      onMilestone: function () {
        Sunseed.audio.playMilestone();
        checkAndShowPendingMilestone();
        updateNumbers();
      },
      onBiomeComplete: function (biome) {
        Sunseed.audio.playComplete();
        renderJournal();
        renderAtlas();
        showToast(biome.name + ' reached 0.0% smog! ✿');
      },
      onSave: function () {
        var d = new Date();
        el.autosaveStatus.textContent = 'Saved ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
    });

    // Boot
    applySettingsUI();
    applyBiomeTheme();
    syncPrologueClass(null);
    rebuildPlanters();
    rebuildMiniModelsList();
    rebuildPerksList();
    rebuildUnitsList();
    rebuildUpgradesList();
    renderJournal();
    renderAtlas();
    updateNumbers();

    if (!engine.getState().introComplete) {
      startPrologue();
    } else {
      horizon.setIntroStage('awake');
      syncDeckMode();
      checkAndShowPendingMilestone();
      if (loadRes.offline) {
        var off = loadRes.offline;
        var st = engine.getState();
        el.offlineSummary.textContent = Sunseed.formatText(
          'While {name} rested for ' + fmtDuration(off.seconds) + ', Lumen kept quiet watch at ' + Math.round(off.efficiency * 100) + '% efficiency.',
          st.profile
        );
        var offSolarStr = (off.solar >= 0 ? '+' : '−') + fmtNum(Math.abs(off.solar)) + ' Wh';
        var offChips =
          '<div class="offline-gain-chip"><strong>' + offSolarStr + '</strong><span>⚡ Battery (Wh)</span></div>' +
          '<div class="offline-gain-chip"><strong>+' + fmtNum(off.bio) + '</strong><span>🌱 Bio</span></div>' +
          '<div class="offline-gain-chip"><strong>+' + fmtNum(off.parts) + '</strong><span>⚙ Hardware</span></div>';
        if (off.timber > 0.05) {
          offChips += '<div class="offline-gain-chip"><strong>+' + fmtNum(off.timber) + '</strong><span>🪵 Wood</span></div>';
        }
        if (off.glass > 0.05) {
          offChips += '<div class="offline-gain-chip"><strong>+' + fmtNum(off.glass) + '</strong><span>🪟 Glass</span></div>';
        }
        if (off.solarCells > 0.05) {
          offChips += '<div class="offline-gain-chip"><strong>+' + fmtNum(off.solarCells) + '</strong><span>☀️ Solar Cells</span></div>';
        }
        if (off.cells > 0.05) {
          offChips += '<div class="offline-gain-chip"><strong>+' + fmtNum(off.cells) + '</strong><span>🔋 Cells</span></div>';
        }
        if (off.electronics > 0.05) {
          offChips += '<div class="offline-gain-chip"><strong>+' + fmtNum(off.electronics) + '</strong><span>🔌 Elec</span></div>';
        }
        if (off.circuits > 0.05) {
          offChips += '<div class="offline-gain-chip"><strong>+' + fmtNum(off.circuits) + '</strong><span>💾 Circuits</span></div>';
        }
        if (off.credits > 0.05) {
          offChips += '<div class="offline-gain-chip"><strong>+' + fmtNum(off.credits) + '</strong><span>🪙 Credits</span></div>';
        }
        if (off.scrapPoolAdded >= 1) {
          offChips += '<div class="offline-gain-chip"><strong>+' + Math.round(off.scrapPoolAdded) + '%</strong><span>♻️ Scrap Pile</span></div>';
        }
        offChips +=
          '<div class="offline-gain-chip"><strong>+' + fmtNum(off.trust) + '</strong><span>♡ Trust</span></div>' +
          '<div class="offline-gain-chip"><strong>+' + fmtNum(off.scrub) + '</strong><span>Smog Cleared</span></div>';
        if (off.buildsCompleted && off.buildsCompleted.length > 0) {
          offChips += '<div class="offline-gain-chip"><strong>' + off.buildsCompleted.length + '</strong><span>🛠 Builds Done</span></div>';
        }
        el.offlineGains.innerHTML = offChips;
        el.modalOffline.hidden = false;
      }
    }

    var lastTick = Date.now();
    var saveAcc = 0;
    window.setInterval(function () {
      var now = Date.now();
      var dt = Math.min((now - lastTick) / 1000, 1.0);
      lastTick = now;
      moodTick += dt;
      saveAcc += dt;
      if (engine.getState().introComplete) engine.tick(dt);
      updateNumbers();
      if (saveAcc >= 10) { saveAcc = 0; engine.save(now); }
    }, 100);

    window.addEventListener('beforeunload', function () { engine.save(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
