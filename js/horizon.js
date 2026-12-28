(function () {
  'use strict';

  var Sunseed = (window.Sunseed = window.Sunseed || {});

  function hexToRgb(hex) {
    var clean = String(hex).replace('#', '');
    var n = parseInt(clean, 16);
    return {
      r: (n >> 16) & 255,
      g: (n >> 8) & 255,
      b: n & 255
    };
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerpColor(hexA, hexB, t) {
    var a = hexToRgb(hexA);
    var b = hexToRgb(hexB);
    var r = Math.round(lerp(a.r, b.r, t));
    var g = Math.round(lerp(a.g, b.g, t));
    var bl = Math.round(lerp(a.b, b.b, t));
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  function createHorizon(canvas, options) {
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    var opts = options || {};
    var width = 800;
    var height = 300;
    var time = 0;
    var lastFrame = 0;
    var rafId = null;

    var sunbeams = [];
    var particles = [];
    var floats = [];
    var birds = [];
    var fireflies = [];
    var nextBeamIn = 6.5;

    for (var b = 0; b < 5; b++) {
      birds.push({
        x: Math.random() * 800,
        y: 42 + Math.random() * 75,
        speed: 18 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        size: 5 + Math.random() * 3
      });
    }

    for (var f = 0; f < 16; f++) {
      fireflies.push({
        x: Math.random() * 800,
        y: 120 + Math.random() * 150,
        phase: Math.random() * Math.PI * 2,
        drift: 8 + Math.random() * 14
      });
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnSunbeam() {
      if (sunbeams.length >= 2) return;
      sunbeams.push({
        x: width * (0.18 + Math.random() * 0.64),
        y: height * (0.18 + Math.random() * 0.38),
        vx: (Math.random() - 0.5) * 14,
        vy: 5 + Math.random() * 6,
        r: 18,
        age: 0,
        life: 14,
        kind: Math.random() < 0.55 ? 'sun' : 'spore'
      });
      if (opts.onSunbeamChange) opts.onSunbeamChange(sunbeams.length);
    }

    function spawnBurst(x, y, color, count) {
      for (var i = 0; i < count; i++) {
        var ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        var spd = 25 + Math.random() * 55;
        particles.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 15,
          life: 0.7 + Math.random() * 0.4,
          age: 0,
          r: 2.5 + Math.random() * 3,
          color: color
        });
      }
    }

    function addFloatText(x, y, text, color) {
      floats.push({
        x: x,
        y: y,
        text: text,
        color: color || '#fffdf2',
        age: 0,
        life: 1.4
      });
    }

    function drawTree(x, groundY, scale, p) {
      var h = 22 * scale * (0.3 + 0.7 * p);
      ctx.fillStyle = '#5c4636';
      ctx.fillRect(x - 2.2 * scale, groundY - h * 0.5, 4.4 * scale, h * 0.52);

      var crownR = 11 * scale * (0.25 + 0.75 * p);
      ctx.fillStyle = lerpColor('#6f7256', '#3d945f', p);
      ctx.beginPath();
      ctx.arc(x, groundY - h * 0.75, crownR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = lerpColor('#808462', '#64ba74', p);
      ctx.beginPath();
      ctx.arc(x - crownR * 0.3, groundY - h * 0.92, crownR * 0.58, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawTurbine(x, groundY, h, spin, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#eef5ee';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.lineTo(x, groundY - h);
      ctx.stroke();

      ctx.translate(x, groundY - h);
      ctx.rotate(spin);
      ctx.fillStyle = '#fffdf7';
      for (var i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(4, -h * 0.22, 1.5, -h * 0.42);
        ctx.quadraticCurveTo(-2.5, -h * 0.22, 0, 0);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#477e66';
      ctx.fill();
      ctx.restore();
    }

    function drawLumen(x, y, t, p, reduced) {
      var bob = reduced ? 0 : Math.sin(t * 2.2) * 2.2;
      var happy = p >= 0.75;
      var blink = !reduced && (t % 4.5) > 4.35;

      ctx.save();
      ctx.translate(x, y + bob);

      // Soft ground shadow
      ctx.fillStyle = 'rgba(20, 34, 24, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 26 - bob * 0.5, 22, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny sprout growing beside Lumen as biome heals
      if (p > 0.08) {
        var sp = clamp((p - 0.08) / 0.6, 0, 1);
        ctx.strokeStyle = '#387c53';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(28, 24);
        ctx.quadraticCurveTo(30, 24 - 16 * sp, 34, 24 - 22 * sp);
        ctx.stroke();
        if (sp > 0.25) {
          ctx.fillStyle = '#73c675';
          ctx.beginPath();
          ctx.ellipse(37, 24 - 23 * sp, 5.5 * sp, 3 * sp, -0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(29, 24 - 16 * sp, 4.5 * sp, 2.5 * sp, 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Solar-panel ears
      var earTilt = lerp(0.5, 0.22, p);
      ctx.save();
      ctx.translate(-17, -2);
      ctx.rotate(-earTilt);
      ctx.fillStyle = '#2d6a6a';
      ctx.strokeStyle = '#1d3535';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-6, -10, 11, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#8fe0d2';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-4, -3);
      ctx.lineTo(3, -3);
      ctx.moveTo(-4, 4);
      ctx.lineTo(3, 4);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(17, -2);
      ctx.rotate(earTilt);
      ctx.fillStyle = '#2d6a6a';
      ctx.strokeStyle = '#1d3535';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-5, -10, 11, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#8fe0d2';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-3, -3);
      ctx.lineTo(4, -3);
      ctx.moveTo(-3, 4);
      ctx.lineTo(4, 4);
      ctx.stroke();
      ctx.restore();

      // Feet
      ctx.fillStyle = '#d49a62';
      ctx.strokeStyle = '#2a362e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-11, 17, 8, 7, 3);
      ctx.roundRect(3, 17, 8, 7, 3);
      ctx.fill();
      ctx.stroke();

      // Little head sprout antenna
      ctx.strokeStyle = '#3b7b55';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.quadraticCurveTo(2, -24, 7, -25);
      ctx.stroke();
      ctx.fillStyle = '#7cd17d';
      ctx.beginPath();
      ctx.ellipse(9, -25.5, 4.8, 2.6, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Main rounded body
      ctx.fillStyle = '#f8f2e2';
      ctx.strokeStyle = '#27342c';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-17, -16, 34, 34, 14);
      ctx.fill();
      ctx.stroke();

      // Visor screen
      ctx.fillStyle = '#203535';
      ctx.beginPath();
      ctx.roundRect(-12, -9, 24, 15, 6);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#ffe287';
      ctx.strokeStyle = '#ffe287';
      if (blink) {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-8, -1.5);
        ctx.lineTo(-3, -1.5);
        ctx.moveTo(3, -1.5);
        ctx.lineTo(8, -1.5);
        ctx.stroke();
      } else if (happy) {
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(-5.5, -0.5, 3, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(5.5, -0.5, 3, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-5.5, -1.8, 2.8, 0, Math.PI * 2);
        ctx.arc(5.5, -1.8, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fffdf5';
        ctx.beginPath();
        ctx.arc(-4.7, -2.6, 0.9, 0, Math.PI * 2);
        ctx.arc(6.3, -2.6, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Blush
      ctx.fillStyle = 'rgba(242, 158, 130, 0.65)';
      ctx.beginPath();
      ctx.ellipse(-9, 2.2, 2.3, 1.1, 0, 0, Math.PI * 2);
      ctx.ellipse(9, 2.2, 2.3, 1.1, 0, 0, Math.PI * 2);
      ctx.fill();

      // Chest light
      ctx.fillStyle = lerpColor('#98b49e', '#65e09b', p);
      ctx.beginPath();
      ctx.arc(0, 11.5, 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawBiomeDetails(biomeId, p, horizonY, spin) {
      var w = width;
      var h = height;

      if (biomeId === 'smog_valley') {
        // Old smokestacks fading under climbing vines
        var stacks = [0.22, 0.28, 0.68];
        for (var i = 0; i < stacks.length; i++) {
          var sx = w * stacks[i];
          var sh = 52 + (i % 2) * 18;
          ctx.fillStyle = lerpColor('#544c49', '#7d7a6f', p);
          ctx.fillRect(sx - 8, horizonY - sh, 16, sh + 4);
          // Smoke puff dissipates as p increases
          if (p < 0.72) {
            ctx.fillStyle = 'rgba(130, 122, 118, ' + ((0.45 * (1 - p / 0.72)).toFixed(3)) + ')';
            ctx.beginPath();
            ctx.arc(sx + Math.sin(time * 0.7 + i) * 8, horizonY - sh - 12 - (time * 8 + i * 10) % 24, 11, 0, Math.PI * 2);
            ctx.fill();
          }
          // Climbing greenery
          if (p > 0.25) {
            ctx.fillStyle = '#4c995d';
            var vineH = sh * clamp((p - 0.25) / 0.6, 0, 1);
            ctx.fillRect(sx - 9, horizonY - vineH, 6, vineH);
            ctx.beginPath();
            ctx.arc(sx + 5, horizonY - vineH * 0.7, 5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Greenhouse dome
        if (p > 0.12) {
          ctx.save();
          ctx.globalAlpha = clamp((p - 0.12) / 0.35, 0, 0.9);
          ctx.fillStyle = 'rgba(220, 245, 236, 0.65)';
          ctx.strokeStyle = '#366b52';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(w * 0.5, horizonY + 14, 34, Math.PI, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        // Wind turbines & trees
        if (p > 0.35) {
          var tAlpha = clamp((p - 0.35) / 0.4, 0, 1);
          drawTurbine(w * 0.78, horizonY + 4, 62, spin, tAlpha);
          drawTurbine(w * 0.87, horizonY + 10, 48, spin * 0.9 + 1.1, tAlpha);
        }
        var treeSpots = [0.08, 0.15, 0.36, 0.61, 0.92];
        for (var j = 0; j < treeSpots.length; j++) {
          if (p > 0.18 + j * 0.08) {
            drawTree(w * treeSpots[j], horizonY + 16 + (j % 2) * 14, 0.9 + (j % 3) * 0.15, p);
          }
        }
      } else if (biomeId === 'rust_harbor') {
        // Water band
        var waterY = horizonY + 8;
        var waterColor = lerpColor('#3f484b', '#2e93a1', p);
        ctx.fillStyle = waterColor;
        ctx.fillRect(0, waterY, w, h - waterY);
        // Gentle shimmer ripples
        ctx.strokeStyle = 'rgba(235, 250, 252, ' + (0.18 + 0.25 * p).toFixed(2) + ')';
        ctx.lineWidth = 1.6;
        for (var r = 0; r < 6; r++) {
          var ry = waterY + 16 + r * 14;
          var rx = ((r * 137 + time * 14) % (w + 100)) - 50;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + 46, ry);
          ctx.stroke();
        }
        // Old lighthouse / harbor crane
        ctx.fillStyle = lerpColor('#615551', '#f2ede0', p);
        ctx.fillRect(w * 0.14, horizonY - 48, 14, 58);
        ctx.fillStyle = '#d16b5a';
        ctx.fillRect(w * 0.13, horizonY - 56, 16, 10);
        // Sailboats appearing as oil clears
        if (p > 0.3) {
          var bAlpha = clamp((p - 0.3) / 0.4, 0, 1);
          ctx.save();
          ctx.globalAlpha = bAlpha;
          var bx = w * 0.56 + Math.sin(time * 0.3) * 16;
          ctx.fillStyle = '#8b5e3c';
          ctx.beginPath();
          ctx.moveTo(bx - 16, waterY + 18);
          ctx.lineTo(bx + 18, waterY + 18);
          ctx.lineTo(bx + 11, waterY + 25);
          ctx.lineTo(bx - 11, waterY + 25);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#fffdf5';
          ctx.beginPath();
          ctx.moveTo(bx, waterY + 16);
          ctx.lineTo(bx, waterY - 12);
          ctx.lineTo(bx + 15, waterY + 14);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        // Pier in foreground left
        ctx.fillStyle = '#6c533f';
        ctx.fillRect(0, h - 54, w * 0.36, 14);
        ctx.fillRect(w * 0.10, h - 42, 8, 44);
        ctx.fillRect(w * 0.28, h - 42, 8, 44);
      } else if (biomeId === 'ash_steppe') {
        // Terraced contour lines greening from bottom up
        for (var t = 0; t < 4; t++) {
          var ty = horizonY + 10 + t * 20;
          ctx.fillStyle = lerpColor('#7a685b', ['#76a354', '#65994c', '#588c45', '#4b7e3f'][t], p);
          ctx.beginPath();
          ctx.moveTo(0, ty);
          ctx.quadraticCurveTo(w * 0.5, ty - 14 + (t % 2) * 8, w, ty + 4);
          ctx.lineTo(w, h);
          ctx.lineTo(0, h);
          ctx.closePath();
          ctx.fill();
        }
        // Orchard trees
        var oSpots = [0.14, 0.26, 0.54, 0.66, 0.79, 0.89];
        for (var k = 0; k < oSpots.length; k++) {
          if (p > 0.16 + k * 0.09) {
            drawTree(w * oSpots[k], horizonY + 18 + (k % 3) * 18, 0.78 + (k % 2) * 0.22, p);
          }
        }
      } else {
        // Hollow Spire — city towers gaining sky-gardens & shade sails
        var towers = [
          { x: 0.12, bw: 54, bh: 112 },
          { x: 0.25, bw: 44, bh: 82 },
          { x: 0.44, bw: 68, bh: 130 },
          { x: 0.63, bw: 48, bh: 94 },
          { x: 0.79, bw: 62, bh: 118 }
        ];
        for (var m = 0; m < towers.length; m++) {
          var tw = towers[m];
          var tx = w * tw.x;
          ctx.fillStyle = lerpColor('#5f5e69', '#d8dfd8', p * 0.72);
          ctx.fillRect(tx - tw.bw / 2, horizonY - tw.bh + 18, tw.bw, tw.bh);
          // Warm windows
          ctx.fillStyle = lerpColor('#7a7880', '#f7df99', p);
          for (var wy = horizonY - tw.bh + 28; wy < horizonY + 4; wy += 16) {
            ctx.fillRect(tx - tw.bw / 2 + 8, wy, 7, 8);
            ctx.fillRect(tx + tw.bw / 2 - 15, wy, 7, 8);
          }
          // Rooftop garden strip
          if (p > 0.2) {
            ctx.fillStyle = lerpColor('#6f8558', '#44a368', p);
            ctx.fillRect(tx - tw.bw / 2 - 2, horizonY - tw.bh + 12, tw.bw + 4, 8);
          }
          // Hanging vines
          if (p > 0.45) {
            ctx.fillStyle = '#53b070';
            var vh = 28 * clamp((p - 0.45) / 0.5, 0, 1);
            ctx.fillRect(tx - tw.bw / 2 + 3, horizonY - tw.bh + 18, 4, vh);
            ctx.fillRect(tx + tw.bw / 2 - 7, horizonY - tw.bh + 18, 4, vh * 0.8);
          }
        }
        // Shade sails between towers
        if (p > 0.25) {
          ctx.save();
          ctx.globalAlpha = clamp((p - 0.25) / 0.35, 0, 0.88);
          ctx.fillStyle = '#fbf4df';
          ctx.beginPath();
          ctx.moveTo(w * 0.25, horizonY - 56);
          ctx.quadraticCurveTo(w * 0.34, horizonY - 40, w * 0.44, horizonY - 72);
          ctx.lineTo(w * 0.44, horizonY - 64);
          ctx.quadraticCurveTo(w * 0.34, horizonY - 34, w * 0.25, horizonY - 48);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    }

    function draw(dt, state) {
      var reduced = Boolean(state && state.settings && state.settings.reducedMotion);
      var biome = Sunseed.getBiome(state ? state.biomeIndex : 0);
      var goal = Sunseed.getBiomeGoal(state ? state.biomeIndex : 0, state ? state.season : 1);
      var p = state ? clamp(state.scrubbed / goal, 0, 1) : 0;
      var pal = biome.palette;

      time += dt;
      var w = width;
      var h = height;
      var horizonY = h * 0.64;

      // Sky gradient
      var skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, lerpColor(pal.pollutedSkyTop, pal.cleanSkyTop, p));
      skyGrad.addColorStop(0.68, lerpColor(pal.pollutedSkyBot, pal.cleanSkyBot, p));
      skyGrad.addColorStop(1, lerpColor(pal.pollutedGround, pal.cleanGround, p));
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Sun
      var sunX = w * 0.78;
      var sunY = h * lerp(0.32, 0.22, p);
      var sunR = lerp(22, 34, p);
      var glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 3.4);
      glow.addColorStop(0, 'rgba(255, 246, 198, ' + (0.45 + 0.45 * p).toFixed(2) + ')');
      glow.addColorStop(1, 'rgba(255, 240, 180, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = lerpColor('#f0d8a8', '#fff4c2', p);
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();

      // Distant hills
      ctx.fillStyle = lerpColor(pal.pollutedHill, pal.cleanHill, p);
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 18);
      ctx.quadraticCurveTo(w * 0.22, horizonY - 38, w * 0.46, horizonY - 6);
      ctx.quadraticCurveTo(w * 0.72, horizonY - 46, w, horizonY + 4);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Foreground ground
      ctx.fillStyle = lerpColor(pal.pollutedGround, pal.cleanGround, p);
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 24);
      ctx.quadraticCurveTo(w * 0.35, horizonY + 2, w * 0.68, horizonY + 20);
      ctx.quadraticCurveTo(w * 0.88, horizonY + 30, w, horizonY + 16);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Biome-specific healing props
      drawBiomeDetails(biome.id, p, horizonY, reduced ? 0.5 : time * 0.9);

      // Gentle returning birds (>35%)
      if (p > 0.35) {
        var birdAlpha = clamp((p - 0.35) / 0.35, 0, 0.85);
        ctx.strokeStyle = 'rgba(35, 55, 48, ' + birdAlpha.toFixed(2) + ')';
        ctx.lineWidth = 1.6;
        for (var i = 0; i < birds.length; i++) {
          var bd = birds[i];
          if (!reduced) {
            bd.x = (bd.x + bd.speed * dt) % (w + 40);
          }
          var flap = reduced ? 2 : Math.sin(time * 4.5 + bd.phase) * 3.5;
          var bx = bd.x - 20;
          var by = bd.y;
          ctx.beginPath();
          ctx.moveTo(bx - bd.size, by + flap);
          ctx.quadraticCurveTo(bx - bd.size * 0.4, by - 3, bx, by);
          ctx.quadraticCurveTo(bx + bd.size * 0.4, by - 3, bx + bd.size, by + flap);
          ctx.stroke();
        }
      }

      // Soft smog veil thinning as world heals
      if (p < 0.85) {
        var hazeAlpha = (0.34 * (1 - p / 0.85)).toFixed(3);
        ctx.fillStyle = 'rgba(155, 146, 138, ' + hazeAlpha + ')';
        ctx.fillRect(0, 0, w, h);
      }

      // Cute Lumen sitting on the right foreground
      var lumenX = biome.id === 'rust_harbor' ? w * 0.24 : w * 0.32;
      var lumenY = biome.id === 'rust_harbor' ? h - 78 : h - 54;
      drawLumen(lumenX, lumenY, time, p, reduced);

      // Fireflies / pollen sparkles (>60%)
      if (p > 0.60 && !reduced) {
        var fAlpha = clamp((p - 0.60) / 0.35, 0, 0.85);
        for (var fi = 0; fi < fireflies.length; fi++) {
          var ff = fireflies[fi];
          var fx = (ff.x + Math.sin(time * 0.5 + ff.phase) * 24 + w) % w;
          var fy = ff.y + Math.cos(time * 0.7 + ff.phase) * 10;
          var twinkle = 0.4 + 0.6 * Math.sin(time * 2.5 + ff.phase);
          ctx.fillStyle = 'rgba(255, 248, 178, ' + (fAlpha * twinkle).toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Spawn drifting clickable sunbeams / wild spores
      nextBeamIn -= dt;
      if (nextBeamIn <= 0) {
        spawnSunbeam();
        nextBeamIn = 18 + Math.random() * 14;
      }

      // Draw & update sunbeams
      for (var s = sunbeams.length - 1; s >= 0; s--) {
        var sb = sunbeams[s];
        sb.age += dt;
        if (!reduced) {
          sb.x += (sb.vx + Math.sin(time * 1.4 + s) * 8) * dt;
          sb.y += Math.sin(time * 1.1 + s) * 5 * dt;
        }
        if (sb.x < 30 || sb.x > w - 30) sb.vx *= -1;
        if (sb.age >= sb.life) {
          sunbeams.splice(s, 1);
          if (opts.onSunbeamChange) opts.onSunbeamChange(sunbeams.length);
          continue;
        }
        var fade = sb.age < 0.7 ? sb.age / 0.7 : (sb.life - sb.age < 1.2 ? (sb.life - sb.age) / 1.2 : 1);
        var pulse = reduced ? 1 : (1 + Math.sin(time * 4) * 0.08);
        var sr = sb.r * pulse;
        ctx.save();
        ctx.globalAlpha = fade;
        var rg = ctx.createRadialGradient(sb.x, sb.y, 2, sb.x, sb.y, sr * 1.6);
        rg.addColorStop(0, sb.kind === 'sun' ? 'rgba(255, 245, 170, 0.95)' : 'rgba(182, 250, 200, 0.95)');
        rg.addColorStop(1, 'rgba(255, 245, 170, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(sb.x, sb.y, sr * 1.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = sb.kind === 'sun' ? '#fff7c4' : '#dfffea';
        ctx.beginPath();
        ctx.arc(sb.x, sb.y, sr * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Particles
      for (var pt = particles.length - 1; pt >= 0; pt--) {
        var par = particles[pt];
        par.age += dt;
        if (par.age >= par.life) {
          particles.splice(pt, 1);
          continue;
        }
        par.x += par.vx * dt;
        par.y += par.vy * dt;
        par.vy += 40 * dt;
        var pa = 1 - par.age / par.life;
        ctx.fillStyle = par.color;
        ctx.globalAlpha = pa;
        ctx.beginPath();
        ctx.arc(par.x, par.y, par.r * pa, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Floating text
      for (var fl = floats.length - 1; fl >= 0; fl--) {
        var ft = floats[fl];
        ft.age += dt;
        if (ft.age >= ft.life) {
          floats.splice(fl, 1);
          continue;
        }
        ft.y -= 28 * dt;
        ctx.save();
        ctx.globalAlpha = 1 - ft.age / ft.life;
        ctx.font = 'bold 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(28, 42, 33, 0.72)';
        ctx.lineWidth = 3;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }

    function handleClick(ev) {
      var rect = canvas.getBoundingClientRect();
      var x = ev.clientX - rect.left;
      var y = ev.clientY - rect.top;

      for (var i = sunbeams.length - 1; i >= 0; i--) {
        var sb = sunbeams[i];
        var dx = x - sb.x;
        var dy = y - sb.y;
        if (dx * dx + dy * dy <= (sb.r + 18) * (sb.r + 18)) {
          sunbeams.splice(i, 1);
          if (opts.onSunbeamChange) opts.onSunbeamChange(sunbeams.length);
          spawnBurst(sb.x, sb.y, sb.kind === 'sun' ? '#ffe985' : '#9ef0b5', 14);
          var label = opts.onSunbeamClick ? opts.onSunbeamClick() : '+Sunbeam!';
          addFloatText(sb.x, sb.y - 8, label || '+Sunbeam!', '#fff8c4');
          return;
        }
      }

      // Clicking anywhere else gives a tiny gentle scrub puff
      spawnBurst(x, y, '#dff5df', 6);
      if (opts.onCanvasTap) {
        var msg = opts.onCanvasTap();
        if (msg) addFloatText(x, y - 8, msg, '#f6fff0');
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

    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('click', handleClick);
    rafId = window.requestAnimationFrame(loop);

    return {
      resize: resize,
      triggerScrubFx: function () {
        var lx = width * 0.32;
        var ly = height - 72;
        spawnBurst(lx + 10, ly - 10, '#a8e8b8', 7);
      },
      destroy: function () {
        if (rafId) window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        canvas.removeEventListener('click', handleClick);
      }
    };
  }

  Sunseed.createHorizon = createHorizon;
})();
