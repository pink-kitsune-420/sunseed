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

    // Backing buffer 640x360; live greenhouse renders on unified 320x180 virtual grid (2x crisp pixels)
    var W = 640;
    var H = 360;
    var VW = 320;
    var VH = 180;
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

    // Virtual 320x180 coordinates
    var LUMEN_POS = { x: 152, y: 149 };
    var MUG_POS = { x: 24, y: 148 };
    var TENDER_POS = { x: 214, y: 153 };
    var PRINTER_POS = { x: 274, y: 144 };
    var BATTERY_POS = { x: 96, y: 147 };
    var SKYLIGHT_RECT = { x: 42, y: 8, w: 236, h: 28 };
    var SHELF_RECT = { x: 4, y: 48, w: 34, h: 72 };
    var TOOLS_RECT = { x: 40, y: 144, w: 40, h: 22 };
    var PRINTER_RECT = { x: 254, y: 124, w: 40, h: 42 };
    var BATTERY_RECT = { x: 82, y: 134, w: 28, h: 26 };

    var EXPLORE_SPOTS = [
      { id: 'mug', x: 36, y: 152, r: 24 },
      { id: 'shelf', x: 22, y: 84, r: 24 },
      { id: 'cloth', x: LUMEN_POS.x, y: LUMEN_POS.y, r: 28 }
    ];

    function getBayRect(idx) {
      if (idx < 6) {
        return { x: 48 + idx * 38, y: 82, w: 34, h: 24, cx: 65 + idx * 38, cy: 96, zone: 'sun' };
      }
      var s = idx - 6;
      return { x: 49 + s * 37, y: 112, w: 33, h: 20, cx: 65 + s * 37, cy: 123, zone: 'shade' };
    }

    // Preload painted prologue & era postcard images (rendered full-res 640x360)
    var images = {};
    function loadImg(key, src) {
      if (images[key] && images[key].src.indexOf(src) >= 0) return images[key];
      var img = new Image();
      img.decoding = 'async';
      img.src = src;
      images[key] = img;
      return img;
    }
    ['assets/prologue-0a.png', 'assets/prologue-0b.png', 'assets/prologue-0.png', 'assets/prologue-1.png', 'assets/prologue-2.png'].forEach(function (src) {
      loadImg(src, src);
    });

    // Ambient pixel particles
    var motes = [];
    for (var i = 0; i < 16; i++) {
      motes.push({
        x: 48 + Math.random() * 224,
        y: 26 + Math.random() * 98,
        phase: Math.random() * Math.PI * 2,
        speed: 3 + Math.random() * 4
      });
    }
    var clouds = [
      { x: 52, y: 42, w: 32, spd: 2.2 },
      { x: 164, y: 36, w: 40, spd: 1.5 },
      { x: 242, y: 47, w: 28, spd: 2.7 }
    ];
    var fairyLights = [
      { x: 56, y: 39 }, { x: 78, y: 35 }, { x: 102, y: 33 },
      { x: 128, y: 32 }, { x: 156, y: 32 }, { x: 184, y: 32 },
      { x: 212, y: 33 }, { x: 238, y: 35 }, { x: 262, y: 39 }
    ];
    var steamPuffs = [];
    var particles = [];
    var floatingTexts = [];
    var steamTimer = 0;

    function toVirtualCoords(ev) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: ((ev.clientX - rect.left) * (W / rect.width)) / 2,
        y: ((ev.clientY - rect.top) * (H / rect.height)) / 2
      };
    }

    function spawnBurst(vx, vy, color, count) {
      for (var i = 0; i < count; i++) {
        var ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
        var spd = 12 + Math.random() * 22;
        particles.push({
          x: vx,
          y: vy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 8,
          life: 0.6 + Math.random() * 0.3,
          age: 0,
          size: Math.random() < 0.45 ? 2 : 1,
          color: color
        });
      }
    }

    function spawnFloatingText(vx, vy, text, color) {
      floatingTexts.push({
        x: clamp(vx, 32, VW - 32),
        y: clamp(vy, 16, VH - 14),
        text: String(text),
        color: color || '#fff8dc',
        age: 0,
        life: 1.35
      });
    }

    function spawnBayFeedback(slotIdx, text, color) {
      var r = getBayRect(slotIdx);
      spawnBurst(r.cx, r.cy - 4, color || '#9cf0b4', 6);
      spawnFloatingText(r.cx, r.y - 2, text, color || '#ffe89c');
    }

    function drawHoverBrackets(x, y, w, h, color) {
      var c = color || '#ffe89c';
      var len = 4;
      ctx.fillStyle = '#24322b';
      // Shadow behind corners
      ctx.fillRect(x - 1, y - 1, len + 2, 3);
      ctx.fillRect(x - 1, y - 1, 3, len + 2);
      ctx.fillRect(x + w - len - 1, y - 1, len + 2, 3);
      ctx.fillRect(x + w - 2, y - 1, 3, len + 2);
      ctx.fillRect(x - 1, y + h - 2, len + 2, 3);
      ctx.fillRect(x - 1, y + h - len - 1, 3, len + 2);
      ctx.fillRect(x + w - len - 1, y + h - 2, len + 2, 3);
      ctx.fillRect(x + w - 2, y + h - len - 1, 3, len + 2);
      // Bright pixel corners
      ctx.fillStyle = c;
      ctx.fillRect(x, y, len, 1); ctx.fillRect(x, y, 1, len);
      ctx.fillRect(x + w - len, y, len, 1); ctx.fillRect(x + w - 1, y, 1, len);
      ctx.fillRect(x, y + h - 1, len, 1); ctx.fillRect(x, y + h - len, 1, len);
      ctx.fillRect(x + w - len, y + h - 1, len, 1); ctx.fillRect(x + w - 1, y + h - len, 1, len);
    }

    // 1. Live Weather Sky + 4-Era Valley + Animated Outdoor Units
    function drawOutdoorWorld(state, p, wInfo, reduced) {
      var biome = Sunseed.getBiome(state ? state.biomeIndex : 0);
      var bid = biome.id;
      var smogTop = '#7c8178';
      var smogMid = '#a89f8b';
      var smogBot = '#cfc19f';
      var clearTop = bid === 'rust_harbor' ? '#4a98b8' : (bid === 'ash_steppe' ? '#63a6b8' : '#58a8c6');
      var clearMid = bid === 'rust_harbor' ? '#88cdd6' : (bid === 'ash_steppe' ? '#b3d9c8' : '#9ad8d0');
      var clearBot = bid === 'rust_harbor' ? '#d4edf0' : (bid === 'ash_steppe' ? '#ebe6c8' : '#e4f0d2');

      var topC = lerpColor(smogTop, clearTop, p);
      var midC = lerpColor(smogMid, clearMid, p);
      var botC = lerpColor(smogBot, clearBot, p);
      if (wInfo.phase === 'dusk') {
        topC = lerpColor(topC, '#5b527a', 0.45);
        midC = lerpColor(midC, '#c9886b', 0.42);
        botC = lerpColor(botC, '#f0c286', 0.48);
      } else if (wInfo.phase === 'clouds') {
        topC = lerpColor(topC, '#7c8f96', 0.35);
        midC = lerpColor(midC, '#aeb9b8', 0.30);
      }

      // Stepped pixel sky bands
      ctx.fillStyle = topC; ctx.fillRect(42, 8, 236, 28);
      ctx.fillStyle = midC; ctx.fillRect(42, 36, 236, 24);
      ctx.fillStyle = botC; ctx.fillRect(42, 60, 236, 36);

      // Sun / Warm Dusk disc
      var sunX = wInfo.phase === 'dusk' ? 236 : (wInfo.phase === 'clouds' ? 184 : 148);
      var sunY = wInfo.phase === 'dusk' ? 62 : 42;
      ctx.fillStyle = wInfo.phase === 'dusk' ? 'rgba(255, 206, 138, 0.45)' : 'rgba(255, 246, 188, 0.42)';
      ctx.fillRect(sunX - 11, sunY - 11, 22, 22);
      ctx.fillStyle = wInfo.phase === 'dusk' ? '#ffd08e' : '#fff2b0';
      ctx.fillRect(sunX - 7, sunY - 7, 14, 14);
      ctx.fillStyle = '#fffef0';
      ctx.fillRect(sunX - 4, sunY - 4, 8, 8);

      // Drifting pixel clouds
      var cloudAlpha = wInfo.phase === 'clouds' ? 0.85 : (0.35 + 0.25 * p);
      ctx.fillStyle = 'rgba(248, 244, 234, ' + cloudAlpha.toFixed(2) + ')';
      for (var ci = 0; ci < clouds.length; ci++) {
        var cl = clouds[ci];
        var cx = 42 + Math.floor(((cl.x + (reduced ? 0 : time * cl.spd)) % 268) - 24);
        ctx.fillRect(cx, cl.y, cl.w, 5);
        ctx.fillRect(cx + 5, cl.y - 3, cl.w - 10, 4);
      }

      // Distant hills / skyline per Era
      var hillFar = lerpColor('#8b8679', '#6e9c84', p);
      var hillMid = lerpColor('#6f6c61', '#4c8262', p);
      var groundC = lerpColor('#766c5a', '#4d8a55', p);

      ctx.fillStyle = hillFar;
      for (var hx = 42; hx < 278; hx += 6) {
        var hh = Math.round(70 + Math.sin(hx * 0.045) * 6 + Math.cos(hx * 0.02) * 4);
        ctx.fillRect(hx, hh, 6, 98 - hh);
      }

      if (bid === 'smog_valley') {
        // Old mill silhouettes & chimneys (smoke thins out as p rises!)
        ctx.fillStyle = lerpColor('#5c5952', '#647670', p);
        ctx.fillRect(66, 56, 8, 26); ctx.fillRect(64, 54, 12, 3);
        ctx.fillRect(80, 62, 18, 20);
        ctx.fillRect(104, 50, 7, 32); ctx.fillRect(102, 48, 11, 3);
        ctx.fillRect(122, 64, 14, 18);
        if (p < 0.85) {
          var smkA = (1 - p * 0.92) * 0.65;
          ctx.fillStyle = 'rgba(116, 112, 106, ' + smkA.toFixed(2) + ')';
          for (var sp = 0; sp < 4; sp++) {
            var drift = reduced ? 0 : Math.floor(((time * 6) + sp * 7) % 24);
            ctx.fillRect(68 + drift, 50 - sp * 3, 7 + sp * 2, 4);
            ctx.fillRect(106 + drift, 44 - sp * 3, 6 + sp * 2, 4);
          }
        }
      } else if (bid === 'rust_harbor') {
        // Canal lock waters & cranes
        ctx.fillStyle = lerpColor('#5c7274', '#39889e', p);
        ctx.fillRect(42, 78, 236, 16);
        ctx.fillStyle = lerpColor('#8ca09e', '#8ce0e8', p);
        for (var wx = 48; wx < 270; wx += 18) {
          var shift = reduced ? 0 : Math.floor(Math.sin(time * 2 + wx) * 2);
          ctx.fillRect(wx + shift, 82 + (wx % 5), 10, 1);
        }
        ctx.fillStyle = '#4e5b5c';
        ctx.fillRect(198, 48, 3, 30); ctx.fillRect(190, 48, 26, 2);
      } else if (bid === 'ash_steppe') {
        // Terraced quarry benches
        ctx.fillStyle = lerpColor('#9c8d74', '#8ea35a', p);
        ctx.fillRect(42, 66, 94, 14);
        ctx.fillRect(156, 62, 122, 18);
        ctx.fillStyle = lerpColor('#baa886', '#729c5c', p);
        ctx.fillRect(42, 74, 236, 8);
      } else {
        // Valley Commons rooftop skyline & shade sails
        ctx.fillStyle = lerpColor('#636866', '#567c7a', p);
        ctx.fillRect(62, 52, 22, 30);
        ctx.fillRect(92, 44, 18, 38);
        ctx.fillRect(192, 48, 24, 34);
        ctx.fillRect(224, 56, 20, 26);
        if (p > 0.25) {
          ctx.fillStyle = '#f2e6c8';
          ctx.fillRect(88, 41, 24, 3);
          ctx.fillRect(190, 45, 28, 3);
        }
      }

      // Near valley meadow strip
      ctx.fillStyle = hillMid;
      ctx.fillRect(42, 78, 236, 18);
      ctx.fillStyle = groundC;
      ctx.fillRect(42, 84, 236, 12);

      // Animated Outdoor Units built in the Build tab!
      var units = (state && state.units) || {};
      if ((units.mycelium_filter || 0) >= 1) {
        // Clover & Sunflower bio-strips along ridge
        var stripCount = Math.min(5, units.mycelium_filter);
        for (var sf = 0; sf < stripCount; sf++) {
          var sx = 54 + sf * 18;
          ctx.fillStyle = '#387a46'; ctx.fillRect(sx, 83, 12, 4);
          ctx.fillStyle = '#f2c94c'; ctx.fillRect(sx + 2, 81, 2, 2); ctx.fillRect(sx + 8, 80, 2, 2);
        }
      }
      if ((units.reed_bed || 0) >= 1) {
        // Algae & Reed bio-basin outside left-center
        ctx.fillStyle = '#2c7e8a'; ctx.fillRect(114, 83, 28, 6);
        ctx.fillStyle = '#5eb8be'; ctx.fillRect(116, 84, 24, 2);
        ctx.fillStyle = '#4e9656';
        ctx.fillRect(117, 79, 2, 5); ctx.fillRect(123, 78, 2, 6); ctx.fillRect(136, 80, 2, 4);
      }
      if ((units.biochar_scrubber || 0) >= 1) {
        // Timber Solar Biochar Scrubber box with gentle clean mist
        ctx.fillStyle = '#6c5238'; ctx.fillRect(160, 77, 16, 10);
        ctx.fillStyle = '#2c7080'; ctx.fillRect(158, 74, 20, 3);
        ctx.fillStyle = '#9cf0b4'; ctx.fillRect(165, 81, 6, 3);
        if (!reduced) {
          var puffY = 71 - Math.floor((time * 6) % 7);
          ctx.fillStyle = 'rgba(220, 250, 232, 0.72)';
          ctx.fillRect(166, puffY, 4, 2);
        }
      }
      if ((units.wind_loom || 0) >= 1) {
        // Gently spinning quilted wind-loom turbines!
        var loomCount = Math.min(3, units.wind_loom);
        for (var wl = 0; wl < loomCount; wl++) {
          var lx = 212 + wl * 20;
          var ly = 60 + (wl % 2) * 5;
          ctx.fillStyle = '#4f483e'; ctx.fillRect(lx, ly, 2, 26);
          ctx.fillStyle = '#e8dec5';
          var phase = reduced ? wl : (time * 3.2 + wl * 1.4);
          var bx = Math.round(Math.cos(phase) * 7);
          var by = Math.round(Math.sin(phase) * 7);
          ctx.fillRect(lx + bx, ly + by, 2, 2);
          ctx.fillRect(lx - bx, ly - by, 2, 2);
          ctx.fillRect(lx - by, ly + bx, 2, 2);
          ctx.fillRect(lx + by, ly - bx, 2, 2);
          ctx.fillStyle = '#c49442'; ctx.fillRect(lx - 1, ly - 1, 3, 3);
        }
      }
      if ((units.canopy_spire || 0) >= 1 && !reduced) {
        // Tiny hovering pollinator bots glinting in the valley light
        for (var pb = 0; pb < Math.min(4, units.canopy_spire); pb++) {
          var pbx = Math.round(90 + pb * 38 + Math.sin(time * 1.7 + pb * 2.1) * 10);
          var pby = Math.round(64 + Math.cos(time * 2.3 + pb * 1.4) * 5);
          ctx.fillStyle = '#ffe89c'; ctx.fillRect(pbx, pby, 2, 2);
          ctx.fillStyle = 'rgba(255,255,240,0.6)'; ctx.fillRect(pbx - 1, pby - 1, 1, 1);
        }
      }

      // Soft hazy smog film fading as valley heals
      if (p < 0.96) {
        var hazeA = (1 - p) * 0.34;
        ctx.fillStyle = 'rgba(196, 184, 152, ' + hazeA.toFixed(3) + ')';
        ctx.fillRect(42, 8, 236, 86);
      }

      // Slanted sunbeam through skylight & main window
      var baseSunA = (introStage === 'sleeping' || introStage === 'explore') ? 0.03 : (0.06 + 0.08 * p);
      var clarity = (state && (state.lumenTier || 0) >= 3) ? 100 : clamp(state && state.panelClarity != null ? state.panelClarity : 20, 0, 100);
      var sunA = baseSunA * (0.2 + 0.8 * wInfo.sunMult) * (0.35 + 0.65 * (clarity / 100));
      var sunRgb = wInfo.phase === 'dusk' ? '255, 206, 140' : (wInfo.phase === 'clouds' ? '230, 238, 234' : '255, 246, 188');
      ctx.save();
      ctx.fillStyle = 'rgba(' + sunRgb + ', ' + sunA.toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(106, 14);
      ctx.lineTo(176, 14);
      ctx.lineTo(222, 136);
      ctx.lineTo(122, 136);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 2. Glasshouse Timber Frame, Sooty Clickable Skylight, Shelves, Air Display & Ladder
    function drawGlasshouseShell(state, p, reduced) {
      // Skylight glass grid & mullions
      ctx.fillStyle = '#362a1f';
      ctx.fillRect(42, 34, 236, 4); // roof beam separating skylight from front window
      ctx.fillStyle = '#4e3c2c';
      ctx.fillRect(42, 35, 236, 2);
      for (var sm = 82; sm <= 242; sm += 40) {
        ctx.fillStyle = '#362a1f';
        ctx.fillRect(sm, 8, 3, 28); // skylight rafters
        ctx.fillRect(sm, 36, 3, 58); // window mullions
      }
      ctx.fillStyle = '#362a1f';
      ctx.fillRect(42, 62, 236, 2); // window crossbar

      // Roof soot grime overlay on clickable skylight glass (scales cleanly 0%..100% clarity)
      var clarity = (state && (state.lumenTier || 0) >= 3) ? 100 : clamp(state && state.panelClarity != null ? state.panelClarity : 20, 0, 100);
      var grime = 1 - clarity / 100;
      if (grime > 0.02) {
        ctx.fillStyle = 'rgba(72, 62, 48, ' + (grime * 0.62).toFixed(3) + ')';
        ctx.fillRect(44, 10, 232, 24);
        // Scattered soot speckles on panes
        ctx.fillStyle = 'rgba(46, 38, 28, ' + (grime * 0.65).toFixed(3) + ')';
        for (var gi = 0; gi < 42; gi++) {
          var gx = 46 + ((gi * 29) % 224);
          var gy = 11 + ((gi * 13) % 21);
          if ((gi % 10) / 10 < grime) ctx.fillRect(gx, gy, (gi % 3) + 2, 2);
        }
      }

      // Live squeegee wipe sweep while wiping roof glass
      if (state && state.activeChore && state.activeChore.type === 'wipe_panels') {
        var wp = clamp(state.activeChore.elapsed / Math.max(0.1, state.activeChore.duration), 0, 1);
        var wx = Math.round(46 + wp * 224);
        ctx.fillStyle = 'rgba(205, 248, 245, 0.35)';
        ctx.fillRect(44, 10, wx - 44, 24);
        ctx.fillStyle = '#fffef0';
        ctx.fillRect(wx - 2, 10, 4, 24);
        ctx.fillStyle = '#5eb8be';
        ctx.fillRect(wx - 4, 11, 2, 22);
      }

      // Top dark cedar roof ceiling
      ctx.fillStyle = '#2d2219';
      ctx.fillRect(0, 0, VW, 10);
      ctx.fillStyle = '#473628';
      ctx.fillRect(0, 6, VW, 4);

      // Left & Right warm cedar walls
      ctx.fillStyle = '#473628';
      ctx.fillRect(0, 8, 42, VH - 8);
      ctx.fillRect(278, 8, 42, VH - 8);
      // Vertical timber grain
      ctx.fillStyle = '#382a1e';
      for (var lw = 8; lw < 40; lw += 10) ctx.fillRect(lw, 10, 1, 126);
      for (var rw = 286; rw < 318; rw += 10) ctx.fillRect(rw, 10, 1, 126);
      // Inner trim posts
      ctx.fillStyle = '#5c4634';
      ctx.fillRect(40, 8, 4, 128);
      ctx.fillRect(276, 8, 4, 128);

      // Trailing pixel ivy draping across upper window beam
      var ivyLen = Math.round(6 + p * 8);
      var ivyXs = [48, 62, 112, 198, 250, 268];
      for (var iv = 0; iv < ivyXs.length; iv++) {
        var ix = ivyXs[iv];
        var sway = reduced ? 0 : Math.round(Math.sin(time * 1.4 + iv) * 0.8);
        ctx.fillStyle = '#2d633a';
        ctx.fillRect(ix, 35, 3, ivyLen + (iv % 2) * 4);
        ctx.fillStyle = '#4fa160';
        ctx.fillRect(ix - 2 + sway, 38, 3, 3);
        ctx.fillRect(ix + 2 + sway, 42, 3, 3);
        if (p > 0.35) ctx.fillRect(ix - 1 + sway, 46, 3, 3);
      }

      // Twinkling warm golden fairy lights
      if (!reduced && (p > 0.08 || (state && state.introComplete))) {
        var lo = clamp(0.42 + p * 0.58, 0.42, 1);
        for (var fl = 0; fl < fairyLights.length; fl++) {
          var lgt = fairyLights[fl];
          var tw = 0.58 + 0.42 * Math.sin(time * 2.2 + fl * 1.3);
          ctx.fillStyle = 'rgba(255, 224, 128, ' + (lo * tw).toFixed(2) + ')';
          ctx.fillRect(lgt.x - 1, lgt.y - 1, 3, 3);
          ctx.fillStyle = '#fffef0';
          ctx.fillRect(lgt.x, lgt.y, 1, 1);
        }
      }

      // Left Wall Shelf (Research & Blueprints hotspot)
      ctx.fillStyle = '#2c2017';
      ctx.fillRect(5, 68, 32, 4);
      ctx.fillRect(5, 92, 32, 4);
      ctx.fillRect(5, 116, 32, 4);
      ctx.fillStyle = '#6c523b';
      ctx.fillRect(5, 68, 32, 2);
      ctx.fillRect(5, 92, 32, 2);
      ctx.fillRect(5, 116, 32, 2);
      // Seed jars (top shelf)
      ctx.fillStyle = '#8cc2b0'; ctx.fillRect(9, 57, 6, 11); ctx.fillStyle = '#c49442'; ctx.fillRect(9, 55, 6, 2);
      ctx.fillStyle = '#e0d3b4'; ctx.fillRect(19, 59, 6, 9); ctx.fillStyle = '#8c6234'; ctx.fillRect(19, 57, 6, 2);
      ctx.fillStyle = '#a4c8a2'; ctx.fillRect(28, 60, 5, 8); ctx.fillStyle = '#c49442'; ctx.fillRect(28, 58, 5, 2);
      // Rolled blueprints (mid shelf)
      ctx.fillStyle = '#f2e8ce'; ctx.fillRect(8, 86, 16, 5); ctx.fillStyle = '#4e8a77'; ctx.fillRect(14, 86, 3, 5);
      ctx.fillStyle = '#d4c6a8'; ctx.fillRect(12, 82, 14, 4);
      ctx.fillStyle = '#c49442'; ctx.fillRect(29, 80, 5, 12);
      // Tiny potted starts (bottom shelf)
      ctx.fillStyle = '#a46444'; ctx.fillRect(10, 108, 7, 8); ctx.fillStyle = '#52a360'; ctx.fillRect(12, 103, 3, 5);
      ctx.fillStyle = '#a46444'; ctx.fillRect(22, 109, 7, 7); ctx.fillStyle = '#6ec274'; ctx.fillRect(24, 105, 3, 4);

      // Mounted Solar E-Ink Air Display (unlocked via porch_chalkboard Co-Op!)
      if (state && state.completedCoopIds && state.completedCoopIds.porch_chalkboard) {
        ctx.fillStyle = '#2d2219'; ctx.fillRect(46, 46, 20, 16);
        ctx.fillStyle = '#eef2df'; ctx.fillRect(48, 48, 16, 11);
        ctx.fillStyle = '#2c7080'; ctx.fillRect(48, 45, 16, 2); // tiny solar strip
        var airBar = Math.round(clamp(p, 0.1, 1) * 12);
        ctx.fillStyle = '#2e8459'; ctx.fillRect(50, 54, airBar, 3);
        ctx.fillStyle = '#384640'; ctx.fillRect(50, 50, 10, 1); ctx.fillRect(50, 52, 7, 1);
      }

      // Right Wall Wooden Ladder
      ctx.fillStyle = '#36271b';
      ctx.fillRect(288, 44, 3, 90);
      ctx.fillRect(306, 44, 3, 90);
      ctx.fillStyle = '#7c5f44';
      ctx.fillRect(289, 45, 2, 89);
      ctx.fillRect(307, 45, 2, 89);
      for (var ly = 54; ly <= 122; ly += 14) {
        ctx.fillStyle = '#6c5036';
        ctx.fillRect(290, ly, 17, 3);
      }
      // Small hanging fern on top right
      ctx.fillStyle = '#9c6244'; ctx.fillRect(290, 22, 10, 6);
      ctx.fillStyle = '#3f8a4c'; ctx.fillRect(287, 25, 4, 8); ctx.fillRect(298, 25, 4, 9);
      ctx.fillStyle = '#5eb066'; ctx.fillRect(292, 18, 6, 4);
    }

    // 3. Two-Zone Bay Wall: Sunlit Sill Bays (0..5) + Shaded Mushroom Rack (6..11)
    function drawBayTiers(state, reduced) {
      var hasMycelium = Boolean(state && state.unlockedCrops && state.unlockedCrops.mycelium);

      // Sunlit wooden sill ledge across the window
      ctx.fillStyle = '#2c2017';
      ctx.fillRect(40, 94, 240, 14);
      ctx.fillStyle = '#8b6848';
      ctx.fillRect(42, 95, 236, 4);
      ctx.fillStyle = '#a8815a';
      ctx.fillRect(42, 95, 236, 1);
      ctx.fillStyle = '#614732';
      ctx.fillRect(42, 99, 236, 8);

      // Lower back wall under sill (cool shade alcove when Biochar unlocked)
      ctx.fillStyle = '#3a2d22';
      ctx.fillRect(42, 107, 236, 28);
      if (hasMycelium) {
        // Dedicated cool cedar Mushroom Rack recess & shade lip
        ctx.fillStyle = '#261d16';
        ctx.fillRect(46, 108, 228, 25);
        // Subtle shade overhang casting shadow over oyster mushrooms
        ctx.fillStyle = 'rgba(18, 16, 14, 0.55)';
        ctx.fillRect(46, 108, 228, 5);
        // Cedar rack shelf rail
        ctx.fillStyle = '#6b5038';
        ctx.fillRect(46, 128, 228, 4);
        ctx.fillStyle = '#856648';
        ctx.fillRect(46, 128, 228, 1);
        // Rack divider posts
        for (var rp = 0; rp <= 6; rp++) {
          ctx.fillStyle = '#4e3927';
          ctx.fillRect(47 + rp * 37, 109, 2, 22);
        }
      } else {
        // Simple warm paneled wainscot before Biochar is unlocked
        ctx.fillStyle = '#4e3c2c';
        for (var px = 46; px < 270; px += 28) {
          ctx.fillRect(px, 111, 24, 20);
        }
      }

      if (!state || !state.introComplete) return;

      // Render Sunlit Bays 0..5
      for (var i = 0; i < 6; i++) {
        var r = getBayRect(i);
        var unlocked = i < (state.planterCount || 2);
        if (!unlocked) {
          ctx.fillStyle = 'rgba(235, 220, 186, 0.14)';
          ctx.fillRect(r.x + 4, r.y + 12, r.w - 8, 8);
          continue;
        }
        var p = state.planters && state.planters[i];
        var cropId = p && p.cropId;
        var growth = p ? p.growth : 0;
        var moist = p ? p.moisture : 100;
        var isRipe = Boolean(cropId && growth >= 100);
        var isDry = Boolean(cropId && moist <= 10 && !isRipe);

        if (cropId === 'algae') {
          // Bubbling glass algae photobioreactor tube!
          ctx.fillStyle = '#2d2621'; ctx.fillRect(r.cx - 8, r.y + 2, 16, 18);
          ctx.fillStyle = '#c49442'; ctx.fillRect(r.cx - 9, r.y + 17, 18, 3); ctx.fillRect(r.cx - 9, r.y + 1, 18, 2);
          ctx.fillStyle = '#1e4244'; ctx.fillRect(r.cx - 6, r.y + 3, 12, 14);
          var algaeH = Math.max(3, Math.round((growth / 100) * 13));
          ctx.fillStyle = isRipe ? '#5de0a0' : lerpColor('#2c786e', '#3ab87c', growth / 100);
          ctx.fillRect(r.cx - 6, r.y + 17 - algaeH, 12, algaeH);
          ctx.fillStyle = '#a8f0da';
          ctx.fillRect(r.cx - 5, r.y + 4, 2, 10);
          if (!reduced && moist > 0) {
            var bubY = r.y + 15 - Math.floor((time * 9 + i * 3) % Math.max(4, algaeH));
            ctx.fillStyle = '#dffef5';
            ctx.fillRect(r.cx + (i % 2 === 0 ? 1 : -1), bubY, 2, 2);
          }
        } else {
          // Terracotta trough for Clover & Sunflowers (or empty)
          ctx.fillStyle = '#2c2017'; ctx.fillRect(r.x + 4, r.y + 12, r.w - 8, 9);
          ctx.fillStyle = '#a66242'; ctx.fillRect(r.x + 5, r.y + 13, r.w - 10, 7);
          ctx.fillStyle = '#c47b54'; ctx.fillRect(r.x + 4, r.y + 12, r.w - 8, 2);
          ctx.fillStyle = moist <= 20 ? '#6e523a' : '#4a3220';
          ctx.fillRect(r.x + 6, r.y + 12, r.w - 12, 2);

          if (cropId === 'clover') {
            var sway = reduced ? 0 : Math.round(Math.sin(time * 2.1 + i) * 0.6);
            if (growth < 45) {
              ctx.fillStyle = '#5eb86c';
              ctx.fillRect(r.cx - 5, r.y + 9, 2, 3);
              ctx.fillRect(r.cx + 3, r.y + 10, 2, 2);
            } else if (growth < 99) {
              ctx.fillStyle = '#3b8c4e';
              ctx.fillRect(r.cx - 6, r.y + 6, 2, 6);
              ctx.fillRect(r.cx + 4, r.y + 5, 2, 7);
              ctx.fillStyle = '#6ec274';
              ctx.fillRect(r.cx - 8 + sway, r.y + 5, 5, 3);
              ctx.fillRect(r.cx + 2 + sway, r.y + 4, 5, 3);
            } else {
              // Full ripe golden sunflowers + lush clover!
              ctx.fillStyle = '#3b8c4e';
              ctx.fillRect(r.cx - 7, r.y + 4, 2, 8);
              ctx.fillRect(r.cx + 4, r.y + 2, 2, 10);
              ctx.fillStyle = '#6ec274';
              ctx.fillRect(r.cx - 9, r.y + 8, 5, 4);
              ctx.fillRect(r.cx + 2, r.y + 8, 6, 4);
              // Two bright sunflowers
              ctx.fillStyle = '#f2c94c';
              ctx.fillRect(r.cx - 9 + sway, r.y + 1, 6, 5);
              ctx.fillRect(r.cx + 2 + sway, r.y - 1, 6, 5);
              ctx.fillStyle = '#5c3c22';
              ctx.fillRect(r.cx - 7 + sway, r.y + 3, 2, 2);
              ctx.fillRect(r.cx + 4 + sway, r.y + 1, 2, 2);
            }
          }
        }

        // Dry / Ripe status cue
        if (isDry) {
          var dy = r.y - 3 + (reduced ? 0 : Math.round(Math.sin(time * 5 + i) * 1.2));
          ctx.fillStyle = '#24363d'; ctx.fillRect(r.cx - 2, dy - 1, 5, 7);
          ctx.fillStyle = '#7cdcf0'; ctx.fillRect(r.cx - 1, dy + 1, 3, 4); ctx.fillRect(r.cx, dy, 1, 1);
        } else if (isRipe && (reduced || Math.sin(time * 6 + i) > -0.2)) {
          ctx.fillStyle = '#ffe89c';
          ctx.fillRect(r.cx - 1, r.y - 4, 3, 1);
          ctx.fillRect(r.cx, r.y - 5, 1, 3);
        }
      }

      // Render Shaded Mushroom Rack Bays 6..11 (once Biochar unlocked)
      if (hasMycelium) {
        var shadeUnlocked = state.shadeBayCount || 0;
        for (var j = 0; j < 6; j++) {
          var sr = getBayRect(6 + j);
          if (j >= shadeUnlocked) {
            ctx.fillStyle = 'rgba(20, 16, 12, 0.35)';
            ctx.fillRect(sr.x + 3, sr.y + 9, sr.w - 6, 7);
            continue;
          }
          var sp = state.planters && state.planters[6 + j];
          var sCrop = sp && sp.cropId;
          var sGrowth = sp ? sp.growth : 0;
          var sMoist = sp ? sp.moisture : 100;
          var sRipe = Boolean(sCrop && sGrowth >= 100);
          var sDry = Boolean(sCrop && sMoist <= 10 && !sRipe);

          // Dark biochar-substrate wooden tray
          ctx.fillStyle = '#1e1612'; ctx.fillRect(sr.x + 3, sr.y + 10, sr.w - 6, 7);
          ctx.fillStyle = '#5c422c'; ctx.fillRect(sr.x + 4, sr.y + 11, sr.w - 8, 5);
          ctx.fillStyle = '#2a2624'; ctx.fillRect(sr.x + 5, sr.y + 10, sr.w - 10, 2);

          if (sCrop === 'mycelium') {
            if (sGrowth < 35) {
              // White mycelium thread pins
              ctx.fillStyle = '#d4d0c2';
              ctx.fillRect(sr.cx - 6, sr.y + 9, 4, 1);
              ctx.fillRect(sr.cx + 2, sr.y + 9, 5, 1);
            } else {
              // Clustered pearl-ivory oyster mushrooms thriving in cool shade
              var capSize = sGrowth >= 99 ? 7 : 4;
              ctx.fillStyle = '#c4baa4';
              ctx.fillRect(sr.cx - 6, sr.y + 7, 2, 4);
              ctx.fillRect(sr.cx + 2, sr.y + 6, 2, 5);
              ctx.fillStyle = sRipe ? '#fff4d6' : '#e6dcc8';
              ctx.fillRect(sr.cx - 8, sr.y + 4, capSize, 3);
              ctx.fillRect(sr.cx, sr.y + 3, capSize, 3);
              if (sRipe) {
                ctx.fillStyle = '#f2e4c4';
                ctx.fillRect(sr.cx - 3, sr.y + 6, 5, 3);
              }
            }
          }
          if (sDry) {
            var mdy = sr.y - 1 + (reduced ? 0 : Math.round(Math.sin(time * 5 + j) * 1.2));
            ctx.fillStyle = '#24363d'; ctx.fillRect(sr.cx - 2, mdy - 1, 5, 6);
            ctx.fillStyle = '#7cdcf0'; ctx.fillRect(sr.cx - 1, mdy, 3, 4);
          } else if (sRipe && (reduced || Math.sin(time * 5 + j) > -0.2)) {
            ctx.fillStyle = '#ffe89c';
            ctx.fillRect(sr.cx - 1, sr.y - 1, 3, 1);
            ctx.fillRect(sr.cx, sr.y - 2, 1, 3);
          }
        }
      }
    }

    // 4. Foreground Hero Workbench & Props
    function drawWorkbenchPlanks() {
      ctx.fillStyle = '#2c2017';
      ctx.fillRect(0, 134, VW, 3);
      ctx.fillStyle = '#7c5c3e';
      ctx.fillRect(0, 137, VW, 27);
      ctx.fillStyle = '#997350';
      ctx.fillRect(0, 137, VW, 2);
      // Warm plank seams & bevel
      ctx.fillStyle = '#634830';
      ctx.fillRect(0, 149, VW, 1);
      ctx.fillRect(0, 159, VW, 1);
      ctx.fillRect(0, 164, VW, 16);
      ctx.fillStyle = '#4a3524';
      ctx.fillRect(0, 164, VW, 3);
      ctx.fillStyle = '#362619';
      for (var sx = 32; sx < VW; sx += 64) {
        ctx.fillRect(sx, 137, 1, 12);
        ctx.fillRect(sx + 28, 150, 1, 9);
      }
    }

    function drawMugAndTools(dt, state, reduced) {
      // Chipped cream mug on left edge
      ctx.fillStyle = 'rgba(28, 20, 12, 0.36)'; ctx.fillRect(MUG_POS.x - 6, MUG_POS.y + 8, 14, 3);
      ctx.fillStyle = '#2d2621'; ctx.fillRect(MUG_POS.x - 5, MUG_POS.y - 3, 10, 12);
      ctx.fillRect(MUG_POS.x + 5, MUG_POS.y - 1, 3, 6);
      ctx.fillStyle = '#f2e8ce'; ctx.fillRect(MUG_POS.x - 4, MUG_POS.y - 2, 8, 10);
      ctx.fillStyle = '#c4b89c'; ctx.fillRect(MUG_POS.x + 5, MUG_POS.y, 2, 4);
      ctx.fillStyle = '#5c422c'; ctx.fillRect(MUG_POS.x - 3, MUG_POS.y - 2, 6, 2);

      // Rising steam
      if (state && state.introComplete && !reduced) {
        steamTimer += dt;
        if (steamTimer > 0.55) {
          steamTimer = 0;
          steamPuffs.push({ x: MUG_POS.x + (Math.random() - 0.5) * 3, y: MUG_POS.y - 4, age: 0, life: 2.0 });
        }
      }

      // Integrated wrench & screwdrivers (Build & Salvage hotspot)
      ctx.fillStyle = 'rgba(28, 20, 12, 0.34)';
      ctx.fillRect(45, 154, 18, 3); ctx.fillRect(62, 157, 14, 2);
      // Brass wrench
      ctx.fillStyle = '#3a2d22'; ctx.fillRect(44, 150, 18, 4);
      ctx.fillStyle = '#b88c44'; ctx.fillRect(45, 151, 16, 2);
      ctx.fillStyle = '#e5be6d'; ctx.fillRect(44, 149, 4, 5); ctx.fillRect(58, 150, 4, 4);
      // Screwdriver
      ctx.fillStyle = '#8b4e3c'; ctx.fillRect(60, 154, 8, 3);
      ctx.fillStyle = '#9aa8aa'; ctx.fillRect(68, 155, 9, 1);
    }

    function drawBatteryBank(state) {
      var hasBatt = Boolean(state && ((state.units && state.units.battery_bank > 0) || (state.completedCoopIds && state.completedCoopIds.salvage_battery_pack)));
      if (!hasBatt) return;
      var x = BATTERY_POS.x;
      var y = BATTERY_POS.y;
      var maxB = Sunseed.getMaxBattery ? Sunseed.getMaxBattery(state) : 120;
      var pct = clamp((state.resources.solar || 0) / Math.max(1, maxB), 0, 1);
      // Vented steel enclosure with BMS & live charge LEDs
      ctx.fillStyle = 'rgba(24, 18, 12, 0.40)'; ctx.fillRect(x - 13, y + 8, 26, 4);
      ctx.fillStyle = '#2d2621'; ctx.fillRect(x - 12, y - 10, 24, 20);
      ctx.fillStyle = '#4e5d5e'; ctx.fillRect(x - 10, y - 8, 20, 16);
      ctx.fillStyle = '#6c7e7e'; ctx.fillRect(x - 10, y - 8, 20, 2);
      // Steel vents
      ctx.fillStyle = '#293232';
      ctx.fillRect(x - 8, y - 3, 6, 1); ctx.fillRect(x - 8, y, 6, 1); ctx.fillRect(x - 8, y + 3, 6, 1);
      // Live battery charge bar
      ctx.fillStyle = '#182628'; ctx.fillRect(x + 1, y - 5, 6, 10);
      var fillH = Math.max(1, Math.round(pct * 8));
      ctx.fillStyle = pct < 0.2 ? '#e07a52' : '#7ae8aa';
      ctx.fillRect(x + 2, y + 4 - fillH, 4, fillH);
      // Brass terminals
      ctx.fillStyle = '#c49442'; ctx.fillRect(x - 7, y - 12, 4, 2); ctx.fillRect(x + 3, y - 12, 4, 2);
    }

    function drawCanvasCloth(x, y, t, reduced) {
      var px = Math.round(x);
      var py = Math.round(y);
      ctx.fillStyle = 'rgba(22, 18, 14, 0.42)';
      ctx.fillRect(px - 19, py + 11, 38, 4);
      ctx.fillStyle = '#332c24';
      ctx.fillRect(px - 18, py - 6, 36, 18);
      ctx.fillRect(px - 15, py - 9, 30, 5);
      ctx.fillStyle = '#9a9280';
      ctx.fillRect(px - 17, py - 5, 34, 16);
      ctx.fillRect(px - 14, py - 8, 28, 5);
      ctx.fillStyle = '#bfb6a2';
      ctx.fillRect(px - 9, py - 9, 18, 2);
      ctx.fillStyle = '#756e5f';
      ctx.fillRect(px - 6, py - 4, 2, 14);
      ctx.fillRect(px + 5, py - 3, 2, 13);
      var glow = reduced ? 0.55 : (0.35 + 0.55 * Math.max(0, Math.sin(t * 2.0)));
      ctx.fillStyle = 'rgba(98, 232, 174, ' + glow.toFixed(2) + ')';
      ctx.fillRect(px - 1, py + 8, 2, 2);
    }

    function drawExploreBeacon(spot, t, reduced) {
      var x = spot.x;
      var y = spot.y - 12 + (reduced ? 0 : Math.round(Math.sin(t * 3.0 + spot.x) * 1.2));
      var active = hoverTarget === spot.id;
      var r = active ? 4 : 3;
      ctx.fillStyle = active ? 'rgba(255, 248, 190, 0.58)' : 'rgba(255, 240, 175, 0.30)';
      ctx.fillRect(x - r - 1, y - r - 1, (r + 1) * 2 + 1, (r + 1) * 2 + 1);
      ctx.fillStyle = '#ffe987';
      ctx.fillRect(x, y - r, 1, r * 2 + 1);
      ctx.fillRect(x - r, y, r * 2 + 1, 1);
      ctx.fillStyle = '#fffef4';
      ctx.fillRect(x, y, 1, 1);
    }

    function drawWiredBusConduit(t, reduced) {
      var y = LUMEN_POS.y + 9;
      ctx.fillStyle = '#2d2621'; ctx.fillRect(LUMEN_POS.x + 12, y - 1, 56, 3);
      ctx.fillStyle = '#c49442'; ctx.fillRect(LUMEN_POS.x + 13, y, 54, 1);
      var bx = LUMEN_POS.x + 64;
      ctx.fillStyle = '#2d2621'; ctx.fillRect(bx, y - 4, 8, 7);
      ctx.fillStyle = '#385c4e'; ctx.fillRect(bx + 1, y - 3, 6, 5);
      var pulse = reduced ? 0.8 : (0.45 + 0.55 * Math.sin(t * 3.4));
      ctx.fillStyle = 'rgba(110, 242, 186, ' + pulse.toFixed(2) + ')';
      ctx.fillRect(bx + 2, y - 1, 2, 2);
      if (!reduced) {
        var sx = LUMEN_POS.x + 14 + Math.floor((t * 24) % 48);
        ctx.fillStyle = '#9ef5cb'; ctx.fillRect(sx, y, 2, 1);
      }
    }

    // Crisp Lumen compact non-humanoid Tabletop Solar Rover (at exact 0.5x virtual coords = crisp 2x2 real pixels!)
    function drawSolarDeckRover(x, y, t, p, state, reduced) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(0.5, 0.5);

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
          ? Math.round(Math.abs(Math.sin(t * 5.2)) * -2)
          : Math.round(Math.sin(t * 2.2) * 1))
        : 0;
      var blink = workState === 'idle' && !isSleeping && !isNapping && !isWaking && !reduced && (t % 4.8) > 4.64;
      var happy = !isSleeping && !isNapping && (workState === 'crafting' || (workState === 'idle' && (p >= 0.72 || hoverTarget === 'lumen')));

      var deckLift = isSleeping ? 0 : (isNapping ? 7 : (isWaking ? 4 : (mode === 'sun_track' ? 8 : (mode === 'telemetry' ? 5 : 6))));
      if (workState === 'analyzing' || workState === 'researching') deckLift = 7;

      // Ground shadow
      ctx.fillStyle = 'rgba(28, 22, 18, 0.40)';
      ctx.fillRect(-32, 24, 64, 6);
      ctx.translate(0, bob);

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

      // Treads
      ctx.fillStyle = outline;
      ctx.fillRect(-26, 14, 15, 13); ctx.fillRect(11, 14, 15, 13);
      ctx.fillStyle = '#44403a';
      ctx.fillRect(-24, 16, 11, 9); ctx.fillRect(13, 16, 11, 9);
      ctx.fillStyle = '#625e56';
      ctx.fillRect(-23, 18, 9, 2); ctx.fillRect(14, 18, 9, 2);
      ctx.fillRect(-23, 22, 9, 2); ctx.fillRect(14, 22, 9, 2);

      // Chassis
      ctx.fillStyle = outline;
      ctx.fillRect(-25, -18, 50, 38); ctx.fillRect(-27, -14, 54, 30);
      ctx.fillStyle = cream;
      ctx.fillRect(-23, -16, 46, 34); ctx.fillRect(-25, -12, 50, 26);
      ctx.fillStyle = creamHi; ctx.fillRect(-21, -16, 42, 3);
      ctx.fillStyle = creamShade; ctx.fillRect(-23, 14, 46, 4);

      // Brass rivets & bumper
      ctx.fillStyle = brassDark;
      ctx.fillRect(-21, -12, 2, 2); ctx.fillRect(19, -12, 2, 2);
      ctx.fillRect(-21, 9, 2, 2); ctx.fillRect(19, 9, 2, 2);
      ctx.fillRect(-19, 10, 38, 6);
      ctx.fillStyle = brass; ctx.fillRect(-17, 11, 34, 4);
      ctx.fillStyle = brassHi; ctx.fillRect(-17, 11, 34, 1);
      ctx.fillStyle = visor; ctx.fillRect(-4, 11, 8, 4);
      var heartGlow = isSleeping ? 0.35 : (0.72 + 0.28 * Math.sin(t * 3.0));
      ctx.fillStyle = isSleeping ? '#54826f' : 'rgba(112, 244, 186, ' + heartGlow.toFixed(2) + ')';
      ctx.fillRect(-3, 12, 2, 2); ctx.fillRect(1, 12, 2, 2); ctx.fillRect(-1, 13, 2, 2);

      // Twin brass tilt struts + angled top solar panel
      var deckY = -22 - deckLift;
      ctx.fillStyle = outline;
      ctx.fillRect(-14, deckY + 4, 4, -deckY - 16); ctx.fillRect(10, deckY + 4, 4, -deckY - 16);
      ctx.fillStyle = brass;
      ctx.fillRect(-13, deckY + 5, 2, -deckY - 18); ctx.fillRect(11, deckY + 5, 2, -deckY - 18);

      // Tier 2 articulated brass tending arm
      if (!isSleeping && tier >= 2) {
        var nod = reduced ? 0 : (armMistTimer > 0 ? Math.round(Math.sin(t * 14) * 2) : Math.round(Math.sin(t * 1.6) * 2));
        ctx.fillStyle = outline; ctx.fillRect(24, -6, 8, 10);
        ctx.fillStyle = brassDark; ctx.fillRect(25, -5, 6, 8);
        ctx.fillStyle = outline; ctx.fillRect(30, -14 + nod, 14, 6);
        ctx.fillStyle = brass; ctx.fillRect(31, -13 + nod, 12, 4);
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
        }
      }

      // Solar panel canopy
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

      // Sensor lens
      ctx.fillStyle = outline; ctx.fillRect(12, -18, 9, 6);
      ctx.fillStyle = brass; ctx.fillRect(13, -17, 7, 4);
      ctx.fillStyle = visor; ctx.fillRect(15, -17, 4, 4);
      ctx.fillStyle = '#92ede6'; ctx.fillRect(16, -16, 2, 2);

      // 32x16 LED Visor
      ctx.fillStyle = brassDark; ctx.fillRect(-18, -11, 36, 20);
      ctx.fillStyle = visor; ctx.fillRect(-16, -9, 32, 16);
      ctx.fillStyle = '#2e565c'; ctx.fillRect(-14, -7, 8, 2);

      ctx.fillStyle = eyeColor;
      if (isSleeping || isNapping || blink) {
        ctx.fillRect(-11, 0, 7, 2); ctx.fillRect(4, 0, 7, 2);
      } else if (workState === 'analyzing') {
        // 8-dot retro pixel loading ring inside visor
        var ringDots = [[-1, -7], [3, -6], [4, -2], [3, 2], [-1, 3], [-5, 2], [-6, -2], [-5, -6]];
        var ringColors = ['#fffef0', '#ffe384', '#8ceee2', '#4caea8', '#295257', '#295257', '#295257', '#295257'];
        var head = reduced ? 0 : (Math.floor(t * 7.5) % 8);
        for (var rd = 0; rd < 8; rd++) {
          ctx.fillStyle = ringColors[(head - rd + 8) % 8];
          ctx.fillRect(ringDots[rd][0], ringDots[rd][1], 2, 2);
        }
      } else if (workState === 'researching') {
        // 7-bar pixel waveform + live progress bar inside visor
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
        var bx = 30, by = topY - 12 + (reduced ? 0 : Math.round(Math.sin(t * 3.8) * 1.4));
        ctx.fillStyle = '#253c33'; ctx.fillRect(bx - 12, by - 10, 24, 16); ctx.fillRect(bx - 10, by + 6, 4, 3);
        ctx.fillStyle = '#fff8ea'; ctx.fillRect(bx - 10, by - 8, 20, 12); ctx.fillRect(bx - 8, by + 4, 2, 2);
        if (hoverTarget === 'lumen') {
          ctx.fillStyle = '#e06c7a'; ctx.fillRect(bx - 4, by - 5, 3, 3); ctx.fillRect(bx + 1, by - 5, 3, 3); ctx.fillRect(bx - 3, by - 2, 6, 2); ctx.fillRect(bx - 1, by, 2, 1);
        } else {
          ctx.fillStyle = '#2e8459'; ctx.fillRect(bx - 6, by - 3, 2, 2); ctx.fillRect(bx - 1, by - 3, 2, 2); ctx.fillRect(bx + 4, by - 3, 2, 2);
        }
      }
      ctx.restore();
    }

    function drawTenderMiniBot(x, y, t, reduced) {
      var px = Math.round(x + (reduced ? 0 : Math.sin(t * 0.9) * 3));
      var py = Math.round(y);
      ctx.fillStyle = 'rgba(28, 22, 18, 0.34)'; ctx.fillRect(px - 7, py + 6, 14, 2);
      ctx.fillStyle = '#2c2520'; ctx.fillRect(px - 5, py + 2, 4, 4); ctx.fillRect(px + 1, py + 2, 4, 4);
      ctx.fillStyle = '#2d2621'; ctx.fillRect(px - 6, py - 5, 12, 8);
      ctx.fillStyle = '#eef2df'; ctx.fillRect(px - 5, py - 4, 10, 6);
      ctx.fillStyle = '#5eb86c'; ctx.fillRect(px + 2, py - 2, 2, 2);
      ctx.fillStyle = '#296c7a'; ctx.fillRect(px - 6, py - 7, 12, 2);
      ctx.fillStyle = '#182f33'; ctx.fillRect(px - 4, py - 3, 5, 3);
      ctx.fillStyle = '#ffe384'; ctx.fillRect(px - 3, py - 2, 1, 1); ctx.fillRect(px - 1, py - 2, 1, 1);
    }

    function draw3DPrinter(x, y, t, state, reduced) {
      var isPrinting = Boolean(state && state.activePrint);
      var progress = isPrinting ? clamp(state.activePrint.elapsed / Math.max(1, state.activePrint.duration), 0, 1) : 0;
      var px = Math.round(x);
      var py = Math.round(y);
      ctx.fillStyle = 'rgba(36, 24, 14, 0.42)'; ctx.fillRect(px - 14, py + 17, 28, 3);
      ctx.fillStyle = '#3a2f24'; ctx.fillRect(px - 12, py + 11, 24, 7);
      ctx.fillStyle = '#355c57'; ctx.fillRect(px - 11, py + 12, 22, 5);
      ctx.fillStyle = '#c49b56'; ctx.fillRect(px - 11, py + 12, 22, 1);
      ctx.fillStyle = isPrinting ? ('rgba(255, 204, 110, ' + (reduced ? 0.92 : (0.62 + 0.34 * Math.sin(t * 7))).toFixed(2) + ')') : '#76bf9a';
      ctx.fillRect(px + 7, py + 14, 2, 2);
      ctx.fillStyle = '#3a2f24'; ctx.fillRect(px - 11, py - 7, 3, 19); ctx.fillRect(px + 8, py - 7, 3, 19); ctx.fillRect(px - 11, py - 7, 22, 3);
      ctx.fillStyle = '#a98144'; ctx.fillRect(px - 10, py - 6, 1, 17); ctx.fillRect(px + 9, py - 6, 1, 17);
      ctx.fillStyle = '#cfa85d'; ctx.fillRect(px - 10, py - 6, 20, 1);
      ctx.fillStyle = '#3a2f24'; ctx.fillRect(px - 5, py - 12, 10, 6);
      ctx.fillStyle = '#4e8a77'; ctx.fillRect(px - 4, py - 11, 8, 4);
      ctx.fillStyle = '#d4c3a3'; ctx.fillRect(px - 1, py - 10, 2, 2);
      ctx.fillStyle = '#2d2822'; ctx.fillRect(px - 8, py + 9, 16, 2);
      if (isPrinting) {
        ctx.fillStyle = 'rgba(245, 176, 88, 0.28)'; ctx.fillRect(px - 7, py + 8, 14, 2);
        var objH = Math.max(1, Math.round(progress * 8));
        ctx.fillStyle = '#7bb89a'; ctx.fillRect(px - 4, py + 9 - objH, 8, objH);
        var nozzleX = px + (reduced ? 0 : Math.round(Math.sin(t * 5.2) * 4));
        var railY = py + 6 - objH;
        ctx.fillStyle = '#5c554a'; ctx.fillRect(px - 9, railY, 18, 2);
        ctx.fillStyle = '#b88f4c'; ctx.fillRect(nozzleX - 2, railY - 2, 4, 3);
        ctx.fillStyle = '#ffd985'; ctx.fillRect(nozzleX, railY + 2, 1, 1);
      } else {
        ctx.fillStyle = '#5c554a'; ctx.fillRect(px - 9, py + 1, 18, 2);
        ctx.fillStyle = '#b88f4c'; ctx.fillRect(px - 6, py, 3, 3);
      }
    }

    function drawSparePots() {
      ctx.fillStyle = '#2c2017'; ctx.fillRect(236, 147, 10, 9); ctx.fillRect(247, 150, 8, 6);
      ctx.fillStyle = '#a46444'; ctx.fillRect(237, 148, 8, 7); ctx.fillRect(248, 151, 6, 4);
      ctx.fillStyle = '#c47b54'; ctx.fillRect(236, 147, 10, 2); ctx.fillRect(247, 150, 8, 1);
    }

    function hitGameSpot(pt, state) {
      if (!state || !state.introComplete) return null;
      // Lumen first (foreground hero)
      var ldx = pt.x - LUMEN_POS.x, ldy = pt.y - LUMEN_POS.y;
      if (ldx * ldx + ldy * ldy <= 22 * 22) return 'lumen';
      // Refurbished Solar 3D Printer
      if (state.printerUnlocked && pt.x >= PRINTER_RECT.x && pt.x <= PRINTER_RECT.x + PRINTER_RECT.w && pt.y >= PRINTER_RECT.y && pt.y <= PRINTER_RECT.y + PRINTER_RECT.h) return 'printer';
      // Salvaged Battery Bank
      var hasBatt = Boolean((state.units && state.units.battery_bank > 0) || (state.completedCoopIds && state.completedCoopIds.salvage_battery_pack));
      if (hasBatt && pt.x >= BATTERY_RECT.x && pt.x <= BATTERY_RECT.x + BATTERY_RECT.w && pt.y >= BATTERY_RECT.y && pt.y <= BATTERY_RECT.y + BATTERY_RECT.h) return 'battery';
      // Tools (Build & Salvage)
      if ((!opts.canOpenTab || opts.canOpenTab('build')) && pt.x >= TOOLS_RECT.x && pt.x <= TOOLS_RECT.x + TOOLS_RECT.w && pt.y >= TOOLS_RECT.y && pt.y <= TOOLS_RECT.y + TOOLS_RECT.h) return 'tools';
      // Left Shelf (Research & Blueprints)
      if ((!opts.canOpenTab || opts.canOpenTab('upgrades')) && pt.x >= SHELF_RECT.x && pt.x <= SHELF_RECT.x + SHELF_RECT.w && pt.y >= SHELF_RECT.y && pt.y <= SHELF_RECT.y + SHELF_RECT.h) return 'shelf_upg';
      // Sunlit Bays 0..5
      for (var i = 0; i < (state.planterCount || 2); i++) {
        var r = getBayRect(i);
        if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y - 4 && pt.y <= r.y + r.h) return 'bay_' + i;
      }
      // Shaded Mushroom Rack Bays 6..11
      if (state.unlockedCrops && state.unlockedCrops.mycelium) {
        for (var j = 0; j < (state.shadeBayCount || 0); j++) {
          var sr = getBayRect(6 + j);
          if (pt.x >= sr.x && pt.x <= sr.x + sr.w && pt.y >= sr.y - 2 && pt.y <= sr.y + sr.h) return 'bay_' + (6 + j);
        }
      }
      // Clickable Skylight Glass (Wipe Roof Panels)
      if (pt.x >= SKYLIGHT_RECT.x && pt.x <= SKYLIGHT_RECT.x + SKYLIGHT_RECT.w && pt.y >= SKYLIGHT_RECT.y && pt.y <= SKYLIGHT_RECT.y + SKYLIGHT_RECT.h) return 'skylight';
      return null;
    }

    function draw(dt, state) {
      var reduced = Boolean(state && state.settings && state.settings.reducedMotion);
      var goal = Sunseed.getBiomeGoal(state ? state.biomeIndex : 0, state ? state.season : 1);
      var p = state ? clamp(state.scrubbed / goal, 0, 1) : 0;
      var wInfo = (state && state.introComplete && Sunseed.getWeatherInfo)
        ? Sunseed.getWeatherInfo(state)
        : { phase: 'sun', sunMult: 1.0 };

      time += dt;
      if (armMistTimer > 0) armMistTimer = Math.max(0, armMistTimer - dt);
      ctx.imageSmoothingEnabled = false;

      // Painted prologue panels & era postcards stay crisp full-res 640x360
      if (sceneImageSrc) {
        var sImg = loadImg(sceneImageSrc, sceneImageSrc);
        ctx.fillStyle = '#2c3d35';
        ctx.fillRect(0, 0, W, H);
        if (sImg && sImg.complete && sImg.naturalWidth > 0) {
          ctx.drawImage(sImg, 0, 0, W, H);
        }
        return;
      }

      // Unified 320x180 16-bit pixel greenhouse (scaled 2x -> 640x360)
      ctx.save();
      ctx.scale(2, 2);

      drawOutdoorWorld(state, p, wInfo, reduced);
      drawGlasshouseShell(state, p, reduced);
      drawBayTiers(state, reduced);

      // Gentle drifting sunlit motes
      if (!reduced) {
        for (var m = 0; m < motes.length; m++) {
          var mt = motes[m];
          var mx = Math.round(mt.x + Math.sin(time * 0.45 + mt.phase) * 7);
          var my = Math.round(((mt.y - time * mt.speed) % 100 + 100) % 100 + 18);
          var ma = (0.24 + 0.45 * p) * (0.5 + 0.5 * Math.sin(time * 2 + mt.phase));
          ctx.fillStyle = p > 0.5 ? 'rgba(255, 246, 174, ' + ma.toFixed(2) + ')' : 'rgba(245, 232, 198, ' + ma.toFixed(2) + ')';
          ctx.fillRect(mx, my, 1, 1);
        }
      }

      drawWorkbenchPlanks();
      drawMugAndTools(dt, state, reduced);
      drawBatteryBank(state);

      // Steam puffs
      for (var si = steamPuffs.length - 1; si >= 0; si--) {
        var sp = steamPuffs[si];
        sp.age += dt;
        if (sp.age >= sp.life) { steamPuffs.splice(si, 1); continue; }
        sp.y -= 5 * dt;
        sp.x += Math.sin(time * 2 + si) * 2 * dt;
        ctx.fillStyle = 'rgba(255, 252, 240, ' + ((1 - sp.age / sp.life) * 0.55).toFixed(2) + ')';
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 2, 2);
      }

      // Rover or intro folded cloth
      if (introStage === 'explore' || introStage === 'sleeping') {
        drawCanvasCloth(LUMEN_POS.x, LUMEN_POS.y, time, reduced);
        // Dim moody wash during Beats 8-9
        ctx.fillStyle = 'rgba(24, 28, 30, 0.30)';
        ctx.fillRect(0, 0, VW, VH);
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
      } else {
        drawSparePots();
      }

      // Subtle cozy dusk wash
      if (state && state.introComplete && wInfo.phase === 'dusk') {
        ctx.fillStyle = 'rgba(42, 28, 56, 0.09)';
        ctx.fillRect(0, 0, VW, VH);
      }

      // Crisp pixel hover brackets
      if (hoverTarget && state && state.introComplete) {
        if (hoverTarget === 'skylight') drawHoverBrackets(SKYLIGHT_RECT.x + 1, SKYLIGHT_RECT.y + 1, SKYLIGHT_RECT.w - 2, SKYLIGHT_RECT.h - 2, '#ffe89c');
        else if (hoverTarget === 'lumen') drawHoverBrackets(LUMEN_POS.x - 19, LUMEN_POS.y - 22, 38, 37, '#ffe89c');
        else if (hoverTarget === 'printer') drawHoverBrackets(PRINTER_RECT.x, PRINTER_RECT.y, PRINTER_RECT.w, PRINTER_RECT.h, '#ffe89c');
        else if (hoverTarget === 'battery') drawHoverBrackets(BATTERY_RECT.x, BATTERY_RECT.y, BATTERY_RECT.w, BATTERY_RECT.h, '#9ef5cb');
        else if (hoverTarget === 'tools') drawHoverBrackets(TOOLS_RECT.x, TOOLS_RECT.y, TOOLS_RECT.w, TOOLS_RECT.h, '#ffe89c');
        else if (hoverTarget === 'shelf_upg') drawHoverBrackets(SHELF_RECT.x, SHELF_RECT.y, SHELF_RECT.w, SHELF_RECT.h, '#ffe89c');
        else if (hoverTarget.indexOf('bay_') === 0) {
          var hIdx = parseInt(hoverTarget.slice(4), 10);
          var hr = getBayRect(hIdx);
          drawHoverBrackets(hr.x + 1, hr.y - 1, hr.w - 2, hr.h + 1, '#9cf0b4');
        }
      }

      // Burst particles
      for (var pt = particles.length - 1; pt >= 0; pt--) {
        var par = particles[pt];
        par.age += dt;
        if (par.age >= par.life) { particles.splice(pt, 1); continue; }
        par.x += par.vx * dt;
        par.y += par.vy * dt;
        par.vy += 26 * dt;
        ctx.save();
        ctx.globalAlpha = 1 - par.age / par.life;
        ctx.fillStyle = par.color;
        ctx.fillRect(Math.round(par.x), Math.round(par.y), par.size, par.size);
        ctx.restore();
      }

      ctx.restore();

      // Floating feedback popups drawn at crisp 2x native canvas font resolution
      if (floatingTexts.length > 0) {
        ctx.save();
        ctx.font = 'bold 13px ui-monospace, SFMono-Regular, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (var fi = floatingTexts.length - 1; fi >= 0; fi--) {
          var ft = floatingTexts[fi];
          ft.age += dt;
          if (ft.age >= ft.life) { floatingTexts.splice(fi, 1); continue; }
          ft.y -= 14 * dt;
          var alpha = clamp(1 - (ft.age / ft.life) * (ft.age / ft.life), 0, 1);
          var fx = Math.round(ft.x * 2);
          var fy = Math.round(ft.y * 2);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#1c2a24';
          ctx.fillText(ft.text, fx + 1, fy + 1);
          ctx.fillText(ft.text, fx - 1, fy);
          ctx.fillStyle = ft.color;
          ctx.fillText(ft.text, fx, fy);
        }
        ctx.restore();
      }
    }

    function updateHover(ev) {
      if (sceneImageSrc) {
        hoverTarget = null;
        canvas.style.cursor = 'default';
        return;
      }
      var pt = toVirtualCoords(ev);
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

    function handleClick(ev) {
      if (sceneImageSrc) return;
      var state = opts.getState ? opts.getState() : null;
      var pt = toVirtualCoords(ev);

      if (introStage === 'explore') {
        for (var e = 0; e < EXPLORE_SPOTS.length; e++) {
          var es = EXPLORE_SPOTS[e];
          if (opts.isSpotInspected && opts.isSpotInspected(es.id)) continue;
          var edx = pt.x - es.x, edy = pt.y - es.y;
          if (edx * edx + edy * edy <= es.r * es.r) {
            spawnBurst(es.x, es.y - 6, '#ffe89c', 8);
            if (opts.onIntroInspect) opts.onIntroInspect(es.id);
            return;
          }
        }
        return;
      }

      var hit = hitGameSpot(pt, state);
      if (hit === 'lumen') {
        spawnBurst(LUMEN_POS.x, LUMEN_POS.y - 8, '#ffe89c', 8);
        if (opts.onLumenClick) opts.onLumenClick();
      } else if (hit === 'skylight') {
        spawnBurst(pt.x, pt.y, '#c8f5f0', 8);
        if (opts.onSkylightClick) opts.onSkylightClick();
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

    function handleMouseLeave() {
      hoverTarget = null;
      if (opts.onHoverChange) opts.onHoverChange(null);
    }

    canvas.addEventListener('mousemove', updateHover);
    canvas.addEventListener('mouseleave', handleMouseLeave);
    canvas.addEventListener('click', handleClick);
    rafId = window.requestAnimationFrame(loop);

    return {
      setSceneImage: function (src) { sceneImageSrc = src || null; },
      setIntroStage: function (stage) { introStage = stage || 'awake'; },
      triggerHarvestFx: function () { spawnBurst(LUMEN_POS.x + 28, LUMEN_POS.y + 2, '#9cf0b4', 8); },
      triggerArmMistFx: function () {
        armMistTimer = 1.1;
        spawnBurst(LUMEN_POS.x + 31, LUMEN_POS.y - 2, '#9eeef5', 6);
      },
      triggerUpgradeFx: function () { spawnBurst(LUMEN_POS.x, LUMEN_POS.y - 6, '#ffe89c', 12); },
      triggerPrintFx: function () { spawnBurst(PRINTER_POS.x, PRINTER_POS.y + 4, '#9ef5cb', 12); },
      triggerScanFx: function () { spawnBurst(LUMEN_POS.x, LUMEN_POS.y - 9, '#8be8ff', 10); },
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
