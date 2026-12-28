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

    // Crisp 16-bit internal pixel resolution (16:9 matching room art)
    var W = 640;
    var H = 360;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    var time = 0;
    var lastFrame = 0;
    var rafId = null;
    var hoverTarget = null; // 'lumen' | 'sunbeam' | 'bench' | null

    // Lumen sits neatly in the open center-left spot of the wooden workbench
    var LUMEN_POS = { x: 280, y: 292, hitR: 48 };
    // Chipped mug on left of workbench (matches hub-polluted.png framing)
    var MUG_POS = { x: 89, y: 294 };

    // Load room images
    var images = {};
    function loadImg(key, src) {
      var img = new Image();
      img.decoding = 'async';
      img.src = src;
      images[key] = img;
    }

    loadImg('polluted', 'assets/hub-polluted.png');
    Object.keys(BIOME_ROOM_IMAGES).forEach(function (bid) {
      loadImg(bid, BIOME_ROOM_IMAGES[bid]);
    });

    // Live ambient pixel overlays
    var motes = [];
    for (var i = 0; i < 22; i++) {
      motes.push({
        x: 110 + Math.random() * 420,
        y: 36 + Math.random() * 230,
        phase: Math.random() * Math.PI * 2,
        speed: 4 + Math.random() * 7,
        size: i % 3 === 0 ? 3 : 2
      });
    }

    var steamPuffs = [];
    var sunbeams = [];
    var particles = [];
    var floats = [];
    var nextBeamIn = 6.0;
    var steamTimer = 0;

    // Fairy light pixel positions along the inner window arch
    var fairyLights = [
      { x: 132, y: 102 }, { x: 162, y: 82 }, { x: 196, y: 62 },
      { x: 238, y: 46 }, { x: 282, y: 36 }, { x: 326, y: 34 },
      { x: 372, y: 38 }, { x: 416, y: 48 }, { x: 454, y: 64 },
      { x: 492, y: 86 }, { x: 516, y: 108 }
    ];

    function toCanvasCoords(ev) {
      var rect = canvas.getBoundingClientRect();
      var scaleX = W / rect.width;
      var scaleY = H / rect.height;
      return {
        x: (ev.clientX - rect.left) * scaleX,
        y: (ev.clientY - rect.top) * scaleY
      };
    }

    function spawnSunbeam() {
      if (sunbeams.length >= 2) return;
      sunbeams.push({
        x: 165 + Math.random() * 310,
        y: 78 + Math.random() * 115,
        vx: (Math.random() - 0.5) * 12,
        vy: 0,
        r: 16,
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

    function drawPixelLumen(x, y, t, p, state, reduced) {
      var awake = Boolean(state && state.introComplete);
      var bob = (!reduced && awake) ? Math.round(Math.sin(t * 2.4) * 1.6) : 0;
      var blink = awake && !reduced && (t % 4.6) > 4.44;
      var happy = awake && (p >= 0.72 || hoverTarget === 'lumen');

      var px = Math.round(x);
      var py = Math.round(y + bob);

      // Workbench contact shadow
      ctx.fillStyle = 'rgba(28, 22, 18, 0.38)';
      ctx.fillRect(px - 26, Math.round(y) + 26, 52, 7);
      ctx.fillRect(px - 22, Math.round(y) + 33, 44, 3);

      ctx.save();
      ctx.translate(px, py);

      // Outline helper rects (crisp 2px pixel steps matching portrait design!)
      var outline = '#332b26';
      var cream = '#f6eedb';
      var creamShade = '#dcd0b4';
      var brass = '#c9964c';
      var brassDark = '#8f632e';
      var tealEar = '#326d75';
      var tealLight = '#8cded4';
      var visor = '#1c3336';
      var eyeColor = awake ? '#ffe384' : '#9c8a5e';

      // Little feet
      ctx.fillStyle = outline;
      ctx.fillRect(-16, 18, 12, 11);
      ctx.fillRect(4, 18, 12, 11);
      ctx.fillStyle = brass;
      ctx.fillRect(-14, 20, 8, 7);
      ctx.fillRect(6, 20, 8, 7);

      // Hinged solar-panel ears (left & right)
      ctx.save();
      ctx.translate(-26, -6);
      ctx.rotate(awake ? -0.26 : -0.45);
      ctx.fillStyle = outline;
      ctx.fillRect(-10, -16, 16, 28);
      ctx.fillStyle = tealEar;
      ctx.fillRect(-8, -14, 12, 24);
      ctx.fillStyle = tealLight;
      ctx.fillRect(-6, -9, 8, 2);
      ctx.fillRect(-6, -2, 8, 2);
      ctx.fillRect(-6, 5, 8, 2);
      ctx.fillRect(-2, -12, 1, 20);
      ctx.restore();

      ctx.save();
      ctx.translate(26, -6);
      ctx.rotate(awake ? 0.26 : 0.45);
      ctx.fillStyle = outline;
      ctx.fillRect(-6, -16, 16, 28);
      ctx.fillStyle = tealEar;
      ctx.fillRect(-4, -14, 12, 24);
      ctx.fillStyle = tealLight;
      ctx.fillRect(-2, -9, 8, 2);
      ctx.fillRect(-2, -2, 8, 2);
      ctx.fillRect(-2, 5, 8, 2);
      ctx.fillRect(2, -12, 1, 20);
      ctx.restore();

      // Tiny curled antenna & two-leaf sprout on top
      ctx.fillStyle = '#477e4c';
      ctx.fillRect(-2, -33, 4, 9);
      ctx.fillStyle = brassDark;
      ctx.fillRect(-6, -25, 12, 4);
      ctx.fillStyle = '#7ad174';
      ctx.fillRect(-11, -38, 9, 5);
      ctx.fillRect(2, -39, 10, 5);
      ctx.fillStyle = '#a9ea8a';
      ctx.fillRect(-9, -37, 5, 2);
      ctx.fillRect(4, -38, 5, 2);

      // Rounded cream chassis head/body
      ctx.fillStyle = outline;
      ctx.fillRect(-23, -21, 46, 42);
      ctx.fillRect(-26, -17, 52, 34);
      ctx.fillStyle = cream;
      ctx.fillRect(-21, -19, 42, 38);
      ctx.fillRect(-24, -15, 48, 30);
      // Warm bottom shading
      ctx.fillStyle = creamShade;
      ctx.fillRect(-21, 13, 42, 6);

      // Corner brass rivets
      ctx.fillStyle = brass;
      ctx.fillRect(-19, -15, 3, 3);
      ctx.fillRect(16, -15, 3, 3);
      ctx.fillRect(-19, 12, 3, 3);
      ctx.fillRect(16, 12, 3, 3);

      // Dark visor screen with brass rim
      ctx.fillStyle = brassDark;
      ctx.fillRect(-17, -11, 34, 21);
      ctx.fillStyle = visor;
      ctx.fillRect(-15, -9, 30, 17);

      // Eyes
      ctx.fillStyle = eyeColor;
      if (!awake) {
        // Gentle low-power sleeping dashes
        ctx.fillRect(-11, -1, 7, 2);
        ctx.fillRect(4, -1, 7, 2);
      } else if (blink) {
        ctx.fillRect(-11, -1, 7, 2);
        ctx.fillRect(4, -1, 7, 2);
      } else if (happy) {
        // Cute ^ ^ pixel smiling eyes
        ctx.fillRect(-10, -2, 2, 2);
        ctx.fillRect(-8, -4, 3, 2);
        ctx.fillRect(-5, -2, 2, 2);
        ctx.fillRect(5, -2, 2, 2);
        ctx.fillRect(7, -4, 3, 2);
        ctx.fillRect(10, -2, 2, 2);
      } else {
        ctx.fillRect(-10, -5, 5, 7);
        ctx.fillRect(5, -5, 5, 7);
        ctx.fillStyle = '#fffdf0';
        ctx.fillRect(-9, -4, 2, 2);
        ctx.fillRect(6, -4, 2, 2);
      }

      // Rosy blush pixels
      if (awake) {
        ctx.fillStyle = '#e58e7e';
        ctx.fillRect(-13, 3, 4, 2);
        ctx.fillRect(9, 3, 4, 2);
      }

      // Tiny glowing emerald heart LED on front trim
      var heartPulse = (!reduced && awake) ? (0.65 + 0.35 * Math.sin(t * 3.1)) : 0.45;
      ctx.fillStyle = awake ? 'rgba(98, 232, 168, ' + heartPulse.toFixed(2) + ')' : '#5e8c77';
      ctx.fillRect(-2, 14, 4, 3);
      ctx.fillRect(-1, 17, 2, 1);

      // Subtle floating pixel bubble cue when hovered or when unread chat waits
      var hasUnread = Boolean(opts.hasUnreadChat && opts.hasUnreadChat());
      if (awake && (hoverTarget === 'lumen' || hasUnread)) {
        var bx = 26;
        var by = -38 + (reduced ? 0 : Math.round(Math.sin(t * 3.8) * 1.5));
        ctx.fillStyle = '#253c33';
        ctx.fillRect(bx - 12, by - 10, 24, 16);
        ctx.fillRect(bx - 10, by + 6, 4, 3);
        ctx.fillStyle = '#fff8ea';
        ctx.fillRect(bx - 10, by - 8, 20, 12);
        ctx.fillRect(bx - 8, by + 4, 2, 2);
        // Three warm pixel dots or tiny heart inside bubble
        if (hoverTarget === 'lumen') {
          ctx.fillStyle = '#e06c7a';
          ctx.fillRect(bx - 4, by - 5, 3, 3);
          ctx.fillRect(bx + 1, by - 5, 3, 3);
          ctx.fillRect(bx - 3, by - 2, 6, 2);
          ctx.fillRect(bx - 1, by, 2, 1);
        } else {
          ctx.fillStyle = '#3d7a5b';
          ctx.fillRect(bx - 6, by - 3, 2, 2);
          ctx.fillRect(bx - 1, by - 3, 2, 2);
          ctx.fillRect(bx + 4, by - 3, 2, 2);
        }
      }

      ctx.restore();
    }

    function drawPixelSunbeam(sb, t, reduced) {
      var fade = sb.age < 0.7 ? sb.age / 0.7 : (sb.life - sb.age < 1.2 ? (sb.life - sb.age) / 1.2 : 1);
      var x = Math.round(sb.x);
      var y = Math.round(sb.y);
      var pulse = reduced ? 0 : Math.round(Math.sin(t * 4.5) * 1.5);
      var r = 8 + pulse;

      ctx.save();
      ctx.globalAlpha = fade;

      // Crisp pixel-diamond glow halo
      ctx.fillStyle = sb.kind === 'sun' ? 'rgba(255, 241, 150, 0.35)' : 'rgba(155, 245, 190, 0.35)';
      ctx.fillRect(x - r - 4, y - r - 4, (r + 4) * 2, (r + 4) * 2);

      // 4-point pixel star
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

      // Base fallback color while images load
      ctx.fillStyle = '#4e5850';
      ctx.fillRect(0, 0, W, H);

      // Draw polluted base greenhouse room
      var pollImg = images.polluted;
      if (pollImg && pollImg.complete && pollImg.naturalWidth > 0) {
        ctx.drawImage(pollImg, 0, 0, W, H);
      }

      // Cross-fade vibrant restored biome room cleanly on top
      var bloomImg = images[biome.id] || images.smog_valley;
      if (bloomImg && bloomImg.complete && bloomImg.naturalWidth > 0 && p > 0) {
        ctx.save();
        // Slight floor so early restoration starts glowing gently right away
        var vis = clamp(p * 1.05, 0, 1);
        ctx.globalAlpha = vis;
        ctx.drawImage(bloomImg, 0, 0, W, H);
        ctx.restore();
      }

      // Soft slanted golden sunbeams through arched window
      ctx.save();
      var beamAlpha = 0.04 + 0.09 * p;
      ctx.fillStyle = 'rgba(255, 244, 188, ' + beamAlpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(220, 26);
      ctx.lineTo(310, 26);
      ctx.lineTo(410, 310);
      ctx.lineTo(270, 310);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Twinkling warm golden fairy lights along window arch (>15% or after intro)
      if (!reduced && (p > 0.1 || (state && state.introComplete))) {
        var lightOpacity = clamp(0.35 + p * 0.65, 0.35, 1);
        for (var fl = 0; fl < fairyLights.length; fl++) {
          var lgt = fairyLights[fl];
          var tw = 0.55 + 0.45 * Math.sin(time * 2.1 + fl * 1.3);
          ctx.fillStyle = 'rgba(255, 224, 128, ' + (lightOpacity * tw).toFixed(2) + ')';
          ctx.fillRect(lgt.x - 2, lgt.y - 2, 5, 5);
          ctx.fillStyle = 'rgba(255, 252, 220, ' + (lightOpacity * tw).toFixed(2) + ')';
          ctx.fillRect(lgt.x - 1, lgt.y - 1, 2, 2);
        }
      }

      // Rising pixel tea steam from the chipped mug on the left
      if (state && state.introComplete && !reduced) {
        steamTimer += dt;
        if (steamTimer > 0.55) {
          steamTimer = 0;
          steamPuffs.push({
            x: MUG_POS.x + (Math.random() - 0.5) * 6,
            y: MUG_POS.y - 4,
            age: 0,
            life: 2.2
          });
        }
      }
      for (var stIdx = steamPuffs.length - 1; stIdx >= 0; stIdx--) {
        var sp = steamPuffs[stIdx];
        sp.age += dt;
        if (sp.age >= sp.life) {
          steamPuffs.splice(stIdx, 1);
          continue;
        }
        sp.y -= 10 * dt;
        sp.x += Math.sin(time * 2 + stIdx) * 4 * dt;
        var sa = (1 - sp.age / sp.life) * 0.55;
        ctx.fillStyle = 'rgba(255, 252, 240, ' + sa.toFixed(2) + ')';
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 3, 3);
      }

      // Floating golden dust motes / sunlit spores inside window light
      if (!reduced) {
        for (var m = 0; m < motes.length; m++) {
          var mt = motes[m];
          var mx = Math.round(mt.x + Math.sin(time * 0.45 + mt.phase) * 14);
          var my = Math.round(((mt.y - time * mt.speed) % 240 + 240) % 240 + 30);
          var ma = (0.28 + 0.48 * p) * (0.5 + 0.5 * Math.sin(time * 2 + mt.phase));
          ctx.fillStyle = p > 0.5
            ? 'rgba(255, 246, 174, ' + ma.toFixed(2) + ')'
            : 'rgba(245, 232, 198, ' + ma.toFixed(2) + ')';
          ctx.fillRect(mx, my, mt.size, mt.size);
        }
      }

      // Cute animated Pixel Lumen sitting on the workbench
      drawPixelLumen(LUMEN_POS.x, LUMEN_POS.y, time, p, state, reduced);

      // Clickable drifting sunbeams across the arched window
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

      // Pixel burst particles
      for (var pt = particles.length - 1; pt >= 0; pt--) {
        var par = particles[pt];
        par.age += dt;
        if (par.age >= par.life) {
          particles.splice(pt, 1);
          continue;
        }
        par.x += par.vx * dt;
        par.y += par.vy * dt;
        par.vy += 46 * dt;
        var pa = 1 - par.age / par.life;
        ctx.save();
        ctx.globalAlpha = pa;
        ctx.fillStyle = par.color;
        ctx.fillRect(Math.round(par.x), Math.round(par.y), par.size, par.size);
        ctx.restore();
      }

      // Floating pixel gain text
      for (var fv = floats.length - 1; fv >= 0; fv--) {
        var ft = floats[fv];
        ft.age += dt;
        if (ft.age >= ft.life) {
          floats.splice(fv, 1);
          continue;
        }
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
      var pt = toCanvasCoords(ev);
      var prev = hoverTarget;
      hoverTarget = null;

      for (var i = sunbeams.length - 1; i >= 0; i--) {
        var sb = sunbeams[i];
        var dx = pt.x - sb.x;
        var dy = pt.y - sb.y;
        if (dx * dx + dy * dy <= 28 * 28) {
          hoverTarget = 'sunbeam';
          break;
        }
      }
      if (!hoverTarget) {
        var ldx = pt.x - LUMEN_POS.x;
        var ldy = pt.y - LUMEN_POS.y;
        if (ldx * ldx + ldy * ldy <= LUMEN_POS.hitR * LUMEN_POS.hitR) {
          hoverTarget = 'lumen';
        }
      }
      if (hoverTarget !== prev && opts.onHoverChange) {
        opts.onHoverChange(hoverTarget);
      }
      canvas.style.cursor = hoverTarget ? 'pointer' : 'crosshair';
    }

    function handleClick(ev) {
      var state = opts.getState ? opts.getState() : null;
      var pt = toCanvasCoords(ev);

      // 1. Click drifting sunbeam first
      for (var i = sunbeams.length - 1; i >= 0; i--) {
        var sb = sunbeams[i];
        var dx = pt.x - sb.x;
        var dy = pt.y - sb.y;
        if (dx * dx + dy * dy <= 30 * 30) {
          sunbeams.splice(i, 1);
          if (opts.onSunbeamChange) opts.onSunbeamChange(sunbeams.length);
          spawnBurst(sb.x, sb.y, sb.kind === 'sun' ? '#ffe878' : '#96f0b3', 14);
          var label = opts.onSunbeamClick ? opts.onSunbeamClick() : '+Sunbeam!';
          addFloatText(sb.x, sb.y - 8, label || '+Sunbeam!', '#fff8c4');
          return;
        }
      }

      // 2. Click Lumen on the workbench to chat!
      var ldx = pt.x - LUMEN_POS.x;
      var ldy = pt.y - LUMEN_POS.y;
      if (ldx * ldx + ldy * ldy <= LUMEN_POS.hitR * LUMEN_POS.hitR) {
        spawnBurst(LUMEN_POS.x, LUMEN_POS.y - 16, '#ffe89c', 8);
        if (state && state.introComplete && opts.onLumenClick) {
          opts.onLumenClick();
        }
        return;
      }

      // 3. Otherwise gentle scrub puff on the greenhouse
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
      var state = opts.getState ? opts.getState() : null;
      draw(dt, state);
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
      resize: function () {},
      triggerScrubFx: function () {
        spawnBurst(LUMEN_POS.x + 8, LUMEN_POS.y - 12, '#9cf0b4', 8);
      },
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
