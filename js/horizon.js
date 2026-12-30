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

  // Deterministic PRNG so wood grain, foliage & clouds are stable every frame
  function makeRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function createHorizon(canvas, options) {
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    var opts = options || {};

    // Native 640x360 modern HD pixel art with offscreen-cached architectural interior
    var W = 640;
    var H = 360;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    var time = 0;
    var lastFrame = 0;
    var rafId = null;
    var hoverTarget = null;
    var lastTouchTs = 0;
    var sceneImageSrc = null;
    var introStage = 'awake'; // 'sleeping' | 'explore' | 'waking' | 'awake'
    var armMistTimer = 0;

    // Audited zero-overlap 640x360 room landmarks
    // Left wall: 2 upper shelves (y=48..168) + Dedicated Left Power Corner (y=174..272)
    // Center: arched glasshouse (x=104..536) + 6 sunlit bays (y=162..214) + 6 shaded bays (y=220..264)
    // Far-right wall: hinged Roof Access Hatch (y=20..58) + unobstructed cedar ladder (y=58..276)
    // Workbench (y=286..360): tools (102..178) · open space · Lumen (246..314) · Tender Bot (386) · 3D Printer (454..520)
    var BAY_CENTERS = [148, 217, 286, 355, 424, 493];
    var LUMEN_POS = { x: 280, y: 306 };
    var LUMEN_RECT = { x: 246, y: 268, w: 68, h: 68 };
    var BATTERY_RECT = { x: 6, y: 162, w: 86, h: 110 };
    var TOOLS_RECT = { x: 102, y: 284, w: 76, h: 48 };
    var MUG_POS = { x: 84, y: 304 };
    var TENDER_POS = { x: 386, y: 310 };
    var PRINTER_POS = { x: 487, y: 294 };
    var PRINTER_RECT = { x: 454, y: 268, w: 66, h: 66 };
    var LADDER_RECT = { x: 564, y: 20, w: 66, h: 256 };
    var RAIN_BARREL_RECT = { x: 494, y: 120, w: 32, h: 38 };
    var SHELF_RECT = { x: 4, y: 48, w: 88, h: 120 };
    var WINDOW_RECT = { x: 120, y: 24, w: 400, h: 132 };

    var EXPLORE_SPOTS = [
      { id: 'mug', x: 112, y: 298, r: 44 },
      { id: 'shelf', x: 48, y: 118, r: 44 },
      { id: 'cloth', x: 280, y: 304, r: 52 }
    ];

    function getBayRect(idx) {
      if (idx < 6) {
        var cx = BAY_CENTERS[idx];
        return { x: cx - 29, y: 162, w: 58, h: 52, cx: cx, cy: 192, sillY: 212, zone: 'sun' };
      }
      var scx = BAY_CENTERS[idx - 6];
      return { x: scx - 29, y: 220, w: 58, h: 44, cx: scx, cy: 244, shelfY: 259, zone: 'shade' };
    }

    // Preload painted prologue panels & era postcards (rendered full-res 640x360)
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

    // Build offscreen cached modern HD pixel-art greenhouse interior once!
    function buildInteriorCache() {
      if (typeof document === 'undefined' || !document.createElement) return null;
      var c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      var g = c.getContext('2d');
      if (!g) return null;
      g.imageSmoothingEnabled = false;
      var rng = makeRng(42077);

      // 1. Base warm cedar planks across walls & upper eaves
      var wallPalette = ['#4b3524', '#553d2a', '#453020', '#5e442f', '#4e3726'];
      for (var wx = 0; wx < W; wx += 18) {
        g.fillStyle = wallPalette[Math.floor(rng() * wallPalette.length)];
        g.fillRect(wx, 0, 18, 286);
        g.fillStyle = '#332317';
        g.fillRect(wx, 0, 2, 286);
        g.fillStyle = '#6f5138';
        g.fillRect(wx + 2, 0, 1, 286);
        // Subtle deterministic wood grain streaks
        for (var gs = 0; gs < 10; gs++) {
          var gx = wx + 4 + Math.floor(rng() * 11);
          var gy = Math.floor(rng() * 260);
          var gh = 14 + Math.floor(rng() * 34);
          g.fillStyle = rng() < 0.5 ? 'rgba(38,24,14,0.28)' : 'rgba(148,108,68,0.18)';
          g.fillRect(gx, gy, 1, gh);
        }
      }

      // 2. Diagonal sloped roof rafters converging above the arch
      g.fillStyle = '#2d1f15';
      g.fillRect(0, 0, W, 16);
      g.fillStyle = '#473222';
      g.fillRect(0, 12, W, 5);
      for (var rf = -20; rf < W + 40; rf += 46) {
        g.save();
        g.strokeStyle = '#2c1e14';
        g.lineWidth = 10;
        g.beginPath();
        g.moveTo(rf, -6);
        g.lineTo(320 + (rf - 320) * 0.78, 86);
        g.stroke();
        g.strokeStyle = '#664930';
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(rf, -6);
        g.lineTo(320 + (rf - 320) * 0.78, 86);
        g.stroke();
        g.strokeStyle = '#856241';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(rf - 2, -6);
        g.lineTo(320 + (rf - 320) * 0.78 - 2, 86);
        g.stroke();
        g.restore();
      }
      // Corner warm-dark AO ceiling vignette
      g.fillStyle = 'rgba(28, 18, 12, 0.36)';
      g.fillRect(0, 0, 108, 42);
      g.fillRect(532, 0, 108, 42);
      g.fillStyle = 'rgba(28, 18, 12, 0.22)';
      g.fillRect(0, 42, 92, 240);
      g.fillRect(548, 42, 92, 240);

      // 3. Recessed cool-shaded stone/wainscoting wall under sill (y=218..264)
      g.fillStyle = '#33271e';
      g.fillRect(96, 214, 448, 52);
      for (var sx = 102; sx < 538; sx += 26) {
        g.fillStyle = (Math.floor(sx / 26) % 2 === 0) ? '#4b3b2f' : '#45362b';
        g.fillRect(sx, 222, 24, 38);
        g.fillStyle = '#5c493a';
        g.fillRect(sx + 1, 223, 22, 2);
        g.fillStyle = '#2d2118';
        g.fillRect(sx + 23, 222, 2, 38);
      }

      // 4. Cut out graceful curved elliptical arched glasshouse window (transparent -> live outdoor world!)
      var archCx = 320;
      var archCy = 108;
      var rx = 216;
      var ry = 86;
      function traceArch(inset) {
        g.beginPath();
        g.moveTo(archCx - (rx - inset), 208);
        g.lineTo(archCx - (rx - inset), archCy);
        g.ellipse(archCx, archCy, rx - inset, ry - inset, 0, Math.PI, 0, false);
        g.lineTo(archCx + (rx - inset), 208);
        g.closePath();
      }
      // Dark outer casing border around arch
      traceArch(-10);
      g.fillStyle = '#2f2117';
      g.fill();
      traceArch(-6);
      g.fillStyle = '#634730';
      g.fill();
      traceArch(-2);
      g.fillStyle = '#856241';
      g.fill();

      // Transparent glass cutout!
      g.save();
      g.globalCompositeOperation = 'destination-out';
      traceArch(2);
      g.fill();
      g.restore();

      // Soft warm wood frame rim + radial fanlight muntins + panoramic center window mullions
      g.save();
      traceArch(2);
      g.clip();
      // Subtle warm glass corner tint
      g.fillStyle = 'rgba(255, 246, 214, 0.05)';
      g.fillRect(100, 20, 440, 190);
      // Radial curved fanlight spokes
      var spokeAngles = [Math.PI * 1.18, Math.PI * 1.35, Math.PI * 1.5, Math.PI * 1.65, Math.PI * 1.82];
      for (var sa = 0; sa < spokeAngles.length; sa++) {
        var ang = spokeAngles[sa];
        g.strokeStyle = '#2f2117'; g.lineWidth = 7;
        g.beginPath(); g.moveTo(archCx + Math.cos(ang) * 76, archCy); g.lineTo(archCx + Math.cos(ang) * (rx + 4), archCy + Math.sin(ang) * (ry + 4)); g.stroke();
        g.strokeStyle = '#5c422c'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(archCx + Math.cos(ang) * 76, archCy); g.lineTo(archCx + Math.cos(ang) * (rx + 4), archCy + Math.sin(ang) * (ry + 4)); g.stroke();
      }
      // Curved inner fanlight ring
      g.strokeStyle = '#2f2117'; g.lineWidth = 8;
      g.beginPath(); g.ellipse(archCx, archCy, rx * 0.56, ry * 0.56, 0, Math.PI, 0, false); g.stroke();
      g.strokeStyle = '#5c422c'; g.lineWidth = 4;
      g.beginPath(); g.ellipse(archCx, archCy, rx * 0.56, ry * 0.56, 0, Math.PI, 0, false); g.stroke();
      // Horizontal transom bar (y=106)
      g.fillStyle = '#2f2117'; g.fillRect(100, 102, 440, 9);
      g.fillStyle = '#5c422c'; g.fillRect(100, 104, 440, 5);
      g.fillStyle = '#856241'; g.fillRect(100, 104, 440, 1);
      // Center panoramic picture-window posts (x=226, x=414)
      var posts = [226, 414];
      for (var pi = 0; pi < posts.length; pi++) {
        g.fillStyle = '#2f2117'; g.fillRect(posts[pi] - 5, 22, 10, 188);
        g.fillStyle = '#5c422c'; g.fillRect(posts[pi] - 3, 22, 6, 188);
        g.fillStyle = '#856241'; g.fillRect(posts[pi] - 2, 22, 1, 188);
      }
      // Divided side-pane slender muntins
      var muntins = [145, 185, 455, 495];
      for (var mi = 0; mi < muntins.length; mi++) {
        g.fillStyle = '#2f2117'; g.fillRect(muntins[mi] - 2, 106, 5, 104);
        g.fillStyle = '#634730'; g.fillRect(muntins[mi] - 1, 106, 3, 104);
      }
      g.fillStyle = '#2f2117';
      g.fillRect(104, 156, 122, 5);
      g.fillRect(414, 156, 122, 5);
      g.fillStyle = '#634730';
      g.fillRect(104, 157, 122, 3);
      g.fillRect(414, 157, 122, 3);
      g.restore();

      // 5. Refined organic flowering ivy vines along the curved arch (finer curved stems & 2-4px leaves)
      var drawLeafSpray = function (lx, ly, spread, seedN) {
        var lr = makeRng(seedN);
        // Delicate dark vine stem
        g.fillStyle = '#1e3f24';
        for (var st = -spread; st <= spread; st += 3) {
          var sy0 = ly + Math.round(Math.sin(st * 0.22 + seedN) * 3);
          g.fillRect(lx + st, sy0, 3, 2);
        }
        // Tapered layered pixel leaves (2-4px clusters, zero blocky squares)
        var leafPal = ['#234d2d', '#3c7a45', '#65ad5e', '#99cf78'];
        for (var l = 0; l < 14; l++) {
          var px = lx + Math.round((lr() - 0.5) * spread * 2.2);
          var py = ly + Math.round((lr() - 0.5) * spread * 1.15);
          var cIdx = Math.min(3, Math.floor(lr() * 3.7));
          g.fillStyle = 'rgba(20, 14, 10, 0.28)';
          g.fillRect(px + 1, py + 2, 4, 3);
          g.fillStyle = leafPal[cIdx];
          g.fillRect(px, py, 4, 3);
          g.fillRect(px + (lr() > 0.5 ? 2 : -1), py - 1, 3, 2);
          if (cIdx >= 2) {
            g.fillStyle = '#a8de83';
            g.fillRect(px + 1, py, 2, 1);
          }
        }
        // Subtle cream / marigold blossoms
        if (lr() > 0.35) {
          var fx = lx + Math.round((lr() - 0.5) * spread * 1.1);
          var fy = ly + Math.round((lr() - 0.5) * spread * 0.6);
          g.fillStyle = lr() > 0.5 ? '#f5d278' : '#fff4d4';
          g.fillRect(fx, fy - 1, 2, 4);
          g.fillRect(fx - 1, fy, 4, 2);
          g.fillStyle = '#b8762c';
          g.fillRect(fx, fy, 2, 2);
        }
      };
      var archVines = [
        [114, 96, 11], [132, 74, 13], [158, 56, 14], [188, 43, 13], [220, 34, 11],
        [420, 34, 11], [452, 44, 13], [484, 58, 14], [510, 78, 13], [526, 100, 11],
        [118, 118, 8], [122, 138, 7], [520, 122, 8], [516, 142, 7]
      ];
      for (var av = 0; av < archVines.length; av++) {
        drawLeafSpray(archVines[av][0], archVines[av][1], archVines[av][2], 900 + av * 37);
      }

      // 6. Sunlit golden-cedar windowsill (y=208..218) + soft cast shadow below
      g.fillStyle = 'rgba(22, 14, 10, 0.45)';
      g.fillRect(100, 218, 440, 8);
      g.fillStyle = '#2f2117'; g.fillRect(98, 206, 444, 14);
      g.fillStyle = '#a87d48'; g.fillRect(100, 208, 440, 10);
      g.fillStyle = '#d8ae6e'; g.fillRect(100, 208, 440, 3);
      g.fillStyle = '#eed095'; g.fillRect(104, 208, 432, 1);
      g.fillStyle = '#7c5833'; g.fillRect(100, 215, 440, 3);

      // 7. Left Wall: Roof Solar Conduit + 2 Spacious Upper Shelves (y=92, 152) + Power Corner Steel Rails (y=178..266)
      // Vertical copper roof-solar conduit descending from sloped roof into Left Power Corner
      g.fillStyle = '#2d1f15'; g.fillRect(10, 12, 8, 232);
      g.fillStyle = '#9c6c34'; g.fillRect(12, 12, 4, 230);
      g.fillStyle = '#d8ae62'; g.fillRect(12, 12, 2, 230);
      for (var clY = 34; clY <= 230; clY += 46) {
        g.fillStyle = '#2f2117'; g.fillRect(8, clY, 12, 5);
        g.fillStyle = '#687074'; g.fillRect(9, clY + 1, 10, 3);
      }

      // 2 Upper Seed & Blueprint Shelves (shifted neatly right of roof conduit: x=20..90)
      var shelfYs = [92, 152];
      for (var sh = 0; sh < shelfYs.length; sh++) {
        var sy = shelfYs[sh];
        g.fillStyle = 'rgba(20, 14, 10, 0.44)'; g.fillRect(20, sy + 8, 70, 7);
        g.fillStyle = '#2d1f15'; g.fillRect(20, sy, 72, 9);
        g.fillStyle = '#7c5b3e'; g.fillRect(22, sy + 2, 68, 5);
        g.fillStyle = '#a47e55'; g.fillRect(22, sy + 2, 68, 2);
        g.fillStyle = '#3c2a1d'; g.fillRect(26, sy + 9, 5, 9); g.fillRect(78, sy + 9, 5, 9);
      }
      // Shelf 1: 3 glass seed jars with cork/brass lids
      var jars = [[24, 66, 15, 26, '#7cb8a2'], [44, 70, 14, 22, '#d4b572'], [64, 72, 18, 20, '#96c292']];
      for (var jr = 0; jr < jars.length; jr++) {
        var jx = jars[jr][0], jy = jars[jr][1], jw = jars[jr][2], jh = jars[jr][3], jc = jars[jr][4];
        g.fillStyle = '#2f2117'; g.fillRect(jx, jy, jw, jh);
        g.fillStyle = '#dcebe6'; g.fillRect(jx + 2, jy + 4, jw - 4, jh - 6);
        g.fillStyle = jc; g.fillRect(jx + 3, jy + 10, jw - 6, jh - 13);
        g.fillStyle = 'rgba(255,255,255,0.65)'; g.fillRect(jx + 3, jy + 5, 2, jh - 9);
        g.fillStyle = '#a87c45'; g.fillRect(jx + 1, jy - 4, jw - 2, 5);
        g.fillStyle = '#d4ad68'; g.fillRect(jx + 2, jy - 3, jw - 4, 2);
      }
      // Shelf 2: rolled blueprint scrolls, Elena's green-bound field notebook & brass watering can
      g.fillStyle = '#2f2117'; g.fillRect(23, 134, 28, 18);
      g.fillStyle = '#f0e4c8'; g.fillRect(25, 136, 24, 14);
      g.fillStyle = '#d4c29e'; g.fillRect(25, 145, 24, 5);
      g.fillStyle = '#3f7868'; g.fillRect(34, 136, 5, 14);
      // Green field notebook standing upright
      g.fillStyle = '#2f2117'; g.fillRect(52, 128, 11, 24);
      g.fillStyle = '#356b4d'; g.fillRect(54, 130, 7, 20);
      g.fillStyle = '#e8c26c'; g.fillRect(55, 134, 5, 2);
      // Brass watering can
      g.fillStyle = '#2f2117'; g.fillRect(66, 130, 21, 22);
      g.fillStyle = '#a87a38'; g.fillRect(68, 132, 17, 18);
      g.fillStyle = '#d8ae62'; g.fillRect(69, 132, 5, 16);
      g.fillStyle = '#a87a38'; g.fillRect(61, 134, 7, 3);

      // Dedicated Left Power Corner recessed dark-steel backing & horizontal wall-mount rails (x=14..88, y=176..266)
      g.fillStyle = '#241a13'; g.fillRect(14, 176, 74, 92);
      g.fillStyle = '#30251d'; g.fillRect(16, 178, 70, 88);
      // Horizontal steel Unistrut mounting rails for modular Battery Banks
      var railYs = [224, 250];
      for (var rl = 0; rl < railYs.length; rl++) {
        g.fillStyle = '#22282a'; g.fillRect(16, railYs[rl], 70, 6);
        g.fillStyle = '#586466'; g.fillRect(17, railYs[rl] + 1, 68, 3);
        g.fillStyle = '#7c8a8c'; g.fillRect(17, railYs[rl] + 1, 68, 1);
      }

      // 8. Far-Right Utility Wall: Hinged Wooden Roof Access Hatch (y=20..58) & Unobstructed Cedar Ladder (y=58..276)
      // Hinged Roof Access Hatch flush in sloped eaves (zero hanging fern!)
      g.fillStyle = 'rgba(18, 12, 8, 0.45)'; g.fillRect(566, 22, 62, 38);
      g.fillStyle = '#241a13'; g.fillRect(564, 20, 62, 38);
      g.fillStyle = '#6c4f34'; g.fillRect(567, 23, 56, 32);
      g.fillStyle = '#826040'; g.fillRect(570, 26, 50, 26);
      // Recessed panel grain & subtle daylight seam along hatch edge
      g.fillStyle = 'rgba(255, 246, 204, 0.35)'; g.fillRect(568, 24, 54, 2);
      g.fillStyle = '#523b26'; g.fillRect(570, 38, 50, 2);
      // Twin brass hinges on top & brass latch handle at bottom
      g.fillStyle = '#c49442';
      g.fillRect(574, 21, 8, 4); g.fillRect(608, 21, 8, 4);
      g.fillStyle = '#2f2117'; g.fillRect(588, 48, 14, 5);
      g.fillStyle = '#e5be6d'; g.fillRect(590, 49, 10, 3);

      // Far-right slim cedar ladder running from wooden floor (y=276) straight up into the Roof Access Hatch (y=58)
      g.fillStyle = 'rgba(20, 14, 10, 0.36)';
      g.fillRect(576, 60, 8, 216); g.fillRect(618, 60, 8, 216);
      g.fillStyle = '#2f2117';
      g.fillRect(572, 58, 9, 218); g.fillRect(615, 58, 9, 218);
      g.fillStyle = '#78573a';
      g.fillRect(574, 59, 5, 216); g.fillRect(617, 59, 5, 216);
      g.fillStyle = '#9e7852';
      g.fillRect(574, 59, 2, 216); g.fillRect(617, 59, 2, 216);
      for (var rg = 76; rg <= 258; rg += 26) {
        g.fillStyle = 'rgba(20,14,10,0.34)'; g.fillRect(579, rg + 6, 38, 4);
        g.fillStyle = '#2f2117'; g.fillRect(577, rg, 42, 7);
        g.fillStyle = '#856241'; g.fillRect(579, rg + 2, 38, 3);
        g.fillStyle = '#b0875a'; g.fillRect(579, rg + 2, 38, 1);
      }

      // 9. Perspective Wooden Floor Planks (y=264..286)
      g.fillStyle = '#6c4d32'; g.fillRect(0, 264, W, 24);
      g.fillStyle = '#825f3f'; g.fillRect(92, 264, 456, 24);
      for (var fp = 0; fp < 14; fp++) {
        var topX = 60 + fp * 40;
        var botX = 16 + fp * 48;
        g.strokeStyle = '#3f2c1e'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(topX, 264); g.lineTo(botX, 286); g.stroke();
      }
      // Warm sunlit floor pool center
      g.fillStyle = 'rgba(248, 214, 142, 0.16)';
      g.fillRect(180, 266, 260, 20);

      // 10. Foreground Perspective Workbench (y=286..360)
      g.fillStyle = '#2d1f15'; g.fillRect(0, 284, W, 5);
      // Grained tabletop planks
      g.fillStyle = '#8c6440'; g.fillRect(0, 288, W, 50);
      g.fillStyle = '#a87c50'; g.fillRect(0, 288, W, 14);
      g.fillStyle = '#c49664'; g.fillRect(130, 288, 350, 12);
      g.fillStyle = '#996e46'; g.fillRect(0, 304, W, 18);
      g.fillStyle = '#7d5837'; g.fillRect(0, 322, W, 16);
      // Plank seams & subtle wood grain
      g.fillStyle = '#5c3f26';
      g.fillRect(0, 303, W, 2); g.fillRect(0, 321, W, 2);
      for (var bg = 0; bg < 80; bg++) {
        var bx2 = Math.floor(rng() * W);
        var by2 = 290 + Math.floor(rng() * 44);
        var bw2 = 16 + Math.floor(rng() * 48);
        g.fillStyle = rng() < 0.5 ? 'rgba(62,38,20,0.22)' : 'rgba(232,190,126,0.16)';
        g.fillRect(bx2, by2, bw2, 2);
      }
      // Front beveled edge & dark apron
      g.fillStyle = '#2d1f15'; g.fillRect(0, 336, W, 4);
      g.fillStyle = '#5e4027'; g.fillRect(0, 340, W, 11);
      g.fillStyle = '#7c5636'; g.fillRect(0, 340, W, 3);
      g.fillStyle = '#382618'; g.fillRect(0, 351, W, 9);

      // Integrated chipped ceramic tea mug (left foreground)
      g.fillStyle = 'rgba(32,20,12,0.42)'; g.fillRect(72, 316, 28, 7);
      g.fillStyle = '#2f2117'; g.fillRect(73, 294, 24, 26); g.fillRect(96, 299, 8, 13);
      g.fillStyle = '#ebe1c7'; g.fillRect(75, 296, 20, 22); g.fillRect(96, 301, 6, 9);
      g.fillStyle = '#cbbca0'; g.fillRect(88, 298, 7, 19);
      g.fillStyle = '#5c4028'; g.fillRect(76, 296, 18, 4);
      g.fillStyle = '#2f2117'; g.fillRect(81, 294, 3, 2); // tiny cozy chip

      // Integrated warm-shaded brass wrench & wooden-handled screwdrivers (Build hotspot)
      g.fillStyle = 'rgba(32,20,12,0.38)';
      g.fillRect(108, 318, 34, 6); g.fillRect(142, 321, 30, 5);
      // Brass wrench
      g.fillStyle = '#2f2117'; g.fillRect(108, 306, 34, 9); g.fillRect(106, 302, 10, 16); g.fillRect(136, 304, 10, 13);
      g.fillStyle = '#b0843c'; g.fillRect(110, 308, 30, 5); g.fillRect(108, 304, 7, 12); g.fillRect(138, 306, 6, 9);
      g.fillStyle = '#dfc072'; g.fillRect(110, 308, 28, 2);
      // Screwdriver 1
      g.fillStyle = '#2f2117'; g.fillRect(142, 314, 15, 8); g.fillRect(157, 316, 16, 4);
      g.fillStyle = '#8b4e38'; g.fillRect(144, 316, 11, 4);
      g.fillStyle = '#9aa8aa'; g.fillRect(157, 317, 15, 2);
      // Screwdriver 2 angled
      g.fillStyle = '#2f2117'; g.fillRect(126, 322, 14, 6); g.fillRect(140, 323, 18, 4);
      g.fillStyle = '#4e7868'; g.fillRect(128, 324, 10, 2);
      g.fillStyle = '#b5c2c2'; g.fillRect(140, 324, 17, 2);

      return c;
    }

    var interiorCanvas = buildInteriorCache();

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
    var clouds = [
      { x: 112, y: 54, w: 68, spd: 5.5 },
      { x: 280, y: 40, w: 86, spd: 3.8 },
      { x: 432, y: 62, w: 58, spd: 6.4 }
    ];
    var fairyLights = [
      { x: 132, y: 98 }, { x: 162, y: 78 }, { x: 196, y: 60 },
      { x: 238, y: 44 }, { x: 282, y: 34 }, { x: 326, y: 32 },
      { x: 372, y: 36 }, { x: 416, y: 46 }, { x: 454, y: 62 },
      { x: 492, y: 82 }, { x: 514, y: 102 }
    ];

    var steamPuffs = [];
    var particles = [];
    var floatingTexts = [];
    var steamTimer = 0;

    // Exact object-fit: contain coordinate mapper so mouse & mobile touch taps are 100% accurate on any ratio
    function toCanvasCoords(ev) {
      var rect = canvas.getBoundingClientRect();
      var rw = rect.width || W;
      var rh = rect.height || H;
      var fit = window.getComputedStyle ? window.getComputedStyle(canvas).objectFit : '';
      var drawW = rw;
      var drawH = rh;
      var offX = 0;
      var offY = 0;
      if (fit === 'contain') {
        var targetRatio = W / H;
        var boxRatio = rw / rh;
        if (boxRatio > targetRatio + 0.001) {
          drawW = rh * targetRatio;
          offX = (rw - drawW) / 2;
        } else if (boxRatio < targetRatio - 0.001) {
          drawH = rw / targetRatio;
          offY = (rh - drawH) / 2;
        }
      }
      return {
        x: ((ev.clientX - rect.left - offX) / drawW) * W,
        y: ((ev.clientY - rect.top - offY) / drawH) * H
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
          x: x, y: y,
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
      ctx.fillRect(x - 1, y - 1, len + 2, 4); ctx.fillRect(x - 1, y - 1, 4, len + 2);
      ctx.fillRect(x + w - len - 1, y - 1, len + 2, 4); ctx.fillRect(x + w - 3, y - 1, 4, len + 2);
      ctx.fillRect(x - 1, y + h - 3, len + 2, 4); ctx.fillRect(x - 1, y + h - len - 1, 4, len + 2);
      ctx.fillRect(x + w - len - 1, y + h - 3, len + 2, 4); ctx.fillRect(x + w - 3, y + h - len - 1, 4, len + 2);
      ctx.fillStyle = c;
      ctx.fillRect(x, y, len, 2); ctx.fillRect(x, y, 2, len);
      ctx.fillRect(x + w - len, y, len, 2); ctx.fillRect(x + w - 2, y, 2, len);
      ctx.fillRect(x, y + h - 2, len, 2); ctx.fillRect(x, y + h - len, 2, len);
      ctx.fillRect(x + w - len, y + h - 2, len, 2); ctx.fillRect(x + w - 2, y + h - len, 2, len);
    }

    // 1. Live Dynamic 640x360 Outdoor World (sky, weather, clouds, 4 distinct Era skylines, animated outdoor units)
    function drawOutdoorWorld(state, p, wInfo, reduced) {
      var biome = Sunseed.getBiome(state ? state.biomeIndex : 0);
      var bid = biome.id;

      // Multi-band sky gradient blending Smog -> Clear AND live weather
      var clearTop = bid === 'rust_harbor' ? '#4696ba' : (bid === 'ash_steppe' ? '#5ea4b8' : (bid === 'hollow_spire' ? '#4c94b0' : '#53a5c6'));
      var clearMid = bid === 'rust_harbor' ? '#8ad0da' : (bid === 'ash_steppe' ? '#b8dec8' : (bid === 'hollow_spire' ? '#98d2d2' : '#9edbd4'));
      var clearBot = bid === 'rust_harbor' ? '#dcf2f2' : (bid === 'ash_steppe' ? '#f0e8c8' : (bid === 'hollow_spire' ? '#e2f0e6' : '#e6f2d4'));

      var bands = 10;
      for (var b = 0; b < bands; b++) {
        var frac = b / (bands - 1);
        var smogBand = frac < 0.5 ? lerpColor('#7b8075', '#a69d88', frac * 2) : lerpColor('#a69d88', '#d4c49e', (frac - 0.5) * 2);
        var clearBand = frac < 0.5 ? lerpColor(clearTop, clearMid, frac * 2) : lerpColor(clearMid, clearBot, (frac - 0.5) * 2);
        var col = lerpColor(smogBand, clearBand, p);
        if (wInfo.phase === 'night') {
          var nightBand = frac < 0.5 ? lerpColor('#121b30', '#1c2c4a', frac * 2) : lerpColor('#1c2c4a', '#2c3d5c', (frac - 0.5) * 2);
          col = lerpColor(col, nightBand, 0.88);
        } else if (wInfo.phase === 'dusk') {
          var duskBand = frac < 0.5 ? lerpColor('#4e4770', '#c47c64', frac * 2) : lerpColor('#c47c64', '#f2c282', (frac - 0.5) * 2);
          col = lerpColor(col, duskBand, 0.58);
        } else if (wInfo.phase === 'morning') {
          var dawnBand = frac < 0.5 ? lerpColor('#6c84a8', '#d8a688', frac * 2) : lerpColor('#d8a688', '#f5dfb2', (frac - 0.5) * 2);
          col = lerpColor(col, dawnBand, 0.36);
        }
        if (wInfo.isRainy && wInfo.phase !== 'night') {
          col = lerpColor(col, '#697c88', 0.54);
        } else if (wInfo.weatherId === 'cloudy' && wInfo.phase !== 'night') {
          col = lerpColor(col, '#9baab0', 0.32);
        }
        var by = 18 + b * 17;
        ctx.fillStyle = col;
        ctx.fillRect(96, by, 448, 19);
      }

      // Cozy Night Stars (more stars emerge as smog clears!) & Pale Crescent Moon — OR Sun / Dawn / Dusk orb
      if (wInfo.phase === 'night') {
        var starCount = Math.round(8 + p * 26);
        var starRng = makeRng(77123);
        for (var stIdx = 0; stIdx < starCount; stIdx++) {
          var sx = 112 + Math.floor(starRng() * 416);
          var sy = 26 + Math.floor(starRng() * 94);
          var twS = reduced ? 0.78 : (0.42 + 0.55 * Math.sin(time * 2.4 + stIdx * 1.7));
          ctx.fillStyle = 'rgba(255, 250, 224, ' + (wInfo.isRainy ? twS * 0.25 : twS).toFixed(2) + ')';
          ctx.fillRect(sx, sy, stIdx % 5 === 0 ? 3 : 2, stIdx % 5 === 0 ? 3 : 2);
        }
        if (!wInfo.isRainy) {
          var moonX = 446, moonY = 66;
          ctx.fillStyle = 'rgba(220, 236, 255, 0.16)'; ctx.fillRect(moonX - 18, moonY - 18, 36, 36);
          ctx.fillStyle = '#edf4ff'; ctx.fillRect(moonX - 9, moonY - 9, 18, 18);
          ctx.fillStyle = '#192642'; ctx.fillRect(moonX - 3, moonY - 10, 13, 14);
        }
      } else if (!wInfo.isRainy) {
        var sunX = wInfo.phase === 'dusk' ? 462 : (wInfo.phase === 'morning' ? 188 : 324);
        var sunY = wInfo.phase === 'dusk' ? 124 : (wInfo.phase === 'morning' ? 104 : 78);
        var sunAlphaBoost = wInfo.weatherId === 'cloudy' ? 0.65 : 1.0;
        ctx.fillStyle = wInfo.phase === 'dusk'
          ? ('rgba(255, 198, 128, ' + (0.25 * sunAlphaBoost).toFixed(2) + ')')
          : ('rgba(255, 248, 196, ' + (0.24 * sunAlphaBoost).toFixed(2) + ')');
        ctx.fillRect(sunX - 32, sunY - 32, 64, 64);
        ctx.fillStyle = wInfo.phase === 'dusk'
          ? ('rgba(255, 212, 146, ' + (0.45 * sunAlphaBoost).toFixed(2) + ')')
          : ('rgba(255, 248, 200, ' + (0.46 * sunAlphaBoost).toFixed(2) + ')');
        ctx.fillRect(sunX - 20, sunY - 20, 40, 40);
        ctx.fillStyle = wInfo.phase === 'dusk' ? '#ffd08e' : '#fff6bd';
        ctx.fillRect(sunX - 13, sunY - 13, 26, 26);
        ctx.fillStyle = '#fffef2';
        ctx.fillRect(sunX - 8, sunY - 8, 16, 16);
      }

      // Soft multi-layered puffy drifting pixel clouds (darker on Rainy Days, gentle at Night)
      var clAlpha = wInfo.isRainy ? 0.88 : (wInfo.weatherId === 'cloudy' ? 0.86 : (wInfo.phase === 'night' ? 0.32 : (0.42 + 0.32 * p)));
      var clSpdMult = wInfo.weatherId === 'breezy' ? 2.1 : (wInfo.isRainy ? 1.4 : 1.0);
      for (var ci = 0; ci < clouds.length; ci++) {
        var cl = clouds[ci];
        var cx = 96 + Math.floor(((cl.x + (reduced ? 0 : time * cl.spd * clSpdMult)) % 490) - 52);
        var clBotCol = wInfo.isRainy ? '122, 138, 152' : (wInfo.phase === 'night' ? '72, 90, 122' : '206, 216, 222');
        var clTopCol = wInfo.isRainy ? '164, 178, 188' : (wInfo.phase === 'night' ? '106, 126, 158' : '252, 249, 240');
        ctx.fillStyle = 'rgba(' + clBotCol + ', ' + (clAlpha * 0.78).toFixed(2) + ')';
        ctx.fillRect(cx + 4, cl.y + 8, cl.w - 8, 8);
        ctx.fillStyle = 'rgba(' + clTopCol + ', ' + clAlpha.toFixed(2) + ')';
        ctx.fillRect(cx, cl.y + 4, cl.w, 8);
        ctx.fillRect(cx + 10, cl.y - 4, cl.w - 22, 10);
        ctx.fillRect(cx + 20, cl.y - 9, Math.round(cl.w * 0.38), 7);
      }

      // Layered atmospheric distant ridges
      ctx.fillStyle = lerpColor('#8d8779', '#7ba99a', p);
      for (var rx = 96; rx < 544; rx += 8) {
        var ry = Math.round(136 + Math.sin(rx * 0.018) * 14 + Math.cos(rx * 0.008) * 8);
        ctx.fillRect(rx, ry, 8, 210 - ry);
      }
      ctx.fillStyle = lerpColor('#767264', '#58906e', p);
      for (var mx = 96; mx < 544; mx += 8) {
        var my = Math.round(156 + Math.sin(mx * 0.025 + 1.1) * 11 + Math.cos(mx * 0.012) * 6);
        ctx.fillRect(mx, my, 8, 210 - my);
      }

      // 4 Distinct Detailed Era Skylines
      if (bid === 'smog_valley') {
        // Old brick mill buildings & chimneys (smoke thins out as p rises!)
        ctx.fillStyle = lerpColor('#5c534c', '#6a7a72', p);
        ctx.fillRect(142, 126, 16, 56); ctx.fillRect(138, 122, 24, 5);
        ctx.fillRect(166, 140, 42, 42);
        ctx.fillRect(216, 114, 14, 68); ctx.fillRect(212, 110, 22, 5);
        ctx.fillRect(242, 144, 34, 38);
        ctx.fillStyle = lerpColor('#7a6e64', '#869c8e', p);
        ctx.fillRect(172, 148, 8, 8); ctx.fillRect(186, 148, 8, 8);
        ctx.fillRect(250, 152, 8, 8);
        if (p < 0.88) {
          var smkA = (1 - p * 0.92) * 0.56;
          ctx.fillStyle = 'rgba(118, 114, 108, ' + smkA.toFixed(2) + ')';
          for (var sp = 0; sp < 5; sp++) {
            var drift = reduced ? 0 : Math.floor(((time * 11) + sp * 14) % 52);
            ctx.fillRect(148 + drift, 112 - sp * 7, 14 + sp * 5, 8);
            ctx.fillRect(222 + drift, 100 - sp * 7, 12 + sp * 5, 8);
          }
        }
      } else if (bid === 'rust_harbor') {
        // Shimmering creek locks, coastal lighthouse & wooden sailboats
        ctx.fillStyle = lerpColor('#5a7274', '#388ca6', p);
        ctx.fillRect(96, 162, 448, 48);
        ctx.fillStyle = lerpColor('#8ca09e', '#8ce0e8', p);
        for (var wx = 104; wx < 530; wx += 28) {
          var sh = reduced ? 0 : Math.floor(Math.sin(time * 2.1 + wx * 0.1) * 4);
          ctx.fillRect(wx + sh, 170 + (wx % 16), 18, 2);
        }
        // Lighthouse
        ctx.fillStyle = '#e8dfc8'; ctx.fillRect(272, 114, 14, 48);
        ctx.fillStyle = '#b85446'; ctx.fillRect(272, 124, 14, 10); ctx.fillRect(272, 144, 14, 10);
        ctx.fillStyle = '#ffe585'; ctx.fillRect(275, 108, 8, 6);
        if (p > 0.25) {
          var bx = 360 + (reduced ? 0 : Math.round(Math.sin(time * 0.4) * 14));
          ctx.fillStyle = '#5c422c'; ctx.fillRect(bx - 12, 174, 24, 5);
          ctx.fillStyle = '#fff8e8';
          ctx.beginPath(); ctx.moveTo(bx, 152); ctx.lineTo(bx + 12, 172); ctx.lineTo(bx, 172); ctx.closePath(); ctx.fill();
        }
      } else if (bid === 'ash_steppe') {
        // Terraced limestone quarry benches, stone swales & orchards
        ctx.fillStyle = lerpColor('#9c8c72', '#8aa35a', p);
        ctx.fillRect(96, 144, 210, 22); ctx.fillRect(340, 136, 204, 28);
        ctx.fillStyle = lerpColor('#c2b08e', '#d6c8a2', p);
        ctx.fillRect(96, 144, 210, 3); ctx.fillRect(340, 136, 204, 3);
        ctx.fillStyle = lerpColor('#687464', '#4fa0b8', p);
        ctx.fillRect(286, 162, 54, 48); // winding creek
      } else {
        // Valley Commons skyline gaining rooftop gardens & sunlit shade sails
        var towers = [[140, 102, 40, 82], [194, 88, 34, 96], [374, 96, 46, 88], [434, 114, 36, 70]];
        for (var ti = 0; ti < towers.length; ti++) {
          var tw = towers[ti];
          ctx.fillStyle = lerpColor('#636866', '#567e7c', p);
          ctx.fillRect(tw[0], tw[1], tw[2], tw[3]);
          ctx.fillStyle = lerpColor('#8c8c80', '#9cd4d0', p);
          for (var wy = tw[1] + 10; wy < 174; wy += 12) {
            ctx.fillRect(tw[0] + 6, wy, 8, 6);
            ctx.fillRect(tw[0] + tw[2] - 14, wy, 8, 6);
          }
          if (p > 0.25) {
            ctx.fillStyle = '#5eb066';
            ctx.fillRect(tw[0] - 2, tw[1] - 4, tw[2] + 4, 6);
            ctx.fillStyle = '#f5e8c8';
            ctx.fillRect(tw[0] - 4, tw[1] - 10, tw[2] + 8, 4);
          }
        }
      }

      // Raised valley garden terrace (y=146..210) so built outdoor units show clearly ABOVE the sunlit sill bays!
      ctx.fillStyle = lerpColor('#6f6856', '#4a8e54', p);
      ctx.fillRect(96, 148, 448, 62);
      ctx.fillStyle = lerpColor('#827a64', '#64ad5c', p);
      ctx.fillRect(96, 148, 448, 6);

      // Animated Built Outdoor Units clearly visible above the sill planters!
      var units = (state && state.units) || {};
      if ((units.mycelium_filter || 0) >= 1) {
        var sc = Math.min(6, units.mycelium_filter);
        for (var sf = 0; sf < sc; sf++) {
          var fx = 148 + sf * 28;
          ctx.fillStyle = '#2b6138'; ctx.fillRect(fx, 152, 22, 7);
          ctx.fillStyle = '#4f9c54'; ctx.fillRect(fx + 1, 150, 20, 4);
          ctx.fillStyle = '#f5cf54';
          ctx.fillRect(fx + 3, 146, 4, 4); ctx.fillRect(fx + 14, 145, 4, 4);
          ctx.fillStyle = '#5c3c22';
          ctx.fillRect(fx + 4, 147, 2, 2); ctx.fillRect(fx + 15, 146, 2, 2);
        }
      }
      if ((units.reed_bed || 0) >= 1) {
        ctx.fillStyle = '#2b7d8a'; ctx.fillRect(262, 150, 56, 11);
        ctx.fillStyle = '#5eb8be'; ctx.fillRect(266, 152, 48, 4);
        ctx.fillStyle = '#4e9656';
        ctx.fillRect(268, 141, 3, 10); ctx.fillRect(280, 139, 3, 12); ctx.fillRect(306, 142, 3, 9);
      }
      if ((units.biochar_scrubber || 0) >= 1) {
        ctx.fillStyle = '#6c5238'; ctx.fillRect(334, 138, 30, 19);
        ctx.fillStyle = '#2c7080'; ctx.fillRect(330, 132, 38, 6);
        ctx.fillStyle = '#9cf0b4'; ctx.fillRect(344, 145, 10, 6);
        if (!reduced) {
          var puffY = 126 - Math.floor((time * 12) % 14);
          ctx.fillStyle = 'rgba(224, 252, 236, 0.72)';
          ctx.fillRect(345, puffY, 8, 4);
        }
      }
      if ((units.wind_turbine || 0) >= 1) {
        var wtCount = Math.min(2, units.wind_turbine);
        var wtSpd = wInfo.weatherId === 'breezy' ? 6.4 : (wInfo.isRainy ? 4.2 : 3.4);
        for (var wt = 0; wt < wtCount; wt++) {
          var wtx = 156 + wt * 28;
          var wty = 96 + wt * 6;
          ctx.fillStyle = '#3b332c'; ctx.fillRect(wtx - 1, wty, 3, 56);
          var wtPhase = reduced ? wt : (time * wtSpd + wt * 1.1);
          ctx.strokeStyle = '#f2e8ce'; ctx.lineWidth = 2;
          for (var wb = 0; wb < 3; wb++) {
            var wa = wtPhase + (wb * Math.PI * 2) / 3;
            ctx.beginPath(); ctx.moveTo(wtx, wty); ctx.lineTo(wtx + Math.cos(wa) * 11, wty + Math.sin(wa) * 11); ctx.stroke();
          }
          ctx.fillStyle = '#d4a24c'; ctx.fillRect(wtx - 2, wty - 2, 5, 5);
        }
      }
      if ((units.wind_loom || 0) >= 1) {
        var wc = Math.min(3, units.wind_loom);
        var wSpd = wInfo.weatherId === 'breezy' ? 5.2 : 3.0;
        for (var wl = 0; wl < wc; wl++) {
          var lx = 414 + wl * 36;
          var ly = 112 + (wl % 2) * 9;
          ctx.fillStyle = '#4f483e'; ctx.fillRect(lx - 1, ly, 3, 46);
          var phase = reduced ? wl : (time * wSpd + wl * 1.4);
          ctx.strokeStyle = '#efe6ce'; ctx.lineWidth = 3;
          for (var bl = 0; bl < 3; bl++) {
            var ba = phase + (bl * Math.PI * 2) / 3;
            ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + Math.cos(ba) * 15, ly + Math.sin(ba) * 15); ctx.stroke();
          }
          ctx.fillStyle = '#c49442'; ctx.fillRect(lx - 3, ly - 3, 6, 6);
        }
      }
      if (state && state.bots && state.bots.canopy_glider && state.bots.canopy_glider.built && state.bots.canopy_glider.active !== false && !reduced) {
        for (var pb = 0; pb < 3; pb++) {
          var pbx = Math.round(180 + pb * 86 + Math.sin(time * 1.6 + pb * 2.1) * 20);
          var pby = Math.round(114 + Math.cos(time * 2.2 + pb * 1.4) * 8);
          ctx.fillStyle = '#ffe89c'; ctx.fillRect(pbx, pby, 4, 4);
          ctx.fillStyle = 'rgba(255,255,240,0.6)'; ctx.fillRect(pbx - 2, pby - 2, 2, 2);
        }
      }

      // Exterior Porch Post Solar E-Ink Air Display visible outside the left window pane!
      if (state && state.introComplete && state.completedCoopIds && state.completedCoopIds.porch_chalkboard) {
        var px = 114, py = 118;
        // Cedar porch post descending to porch rail
        ctx.fillStyle = '#2f2117'; ctx.fillRect(px + 9, py + 24, 8, 42);
        ctx.fillStyle = '#755338'; ctx.fillRect(px + 11, py + 24, 4, 42);
        // Angled mini solar cell atop e-ink board
        ctx.fillStyle = '#2f2117'; ctx.fillRect(px + 2, py - 5, 22, 6);
        ctx.fillStyle = '#245d6b'; ctx.fillRect(px + 3, py - 4, 20, 4);
        ctx.fillStyle = '#5ca9b5'; ctx.fillRect(px + 4, py - 4, 18, 1);
        // Weatherproof e-ink frame
        ctx.fillStyle = '#2f2117'; ctx.fillRect(px, py, 26, 26);
        ctx.fillStyle = '#6c4f34'; ctx.fillRect(px + 2, py + 2, 22, 22);
        ctx.fillStyle = '#efe9d4'; ctx.fillRect(px + 4, py + 4, 18, 17);
        ctx.fillStyle = '#384a40'; ctx.fillRect(px + 6, py + 7, 12, 2); ctx.fillRect(px + 6, py + 11, 9, 2);
        var airBarW = Math.max(3, Math.round(clamp(p, 0, 1) * 14));
        ctx.fillStyle = '#b8ceb8'; ctx.fillRect(px + 6, py + 15, 14, 4);
        ctx.fillStyle = '#2e8459'; ctx.fillRect(px + 6, py + 15, airBarW, 4);
      }

      // Exterior Cedar Rainwater Cistern Barrel visible outside the right window pane (clickable!)
      if (state && state.introComplete) {
        var bx = 498, by = 124;
        var wNow = (state.resources && state.resources.water != null) ? state.resources.water : 80;
        var wMax = Sunseed.getMaxWater ? Sunseed.getMaxWater(state) : 100;
        var wPct = clamp(wNow / Math.max(1, wMax), 0, 1);
        // Copper gutter downpipe feeding barrel from eaves
        ctx.fillStyle = '#2f2117'; ctx.fillRect(bx + 17, 74, 5, 52);
        ctx.fillStyle = '#b87d3e'; ctx.fillRect(bx + 18, 74, 3, 52);
        // Rainwater Micro-Hydro Wheel mounted along copper downpipe (spins briskly on Rainy Days!)
        if ((units.micro_hydro || 0) >= 1) {
          var hx = bx + 18, hy = by - 12;
          var hSpd = wInfo.isRainy ? 7.5 : 1.8;
          var hPhase = reduced ? 0.4 : (time * hSpd);
          ctx.fillStyle = '#2f2117'; ctx.fillRect(hx - 8, hy - 8, 16, 16);
          ctx.fillStyle = '#6e4c2e'; ctx.fillRect(hx - 7, hy - 7, 14, 14);
          ctx.strokeStyle = '#d8ae62'; ctx.lineWidth = 2;
          for (var hp = 0; hp < 4; hp++) {
            var ha = hPhase + (hp * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(hx - Math.cos(ha) * 6, hy - Math.sin(ha) * 6);
            ctx.lineTo(hx + Math.cos(ha) * 6, hy + Math.sin(ha) * 6);
            ctx.stroke();
          }
          ctx.fillStyle = '#c49442'; ctx.fillRect(hx - 2, hy - 2, 4, 4);
          if (wInfo.isRainy && !reduced) {
            ctx.fillStyle = 'rgba(182, 240, 255, 0.85)';
            var spY = hy + 6 + Math.floor((time * 28) % 8);
            ctx.fillRect(hx - 4, spY, 2, 2); ctx.fillRect(hx + 3, spY - 2, 2, 2);
          }
        }
        // Cedar barrel with iron hoops
        ctx.fillStyle = '#2f2117'; ctx.fillRect(bx, by, 24, 32);
        ctx.fillStyle = '#755033'; ctx.fillRect(bx + 2, by + 2, 20, 28);
        ctx.fillStyle = '#8f6544'; ctx.fillRect(bx + 4, by + 2, 6, 28);
        ctx.fillStyle = '#384042'; ctx.fillRect(bx + 1, by + 8, 22, 3); ctx.fillRect(bx + 1, by + 22, 22, 3);
        // Live glass sight-tube showing water level
        ctx.fillStyle = '#1b2c33'; ctx.fillRect(bx + 14, by + 5, 6, 22);
        var fh = Math.max(2, Math.round(wPct * 20));
        ctx.fillStyle = wPct < 0.2 ? '#e07a52' : '#58c4e0';
        ctx.fillRect(bx + 15, by + 26 - fh, 4, fh);
        ctx.fillStyle = '#c8f5ff';
        ctx.fillRect(bx + 15, by + 26 - fh, 4, 1);
        // Companion extra barrel when player builds Rainwater Cistern Barrels!
        if ((units.rain_cistern || 0) >= 1) {
          var bx2 = bx - 18, by2 = by + 4;
          ctx.fillStyle = '#2f2117'; ctx.fillRect(bx2, by2, 16, 28);
          ctx.fillStyle = '#6b482e'; ctx.fillRect(bx2 + 2, by2 + 2, 12, 24);
          ctx.fillStyle = '#384042'; ctx.fillRect(bx2 + 1, by2 + 7, 14, 2); ctx.fillRect(bx2 + 1, by2 + 20, 14, 2);
          ctx.fillStyle = '#b87d3e'; ctx.fillRect(bx2 + 14, by2 + 10, 5, 3);
        }
      }

      // Cozy Night exterior dim + Gentle falling pixel Rain Streaks on Rainy Days!
      if (wInfo.phase === 'night') {
        ctx.fillStyle = 'rgba(16, 24, 46, 0.42)';
        ctx.fillRect(96, 18, 448, 192);
      }
      if (wInfo.isRainy && state && state.introComplete) {
        ctx.fillStyle = wInfo.phase === 'night' ? 'rgba(168, 212, 242, 0.42)' : 'rgba(206, 236, 250, 0.56)';
        for (var rd = 0; rd < 44; rd++) {
          var rxBase = 104 + ((rd * 37) % 432);
          var ryOff = reduced ? ((rd * 23) % 175) : Math.floor(((time * 165 + rd * 29) % 180));
          var rxPos = rxBase - Math.floor(ryOff * 0.16);
          if (rxPos < 104) rxPos += 432;
          ctx.fillRect(rxPos, 20 + ryOff, 2, 7);
        }
      } else if (wInfo.weatherId === 'breezy' && !reduced && state && state.introComplete) {
        ctx.fillStyle = 'rgba(248, 252, 244, 0.34)';
        for (var bw = 0; bw < 5; bw++) {
          var bwx = 104 + Math.floor(((time * 95 + bw * 98) % 420));
          var bwy = 46 + bw * 24;
          ctx.fillRect(bwx, bwy, 24, 2);
          ctx.fillRect(bwx + 22, bwy - 2, 8, 2);
        }
      }

      // Atmospheric haze film fading as valley clears + subtle exterior glass soot tint
      if (p < 0.96) {
        var hazeA = (1 - p) * 0.30;
        ctx.fillStyle = 'rgba(204, 192, 160, ' + hazeA.toFixed(3) + ')';
        ctx.fillRect(96, 18, 448, 192);
      }
      if (state && state.introComplete) {
        var gClarity = (state.lumenTier || 0) >= 4 ? 100 : clamp(state.panelClarity != null ? state.panelClarity : 20, 0, 100);
        if (gClarity < 85) {
          var sootA = ((100 - gClarity) / 100) * 0.16;
          ctx.fillStyle = 'rgba(92, 82, 66, ' + sootA.toFixed(3) + ')';
          ctx.fillRect(104, 24, 432, 186);
        }
      }
    }

    // Sunlit Sill Bays (0..5) flush on sill y=212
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
          ctx.fillStyle = 'rgba(34, 22, 12, 0.42)'; ctx.fillRect(cx - 17, sillY - 1, 36, 4);
          ctx.fillStyle = '#2f2117'; ctx.fillRect(cx - 16, sillY - 7, 32, 8); ctx.fillRect(cx - 15, sillY - 41, 30, 5);
          ctx.fillStyle = '#8c5e27'; ctx.fillRect(cx - 14, sillY - 5, 28, 4); ctx.fillRect(cx - 13, sillY - 39, 26, 3);
          ctx.fillStyle = '#cfa04e'; ctx.fillRect(cx - 14, sillY - 6, 28, 2); ctx.fillRect(cx - 13, sillY - 40, 26, 2);
          ctx.fillStyle = '#2f2117'; ctx.fillRect(cx - 14, sillY - 37, 28, 31);
          ctx.fillStyle = '#1c3e40'; ctx.fillRect(cx - 12, sillY - 36, 24, 29);
          var fillH = Math.max(5, Math.round((growth / 100) * 28));
          var topY = sillY - 7 - fillH;
          ctx.fillStyle = isRipe ? '#32a876' : lerpColor('#24665d', '#2f966e', growth / 100);
          ctx.fillRect(cx - 12, topY, 24, fillH);
          ctx.fillStyle = isRipe ? '#6ee6ad' : lerpColor('#3f8f82', '#52c492', growth / 100);
          ctx.fillRect(cx - 10, topY + 1, 18, fillH - 2);
          ctx.fillStyle = '#a4f5d2'; ctx.fillRect(cx - 10, topY, 20, 2);
          if (!reduced && moist > 0) {
            for (var bi = 0; bi < 3; bi++) {
              var bOff = (time * (18 + bi * 5) + i * 11 + bi * 9) % Math.max(6, fillH - 2);
              var by = Math.round(sillY - 9 - bOff);
              ctx.fillStyle = bi === 0 ? '#e8fff7' : '#a8f2e2';
              ctx.fillRect(cx + (bi === 0 ? -5 : (bi === 1 ? 3 : 0)), by, bi === 1 ? 3 : 2, bi === 1 ? 3 : 2);
            }
          }
          ctx.fillStyle = 'rgba(235, 252, 250, 0.55)'; ctx.fillRect(cx - 9, sillY - 35, 2, 27);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'; ctx.fillRect(cx + 8, sillY - 34, 2, 25);
          ctx.fillStyle = '#2f2117'; ctx.fillRect(cx + 14, sillY - 32, 4, 28);
          ctx.fillStyle = '#c49442'; ctx.fillRect(cx + 15, sillY - 31, 2, 26);
        } else {
          ctx.fillStyle = 'rgba(34, 22, 12, 0.44)'; ctx.fillRect(cx - 24, sillY - 1, 50, 4);
          ctx.fillStyle = '#2f2117'; ctx.fillRect(cx - 23, sillY - 16, 46, 17); ctx.fillRect(cx - 25, sillY - 18, 50, 6);
          ctx.fillStyle = '#8f4d32'; ctx.fillRect(cx - 21, sillY - 12, 42, 11);
          ctx.fillStyle = '#b56a47'; ctx.fillRect(cx - 21, sillY - 12, 42, 7);
          ctx.fillStyle = '#d4875e'; ctx.fillRect(cx - 23, sillY - 16, 46, 3);
          ctx.fillStyle = '#e5a375'; ctx.fillRect(cx - 22, sillY - 16, 44, 1);
          ctx.fillStyle = moist <= 20 ? '#694e38' : '#3e291b'; ctx.fillRect(cx - 20, sillY - 16, 40, 3);
          ctx.fillStyle = moist <= 20 ? '#85664a' : '#573c28'; ctx.fillRect(cx - 17, sillY - 16, 10, 2); ctx.fillRect(cx + 4, sillY - 16, 11, 2);

          if (cropId === 'clover') {
            var sway = reduced ? 0 : Math.round(Math.sin(time * 2.0 + i) * 1.1);
            if (growth < 40) {
              var sxs = [-12, -2, 10];
              for (var s0 = 0; s0 < sxs.length; s0++) {
                ctx.fillStyle = '#2b5c37'; ctx.fillRect(cx + sxs[s0], sillY - 22, 3, 6);
                ctx.fillStyle = '#5eb066'; ctx.fillRect(cx + sxs[s0] - 2, sillY - 24, 3, 3); ctx.fillRect(cx + sxs[s0] + 2, sillY - 23, 3, 2);
                ctx.fillStyle = '#a8de83'; ctx.fillRect(cx + sxs[s0] - 1, sillY - 24, 2, 1);
              }
            } else if (growth < 99) {
              ctx.fillStyle = '#2b5c37'; ctx.fillRect(cx - 18, sillY - 24, 36, 9);
              ctx.fillRect(cx - 13, sillY - 32, 4, 12); ctx.fillRect(cx + 6, sillY - 34, 4, 14);
              ctx.fillStyle = '#4d9452'; ctx.fillRect(cx - 17, sillY - 23, 14, 7); ctx.fillRect(cx - 4, sillY - 26, 14, 9); ctx.fillRect(cx + 8, sillY - 23, 10, 7);
              ctx.fillStyle = '#8ec96a'; ctx.fillRect(cx - 15, sillY - 24, 6, 3); ctx.fillRect(cx - 2, sillY - 27, 7, 3); ctx.fillRect(cx + 10, sillY - 24, 5, 3);
              ctx.fillStyle = '#4d9452'; ctx.fillRect(cx - 14 + sway, sillY - 34, 6, 5); ctx.fillRect(cx + 5 + sway, sillY - 36, 6, 5);
              ctx.fillStyle = '#d4aa38'; ctx.fillRect(cx - 12 + sway, sillY - 33, 3, 2); ctx.fillRect(cx + 7 + sway, sillY - 35, 3, 2);
            } else {
              ctx.fillStyle = '#2b5c37'; ctx.fillRect(cx - 20, sillY - 25, 40, 10);
              ctx.fillRect(cx - 13, sillY - 38, 4, 18); ctx.fillRect(cx + 7, sillY - 41, 4, 20);
              ctx.fillStyle = '#4d9452'; ctx.fillRect(cx - 19, sillY - 24, 16, 8); ctx.fillRect(cx - 4, sillY - 27, 16, 10); ctx.fillRect(cx + 9, sillY - 24, 10, 8);
              ctx.fillStyle = '#8ec96a'; ctx.fillRect(cx - 17, sillY - 25, 7, 3); ctx.fillRect(cx - 2, sillY - 28, 7, 3); ctx.fillRect(cx + 11, sillY - 25, 5, 3);
              ctx.fillStyle = '#fff5e0'; ctx.fillRect(cx - 17, sillY - 20, 3, 3); ctx.fillRect(cx + 14, sillY - 21, 3, 3);
              var drawFlower = function (fx, fy) {
                ctx.fillStyle = '#2f2117'; ctx.fillRect(fx - 7, fy - 7, 14, 14);
                ctx.fillStyle = '#d48c28'; ctx.fillRect(fx - 6, fy - 6, 12, 12);
                ctx.fillStyle = '#f7d354'; ctx.fillRect(fx - 5, fy - 6, 10, 3); ctx.fillRect(fx - 6, fy - 5, 3, 10); ctx.fillRect(fx + 3, fy - 5, 3, 10); ctx.fillRect(fx - 5, fy + 3, 10, 3);
                ctx.fillStyle = '#fff2a6'; ctx.fillRect(fx - 4, fy - 6, 4, 2); ctx.fillRect(fx - 6, fy - 3, 2, 3);
                ctx.fillStyle = '#4d311d'; ctx.fillRect(fx - 3, fy - 3, 6, 6);
                ctx.fillStyle = '#734b2b'; ctx.fillRect(fx - 2, fy - 2, 2, 2);
              };
              drawFlower(cx - 11 + sway, sillY - 38);
              drawFlower(cx + 9 + sway, sillY - 41);
            }
          }
        }

        if (isDry) {
          var dy = sillY - 50 + (reduced ? 0 : Math.round(Math.sin(time * 5.2 + i) * 2.2));
          ctx.fillStyle = '#1f2e33'; ctx.fillRect(cx - 5, dy - 1, 10, 12); ctx.fillRect(cx - 3, dy - 4, 6, 4);
          ctx.fillStyle = '#47a8c4'; ctx.fillRect(cx - 4, dy, 8, 9); ctx.fillRect(cx - 2, dy - 3, 4, 4);
          ctx.fillStyle = '#9cf0fa'; ctx.fillRect(cx - 2, dy + 1, 3, 4);
        } else if (isRipe && (reduced || Math.sin(time * 5.8 + i) > -0.25)) {
          var sy = sillY - 51 + (reduced ? 0 : Math.round(Math.sin(time * 4 + i) * 1.5));
          ctx.fillStyle = '#2f2117'; ctx.fillRect(cx - 2, sy - 5, 5, 11); ctx.fillRect(cx - 5, sy - 2, 11, 5);
          ctx.fillStyle = '#ffe585'; ctx.fillRect(cx - 1, sy - 4, 3, 9); ctx.fillRect(cx - 4, sy - 1, 9, 3);
          ctx.fillStyle = '#fffef0'; ctx.fillRect(cx - 1, sy - 1, 3, 3);
        }
      }
    }

    // Shaded Under-Sill Cedar Mushroom Rack (6..11, y=220..263)
    function drawShadedMushroomRack(state, reduced) {
      if (!state || !state.introComplete || !(state.unlockedCrops && state.unlockedCrops.mycelium)) return;
      var rx = 112;
      var rw = 416;
      ctx.fillStyle = 'rgba(20, 14, 10, 0.56)'; ctx.fillRect(rx, 220, rw, 10);
      ctx.fillStyle = '#2f2117'; ctx.fillRect(rx, 220, rw, 43);
      ctx.fillStyle = '#3b291c'; ctx.fillRect(rx + 2, 222, rw - 4, 36);
      ctx.fillStyle = '#261a12'; ctx.fillRect(rx + 2, 222, rw - 4, 8);
      // Dark cedar shelf rail & iron L-brackets
      ctx.fillStyle = '#5c412a'; ctx.fillRect(rx, 257, rw, 5);
      ctx.fillStyle = '#7c593b'; ctx.fillRect(rx + 1, 257, rw - 2, 1);
      ctx.fillStyle = '#2f2117'; ctx.fillRect(rx, 261, rw, 2);
      var brackets = [118, 250, 388, 514];
      for (var bk = 0; bk < brackets.length; bk++) {
        ctx.fillStyle = '#303436'; ctx.fillRect(brackets[bk], 259, 6, 4);
        ctx.fillStyle = '#60686b'; ctx.fillRect(brackets[bk] + 1, 260, 2, 2);
      }
      for (var dv = 1; dv < 6; dv++) {
        var dx = Math.round((BAY_CENTERS[dv - 1] + BAY_CENTERS[dv]) / 2);
        ctx.fillStyle = '#4f3723'; ctx.fillRect(dx - 1, 222, 3, 35);
      }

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

        ctx.fillStyle = '#1f160f'; ctx.fillRect(cx - 23, sy - 9, 46, 9);
        ctx.fillStyle = '#5c402a'; ctx.fillRect(cx - 21, sy - 7, 42, 6);
        ctx.fillStyle = '#755338'; ctx.fillRect(cx - 21, sy - 8, 42, 2);
        ctx.fillStyle = sMoist <= 20 ? '#403834' : '#262424'; ctx.fillRect(cx - 19, sy - 9, 38, 3);

        if (sCrop === 'mycelium') {
          if (sGrowth < 35) {
            ctx.fillStyle = '#dfd3bc';
            ctx.fillRect(cx - 12, sy - 10, 6, 2); ctx.fillRect(cx + 2, sy - 11, 5, 2); ctx.fillRect(cx + 10, sy - 10, 4, 2);
          } else {
            var big = sGrowth >= 99;
            ctx.fillStyle = '#a8987e';
            ctx.fillRect(cx - 12, sy - 15, 3, 6); ctx.fillRect(cx - 2, sy - 18, 3, 9); ctx.fillRect(cx + 9, sy - 14, 3, 5);
            ctx.fillRect(cx - 17, sy - 16, big ? 12 : 9, 3); ctx.fillRect(cx - 5, sy - 20, big ? 14 : 10, 3); ctx.fillRect(cx + 5, sy - 15, big ? 12 : 8, 3);
            ctx.fillStyle = big ? '#f7efe0' : '#dfd3bc';
            ctx.fillRect(cx - 18, sy - 19, big ? 13 : 9, 4); ctx.fillRect(cx - 6, sy - 23, big ? 15 : 10, 4); ctx.fillRect(cx + 5, sy - 18, big ? 13 : 9, 4);
            ctx.fillStyle = '#fffaf0';
            ctx.fillRect(cx - 16, sy - 19, 6, 2); ctx.fillRect(cx - 4, sy - 23, 7, 2); ctx.fillRect(cx + 7, sy - 18, 5, 2);
          }
        }
        if (sDry) {
          var mdy = sy - 31 + (reduced ? 0 : Math.round(Math.sin(time * 5.2 + j) * 1.6));
          ctx.fillStyle = '#1f2e33'; ctx.fillRect(cx - 4, mdy, 8, 9);
          ctx.fillStyle = '#47a8c4'; ctx.fillRect(cx - 3, mdy + 1, 6, 7);
          ctx.fillStyle = '#9cf0fa'; ctx.fillRect(cx - 1, mdy + 2, 2, 3);
        } else if (sRipe && (reduced || Math.sin(time * 5.2 + j) > -0.25)) {
          ctx.fillStyle = '#ffe585'; ctx.fillRect(cx - 1, sy - 29, 3, 7); ctx.fillRect(cx - 3, sy - 27, 7, 3);
        }
      }
    }

    function drawLadderCue(state, reduced) {
      if (!state || !state.introComplete) return;
      var clarity = (state.lumenTier || 0) >= 4 ? 100 : clamp(state.panelClarity != null ? state.panelClarity : 20, 0, 100);
      var isWiping = Boolean(state.activeChore && state.activeChore.type === 'wipe_panels');
      if (isWiping) {
        var wp = clamp(state.activeChore.elapsed / Math.max(0.1, state.activeChore.duration), 0, 1);
        ctx.fillStyle = '#24362e'; ctx.fillRect(568, 38, 54, 9);
        ctx.fillStyle = '#9ef5cb'; ctx.fillRect(570, 40, Math.round(50 * wp), 5);
        ctx.fillStyle = '#fffef0'; ctx.fillRect(570 + Math.round(48 * wp), 39, 3, 7);
        return;
      }
      if (clarity < 55 && (state.lumenTier || 0) < 4) {
        var bob = reduced ? 0 : Math.round(Math.sin(time * 3.8) * 1.8);
        var ax = 595, ay = 40 + bob;
        ctx.fillStyle = '#2f2117'; ctx.fillRect(ax - 11, ay - 9, 22, 18);
        ctx.fillStyle = '#c47b35'; ctx.fillRect(ax - 9, ay - 7, 18, 14);
        ctx.fillStyle = '#f5ca6e'; ctx.fillRect(ax - 8, ay - 6, 16, 12);
        ctx.fillStyle = '#5c3c1e'; ctx.fillRect(ax - 3, ay - 3, 6, 6);
        ctx.fillStyle = '#fff6c8'; ctx.fillRect(ax - 2, ay - 2, 4, 4);
        ctx.fillStyle = '#5c3c1e';
        ctx.fillRect(ax, ay - 6, 1, 2); ctx.fillRect(ax, ay + 4, 1, 2);
        ctx.fillRect(ax - 6, ay, 2, 1); ctx.fillRect(ax + 4, ay, 2, 1);
      }
    }

    // Dedicated Left Power Corner: Wall-Mounted Solar Charge Controller + Modular Stacking Salvaged Battery Banks
    function drawPowerCorner(state, reduced) {
      if (!state || !state.introComplete) return;
      var maxB = Sunseed.getMaxBattery ? Sunseed.getMaxBattery(state) : 120;
      var pct = clamp((state.resources.solar || 0) / Math.max(1, maxB), 0, 1);
      var bankCount = (state.units && state.units.battery_bank) || 0;
      var nodeCount = (state.units && state.units.compute_node) || 0;
      var lowGrid = pct < 0.2;

      // 0. Fanless Green Compute Micro-Cluster Blade Rack (x=16..84, y=163..176) right above Charge Controller!
      if (nodeCount >= 1) {
        ctx.fillStyle = '#221811'; ctx.fillRect(16, 163, 68, 13);
        ctx.fillStyle = '#2d3b3c'; ctx.fillRect(18, 165, 64, 9);
        ctx.fillStyle = '#c49442'; ctx.fillRect(18, 165, 64, 1); // passive copper heatsink spine
        var shownNodes = Math.min(6, nodeCount);
        for (var ni = 0; ni < shownNodes; ni++) {
          var nx = 21 + ni * 10;
          ctx.fillStyle = '#182426'; ctx.fillRect(nx, 167, 8, 6);
          var nPulse = reduced ? 0.9 : (0.45 + 0.55 * Math.sin(time * 3.8 + ni * 1.1));
          ctx.fillStyle = lowGrid ? '#f2b857' : ('rgba(120, 245, 194, ' + nPulse.toFixed(2) + ')');
          ctx.fillRect(nx + 2, 169, 4, 2);
        }
      }

      // 1. Starter Wall-Mounted Solar Charge Controller (x=16..84, y=178..208) linked to vertical roof conduit
      ctx.fillStyle = '#221811'; ctx.fillRect(16, 178, 68, 30);
      ctx.fillStyle = '#475758'; ctx.fillRect(18, 180, 64, 26);
      ctx.fillStyle = '#687a7a'; ctx.fillRect(18, 180, 64, 3);
      ctx.fillStyle = '#333f3f'; ctx.fillRect(18, 202, 64, 4);
      // Copper conduit elbow entering left side of controller
      ctx.fillStyle = '#c49442'; ctx.fillRect(13, 188, 6, 5);
      // Small charge controller LCD & live status LED
      ctx.fillStyle = '#182628'; ctx.fillRect(24, 186, 36, 12);
      var miniFill = Math.max(2, Math.round(pct * 30));
      ctx.fillStyle = lowGrid ? '#e07a52' : '#7ae8aa';
      ctx.fillRect(27, 190, miniFill, 4);
      var ledPulse = reduced ? 0.9 : (0.55 + 0.45 * Math.sin(time * 3.2));
      ctx.fillStyle = lowGrid ? '#f2b857' : ('rgba(126, 232, 173, ' + ledPulse.toFixed(2) + ')');
      ctx.fillRect(67, 188, 6, 6);
      // Insulated power lead dropping toward workbench floor
      ctx.fillStyle = '#2a221b'; ctx.fillRect(82, 196, 6, 90);
      ctx.fillStyle = '#485454'; ctx.fillRect(84, 196, 2, 90);

      // 2. Modular Vented Steel Salvaged Battery Banks bolted onto steel wall rails (y=214..264)
      var drawWallModule = function (mx, my) {
        // Copper jumper up to controller / busbar
        ctx.fillStyle = '#c49442'; ctx.fillRect(mx + 6, my - 5, 4, 5); ctx.fillRect(mx + 22, my - 5, 4, 5);
        // Vented steel enclosure
        ctx.fillStyle = '#221811'; ctx.fillRect(mx, my, 32, 48);
        ctx.fillStyle = '#465658'; ctx.fillRect(mx + 2, my + 2, 28, 44);
        ctx.fillStyle = '#687c7e'; ctx.fillRect(mx + 2, my + 2, 28, 3);
        ctx.fillStyle = '#303b3d'; ctx.fillRect(mx + 2, my + 41, 28, 5);
        // Brass mounting bolts
        ctx.fillStyle = '#cfa04e';
        ctx.fillRect(mx + 4, my + 4, 2, 2); ctx.fillRect(mx + 26, my + 4, 2, 2);
        ctx.fillRect(mx + 4, my + 42, 2, 2); ctx.fillRect(mx + 26, my + 42, 2, 2);
        // Cooling louver slits on left
        ctx.fillStyle = '#232c2c';
        for (var vy = 12; vy <= 32; vy += 5) ctx.fillRect(mx + 5, my + vy, 9, 2);
        // Live 4-bar LED charge gauge on right
        ctx.fillStyle = '#162426'; ctx.fillRect(mx + 18, my + 12, 9, 22);
        for (var bar = 0; bar < 4; bar++) {
          ctx.fillStyle = pct > bar * 0.22 ? (lowGrid ? '#e07a52' : '#7ae8aa') : '#293e40';
          ctx.fillRect(mx + 20, my + 28 - bar * 5, 5, 3);
        }
      };

      if (bankCount >= 1) {
        drawWallModule(16, 214);
      }
      if (bankCount >= 2) {
        // Copper busbar linking module 1 & 2
        ctx.fillStyle = '#cfa04e'; ctx.fillRect(46, 222, 6, 4);
        drawWallModule(50, 214);
      }
      if (bankCount >= 3) {
        // Compact expansion cell pack & glowing count badge above rails
        ctx.fillStyle = '#221811'; ctx.fillRect(24, 207, 50, 8);
        ctx.fillStyle = '#385c4e'; ctx.fillRect(26, 209, 46, 4);
        ctx.fillStyle = '#9ef5cb'; ctx.fillRect(28, 210, Math.min(42, bankCount * 7), 2);
      }
    }

    function drawSpareBenchProps() {
      // Cozy spare terracotta pots & coiled twine on right-center workbench before 3D Printer is refurbished
      var x = 486, y = 308;
      ctx.fillStyle = 'rgba(30, 20, 12, 0.36)'; ctx.fillRect(x - 18, y + 12, 58, 7);
      ctx.fillStyle = '#2f2117'; ctx.fillRect(x + 18, y + 6, 24, 10);
      ctx.fillStyle = '#b08b58'; ctx.fillRect(x + 20, y + 8, 20, 6);
      ctx.fillStyle = '#d4b482'; ctx.fillRect(x + 22, y + 8, 16, 2);
      ctx.fillStyle = '#2f2117'; ctx.fillRect(x - 2, y - 8, 20, 24);
      ctx.fillStyle = '#a86242'; ctx.fillRect(x, y - 4, 16, 18);
      ctx.fillStyle = '#d4875e'; ctx.fillRect(x - 3, y - 8, 22, 5);
      ctx.fillStyle = '#2f2117'; ctx.fillRect(x - 20, y, 16, 16);
      ctx.fillStyle = '#995538'; ctx.fillRect(x - 18, y + 3, 12, 11);
      ctx.fillStyle = '#c47b54'; ctx.fillRect(x - 21, y, 18, 4);
    }

    function drawCanvasCloth(x, y, t, reduced) {
      var px = Math.round(x), py = Math.round(y);
      ctx.fillStyle = 'rgba(22, 18, 14, 0.42)';
      ctx.fillRect(px - 38, py + 23, 76, 8); ctx.fillRect(px - 34, py + 31, 68, 3);
      ctx.fillStyle = '#332c24';
      ctx.fillRect(px - 36, py - 12, 72, 36); ctx.fillRect(px - 30, py - 18, 60, 10); ctx.fillRect(px - 22, py - 22, 44, 6);
      ctx.fillStyle = '#9a9280';
      ctx.fillRect(px - 34, py - 10, 68, 32); ctx.fillRect(px - 28, py - 16, 56, 10); ctx.fillRect(px - 20, py - 20, 40, 6);
      ctx.fillStyle = '#bfb6a2';
      ctx.fillRect(px - 18, py - 19, 36, 4); ctx.fillRect(px - 26, py - 13, 24, 3);
      ctx.fillStyle = '#756e5f';
      ctx.fillRect(px - 12, py - 8, 3, 28); ctx.fillRect(px + 10, py - 6, 3, 26); ctx.fillRect(px - 32, py + 15, 64, 5);
      var glow = reduced ? 0.55 : (0.35 + 0.55 * Math.max(0, Math.sin(t * 2.0)));
      ctx.fillStyle = 'rgba(98, 232, 174, ' + glow.toFixed(2) + ')';
      ctx.fillRect(px - 2, py + 18, 4, 3);
    }

    function drawExploreBeacon(spot, t, reduced) {
      var x = spot.x, y = spot.y - 26 + (reduced ? 0 : Math.round(Math.sin(t * 3.0 + spot.x) * 2));
      var active = hoverTarget === spot.id;
      var r = active ? 8 : 6;
      ctx.fillStyle = active ? 'rgba(255, 248, 190, 0.55)' : 'rgba(255, 240, 175, 0.30)';
      ctx.fillRect(x - r - 3, y - r - 3, (r + 3) * 2, (r + 3) * 2);
      ctx.fillStyle = '#ffe987';
      ctx.fillRect(x - 1, y - r, 3, r * 2 + 1); ctx.fillRect(x - r, y - 1, r * 2 + 1, 3);
      ctx.fillStyle = '#fffef4'; ctx.fillRect(x - 1, y - 1, 3, 3);
    }

    // Tier 1 Wired Greenhouse Bus: copper conduit linking Lumen back to Left Power Corner & bay drip manifold
    function drawWiredBusConduit(t, reduced) {
      var y = 288;
      var xStart = 88;
      var xEnd = LUMEN_POS.x - 22;
      ctx.fillStyle = 'rgba(24, 18, 12, 0.38)'; ctx.fillRect(xStart, y + 3, xEnd - xStart, 4);
      ctx.fillStyle = '#2d2621'; ctx.fillRect(xStart, y - 2, xEnd - xStart + 4, 6);
      ctx.fillStyle = '#b47c3e'; ctx.fillRect(xStart, y - 1, xEnd - xStart + 2, 4);
      ctx.fillStyle = '#e5be6d'; ctx.fillRect(xStart, y - 1, xEnd - xStart + 2, 1);
      // Brass junction box linking into Left Power Corner lead
      ctx.fillStyle = '#2d2621'; ctx.fillRect(xStart - 6, y - 7, 16, 14);
      ctx.fillStyle = '#385c4e'; ctx.fillRect(xStart - 4, y - 5, 12, 10);
      ctx.fillStyle = '#c49442'; ctx.fillRect(xStart - 4, y - 5, 12, 2);
      var pulse = reduced ? 0.8 : (0.45 + 0.55 * Math.sin(t * 3.4));
      ctx.fillStyle = 'rgba(110, 242, 186, ' + pulse.toFixed(2) + ')';
      ctx.fillRect(xStart - 1, y - 1, 4, 4);
      // Small vertical drop into Lumen's left port
      ctx.fillStyle = '#2d2621'; ctx.fillRect(xEnd - 2, y, 5, LUMEN_POS.y + 12 - y);
      ctx.fillStyle = '#b47c3e'; ctx.fillRect(xEnd - 1, y, 3, LUMEN_POS.y + 11 - y);
      if (!reduced) {
        var span = xEnd - xStart - 16;
        var sx = xEnd - 10 - Math.floor((t * 48) % Math.max(12, span));
        ctx.fillStyle = '#9ef5cb'; ctx.fillRect(sx, y, 4, 2);
      }
    }

    function drawSolarDeckRover(x, y, t, p, state, reduced, ecoActive) {
      var isSleeping = introStage === 'sleeping' || introStage === 'explore' || !(state && (state.introComplete || introStage === 'waking' || introStage === 'awake'));
      var isNapping = !isSleeping && Boolean(state && state.lumenNapping);
      var isWaking = introStage === 'waking' && !(state && state.introComplete);
      var mode = (state && state.lumenMode) || 'soil_model';
      var tier = (state && state.lumenTier) || 0;
      var activeResObj = null;
      if (state && Array.isArray(state.activeResearchList)) {
        for (var ari = 0; ari < state.activeResearchList.length; ari++) {
          if (state.activeResearchList[ari] && !state.activeResearchList[ari].paused) {
            activeResObj = state.activeResearchList[ari];
            break;
          }
        }
      }
      var workState = 'idle';
      if (!isSleeping && !isWaking) {
        if (isNapping) workState = 'napping';
        else if (ecoActive) workState = 'idle';
        else if ((state && state.coop && state.coop.phase === 'crafting') || (state && state.buildQueue && state.buildQueue[0] && state.buildQueue[0].kind === 'lumen_tier')) workState = 'crafting';
        else if ((state && state.coop && state.coop.phase === 'analyzing') || (state && state.codesign && state.codesign.phase === 'simulating')) workState = 'analyzing';
        else if (activeResObj || (state && state.activeTraining)) workState = 'researching';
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
      var deckLift = isSleeping ? 0 : (isNapping ? 7 : (isWaking ? 4 + Math.round(Math.sin(t * 1.4)) : ((workState === 'analyzing' || workState === 'researching') ? 7 : (workState === 'crafting' ? 6 + (reduced ? 0 : Math.round(Math.sin(t * 5.2))) : (mode === 'sun_track' ? 8 : (mode === 'telemetry' ? 5 : 6))))));

      var px = Math.round(x), py = Math.round(y + bob);
      ctx.fillStyle = 'rgba(28, 22, 18, 0.40)';
      ctx.fillRect(px - 32, Math.round(y) + 24, 64, 6);
      ctx.fillRect(px - 28, Math.round(y) + 30, 56, 3);

      ctx.save();
      ctx.translate(px, py);
      var outline = '#2d2621', creamHi = '#fcf6e4', cream = '#f2e8ce', creamShade = '#d4c6a8';
      var brassHi = '#e8c26c', brass = '#c49442', brassDark = '#845c26';
      var tealDeck = '#2c7080', tealHi = '#54a4ae', tealDk = '#1c4a58', grid = '#9ce8e0', visor = '#1a3438';
      var eyeColor = isSleeping ? '#c49e54' : '#ffe384';

      ctx.fillStyle = outline; ctx.fillRect(-26, 14, 15, 13); ctx.fillRect(11, 14, 15, 13);
      ctx.fillStyle = '#44403a'; ctx.fillRect(-24, 16, 11, 9); ctx.fillRect(13, 16, 11, 9);
      ctx.fillStyle = '#625e56'; ctx.fillRect(-23, 18, 9, 2); ctx.fillRect(14, 18, 9, 2); ctx.fillRect(-23, 22, 9, 2); ctx.fillRect(14, 22, 9, 2);

      ctx.fillStyle = outline; ctx.fillRect(-25, -18, 50, 38); ctx.fillRect(-27, -14, 54, 30);
      ctx.fillStyle = cream; ctx.fillRect(-23, -16, 46, 34); ctx.fillRect(-25, -12, 50, 26);
      ctx.fillStyle = creamHi; ctx.fillRect(-21, -16, 42, 3);
      ctx.fillStyle = creamShade; ctx.fillRect(-23, 14, 46, 4);

      ctx.fillStyle = brassDark;
      ctx.fillRect(-21, -12, 2, 2); ctx.fillRect(19, -12, 2, 2); ctx.fillRect(-21, 9, 2, 2); ctx.fillRect(19, 9, 2, 2);
      ctx.fillRect(-19, 10, 38, 6);
      ctx.fillStyle = brass; ctx.fillRect(-17, 11, 34, 4);
      ctx.fillStyle = brassHi; ctx.fillRect(-17, 11, 34, 1);
      ctx.fillStyle = visor; ctx.fillRect(-4, 11, 8, 4);
      var heartGlow = isSleeping ? 0.35 : (0.72 + 0.28 * Math.sin(t * 3.0));
      ctx.fillStyle = isSleeping ? '#54826f' : 'rgba(112, 244, 186, ' + heartGlow.toFixed(2) + ')';
      ctx.fillRect(-3, 12, 2, 2); ctx.fillRect(1, 12, 2, 2); ctx.fillRect(-1, 13, 2, 2);

      var deckY = -22 - deckLift;
      ctx.fillStyle = outline; ctx.fillRect(-14, deckY + 4, 4, -deckY - 16); ctx.fillRect(10, deckY + 4, 4, -deckY - 16);
      ctx.fillStyle = brass; ctx.fillRect(-13, deckY + 5, 2, -deckY - 18); ctx.fillRect(11, deckY + 5, 2, -deckY - 18);
      ctx.fillStyle = brassDark; ctx.fillRect(-15, -18, 6, 3); ctx.fillRect(9, -18, 6, 3);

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
        ctx.fillStyle = 'rgba(255, 250, 210, 0.78)'; ctx.fillRect(glintX, topY + 2, 4, 7);
      }

      ctx.fillStyle = outline; ctx.fillRect(12, -18, 9, 6);
      ctx.fillStyle = brass; ctx.fillRect(13, -17, 7, 4);
      ctx.fillStyle = visor; ctx.fillRect(15, -17, 4, 4);
      ctx.fillStyle = '#92ede6'; ctx.fillRect(16, -16, 2, 2);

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
        var resPct = activeResObj
          ? clamp(activeResObj.elapsed / Math.max(1, activeResObj.duration), 0, 1)
          : ((state && state.activeTraining) ? clamp(state.activeTraining.elapsed / Math.max(1, state.activeTraining.duration), 0, 1) : 0);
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
          ctx.fillStyle = '#e06c7a'; ctx.fillRect(bx - 4, by - 5, 3, 3); ctx.fillRect(bx + 1, by - 5, 3, 3);
          ctx.fillRect(bx - 3, by - 2, 6, 2); ctx.fillRect(bx - 1, by, 2, 1);
        } else {
          ctx.fillStyle = '#2e8459'; ctx.fillRect(bx - 6, by - 3, 2, 2);
          ctx.fillRect(bx - 1, by - 3, 2, 2); ctx.fillRect(bx + 4, by - 3, 2, 2);
        }
      }
      ctx.restore();
    }

    function draw3DPrinter(x, y, t, state, reduced) {
      var isPrinting = Boolean(state && state.activePrint);
      var progress = isPrinting ? clamp(state.activePrint.elapsed / Math.max(1, state.activePrint.duration), 0, 1) : 0;
      var px = Math.round(x), py = Math.round(y);
      ctx.fillStyle = 'rgba(36, 24, 14, 0.44)'; ctx.fillRect(px - 27, py + 34, 54, 6); ctx.fillRect(px - 23, py + 40, 46, 2);
      ctx.fillStyle = '#3a2f24'; ctx.fillRect(px - 24, py + 22, 48, 14);
      ctx.fillStyle = '#355c57'; ctx.fillRect(px - 22, py + 24, 44, 10);
      ctx.fillStyle = '#293b37'; ctx.fillRect(px - 22, py + 31, 44, 3);
      ctx.fillStyle = '#c49b56'; ctx.fillRect(px - 22, py + 24, 44, 2);
      ctx.fillStyle = isPrinting
        ? ('rgba(255, 204, 110, ' + (reduced ? 0.92 : (0.62 + 0.34 * Math.sin(t * 7))).toFixed(2) + ')')
        : '#76bf9a';
      ctx.fillRect(px + 14, py + 28, 4, 3);
      ctx.fillStyle = '#3a2f24'; ctx.fillRect(px - 22, py - 14, 5, 38); ctx.fillRect(px + 17, py - 14, 5, 38); ctx.fillRect(px - 22, py - 14, 44, 5);
      ctx.fillStyle = '#a98144'; ctx.fillRect(px - 21, py - 12, 3, 34); ctx.fillRect(px + 18, py - 12, 3, 34);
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
      var goal = Sunseed.getBiomeGoal(state ? state.biomeIndex : 0, state ? state.season : 1);
      var p = state ? clamp(state.scrubbed / goal, 0, 1) : 0;
      var wInfo = (state && state.introComplete && Sunseed.getWeatherInfo)
        ? Sunseed.getWeatherInfo(state)
        : { phase: 'sun', sunMult: 1.0 };

      time += dt;
      if (armMistTimer > 0) armMistTimer = Math.max(0, armMistTimer - dt);
      ctx.imageSmoothingEnabled = false;

      if (sceneImageSrc) {
        var sImg = loadImg(sceneImageSrc, sceneImageSrc);
        ctx.fillStyle = '#2c3d35'; ctx.fillRect(0, 0, W, H);
        if (sImg && sImg.complete && sImg.naturalWidth > 0) ctx.drawImage(sImg, 0, 0, W, H);
        return;
      }

      // 1. Live dynamic 640x360 outdoor valley & weather sky behind arched glass
      ctx.fillStyle = '#4e5850'; ctx.fillRect(0, 0, W, H);
      drawOutdoorWorld(state, p, wInfo, reduced);

      // 2. Cached richly textured cedar glasshouse interior (curved arch, vines, shelves, ladder, workbench)
      if (interiorCanvas) {
        ctx.drawImage(interiorCanvas, 0, 0, W, H);
      }

      // 3. Weather-modulated slanted sunbeam & warm Dusk / Cozy Night interior lighting
      var ecoActiveNow = Boolean(state && (state.ecoMode || (state.autoEcoNight && wInfo.phase === 'night')));
      if (wInfo.phase === 'night' && state && state.introComplete) {
        ctx.fillStyle = ecoActiveNow ? 'rgba(14, 22, 42, 0.32)' : 'rgba(18, 26, 46, 0.24)';
        ctx.fillRect(0, 0, W, H);
        // Warm golden bench lamp halo around Lumen at night (dimmer cozy glow in Eco Mode)
        ctx.fillStyle = ecoActiveNow ? 'rgba(255, 224, 140, 0.05)' : 'rgba(255, 224, 140, 0.10)';
        ctx.fillRect(LUMEN_POS.x - 66, LUMEN_POS.y - 46, 132, 82);
        ctx.fillStyle = ecoActiveNow ? 'rgba(255, 236, 168, 0.06)' : 'rgba(255, 236, 168, 0.12)';
        ctx.fillRect(LUMEN_POS.x - 38, LUMEN_POS.y - 28, 76, 54);
      } else {
        var baseSunAlpha = (introStage === 'sleeping' || introStage === 'explore') ? 0.03 : (introStage === 'waking' ? 0.14 : (0.05 + 0.09 * p));
        var sunAlpha = baseSunAlpha * (0.18 + 0.82 * clamp(wInfo.sunMult, 0, 1.15));
        var sunRgb = wInfo.phase === 'dusk' ? '255, 206, 140'
          : (wInfo.phase === 'morning' ? '255, 228, 178'
          : (wInfo.isRainy || wInfo.weatherId === 'cloudy' ? '220, 234, 238' : '255, 244, 188'));
        ctx.save();
        ctx.fillStyle = 'rgba(' + sunRgb + ', ' + sunAlpha.toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(220, 26); ctx.lineTo(318, 26); ctx.lineTo(410, 310); ctx.lineTo(240, 310); ctx.closePath(); ctx.fill();
        ctx.restore();
        if (state && state.introComplete && wInfo.phase === 'dusk') {
          ctx.fillStyle = 'rgba(44, 30, 58, 0.09)'; ctx.fillRect(0, 0, W, H);
        }
      }

      // 4. Twinkling golden fairy lights along curved window arch (extra warm & bright during Cozy Night!)
      if (!reduced && (p > 0.08 || (state && state.introComplete))) {
        var isNightGlow = Boolean(wInfo.phase === 'night' && state && state.introComplete);
        var lo = isNightGlow ? 1.0 : clamp(0.38 + p * 0.62, 0.38, 1);
        for (var fl = 0; fl < fairyLights.length; fl++) {
          var lgt = fairyLights[fl];
          var tw = 0.55 + 0.45 * Math.sin(time * 2.1 + fl * 1.3);
          if (isNightGlow) {
            ctx.fillStyle = 'rgba(255, 214, 110, ' + (0.28 * tw).toFixed(2) + ')';
            ctx.fillRect(lgt.x - 5, lgt.y - 5, 11, 11);
          }
          ctx.fillStyle = 'rgba(255, 224, 128, ' + (lo * tw).toFixed(2) + ')';
          ctx.fillRect(lgt.x - 2, lgt.y - 2, 5, 5);
          ctx.fillStyle = 'rgba(255, 252, 220, ' + (lo * tw).toFixed(2) + ')';
          ctx.fillRect(lgt.x - 1, lgt.y - 1, 2, 2);
        }
      }

      // 5. Wall-Mounted Left Power Corner, 12 Two-Zone Interactive Bays & Roof Hatch Ladder Cue
      drawPowerCorner(state, reduced);
      drawSunlitBays(state, reduced);
      drawShadedMushroomRack(state, reduced);
      drawLadderCue(state, reduced);

      // 6. Rising tea mug steam & drifting sunlit motes
      if (state && state.introComplete && !reduced) {
        steamTimer += dt;
        if (steamTimer > 0.55) {
          steamTimer = 0;
          steamPuffs.push({ x: MUG_POS.x + (Math.random() - 0.5) * 6, y: MUG_POS.y - 10, age: 0, life: 2.2 });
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

      // 7. Foreground workbench stations (clean open bench — Battery Banks live on Left Power Corner!)
      if (introStage === 'explore' || introStage === 'sleeping') {
        drawCanvasCloth(LUMEN_POS.x, LUMEN_POS.y, time, reduced);
        ctx.fillStyle = 'rgba(22, 26, 28, 0.28)';
        ctx.fillRect(0, 0, W, H);
        if (introStage === 'explore') {
          for (var es = 0; es < EXPLORE_SPOTS.length; es++) {
            if (opts.isSpotInspected && opts.isSpotInspected(EXPLORE_SPOTS[es].id)) continue;
            drawExploreBeacon(EXPLORE_SPOTS[es], time, reduced);
          }
        }
      } else {
        if (state && state.introComplete && (state.lumenTier || 0) >= 2) {
          drawWiredBusConduit(time, reduced);
        }
        drawSolarDeckRover(LUMEN_POS.x, LUMEN_POS.y, time, p, state, reduced, ecoActiveNow);
      }

      if (state && state.bots && ((state.bots.greenhouse_tender && state.bots.greenhouse_tender.built) || (state.bots.soil_scout && state.bots.soil_scout.built))) {
        drawTenderMiniBot(TENDER_POS.x, TENDER_POS.y, time, reduced);
      }
      if (state && state.printerUnlocked) {
        draw3DPrinter(PRINTER_POS.x, PRINTER_POS.y, time, state, reduced);
      } else {
        drawSpareBenchProps();
      }

      // 8. Cozy Diegetic Station Pins, Active Hands Progress Bar & Pixel Hover Brackets
      if (state && state.introComplete) {
        var drawDiegeticPin = function (cx, cy, icon, bg, border) {
          var py = Math.round(cy + (reduced ? 0 : Math.sin(time * 3.6 + cx * 0.05) * 2));
          ctx.fillStyle = border || '#264336';
          ctx.fillRect(cx - 10, py - 10, 20, 20);
          ctx.fillStyle = bg || '#fff8e1';
          ctx.fillRect(cx - 8, py - 8, 16, 16);
          ctx.save();
          ctx.font = '11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(icon, cx, py + 1);
          ctx.restore();
        };

        var drawStationProgress = function (cx, cy, pct, fillCol, icon) {
          var bw = 48, bh = 9;
          var bx = Math.round(clamp(cx - bw / 2, 8, W - bw - 8));
          var by = Math.round(clamp(cy - bh / 2, 8, H - bh - 8));
          ctx.fillStyle = '#1f3329';
          ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
          ctx.fillStyle = '#f3ebd4';
          ctx.fillRect(bx, by, bw, bh);
          ctx.fillStyle = fillCol || '#43b37a';
          ctx.fillRect(bx, by, Math.round(bw * clamp(pct, 0, 1)), bh);
          if (icon) {
            ctx.save();
            ctx.font = '10px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(icon, bx + bw / 2, by - 8);
            ctx.restore();
          }
        };

        var activeChoreNow = state.activeChore || null;
        var autoWaterOn = Boolean((state.lumenTier || 0) >= 2 && state.autoWaterEnabled !== false && !state.lumenNapping && !ecoActiveNow);
        var autoHarvestOn = Boolean((state.lumenTier || 0) >= 3 && state.autoHarvestEnabled !== false && !state.lumenNapping && !ecoActiveNow);
        var hasMagSorter = Boolean(state.bots && state.bots.scrap_sorter && state.bots.scrap_sorter.built && state.bots.scrap_sorter.active !== false && state.autoSortEnabled !== false && !ecoActiveNow);

        // Bay attention pins (ripe harvest or thirsty water)
        var maxSun = state.planterCount || 2;
        var maxShade = (state.unlockedCrops && state.unlockedCrops.mycelium) ? (state.shadeBayCount || 0) : 0;
        for (var bi = 0; bi < 12; bi++) {
          if (bi < 6 && bi >= maxSun) continue;
          if (bi >= 6 && (bi - 6) >= maxShade) continue;
          var bp = state.planters && state.planters[bi];
          if (!bp || !bp.cropId) continue;
          var br = getBayRect(bi);
          var isChoringBay = activeChoreNow && (
            ((activeChoreNow.type === 'water_bay' || activeChoreNow.type === 'harvest_bay') && activeChoreNow.slotIdx === bi) ||
            ((activeChoreNow.type === 'water_all' || activeChoreNow.type === 'harvest_all') && Array.isArray(activeChoreNow.slots) && activeChoreNow.slots[activeChoreNow.doneCount || 0] === bi)
          );
          if (isChoringBay) continue;
          if (bp.growth >= 100 && !autoHarvestOn) {
            drawDiegeticPin(br.cx, br.y - 6, '🌿', '#fff4cc', '#2e6b48');
          } else if (bp.moisture <= 55 && bp.growth < 100 && !autoWaterOn) {
            drawDiegeticPin(br.cx, br.y - 6, '💧', '#e3f7fc', '#246b82');
          }
        }

        // Roof hatch/ladder pin when glass is dusty (<75%)
        if ((state.lumenTier || 0) < 4 && (state.panelClarity != null ? state.panelClarity : 100) < 75 && !(activeChoreNow && activeChoreNow.type === 'wipe_panels')) {
          drawDiegeticPin(595, 44, '🧹', '#fff8e2', '#7a5c28');
        }
        // Scrap crate glint when pile is plentiful & Stage >= 1
        var stageDone = Boolean((state.stats && ((state.stats.wipes || 0) >= 1 || (state.stats.harvests || 0) >= 1)) || (state.engLevel || 1) >= 2);
        if (stageDone && !hasMagSorter && (state.scrapPool != null ? state.scrapPool : 100) >= 75 && !(activeChoreNow && activeChoreNow.type === 'salvage')) {
          drawDiegeticPin(140, 276, '♻️', '#f9efd8', '#7a5424');
        }
        // Low battery spark on left power wall
        var maxBattNow = Sunseed.getMaxBattery ? Sunseed.getMaxBattery(state) : 120;
        var battPctRoom = ((state.resources && state.resources.solar) || 0) / Math.max(1, maxBattNow);
        if (battPctRoom <= 0.35 && !(activeChoreNow && activeChoreNow.type === 'crank_dynamo')) {
          drawDiegeticPin(49, 158, '⚡', '#fff3c4', '#9e6816');
        }
        // Low rain barrel droplet
        var curWaterRoom = (state.resources && state.resources.water) || 0;
        if (curWaterRoom < 25 && !(activeChoreNow && activeChoreNow.type === 'filter_water')) {
          drawDiegeticPin(510, 112, '💧', '#dff6fc', '#1f6a82');
        }

        // Floating progress bar right over the active station Your Hands are tending!
        if (activeChoreNow) {
          var cFrac = clamp((activeChoreNow.elapsed || 0) / Math.max(0.1, activeChoreNow.duration || 1), 0, 1);
          if (activeChoreNow.type === 'wipe_panels') {
            drawStationProgress(595, 46, cFrac, '#f0be4a', '🧹');
          } else if (activeChoreNow.type === 'salvage') {
            drawStationProgress(140, 278, cFrac, '#c9883c', '♻️');
          } else if (activeChoreNow.type === 'filter_water') {
            drawStationProgress(510, 112, cFrac, '#43b3cf', '💧');
          } else if (activeChoreNow.type === 'crank_dynamo') {
            drawStationProgress(49, 158, cFrac, '#f2b738', '⚡');
          } else if (activeChoreNow.type === 'water_bay' && activeChoreNow.slotIdx != null) {
            var wbr = getBayRect(activeChoreNow.slotIdx);
            drawStationProgress(wbr.cx, wbr.y - 8, cFrac, '#43b3cf', '💧');
          } else if (activeChoreNow.type === 'harvest_bay' && activeChoreNow.slotIdx != null) {
            var hbr = getBayRect(activeChoreNow.slotIdx);
            drawStationProgress(hbr.cx, hbr.y - 8, cFrac, '#43b37a', '🌿');
          } else if ((activeChoreNow.type === 'water_all' || activeChoreNow.type === 'harvest_all') && Array.isArray(activeChoreNow.slots)) {
            var curSlot = activeChoreNow.slots[Math.min(activeChoreNow.slots.length - 1, activeChoreNow.doneCount || 0)];
            var abr = getBayRect(curSlot != null ? curSlot : 0);
            drawStationProgress(abr.cx, abr.y - 8, cFrac, activeChoreNow.type === 'water_all' ? '#43b3cf' : '#43b37a', activeChoreNow.type === 'water_all' ? '💧' : '🌿');
          }
        }
      }

      if (state && state.introComplete && state.activeMoment && state.activeMoment.id && Sunseed.CARE_MOMENTS) {
        var amDef = Sunseed.CARE_MOMENTS.find(function (m) { return m.id === state.activeMoment.id; });
        if (amDef && amDef.canvasPos) {
          var mx = amDef.canvasPos.x;
          var my = amDef.canvasPos.y + (reduced ? 0 : Math.round(Math.sin(time * 4.2) * 3));
          var pulse = reduced ? 0.5 : (0.35 + 0.35 * Math.sin(time * 5.0));
          ctx.fillStyle = 'rgba(255, 232, 132, ' + pulse.toFixed(2) + ')';
          ctx.fillRect(mx - 15, my - 15, 30, 30);
          ctx.fillStyle = '#264336';
          ctx.fillRect(mx - 12, my - 12, 24, 24);
          ctx.fillStyle = '#fff5cf';
          ctx.fillRect(mx - 10, my - 10, 20, 20);
          ctx.save();
          ctx.font = '13px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(amDef.icon, mx, my + 1);
          ctx.restore();
        }
      }
      if (hoverTarget && state && state.introComplete) {
        if (hoverTarget === 'lumen') drawHoverBrackets(LUMEN_RECT.x, LUMEN_RECT.y, LUMEN_RECT.w, LUMEN_RECT.h, '#ffe89c');
        else if (hoverTarget === 'printer') drawHoverBrackets(PRINTER_RECT.x, PRINTER_RECT.y, PRINTER_RECT.w, PRINTER_RECT.h, '#ffe89c');
        else if (hoverTarget === 'battery') drawHoverBrackets(BATTERY_RECT.x, BATTERY_RECT.y, BATTERY_RECT.w, BATTERY_RECT.h, '#9ef5cb');
        else if (hoverTarget === 'rain_barrel') drawHoverBrackets(RAIN_BARREL_RECT.x, RAIN_BARREL_RECT.y, RAIN_BARREL_RECT.w, RAIN_BARREL_RECT.h, '#8ceee2');
        else if (hoverTarget === 'ladder') drawHoverBrackets(LADDER_RECT.x, LADDER_RECT.y, LADDER_RECT.w, LADDER_RECT.h, '#ffe89c');
        else if (hoverTarget === 'window') drawHoverBrackets(WINDOW_RECT.x + 12, WINDOW_RECT.y + 8, WINDOW_RECT.w - 24, WINDOW_RECT.h - 16, '#ffe89c');
        else if (hoverTarget === 'tools') drawHoverBrackets(TOOLS_RECT.x, TOOLS_RECT.y, TOOLS_RECT.w, TOOLS_RECT.h, '#ffe89c');
        else if (hoverTarget === 'shelf_upg') drawHoverBrackets(SHELF_RECT.x, SHELF_RECT.y, SHELF_RECT.w, SHELF_RECT.h, '#ffe89c');
        else if (hoverTarget.indexOf('bay_') === 0) {
          var hIdx = parseInt(hoverTarget.slice(4), 10);
          var hr = getBayRect(hIdx);
          drawHoverBrackets(hr.x + 1, hr.y + 1, hr.w - 2, hr.h - 2, '#9cf0b4');
        }
      }

      // 9. Burst particles & crisp floating feedback popups
      for (var pt = particles.length - 1; pt >= 0; pt--) {
        var par = particles[pt];
        par.age += dt;
        if (par.age >= par.life) { particles.splice(pt, 1); continue; }
        par.x += par.vx * dt; par.y += par.vy * dt; par.vy += 46 * dt;
        ctx.save(); ctx.globalAlpha = 1 - par.age / par.life; ctx.fillStyle = par.color;
        ctx.fillRect(Math.round(par.x), Math.round(par.y), par.size, par.size); ctx.restore();
      }
      if (floatingTexts.length > 0) {
        ctx.save();
        ctx.font = 'bold 14px ui-monospace, SFMono-Regular, monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (var fi = floatingTexts.length - 1; fi >= 0; fi--) {
          var ft = floatingTexts[fi];
          ft.age += dt;
          if (ft.age >= ft.life) { floatingTexts.splice(fi, 1); continue; }
          ft.y -= 26 * dt;
          var alpha = clamp(1 - (ft.age / ft.life) * (ft.age / ft.life), 0, 1);
          var fx = Math.round(ft.x), fy = Math.round(ft.y);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#1f2b24';
          ctx.fillText(ft.text, fx + 1, fy + 1); ctx.fillText(ft.text, fx - 1, fy); ctx.fillText(ft.text, fx, fy - 1);
          ctx.fillStyle = ft.color; ctx.fillText(ft.text, fx, fy);
        }
        ctx.restore();
      }
    }

    function hitGameSpot(pt, state) {
      if (!state || !state.introComplete) return null;
      if (state.activeMoment && state.activeMoment.id && Sunseed.CARE_MOMENTS) {
        var am = Sunseed.CARE_MOMENTS.find(function (m) { return m.id === state.activeMoment.id; });
        if (am && am.canvasPos) {
          var adx = pt.x - am.canvasPos.x, ady = pt.y - am.canvasPos.y;
          if (adx * adx + ady * ady <= 22 * 22) return 'care_moment';
        }
      }
      if (inRect(pt, LUMEN_RECT)) return 'lumen';
      if (state.printerUnlocked && inRect(pt, PRINTER_RECT)) return 'printer';
      if (inRect(pt, BATTERY_RECT)) return 'battery';
      if (inRect(pt, RAIN_BARREL_RECT)) return 'rain_barrel';
      if (state.unlockedCrops && state.unlockedCrops.mycelium) {
        for (var j = 0; j < (state.shadeBayCount || 0); j++) {
          if (inRect(pt, getBayRect(6 + j))) return 'bay_' + (6 + j);
        }
      }
      for (var i = 0; i < (state.planterCount || 2); i++) {
        if (inRect(pt, getBayRect(i))) return 'bay_' + i;
      }
      if (inRect(pt, LADDER_RECT)) return 'ladder';
      if (inRect(pt, TOOLS_RECT)) return 'tools';
      if ((!opts.canOpenTab || opts.canOpenTab('upgrades')) && inRect(pt, SHELF_RECT)) return 'shelf_upg';
      if (inRect(pt, WINDOW_RECT)) return 'window';
      return null;
    }

    function updateHover(ev) {
      if (Date.now() - lastTouchTs < 1200) return;
      if (sceneImageSrc) { hoverTarget = null; canvas.style.cursor = 'default'; return; }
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

    function handleTouchStart() {
      lastTouchTs = Date.now();
      if (hoverTarget !== null) {
        hoverTarget = null;
        if (opts.onHoverChange) opts.onHoverChange(null);
      }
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
      if (hit === 'care_moment') {
        spawnBurst(pt.x, pt.y, '#ffe89c', 12);
        if (opts.onCareMomentClick) opts.onCareMomentClick();
      } else if (hit === 'rain_barrel') {
        spawnBurst(510, 140, '#8ceee2', 10);
        if (opts.onRainBarrelClick) opts.onRainBarrelClick();
      } else if (hit === 'lumen') {
        spawnBurst(LUMEN_POS.x, LUMEN_POS.y - 16, '#ffe89c', 8);
        if (opts.onLumenClick) opts.onLumenClick();
      } else if (hit === 'ladder') {
        spawnBurst(595, 54, '#ffe89c', 8);
        if (opts.onLadderClick) opts.onLadderClick();
      } else if (hit === 'tools') {
        spawnBurst(140, 290, '#e8d09c', 8);
        if (opts.onScrapClick) opts.onScrapClick();
        else if (opts.onSceneSpotClick) opts.onSceneSpotClick('tools');
      } else if (hit === 'battery') {
        spawnBurst(49, 195, '#ffe384', 8);
        if (opts.onBatteryClick) opts.onBatteryClick();
        else if (opts.onSceneSpotClick) opts.onSceneSpotClick('battery');
      } else if (hit && hit.indexOf('bay_') === 0) {
        if (opts.onBayClick) opts.onBayClick(parseInt(hit.slice(4), 10));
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
    canvas.addEventListener('touchstart', handleTouchStart, { passive: true });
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
        canvas.removeEventListener('touchstart', handleTouchStart);
        canvas.removeEventListener('click', handleClick);
      }
    };
  }

  Sunseed.BIOME_ROOM_IMAGES = BIOME_ROOM_IMAGES;
  Sunseed.createHorizon = createHorizon;
})();
