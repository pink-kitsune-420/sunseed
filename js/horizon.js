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

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(hexA, hexB, t) {
    var k = clamp(t, 0, 1);
    var a = parseInt(hexA.slice(1), 16);
    var b = parseInt(hexB.slice(1), 16);
    var r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, k));
    var g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, k));
    var bl = Math.round(lerp(a & 255, b & 255, k));
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  function createHorizon(canvas, options) {
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    var opts = options || {};

    // Native 640x360 modern HD pixel-art layer stack over painted hub-*.png backdrops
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
    var introStage = 'awake'; // 'sleeping' | 'explore' | 'waking' | 'awake'
    var armMistTimer = 0;

    // Verified zero-overlap 640x360 landmarks aligned to assets/hub-blooming.png
    // (sill: y=228..235, under-sill wall: y=236..265, floor: y=266..289, workbench: y=290..336)
    var BAY_CENTERS = [148, 217, 286, 355, 424, 493];
    var LUMEN_POS = { x: 280, y: 306 };
    var LUMEN_RECT = { x: 246, y: 268, w: 68, h: 68 };
    var BATTERY_POS = { x: 200, y: 306 };
    var BATTERY_RECT = { x: 180, y: 282, w: 40, h: 48 };
    var TOOLS_RECT = { x: 102, y: 284, w: 76, h: 48 };
    var MUG_POS = { x: 89, y: 294 };
    var TENDER_POS = { x: 428, y: 308 };
    var PRINTER_POS = { x: 564, y: 290 };
    var PRINTER_RECT = { x: 534, y: 266, w: 60, h: 64 };
    var LADDER_RECT = { x: 548, y: 92, w: 78, h: 170 };
    var SHELF_RECT = { x: 4, y: 64, w: 84, h: 182 };
    var WINDOW_RECT = { x: 120, y: 24, w: 400, h: 152 };
    var EINK_POS = { x: 96, y: 126 };

    var EXPLORE_SPOTS = [
      { id: 'mug', x: 112, y: 292, r: 44 },
      { id: 'shelf', x: 44, y: 158, r: 46 },
      { id: 'cloth', x: 280, y: 304, r: 52 }
    ];

    function getBayRect(idx) {
      if (idx < 6) {
        var cx = BAY_CENTERS[idx];
        return { x: cx - 29, y: 178, w: 58, h: 52, cx: cx, cy: 208, sillY: 229, zone: 'sun' };
      }
      var scx = BAY_CENTERS[idx - 6];
      return { x: scx - 29, y: 234, w: 58, h: 32, cx: scx, cy: 251, shelfY: 262, zone: 'shade' };
    }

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
    ['assets/prologue-0a.png', 'assets/prologue-0b.png', 'assets/prologue-0.png', 'assets/prologue-1.png', 'assets/prologue-2.png'].forEach(function (src) {
      loadImg(src, src);
    });
    Object.keys(BIOME_ROOM_IMAGES).forEach(function (bid) {
      loadImg(bid, BIOME_ROOM_IMAGES[bid]);
    });

    var motes = [];
    for (var i = 0; i < 20; i++) {
      motes.push({
        x: 120 + Math.random() * 400,
        y: 34 + Math.random() * 210,
        phase: Math.random() * Math.PI * 2,
        speed: 4 + Math.random() * 6,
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
    var particles = [];
    var floatingTexts = [];
    var steamTimer = 0;

    function toCanvasCoords(ev) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: (ev.clientX - rect.left) * (W / rect.width),
        y: (ev.clientY - rect.top) * (H / rect.height)
      };
    }

    function inRect(pt, r) {
      return pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h;
    }

    function spawnBurst(x, y, color, count) {
      for (var i = 0; i < count; i++) {
        var ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
        var spd = 22 + Math.random() * 44;
        particles.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 14,
          life: 0.62 + Math.random() * 0.34,
          age: 0,
          size: Math.random() < 0.5 ? 4 : 3,
          color: color
        });
      }
    }

    function spawnFloatingText(x, y, text, color) {
      floatingTexts.push({
        x: clamp(x, 60, W - 60),
        y: clamp(y, 28, H - 24),
        text: String(text),
        color: color || '#fff8dc',
        age: 0,
        life: 1.4
      });
    }

    function spawnBayFeedback(slotIdx, text, color) {
      var r = getBayRect(slotIdx);
      spawnBurst(r.cx, r.cy - 6, color || '#9cf0b4', 8);
      spawnFloatingText(r.cx, r.y + 4, text, color || '#ffe89c');
    }

    function drawHoverBrackets(x, y, w, h, color) {
      var c = color || '#ffe89c';
      var len = 9;
      ctx.fillStyle = 'rgba(34, 24, 16, 0.78)';
      // Top-left
      ctx.fillRect(x - 1, y - 1, len + 2, 4); ctx.fillRect(x - 1, y - 1, 4, len + 2);
      // Top-right
      ctx.fillRect(x + w - len - 1, y - 1, len + 2, 4); ctx.fillRect(x + w - 3, y - 1, 4, len + 2);
      // Bottom-left
      ctx.fillRect(x - 1, y + h - 3, len + 2, 4); ctx.fillRect(x - 1, y + h - len - 1, 4, len + 2);
      // Bottom-right
      ctx.fillRect(x + w - len - 1, y + h - 3, len + 2, 4); ctx.fillRect(x + w - 3, y + h - len - 1, 4, len + 2);
      ctx.fillStyle = c;
      ctx.fillRect(x, y, len, 2); ctx.fillRect(x, y, 2, len);
      ctx.fillRect(x + w - len, y, len, 2); ctx.fillRect(x + w - 2, y, 2, len);
      ctx.fillRect(x, y + h - 2, len, 2); ctx.fillRect(x, y + h - len, 2, len);
      ctx.fillRect(x + w - len, y + h - 2, len, 2); ctx.fillRect(x + w - 2, y + h - len, 2, len);
    }

    // Mounted Solar E-Ink Air Display on the left window timber post (unlocked via porch_chalkboard)
    function drawSolarEInkDisplay(p) {
      var x = EINK_POS.x - 16;
      var y = EINK_POS.y - 16;
      ctx.fillStyle = 'rgba(28, 20, 14, 0.42)';
      ctx.fillRect(x + 2, y + 2, 32, 30);
      // Timber & dark-sepia frame
      ctx.fillStyle = '#2f2117';
      ctx.fillRect(x, y, 32, 28);
      ctx.fillStyle = '#6c4f34';
      ctx.fillRect(x + 2, y + 2, 28, 24);
      // Top mini solar strip
      ctx.fillStyle = '#245d6b';
      ctx.fillRect(x + 4, y - 4, 24, 5);
      ctx.fillStyle = '#5ca9b5';
      ctx.fillRect(x + 5, y - 3, 22, 1);
      // Warm matte e-ink screen
      ctx.fillStyle = '#efe9d4';
      ctx.fillRect(x + 4, y + 5, 24, 18);
      ctx.fillStyle = '#d4ccb4';
      ctx.fillRect(x + 4, y + 21, 24, 2);
      // Tiny printed air-quality bars & clarity readout
      ctx.fillStyle = '#384a40';
      ctx.fillRect(x + 6, y + 8, 14, 2);
      ctx.fillRect(x + 6, y + 12, 10, 2);
      var barW = Math.max(3, Math.round(clamp(p, 0, 1) * 18));
      ctx.fillStyle = '#b8ceb8';
      ctx.fillRect(x + 6, y + 16, 18, 4);
      ctx.fillStyle = '#2e8459';
      ctx.fillRect(x + 6, y + 16, barW, 4);
      ctx.fillStyle = '#7cd196';
      ctx.fillRect(x + 6, y + 16, barW, 1);
    }

    // Modern HD pixel-art Sunlit Sill Bays (0..5) resting flush on y=229
    function drawSunlitBays(state, reduced) {
      if (!state || !state.introComplete) return;
      for (var i = 0; i < (state.planterCount || 2); i++) {
        var r = getBayRect(i);
        var cx = r.cx;
        var sillY = r.sillY;
        var p = state.planters && state.planters[i];
        var cropId = p && p.cropId;
        var growth = p ? p.growth : 0;
        var moist = p ? p.moisture : 100;
        var isRipe = Boolean(cropId && growth >= 100);
        var isDry = Boolean(cropId && moist <= 10 && !isRipe);

        if (cropId === 'algae') {
          // Grounded contact shadow on wooden sill
          ctx.fillStyle = 'rgba(34, 22, 12, 0.42)';
          ctx.fillRect(cx - 17, sillY - 1, 36, 4);
          // Antique brass base pedestal & top cap
          ctx.fillStyle = '#2f2117';
          ctx.fillRect(cx - 16, sillY - 7, 32, 8);
          ctx.fillRect(cx - 15, sillY - 41, 30, 5);
          ctx.fillStyle = '#8c5e27';
          ctx.fillRect(cx - 14, sillY - 5, 28, 4);
          ctx.fillRect(cx - 13, sillY - 39, 26, 3);
          ctx.fillStyle = '#cfa04e';
          ctx.fillRect(cx - 14, sillY - 6, 28, 2);
          ctx.fillRect(cx - 13, sillY - 40, 26, 2);
          // Glass cylinder walls
          ctx.fillStyle = '#2f2117';
          ctx.fillRect(cx - 14, sillY - 37, 28, 31);
          ctx.fillStyle = '#1c3e40';
          ctx.fillRect(cx - 12, sillY - 36, 24, 29);
          // Multi-tone emerald algal liquid column scaling with growth
          var fillH = Math.max(5, Math.round((growth / 100) * 28));
          var topY = sillY - 7 - fillH;
          ctx.fillStyle = isRipe ? '#32a876' : lerpColor('#24665d', '#2f966e', growth / 100);
          ctx.fillRect(cx - 12, topY, 24, fillH);
          ctx.fillStyle = isRipe ? '#6ee6ad' : lerpColor('#3f8f82', '#52c492', growth / 100);
          ctx.fillRect(cx - 10, topY + 1, 18, fillH - 2);
          ctx.fillStyle = '#a4f5d2';
          ctx.fillRect(cx - 10, topY, 20, 2);
          // Rising glass bubbles
          if (!reduced && moist > 0) {
            for (var bi = 0; bi < 3; bi++) {
              var bOff = (time * (18 + bi * 5) + i * 11 + bi * 9) % Math.max(6, fillH - 2);
              var by = Math.round(sillY - 9 - bOff);
              var bx = cx + (bi === 0 ? -5 : (bi === 1 ? 3 : 0));
              ctx.fillStyle = bi === 0 ? '#e8fff7' : '#a8f2e2';
              ctx.fillRect(bx, by, bi === 1 ? 3 : 2, bi === 1 ? 3 : 2);
            }
          }
          // Vertical curved glass specular highlight
          ctx.fillStyle = 'rgba(235, 252, 250, 0.55)';
          ctx.fillRect(cx - 9, sillY - 35, 2, 27);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
          ctx.fillRect(cx + 8, sillY - 34, 2, 25);
          // Side copper air-tube
          ctx.fillStyle = '#2f2117';
          ctx.fillRect(cx + 14, sillY - 32, 4, 28);
          ctx.fillStyle = '#c49442';
          ctx.fillRect(cx + 15, sillY - 31, 2, 26);
        } else {
          // Grounded contact shadow on wooden sill
          ctx.fillStyle = 'rgba(34, 22, 12, 0.44)';
          ctx.fillRect(cx - 24, sillY - 1, 50, 4);
          // Beveled warm terracotta trough (46x16)
          ctx.fillStyle = '#2f2117';
          ctx.fillRect(cx - 23, sillY - 16, 46, 17);
          ctx.fillRect(cx - 25, sillY - 18, 50, 6);
          ctx.fillStyle = '#8f4d32';
          ctx.fillRect(cx - 21, sillY - 12, 42, 11);
          ctx.fillStyle = '#b56a47';
          ctx.fillRect(cx - 21, sillY - 12, 42, 7);
          ctx.fillStyle = '#d4875e';
          ctx.fillRect(cx - 23, sillY - 16, 46, 3);
          ctx.fillStyle = '#e5a375';
          ctx.fillRect(cx - 22, sillY - 16, 44, 1);
          // Dark soil bed
          ctx.fillStyle = moist <= 20 ? '#694e38' : '#3e291b';
          ctx.fillRect(cx - 20, sillY - 16, 40, 3);
          ctx.fillStyle = moist <= 20 ? '#85664a' : '#573c28';
          ctx.fillRect(cx - 17, sillY - 16, 10, 2);
          ctx.fillRect(cx + 4, sillY - 16, 11, 2);

          if (cropId === 'clover') {
            var sway = reduced ? 0 : Math.round(Math.sin(time * 2.0 + i) * 1.1);
            if (growth < 40) {
              // Tender early sprouts
              var sxs = [-12, -2, 10];
              for (var s0 = 0; s0 < sxs.length; s0++) {
                ctx.fillStyle = '#2b5c37';
                ctx.fillRect(cx + sxs[s0], sillY - 22, 3, 6);
                ctx.fillStyle = '#5eb066';
                ctx.fillRect(cx + sxs[s0] - 2, sillY - 24, 3, 3);
                ctx.fillRect(cx + sxs[s0] + 2, sillY - 23, 3, 2);
                ctx.fillStyle = '#a8de83';
                ctx.fillRect(cx + sxs[s0] - 1, sillY - 24, 2, 1);
              }
            } else if (growth < 99) {
              // Multi-tone leafy clover bush & growing stems
              ctx.fillStyle = '#2b5c37';
              ctx.fillRect(cx - 18, sillY - 24, 36, 9);
              ctx.fillRect(cx - 13, sillY - 32, 4, 12);
              ctx.fillRect(cx + 6, sillY - 34, 4, 14);
              ctx.fillStyle = '#4d9452';
              ctx.fillRect(cx - 17, sillY - 23, 14, 7);
              ctx.fillRect(cx - 4, sillY - 26, 14, 9);
              ctx.fillRect(cx + 8, sillY - 23, 10, 7);
              ctx.fillStyle = '#8ec96a';
              ctx.fillRect(cx - 15, sillY - 24, 6, 3);
              ctx.fillRect(cx - 2, sillY - 27, 7, 3);
              ctx.fillRect(cx + 10, sillY - 24, 5, 3);
              // Early green flower buds
              ctx.fillStyle = '#4d9452';
              ctx.fillRect(cx - 14 + sway, sillY - 34, 6, 5);
              ctx.fillRect(cx + 5 + sway, sillY - 36, 6, 5);
              ctx.fillStyle = '#d4aa38';
              ctx.fillRect(cx - 12 + sway, sillY - 33, 3, 2);
              ctx.fillRect(cx + 7 + sway, sillY - 35, 3, 2);
            } else {
              // Full ripe lush clover + twin golden multi-petal sunflowers!
              ctx.fillStyle = '#2b5c37';
              ctx.fillRect(cx - 20, sillY - 25, 40, 10);
              ctx.fillRect(cx - 13, sillY - 38, 4, 18);
              ctx.fillRect(cx + 7, sillY - 41, 4, 20);
              ctx.fillStyle = '#4d9452';
              ctx.fillRect(cx - 19, sillY - 24, 16, 8);
              ctx.fillRect(cx - 4, sillY - 27, 16, 10);
              ctx.fillRect(cx + 9, sillY - 24, 10, 8);
              ctx.fillStyle = '#8ec96a';
              ctx.fillRect(cx - 17, sillY - 25, 7, 3);
              ctx.fillRect(cx - 2, sillY - 28, 7, 3);
              ctx.fillRect(cx + 11, sillY - 25, 5, 3);
              // Side clover blossoms
              ctx.fillStyle = '#fff5e0';
              ctx.fillRect(cx - 17, sillY - 20, 3, 3);
              ctx.fillRect(cx + 14, sillY - 21, 3, 3);
              // Sunflowers (left & taller right)
              var drawFlower = function (fx, fy) {
                ctx.fillStyle = '#2f2117';
                ctx.fillRect(fx - 7, fy - 7, 14, 14);
                ctx.fillStyle = '#d48c28';
                ctx.fillRect(fx - 6, fy - 6, 12, 12);
                ctx.fillStyle = '#f7d354';
                ctx.fillRect(fx - 5, fy - 6, 10, 3);
                ctx.fillRect(fx - 6, fy - 5, 3, 10);
                ctx.fillRect(fx + 3, fy - 5, 3, 10);
                ctx.fillRect(fx - 5, fy + 3, 10, 3);
                ctx.fillStyle = '#fff2a6';
                ctx.fillRect(fx - 4, fy - 6, 4, 2);
                ctx.fillRect(fx - 6, fy - 3, 2, 3);
                ctx.fillStyle = '#4d311d';
                ctx.fillRect(fx - 3, fy - 3, 6, 6);
                ctx.fillStyle = '#734b2b';
                ctx.fillRect(fx - 2, fy - 2, 2, 2);
              };
              drawFlower(cx - 11 + sway, sillY - 38);
              drawFlower(cx + 9 + sway, sillY - 41);
            }
          }
        }

        // Dry / Paused cyan water-droplet badge
        if (isDry) {
          var dy = sillY - 52 + (reduced ? 0 : Math.round(Math.sin(time * 5.2 + i) * 2.2));
          ctx.fillStyle = '#1f2e33';
          ctx.fillRect(cx - 5, dy - 1, 10, 12);
          ctx.fillRect(cx - 3, dy - 4, 6, 4);
          ctx.fillStyle = '#47a8c4';
          ctx.fillRect(cx - 4, dy, 8, 9);
          ctx.fillRect(cx - 2, dy - 3, 4, 4);
          ctx.fillStyle = '#9cf0fa';
          ctx.fillRect(cx - 2, dy + 1, 3, 4);
        } else if (isRipe && (reduced || Math.sin(time * 5.8 + i) > -0.25)) {
          var sy = sillY - 53 + (reduced ? 0 : Math.round(Math.sin(time * 4 + i) * 1.5));
          ctx.fillStyle = '#2f2117';
          ctx.fillRect(cx - 2, sy - 5, 5, 11);
          ctx.fillRect(cx - 5, sy - 2, 11, 5);
          ctx.fillStyle = '#ffe585';
          ctx.fillRect(cx - 1, sy - 4, 3, 9);
          ctx.fillRect(cx - 4, sy - 1, 9, 3);
          ctx.fillStyle = '#fffef0';
          ctx.fillRect(cx - 1, sy - 1, 3, 3);
        }
      }
    }

    // Modern HD pixel-art Shaded Under-Sill Cedar Mushroom Rack (6..11, y=234..265)
    function drawShadedMushroomRack(state, reduced) {
      if (!state || !state.introComplete || !(state.unlockedCrops && state.unlockedCrops.mycelium)) return;
      var rx = 114;
      var rw = 412;

      // Soft cast shade band directly beneath the sunlit sill lip
      ctx.fillStyle = 'rgba(20, 15, 10, 0.56)';
      ctx.fillRect(rx, 234, rw, 8);
      // Recessed cedar back-panel
      ctx.fillStyle = '#2f2117';
      ctx.fillRect(rx, 234, rw, 31);
      ctx.fillStyle = '#3c2b1e';
      ctx.fillRect(rx + 2, 236, rw - 4, 26);
      // Subtle cool inner shadow along top
      ctx.fillStyle = '#281d14';
      ctx.fillRect(rx + 2, 236, rw - 4, 6);
      // Dark cedar rack bottom shelf rail & iron L-brackets
      ctx.fillStyle = '#5c412a';
      ctx.fillRect(rx, 260, rw, 5);
      ctx.fillStyle = '#7c593b';
      ctx.fillRect(rx + 1, 260, rw - 2, 1);
      ctx.fillStyle = '#2f2117';
      ctx.fillRect(rx, 264, rw, 2);
      var brackets = [120, 250, 388, 514];
      for (var bk = 0; bk < brackets.length; bk++) {
        ctx.fillStyle = '#303436';
        ctx.fillRect(brackets[bk], 262, 6, 4);
        ctx.fillStyle = '#60686b';
        ctx.fillRect(brackets[bk] + 1, 263, 2, 2);
      }
      // Subtle vertical slatted bay dividers
      for (var dv = 1; dv < 6; dv++) {
        var dx = Math.round((BAY_CENTERS[dv - 1] + BAY_CENTERS[dv]) / 2);
        ctx.fillStyle = '#4f3723';
        ctx.fillRect(dx - 1, 236, 3, 24);
      }

      // 6 dedicated biochar & oyster-mushroom trays
      var shadeUnlocked = state.shadeBayCount || 0;
      for (var j = 0; j < 6; j++) {
        var r = getBayRect(6 + j);
        var cx = r.cx;
        var sy = r.shelfY;
        if (j >= shadeUnlocked) {
          ctx.fillStyle = 'rgba(24, 18, 12, 0.35)';
          ctx.fillRect(cx - 22, sy - 9, 44, 8);
          continue;
        }
        var sp = state.planters && state.planters[6 + j];
        var sCrop = sp && sp.cropId;
        var sGrowth = sp ? sp.growth : 0;
        var sMoist = sp ? sp.moisture : 100;
        var sRipe = Boolean(sCrop && sGrowth >= 100);
        var sDry = Boolean(sCrop && sMoist <= 10 && !sRipe);

        // Low dark-cedar substrate tray
        ctx.fillStyle = '#1f160f';
        ctx.fillRect(cx - 23, sy - 9, 46, 9);
        ctx.fillStyle = '#5c402a';
        ctx.fillRect(cx - 21, sy - 7, 42, 6);
        ctx.fillStyle = '#755338';
        ctx.fillRect(cx - 21, sy - 8, 42, 2);
        // Dark charcoal-biochar bed
        ctx.fillStyle = sMoist <= 20 ? '#403834' : '#262424';
        ctx.fillRect(cx - 19, sy - 9, 38, 3);

        if (sCrop === 'mycelium') {
          if (sGrowth < 35) {
            // Pale mycelium thread pins
            ctx.fillStyle = '#dfd3bc';
            ctx.fillRect(cx - 12, sy - 10, 6, 2);
            ctx.fillRect(cx + 2, sy - 11, 5, 2);
            ctx.fillRect(cx + 10, sy - 10, 4, 2);
          } else {
            // Layered pearl-ivory & cream oyster mushroom fans!
            var big = sGrowth >= 99;
            // Stems
            ctx.fillStyle = '#a8987e';
            ctx.fillRect(cx - 12, sy - 14, 3, 5);
            ctx.fillRect(cx - 2, sy - 16, 3, 7);
            ctx.fillRect(cx + 9, sy - 13, 3, 4);
            // Underside gills
            ctx.fillStyle = '#a8987e';
            ctx.fillRect(cx - 17, sy - 15, big ? 12 : 9, 3);
            ctx.fillRect(cx - 5, sy - 18, big ? 14 : 10, 3);
            ctx.fillRect(cx + 5, sy - 14, big ? 12 : 8, 3);
            // Fan caps
            ctx.fillStyle = big ? '#f7efe0' : '#dfd3bc';
            ctx.fillRect(cx - 18, sy - 18, big ? 13 : 9, 4);
            ctx.fillRect(cx - 6, sy - 21, big ? 15 : 10, 4);
            ctx.fillRect(cx + 5, sy - 17, big ? 13 : 9, 4);
            ctx.fillStyle = '#fffaf0';
            ctx.fillRect(cx - 16, sy - 18, 6, 2);
            ctx.fillRect(cx - 4, sy - 21, 7, 2);
            ctx.fillRect(cx + 7, sy - 17, 5, 2);
          }
        }

        if (sDry) {
          var mdy = sy - 26 + (reduced ? 0 : Math.round(Math.sin(time * 5.2 + j) * 1.6));
          ctx.fillStyle = '#1f2e33';
          ctx.fillRect(cx - 4, mdy, 8, 9);
          ctx.fillStyle = '#47a8c4';
          ctx.fillRect(cx - 3, mdy + 1, 6, 7);
          ctx.fillStyle = '#9cf0fa';
          ctx.fillRect(cx - 1, mdy + 2, 2, 3);
        } else if (sRipe && (reduced || Math.sin(time * 5.2 + j) > -0.25)) {
          ctx.fillStyle = '#ffe585';
          ctx.fillRect(cx - 1, sy - 25, 3, 7);
          ctx.fillRect(cx - 3, sy - 23, 7, 3);
        }
      }
    }

    // Tasteful rooftop solar panel soot cue / active clean shine at top of right-wall wooden ladder
    function drawLadderCue(state, reduced) {
      if (!state || !state.introComplete) return;
      var clarity = (state.lumenTier || 0) >= 3 ? 100 : clamp(state.panelClarity != null ? state.panelClarity : 20, 0, 100);
      var isWiping = Boolean(state.activeChore && state.activeChore.type === 'wipe_panels');

      if (isWiping) {
        var wp = clamp(state.activeChore.elapsed / Math.max(0.1, state.activeChore.duration), 0, 1);
        var bx = 562;
        var by = 80;
        ctx.fillStyle = '#24362e';
        ctx.fillRect(bx, by, 52, 8);
        ctx.fillStyle = '#9ef5cb';
        ctx.fillRect(bx + 2, by + 2, Math.round(48 * wp), 4);
        ctx.fillStyle = '#fffef0';
        ctx.fillRect(bx + 2 + Math.round(46 * wp), by + 1, 3, 6);
        return;
      }

      if (clarity < 55 && (state.lumenTier || 0) < 3) {
        var bob = reduced ? 0 : Math.round(Math.sin(time * 3.8) * 2.2);
        var ax = 588;
        var ay = 82 + bob;
        ctx.fillStyle = '#2f2117';
        ctx.fillRect(ax - 11, ay - 9, 22, 18);
        ctx.fillStyle = '#c47b35';
        ctx.fillRect(ax - 9, ay - 7, 18, 14);
        ctx.fillStyle = '#f5ca6e';
        ctx.fillRect(ax - 8, ay - 6, 16, 12);
        // Tiny dusty sun icon
        ctx.fillStyle = '#5c3c1e';
        ctx.fillRect(ax - 3, ay - 3, 6, 6);
        ctx.fillStyle = '#fff6c8';
        ctx.fillRect(ax - 2, ay - 2, 4, 4);
        ctx.fillStyle = '#5c3c1e';
        ctx.fillRect(ax, ay - 6, 1, 2); ctx.fillRect(ax, ay + 4, 1, 2);
        ctx.fillRect(ax - 6, ay, 2, 1); ctx.fillRect(ax + 4, ay, 2, 1);
      }
    }

    // Warm-shaded Salvaged Battery Bank (vented steel enclosure w/ live LED charge bars)
    function drawBatteryBank(state) {
      var hasBatt = Boolean(state && ((state.units && state.units.battery_bank > 0) || (state.completedCoopIds && state.completedCoopIds.salvage_battery_pack)));
      if (!hasBatt) return;
      var x = BATTERY_POS.x;
      var y = BATTERY_POS.y;
      var maxB = Sunseed.getMaxBattery ? Sunseed.getMaxBattery(state) : 120;
      var pct = clamp((state.resources.solar || 0) / Math.max(1, maxB), 0, 1);
      // Warm grounded contact shadow
      ctx.fillStyle = 'rgba(32, 22, 14, 0.44)';
      ctx.fillRect(x - 21, y + 18, 44, 7);
      // Sepia-outlined steel box
      ctx.fillStyle = '#2f2117';
      ctx.fillRect(x - 19, y - 16, 38, 36);
      ctx.fillStyle = '#475758';
      ctx.fillRect(x - 17, y - 14, 34, 32);
      ctx.fillStyle = '#687a7a';
      ctx.fillRect(x - 17, y - 14, 34, 4);
      ctx.fillStyle = '#333f3f';
      ctx.fillRect(x - 17, y + 13, 34, 5);
      // Brass corner bolts & top terminals
      ctx.fillStyle = '#8c5e27';
      ctx.fillRect(x - 15, y - 12, 3, 3); ctx.fillRect(x + 12, y - 12, 3, 3);
      ctx.fillRect(x - 15, y + 10, 3, 3); ctx.fillRect(x + 12, y + 10, 3, 3);
      ctx.fillStyle = '#2f2117';
      ctx.fillRect(x - 12, y - 21, 7, 6); ctx.fillRect(x + 5, y - 21, 7, 6);
      ctx.fillStyle = '#cfa04e';
      ctx.fillRect(x - 10, y - 20, 4, 4); ctx.fillRect(x + 6, y - 20, 4, 4);
      // Cooling vents on left
      ctx.fillStyle = '#232c2c';
      for (var vy = -4; vy <= 6; vy += 4) ctx.fillRect(x - 12, y + vy, 11, 2);
      // Live 4-bar charge LED gauge on right
      ctx.fillStyle = '#182628';
      ctx.fillRect(x + 3, y - 7, 10, 18);
      for (var bar = 0; bar < 4; bar++) {
        var lit = pct > bar * 0.22;
        ctx.fillStyle = lit ? (pct < 0.25 ? '#e07a52' : '#7ae8aa') : '#293e40';
        ctx.fillRect(x + 5, y + 6 - bar * 4, 6, 3);
      }
    }

    // Soft folded canvas cloth hiding Lumen before you lift it inside the dim glasshouse
    function drawCanvasCloth(x, y, t, reduced) {
      var px = Math.round(x);
      var py = Math.round(y);
      ctx.fillStyle = 'rgba(22, 18, 14, 0.42)';
      ctx.fillRect(px - 38, py + 23, 76, 8);
      ctx.fillRect(px - 34, py + 31, 68, 3);
      ctx.fillStyle = '#332c24';
      ctx.fillRect(px - 36, py - 12, 72, 36);
      ctx.fillRect(px - 30, py - 18, 60, 10);
      ctx.fillRect(px - 22, py - 22, 44, 6);
      ctx.fillStyle = '#9a9280';
      ctx.fillRect(px - 34, py - 10, 68, 32);
      ctx.fillRect(px - 28, py - 16, 56, 10);
      ctx.fillRect(px - 20, py - 20, 40, 6);
      ctx.fillStyle = '#bfb6a2';
      ctx.fillRect(px - 18, py - 19, 36, 4);
      ctx.fillRect(px - 26, py - 13, 24, 3);
      ctx.fillStyle = '#756e5f';
      ctx.fillRect(px - 12, py - 8, 3, 28);
      ctx.fillRect(px + 10, py - 6, 3, 26);
      ctx.fillRect(px - 32, py + 15, 64, 5);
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

    // Tier 1 upgrade visual: copper/brass Wired Greenhouse Bus conduit
    function drawWiredBusConduit(t, reduced) {
      var y = LUMEN_POS.y + 18;
      ctx.fillStyle = 'rgba(24, 18, 12, 0.42)';
      ctx.fillRect(LUMEN_POS.x + 25, y + 3, 124, 4);
      ctx.fillStyle = '#2d2621';
      ctx.fillRect(LUMEN_POS.x + 24, y - 2, 126, 6);
      ctx.fillStyle = '#b47c3e';
      ctx.fillRect(LUMEN_POS.x + 25, y - 1, 124, 4);
      ctx.fillStyle = '#e5be6d';
      ctx.fillRect(LUMEN_POS.x + 25, y - 1, 124, 1);
      var bx = LUMEN_POS.x + 124;
      ctx.fillStyle = '#2d2621';
      ctx.fillRect(bx, y - 10, 18, 16);
      ctx.fillStyle = '#385c4e';
      ctx.fillRect(bx + 2, y - 8, 14, 12);
      ctx.fillStyle = '#c49442';
      ctx.fillRect(bx + 2, y - 8, 14, 2);
      var pulse = reduced ? 0.8 : (0.45 + 0.55 * Math.sin(t * 3.4));
      ctx.fillStyle = 'rgba(110, 242, 186, ' + pulse.toFixed(2) + ')';
      ctx.fillRect(bx + 5, y - 3, 4, 4);
      ctx.fillRect(bx + 11, y - 3, 3, 3);
      if (!reduced) {
        var sx = LUMEN_POS.x + 28 + Math.floor((t * 42) % 92);
        ctx.fillStyle = '#9ef5cb';
        ctx.fillRect(sx, y, 4, 2);
      }
    }

    // Full-resolution 640x360 compact non-humanoid Tabletop Solar Rover (Tiers 0..3 + all LED expressions)
    function drawSolarDeckRover(x, y, t, p, state, reduced) {
      var isSleeping = introStage === 'sleeping' || introStage === 'explore' || !(state && (state.introComplete || introStage === 'waking' || introStage === 'awake'));
      var isNapping = !isSleeping && Boolean(state && state.lumenNapping);
      var isWaking = introStage === 'waking' && !(state && state.introComplete);
      var mode = (state && state.lumenMode) || 'soil_model';
      var tier = (state && state.lumenTier) || 0;
      var workState = 'idle';
      if (!isSleeping && !isWaking) {
        if (isNapping) workState = 'napping';
        else if (state && state.coop && state.coop.phase === 'crafting') workState = 'crafting';
        else if (state && state.coop && state.coop.phase === 'analyzing') workState = 'analyzing';
        else if (state && state.activeResearch && !state.activeResearch.paused) workState = 'researching';
        else if (state && state.printerUnlocked && state.activePrint) workState = 'printing';
      }
      var bob = (!reduced && !isSleeping && !isNapping)
        ? (workState === 'crafting'
          ? Math.round(Math.abs(Math.sin(t * 5.2)) * -2.2)
          : (workState === 'researching'
            ? Math.round(Math.sin(t * 3.4) * 1.1)
            : Math.round(Math.sin(t * 2.2) * 0.9)))
        : 0;
      var blink = workState === 'idle' && !isSleeping && !isNapping && !isWaking && !reduced && (t % 4.8) > 4.64;
      var happy = !isSleeping && !isNapping && (workState === 'crafting' || (workState === 'idle' && (p >= 0.72 || hoverTarget === 'lumen')));

      var deckLift = 0;
      if (isSleeping) deckLift = 0;
      else if (isNapping) deckLift = 7;
      else if (isWaking) deckLift = 4 + Math.round(Math.sin(t * 1.4) * 1.0);
      else if (workState === 'analyzing' || workState === 'researching') deckLift = 7;
      else if (workState === 'crafting') deckLift = 6 + (reduced ? 0 : Math.round(Math.sin(t * 5.2) * 1.0));
      else if (mode === 'sun_track') deckLift = 8 + (reduced ? 0 : Math.round(Math.sin(t * 1.2) * 0.8));
      else if (mode === 'telemetry') deckLift = 5;
      else deckLift = 6;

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
      ctx.fillRect(-26, 14, 15, 13); ctx.fillRect(11, 14, 15, 13);
      ctx.fillStyle = '#44403a';
      ctx.fillRect(-24, 16, 11, 9); ctx.fillRect(13, 16, 11, 9);
      ctx.fillStyle = '#625e56';
      ctx.fillRect(-23, 18, 9, 2); ctx.fillRect(14, 18, 9, 2);
      ctx.fillRect(-23, 22, 9, 2); ctx.fillRect(14, 22, 9, 2);

      // Cream-and-brass chassis
      ctx.fillStyle = outline;
      ctx.fillRect(-25, -18, 50, 38); ctx.fillRect(-27, -14, 54, 30);
      ctx.fillStyle = cream;
      ctx.fillRect(-23, -16, 46, 34); ctx.fillRect(-25, -12, 50, 26);
      ctx.fillStyle = creamHi; ctx.fillRect(-21, -16, 42, 3);
      ctx.fillStyle = creamShade; ctx.fillRect(-23, 14, 46, 4);

      // Corner brass rivets
      ctx.fillStyle = brassDark;
      ctx.fillRect(-21, -12, 2, 2); ctx.fillRect(19, -12, 2, 2);
      ctx.fillRect(-21, 9, 2, 2); ctx.fillRect(19, 9, 2, 2);

      // Lower front brass bumper strip & glowing emerald heart LED
      ctx.fillStyle = brassDark; ctx.fillRect(-19, 10, 38, 6);
      ctx.fillStyle = brass; ctx.fillRect(-17, 11, 34, 4);
      ctx.fillStyle = brassHi; ctx.fillRect(-17, 11, 34, 1);
      ctx.fillStyle = visor; ctx.fillRect(-4, 11, 8, 4);
      var heartGlow = isSleeping ? 0.35 : (0.72 + 0.28 * Math.sin(t * 3.0));
      ctx.fillStyle = isSleeping ? '#54826f' : 'rgba(112, 244, 186, ' + heartGlow.toFixed(2) + ')';
      ctx.fillRect(-3, 12, 2, 2); ctx.fillRect(1, 12, 2, 2); ctx.fillRect(-1, 13, 2, 2);

      // Twin brass tilt struts holding top solar panel
      var deckY = -22 - deckLift;
      ctx.fillStyle = outline;
      ctx.fillRect(-14, deckY + 4, 4, -deckY - 16); ctx.fillRect(10, deckY + 4, 4, -deckY - 16);
      ctx.fillStyle = brass;
      ctx.fillRect(-13, deckY + 5, 2, -deckY - 18); ctx.fillRect(11, deckY + 5, 2, -deckY - 18);
      ctx.fillStyle = brassDark;
      ctx.fillRect(-15, -18, 6, 3); ctx.fillRect(9, -18, 6, 3);

      // Tier 2 articulated brass tending arm
      if (!isSleeping && tier >= 2) {
        var nod = reduced ? 0 : (armMistTimer > 0 ? Math.round(Math.sin(t * 14) * 2) : Math.round(Math.sin(t * 1.6) * 2));
        ctx.fillStyle = outline; ctx.fillRect(24, -6, 8, 10);
        ctx.fillStyle = brassDark; ctx.fillRect(25, -5, 6, 8);
        ctx.fillStyle = outline; ctx.fillRect(30, -14 + nod, 14, 6);
        ctx.fillStyle = brass; ctx.fillRect(31, -13 + nod, 12, 4);
        ctx.fillStyle = brassHi; ctx.fillRect(31, -13 + nod, 12, 1);
        ctx.fillStyle = outline; ctx.fillRect(42, -16 + nod, 7, 8);
        ctx.fillStyle = brassHi; ctx.fillRect(43, -15 + nod, 5, 6);
        ctx.fillStyle = outline; ctx.fillRect(47, -12 + nod, 11, 5);
        ctx.fillStyle = brass; ctx.fillRect(48, -11 + nod, 9, 3);
        ctx.fillStyle = outline; ctx.fillRect(56, -10 + nod, 6, 7);
        ctx.fillStyle = '#5eb8be'; ctx.fillRect(57, -9 + nod, 4, 5);
        if (!reduced && (armMistTimer > 0 || (t % 5.5) < 0.7)) {
          var mt = armMistTimer > 0 ? (1 - armMistTimer / 1.1) : ((t % 5.5) / 0.7);
          ctx.fillStyle = 'rgba(162, 238, 245, ' + (0.85 * (1 - mt * 0.65)).toFixed(2) + ')';
          ctx.fillRect(62 + Math.round(mt * 10), -6 + nod + Math.round(mt * 12), 3, 3);
          ctx.fillRect(64 + Math.round(mt * 16), -4 + nod + Math.round(mt * 8), 2, 2);
          ctx.fillRect(60 + Math.round(mt * 6), -2 + nod + Math.round(mt * 16), 2, 2);
        }
      }

      // Angled deep-teal solar panel canopy
      var topW = 28, botW = 34, topY = deckY - 6, botY = deckY + 4;
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.moveTo(-botW, botY + 1); ctx.lineTo(botW, botY + 1); ctx.lineTo(topW + 1, topY - 1); ctx.lineTo(-topW - 1, topY - 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = brass;
      ctx.beginPath(); ctx.moveTo(-botW + 2, botY); ctx.lineTo(botW - 2, botY); ctx.lineTo(topW, topY); ctx.lineTo(-topW, topY); ctx.closePath(); ctx.fill();
      ctx.fillStyle = tealDeck;
      ctx.beginPath(); ctx.moveTo(-botW + 5, botY - 1); ctx.lineTo(botW - 5, botY - 1); ctx.lineTo(topW - 2, topY + 2); ctx.lineTo(-topW + 2, topY + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = tealHi; ctx.fillRect(-topW + 3, topY + 2, (topW - 3) * 2, 2);
      ctx.fillStyle = tealDk; ctx.fillRect(-botW + 6, botY - 3, (botW - 6) * 2, 2);
      ctx.fillStyle = grid; ctx.fillRect(-botW + 6, topY + 5, (botW - 6) * 2, 1);
      for (var gx = -16; gx <= 16; gx += 11) ctx.fillRect(gx, topY + 2, 1, 7);
      if (!isSleeping && (isNapping || mode === 'sun_track' || tier >= 3) && !reduced) {
        var glintX = -20 + (Math.floor(t * 24) % 36);
        ctx.fillStyle = 'rgba(255, 250, 210, 0.78)';
        ctx.fillRect(glintX, topY + 2, 4, 7);
      }

      // Upper-right brass optical/environmental sensor lens
      ctx.fillStyle = outline; ctx.fillRect(12, -18, 9, 6);
      ctx.fillStyle = brass; ctx.fillRect(13, -17, 7, 4);
      ctx.fillStyle = visor; ctx.fillRect(15, -17, 4, 4);
      ctx.fillStyle = '#92ede6'; ctx.fillRect(16, -16, 2, 2);

      // 32x16 curved dark-teal LED visor
      ctx.fillStyle = brassDark; ctx.fillRect(-18, -11, 36, 20);
      ctx.fillStyle = visor; ctx.fillRect(-16, -9, 32, 16);
      ctx.fillStyle = '#2e565c'; ctx.fillRect(-14, -7, 8, 2);

      ctx.fillStyle = eyeColor;
      if (isSleeping || isNapping || blink) {
        ctx.fillRect(-11, 0, 7, 2); ctx.fillRect(4, 0, 7, 2);
      } else if (workState === 'analyzing') {
        var ringDots = [[-1, -7], [3, -6], [4, -2], [3, 2], [-1, 3], [-5, 2], [-6, -2], [-5, -6]];
        var ringColors = ['#fffef0', '#ffe384', '#8ceee2', '#4caea8', '#295257', '#295257', '#295257', '#295257'];
        var head = reduced ? 0 : (Math.floor(t * 7.5) % 8);
        for (var rd = 0; rd < 8; rd++) {
          ctx.fillStyle = ringColors[(head - rd + 8) % 8];
          ctx.fillRect(ringDots[rd][0], ringDots[rd][1], 2, 2);
        }
      } else if (workState === 'researching') {
        for (var wi = 0; wi < 7; wi++) {
          var wx = -12 + wi * 4;
          var waveVal = reduced ? (wi % 2 === 0 ? 0.8 : 0.4) : (0.5 + 0.5 * Math.sin(t * 5.2 + wi * 0.95));
          var wh = 2 + Math.round(waveVal * 5);
          ctx.fillStyle = '#6de6dc'; ctx.fillRect(wx, 1 - wh, 2, wh);
          ctx.fillStyle = '#ffe384'; ctx.fillRect(wx, 1 - wh, 2, 1);
        }
        var resPct = (state && state.activeResearch) ? clamp(state.activeResearch.elapsed / Math.max(1, state.activeResearch.duration), 0, 1) : 0;
        var resFillW = Math.round(resPct * 26);
        ctx.fillStyle = '#0f2226'; ctx.fillRect(-13, 3, 26, 3);
        if (resFillW > 0) {
          ctx.fillStyle = '#ffe384'; ctx.fillRect(-13, 3, resFillW, 3);
          ctx.fillStyle = '#fff8d6'; ctx.fillRect(-13, 3, resFillW, 1);
        }
      } else if (workState === 'printing') {
        ctx.fillRect(-7, -4, 5, 7); ctx.fillRect(8, -4, 5, 7);
        ctx.fillStyle = '#fffdf0'; ctx.fillRect(-5, -3, 2, 2); ctx.fillRect(10, -3, 2, 2);
      } else if (happy) {
        ctx.fillRect(-11, 0, 2, 2); ctx.fillRect(-9, -2, 3, 2); ctx.fillRect(-6, 0, 2, 2);
        ctx.fillRect(4, 0, 2, 2); ctx.fillRect(6, -2, 3, 2); ctx.fillRect(9, 0, 2, 2);
      } else {
        ctx.fillRect(-10, -4, 5, 7); ctx.fillRect(5, -4, 5, 7);
        ctx.fillStyle = '#fffdf0'; ctx.fillRect(-9, -3, 2, 2); ctx.fillRect(6, -3, 2, 2);
      }

      if (!isSleeping && workState !== 'analyzing' && workState !== 'researching') {
        ctx.fillStyle = '#e88e7e'; ctx.fillRect(-14, 3, 4, 2); ctx.fillRect(10, 3, 4, 2);
      }

      if (isNapping) {
        var zy = -34 - (reduced ? 0 : Math.floor((t * 8) % 8));
        ctx.fillStyle = '#fff8dc';
        ctx.fillRect(20, zy, 5, 1); ctx.fillRect(23, zy + 1, 1, 1); ctx.fillRect(22, zy + 2, 1, 1);
        ctx.fillRect(21, zy + 3, 1, 1); ctx.fillRect(20, zy + 4, 5, 1);
      }

      if (!isSleeping && !isWaking && !reduced) {
        if (workState === 'crafting') {
          var sparkY = topY - 12 - Math.round(Math.abs(Math.sin(t * 4.6)) * 5);
          ctx.fillStyle = '#ffe585'; ctx.fillRect(-20, sparkY, 2, 6); ctx.fillRect(-22, sparkY + 2, 6, 2);
          ctx.fillStyle = '#fffdf0'; ctx.fillRect(-20, sparkY + 2, 2, 2);
        }
        if (mode === 'telemetry' || tier >= 3) {
          var ring = (t * 0.7) % 1;
          var rR = (tier >= 3 ? 16 : 12) + ring * (tier >= 3 ? 34 : 24);
          ctx.strokeStyle = tier >= 3
            ? 'rgba(130, 238, 202, ' + ((1 - ring) * 0.62).toFixed(2) + ')'
            : 'rgba(255, 226, 138, ' + ((1 - ring) * 0.52).toFixed(2) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, topY - 4, rR, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        }
      }

      var hasUnread = Boolean(opts.hasUnreadChat && opts.hasUnreadChat());
      if (!isSleeping && !isWaking && (hoverTarget === 'lumen' || hasUnread)) {
        var bx = 30;
        var by = topY - 12 + (reduced ? 0 : Math.round(Math.sin(t * 3.8) * 1.4));
        ctx.fillStyle = '#253c33'; ctx.fillRect(bx - 12, by - 10, 24, 16); ctx.fillRect(bx - 10, by + 6, 4, 3);
        ctx.fillStyle = '#fff8ea'; ctx.fillRect(bx - 10, by - 8, 20, 12); ctx.fillRect(bx - 8, by + 4, 2, 2);
        if (hoverTarget === 'lumen') {
          ctx.fillStyle = '#e06c7a'; ctx.fillRect(bx - 4, by - 5, 3, 3); ctx.fillRect(bx + 1, by - 5, 3, 3);
          ctx.fillRect(bx - 3, by - 2, 6, 2); ctx.fillRect(bx - 1, by, 2, 1);
        } else {
          ctx.fillStyle = '#2e8459'; ctx.fillRect(bx - 6, by - 3, 2, 2);
          ctx.fillRect(bx - 1, by - 3, 2, 2); ctx.fillRect(bx + 4, by - 3, 2, 2);
        }
      }
      ctx.restore();
    }

    // Warm-shaded Solar 3D Printer tucked on the right workbench below the ladder
    function draw3DPrinter(x, y, t, state, reduced) {
      var isPrinting = Boolean(state && state.activePrint);
      var progress = isPrinting ? clamp(state.activePrint.elapsed / Math.max(1, state.activePrint.duration), 0, 1) : 0;
      var px = Math.round(x);
      var py = Math.round(y);
      ctx.fillStyle = 'rgba(36, 24, 14, 0.44)';
      ctx.fillRect(px - 27, py + 34, 54, 6);
      ctx.fillRect(px - 23, py + 40, 46, 2);
      ctx.fillStyle = '#3a2f24'; ctx.fillRect(px - 24, py + 22, 48, 14);
      ctx.fillStyle = '#355c57'; ctx.fillRect(px - 22, py + 24, 44, 10);
      ctx.fillStyle = '#293b37'; ctx.fillRect(px - 22, py + 31, 44, 3);
      ctx.fillStyle = '#c49b56'; ctx.fillRect(px - 22, py + 24, 44, 2);
      ctx.fillStyle = isPrinting
        ? ('rgba(255, 204, 110, ' + (reduced ? 0.92 : (0.62 + 0.34 * Math.sin(t * 7))).toFixed(2) + ')')
        : '#76bf9a';
      ctx.fillRect(px + 14, py + 28, 4, 3);
      ctx.fillStyle = '#3a2f24';
      ctx.fillRect(px - 22, py - 14, 5, 38); ctx.fillRect(px + 17, py - 14, 5, 38); ctx.fillRect(px - 22, py - 14, 44, 5);
      ctx.fillStyle = '#a98144';
      ctx.fillRect(px - 21, py - 12, 3, 34); ctx.fillRect(px + 18, py - 12, 3, 34);
      ctx.fillStyle = '#cfa85d'; ctx.fillRect(px - 21, py - 13, 42, 3);
      ctx.fillStyle = '#3a2f24'; ctx.fillRect(px - 10, py - 24, 20, 12);
      ctx.fillStyle = '#4e8a77'; ctx.fillRect(px - 8, py - 22, 16, 8);
      ctx.fillStyle = '#d4c3a3'; ctx.fillRect(px - 2, py - 20, 4, 4);
      ctx.fillStyle = '#2d2822'; ctx.fillRect(px - 15, py + 19, 30, 4);
      if (isPrinting) {
        ctx.fillStyle = 'rgba(245, 176, 88, 0.24)'; ctx.fillRect(px - 14, py + 16, 28, 3);
        var objH = Math.max(2, Math.round(progress * 15));
        ctx.fillStyle = '#7bb89a'; ctx.fillRect(px - 8, py + 19 - objH, 16, objH);
        ctx.fillStyle = '#b4dcc4'; ctx.fillRect(px - 8, py + 19 - objH, 16, 1);
        var nozzleX = px + (reduced ? 0 : Math.round(Math.sin(t * 5.2) * 8));
        var railY = py + 12 - objH;
        ctx.fillStyle = '#5c554a'; ctx.fillRect(px - 19, railY, 38, 3);
        ctx.fillStyle = '#3a2f24'; ctx.fillRect(nozzleX - 4, railY - 4, 8, 9);
        ctx.fillStyle = '#b88f4c'; ctx.fillRect(nozzleX - 3, railY - 3, 6, 6);
        ctx.fillStyle = '#ffd985'; ctx.fillRect(nozzleX - 1, railY + 5, 2, 2);
      } else {
        ctx.fillStyle = '#5c554a'; ctx.fillRect(px - 19, py + 2, 38, 3);
        ctx.fillStyle = '#b88f4c'; ctx.fillRect(px - 14, py - 1, 6, 6);
      }
    }

    // Community-welcomed Dew-Drop Tender Bot
    function drawTenderMiniBot(x, y, t, reduced) {
      var px = Math.round(x + (reduced ? 0 : Math.sin(t * 0.9) * 5));
      var py = Math.round(y);
      ctx.fillStyle = 'rgba(28, 22, 18, 0.36)'; ctx.fillRect(px - 14, py + 12, 28, 4);
      ctx.fillStyle = '#2c2520'; ctx.fillRect(px - 10, py + 4, 7, 8); ctx.fillRect(px + 3, py + 4, 7, 8);
      ctx.fillStyle = '#2d2621'; ctx.fillRect(px - 11, py - 9, 22, 15);
      ctx.fillStyle = '#eef2df'; ctx.fillRect(px - 9, py - 7, 18, 11);
      ctx.fillStyle = '#5eb86c'; ctx.fillRect(px + 4, py - 3, 3, 3);
      ctx.fillStyle = '#296c7a'; ctx.fillRect(px - 12, py - 12, 24, 4);
      ctx.fillStyle = '#182f33'; ctx.fillRect(px - 7, py - 5, 10, 6);
      ctx.fillStyle = '#ffe384'; ctx.fillRect(px - 5, py - 3, 2, 2); ctx.fillRect(px - 1, py - 3, 2, 2);
      if (!reduced && (t % 3.4) < 0.7) {
        var mr = Math.round((t % 3.4) * 14);
        ctx.fillStyle = 'rgba(182, 244, 240, 0.75)';
        ctx.fillRect(px + 12 + mr, py - 10 - Math.round(mr * 0.3), 3, 3);
        ctx.fillRect(px + 15 + mr, py - 6, 2, 2);
      }
    }

    function draw(dt, state) {
      var reduced = Boolean(state && state.settings && state.settings.reducedMotion);
      var biome = Sunseed.getBiome(state ? state.biomeIndex : 0);
      var goal = Sunseed.getBiomeGoal(state ? state.biomeIndex : 0, state ? state.season : 1);
      var p = state ? clamp(state.scrubbed / goal, 0, 1) : 0;

      time += dt;
      if (armMistTimer > 0) armMistTimer = Math.max(0, armMistTimer - dt);
      ctx.imageSmoothingEnabled = false;

      if (sceneImageSrc) {
        var sImg = loadImg(sceneImageSrc, sceneImageSrc);
        ctx.fillStyle = '#2c3d35';
        ctx.fillRect(0, 0, W, H);
        if (sImg && sImg.complete && sImg.naturalWidth > 0) {
          ctx.drawImage(sImg, 0, 0, W, H);
        }
        return;
      }

      // 1. High-resolution modern HD pixel-art painted greenhouse backdrop crossfade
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

      // 2. Live weather-modulated slanted sunbeam & subtle warm dusk wash
      var wInfo = (state && state.introComplete && Sunseed.getWeatherInfo)
        ? Sunseed.getWeatherInfo(state)
        : { phase: 'sun', sunMult: 1.0 };
      var baseSunAlpha = (introStage === 'sleeping' || introStage === 'explore')
        ? 0.03
        : (introStage === 'waking' ? 0.14 : (0.05 + 0.09 * p));
      var sunAlpha = baseSunAlpha * (0.25 + 0.75 * wInfo.sunMult);
      var sunRgb = wInfo.phase === 'dusk'
        ? '255, 206, 140'
        : (wInfo.phase === 'clouds' ? '232, 240, 234' : '255, 244, 188');
      ctx.save();
      ctx.fillStyle = 'rgba(' + sunRgb + ', ' + sunAlpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(220, 26); ctx.lineTo(318, 26); ctx.lineTo(410, 310); ctx.lineTo(240, 310);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (state && state.introComplete && wInfo.phase === 'dusk') {
        ctx.fillStyle = 'rgba(44, 30, 58, 0.08)';
        ctx.fillRect(0, 0, W, H);
      }

      // 3. Twinkling golden fairy lights along window arch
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

      // 4. Mounted Solar E-Ink Air Display & interactive 12-Bay Two-Zone Tiers
      if (state && state.introComplete && state.completedCoopIds && state.completedCoopIds.porch_chalkboard) {
        drawSolarEInkDisplay(p);
      }
      drawSunlitBays(state, reduced);
      drawShadedMushroomRack(state, reduced);
      drawLadderCue(state, reduced);

      // 5. Rising steam from painted chipped mug & drifting sunlit motes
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
      if (!reduced) {
        for (var m = 0; m < motes.length; m++) {
          var mt = motes[m];
          var mx = Math.round(mt.x + Math.sin(time * 0.45 + mt.phase) * 14);
          var my = Math.round(((mt.y - time * mt.speed) % 210 + 210) % 210 + 30);
          var ma = (0.26 + 0.48 * p) * (0.5 + 0.5 * Math.sin(time * 2 + mt.phase));
          ctx.fillStyle = p > 0.5 ? 'rgba(255, 246, 174, ' + ma.toFixed(2) + ')' : 'rgba(245, 232, 198, ' + ma.toFixed(2) + ')';
          ctx.fillRect(mx, my, mt.size, mt.size);
        }
      }

      // 6. Foreground workbench stations (Battery Bank, Lumen / Cloth, Tender Bot, 3D Printer)
      drawBatteryBank(state);
      if (introStage === 'explore' || introStage === 'sleeping') {
        drawCanvasCloth(LUMEN_POS.x, LUMEN_POS.y, time, reduced);
        if (introStage === 'explore') {
          for (var es = 0; es < EXPLORE_SPOTS.length; es++) {
            if (opts.isSpotInspected && opts.isSpotInspected(EXPLORE_SPOTS[es].id)) continue;
            drawExploreBeacon(EXPLORE_SPOTS[es], time, reduced);
          }
        }
      } else {
        if (state && state.introComplete && (state.lumenTier || 0) >= 1) {
          drawWiredBusConduit(time, reduced);
        }
        drawSolarDeckRover(LUMEN_POS.x, LUMEN_POS.y, time, p, state, reduced);
      }

      if (state && state.units && (state.units.lumen_sensor || 0) >= 1) {
        drawTenderMiniBot(TENDER_POS.x, TENDER_POS.y, time, reduced);
      }
      if (state && state.printerUnlocked) {
        draw3DPrinter(PRINTER_POS.x, PRINTER_POS.y, time, state, reduced);
      }

      // 7. Crisp pixel corner hover brackets
      if (hoverTarget && state && state.introComplete) {
        if (hoverTarget === 'lumen') drawHoverBrackets(LUMEN_RECT.x, LUMEN_RECT.y, LUMEN_RECT.w, LUMEN_RECT.h, '#ffe89c');
        else if (hoverTarget === 'printer') drawHoverBrackets(PRINTER_RECT.x, PRINTER_RECT.y, PRINTER_RECT.w, PRINTER_RECT.h, '#ffe89c');
        else if (hoverTarget === 'battery') drawHoverBrackets(BATTERY_RECT.x, BATTERY_RECT.y, BATTERY_RECT.w, BATTERY_RECT.h, '#9ef5cb');
        else if (hoverTarget === 'ladder') drawHoverBrackets(LADDER_RECT.x, LADDER_RECT.y, LADDER_RECT.w, LADDER_RECT.h, '#ffe89c');
        else if (hoverTarget === 'tools') drawHoverBrackets(TOOLS_RECT.x, TOOLS_RECT.y, TOOLS_RECT.w, TOOLS_RECT.h, '#ffe89c');
        else if (hoverTarget === 'shelf_upg') drawHoverBrackets(SHELF_RECT.x, SHELF_RECT.y, SHELF_RECT.w, SHELF_RECT.h, '#ffe89c');
        else if (hoverTarget.indexOf('bay_') === 0) {
          var hIdx = parseInt(hoverTarget.slice(4), 10);
          var hr = getBayRect(hIdx);
          drawHoverBrackets(hr.x + 1, hr.y + 1, hr.w - 2, hr.h - 2, '#9cf0b4');
        }
      }

      // 8. Burst particles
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

      // 9. Crisp floating feedback popups
      if (floatingTexts.length > 0) {
        ctx.save();
        ctx.font = 'bold 14px ui-monospace, SFMono-Regular, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (var fi = floatingTexts.length - 1; fi >= 0; fi--) {
          var ft = floatingTexts[fi];
          ft.age += dt;
          if (ft.age >= ft.life) { floatingTexts.splice(fi, 1); continue; }
          ft.y -= 26 * dt;
          var alpha = clamp(1 - (ft.age / ft.life) * (ft.age / ft.life), 0, 1);
          var fx = Math.round(ft.x);
          var fy = Math.round(ft.y);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#1f2b24';
          ctx.fillText(ft.text, fx + 1, fy + 1);
          ctx.fillText(ft.text, fx - 1, fy);
          ctx.fillText(ft.text, fx, fy - 1);
          ctx.fillStyle = ft.color;
          ctx.fillText(ft.text, fx, fy);
        }
        ctx.restore();
      }
    }

    // Verified priority order (strictly non-overlapping regions)
    function hitGameSpot(pt, state) {
      if (!state || !state.introComplete) return null;
      if (inRect(pt, LUMEN_RECT)) return 'lumen';
      if (state.printerUnlocked && inRect(pt, PRINTER_RECT)) return 'printer';
      var hasBatt = Boolean((state.units && state.units.battery_bank > 0) || (state.completedCoopIds && state.completedCoopIds.salvage_battery_pack));
      if (hasBatt && inRect(pt, BATTERY_RECT)) return 'battery';
      if (state.unlockedCrops && state.unlockedCrops.mycelium) {
        for (var j = 0; j < (state.shadeBayCount || 0); j++) {
          if (inRect(pt, getBayRect(6 + j))) return 'bay_' + (6 + j);
        }
      }
      for (var i = 0; i < (state.planterCount || 2); i++) {
        if (inRect(pt, getBayRect(i))) return 'bay_' + i;
      }
      if (inRect(pt, LADDER_RECT)) return 'ladder';
      if ((!opts.canOpenTab || opts.canOpenTab('build')) && inRect(pt, TOOLS_RECT)) return 'tools';
      if ((!opts.canOpenTab || opts.canOpenTab('upgrades')) && inRect(pt, SHELF_RECT)) return 'shelf_upg';
      if (inRect(pt, WINDOW_RECT)) return 'window';
      return null;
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
          if (opts.isSpotInspected && opts.isSpotInspected(es.id)) continue;
          var edx = pt.x - es.x, edy = pt.y - es.y;
          if (edx * edx + edy * edy <= es.r * es.r) { hoverTarget = es.id; break; }
        }
        if (hoverTarget !== prev && opts.onHoverChange) opts.onHoverChange(hoverTarget);
        canvas.style.cursor = hoverTarget ? 'pointer' : 'default';
        return;
      }
      var state = opts.getState ? opts.getState() : null;
      hoverTarget = hitGameSpot(pt, state);
      if (hoverTarget !== prev && opts.onHoverChange) opts.onHoverChange(hoverTarget);
      canvas.style.cursor = hoverTarget ? 'pointer' : 'default';
    }

    function handleMouseLeave() {
      hoverTarget = null;
      if (opts.onHoverChange) opts.onHoverChange(null);
    }

    function handleClick(ev) {
      if (sceneImageSrc) return;
      var state = opts.getState ? opts.getState() : null;
      var pt = toCanvasCoords(ev);

      if (introStage === 'explore') {
        for (var e = 0; e < EXPLORE_SPOTS.length; e++) {
          var es = EXPLORE_SPOTS[e];
          if (opts.isSpotInspected && opts.isSpotInspected(es.id)) continue;
          var edx = pt.x - es.x, edy = pt.y - es.y;
          if (edx * edx + edy * edy <= es.r * es.r) {
            spawnBurst(es.x, es.y - 12, '#ffe89c', 10);
            if (opts.onIntroInspect) opts.onIntroInspect(es.id);
            return;
          }
        }
        return;
      }

      var hit = hitGameSpot(pt, state);
      if (hit === 'lumen') {
        spawnBurst(LUMEN_POS.x, LUMEN_POS.y - 16, '#ffe89c', 8);
        if (opts.onLumenClick) opts.onLumenClick();
      } else if (hit === 'ladder') {
        spawnBurst(586, 118, '#ffe89c', 8);
        if (opts.onLadderClick) opts.onLadderClick();
      } else if (hit && hit.indexOf('bay_') === 0) {
        var idx = parseInt(hit.slice(4), 10);
        if (opts.onBayClick) opts.onBayClick(idx);
      } else if (hit) {
        spawnBurst(pt.x, pt.y, '#e8f5c4', 8);
        if (opts.onSceneSpotClick) opts.onSceneSpotClick(hit);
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
    canvas.addEventListener('mouseleave', handleMouseLeave);
    canvas.addEventListener('click', handleClick);
    rafId = window.requestAnimationFrame(loop);

    return {
      setSceneImage: function (src) { sceneImageSrc = src || null; },
      setIntroStage: function (stage) { introStage = stage || 'awake'; },
      triggerHarvestFx: function () { spawnBurst(LUMEN_POS.x + 56, LUMEN_POS.y + 4, '#9cf0b4', 10); },
      triggerArmMistFx: function () {
        armMistTimer = 1.1;
        spawnBurst(LUMEN_POS.x + 62, LUMEN_POS.y - 4, '#9eeef5', 8);
      },
      triggerUpgradeFx: function () { spawnBurst(LUMEN_POS.x, LUMEN_POS.y - 12, '#ffe89c', 16); },
      triggerPrintFx: function () { spawnBurst(PRINTER_POS.x, PRINTER_POS.y + 10, '#9ef5cb', 16); },
      triggerScanFx: function () { spawnBurst(LUMEN_POS.x, LUMEN_POS.y - 18, '#8be8ff', 14); },
      spawnFloatingText: spawnFloatingText,
      spawnBayFeedback: spawnBayFeedback,
      destroy: function () {
        if (rafId) window.cancelAnimationFrame(rafId);
        canvas.removeEventListener('mousemove', updateHover);
        canvas.removeEventListener('mouseleave', handleMouseLeave);
        canvas.removeEventListener('click', handleClick);
      }
    };
  }

  Sunseed.BIOME_ROOM_IMAGES = BIOME_ROOM_IMAGES;
  Sunseed.createHorizon = createHorizon;
})();
