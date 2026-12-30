// Sunseed Story Registry, Query Helpers & Unified Review Catalog
// Content lives in modular files under js/story/:
//   - js/story/prologue.js   (Opening 13-beat prologue, inspect spots & Era postcards)
//   - js/story/chats.js      (Workbench chats with Lumen & Elena tier reactions)
//   - js/story/milestones.js (16 multi-beat Era restoration milestone scenes)
//   - js/story/letters.js    (Elena's 4 follow-up letters, ambient notes & Lumen moods)
(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  var INTRO_ENTRIES = Sunseed.INTRO_ENTRIES || [];
  var INTRO_SCRIPT = Sunseed.INTRO_SCRIPT || [];
  var INTRO_EXPLORE_FLAVOR = Sunseed.INTRO_EXPLORE_FLAVOR || {};
  var BIOME_POSTCARDS = Sunseed.BIOME_POSTCARDS || {};
  var LUMEN_CHATS = Sunseed.LUMEN_CHATS || [];
  var MILESTONES = Sunseed.MILESTONES || [];
  var LUMEN_MOODS = Sunseed.LUMEN_MOODS || [];
  var AMBIENT_NOTES = Sunseed.AMBIENT_NOTES || [];
  var ELENA_LETTERS = Sunseed.ELENA_LETTERS || [];

  var BIOME_NAMES = {
    any: 'Universal',
    smog_valley: 'Era I · Mill Basin',
    rust_harbor: 'Era II · Creek Locks',
    ash_steppe: 'Era III · Quarry Ridge',
    hollow_spire: 'Era IV · Valley Commons'
  };

  function getMilestonesForBiome(biomeId) {
    return MILESTONES.filter(function (m) { return m.biomeId === biomeId; });
  }

  function getMilestoneById(id) {
    return MILESTONES.find(function (m) { return m.id === id; }) || null;
  }

  function getAvailableChats(biomeId, state) {
    var st = state || {};
    var tier = st.lumenTier || 0;
    var units = st.units || {};
    var coops = st.completedCoopIds || {};
    var bots = st.bots || {};
    var hasAnyBot = Object.keys(bots).some(function (k) { return Boolean(bots[k] && bots[k].built); });
    return LUMEN_CHATS.filter(function (c) {
      if (c.biome !== 'any' && c.biome !== biomeId) return false;
      if (c.reqTier && tier < c.reqTier) return false;
      if (c.reqUnit && (units[c.reqUnit] || 0) < 1) return false;
      if (c.reqCoop && !coops[c.reqCoop]) return false;
      if (c.reqPrinter && !st.printerUnlocked) return false;
      if (c.reqAnyBot && !hasAnyBot) return false;
      return true;
    });
  }

  function getNextChat(biomeId, seenChats, state) {
    var list = getAvailableChats(biomeId, state);
    var seen = seenChats || {};
    var unread = list.filter(function (c) { return !seen[c.id]; });
    unread.sort(function (a, b) { return (b.priority ? 1 : 0) - (a.priority ? 1 : 0); });
    return {
      chat: unread.length > 0 ? unread[0] : list[Math.floor(Math.random() * list.length)],
      hasUnread: unread.length > 0,
      unreadCount: unread.length
    };
  }

  function getNextUnreadLetter(state, progress) {
    if (!state || !state.introComplete) return null;
    var read = state.readLetters || {};
    for (var i = 0; i < ELENA_LETTERS.length; i++) {
      var lt = ELENA_LETTERS[i];
      if (read[lt.id]) continue;
      if (lt.checkUnlock && lt.checkUnlock(state, progress || 0)) return lt;
    }
    return null;
  }

  function getMoodLine(progress, seed, profile) {
    var bucket = LUMEN_MOODS[LUMEN_MOODS.length - 1] || { lines: [''] };
    for (var i = 0; i < LUMEN_MOODS.length; i++) {
      if (progress <= LUMEN_MOODS[i].max) {
        bucket = LUMEN_MOODS[i];
        break;
      }
    }
    var idx = Math.abs(Math.floor(seed || 0)) % bucket.lines.length;
    return Sunseed.formatText(bucket.lines[idx], profile);
  }

  function describeTuningReq(req) {
    if (!req) return 'Stage 1+ (Baseline)';
    var bits = [];
    if (req.unit) bits.push('Requires Unit: ' + req.unit + ' ≥' + (req.min || 1));
    if (req.crop) bits.push('Requires Crop: ' + req.crop);
    if (req.coop) bits.push('Requires Project: ' + req.coop);
    if (req.minStage) bits.push('Requires Stage ' + req.minStage + '+');
    if (req.minTrust) bits.push('Requires Standing ≥' + req.minTrust + ' ♡');
    if (req.nightOrDay2) bits.push('Requires Night or Day 2+');
    return bits.join(' · ');
  }

  // Unified read-only catalog for story-review.html & automated narrative audits
  function getStoryCatalog() {
    var scenes = [];

    // 1. Prologue beats + Explore inspect spots
    INTRO_SCRIPT.forEach(function (b, idx) {
      scenes.push({
        id: b.id || ('intro_' + idx),
        category: 'prologue',
        categoryLabel: 'Prologue',
        biome: 'smog_valley',
        biomeLabel: BIOME_NAMES.smog_valley,
        source: 'js/story/prologue.js',
        title: 'Beat ' + idx + ' · ' + (b.tag || 'Prologue'),
        trigger: b.inlineIdentity ? 'Opening Screen (Identity Form)' : (b.exploreMode ? 'Interactive Glasshouse Inspect' : 'Opening Sequence'),
        sceneImage: b.sceneImage || null,
        beats: [{
          speaker: b.speaker || 'Narrator',
          portrait: b.portrait || 'note',
          text: b.text || '',
          letter: b.letter || null
        }],
        choices: (b.choices || []).map(function (ch) {
          var rawReply = Array.isArray(ch.reply) ? ch.reply : (ch.reply ? [ch.reply] : []);
          return {
            label: ch.label,
            reply: rawReply.map(function (r) {
              return { speaker: r.speaker || 'Lumen', portrait: r.portrait || 'happy', text: r.text || '' };
            }),
            journal: ch.journal || null
          };
        })
      });
    });

    Object.keys(INTRO_EXPLORE_FLAVOR).forEach(function (k) {
      var fl = INTRO_EXPLORE_FLAVOR[k];
      scenes.push({
        id: 'explore_' + k,
        category: 'prologue',
        categoryLabel: 'Prologue',
        biome: 'smog_valley',
        biomeLabel: BIOME_NAMES.smog_valley,
        source: 'js/story/prologue.js',
        title: 'Explore Spot · ' + (fl.speaker || k),
        trigger: 'Beat 8 Optional Click (' + k + ')',
        beats: [{ speaker: fl.speaker, portrait: fl.portrait || 'note', text: fl.text }],
        choices: []
      });
    });

    // 2. Workbench Chats
    LUMEN_CHATS.forEach(function (c) {
      var trig = [];
      if (c.reqTier) trig.push('Lumen Tier ' + c.reqTier + '+');
      if (c.reqUnit) trig.push('Unit: ' + c.reqUnit);
      if (c.reqCoop) trig.push('Project: ' + c.reqCoop);
      if (c.reqPrinter) trig.push('3D Printer Refurbished');
      if (c.reqAnyBot) trig.push('First Workshop Bot Assembled');
      if (c.priority) trig.push('Priority');
      trig.push(BIOME_NAMES[c.biome] || c.biome || 'Universal');
      scenes.push({
        id: c.id,
        category: 'chats',
        categoryLabel: 'Workbench Chat',
        biome: c.biome || 'any',
        biomeLabel: BIOME_NAMES[c.biome] || c.biome || 'Universal',
        source: 'js/story/chats.js',
        title: c.title,
        trigger: trig.join(' · '),
        beats: c.beats || [],
        choices: (c.choices || []).map(function (ch) {
          return {
            label: ch.label,
            reply: ch.reply || [],
            journal: ch.journal || null,
            reward: ch.reward || null
          };
        })
      });
    });

    // 3. Elena's Follow-Up Letters
    var letterTriggers = {
      elena_coast_cabin: 'Lumen Tier 1 OR 6% Smog Cleared',
      elena_printer_paper: '3D Printer Refurbished OR Lumen Tier 2',
      elena_sunflowers_culvert: '100% Era Cleared OR Journey >= 1',
      elena_spare_boots: 'Lumen Tier 3 OR Era II+ OR Season 2+'
    };
    ELENA_LETTERS.forEach(function (lt) {
      scenes.push({
        id: lt.id,
        category: 'letters',
        categoryLabel: 'Elena’s Letter',
        biome: 'any',
        biomeLabel: 'Universal',
        source: 'js/story/letters.js',
        title: lt.title,
        trigger: letterTriggers[lt.id] || 'Milestone Letter',
        beats: [
          { speaker: 'Elena’s Letter', portrait: 'note', text: lt.postmark || '', letter: lt.letter },
          { speaker: 'Lumen', portrait: 'happy', text: lt.lumenReply || '' }
        ],
        choices: [],
        journal: lt.journal || null,
        reward: lt.reward || null
      });
    });

    // 4. Era Milestones
    MILESTONES.forEach(function (m) {
      scenes.push({
        id: m.id,
        category: 'milestones',
        categoryLabel: 'Era Milestone',
        biome: m.biomeId || 'smog_valley',
        biomeLabel: BIOME_NAMES[m.biomeId] || m.biomeId,
        source: 'js/story/milestones.js',
        title: m.title,
        trigger: (BIOME_NAMES[m.biomeId] || m.biomeId) + ' · ' + Math.round((m.threshold || 0) * 100) + '% Cleared',
        beats: m.beats || [],
        choices: (m.choices || []).map(function (ch) {
          return {
            label: ch.label,
            reply: ch.after || [],
            journal: ch.journal || null,
            reward: ch.reward || null
          };
        })
      });
    });

    // 5. Era Postcards
    Object.keys(BIOME_POSTCARDS).forEach(function (bid) {
      var pc = BIOME_POSTCARDS[bid];
      scenes.push({
        id: 'postcard_' + bid,
        category: 'postcards',
        categoryLabel: 'Era Postcard',
        biome: bid,
        biomeLabel: BIOME_NAMES[bid] || bid,
        source: 'js/story/prologue.js',
        title: pc.title,
        trigger: 'Entering ' + (pc.speaker || bid),
        sceneImage: pc.image || null,
        beats: [{ speaker: pc.speaker, portrait: 'note', text: pc.text }],
        choices: []
      });
    });

    // 6. Field Tunings (from js/data.js)
    (Sunseed.FIELD_TUNINGS || Sunseed.CODESIGN_SPRINTS || []).forEach(function (ft) {
      scenes.push({
        id: ft.id,
        category: 'tunings',
        categoryLabel: 'Field Tuning',
        biome: 'any',
        biomeLabel: 'Universal',
        source: 'js/data.js',
        title: ft.title,
        trigger: describeTuningReq(ft.requires),
        beats: [{ speaker: 'Lumen · AI Lab', portrait: 'neutral', text: ft.prompt }],
        choices: (ft.choices || []).map(function (ch) {
          return {
            label: ch.label,
            sharpEye: Boolean(ch.sharpEye),
            trustDelta: ch.trustDelta || 0,
            boostLabel: ch.boostLabel || '',
            reply: [{ speaker: 'Outcome', portrait: ch.sharpEye ? 'happy' : 'neutral', text: ch.reply }],
            reward: ch.bonusReward || null
          };
        })
      });
    });

    // 6b. Elena's Software Designs & Agentic Coding Reviews (from js/data.js)
    (Sunseed.ELENA_SOFTWARE_SPECS || []).forEach(function (sp) {
      var swBeats = [];
      if (sp.elenaNote) {
        swBeats.push({ speaker: 'Elena’s Margin Note', portrait: 'note', text: sp.elenaNote });
      }
      swBeats.push({ speaker: 'Debug Check · Lumen', portrait: 'shy', text: sp.reviewPrompt || '' });
      scenes.push({
        id: sp.id,
        category: 'tunings',
        categoryLabel: 'Software Design',
        biome: 'any',
        biomeLabel: 'Universal',
        source: 'js/data.js',
        title: (sp.icon ? sp.icon + ' ' : '') + sp.name,
        trigger: (sp.codeRamGb || 2) + ' GB RAM · ' + (sp.kind === 'worker' ? ('Installs ' + sp.workerRamGb + ' GB Worker') : '0 GB Firmware'),
        beats: swBeats,
        choices: (sp.choices || []).map(function (ch) {
          return {
            label: ch.label,
            sharpEye: Boolean(ch.cleanCommit),
            boostLabel: ch.bonusLabel || '',
            reply: [{ speaker: 'Lumen', portrait: ch.cleanCommit ? 'happy' : 'neutral', text: ch.reply || '' }]
          };
        }),
        rewardText: sp.effectSummary || null
      });
    });

    // 7. Team Projects (from js/data.js)
    var coops = (Sunseed.COOP_PROJECTS || []).slice();
    if (Sunseed.COOP_DAILY_FAVOR) coops.push(Sunseed.COOP_DAILY_FAVOR);
    coops.forEach(function (cp) {
      var beats = [
        { speaker: cp.badge || 'Team Project', portrait: 'neighbor', text: cp.prompt }
      ];
      if (cp.elenaSketch) {
        beats.push({ speaker: 'Elena’s Margin Note', portrait: 'note', text: cp.elenaSketch });
      }
      if (cp.lumenFinding) {
        beats.push({ speaker: 'Lumen', portrait: 'happy', text: cp.lumenFinding });
      }
      var reqBits = [];
      if (cp.minEng) reqBits.push('Eng Lv.' + cp.minEng);
      if (cp.minTier) reqBits.push('Lumen Tier ' + cp.minTier);
      if (cp.reqCrop) reqBits.push('Crop: ' + cp.reqCrop);
      scenes.push({
        id: cp.id,
        category: 'projects',
        categoryLabel: 'Team Project',
        biome: 'any',
        biomeLabel: 'Universal',
        source: 'js/data.js',
        title: cp.title,
        trigger: reqBits.length > 0 ? reqBits.join(' · ') : 'Repeatable Favor',
        beats: beats,
        choices: [],
        journal: cp.journal || null,
        rewardText: cp.rewardText || null
      });
    });

    // 7b. Valley Hotspot Landmarks & Elena's Mission Chapters (from js/data.js)
    (Sunseed.VALLEY_LANDMARKS || []).forEach(function (lm) {
      var setupDesc = (lm.setupSteps || []).map(function (s) { return s.label; }).join(' + ');
      scenes.push({
        id: lm.id,
        category: 'postcards',
        categoryLabel: 'Valley Landmark',
        biome: lm.biomeId || 'smog_valley',
        biomeLabel: BIOME_NAMES[lm.biomeId] || 'Universal',
        source: 'js/data.js',
        title: (lm.icon ? lm.icon + ' ' : '') + lm.name + ' (Site #' + lm.order + ')',
        trigger: 'Goal: ' + lm.goal + ' · Setup: ' + setupDesc + ' · AI: ' + lm.matchModelLabel,
        beats: [
          { speaker: 'Site Pollution', portrait: 'note', text: lm.pollutionNote },
          { speaker: 'Lumen Analysis', portrait: 'neutral', text: lm.scanNote },
          { speaker: 'Restored', portrait: 'happy', text: lm.celebrate }
        ],
        choices: [],
        rewardText: lm.perkLabel
      });
    });

    // 8. Ambient Notes & Lumen Moods
    AMBIENT_NOTES.forEach(function (an) {
      scenes.push({
        id: an.id,
        category: 'ambient',
        categoryLabel: 'Ambient Note',
        biome: an.biomeId || 'any',
        biomeLabel: BIOME_NAMES[an.biomeId] || 'Universal',
        source: 'js/story/letters.js',
        title: (an.speaker || 'Note') + ' · ' + Math.round((an.at || 0) * 100) + '%',
        trigger: (BIOME_NAMES[an.biomeId] || an.biomeId) + ' · ' + Math.round((an.at || 0) * 100) + '% Cleared',
        beats: [{ speaker: an.speaker, portrait: an.role === 'lumen' ? 'neutral' : 'note', text: an.text }],
        choices: []
      });
    });

    LUMEN_MOODS.forEach(function (bucket, idx) {
      scenes.push({
        id: 'mood_bucket_' + idx,
        category: 'ambient',
        categoryLabel: 'Lumen Moods',
        biome: 'any',
        biomeLabel: 'Universal',
        source: 'js/story/letters.js',
        title: 'Lumen Hover Lines (≤' + Math.round(Math.min(1, bucket.max) * 100) + '% Cleared)',
        trigger: 'Lumen Hover Tooltip',
        beats: (bucket.lines || []).map(function (line) {
          return { speaker: 'Lumen', portrait: 'neutral', text: line };
        }),
        choices: []
      });
    });

    var locks = Sunseed.STORY_LOCKS || {};
    scenes.forEach(function (sc) {
      sc.locked = Boolean(locks[sc.id]);
      sc.lockNote = locks[sc.id] || '';
    });

    return scenes;
  }

  Sunseed.INTRO_ENTRIES = INTRO_ENTRIES;
  Sunseed.INTRO_SCRIPT = INTRO_SCRIPT;
  Sunseed.INTRO_EXPLORE_FLAVOR = INTRO_EXPLORE_FLAVOR;
  Sunseed.BIOME_POSTCARDS = BIOME_POSTCARDS;
  Sunseed.LUMEN_CHATS = LUMEN_CHATS;
  Sunseed.ELENA_LETTERS = ELENA_LETTERS;
  Sunseed.MILESTONES = MILESTONES;
  Sunseed.LUMEN_MOODS = LUMEN_MOODS;
  Sunseed.AMBIENT_NOTES = AMBIENT_NOTES;
  Sunseed.getMilestonesForBiome = getMilestonesForBiome;
  Sunseed.getMilestoneById = getMilestoneById;
  Sunseed.getAvailableChats = getAvailableChats;
  Sunseed.getNextChat = getNextChat;
  Sunseed.getNextUnreadLetter = getNextUnreadLetter;
  Sunseed.getMoodLine = getMoodLine;
  Sunseed.getStoryCatalog = getStoryCatalog;
})();
