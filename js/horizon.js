(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  var BIOME_ROOM_IMAGES = {
    smog_valley: 'assets/hub-blooming.png',
    rust_harbor: 'assets/hub-harbor.png',
    ash_steppe: 'assets/hub-steppe.png',
    hollow_spire: 'assets/hub-spire.png'
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function createHorizon(canvas, options) {
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    var opts = options || {};

    var W = 640;
    var H = 360;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    var time = 0;
    var lastFrame = 0;
    var rafId = null;
    var hoverTarget = null;
    var sceneImageSrc = null;
    var introStage = 'awake'; // 'sleeping' | 'waking' | 'awake'

    var LUMEN_POS = { x: 280, y: 294, hitR: 52 };
    var MUG_POS = { x: 89, y: 294 };
    var TENDER_BOT_POS = { x: 432, y: 296 };
    var EXPLORE_SPOTS = [
      { id: 'mug', x: 112, y: 292, r: 44, label: 'Inspect mug & tools' },
      { id: 'shelf', x: 44, y: 158, r: 46, label: 'Inspect shelf blueprints' },
      { id: 'cloth', x: 280, y: 292, r: 58, label: 'Lift folded cloth' }
    ];

    var images = {};
    function loadImg(key, src) {
      if (images[key] && images[key].src.indexOf(src) >= 0) return images[key];
      var img = new Image();
      img.decoding = 'async';
      img.src = src;
      images[key] = img;
      return img;
    }

    loadImg('polluted', 'assets/hub-polluted.png');
    loadImg('assets/prologue-0.png', 'assets/prologue-0.png');
    loadImg('assets/prologue-1.png', 'assets/prologue-1.png');
    loadImg('assets/prologue-2.png', 'assets/prologue-2.png');
    Object.keys(BIOME_ROOM_IMAGES).forEach(function (bid) {
      loadImg(bid, BIOME_ROOM_IMAGES[bid]);
    });

    var motes = [];
    for (var i = 0; i < 20; i++) {
      motes.push({
        x: 112 + Math.random() * 416,
        y: 36 + Math.random() * 230,
        phase: Math.random() * Math.PI * 2,
        speed: 4 + Math.random() * 7,
        size: i % 3 === 0 ? 3 : 2
      });
    }

    var fairyLights = [
      { x: 132, y: 102 }, { x: 162, y: 82 }, { x: 196, y: 62 },
      { x: 238, y: 46 }, { x: 282, y: 36 }, { x: 326, y: 34 },
      { x: 372, y: 38 }, { x: 416, y: 48 }, { x: 454, y: 64 },
      { x: 492, y: 86 }, { x: 516, y: 108 }
    ];

    var steamPuffs = [];
    var sunbeams = [];
    var particles = [];
    var floats = [];
    var nextBeamIn = 6.5;
    var steamTimer = 0;

    function toCanvasCoords(ev) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: (ev.clientX - rect.left) * (W / rect.width),
        y: (ev.clientY - rect.top) * (H / rect.height)
      };
    }

    function spawnSunbeam() {
      if (sunbeams.length >= 2) return;
      sunbeams.push({
        x: 165 + Math.random() * 310,
        y: 78 + Math.random() * 115,
        vx: (Math.random() - 0.5) * 12,
        age: 0,
        life: 16,
        kind: Math.random() < 0.6 ? 'sun' : 'spore'
      });
      if (opts.onSunbeamChange) opts.onSunbeamChange(sunbeams.length);
    }

    function spawnBurst(x, y, color, count) {
      for (var i = 0; i < count; i++) {
        var ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
        var spd = 22 + Math.random() * 48;
        particles.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 14,
          life: 0.65 + Math.random() * 0.35,
          age: 0,
          size: Math.random() < 0.5 ? 4 : 3,
          color: color
        });
      }
    }

    function addFloatText(x, y, text, color) {
      floats.push({
        x: Math.round(x),
        y: Math.round(y),
        text: text,
        color: color || '#fff8d1',
        age: 0,
        life: 1.45
      });
    }

    // Soft folded canvas cloth hiding Lumen before you lift it inside the dim glasshouse
    function drawCanvasCloth(x, y, t, reduced) {
      var px = Math.round(x);
      var py = Math.round(y);
      // Soft shadow on workbench
      ctx.fillStyle = 'rgba(22, 18, 14, 0.42)';
      ctx.fillRect(px - 38, py + 23, 76, 8);
      ctx.fillRect(px - 34, py + 31, 68, 3);
      // Draped muted-canvas cloth mound
      ctx.fillStyle = '#332c24';
      ctx.fillRect(px - 36, py - 12, 72, 36);
      ctx.fillRect(px - 30, py - 18, 60, 10);
      ctx.fillRect(px - 22, py - 22, 44, 6);
      ctx.fillStyle = '#9a9280';
      ctx.fillRect(px - 34, py - 10, 68, 32);
      ctx.fillRect(px - 28, py - 16, 56, 10);
      ctx.fillRect(px - 20, py - 20, 40, 6);
      // Soft top highlight fold & drape lines
      ctx.fillStyle = '#bfb6a2';
      ctx.fillRect(px - 18, py - 19, 36, 4);
      ctx.fillRect(px - 26, py - 13, 24, 3);
      ctx.fillStyle = '#756e5f';
      ctx.fillRect(px - 12, py - 8, 3, 28);
      ctx.fillRect(px + 10, py - 6, 3, 26);
      ctx.fillRect(px - 32, py + 15, 64, 5);
      // Faint slow emerald standby pinprick peeking under the front fold
      var glow = reduced ? 0.55 : (0.35 + 0.55 * Math.max(0, Math.sin(t * 2.0)));
      ctx.fillStyle = 'rgba(98, 232, 174, ' + glow.toFixed(2) + ')';
      ctx.fillRect(px - 2, py + 18, 4, 3);
    }

    function drawExploreBeacon(spot, t, reduced) {
      var x = spot.x;
      var y = spot.y - 26 + (reduced ? 0 : Math.round(Math.sin(t * 3.0 + spot.x) * 2));
      var active = hoverTarget === spot.id;
      var r = active ? 8 : 6;
      ctx.save();
      ctx.fillStyle = active ? 'rgba(255, 248, 190, 0.55)' : 'rgba(255, 240, 175, 0.30)';
      ctx.fillRect(x - r - 3, y - r - 3, (r + 3) * 2, (r + 3) * 2);
      ctx.fillStyle = '#ffe987';
      ctx.fillRect(x - 1, y - r, 3, r * 2 + 1);
      ctx.fillRect(x - r, y - 1, r * 2 + 1, 3);
      ctx.fillStyle = '#fffef4';
      ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.restore();
    }

    // Crisp pixel-art compact non-humanoid Tabletop Solar Rover (matches native 64x64 portrait!)
    function drawSolarWingRover(x, y, t, p, state, reduced) {
      var isSleeping = introStage === 'sleeping' || introStage === 'explore' || !(state && (state.introComplete || introStage === 'waking' || introStage === 'awake'));
      var isWaking = introStage === 'waking' && !(state && state.introComplete);
      var mode = (state && state.lumenMode) || 'soil_model';
      var bob = (!reduced && !isSleeping) ? Math.round(Math.sin(t * 2.2) * 0.9) : 0;
      var blink = !isSleeping && !isWaking && !reduced && (t % 4.8) > 4.64;
      var happy = !isSleeping && (p >= 0.72 || hoverTarget === 'lumen');

      // Realistic top solar-deck lift height based on state & active AI Focus Mode
      var deckLift = 0;
      if (isSleeping) {
        deckLift = 0; // lowered flat against chassis roof
      } else if (isWaking) {
        deckLift = 4 + Math.round(Math.sin(t * 1.4) * 1.0);
      } else if (mode === 'sun_track') {
        deckLift = 8 + (reduced ? 0 : Math.round(Math.sin(t * 1.2) * 0.8)); // raised high toward sun
      } else if (mode === 'telemetry') {
        deckLift = 5;
      } else {
        deckLift = 6;
      }

      var px = Math.round(x);
      var py = Math.round(y + bob);

      // Workbench contact shadow
      ctx.fillStyle = 'rgba(28, 22, 18, 0.40)';
      ctx.fillRect(px - 32, Math.round(y) + 24, 64, 6);
      ctx.fillRect(px - 28, Math.round(y) + 30, 56, 3);

      ctx.save();
      ctx.translate(px, py);

      var outline = '#2d2621';
      var creamHi = '#fcf6e4';
      var cream = '#f2e8ce';
      var creamShade = '#d4c6a8';
      var brassHi = '#e8c26c';
      var brass = '#c49442';
      var brassDark = '#845c26';
      var tealDeck = '#2c7080';
      var tealHi = '#54a4ae';
      var tealDk = '#1c4a58';
      var grid = '#9ce8e0';
      var visor = '#1a3438';
      var eyeColor = isSleeping ? '#c49e54' : '#ffe384';

      // Compact dark rubber rover treads
      ctx.fillStyle = outline;
      ctx.fillRect(-26, 14, 15, 13);
      ctx.fillRect(11, 14, 15, 13);
      ctx.fillStyle = '#44403a';
      ctx.fillRect(-24, 16, 11, 9);
      ctx.fillRect(13, 16, 11, 9);
      ctx.fillStyle = '#625e56';
      ctx.fillRect(-23, 18, 9, 2);
      ctx.fillRect(14, 18, 9, 2);
      ctx.fillRect(-23, 22, 9, 2);
      ctx.fillRect(14, 22, 9, 2);

      // Boxy-cute solid cream-and-brass tabletop rover body (NO humanoid neck/arms/plant!)
      ctx.fillStyle = outline;
      ctx.fillRect(-25, -18, 50, 38);
      ctx.fillRect(-27, -14, 54, 30);
      ctx.fillStyle = cream;
      ctx.fillRect(-23, -16, 46, 34);
      ctx.fillRect(-25, -12, 50, 26);
      ctx.fillStyle = creamHi;
      ctx.fillRect(-21, -16, 42, 3);
      ctx.fillStyle = creamShade;
      ctx.fillRect(-23, 14, 46, 4);

      // Corner brass rivets
      ctx.fillStyle = brassDark;
      ctx.fillRect(-21, -12, 2, 2);
      ctx.fillRect(19, -12, 2, 2);
      ctx.fillRect(-21, 9, 2, 2);
      ctx.fillRect(19, 9, 2, 2);

      // Lower front brass bumper strip & glowing emerald heart LED
      ctx.fillStyle = brassDark;
      ctx.fillRect(-19, 10, 38, 6);
      ctx.fillStyle = brass;
      ctx.fillRect(-17, 11, 34, 4);
      ctx.fillStyle = brassHi;
      ctx.fillRect(-17, 11, 34, 1);
      ctx.fillStyle = visor;
      ctx.fillRect(-4, 11, 8, 4);
      var heartGlow = isSleeping ? 0.35 : (0.72 + 0.28 * Math.sin(t * 3.0));
      ctx.fillStyle = isSleeping ? '#54826f' : 'rgba(112, 244, 186, ' + heartGlow.toFixed(2) + ')';
      ctx.fillRect(-3, 12, 2, 2);
      ctx.fillRect(1, 12, 2, 2);
      ctx.fillRect(-1, 13, 2, 2);

      // Twin articulated brass tilt struts holding top solar-panel deck
      var deckY = -22 - deckLift;
      ctx.fillStyle = outline;
      ctx.fillRect(-14, deckY + 4, 4, -deckY - 16);
      ctx.fillRect(10, deckY + 4, 4, -deckY - 16);
      ctx.fillStyle = brass;
      ctx.fillRect(-13, deckY + 5, 2, -deckY - 18);
      ctx.fillRect(11, deckY + 5, 2, -deckY - 18);
      ctx.fillStyle = brassDark;
      ctx.fillRect(-15, -18, 6, 3);
      ctx.fillRect(9, -18, 6, 3);

      // Realistic angled top deep-teal solar-panel deck/canopy
      var topW = 28;
      var botW = 34;
      var topY = deckY - 6;
      var botY = deckY + 4;
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.moveTo(-botW, botY + 1);
      ctx.lineTo(botW, botY + 1);
      ctx.lineTo(topW + 1, topY - 1);
      ctx.lineTo(-topW - 1, topY - 1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = brass;
      ctx.beginPath();
      ctx.moveTo(-botW + 2, botY);
      ctx.lineTo(botW - 2, botY);
      ctx.lineTo(topW, topY);
      ctx.lineTo(-topW, topY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = tealDeck;
      ctx.beginPath();
      ctx.moveTo(-botW + 5, botY - 1);
      ctx.lineTo(botW - 5, botY - 1);
      ctx.lineTo(topW - 2, topY + 2);
      ctx.lineTo(-topW + 2, topY + 2);
      ctx.closePath();
      ctx.fill();

      // Sunlit upper highlight & cell grid
      ctx.fillStyle = tealHi;
      ctx.fillRect(-topW + 3, topY + 2, (topW - 3) * 2, 2);
      ctx.fillStyle = tealDk;
      ctx.fillRect(-botW + 6, botY - 3, (botW - 6) * 2, 2);
      ctx.fillStyle = grid;
      ctx.fillRect(-botW + 6, topY + 5, (botW - 6) * 2, 1);
      for (var gx = -16; gx <= 16; gx += 11) {
        ctx.fillRect(gx, topY + 2, 1, 7);
      }
      if (!isSleeping && mode === 'sun_track' && !reduced) {
        var glintX = -20 + (Math.floor(t * 24) % 36);
        ctx.fillStyle = 'rgba(255, 250, 210, 0.78)';
        ctx.fillRect(glintX, topY + 2, 4, 7);
      }

      // Small upper-right brass optical/environmental sensor lens
      ctx.fillStyle = outline;
      ctx.fillRect(12, -18, 9, 6);
      ctx.fillStyle = brass;
      ctx.fillRect(13, -17, 7, 4);
      ctx.fillStyle = visor;
      ctx.fillRect(15, -17, 4, 4);
      ctx.fillStyle = '#92ede6';
      ctx.fillRect(16, -16, 2, 2);

      // Large curved dark-teal pixel LED face screen
      ctx.fillStyle = brassDark;
      ctx.fillRect(-18, -11, 36, 20);
      ctx.fillStyle = visor;
      ctx.fillRect(-16, -9, 32, 16);
      ctx.fillStyle = '#2e565c';
      ctx.fillRect(-14, -7, 8, 2);

      // Eyes
      ctx.fillStyle = eyeColor;
      if (isSleeping || blink) {
        ctx.fillRect(-11, 0, 7, 2);
        ctx.fillRect(4, 0, 7, 2);
      } else if (happy) {
        ctx.fillRect(-11, 0, 2, 2);
        ctx.fillRect(-9, -2, 3, 2);
        ctx.fillRect(-6, 0, 2, 2);
        ctx.fillRect(4, 0, 2, 2);
        ctx.fillRect(6, -2, 3, 2);
        ctx.fillRect(9, 0, 2, 2);
      } else {
        ctx.fillRect(-10, -4, 5, 7);
        ctx.fillRect(5, -4, 5, 7);
        ctx.fillStyle = '#fffdf0';
        ctx.fillRect(-9, -3, 2, 2);
        ctx.fillRect(6, -3, 2, 2);
      }

      if (!isSleeping) {
        ctx.fillStyle = '#e88e7e';
        ctx.fillRect(-14, 3, 4, 2);
        ctx.fillRect(10, 3, 4, 2);
      }

      // Active AI Focus Mode visual cue
      if (!isSleeping && !isWaking && !reduced) {
        if (mode === 'soil_model') {
          ctx.fillStyle = '#8b6a4b';
          ctx.fillRect(32, 20, 16, 5);
          ctx.fillStyle = '#5c4b39';
          ctx.fillRect(34, 18, 12, 3);
          var scanAlpha = 0.16 + 0.12 * Math.sin(t * 4.2);
          ctx.fillStyle = 'rgba(116, 232, 168, ' + scanAlpha.toFixed(2) + ')';
          ctx.beginPath();
          ctx.moveTo(17, -15);
          ctx.lineTo(33, 18);
          ctx.lineTo(47, 18);
          ctx.closePath();
          ctx.fill();
        } else if (mode === 'telemetry') {
          var ring = (t * 0.7) % 1;
          var rR = 12 + ring * 26;
          ctx.strokeStyle = 'rgba(255, 226, 138, ' + ((1 - ring) * 0.55).toFixed(2) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, topY - 4, rR, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        }
      }

      // Floating pixel chat cue when hovered or unread chat waiting
      var hasUnread = Boolean(opts.hasUnreadChat && opts.hasUnreadChat());
      if (!isSleeping && !isWaking && (hoverTarget === 'lumen' || hasUnread)) {
        var bx = 30;
        var by = topY - 12 + (reduced ? 0 : Math.round(Math.sin(t * 3.8) * 1.4));
        ctx.fillStyle = '#253c33';
        ctx.fillRect(bx - 12, by - 10, 24, 16);
        ctx.fillRect(bx - 10, by + 6, 4, 3);
        ctx.fillStyle = '#fff8ea';
        ctx.fillRect(bx - 10, by - 8, 20, 12);
        ctx.fillRect(bx - 8, by + 4, 2, 2);
        if (hoverTarget === 'lumen') {
          ctx.fillStyle = '#e06c7a';
          ctx.fillRect(bx - 4, by - 5, 3, 3);
          ctx.fillRect(bx + 1, by - 5, 3, 3);
          ctx.fillRect(bx - 3, by - 2, 6, 2);
          ctx.fillRect(bx - 1, by, 2, 1);
        } else {
          ctx.fillStyle = '#2e8459';
          ctx.fillRect(bx - 6, by - 3, 2, 2);
          ctx.fillRect(bx - 1, by - 3, 2, 2);
          ctx.fillRect(bx + 4, by - 3, 2, 2);
        }
      }

      ctx.restore();
    }

    // Tiny community-welcomed Dew-Drop Tender Bot tending the pots on the right!
    function drawTenderMiniBot(x, y, t, reduced) {
      var px = Math.round(x + (reduced ? 0 : Math.sin(t * 0.9) * 5));
      var py = Math.round(y);
      ctx.fillStyle = 'rgba(28, 22, 18, 0.32)';
      ctx.fillRect(px - 14, py + 12, 28, 4);

      // Tiny treaded body
      ctx.fillStyle = '#2c2520';
      ctx.fillRect(px - 10, py + 4, 7, 8);
      ctx.fillRect(px + 3, py + 4, 7, 8);
      ctx.fillStyle = '#2d2621';
      ctx.fillRect(px - 11, py - 9, 22, 15);
      ctx.fillStyle = '#eef2df';
      ctx.fillRect(px - 9, py - 7, 18, 11);
      // Tiny clover sticker painted by kids!
      ctx.fillStyle = '#5eb86c';
      ctx.fillRect(px + 4, py - 3, 3, 3);
      // Mini solar roof hat
      ctx.fillStyle = '#296c7a';
      ctx.fillRect(px - 12, py - 12, 24, 4);
      // Cute dark screen with glowing dots
      ctx.fillStyle = '#182f33';
      ctx.fillRect(px - 7, py - 5, 10, 6);
      ctx.fillStyle = '#ffe384';
      ctx.fillRect(px - 5, py - 3, 2, 2);
      ctx.fillRect(px - 1, py - 3, 2, 2);

      // Tiny dew mist puff every few seconds
      if (!reduced && (t % 3.4) < 0.7) {
        var mr = Math.round((t % 3.4) * 14);
        ctx.fillStyle = 'rgba(182, 244, 240, 0.75)';
        ctx.fillRect(px + 12 + mr, py - 10 - Math.round(mr * 0.3), 3, 3);
        ctx.fillRect(px + 15 + mr, py - 6, 2, 2);
      }
    }

    function drawPixelSunbeam(sb, t, reduced) {
      var fade = sb.age < 0.7 ? sb.age / 0.7 : (sb.life - sb.age < 1.2 ? (sb.life - sb.age) / 1.2 : 1);
      var x = Math.round(sb.x);
      var y = Math.round(sb.y);
      var pulse = reduced ? 0 : Math.round(Math.sin(t * 4.5) * 1.5);
      var r = 8 + pulse;

      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = sb.kind === 'sun' ? 'rgba(255, 241, 150, 0.34)' : 'rgba(155, 245, 190, 0.34)';
      ctx.fillRect(x - r - 4, y - r - 4, (r + 4) * 2, (r + 4) * 2);
      ctx.fillStyle = sb.kind === 'sun' ? '#ffe878' : '#96f0b3';
      ctx.fillRect(x - 2, y - r, 4, r * 2);
      ctx.fillRect(x - r, y - 2, r * 2, 4);
      ctx.fillRect(x - 4, y - 4, 8, 8);
      ctx.fillStyle = '#fffdf0';
      ctx.fillRect(x - 2, y - 2, 4, 4);
      ctx.restore();
    }

    function draw(dt, state) {
      var reduced = Boolean(state && state.settings && state.settings.reducedMotion);
      var biome = Sunseed.getBiome(state ? state.biomeIndex : 0);
      var goal = Sunseed.getBiomeGoal(state ? state.biomeIndex : 0, state ? state.season : 1);
      var p = state ? clamp(state.scrubbed / goal, 0, 1) : 0;

      time += dt;
      ctx.imageSmoothingEnabled = false;

      // Storyboard / Postcard full-frame image override
      if (sceneImageSrc) {
        var sImg = loadImg(sceneImageSrc, sceneImageSrc);
        ctx.fillStyle = '#2c3d35';
        ctx.fillRect(0, 0, W, H);
        if (sImg && sImg.complete && sImg.naturalWidth > 0) {
          ctx.drawImage(sImg, 0, 0, W, H);
        }
        return;
      }

      ctx.fillStyle = '#4e5850';
      ctx.fillRect(0, 0, W, H);

      var pollImg = images.polluted;
      if (pollImg && pollImg.complete && pollImg.naturalWidth > 0) {
        ctx.drawImage(pollImg, 0, 0, W, H);
      }

      var bloomImg = images[biome.id] || images.smog_valley;
      if (bloomImg && bloomImg.complete && bloomImg.naturalWidth > 0 && p > 0) {
        ctx.save();
        ctx.globalAlpha = clamp(p * 1.05, 0, 1);
        ctx.drawImage(bloomImg, 0, 0, W, H);
        ctx.restore();
      }

      // Soft slanted golden sunbeam through arched window
      var sunAlpha = (introStage === 'sleeping' || introStage === 'explore') ? 0.03 : (introStage === 'waking' ? 0.14 : (0.05 + 0.09 * p));
      ctx.save();
      ctx.fillStyle = 'rgba(255, 244, 188, ' + sunAlpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(220, 26);
      ctx.lineTo(318, 26);
      ctx.lineTo(410, 310);
      ctx.lineTo(240, 310);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Twinkling warm golden fairy lights along window arch
      if (!reduced && (p > 0.1 || (state && state.introComplete))) {
        var lo = clamp(0.35 + p * 0.65, 0.35, 1);
        for (var fl = 0; fl < fairyLights.length; fl++) {
          var lgt = fairyLights[fl];
          var tw = 0.55 + 0.45 * Math.sin(time * 2.1 + fl * 1.3);
          ctx.fillStyle = 'rgba(255, 224, 128, ' + (lo * tw).toFixed(2) + ')';
          ctx.fillRect(lgt.x - 2, lgt.y - 2, 5, 5);
          ctx.fillStyle = 'rgba(255, 252, 220, ' + (lo * tw).toFixed(2) + ')';
          ctx.fillRect(lgt.x - 1, lgt.y - 1, 2, 2);
        }
      }

      // Rising steam from chipped mug
      if (state && state.introComplete && !reduced) {
        steamTimer += dt;
        if (steamTimer > 0.55) {
          steamTimer = 0;
          steamPuffs.push({ x: MUG_POS.x + (Math.random() - 0.5) * 6, y: MUG_POS.y - 4, age: 0, life: 2.2 });
        }
      }
      for (var si = steamPuffs.length - 1; si >= 0; si--) {
        var sp = steamPuffs[si];
        sp.age += dt;
        if (sp.age >= sp.life) { steamPuffs.splice(si, 1); continue; }
        sp.y -= 10 * dt;
        sp.x += Math.sin(time * 2 + si) * 4 * dt;
        ctx.fillStyle = 'rgba(255, 252, 240, ' + ((1 - sp.age / sp.life) * 0.55).toFixed(2) + ')';
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 3, 3);
      }

      // Drifting sunlit motes
      if (!reduced) {
        for (var m = 0; m < motes.length; m++) {
          var mt = motes[m];
          var mx = Math.round(mt.x + Math.sin(time * 0.45 + mt.phase) * 14);
          var my = Math.round(((mt.y - time * mt.speed) % 240 + 240) % 240 + 30);
          var ma = (0.28 + 0.48 * p) * (0.5 + 0.5 * Math.sin(time * 2 + mt.phase));
          ctx.fillStyle = p > 0.5 ? 'rgba(255, 246, 174, ' + ma.toFixed(2) + ')' : 'rgba(245, 232, 198, ' + ma.toFixed(2) + ')';
          ctx.fillRect(mx, my, mt.size, mt.size);
        }
      }

      // Hidden under folded canvas cloth during dim glasshouse intro, otherwise live rover!
      if (introStage === 'explore' || introStage === 'sleeping') {
        drawCanvasCloth(LUMEN_POS.x, LUMEN_POS.y, time, reduced);
        if (introStage === 'explore') {
          for (var es = 0; es < EXPLORE_SPOTS.length; es++) {
            drawExploreBeacon(EXPLORE_SPOTS[es], time, reduced);
          }
        }
      } else {
        drawSolarWingRover(LUMEN_POS.x, LUMEN_POS.y, time, p, state, reduced);
      }

      // Community-welcomed Dew-Drop Tender Bot joins the right side of the workbench!
      if (state && state.units && (state.units.lumen_sensor || 0) >= 1) {
        drawTenderMiniBot(TENDER_BOT_POS.x, TENDER_BOT_POS.y, time, reduced);
      }

      // Drifting clickable sunbeams
      if (state && state.introComplete) {
        nextBeamIn -= dt;
        if (nextBeamIn <= 0) {
          spawnSunbeam();
          nextBeamIn = 18 + Math.random() * 14;
        }
      }
      for (var s = sunbeams.length - 1; s >= 0; s--) {
        var sb = sunbeams[s];
        sb.age += dt;
        if (!reduced) {
          sb.x += sb.vx * dt;
          sb.y += Math.sin(time * 1.4 + s) * 6 * dt;
        }
        if (sb.x < 130 || sb.x > 510) sb.vx *= -1;
        if (sb.age >= sb.life) {
          sunbeams.splice(s, 1);
          if (opts.onSunbeamChange) opts.onSunbeamChange(sunbeams.length);
          continue;
        }
        drawPixelSunbeam(sb, time, reduced);
      }

      // Burst particles
      for (var pt = particles.length - 1; pt >= 0; pt--) {
        var par = particles[pt];
        par.age += dt;
        if (par.age >= par.life) { particles.splice(pt, 1); continue; }
        par.x += par.vx * dt;
        par.y += par.vy * dt;
        par.vy += 46 * dt;
        ctx.save();
        ctx.globalAlpha = 1 - par.age / par.life;
        ctx.fillStyle = par.color;
        ctx.fillRect(Math.round(par.x), Math.round(par.y), par.size, par.size);
        ctx.restore();
      }

      // Floating gain text
      for (var fv = floats.length - 1; fv >= 0; fv--) {
        var ft = floats[fv];
        ft.age += dt;
        if (ft.age >= ft.life) { floats.splice(fv, 1); continue; }
        ft.y -= 26 * dt;
        ctx.save();
        ctx.globalAlpha = 1 - ft.age / ft.life;
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#1f2e26';
        ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
        ctx.restore();
      }
    }

    function updateHover(ev) {
      if (sceneImageSrc) {
        hoverTarget = null;
        canvas.style.cursor = 'default';
        return;
      }
      var pt = toCanvasCoords(ev);
      var prev = hoverTarget;
      hoverTarget = null;
      if (introStage === 'explore') {
        for (var e = 0; e < EXPLORE_SPOTS.length; e++) {
          var es = EXPLORE_SPOTS[e];
          var edx = pt.x - es.x, edy = pt.y - es.y;
          if (edx * edx + edy * edy <= es.r * es.r) { hoverTarget = es.id; break; }
        }
        if (hoverTarget !== prev && opts.onHoverChange) opts.onHoverChange(hoverTarget);
        canvas.style.cursor = hoverTarget ? 'pointer' : 'default';
        return;
      }
      for (var i = sunbeams.length - 1; i >= 0; i--) {
        var sb = sunbeams[i];
        var dx = pt.x - sb.x, dy = pt.y - sb.y;
        if (dx * dx + dy * dy <= 28 * 28) { hoverTarget = 'sunbeam'; break; }
      }
      if (!hoverTarget) {
        var ldx = pt.x - LUMEN_POS.x, ldy = pt.y - LUMEN_POS.y;
        if (ldx * ldx + ldy * ldy <= LUMEN_POS.hitR * LUMEN_POS.hitR) hoverTarget = 'lumen';
      }
      if (hoverTarget !== prev && opts.onHoverChange) opts.onHoverChange(hoverTarget);
      canvas.style.cursor = hoverTarget ? 'pointer' : 'crosshair';
    }

    function handleClick(ev) {
      if (sceneImageSrc) return;
      var state = opts.getState ? opts.getState() : null;
      var pt = toCanvasCoords(ev);

      if (introStage === 'explore') {
        for (var e = 0; e < EXPLORE_SPOTS.length; e++) {
          var es = EXPLORE_SPOTS[e];
          var edx = pt.x - es.x, edy = pt.y - es.y;
          if (edx * edx + edy * edy <= es.r * es.r) {
            spawnBurst(es.x, es.y - 12, '#ffe89c', 10);
            if (opts.onIntroInspect) opts.onIntroInspect(es.id);
            return;
          }
        }
        return;
      }

      for (var i = sunbeams.length - 1; i >= 0; i--) {
        var sb = sunbeams[i];
        var dx = pt.x - sb.x, dy = pt.y - sb.y;
        if (dx * dx + dy * dy <= 30 * 30) {
          sunbeams.splice(i, 1);
          if (opts.onSunbeamChange) opts.onSunbeamChange(sunbeams.length);
          spawnBurst(sb.x, sb.y, sb.kind === 'sun' ? '#ffe878' : '#96f0b3', 14);
          var label = opts.onSunbeamClick ? opts.onSunbeamClick() : '+Sunbeam!';
          addFloatText(sb.x, sb.y - 8, label || '+Sunbeam!', '#fff8c4');
          return;
        }
      }

      var ldx = pt.x - LUMEN_POS.x, ldy = pt.y - LUMEN_POS.y;
      if (ldx * ldx + ldy * ldy <= LUMEN_POS.hitR * LUMEN_POS.hitR) {
        spawnBurst(LUMEN_POS.x, LUMEN_POS.y - 16, '#ffe89c', 8);
        if (state && state.introComplete && opts.onLumenClick) opts.onLumenClick();
        return;
      }

      if (state && state.introComplete) {
        spawnBurst(pt.x, pt.y, '#c8f5cb', 6);
        if (opts.onCanvasTap) {
          var msg = opts.onCanvasTap();
          if (msg) addFloatText(pt.x, pt.y - 8, msg, '#f6fff0');
        }
      }
    }

    function loop(ts) {
      if (!lastFrame) lastFrame = ts;
      var dt = Math.min((ts - lastFrame) / 1000, 0.1);
      lastFrame = ts;
      draw(dt, opts.getState ? opts.getState() : null);
      rafId = window.requestAnimationFrame(loop);
    }

    canvas.addEventListener('mousemove', updateHover);
    canvas.addEventListener('mouseleave', function () {
      hoverTarget = null;
      if (opts.onHoverChange) opts.onHoverChange(null);
    });
    canvas.addEventListener('click', handleClick);
    rafId = window.requestAnimationFrame(loop);

    return {
      setSceneImage: function (src) { sceneImageSrc = src || null; },
      setIntroStage: function (stage) { introStage = stage || 'awake'; },
      triggerScrubFx: function () { spawnBurst(LUMEN_POS.x + 8, LUMEN_POS.y - 10, '#9cf0b4', 8); },
      triggerScanFx: function () { spawnBurst(LUMEN_POS.x, LUMEN_POS.y - 18, '#8be8ff', 14); },
      destroy: function () {
        if (rafId) window.cancelAnimationFrame(rafId);
        canvas.removeEventListener('mousemove', updateHover);
        canvas.removeEventListener('click', handleClick);
      }
    };
  }

  Sunseed.BIOME_ROOM_IMAGES = BIOME_ROOM_IMAGES;
  Sunseed.createHorizon = createHorizon;
})();
