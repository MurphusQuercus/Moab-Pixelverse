window.MoabMap = window.MoabMap || {};

(function (ns) {
  const P = ns.PALETTE;
  const S = ns.Sprites;

  // Eagerly preload real UGRC / USGS 3DEP Bare-Earth DEM 16-bit terrain layers (works on HTTP, GitHub Pages & file://!)
  const DEM_ASSETS = { base: null, cliffs: null, loaded: 0, ready: false, listeners: [] };
  (function preloadDemLayers() {
    const specs = [
      ['base', 'src/data/dem_relief_base.png?v=92'],
      ['cliffs', 'src/data/dem_cliffs_depth.png?v=92'],
    ];
    specs.forEach(([key, src]) => {
      const img = new Image();
      img.onload = () => {
        DEM_ASSETS[key] = img;
        DEM_ASSETS.loaded += 1;
        if (DEM_ASSETS.loaded === specs.length) {
          DEM_ASSETS.ready = true;
          const cbs = DEM_ASSETS.listeners.splice(0);
          cbs.forEach((fn) => { try { fn(); } catch (_) {} });
        }
      };
      img.onerror = () => {
        // Graceful fallback to procedural cliffs if offline/missing
        DEM_ASSETS.loaded += 1;
      };
      img.src = src;
    });
  })();

  function onDemReady(cb) {
    if (typeof cb !== 'function') return;
    if (DEM_ASSETS.ready) cb();
    else DEM_ASSETS.listeners.push(cb);
  }

  // Build the entire 2640x6020 richly detailed 16-bit pixel-art Arches NP + West Moab + Moab Valley + Ken's Lake terrain
  // Split cleanly into 2 mobile-safe offscreen canvas tiles (~7.95M px each, half of iOS Safari's 16.77M px ceiling!)
  function buildMoabTerrain() {
    const W = ns.WORLD.width;
    const H = ns.WORLD.height;
    const OX = ns.MOAB_OFFSET_X || 0;
    const OY = ns.MOAB_OFFSET_Y || 0;
    const moabW = W - OX;
    const moabH = H - OY;
    const hasDem = !!(DEM_ASSETS.ready && DEM_ASSETS.base && DEM_ASSETS.cliffs);

    // Generate the 2x-scaled 16-bit dithered desert floor once (1320x3010) and stamp cleanly onto both tiles!
    const floorOff = buildDesertFloorBuffer(W, H, OX, OY);

    const tileH = Math.ceil(H / 2);
    const tiles = [
      { y: 0, h: tileH },
      { y: tileH, h: H - tileH },
    ].map((t) => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = t.h;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;

      ctx.save();
      ctx.translate(0, -t.y);

      // 1. Pre-rendered 16-bit Bayer-dithered Desert Floor + micro-details across full expanded world
      ctx.drawImage(floorOff, 0, 0, W, H);
      drawDesertMicroDetails(ctx, W, H, OX, OY);

      // 1b. REAL UGRC / USGS 3DEP Bare-Earth DEM 16-bit Topographic Relief & Multi-Layered Terraced Cliffs!
      if (hasDem) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(DEM_ASSETS.base, 0, 0, W, H);
        ctx.drawImage(DEM_ASSETS.cliffs, 0, 0, W, H);
      }

      // 2. Moab Valley, West Moab Frontier & South Spanish Valley -> Ken's Lake (native Moab coords shifted by +OX, +OY!)
      ctx.save();
      ctx.translate(OX, OY);
      drawCanyonWallEdge(ctx, moabW, moabH, OX, hasDem);
      drawDowntownGroundDetail(ctx);
      drawMoabWaterways(ctx, moabW, moabH, OX, OY);
      drawKensLakeAndFauxFalls(ctx, OX, OY);
      drawParks(ctx);
      drawUgrcPathwaysAndRamps(ctx);
      drawRoadNetwork(ctx, moabW, moabH, OX, OY);
      drawUgrcBywayShields(ctx);
      drawLionsPark(ctx);
      drawSunsetGrillBluff(ctx);
      drawEmsHillBench(ctx);
      drawHellsRevengeAndSandFlats(ctx);
      drawFoodTruckParkPlaza(ctx);
      drawValleyScenery(ctx, moabW, moabH, OX);
      ctx.restore();

      // 3. Arches National Park High Desert Plateau + West US-191 NW / Moab Brands (y = 0..OY, shifted by +OX!)
      if (OY > 0) {
        ctx.save();
        ctx.translate(OX, 0);
        drawArchesNationalPark(ctx, moabW, OY, OX, hasDem);
        ctx.restore();
      }

    // 4. Real 10-Year iNaturalist Botanical Vegetation Layer (Colorado Plateau flora in Octopath / Sea of Stars pixel style!)
      if (ns.INAT_PLANTS && Array.isArray(ns.INAT_PLANTS.plants) && S.drawInatPlant) {
        const plants = ns.INAT_PLANTS.plants;
        for (let i = 0; i < plants.length; i++) {
          const p = plants[i];
          const py = p[1];
          // Quick vertical tile cull (with generous margin for tall cottonwoods/junipers)
          if (py < t.y - 45 || py > t.y + t.h + 45) continue;
          S.drawInatPlant(ctx, p[0], py, p[2], p[3]);
        }
      }

      // 5. Real UGRC Open SGID Arches National Park Official Boundary & Desert Springs (SpringsNHDHighRes)!
      if (ns.UGRC_FEATURES) {
        const rings = ns.UGRC_FEATURES.archesBoundary || [];
        if (rings.length && t.y < OY + 40) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          rings.forEach((pts) => {
            if (!pts || pts.length < 3) return;
            ctx.beginPath();
            pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
            ctx.closePath();
            ctx.strokeStyle = 'rgba(72, 138, 92, 0.34)';
            ctx.lineWidth = 6;
            ctx.stroke();
            ctx.strokeStyle = 'rgba(247, 232, 174, 0.78)';
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 8]);
            ctx.stroke();
            ctx.setLineDash([]);
          });
          ctx.restore();
        }
        const springs = ns.UGRC_FEATURES.springs || [];
        if (S.drawUgrcSpring) {
          for (let i = 0; i < springs.length; i++) {
            const sp = springs[i];
            const sy = sp[1];
            if (sy < t.y - 30 || sy > t.y + t.h + 30) continue;
            S.drawUgrcSpring(ctx, sp[0], sy, sp[2]);
          }
        }
      }

      ctx.restore();
      return { y: t.y, h: t.h, canvas: c };
    });

    return { tiles, width: W, height: H };
  }

  // Fast deterministic 2D smooth value noise + fBm for organic 16-bit terrain biomes
  function hashInt(ix, iy) {
    let n = (ix * 374761393 + iy * 668265263) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967296;
  }

  function smoothNoise(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const a = hashInt(ix, iy);
    const b = hashInt(ix + 1, iy);
    const c = hashInt(ix, iy + 1);
    const d = hashInt(ix + 1, iy + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function fbm(x, y) {
    return (
      smoothNoise(x, y) * 0.56 +
      smoothNoise(x * 2.1 + 13.7, y * 2.1 + 7.3) * 0.29 +
      smoothNoise(x * 4.3 + 29.1, y * 4.3 + 19.4) * 0.15
    );
  }

  // 4x4 Bayer ordered dithering matrix (classic 16-bit SNES / Stardew Valley pixel transitions!)
  const BAYER4 = [
    0 / 16, 8 / 16, 2 / 16, 10 / 16,
    12 / 16, 4 / 16, 14 / 16, 6 / 16,
    3 / 16, 11 / 16, 1 / 16, 9 / 16,
    15 / 16, 7 / 16, 13 / 16, 5 / 16,
  ];

  // Rich 7-tone Moab desert sandstone & terracotta ramp (ABGR little-endian Uint32)
  function hexToAbgr(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (255 << 24) | (b << 16) | (g << 8) | r;
  }

  function buildDesertFloorBuffer(W, H, OX, OY) {
    // Render crisp true 16-bit ground at 2px pixel scale -> scaled 2x with nearest-neighbor!
    const ox = OX || 0;
    const oy = OY || 0;
    const oxHalf = Math.round(ox / 2);
    const oyHalf = Math.round(oy / 2);
    const sw = Math.ceil(W / 2);
    const sh = Math.ceil(H / 2);
    const off = document.createElement('canvas');
    off.width = sw;
    off.height = sh;
    const octx = off.getContext('2d');
    const img = octx.createImageData(sw, sh);
    const buf = new Uint32Array(img.data.buffer);

    // Hue-shifted 7-step *Sea of Stars* / *Octopath II* Moab desert ramp (warm butter-cream sand -> dusty rose terracotta!)
    const ramp = [
      hexToAbgr('#f6e1b4'), // 0: luminous sunlit cream sand
      hexToAbgr('#efd49f'), // 1: warm golden desert sand
      hexToAbgr('#e7c48c'), // 2: classic Moab valley sand
      hexToAbgr('#dfb37c'), // 3: warm ochre earth
      hexToAbgr('#d5a072'), // 4: dusty rose-sandstone
      hexToAbgr('#cc8964'), // 5: soft Moab terracotta
      hexToAbgr('#bf7258'), // 6: warm canyon red dirt
    ];
    const pebbleDark = hexToAbgr('#945c5c');
    const pebbleLight = hexToAbgr('#fff0cc');

    for (let y = 0; y < sh; y++) {
      const ny = y * 0.011;
      const bayerRow = (y & 3) * 4;
      const isArches = y < oyHalf;
      const localY = y - oyHalf;
      for (let x = 0; x < sw; x++) {
        const nx = x * 0.011;
        const localX = x - oxHalf;

        // Large organic desert biome drift + subtle wind-swept sandstone ripples
        let val = fbm(nx, ny);
        const ripple = Math.sin(x * 0.075 + y * 0.032 + smoothNoise(nx * 2.2, ny * 2.2) * 4.5) * 0.055;
        val += ripple;

        // Gently warm into richer red-rock dirt near canyon cliffs, West Moab red-rock rims & Arches plateau!
        const eastProx = Math.max(0, (localX - 740) / 220);
        const westProx = Math.max(0, (220 - x) / 220);
        const northProx = isArches ? Math.max(0, (160 - y) / 160) : Math.max(0, (240 - localY) / 240);
        const swProx = !isArches ? Math.max(0, (360 - x) / 360) * Math.max(0, (localY - 980) / 360) : 0;
        const archesWarmth = isArches ? 0.16 + Math.max(0, (localX - 420) / 560) * 0.14 : 0;
        const cliffWarmth = Math.min(0.46, (eastProx * 0.32 + westProx * 0.24 + northProx * 0.24 + swProx * 0.30 + archesWarmth));
        val = Math.max(0, Math.min(0.999, val * 0.70 + cliffWarmth + 0.08));

        // 4x4 Bayer ordered pixel dithering across the 7-tone ramp (smooth, zero blocky squares!)
        const scaled = val * (ramp.length - 1);
        const idx = Math.floor(scaled);
        const frac = scaled - idx;
        const threshold = BAYER4[bayerRow + (x & 3)];
        let col = ramp[Math.min(ramp.length - 1, idx + (frac > threshold ? 1 : 0))];

        // Ultra-fine 1px (=2px world) desert grit & sandstone grain
        const grit = hashInt(x * 3 + 17, y * 3 + 31);
        if (grit > 0.986) {
          col = pebbleDark;
        } else if (grit < 0.012) {
          col = pebbleLight;
        }

        buf[y * sw + x] = col;
      }
    }

    octx.putImageData(img, 0, 0);
    return off;
  }

  function drawDesertMicroDetails(ctx, W, H, OX, OY) {
    const ox = OX || 0;
    const oy = OY || 0;
    const slickrockSlabs = [
      // West US-191 / Moab Brands & West Moab Potash/Kane Creek slickrock benches
      [190, 440, 82, 34], [380, 910, 78, 32], [220, 1220, 86, 36],
      [285, 880 + oy, 76, 32], [175, 1340 + oy, 84, 34], [390, 1980 + oy, 74, 30], [210, 2680 + oy, 82, 34],
      // Arches National Park slickrock benches (shifted by +ox)
      [480 + ox, 620, 84, 36], [640 + ox, 990, 74, 32], [1220 + ox, 1080, 92, 38], [1560 + ox, 1140, 86, 36],
      [1580 + ox, 730, 82, 34], [1420 + ox, 390, 90, 36], [560 + ox, 440, 76, 32], [290 + ox, 640, 80, 34],
      // Moab Valley & Spanish Valley outcrops (shifted by +ox, +oy)
      [1130 + ox, 420 + oy, 66, 30], [1410 + ox, 490 + oy, 78, 34], [1600 + ox, 660 + oy, 62, 28],
      [480 + ox, 480 + oy, 58, 26], [620 + ox, 415 + oy, 52, 24], [1710 + ox, 1080 + oy, 64, 30],
      [1720 + ox, 1490 + oy, 60, 28], [260 + ox, 1810 + oy, 56, 26], [380 + ox, 2460 + oy, 74, 32],
      [660 + ox, 2640 + oy, 72, 30], [1480 + ox, 2720 + oy, 76, 34], [1660 + ox, 2120 + oy, 62, 28],
      // South Spanish Valley & Ken's Lake foothills
      [1350 + ox, 3920 + oy, 76, 32], [1780 + ox, 3960 + oy, 72, 30],
    ];
    slickrockSlabs.forEach(([sx, sy, sw2, sh2]) => {
      S.rect(ctx, sx + 4, sy, sw2 - 8, sh2, '#cc765c');
      S.rect(ctx, sx, sy + 4, sw2, sh2 - 8, '#cc765c');
      S.rect(ctx, sx + 6, sy + 2, sw2 - 12, sh2 - 6, '#e09169');
      S.rect(ctx, sx + 8, sy + 3, sw2 - 20, 3, '#f7c492');
      S.rect(ctx, sx + Math.floor(sw2 * 0.35), sy + 8, 10, 2, '#824052');
      S.rect(ctx, sx + Math.floor(sw2 * 0.35) + 8, sy + 10, 8, 2, '#824052');
    });

    for (let i = 0; i < 880; i++) {
      const gx = Math.round(hashInt(i, 91) * (W - 60) + 30);
      const gy = Math.round(hashInt(i, 173) * (H - 160) + 110);
      const kind = hashInt(i, 257);
      if (kind < 0.42) {
        S.rect(ctx, gx, gy, 2, 4, '#3d7d52');
        S.rect(ctx, gx - 2, gy + 1, 2, 3, '#84cc62');
        S.rect(ctx, gx + 2, gy + 1, 2, 3, '#22524c');
      } else if (kind < 0.70) {
        S.rect(ctx, gx, gy, 4, 2, '#9e625c');
        S.rect(ctx, gx + 1, gy - 1, 2, 1, '#f7e0b5');
        S.rect(ctx, gx + 5, gy + 2, 2, 2, '#7d4a54');
      } else if (kind < 0.88) {
        S.rect(ctx, gx, gy + 2, 2, 3, '#38754f');
        S.rect(ctx, gx - 1, gy, 4, 2, kind < 0.77 ? '#f55d68' : kind < 0.83 ? '#ffe066' : '#fa9d64');
      } else {
        S.rect(ctx, gx, gy, 10, 2, 'rgba(138, 82, 86, 0.24)');
        S.rect(ctx, gx + 2, gy - 2, 8, 2, 'rgba(255, 238, 198, 0.36)');
      }
    }
  }

  // Tiny 16-Bit Hue-Shifted Pinyon-Juniper Pine perched high on canyon cliff rims (*Sea of Stars* foliage!)
  function drawRimJuniper(ctx, x, y) {
    const rx = Math.round(x / 2) * 2;
    const ry = Math.round(y / 2) * 2;
    S.rect(ctx, rx - 4, ry + 3, 10, 2, 'rgba(42, 18, 54, 0.26)');
    S.rect(ctx, rx - 1, ry + 1, 3, 4, '#592c34');
    S.rect(ctx, rx - 5, ry - 3, 11, 5, '#1d4c4b');
    S.rect(ctx, rx - 4, ry - 6, 9, 4, '#3f8a52');
    S.rect(ctx, rx - 2, ry - 8, 5, 3, '#96d964');
  }

  // Sculpted 16-Bit Faceted Red-Rock Butte / Mesa (organic jagged silhouette, Wingate strata, desert varnish, talus scree!)
  function drawSculptedMesa(ctx, x, y, w, h, cliffH, opts) {
    const o = opts || {};
    const shadowX = o.shadowX !== undefined ? o.shadowX : 12;
    const shadowY = o.shadowY !== undefined ? o.shadowY : 16;
    const seed = Math.round(x * 0.13 + y * 0.29);
    const step = 4;

    // Precompute organic jagged top & bottom rim profiles for every 4px column
    const cols = [];
    for (let lx = 0; lx <= w; lx += step) {
      const u = lx / Math.max(1, w);
      const edgeTaper = Math.min(1, Math.min(u, 1 - u) * 5.2); // organically tapered corners (no sharp rectangles!)
      const cornerLift = (1 - edgeTaper) * Math.min(16, h * 0.28);
      const topJit = Math.round((Math.sin(u * 13 + seed) * 4 + Math.sin(u * 29 + seed * 2) * 2.5 + cornerLift) / 2) * 2;
      const botJit = Math.round((Math.sin(u * 11 + seed + 1.4) * 5 + Math.cos(u * 23 + seed) * 3 - cornerLift * 0.85) / 2) * 2;
      cols.push({
        gx: Math.round((x + lx) / 2) * 2,
        topY: Math.round((y + topJit) / 2) * 2,
        rimY: Math.round((y + h + botJit) / 2) * 2,
        ch: Math.max(14, Math.round((cliffH + Math.sin(u * 9 + seed) * 4 - (1 - edgeTaper) * 10) / 2) * 2),
      });
    }

    // 1. Deep Cool Royal-Plum Cast Shadow onto valley floor (*Octopath II* / *Sea of Stars* AO!)
    ctx.fillStyle = 'rgba(46, 20, 56, 0.30)';
    for (let i = 0; i < cols.length - 1; i++) {
      const c = cols[i];
      ctx.fillRect(c.gx + shadowX, c.rimY + c.ch - 6, step + 2, shadowY + 10);
      if (shadowX !== 0) {
        const sx = shadowX > 0 ? c.gx + shadowX : c.gx + shadowX;
        ctx.fillRect(sx, c.topY + 8, step + 2, (c.rimY + c.ch) - c.topY);
      }
    }

    // 2. Sloped Terracotta Talus Scree Apron & Fallen Red-Rock Boulders along cliff base
    for (let i = 0; i < cols.length - 1; i++) {
      const c = cols[i];
      const baseY = c.rimY + c.ch;
      const talusH = 8 + Math.round(hashInt(c.gx, seed + 5) * 8);
      S.rect(ctx, c.gx, baseY - 2, step, talusH, 'rgba(134, 60, 74, 0.42)');
      if (i % 3 === 0) {
        const bh = 4 + Math.round(hashInt(c.gx, seed + 9) * 4);
        S.rect(ctx, c.gx, baseY - 1, 6, bh, P.mesaFace);
        S.rect(ctx, c.gx + 1, baseY - 1, 3, 2, P.mesaHighlight);
      }
    }

    // 3. Sheer Multi-Faceted Vertical Wingate / Navajo Cliff Face (hue-shifted plum-burgundy <-> warm vermilion!)
    for (let i = 0; i < cols.length - 1; i++) {
      const c = cols[i];
      const next = cols[i + 1];
      const slope = next.rimY - c.rimY;
      const facetCol =
        slope > 1 ? '#d46244' :
        slope < -1 ? '#6b2848' :
        (i % 4 === 0 ? '#ba4c42' : '#96374b');

      // Base cliff column + grounded cool royal-plum base rim
      S.rect(ctx, c.gx, c.rimY, step, c.ch, facetCol);
      S.rect(ctx, c.gx, c.rimY + c.ch - 2, step, 2, P.mesaDeep);

      // Horizontal geological strata bands (sunlit Kayenta shelves & cool plum shadows!)
      const s1 = c.rimY + Math.round(c.ch * 0.24);
      const s2 = c.rimY + Math.round(c.ch * 0.50);
      const s3 = c.rimY + Math.round(c.ch * 0.76);
      S.rect(ctx, c.gx, s1, step, 4, slope < 0 ? '#5c2244' : '#c95644');
      S.rect(ctx, c.gx, s2, step, 4, slope > 0 ? '#ee8a56' : '#7a2d4c');
      S.rect(ctx, c.gx, s3, step, 5, '#541e40');

      // Vertical sculpted sandstone pilasters & deep royal-plum rock flutes!
      const hVal = hashInt(c.gx, seed + 17);
      if (hVal > 0.72) {
        S.rect(ctx, c.gx, c.rimY + 2, 2, Math.max(6, c.ch - 6), '#3a1636');
      } else if (hVal < 0.26) {
        S.rect(ctx, c.gx + 2, c.rimY + 2, 2, Math.max(6, c.ch - 8), '#eb8a58');
      }
      // Crisp cool-plum overhang shadow right beneath glowing butter-cream caprock lip!
      S.rect(ctx, c.gx, c.rimY, step, 4, '#5e2144');
      S.rect(ctx, c.gx, c.rimY + 4, step, 2, 'rgba(54, 22, 52, 0.45)');
    }

    // 4. Luminous Sunlit Navajo Caprock Plateau with butter-cream front rim bevel!
    for (let i = 0; i < cols.length - 1; i++) {
      const c = cols[i];
      const capH = Math.max(8, c.rimY - c.topY);
      S.rect(ctx, c.gx, c.topY, step, capH, P.mesaTop);
      S.rect(ctx, c.gx, c.topY, step, 2, '#6b2d44');
      S.rect(ctx, c.gx, c.topY + 2, step, 4, P.mesaHighlight);
      if (capH > 18) {
        const bandY = c.topY + 10 + Math.round(Math.sin(i * 0.6 + seed) * 3);
        if (bandY < c.rimY - 6) S.rect(ctx, c.gx, bandY, step, 4, P.mesaHighlight);
      }
      if (capH > 32) {
        const bandY2 = c.topY + 24 + Math.round(Math.cos(i * 0.45 + seed) * 4);
        if (bandY2 < c.rimY - 6) S.rect(ctx, c.gx, bandY2, step, 3, '#c75444');
      }
      // Glowing *Sea of Stars* sunlit butter-cream cliff crest bevel!
      S.rect(ctx, c.gx, c.rimY - 4, step, 2, P.mesaRim);
      S.rect(ctx, c.gx, c.rimY - 2, step, 2, '#f5b072');
    }

    // Side pixel outlines capping left & right edges cleanly
    if (cols.length > 1) {
      const first = cols[0];
      const last = cols[cols.length - 1];
      S.rect(ctx, first.gx, first.topY, 2, (first.rimY + first.ch) - first.topY, P.outline);
      S.rect(ctx, last.gx, last.topY, 2, (last.rimY + last.ch) - last.topY, P.outline);
    }

    // Scattered high-rim pinyon-juniper trees & slickrock fins perched atop the mesa!
    if (!o.noTrees && w >= 70 && h >= 36) {
      for (let i = 4; i < cols.length - 5; i += 9) {
        const c = cols[i];
        if (hashInt(c.gx, seed + 41) > 0.48 && c.rimY - c.topY > 24) {
          drawRimJuniper(ctx, c.gx + 2, c.topY + 14 + Math.round(hashInt(c.gx, seed + 7) * 10));
        }
      }
    }
  }

  // Continuous Sculpted Vertical Side Canyon Wall (for towering East Slickrock Rim & West Moab Rim!)
  function drawSideCanyonWall(ctx, side, yStart, yEnd, getEdgeX, W, tier, westMinX) {
    const isEast = side === 'east';
    const wMin = typeof westMinX === 'number' ? westMinX : -20;
    const step = 4;
    const cliffFaceH = tier === 2 ? 26 : 36;
    const pts = [];
    for (let y = yStart; y <= yEnd; y += step) {
      const ex = Math.round(getEdgeX(y) / 2) * 2;
      pts.push({ y, ex });
    }

    // 1. Deep canyon cast shadow falling across the valley floor from the towering wall!
    ctx.fillStyle = isEast ? 'rgba(48, 14, 10, 0.28)' : 'rgba(48, 14, 10, 0.22)';
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const shW = tier === 2 ? 16 : 26;
      if (isEast) {
        ctx.fillRect(p.ex - shW, p.y + 8, shW + 8, step + 2);
      } else {
        ctx.fillRect(p.ex - 4, p.y + 8, shW + 8, step + 2);
      }
    }

    // 2. Talus scree slope & red-rock boulder rubble apron at the foot of the canyon wall
    if (tier === 1) {
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const tW = 14 + Math.round(hashInt(p.y, isEast ? 19 : 7) * 12);
        const tx = isEast ? p.ex - tW : p.ex;
        S.rect(ctx, tx, p.y, tW, step, 'rgba(176, 82, 46, 0.46)');
        if (i % 5 === 0) {
          const bx = isEast ? p.ex - 10 - (i % 7) : p.ex + 4 + (i % 7);
          S.rect(ctx, bx, p.y, 8, 5, P.mesaFace);
          S.rect(ctx, bx + 1, p.y, 4, 2, P.mesaHighlight);
        }
      }
    }

    // 3. Sculpted High Canyon Plateau & Faceted Inward-Facing Vertical Sandstone Cliff Face!
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const dySlope = next.ex - prev.ex; // detects jutting headlands & recessed canyon alcoves!
      const wallW = isEast ? (W + 24 - p.ex) : Math.max(0, p.ex - wMin);
      const wallX = isEast ? p.ex : wMin;

      // Base caprock plateau
      S.rect(ctx, wallX, p.y, wallW, step, tier === 2 ? '#e37b4b' : P.mesaTop);

      // Undulating Navajo slickrock contour stripes across the high mesa top
      const swirl = Math.round(Math.sin(p.y * 0.045 + tier * 2) * 12);
      if (isEast) {
        S.rect(ctx, p.ex + 28 + swirl, p.y, 18, step, P.mesaHighlight);
        S.rect(ctx, p.ex + 56 - swirl, p.y, 12, step, '#c4522e');
      } else {
        S.rect(ctx, Math.max(wMin, p.ex - 42 + swirl), p.y, 16, step, P.mesaHighlight);
      }

      // Dramatic angled 3/4 sheer Wingate cliff wall along the inward canyon edge!
      const faceDepth = tier === 2 ? 22 : 34;
      const fx = isEast ? p.ex : (p.ex - faceDepth);
      const litSide = isEast ? (dySlope < 0) : (dySlope > 0);
      const faceCol = litSide ? '#c44d2a' : (isEast ? '#85291a' : '#b34424');
      S.rect(ctx, fx, p.y, faceDepth, step, faceCol);
      // Inner geological strata bands running vertically along the cliff contour!
      S.rect(ctx, fx + Math.round(faceDepth * 0.25), p.y, 4, step, '#6e2116');
      S.rect(ctx, fx + Math.round(faceDepth * 0.58), p.y, 5, step, litSide ? '#d9693d' : '#9c361d');
      S.rect(ctx, fx + Math.round(faceDepth * 0.82), p.y, 4, step, '#591a12');

      // Dark desert-varnish horizontal fracture & rim shadow lip
      if (hashInt(p.y, tier * 31) > 0.68) {
        S.rect(ctx, fx, p.y, faceDepth, 2, '#4a1812');
      }
      // Glowing sunlit rim bevel separating the sheer cliff face from the high caprock plateau!
      const rimEdgeX = isEast ? (p.ex + faceDepth) : (p.ex - faceDepth - 4);
      S.rect(ctx, rimEdgeX, p.y, 4, step, '#f7b483');
      S.rect(ctx, rimEdgeX + (isEast ? -2 : 4), p.y, 2, step, P.mesaDeep);
      // Crisp dark pixel cliff base outline
      S.rect(ctx, isEast ? p.ex : (p.ex - 2), p.y, 2, step, P.outline);

      // South-facing 3D cliff drops whenever a headland juts out into the valley!
      if ((isEast && next.ex > p.ex + 1) || (!isEast && next.ex < p.ex - 1)) {
        const dropX = isEast ? p.ex : next.ex;
        const dropW = Math.abs(next.ex - p.ex) + faceDepth;
        S.rect(ctx, dropX, p.y, dropW, cliffFaceH, '#8c2c1b');
        S.rect(ctx, dropX, p.y + 8, dropW, 4, '#6b1e14');
        S.rect(ctx, dropX, p.y + 20, dropW, 4, '#b54626');
        S.rect(ctx, dropX, p.y + cliffFaceH - 2, dropW, 2, P.mesaDeep);
      }
    }

    // Perched rim juniper trees & jagged sandstone spires along the high canyon top!
    for (let i = 4; i < pts.length - 4; i += 14) {
      const p = pts[i];
      if (hashInt(p.y, tier * 43 + (isEast ? 3 : 11)) > 0.42) {
        const tx = isEast ? (p.ex + (tier === 2 ? 32 : 44) + (i % 3) * 14) : (p.ex - 40 - (i % 2) * 12);
        if (tx > 6 && tx < W - 8) drawRimJuniper(ctx, tx, p.y);
      }
    }
  }

  // Sculpted Organic 360° Moab Canyon Amphitheater Surrounding West Moab, Downtown, Spanish Valley & Ken's Lake!
  function drawCanyonWallEdge(ctx, W, H, OX, hasDem) {
    const ox = OX || 0;
    const westEdge = -ox - 24;

    // When real UGRC / 3DEP DEM 16-bit cliffs are active, let the real bare-earth topography shine unobstructed
    // and accent it with crisp rim junipers, Hidden Valley sagebrush, Fremont petroglyphs & foothill washes!
    if (hasDem) {
      // Subtle winding dry arroyo washes draining east from the Moab Rim foothills across the western US-191 bench
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      [
        [{ x: 865, y: 2865 }, { x: 965, y: 2905 }, { x: 1065, y: 2925 }, { x: 1155, y: 2955 }],
        [{ x: 975, y: 3155 }, { x: 1085, y: 3185 }, { x: 1175, y: 3198 }, { x: 1265, y: 3222 }],
        [{ x: 1095, y: 3565 }, { x: 1205, y: 3592 }, { x: 1305, y: 3605 }, { x: 1395, y: 3622 }],
        [{ x: 1155, y: 3845 }, { x: 1255, y: 3875 }, { x: 1345, y: 3888 }],
      ].forEach((wPts) => {
        traceRoadPath(ctx, wPts, true);
        ctx.strokeStyle = 'rgba(222, 186, 134, 0.56)';
        ctx.lineWidth = 11;
        ctx.stroke();
        traceRoadPath(ctx, wPts, true);
        ctx.strokeStyle = 'rgba(179, 126, 78, 0.34)';
        ctx.lineWidth = 4;
        ctx.stroke();
      });
      ctx.restore();

      // Hidden Valley lush sagebrush, rim junipers & ancient Fremont Petroglyph Alcove perched on the real DEM basin!
      [[415, 2825], [495, 2915], [575, 2995], [665, 3095], [755, 3185], [615, 3085], [485, 2965], [535, 2935], [705, 3165]].forEach(([sx, sy]) => {
        S.drawDesertShrub(ctx, sx, sy);
      });
      [
        // Hidden Valley & Moab Rim perched pinyon-junipers
        [355, 2755], [455, 2875], [695, 3105], [785, 3205], [525, 3025], [625, 3015],
        [245, 2865], [165, 3045], [295, 3365], [425, 3585], [565, 3815], [615, 4055],
        // Poison Spider, Amasa Back & East Slickrock rim junipers
        [-385, 565], [-445, 1145], [-365, 1585], [-215, 2785], [1845, 685], [1875, 1265], [1895, 1825], [1895, 3065], [1895, 3685],
      ].forEach(([jx, jy]) => {
        drawRimJuniper(ctx, jx, jy);
      });
      // Ancient Fremont Petroglyph Alcove Boulder at the northern end of Hidden Valley!
      S.drawRedBoulder(ctx, 372, 2748, 38, 24);
      S.rect(ctx, 382, 2756, 5, 2, '#fff0c7');
      S.rect(ctx, 384, 2758, 2, 4, '#fff0c7');
      S.rect(ctx, 392, 2757, 4, 3, '#fff0c7');
      S.rect(ctx, 399, 2756, 3, 4, '#f5d493');
      return;
    }

    // ===== A. NORTHERN COLORADO RIVER GORGE & MOAB FAULT PORTAL (Connecting straight north into Arches NP!) =====
    const northButtes = [
      [-695, -16, 360, 56, 44],
      [-340, -14, 330, 54, 44],
      [-18, -14, 368, 58, 44],
      [505, -16, 265, 52, 44],
      [765, -18, 295, 54, 44],
      [1060, -14, 285, 48, 42],
      [1345, -16, 305, 50, 42],
      [1650, -14, 330, 52, 44],
    ];
    northButtes.forEach(([bx, by, bw, bh, ch]) => {
      drawSculptedMesa(ctx, bx, by, bw, bh, ch, { shadowX: 8, shadowY: 14 });
    });

    // ===== B. WESTERN MOAB CANYONLANDS (Poison Spider Mesa, Wall Street Cliffs, The Moab Portal & Amasa Back!) =====
    drawSideCanyonWall(ctx, 'west', 50, 1980, (y) => -620 + Math.sin(y * 0.011) * 18 + Math.cos(y * 0.025) * 8, W, 1, westEdge);
    drawSideCanyonWall(ctx, 'west', 2680, H - 110, (y) => -615 + Math.sin(y * 0.012) * 16 + Math.cos(y * 0.028) * 8, W, 1, westEdge);

    // Poison Spider Mesa & Towering Wall Street Climbing Cliffs (directly north/west of UT-279 Potash Rd!)
    [
      [-610, 145, 420, 110, 48],
      [-595, 315, 365, 118, 52],
      [-605, 495, 325, 124, 52],
      [-600, 685, 290, 128, 54],
      [-605, 895, 255, 140, 56],
      [-610, 1110, 235, 136, 56],
      [-615, 1330, 185, 126, 52],
      [-625, 1545, 140, 118, 48],
    ].forEach(([mx, my, mw, mh, ch]) => {
      drawSculptedMesa(ctx, mx, my, mw, mh, ch, { shadowX: 14, shadowY: 14 });
    });

    // Dramatic Twin Cliffs of THE MOAB PORTAL (framing the Colorado River exit between Matheson Wetlands & Kane Creek!)
    drawSculptedMesa(ctx, -185, 165, 145, 76, 44, { shadowX: 12, shadowY: 14 });
    drawSculptedMesa(ctx, -145, 910, 120, 115, 46, { shadowX: 12, shadowY: 14 });
    drawSculptedMesa(ctx, -235, 1345, 155, 110, 48, { shadowX: 12, shadowY: 14 });
    drawSculptedMesa(ctx, -255, 1695, 185, 122, 50, { shadowX: 12, shadowY: 14 });
    drawSculptedMesa(ctx, -95, 2085, 155, 72, 40, { shadowX: 10, shadowY: 12 });

    // ===== B2. MULTI-LAYERED 4-TIER MOAB RIM / BEHIND-THE-ROCKS ESCARPMENT & PIXEL-SCULPTED HIDDEN VALLEY HANGING CANYON! =====
    // Layer 0: Pixel-stepped Chinle terracotta talus apron & dry desert arroyo washes spilling east toward US-191!
    const rimTalusPts = [
      { x: 485, y: 2395 },
      { x: 645, y: 2565 },
      { x: 785, y: 2745 },
      { x: 895, y: 2955 },
      { x: 995, y: 3175 },
      { x: 1065, y: 3420 }, // Hidden Valley / Pipe Dream South TH bench!
      { x: 1125, y: 3675 },
      { x: 1185, y: 3935 },
      { x: 1205, y: 4225 },
      { x: 1195, y: 4465 },
    ];
    for (let y = 2396; y <= 4460; y += 6) {
      let edgeX = 485;
      for (let k = 0; k < rimTalusPts.length - 1; k++) {
        const a = rimTalusPts[k];
        const b = rimTalusPts[k + 1];
        if (y >= a.y && y <= b.y) {
          const frac = (y - a.y) / Math.max(1, b.y - a.y);
          edgeX = a.x + (b.x - a.x) * frac;
          break;
        }
      }
      const jit = Math.round((Math.sin(y * 0.042) * 14 + Math.cos(y * 0.089) * 8) / 2) * 2;
      const outerX = Math.round((edgeX + 58 + jit) / 2) * 2;
      const innerX = Math.round((edgeX + 18 + jit * 0.6) / 2) * 2;
      S.rect(ctx, -630, y, outerX + 630, 6, 'rgba(196, 114, 68, 0.20)');
      S.rect(ctx, -630, y, innerX + 630, 6, 'rgba(176, 86, 46, 0.25)');
      // Fine scattered scree pebbles along the foothills apron
      if (y % 18 === 0) {
        const px = outerX - 18 - Math.round(hashInt(y, 17) * 32);
        S.rect(ctx, px, y + 1, 6, 3, 'rgba(156, 62, 34, 0.45)');
        S.rect(ctx, px + 1, y + 1, 3, 1, 'rgba(235, 166, 114, 0.55)');
      }
    }

    // Subtle winding dry arroyo washes draining east from the Moab Rim foothills across the western US-191 bench!
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const westWashes = [
      [{ x: 865, y: 2865 }, { x: 965, y: 2905 }, { x: 1065, y: 2925 }, { x: 1155, y: 2955 }],
      [{ x: 975, y: 3155 }, { x: 1085, y: 3185 }, { x: 1175, y: 3198 }, { x: 1265, y: 3222 }],
      [{ x: 1095, y: 3565 }, { x: 1205, y: 3592 }, { x: 1305, y: 3605 }, { x: 1395, y: 3622 }],
      [{ x: 1155, y: 3845 }, { x: 1255, y: 3875 }, { x: 1345, y: 3888 }],
    ];
    westWashes.forEach((wPts) => {
      traceRoadPath(ctx, wPts, true);
      ctx.strokeStyle = 'rgba(222, 186, 134, 0.58)';
      ctx.lineWidth = 12;
      ctx.stroke();
      traceRoadPath(ctx, wPts, true);
      ctx.strokeStyle = 'rgba(179, 126, 78, 0.36)';
      ctx.lineWidth = 4;
      ctx.stroke();
    });
    ctx.restore();

    // Layer 1 (Lower Wingate Escarpment — towering sheer front red-rock wall directly west of Pipe Dream Trail!)
    const tier1Cliffs = [
      [-185, 2465, 675, 132, 54],  // Moab Rim North (just south of Kane Creek Blvd)
      [-215, 2610, 865, 142, 58],  // Wingate Wall above Pipe Dream North
      [-235, 2768, 1005, 152, 62], // Wingate Wall above Pipe Dream Mid-North
      [-205, 2938, 1085, 156, 64], // Wingate Wall (Hidden Valley East Escarpment!)
      [-135, 3112, 1095, 162, 66], // Wingate Wall above Hidden Valley Switchbacks!
      [-55, 3295, 1070, 164, 66],  // Angel Rock Cliff Wall (directly west of Hidden Valley TH!)
      [25, 3485, 1065, 166, 68],   // South Spanish Valley West Rim 1
      [115, 3685, 1035, 168, 68],  // South Spanish Valley West Rim 2
      [185, 3895, 1005, 170, 70],  // Behind-the-Rocks Rim 3
      [225, 4120, 965, 174, 70],   // Behind-the-Rocks Rim 4 (west of US-191 South)
    ];
    tier1Cliffs.forEach(([mx, my, mw, mh, ch]) => {
      drawSculptedMesa(ctx, mx, my, mw, mh, ch, { shadowX: 16, shadowY: 16 });
    });

    // Protruding east-facing Wingate buttress spurs breaking up the cliff wall silhouette into authentic canyon headlands!
    [
      [445, 2505, 125, 62, 46],
      [620, 2665, 145, 68, 50],
      [755, 2835, 138, 72, 52],
      [855, 3025, 104, 70, 52],
      [890, 3215, 102, 62, 50],
      [968, 3435, 104, 70, 54],
      [1045, 3635, 118, 74, 54],
      [1095, 3845, 118, 76, 56],
      [1115, 4075, 112, 76, 56],
    ].forEach(([mx, my, mw, mh, ch]) => {
      drawSculptedMesa(ctx, mx, my, mw, mh, ch, { shadowX: 12, shadowY: 14, noTrees: true });
    });

    // Layer 2 (Mid Kayenta Stepped Bench & Dramatic Recessed Cliffs — creates rich multi-layered stairstep geology!)
    const tier2Cliffs = [
      [-610, 3165, 425, 154, 58],
      [-610, 3365, 535, 162, 60],
      [-610, 3580, 650, 168, 62],
      [-610, 3810, 780, 172, 64],
      [-610, 4050, 920, 176, 66],
      [-610, 4290, 1080, 180, 66],
      [-155, 2480, 560, 98, 44],
      [-185, 2628, 725, 106, 46],
      [-195, 2790, 560, 112, 48],  // Left flank behind Hidden Valley!
      [-155, 2962, 520, 114, 48],  // Left flank behind Hidden Valley!
      [-85, 3145, 620, 116, 48],   // South-west rim framing Hidden Valley!
      [15, 3328, 885, 118, 48],
      [95, 3518, 865, 120, 50],
      [175, 3720, 835, 122, 50],
      [235, 3930, 805, 124, 52],
      [275, 4155, 765, 126, 52],
    ];
    tier2Cliffs.forEach(([mx, my, mw, mh, ch]) => {
      drawSculptedMesa(ctx, mx, my, mw, mh, ch, { shadowX: 12, shadowY: 12 });
    });

    // LAYER 3: PIXEL-SCULPTED RECESSED "HIDDEN VALLEY" HANGING CANYON!
    // Carved high up on the Moab Rim bench as a genuine stepped 16-bit canyon floor flanked by inward sheer Wingate walls!
    (function drawHiddenValleyHangingCanyon() {
      const yStart = 2668;
      const yEnd = 3264;
      const step = 4;

      // Helper defining the organic jagged canyon floor bounds [leftX, rightX] at every 4px horizontal scanline!
      function canyonSpan(y) {
        const t = (y - yStart) / (yEnd - yStart); // 0 = NW Moab Rim pass -> 1 = SE switchback entry notch
        // Canyon centerline curves naturally NW -> SE across the high bench
        const cx = 315 + t * 508 + Math.sin(t * Math.PI) * 18;
        // Organic width: narrow pass at ends, roomy hanging-valley amphitheater in center!
        const baseHalf = 34 + Math.sin(t * Math.PI) * 76 + Math.sin(t * Math.PI * 3) * 8;
        const jitL = Math.round((Math.sin(y * 0.055) * 8 + Math.cos(y * 0.11) * 4) / 2) * 2;
        const jitR = Math.round((Math.cos(y * 0.048 + 1.3) * 8 + Math.sin(y * 0.095) * 4) / 2) * 2;
        const lx = Math.round((cx - baseHalf + jitL) / 2) * 2;
        const rx = Math.round((cx + baseHalf + jitR) / 2) * 2;
        return { lx, rx, cx, t };
      }

      // Pass 1: Recessed sunlit Navajo sand floor + subtle stepped slickrock benches & dry canyon wash texture!
      for (let y = yStart; y <= yEnd; y += step) {
        const { lx, rx, cx, t } = canyonSpan(y);
        const spanW = Math.max(12, rx - lx);
        // Outer recessed Kayenta sandstone bench shelf rim
        S.rect(ctx, lx - 10, y, spanW + 20, step, '#c77344');
        S.rect(ctx, lx - 6, y, spanW + 12, step, '#d99862');
        // Warm Moab sandy canyon floor
        S.rect(ctx, lx, y, spanW, step, '#ebd09e');

        // Subtle sunlit slickrock contour shelves & sandy wash ripples inside the valley floor!
        const washX = Math.round((cx + Math.sin(y * 0.035) * 14) / 2) * 2;
        S.rect(ctx, washX - 8, y, 16, step, '#f4e0b8');
        if (y % 12 === 0 && spanW > 56) {
          const shelfX = lx + 12 + Math.round(hashInt(y, 31) * (spanW - 38));
          S.rect(ctx, shelfX, y, 18, step, '#dfbc84');
          S.rect(ctx, shelfX + 2, y, 10, 2, '#f5e4c0');
        }
        // Canyon floor shadow falling down from the towering SW Navajo rim wall!
        const shW = 14 + Math.round(Math.sin(t * Math.PI) * 10);
        ctx.fillStyle = 'rgba(72, 24, 14, 0.22)';
        ctx.fillRect(lx, y, Math.min(shW, spanW - 6), step);
      }

      // Pass 2: Dramatic inward-facing striated Wingate/Kayenta canyon walls framing the SW & upper-NE rim!
      for (let y = yStart; y <= yEnd; y += step) {
        const { lx, rx, t } = canyonSpan(y);
        // SW upper canyon wall (tall sheer cliff face dropping into the canyon floor from the high western domes!)
        const swWallW = 24;
        S.rect(ctx, lx - swWallW - 4, y, swWallW + 4, step, '#8c2c1b');
        S.rect(ctx, lx - swWallW, y, 5, step, '#5c1a12');
        S.rect(ctx, lx - swWallW + 8, y, 6, step, '#b84928');
        S.rect(ctx, lx - 6, y, 6, step, '#6e2116');
        // Sunlit top rim bevel along the western overhang
        S.rect(ctx, lx - swWallW - 6, y, 4, step, '#f5b07c');
        S.rect(ctx, lx - swWallW - 8, y, 2, step, P.outline);
        S.rect(ctx, lx - 2, y, 2, step, P.outline);

        // NE front-rim sandstone lip (creates the authentic "hidden behind the front cliff rim" illusion — opens at SE notch t > 0.88!)
        if (t < 0.88) {
          const neWallW = 16;
          S.rect(ctx, rx, y, neWallW, step, '#b34324');
          S.rect(ctx, rx + 4, y, 4, step, '#7a2517');
          S.rect(ctx, rx + 10, y, 4, step, '#d9693d');
          S.rect(ctx, rx + neWallW, y, 4, step, '#f5b07c');
          S.rect(ctx, rx, y, 2, step, P.outline);
          S.rect(ctx, rx + neWallW + 4, y, 2, step, P.outline);
        }
      }

      // Pass 3: Twin sculpted front-rim sandstone caprock buttresses perched directly along the NE lip of Hidden Valley!
      // (Physically cradles the hanging canyon behind the Moab Rim wall!)
      drawSculptedMesa(ctx, 515, 2742, 132, 34, 24, { shadowX: 8, shadowY: 8, noTrees: true });
      drawSculptedMesa(ctx, 645, 2865, 138, 36, 26, { shadowX: 8, shadowY: 8, noTrees: true });
      drawSculptedMesa(ctx, 765, 2998, 118, 34, 24, { shadowX: 8, shadowY: 8, noTrees: true });
    })();

    // Lush desert sagebrush, junipers & sculpted ancient Fremont Petroglyph Alcove inside Hidden Valley!
    [[415, 2825], [495, 2915], [575, 2995], [665, 3095], [755, 3185], [615, 3085], [485, 2965], [535, 2935], [705, 3165]].forEach(([sx, sy]) => {
      S.drawDesertShrub(ctx, sx, sy);
    });
    [[355, 2755], [455, 2875], [695, 3105], [785, 3205], [525, 3025], [625, 3015]].forEach(([jx, jy]) => {
      drawRimJuniper(ctx, jx, jy);
    });
    // Ancient Fremont Petroglyph Alcove Boulder at the northern end of Hidden Valley!
    S.drawRedBoulder(ctx, 372, 2748, 38, 24);
    S.rect(ctx, 382, 2756, 5, 2, '#fff0c7');
    S.rect(ctx, 384, 2758, 2, 4, '#fff0c7');
    S.rect(ctx, 392, 2757, 4, 3, '#fff0c7');
    S.rect(ctx, 399, 2756, 3, 4, '#f5d493');

    // Layer 3b & 4 (High Sunlit Navajo Sandstone Rim Domes & Sculpted BEHIND-THE-ROCKS Sandstone Fins!)
    const tier3Domes = [
      [-125, 2505, 340, 56, 28],
      [-145, 2655, 385, 62, 30],
      [-155, 2825, 340, 66, 32],
      [-115, 3005, 380, 68, 34],
      [-25, 3195, 440, 72, 34],
      [95, 3385, 620, 74, 36],
      [185, 3575, 620, 76, 36],
      [255, 3775, 610, 78, 38],
      [315, 3985, 580, 78, 38],
      [355, 4210, 540, 80, 38],
    ];
    tier3Domes.forEach(([mx, my, mw, mh, ch]) => {
      drawSculptedMesa(ctx, mx, my, mw, mh, ch, { shadowX: 10, shadowY: 10 });
    });

    // Helper: Sculpted dome-topped Navajo Sandstone Fin (rounded pixel crown, sunlit rib & deep canyon shadow — zero boxy bricks!)
    function drawSandstoneFin(fx, fy, fw, fh) {
      const rx = Math.round(fx);
      const ry = Math.round(fy);
      const rw = Math.round(fw);
      const rh = Math.round(fh);
      ctx.fillStyle = 'rgba(46, 14, 8, 0.26)';
      ctx.fillRect(rx + 6, ry + 8, rw, rh - 4);
      // Tapered rounded Navajo dome fin crown
      S.outlineRect(ctx, rx + 6, ry, rw - 12, rh, '#d45f32', P.outline);
      S.outlineRect(ctx, rx + 2, ry + 5, rw - 4, rh - 5, '#d45f32', P.outline);
      S.outlineRect(ctx, rx, ry + 12, rw, rh - 12, '#c44d28', P.outline);
      // Smooth interior fill
      S.rect(ctx, rx + 8, ry + 2, rw - 16, rh - 4, '#d96638');
      S.rect(ctx, rx + 4, ry + 7, rw - 8, rh - 9, '#d45f32');
      S.rect(ctx, rx + 2, ry + 14, rw - 4, rh - 16, '#c44d28');
      // Sunlit NW golden-peach sandstone ridge
      S.rect(ctx, rx + 8, ry + 2, Math.max(6, Math.round(rw * 0.36)), rh - 8, '#f5a874');
      S.rect(ctx, rx + 4, ry + 8, Math.max(4, Math.round(rw * 0.24)), rh - 12, '#eb925b');
      // Deep SE wing shadow + strata fracture
      S.rect(ctx, rx + rw - 8, ry + 8, 6, rh - 10, '#7d2414');
      S.rect(ctx, rx + 4, ry + Math.round(rh * 0.55), rw - 8, 3, '#8f2c1b');
    }

    // Dramatic serrated Behind-the-Rocks Navajo sandstone fins crowning the high 4th-tier skyline!
    const behindRocksFins = [
      [155, 3405, 36, 52], [215, 3420, 38, 56], [285, 3410, 40, 58], [365, 3415, 38, 54],
      [245, 3595, 40, 58], [325, 3605, 42, 60], [415, 3590, 40, 56], [505, 3610, 38, 52],
      [335, 3795, 42, 60], [425, 3810, 44, 58], [525, 3800, 40, 56], [625, 3805, 38, 54],
      [395, 4005, 42, 60], [495, 4015, 44, 58], [595, 4010, 40, 56],
      [435, 4230, 44, 60], [535, 4235, 42, 58], [635, 4230, 40, 56],
      [-55, 2840, 38, 54], [25, 2860, 36, 52], [15, 3030, 40, 56], [95, 3050, 38, 54], [155, 3220, 38, 54],
    ];
    behindRocksFins.forEach(([fx, fy, fw, fh]) => drawSandstoneFin(fx, fy, fw, fh));

    // ===== C. EASTERN SLICKROCK & SAND FLATS ESCARPMENT (Towering 2-Tier Canyon Wall!) =====
    drawSideCanyonWall(
      ctx,
      'east',
      175,
      2125,
      (y) => 1776 - Math.sin(y * 0.012 + 0.5) * 20 - Math.cos(y * 0.031) * 10,
      W,
      1
    );
    drawSideCanyonWall(
      ctx,
      'east',
      165,
      2110,
      (y) => 1852 - Math.sin(y * 0.014 + 1.2) * 18 - Math.cos(y * 0.027) * 9,
      W,
      2
    );
    // Southeastern Spanish Valley & La Sal Foothills Rim (opens cleanly below Powerhouse Dam Rd / Mill Creek Canyon!)
    drawSideCanyonWall(
      ctx,
      'east',
      2605,
      H - 75,
      (y) => 1848 - Math.sin(y * 0.010 + 0.7) * 18 - Math.cos(y * 0.026) * 8,
      W,
      1
    );
    drawSideCanyonWall(
      ctx,
      'east',
      2620,
      H - 80,
      (y) => 1906 - Math.sin(y * 0.012 + 1.4) * 14,
      W,
      2
    );

    // ===== D. SOUTHERN KEN'S LAKE & LA SAL FOOTHILLS TERMINUS RIM (Cleanly Closes Map Below Ken's Lake!) =====
    drawSculptedMesa(ctx, 310, H - 88, 880, 76, 38, { shadowX: 10, shadowY: -10 });
    drawSculptedMesa(ctx, 1555, H - 54, 435, 50, 26, { shadowX: -10, shadowY: -10 });
  }

  // HEROIC 3-TIER TOWERING RED-ROCK PROMONTORY FOR MOAB SUNSET GRILL (Charlie Steen Hilltop!)
  function drawSunsetGrillBluff(ctx) {
    // 1. Massive lower canyon base & long dramatic shadow spilling southwest across the valley floor!
    ctx.fillStyle = 'rgba(48, 16, 10, 0.30)';
    ctx.fillRect(722, 372, 268, 48);
    ctx.fillRect(706, 336, 32, 74);

    // Tier 1 (Lower Foothill Bench — rises steeply from US-191!)
    drawSculptedMesa(ctx, 738, 284, 248, 76, 56, { shadowX: -12, shadowY: 16 });

    // Tier 2 (Mid Red-Rock Promontory with sheer fractured Wingate face!)
    drawSculptedMesa(ctx, 768, 238, 206, 72, 52, { shadowX: -10, shadowY: 14 });

    // Tier 3 (High Sunlit Summit Plateau where Sunset Grill sits perched high above town!)
    drawSculptedMesa(ctx, 804, 212, 154, 78, 38, { shadowX: -8, shadowY: 10 });

    // Sunlit sandy summit terrace pad around Sunset Grill
    S.outlineRect(ctx, 816, 224, 130, 58, '#e8b985', P.mesaShadow);
    S.rect(ctx, 820, 228, 122, 50, '#f0cb9a');

    // Scenic Wooden Overlook Deck jutting off the west cliff rim (looking out over Moab Valley!)
    S.outlineRect(ctx, 784, 248, 36, 24, '#96592d', P.outline);
    for (let px = 788; px < 818; px += 5) {
      S.rect(ctx, px, 250, 2, 20, '#6e3b1e');
    }
    // Safety railing posts along the western drop-off!
    for (let py = 248; py <= 268; py += 6) {
      S.rect(ctx, 784, py, 3, 3, '#f5e2ba');
    }
    // Tiny brass scenic telescope on the overlook deck!
    S.rect(ctx, 790, 257, 6, 3, '#f0b429');
    S.rect(ctx, 793, 260, 2, 5, '#473e37');

    // 2. STEEP WINDING SWITCHBACK HILL ROAD climbing UP the 3-tier red-rock incline from US-191!
    const switchbackPts = [
      { x: 668, y: 344 }, // Turn-off from US-191 at valley floor
      { x: 742, y: 392 }, // Climb 1 (lower bench)
      { x: 855, y: 396 }, // Hairpin 1 (east end of Tier 1)
      { x: 874, y: 376 },
      { x: 778, y: 346 }, // Climb 2 (mid cliff traverse!)
      { x: 758, y: 326 }, // Hairpin 2 (west cliff overlook turn!)
      { x: 815, y: 292 }, // Final steep climb onto summit!
      { x: 868, y: 274 }, // Sunset Grill summit arrival!
    ];

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Stone retaining wall beneath the switchbacks (makes the incline read unmistakably!)
    traceRoadPath(ctx, switchbackPts, true);
    ctx.strokeStyle = P.mesaDeep;
    ctx.lineWidth = 18;
    ctx.stroke();

    // Outer white hillside guardrail rim
    traceRoadPath(ctx, switchbackPts, true);
    ctx.strokeStyle = '#d9ccb2';
    ctx.lineWidth = 14;
    ctx.stroke();

    // Steep asphalt switchback road surface
    traceRoadPath(ctx, switchbackPts, true);
    ctx.strokeStyle = P.roadBase;
    ctx.lineWidth = 10;
    ctx.stroke();

    // Crisp little yellow uphill dashed line + chevron climb markers!
    traceRoadPath(ctx, switchbackPts, true);
    ctx.strokeStyle = P.roadLine;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Tiny white cliffside guardrail posts along the steep switchback drop-offs!
    [
      [755, 400], [785, 403], [815, 404], [845, 402],
      [795, 354], [825, 360], [765, 338], [800, 304],
    ].forEach(([gx, gy]) => {
      S.rect(ctx, gx, gy, 3, 5, '#2b160c');
      S.rect(ctx, gx, gy, 3, 2, '#fff5d6');
    });

    // (Steep hill road label removed per user preference)
  }

  // ELEVATED EASTERN FOOTHILL BENCH & STEEP E 100 N HILL CLIMB FOR GRAND COUNTY EMS (520 E 100 N!)
  function drawEmsHillBench(ctx) {
    // 1. Long cool royal-plum drop shadow spilling west toward 400 E to emphasize real +50 ft hillside bench height!
    ctx.fillStyle = 'rgba(42, 18, 54, 0.28)';
    ctx.fillRect(1724, 1160, 206, 158);
    ctx.fillRect(1714, 1182, 22, 126);

    // Tier 1: Lower terraced eastern foothill escarpment rising steeply east of N 400 E
    drawSculptedMesa(ctx, 1744, 1140, 188, 152, 34, { shadowX: -12, shadowY: 14, noTrees: true });

    // Tier 2: High sunlit red-rock bench terrace where Grand County EMS (520 E 100 N) sits perched above Moab!
    drawSculptedMesa(ctx, 1776, 1110, 160, 146, 32, { shadowX: -10, shadowY: 12, noTrees: true });

    // Concrete EMS Headquarters Station Apron & Ambulance Pad perched on top of the Tier 2 bench!
    S.outlineRect(ctx, 1790, 1170, 102, 76, '#b5ada0', '#5e4c44');
    S.rect(ctx, 1793, 1173, 96, 70, '#dad3c5');
    // Western hilltop retaining-wall parapet overlooking 400 E & downtown Moab
    S.outlineRect(ctx, 1785, 1172, 6, 72, '#a35d42', P.outline);
    for (let py = 1176; py <= 1236; py += 10) {
      S.rect(ctx, 1786, py, 4, 3, '#f5dec0');
    }
    // Painted yellow ambulance bay exit markings right in front of the EMS apparatus bays
    for (let lx = 1806; lx <= 1846; lx += 10) {
      S.rect(ctx, lx, 1234, 6, 2, '#f0b429');
    }
    // Parked white-and-red 16-bit Moab EMS Ambulance clearly visible beside the station on the concrete apron!
    S.outlineRect(ctx, 1868, 1218, 16, 10, '#f7fafc', P.outline);
    S.rect(ctx, 1870, 1222, 12, 2, '#d93848');
    S.rect(ctx, 1869, 1219, 4, 3, '#8ad2eb');
    S.rect(ctx, 1875, 1217, 2, 2, '#ff4d4d');
    S.rect(ctx, 1878, 1217, 2, 2, '#4da6ff');

    // 2. STEEP UPHILL E 100 N ROAD climbing from 400 E (valley floor) up onto the perched EMS foothill bench!
    // Matches real UGRC 100 N road geometry: climbs steeply east past 400 E, crests at 500 E above EMS, then curves south past the apron!
    const emsClimbPts = [
      { x: 1682, y: 1195 }, // Seamless tie-in to N 400 E & E 100 N intersection
      { x: 1722, y: 1185 }, // Lower steep grade
      { x: 1762, y: 1158 }, // Mid-hill retaining-wall climb
      { x: 1806, y: 1136 }, // Upper hill crest (500 E) — cleanly above EMS roof!
      { x: 1862, y: 1136 }, // Top of hill bend (UGRC 100 N)
      { x: 1894, y: 1158 }, // South curve around east edge of EMS bench
      { x: 1900, y: 1210 }, // EMS ambulance apron access!
      { x: 1912, y: 1244 }, // Upper E 100 N spur toward Slickrock rim
    ];

    // Heavy stepped sandstone masonry retaining wall directly supporting the steep climb!
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const rx = 1708 + i * 16;
      const ry = 1195 - i * 9;
      const rh = 16 + i * 2;
      S.outlineRect(ctx, rx, ry, 18, rh, '#9e4736', P.outline);
      S.rect(ctx, rx + 2, ry + 2, 14, 3, '#d67e58');
      S.rect(ctx, rx + 2, ry + Math.round(rh * 0.52), 14, 2, '#692a2e');
      S.rect(ctx, rx + 8, ry + 5, 2, rh - 7, '#692a2e');
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Deep uphill roadbed shadow & stone shoulder
    traceRoadPath(ctx, emsClimbPts, true);
    ctx.strokeStyle = P.mesaDeep;
    ctx.lineWidth = 22;
    ctx.stroke();

    // Concrete curb / guardrail lip
    traceRoadPath(ctx, emsClimbPts, true);
    ctx.strokeStyle = '#d9ccb2';
    ctx.lineWidth = 17;
    ctx.stroke();

    // Steep asphalt climbing surface
    traceRoadPath(ctx, emsClimbPts, true);
    ctx.strokeStyle = P.roadBase;
    ctx.lineWidth = 13;
    ctx.stroke();

    // Seamless asphalt tie-in patch across the 400 E & E 100 N junction (zero dark end-cap seam!)
    ctx.fillStyle = P.roadBase;
    ctx.fillRect(1666, 1185, 24, 20);

    // Dashed yellow uphill centerline
    traceRoadPath(ctx, emsClimbPts, true);
    ctx.strokeStyle = P.roadLine;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Crisp white steel cliffside guardrail posts along the steep downhill drop-off!
    [
      [1714, 1196], [1734, 1186], [1754, 1173], [1774, 1160], [1794, 1149], [1814, 1144],
    ].forEach(([gx, gy]) => {
      S.rect(ctx, gx, gy, 3, 5, '#2b160c');
      S.rect(ctx, gx, gy, 3, 2, '#fff5d6');
    });

    // (Steep hill road label removed per user preference)
  }

  // HELL'S REVENGE 4x4 SLICKROCK DOMES, LION'S BACK, SLICKROCK BIKE TRAIL, FINS & THINGS, SAND FLATS CAMPS & GRANDSTAFF CANYON!
  function drawHellsRevengeAndSandFlats(ctx) {
    // 1. Sweeping Golden-Apricot Navajo Slickrock Petrified Dunes & Fins across Sand Flats (subtle painterly highlight over real DEM!)
    const slickrockDomes = [
      [1965, 1840, 215, 145], [2025, 1480, 245, 225], [2085, 1020, 295, 210],
      [2265, 1140, 245, 265], [2245, 1520, 275, 245], [2165, 1835, 290, 175],
      [2395, 1860, 205, 165], [2415, 2145, 185, 130],
    ];
    slickrockDomes.forEach(([sx, sy, sw, sh]) => {
      S.rect(ctx, sx, sy, sw, sh, 'rgba(224, 136, 82, 0.14)');
      S.rect(ctx, sx + 14, sy + 10, sw - 28, sh - 20, 'rgba(245, 176, 118, 0.16)');
      S.rect(ctx, sx + 28, sy + 18, sw - 56, Math.max(12, sh - 44), 'rgba(255, 214, 154, 0.14)');
    });

    // 2. (Historic Lion's Back Fin removed per user preference — frees the western red-rock bench for organic Lionsback Resort!)
    ctx.save();

    // 3. Iconic HELL'S GATE V-Notch Sandstone Chute & Twin Rubber Tire Tracks!
    S.outlineRect(ctx, 2348, 1296, 42, 46, '#b84830', P.outline);
    S.rect(ctx, 2351, 1299, 12, 40, '#e8935c'); // west fin wall
    S.rect(ctx, 2376, 1299, 12, 40, '#822c34'); // east shadowed fin wall
    S.rect(ctx, 2363, 1300, 13, 38, '#d97648'); // steep V-chute ramp
    S.rect(ctx, 2366, 1302, 2, 34, '#3a2234');  // left tire stripe
    S.rect(ctx, 2371, 1302, 2, 34, '#3a2234');  // right tire stripe

    // 4. Sculpted DEVIL'S HOT TUB & MICKEY'S HOT TUB Concave Slickrock Bowls!
    [[2314, 1516, 15], [2286, 1546, 10]].forEach(([hx, hy, hr]) => {
      stampPixelDisc(ctx, hx, hy, hr + 4, '#f7cf8d'); // glowing golden bowl lip
      stampPixelDisc(ctx, hx, hy, hr, '#a84438');     // steep curved slickrock wall
      stampPixelDisc(ctx, hx + 2, hy + 2, Math.max(4, hr - 5), '#542138'); // deep cool plum basin!
      S.rect(ctx, hx - 3, hy - 2, 6, 2, 'rgba(42, 18, 54, 0.65)');
    });

    // 5. TIP-OVER CHALLENGE Off-Camber Sandstone Double Ledge!
    S.outlineRect(ctx, 2216, 1724, 34, 22, '#c75b36', P.outline);
    S.rect(ctx, 2219, 1727, 28, 7, '#f5ba7d');
    S.rect(ctx, 2219, 1737, 28, 6, '#7a2b34');

    // 6. ABYSS / COLORADO RIVER OVERLOOK Rim Promontory!
    S.outlineRect(ctx, 2152, 954, 46, 18, '#d47448', P.outline);
    S.rect(ctx, 2156, 957, 38, 7, '#ffe0a8');
    // Stacked stone overlook cairn
    S.rect(ctx, 2172, 952, 6, 3, '#7a301a');
    S.rect(ctx, 2173, 949, 4, 3, '#c7572e');
    S.rect(ctx, 2174, 947, 2, 2, '#f7d090');

    // 7. SAND FLATS FEE BOOTH (north shoulder of Sand Flats Rd!) & HELL'S REVENGE AIR-DOWN PAD!
    S.outlineRect(ctx, 2004, 2116, 22, 16, '#9e6238', P.outline);
    S.rect(ctx, 2002, 2112, 26, 6, '#5c311b');
    S.rect(ctx, 2010, 2122, 10, 6, '#8ad2eb');
    // Hell's Revenge Air-Down Gravel Pullout + 2 parked 4x4 Jeeps
    S.outlineRect(ctx, 2036, 2052, 46, 22, '#c7a474', '#6e4e2d');
    S.rect(ctx, 2039, 2055, 40, 16, '#dbb98a');
    S.drawPixelVehicle(ctx, 2048, 2063, '#d9483b', false, 1);
    S.drawPixelVehicle(ctx, 2070, 2063, '#f0b429', false, -1);

    // 8. SAND FLATS CAMPGROUNDS (Cozy slickrock tent coves south of Sand Flats Rd!)
    [[2238, 2156], [2332, 2160]].forEach(([cx, cy]) => {
      S.outlineRect(ctx, cx - 26, cy - 12, 52, 26, '#d4b180', '#7a5234');
      S.rect(ctx, cx - 22, cy - 8, 44, 18, '#e8cfa0');
      // Two bright pixel camper tents + stone fire ring
      S.outlineRect(ctx, cx - 18, cy - 4, 12, 9, '#e63946', P.outline);
      S.rect(ctx, cx - 14, cy - 1, 4, 6, '#3b1f12');
      S.outlineRect(ctx, cx + 6, cy - 4, 12, 9, '#2a9d8f', P.outline);
      S.rect(ctx, cx + 10, cy - 1, 4, 6, '#3b1f12');
      S.rect(ctx, cx - 2, cy + 2, 5, 5, '#594238');
      S.rect(ctx, cx - 1, cy + 3, 3, 3, '#ff9f1c');
    });

    // 9. GRANDSTAFF CANYON TRAILHEAD LOT (cleanly south of UT-128!) & MORNING GLORY CANYON TRAIL!
    S.outlineRect(ctx, 2114, 128, 40, 20, '#c7a474', '#6e4e2d');
    S.rect(ctx, 2117, 131, 34, 14, '#dbb98a');
    S.drawPixelVehicle(ctx, 2126, 138, '#457b9d', true, 1);
    S.drawPixelVehicle(ctx, 2142, 138, '#58a346', true, 1);

    // 10. PAINTED SLICKROCK 4x4 & BIKE TRAILS (Zero road overlap!)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 10a. HELL'S REVENGE 4x4 LOOP (Dark rubber tire band + Moab golden-amber slickrock dashes!)
    const hellsRevengePts = [
      { x: 2060, y: 2052 },
      { x: 2005, y: 1935 },
      { x: 2015, y: 1745 },
      { x: 2052, y: 1525 },
      { x: 2088, y: 1295 },
      { x: 2125, y: 1075 },
      { x: 2175, y: 972 },
      { x: 2295, y: 992 },
      { x: 2412, y: 1125 },
      { x: 2368, y: 1320 },
      { x: 2318, y: 1520 },
      { x: 2232, y: 1735 },
      { x: 2145, y: 1925 },
      { x: 2060, y: 2052 },
    ];
    traceRoadPath(ctx, hellsRevengePts, true);
    ctx.strokeStyle = 'rgba(54, 26, 48, 0.72)';
    ctx.lineWidth = 8;
    ctx.stroke();
    traceRoadPath(ctx, hellsRevengePts, true);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.8;
    ctx.setLineDash([7, 7]);
    ctx.stroke();

    // 10b. SLICKROCK BIKE TRAIL (10.5 mi Main + 2.3 mi Practice Loop — Authentic Moab Painted WHITE Dashes!)
    const slickrockLoops = [
      [{ x: 2148, y: 2055 }, { x: 2195, y: 1970 }, { x: 2265, y: 1995 }, { x: 2225, y: 2065 }, { x: 2148, y: 2055 }],
      [{ x: 2195, y: 1970 }, { x: 2285, y: 1855 }, { x: 2415, y: 1740 }, { x: 2518, y: 1555 }, { x: 2545, y: 1335 }, { x: 2472, y: 1195 }, { x: 2368, y: 1415 }, { x: 2275, y: 1655 }, { x: 2195, y: 1970 }],
    ];
    slickrockLoops.forEach((pts) => {
      traceRoadPath(ctx, pts, true);
      ctx.strokeStyle = 'rgba(46, 20, 48, 0.78)';
      ctx.lineWidth = 5.5;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      traceRoadPath(ctx, pts, true);
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
    });

    // 10c. FINS & THINGS 4x4 TRAIL (North & South Loops — Tangerine-Amber 4x4 dashes!)
    const finsLoops = [
      [{ x: 2375, y: 2092 }, { x: 2425, y: 1975 }, { x: 2545, y: 1905 }, { x: 2595, y: 2015 }, { x: 2505, y: 2085 }, { x: 2375, y: 2092 }],
      [{ x: 2395, y: 2134 }, { x: 2475, y: 2245 }, { x: 2585, y: 2255 }, { x: 2575, y: 2145 }, { x: 2465, y: 2134 }],
    ];
    finsLoops.forEach((pts) => {
      traceRoadPath(ctx, pts, true);
      ctx.strokeStyle = 'rgba(54, 24, 42, 0.75)';
      ctx.lineWidth = 7;
      ctx.setLineDash([]);
      ctx.stroke();
      traceRoadPath(ctx, pts, true);
      ctx.strokeStyle = '#ff9f43';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 6]);
      ctx.stroke();
    });

    // 10d. GRANDSTAFF CANYON HIKING TRAIL (UT-128 TH -> lush creek canyon -> Morning Glory Natural Bridge!)
    const grandstaffTrail = [
      { x: 2148, y: 148 }, { x: 2188, y: 222 }, { x: 2238, y: 335 }, { x: 2295, y: 448 }, { x: 2358, y: 538 },
    ];
    traceRoadPath(ctx, grandstaffTrail, true);
    ctx.strokeStyle = '#5c311b';
    ctx.lineWidth = 6;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
    traceRoadPath(ctx, grandstaffTrail, true);
    ctx.strokeStyle = '#fff3cf';
    ctx.lineWidth = 2.8;
    ctx.setLineDash([6, 5]);
    ctx.stroke();

    // 10e. UGRC PORCUPINE RIM SINGLETRACK (NE Sand Flats rim — epic Whole Enchilada finish!)
    const porcupineRimPts = [
      { x: 2485, y: 1295 }, { x: 2545, y: 1225 }, { x: 2585, y: 1125 }, { x: 2555, y: 985 }, { x: 2495, y: 845 }, { x: 2435, y: 715 },
    ];
    traceRoadPath(ctx, porcupineRimPts, true);
    ctx.strokeStyle = '#264d24';
    ctx.lineWidth = 5.5;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    traceRoadPath(ctx, porcupineRimPts, true);
    ctx.strokeStyle = '#9be884';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([6, 6]);
    ctx.stroke();

    // 10f. UGRC PRITCHETT CANYON 4x4 TRAIL (Branches cleanly west/south off dirt Kane Springs Rd south of Birthing Rock!)
    const pritchettPts = [
      { x: -540, y: 3466 }, { x: -556, y: 3538 }, { x: -512, y: 3616 }, { x: -435, y: 3678 },
    ];
    traceRoadPath(ctx, pritchettPts, true);
    ctx.strokeStyle = 'rgba(54, 24, 42, 0.72)';
    ctx.lineWidth = 6.5;
    ctx.setLineDash([]);
    ctx.stroke();
    traceRoadPath(ctx, pritchettPts, true);
    ctx.strokeStyle = '#ff9f43';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 6]);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.restore();

    // 11. Eastern Sand Flats Pinyon-Junipers, Boulders, Cacti & Grandstaff Canyon Cottonwoods!
    [[2182, 185], [2222, 285], [2275, 395], [2332, 495], [2398, 565], [2025, 2468], [2135, 2505], [2255, 2528]].forEach(([tx, ty]) => {
      S.drawCottonwoodTree(ctx, tx, ty, 0.85);
    });
    [[2085, 1620], [2145, 1345], [2245, 1085], [2445, 1055], [2495, 1455], [2385, 1845], [2515, 1825], [2295, 2245], [2185, 2455], [2435, 2445], [2315, 3125], [2445, 3685], [2355, 4125]].forEach(([jx, jy]) => {
      drawRimJuniper(ctx, jx, jy);
    });
    [[2135, 1455, 42, 24], [2275, 1265, 46, 26], [2465, 1655, 44, 24], [2525, 2015, 42, 24], [2145, 2635, 44, 24], [2415, 2945, 46, 26]].forEach(([bx, by, bw, bh]) => {
      S.drawRedBoulder(ctx, bx, by, bw, bh);
    });
    [[2045, 1665], [2195, 1395], [2395, 1585], [2475, 1955], [2215, 2325], [2485, 2365], [2355, 3425]].forEach(([cx, cy]) => {
      S.drawCactus(ctx, cx, cy);
    });
  }

  // OFFICIAL UGRC OPEN SGID PAVED MOAB BIKE PATHWAYS (Mill Creek Parkway, Colorado River Parkway, Moab Canyon Pathway),
  // UGRC BOAT RAMPS (Moab Bridge & Gold Bar) & UDOT UTAH SCENIC BYWAY SHIELDS!
  function drawUgrcPathwaysAndRamps(ctx) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const pavedBikeways = [
      // UGRC Mill Creek Parkway (runs cleanly SOUTH of W 100 S hugging Mill Creek & passing UNDERNEATH Moab road bridges!)
      [
        { x: 145, y: 1962 }, { x: 280, y: 1972 }, { x: 425, y: 1986 }, { x: 605, y: 1998 },
        { x: 790, y: 1994 }, { x: 960, y: 1992 }, { x: 1145, y: 2088 }, { x: 1285, y: 2184 },
        { x: 1488, y: 2314 }, { x: 1675, y: 2404 },
      ],
      // UGRC Colorado River Parkway (car-free paved river path hugging the north riverbank of UT-128!)
      [
        { x: 648, y: 184 }, { x: 855, y: 162 }, { x: 1260, y: 132 }, { x: 1650, y: 104 }, { x: 2114, y: 92 },
      ],
      // UGRC Moab Canyon Pathway (connects seamlessly across y=0 into Arches / Moab Canyon!)
      [
        { x: 566, y: 170 }, { x: 505, y: 158 }, { x: 428, y: 84 }, { x: 382, y: 0 },
      ],
    ];

    pavedBikeways.forEach((pts) => {
      traceRoadPath(ctx, pts, true);
      ctx.strokeStyle = '#2d6e4e'; // lush emerald parkway curb
      ctx.lineWidth = 7.5;
      ctx.stroke();
      traceRoadPath(ctx, pts, true);
      ctx.strokeStyle = '#efe0c0'; // smooth Moab concrete bike path
      ctx.lineWidth = 4.5;
      ctx.stroke();
      traceRoadPath(ctx, pts, true);
      ctx.strokeStyle = '#52b788'; // green bike-lane center dashes
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // UGRC BoatRamps: Moab Bridge Boat Ramp (beside Lions Park!) & Gold Bar Boat Ramp (Potash Rd north bank!)
    [[542, 160], [-374, 2318]].forEach(([rx, ry]) => {
      S.outlineRect(ctx, rx - 10, ry - 6, 20, 12, '#bfb8ac', '#473e37');
      S.rect(ctx, rx - 8, ry - 4, 16, 2, '#ede6da');
      S.rect(ctx, rx - 8, ry + 1, 16, 2, '#857d72');
      // Tiny moored yellow kayak waiting at the boat launch!
      S.outlineRect(ctx, rx - 4, ry - 10, 9, 4, '#ffd166', P.outline);
    });

    ctx.restore();
  }

  // Official UDOT / UGRC Utah Scenic Byway Mini Highway Shields (drawn cleanly above roads!)
  function drawUgrcBywayShields(ctx) {
    ctx.save();
    const drawBywayShield = (bx, by, label, col) => {
      S.outlineRect(ctx, bx - 21, by - 9, 42, 18, '#fffaf0', '#2b162d');
      S.rect(ctx, bx - 19, by - 7, 38, 5, col);
      ctx.font = 'bold 7px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2b162d';
      ctx.fillText(label, bx, by + 3);
    };
    drawBywayShield(1058, 198, 'UT-128', '#2a9d8f');
    drawBywayShield(-248, 1225, 'UT-279', '#d96b43');
    drawBywayShield(1018, 2815, 'US-191', '#3b6ea5');
    ctx.restore();
  }

  function drawRedRockCliffs(ctx, W, H) {
    drawCanyonWallEdge(ctx, W, H);
    drawSunsetGrillBluff(ctx);
  }

  // Smooth Catmull-Rom spline sampler returning position + unit flow tangent + normal
  function sampleSpline(pts, t) {
    const n = pts.length;
    if (n < 2) return { x: 0, y: 0, tx: 1, ty: 0, nx: 0, ny: 1 };
    const segs = n - 1;
    const scaled = Math.max(0, Math.min(segs - 0.0001, t * segs));
    const i = Math.floor(scaled);
    const u = scaled - i;
    const u2 = u * u;
    const u3 = u2 * u;

    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[Math.min(n - 1, i + 1)];
    const p3 = pts[Math.min(n - 1, i + 2)];

    const x =
      0.5 *
      (2 * p1.x +
        (-p0.x + p2.x) * u +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u3);
    const y =
      0.5 *
      (2 * p1.y +
        (-p0.y + p2.y) * u +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u3);

    // Derivative for true downstream tangent direction
    const dx =
      0.5 *
      ((-p0.x + p2.x) +
        2 * (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u +
        3 * (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u2);
    const dy =
      0.5 *
      ((-p0.y + p2.y) +
        2 * (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u +
        3 * (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u2);
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;
    return { x, y, tx, ty, nx: -ty, ny: tx };
  }

  // Paint a smooth pixel-snapped organic disc (2px center snap + 1px radius precision so slim creeks keep crisp layered banks!)
  function stampPixelDisc(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    const rx = Math.round(cx / 2) * 2;
    const ry = Math.round(cy / 2) * 2;
    const ri = Math.max(1, Math.round(r));
    if (ri <= 2) {
      ctx.fillRect(rx - ri, ry - ri, ri * 2, ri * 2);
      return;
    }
    // Crisp 16-bit octagon/circle silhouette
    ctx.fillRect(rx - ri, ry - Math.round(ri * 0.55), ri * 2, Math.round(ri * 1.1));
    ctx.fillRect(rx - Math.round(ri * 0.55), ry - ri, Math.round(ri * 1.1), ri * 2);
    ctx.fillRect(rx - Math.round(ri * 0.8), ry - Math.round(ri * 0.8), Math.round(ri * 1.6), Math.round(ri * 1.6));
  }

  // Sample a waterway spline into uniform steps with optional natural delta flaring at confluence mouths!
  function sampleWaterway(pts, cfg) {
    const steps = cfg.steps || 360;
    const samples = [];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = sampleSpline(pts, t);
      const swell = 1 + Math.sin(t * Math.PI * (cfg.meanderFreq || 9) + (cfg.phase || 0)) * (cfg.widthVar || 0.14);
      let r = cfg.baseRadius * swell;
      // Gently flare tributary mouth on final 6% so forks merge organically like real rivers!
      if (cfg.flareMouth && t > 0.94) {
        const u = (t - 0.94) / 0.06;
        r *= 1 + u * u * 0.48;
      }
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      samples.push({ ...p, r, t });
    }
    const pad = (cfg.grassRadius || cfg.baseRadius) + 28;
    return {
      cfg,
      samples,
      bbox: { minX: minX - pad, maxX: maxX + pad, minY: minY - pad, maxY: maxY + pad },
    };
  }

  // UNIFIED MULTI-PASS WATERWAY COMPOSITOR — Blends ALL Connected Rivers & Creeks Seamlessly at EVERY Fork!
  // Executes Pass 0 (Riparian Meadow) -> Pass 1 (Cream Sand & Bank) -> Pass 2 (Wet Waterline Rim) ->
  // Pass 3 (Shallow Aqua Shelf) -> Pass 4 (Turquoise) -> Pass 5 (Mid Cerulean) -> Pass 6 (Deep Thalweg) ->
  // Pass 7 (Confluence-Aware Foam & Bank Cobbles) across every waterway together so ZERO seams ever appear!
  function drawUnifiedWaterways(ctx, waterwayDefs) {
    const list = waterwayDefs.map((w) => sampleWaterway(w.pts, w.cfg));

    // Fast confluence interior check so bank stones & shoreline foam never stamp across an open fork!
    function isInsideOtherWater(px, py, selfIdx, extraPad) {
      for (let j = 0; j < list.length; j++) {
        if (j === selfIdx) continue;
        const other = list[j];
        const b = other.bbox;
        if (px < b.minX || px > b.maxX || py < b.minY || py > b.maxY) continue;
        const os = other.samples;
        const stride = os.length > 260 ? 2 : 1;
        for (let k = 0; k < os.length; k += stride) {
          const s = os[k];
          const lim = s.r + extraPad;
          const dx = px - s.x;
          const dy = py - s.y;
          if (dx * dx + dy * dy < lim * lim) return true;
        }
      }
      return false;
    }

    // PASS 0: Lush riparian meadow band (hue-shifted pine-teal -> emerald -> chartreuse) across all waterways!
    for (const w of list) {
      if (!w.cfg.grassRadius) continue;
      const tMin = w.cfg.riparianFromT || 0;
      for (const s of w.samples) {
        if (s.t < tMin) continue;
        stampPixelDisc(ctx, s.x, s.y, w.cfg.grassRadius * (0.94 + Math.sin(s.t * 23) * 0.1), P.grassMid);
      }
    }
    for (const w of list) {
      if (!w.cfg.grassRadius) continue;
      const tMin = w.cfg.riparianFromT || 0;
      for (const s of w.samples) {
        if (s.t < tMin) continue;
        stampPixelDisc(ctx, s.x, s.y, w.cfg.grassRadius * 0.78, P.grassBase);
      }
    }
    for (const w of list) {
      if (!w.cfg.grassRadius) continue;
      const tMin = w.cfg.riparianFromT || 0;
      for (const s of w.samples) {
        if (s.t < tMin) continue;
        stampPixelDisc(ctx, s.x, s.y, w.cfg.grassRadius * 0.58, P.grassLight);
      }
    }

    // PASS 1: Sunlit warm cream sandy shore + wet sandstone bank across ALL waterways together!
    for (const w of list) {
      const extra = w.cfg.bankExtra || 7;
      for (const s of w.samples) {
        stampPixelDisc(ctx, s.x, s.y, s.r + extra, '#f2d9aa');
      }
    }
    for (const w of list) {
      const extra = w.cfg.bankExtra || 7;
      const inner = Math.max(2.5, extra - 1.8);
      for (const s of w.samples) {
        stampPixelDisc(ctx, s.x, s.y, s.r + inner, P.waterBank);
      }
    }

    // PASS 2: Crisp dark wet plum-umber waterline rim across ALL waterways together!
    for (const w of list) {
      for (const s of w.samples) {
        const rimOff = s.r < 9 ? 1.5 : 2.5;
        stampPixelDisc(ctx, s.x, s.y, s.r + rimOff, '#593242');
      }
    }

    // PASS 3: Luminous translucent shallow aqua-mint shelf (wipes out every wet-rim seam at forks!)
    for (const w of list) {
      for (const s of w.samples) {
        stampPixelDisc(ctx, s.x, s.y, s.r + 0.5, '#6cded8');
      }
    }

    // PASS 4: Vibrant jewel turquoise inner shelf across ALL waterways together!
    for (const w of list) {
      for (const s of w.samples) {
        stampPixelDisc(ctx, s.x, s.y, s.r * 0.86, P.waterLight);
      }
    }

    // PASS 5: Rich cerulean-turquoise mid-depth channel across ALL waterways together!
    for (const w of list) {
      for (const s of w.samples) {
        stampPixelDisc(ctx, s.x, s.y, s.r * 0.72, P.waterMid);
      }
    }

    // PASS 6: Deep royal cerulean-indigo thalweg current across ALL waterways together!
    for (const w of list) {
      for (const s of w.samples) {
        const shift = Math.sin(s.t * 14) * s.r * 0.16;
        stampPixelDisc(ctx, s.x + s.nx * shift, s.y + s.ny * shift, s.r * 0.44, P.waterDeep);
      }
    }

    // PASS 7: Confluence-aware *Sea of Stars* water caustics, shoreline foam & river bank cobbles!
    for (let idx = 0; idx < list.length; idx++) {
      const w = list[idx];
      const samples = w.samples;
      const step = Math.max(6, Math.round((w.cfg.stoneStep || 16) * 0.55));
      for (let i = 3; i < samples.length - 3; i += step) {
        const s = samples[i];
        const side = (i % 2 === 0 ? 1 : -1);

        // Submerged shallow cobble (skipped inside another waterway's channel!)
        const cx = Math.round((s.x + s.nx * side * (s.r * 0.88)) / 2) * 2;
        const cy = Math.round((s.y + s.ny * side * (s.r * 0.88)) / 2) * 2;
        if (!isInsideOtherWater(cx, cy, idx, 1)) {
          S.rect(ctx, cx - 2, cy - 1, 4, 2, '#3ba6a8');
        }

        // Crisp cream-white shoreline foam scallop (skipped across open confluence water!)
        const fx = Math.round((s.x - s.nx * side * (s.r - 1.5)) / 2) * 2;
        const fy = Math.round((s.y - s.ny * side * (s.r - 1.5)) / 2) * 2;
        if (!isInsideOtherWater(fx, fy, idx, 2.5)) {
          S.rect(ctx, fx - 3, fy - 1, 6, 2, P.waterFoam);
          if (i % 3 === 0) S.rect(ctx, fx - 1, fy - 1, 2, 2, P.waterSparkle);
        }

        // Stepped pixel wave-crest ripple highlight inside wide channels!
        if (s.r >= 11 && i % 2 === 0) {
          const wx = Math.round((s.x + s.nx * Math.sin(i * 1.7) * s.r * 0.35) / 2) * 2;
          const wy = Math.round((s.y + s.ny * Math.sin(i * 1.7) * s.r * 0.35) / 2) * 2;
          S.rect(ctx, wx - 4, wy, 8, 2, '#7ce6eb');
          S.rect(ctx, wx - 2, wy - 2, 4, 2, '#153e66');
        }

        // Smooth river bank cobble on shore (NEVER placed inside a forking stream!)
        if (i % 2 === 1) {
          const bx = Math.round((s.x + s.nx * side * (s.r + 4)) / 2) * 2;
          const by = Math.round((s.y + s.ny * side * (s.r + 4)) / 2) * 2;
          if (!isInsideOtherWater(bx, by, idx, 5)) {
            S.rect(ctx, bx - 3, by - 2, 6, 4, P.stoneMid);
            S.rect(ctx, bx - 2, by - 2, 4, 2, P.stoneLight);
          }
        }
      }
    }
  }

  // Paint a single standalone sinuous 16-bit waterway (convenience wrapper over unified renderer)
  function drawFlowyWaterway(ctx, pts, cfg) {
    drawUnifiedWaterways(ctx, [{ pts, cfg }]);
  }

  // ===== RICH *EASTWARD* / *SEA OF STARS* DOWNTOWN & NEIGHBORHOOD GROUND DETAIL =====
  // Breaks up flat desert sand across Downtown Moab, Civic Core, Main St, Center St & residential blocks
  // with cobblestone/sandstone paver plazas, mowed fenced yards, desert xeriscape patios, dirt alleys & corner flowerbeds!
  function drawDowntownGroundDetail(ctx) {
    // Helper: Warm 16-bit Moab sandstone cobblestone / flagstone plaza texture!
    const drawPaverBlock = (x, y, w, h, baseCol, lightCol, groutCol) => {
      S.rect(ctx, x, y, w, h, baseCol || '#e8cea0');
      // Subtle crisp sandstone paver grid (12x8 staggered blocks — pure *Eastward* town craft!)
      for (let py = y + 2; py < y + h - 4; py += 8) {
        S.rect(ctx, x + 2, py + 7, w - 4, 1, groutCol || 'rgba(138, 86, 86, 0.22)');
        const rowOff = ((py - y) / 8) % 2 === 0 ? 0 : 6;
        for (let px = x + 2 + rowOff; px < x + w - 8; px += 12) {
          if (hashInt(px, py) > 0.52) {
            S.rect(ctx, px, py, 10, 6, lightCol || '#f5dfb6');
          }
          S.rect(ctx, px + 10, py, 1, 7, groutCol || 'rgba(138, 86, 86, 0.20)');
        }
      }
      // Soft royal-plum inner border rim framing the city block cleanly
      ctx.strokeStyle = 'rgba(72, 34, 68, 0.24)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    };

    // Helper: Lush fenced Moab residential yard lawn with wooden picket fence & tiny flowerbed!
    const drawYardLot = (x, y, w, h, fenced) => {
      S.rect(ctx, x, y, w, h, '#78ba54');
      for (let ly = y + 4; ly < y + h - 4; ly += 10) {
        S.rect(ctx, x + 2, ly, w - 4, 4, '#8ed45e');
      }
      // Cool pine-teal grass shading along southern & eastern edges
      S.rect(ctx, x, y + h - 4, w, 4, '#3a7a4c');
      S.rect(ctx, x + w - 4, y, 4, h, '#3a7a4c');
      // Tiny lawn grass tufts & blossoms
      for (let ly = y + 6; ly < y + h - 6; ly += 12) {
        for (let lx = x + 6; lx < x + w - 6; lx += 14) {
          const r = hashInt(lx, ly);
          if (r > 0.65) S.rect(ctx, lx, ly, 2, 2, '#b8eb6c');
          else if (r < 0.14) S.rect(ctx, lx, ly, 2, 2, r < 0.07 ? '#ffe066' : '#ff7b8a');
        }
      }
      if (fenced) {
        ctx.strokeStyle = '#8c4e38';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
        // Subtle royal-plum fence drop shadow
        S.rect(ctx, x + 2, y + h, w, 2, 'rgba(42, 18, 54, 0.22)');
      }
    };

    // Helper: Warm red-sandstone desert xeriscape garden courtyard (stone border, gravel, stepping stones)
    const drawXeriscapeYard = (x, y, w, h) => {
      S.outlineRect(ctx, x, y, w, h, '#e3ba88', '#a36458');
      S.rect(ctx, x + 4, y + 4, w - 8, h - 8, '#edd0a2');
      // Flagstone stepping stones across xeriscape courtyard
      for (let sx = x + 10; sx < x + w - 14; sx += 14) {
        S.rect(ctx, sx, y + Math.round(h / 2) - 3, 8, 6, '#d1a484');
        S.rect(ctx, sx + 1, y + Math.round(h / 2) - 3, 5, 2, '#f7e4bc');
      }
    };

    // Helper: Satellite-Accurate Downtown Paved Asphalt Parking Lot with White Stalls, Curb Islands & Shade Trees!
    const drawDowntownParkingLot = (x, y, w, h, hasEvBay) => {
      S.outlineRect(ctx, x, y, w, h, '#69606b', '#3a2b3d'); // cool weathered Moab asphalt + plum curb!
      S.rect(ctx, x + 3, y + 3, w - 6, h - 6, '#756b75');
      // Subtle weathered asphalt speckle
      for (let py = y + 6; py < y + h - 6; py += 12) {
        for (let px = x + 6; px < x + w - 6; px += 16) {
          if (hashInt(px, py) > 0.62) S.rect(ctx, px, py, 4, 2, '#857b84');
        }
      }
      // Crisp white painted parking stall stripes along top & bottom rows!
      for (let sx = x + 16; sx < x + w - 16; sx += 16) {
        S.rect(ctx, sx, y + 5, 2, 16, '#f2ead8');
        if (h >= 72) S.rect(ctx, sx, y + h - 21, 2, 16, '#f2ead8');
      }
      // Optional EV green charging stalls & blue ADA stall
      if (hasEvBay) {
        S.rect(ctx, x + 19, y + 6, 12, 14, 'rgba(64, 184, 120, 0.35)');
        S.rect(ctx, x + 35, y + 6, 12, 14, 'rgba(64, 184, 120, 0.35)');
        S.rect(ctx, x + 51, y + 6, 12, 14, 'rgba(56, 148, 224, 0.38)');
      }
      // Central concrete parking lot median island with desert planter & shade bush!
      if (w >= 96 && h >= 68) {
        const ix = x + Math.round(w / 2) - 22;
        const iy = y + Math.round(h / 2) - 5;
        S.outlineRect(ctx, ix, iy, 44, 10, '#e3cfa6', '#543c4a');
        S.rect(ctx, ix + 4, iy + 2, 36, 6, '#52964c');
        S.rect(ctx, ix + 10, iy + 3, 6, 4, '#ffd166');
        S.rect(ctx, ix + 28, iy + 3, 6, 4, '#ff6b6b');
      }
    };

    // 1. GRAND DOWNTOWN COMMERCIAL COBBLESTONE PLAZAS (Main St & Center St core — zero plain sand!)
    drawPaverBlock(840, 575, 245, 1745, '#e6cc9e', '#f4e0b8'); // Entire Main Street commercial promenade (400 N -> 300 S)!
    drawPaverBlock(395, 1130, 900, 126, '#e5c898', '#f2dab0'); // W/E 100 North promenade!
    drawPaverBlock(395, 1495, 1365, 148, '#e6ca9c', '#f5e0b8'); // E/W Center Street promenade -> Civic Core!
    drawPaverBlock(395, 1852, 895, 122, '#e3c492', '#f0d6a8'); // W/E 100 South promenade!
    drawPaverBlock(845, 2345, 420, 420, '#e2c290', '#eed4a6'); // South Main (Brewery / Blu Pig / City Market) corridor!

    // 1b. SATELLITE-TRUE DOWNTOWN MOAB COMMERCIAL BLOCKS, BRICK COURTYARDS & PAVED PARKING COURTS!
    // (Matching real USGS/Maxar Downtown Moab satellite imagery — replacing empty grass in commercial core!)
    // Block SW of Main & Center (395..835, 1605..1875): Free Parking & EV Asphalt Plaza + Main St Commercial Rear Plaza + El Local Patio!
    drawPaverBlock(395, 1605, 440, 278, '#e3c596', '#f0d7ac');
    drawDowntownParkingLot(408, 1666, 206, 126, true); // Real satellite Downtown Free Parking & EV Asphalt Lot!
    drawPaverBlock(590, 1812, 116, 66, '#d9b082', '#ebcaa0', 'rgba(128, 62, 54, 0.25)'); // El Local brick taco courtyard!
    // Block NE of Main & Center (1085..1275, 1225..1525): Shared Downtown Commercial Rear Parking Court + Brick Bistro Alley!
    drawPaverBlock(1085, 1225, 192, 298, '#e3c596', '#f2dbae');
    drawDowntownParkingLot(1098, 1310, 116, 114, false); // Satellite-accurate Downtown Shared Rear Lot (between Post Office & Dos Más)!
    // Block SE of Main & Center (1085..1275, 1605..1880): Center St Rear Parking Court + Historic Sandstone Plaza!
    drawPaverBlock(1085, 1605, 192, 278, '#e3c596', '#f0d7ac');
    drawDowntownParkingLot(1098, 1680, 164, 86, false); // Satellite-accurate Center St Rear Parking Court!
    // Block NE of Main & 100 N (1085..1275, 875..1125): Downtown Main St Hotel & Commercial Plaza!
    drawPaverBlock(1085, 875, 192, 245, '#e4c798', '#f2dcb2');
    drawDowntownParkingLot(1100, 892, 162, 74, false);
    // Block SW of Main & 100 S (568..836, 2042..2180): Iconic Terracotta Resort Courtyard & Guest Lot cleanly SOUTH of Mill Creek & EAST of Pack Creek!
    drawPaverBlock(568, 2042, 268, 138, '#e2c494', '#f0d7ac');
    drawDowntownParkingLot(704, 2064, 120, 86, false);
    // Block SE of Main & 100 S (1085..1275, 1955..2175): Moab Courtyard Motel & Mill Creek Plaza!
    drawPaverBlock(1085, 1955, 192, 215, '#e2c494', '#f0d7ac');

    // 2. GRAND CIVIC CORE LAWN & FLAGSTONE CAMPUS (Uniting Courthouse -> Star Hall -> Center St Gym -> City Hall -> Library!)
    drawDetailedLawn(ctx, 1312, 1418, 448, 126);
    // Expanded Courthouse North Civic Park Lawn (x: 1312..1464, y: 1352..1424) framing the 7-commissioner satire diorama!
    drawDetailedLawn(ctx, 1312, 1352, 152, 74);
    drawPaverBlock(1318, 1412, 140, 18, '#e8cfa2', '#f7e5be'); // Crisp north courthouse courtyard walkway!
    // Warm flagstone civic promenade walkways connecting all 5 civic buildings along E Center St!
    drawPaverBlock(1316, 1510, 440, 32, '#edd5aa', '#faf0d4');
    [1348, 1422, 1530, 1630, 1724].forEach((cx) => {
      S.rect(ctx, cx - 10, 1488, 20, 24, '#f2ddb4');
      S.rect(ctx, cx - 8, 1490, 16, 20, '#faf0d4');
    });
    // Ornamental civic flowerbeds flanking the civic core front lawn!
    [[1384, 1522], [1474, 1522], [1580, 1522], [1676, 1522]].forEach(([fx, fy]) => {
      S.outlineRect(ctx, fx - 12, fy - 4, 24, 9, '#3d824b', '#592d34');
      S.rect(ctx, fx - 9, fy - 2, 4, 4, '#ff6b6b');
      S.rect(ctx, fx - 2, fy - 2, 4, 4, '#ffe066');
      S.rect(ctx, fx + 5, fy - 2, 4, 4, '#ff9eb8');
    });

    // 3. LUSH RESIDENTIAL BLOCK LAWNS, FENCED YARDS, XERISCAPE PATIOS & BACK ALLEYS (True Residential Blocks Only!)
    const yardZones = [
      // North Moab & 400 N -> 200 N neighborhoods
      [1015, 585, 260, 245], [1315, 585, 140, 245], [1495, 585, 160, 245], [1695, 585, 65, 245],
      [1045, 435, 635, 105],
      // NW Residential (500 W -> 100 W, Park Dr -> Care Campus Dr)
      [165, 745, 190, 440],
      // West Downtown Residential / Hotel Buffer (100 W -> Main St, 400 N -> 100 N)
      [395, 585, 440, 245], [395, 875, 440, 250],
      // East Side Residential (100 E -> 400 E, 200 N -> 100 N)
      [1315, 875, 140, 250], [1495, 875, 160, 250], [1695, 875, 65, 250],
      // East Civic North Residential (100 N -> Center St, 100 E -> 400 E — leaving Courthouse North Park 1352..1424 clear!)
      [1315, 1225, 140, 122], [1495, 1225, 160, 185], [1695, 1225, 65, 185],
      // South-West Residential (500 W -> 100 W, Center St -> 200 S)
      [165, 1595, 190, 295], [165, 1945, 190, 235],
      // South-East Residential (100 E -> 400 E, Center St -> 300 S — leaving Ballparks 1490..1662 clear!)
      [1315, 1605, 140, 240],
      [1315, 1945, 140, 235], [1495, 1945, 160, 235], [1695, 1945, 65, 235],
    ];

    yardZones.forEach(([bx, by, bw, bh]) => {
      // Packed warm alley strip slicing quietly through larger blocks
      if (bw >= 180) {
        S.rect(ctx, bx + 6, by + Math.round(bh / 2) - 5, bw - 12, 10, 'rgba(184, 134, 98, 0.34)');
      }
      // Tile organic mosaic of mowed fenced lawns & warm sandstone xeriscape yards inside each city block!
      const cols = Math.max(1, Math.floor(bw / 86));
      const rows = Math.max(1, Math.floor(bh / 82));
      const cw = Math.floor((bw - 10) / cols);
      const ch = Math.floor((bh - 10) / rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lx = bx + 6 + c * cw;
          const ly = by + 6 + r * ch;
          const hVal = hashInt(lx, ly);
          if (hVal < 0.48) {
            drawYardLot(lx + 4, ly + 4, cw - 10, ch - 10, hVal < 0.30);
          } else if (hVal < 0.78) {
            drawXeriscapeYard(lx + 4, ly + 4, cw - 10, ch - 10);
          } else {
            drawPaverBlock(lx + 4, ly + 4, cw - 10, ch - 10, '#e5c696', '#f2dbae');
          }
        }
      }
    });

    // 4. Downtown Corner Street Planters & Pocket Flowerbeds at Main St & Center St!
    [
      [918, 1162], [1002, 1162], [918, 1528], [1002, 1528],
      [918, 1602], [1002, 1602], [918, 1882], [1002, 1882],
      [1256, 1528], [1334, 1528], [412, 1528], [412, 1162],
    ].forEach(([px, py]) => {
      S.outlineRect(ctx, px - 8, py - 5, 16, 10, '#468f4d', '#592d34');
      S.rect(ctx, px - 5, py - 3, 4, 3, '#ffe066');
      S.rect(ctx, px + 1, py - 2, 4, 3, '#ff6b6b');
    });
  }

  // UNIFIED MOAB WATERWAYS: Colorado River (Moab Portal -> Moonflower -> Echo Canyon -> King's Bottom Westward Bend),
  // Mill Creek, Pack Creek, Real Southern Kane Springs Creek (USGS NHD Perennial) & Grandstaff Creek — ALL Seamless at EVERY Fork!
  function drawMoabWaterways(ctx, W, H, OX, OY) {
    const ox = OX || 0;
    const oy = OY || 0;

    // 1. Colorado River: Smooth SSW curve through Moab Portal, past Moonflower & Echo Canyon, to sharp westward bend at King's Bottom!
    const riverPts = [
      { x: W + 30, y: 42 },
      { x: 2220, y: 66 },
      { x: 1860, y: 78 },
      { x: 1620, y: 86 },
      { x: 1260, y: 112 },
      { x: 960, y: 112 },
      { x: 700, y: 114 },
      { x: 485, y: 175 }, // US-191 Bridge
      { x: 310, y: 205 },
      { x: 170, y: 285 },
      { x: 92, y: 425 },
      { x: 74, y: 740 },
      { x: 54, y: 1120 },
      { x: 76, y: 1510 },
      { x: 56, y: 1900 },  // Mill Creek confluence
      { x: -20, y: 2045 }, // Enters The Moab Portal Gorge!
      { x: -165, y: 2165 },
      { x: -340, y: 2325 }, // Opposite Moonflower Canyon & sandy mid-river gravel bars!
      { x: -485, y: 2505 }, // Flanking Echo Canyon riverfront levee!
      { x: -585, y: 2735 }, // Sweeping south along Echo Canyon / King's Bottom bench!
      { x: -610, y: 2895 }, // King's Bottom — real Kane Springs Creek confluence!
      { x: -715, y: 2965 }, // Sharp westward bend around Amasa Back Peninsula!
    ];
    ns.RIVER_POINTS = riverPts.map((p) => ({ x: p.x + ox, y: p.y + oy }));

    // 2. Mill Creek (meets Colorado River cleanly inside the river centerline at Moab Portal!)
    const creekPts = [
      { x: 2670, y: 2610 },
      { x: 2340, y: 2548 },
      { x: 2045, y: 2498 },
      { x: 1845, y: 2472 },
      { x: 1675, y: 2425 }, // S 400 E bridge
      { x: 1575, y: 2385 },
      { x: 1488, y: 2335 }, // E 300 S bridge
      { x: 1410, y: 2285 }, // S 200 E bridge
      { x: 1285, y: 2205 }, // E 200 S bridge
      { x: 1145, y: 2108 },
      { x: 1055, y: 2050 },
      { x: 960, y: 2010 },  // Main St bridge
      { x: 790, y: 2012 },  // Cleanly SOUTH of W 100 S (matching real Moab satellite imagery!)
      { x: 605, y: 2014 },
      { x: 425, y: 2002 },  // Pack Creek confluence (cleanly south of 100 W / 100 S!)
      { x: 280, y: 1988 },
      { x: 145, y: 1978 },  // S 500 W wooden road bridge!
      { x: 66, y: 1966 },
      { x: 20, y: 1962 },   // Seamless Colorado River confluence!
    ];
    ns.CREEK_POINTS = creekPts.map((p) => ({ x: p.x + ox, y: p.y + oy }));

    // 3. Pack Creek (joins Mill Creek seamlessly at (425, 2002)!)
    const packPts = [
      { x: 1855, y: 3895 },
      { x: 1795, y: 3785 },
      { x: 1745, y: 3685 },
      { x: 1655, y: 3560 },
      { x: 1585, y: 3340 },
      { x: 1515, y: 3130 },
      { x: 1445, y: 2960 },
      { x: 1410, y: 2855 },
      { x: 1350, y: 2745 },
      { x: 1235, y: 2690 },
      { x: 1125, y: 2655 },
      { x: 920, y: 2635 },
      { x: 790, y: 2492 },  // Clean perpendicular bridge crossing under Kane Creek Blvd!
      { x: 690, y: 2350 },
      { x: 572, y: 2205 },  // W 200 S bridge
      { x: 492, y: 2095 },
      { x: 425, y: 2002 },  // Seamless Mill Creek confluence!
    ];
    ns.PACK_POINTS = packPts.map((p) => ({ x: p.x + ox, y: p.y + oy }));

    // 4. Real Southern Kane Springs Creek (USGS NHD FCode 46006 — Perennial):
    // Slim, cottonwood-shaded S-curving desert stream ONLY in the southern canyon, crossed ONCE at King's Bottom!
    const kaneCreekPts = [
      { x: -350, y: 3645 },
      { x: -418, y: 3485 },
      { x: -392, y: 3330 },
      { x: -444, y: 3205 },
      { x: -424, y: 3080 },
      { x: -468, y: 2982 }, // Single rustic timber crossing where paved Kane Creek Blvd -> dirt Kane Springs Rd!
      { x: -545, y: 2936 },
      { x: -608, y: 2898 }, // Seamless confluence into westward Colorado River bend at King's Bottom!
    ];
    ns.KANE_CREEK_POINTS = kaneCreekPts.map((p) => ({ x: p.x + ox, y: p.y + oy }));

    // 5. Grandstaff Creek (flowing NW from Morning Glory Natural Bridge seamlessly into Colorado River!)
    const grandstaffPts = [
      { x: 2430, y: 610 },
      { x: 2368, y: 542 },
      { x: 2315, y: 452 },
      { x: 2255, y: 332 },
      { x: 2205, y: 215 },
      { x: 2168, y: 112 },
      { x: 2162, y: 70 }, // Seamless Colorado River confluence under UT-128!
    ];

    // Scott M. Matheson Wetlands Preserve — painted directly underneath the unified river water & banks!
    for (let y = 265; y < 1850; y += 12) {
      const nwBasin = y < 680 ? Math.sin(Math.min(1, (y - 240) / 440) * Math.PI) * 195 : 0;
      const sway = Math.round(Math.sin(y * 0.008) * 14);
      const eastX = Math.min(340, 118 + Math.round(nwBasin) + sway + Math.floor(hashInt(12, y) * 14));
      const startX = y < 380 ? Math.max(80, Math.round(280 - (y - 240) * 1.4)) : 48;
      const w = Math.max(24, eastX - startX);
      S.rect(ctx, startX, y, w, 14, P.grassMid);
      S.rect(ctx, startX + 6, y + 2, Math.max(12, w - 14), 10, P.grassBase);
      if (hashInt(4, y) > 0.48) S.rect(ctx, startX + 14, y + 3, Math.max(8, w - 30), 6, P.grassLight);
    }

    // Shallow 16-bit marsh slough ponds & wooden wildlife boardwalk inside Matheson Wetlands (NW basin)!
    const sloughPonds = [
      [185, 360, 58, 22], [235, 425, 68, 26], [155, 495, 54, 24],
      [112, 860, 26, 46], [108, 1280, 24, 52], [106, 1650, 28, 44],
    ];
    sloughPonds.forEach(([px, py, pw, ph]) => {
      S.outlineRect(ctx, px, py, pw, ph, P.waterMid, P.grassDark);
      S.rect(ctx, px + 4, py + 4, pw - 8, ph - 8, P.waterLight);
      S.rect(ctx, px + 8, py + 6, Math.max(6, pw * 0.35), 2, P.waterFoam);
    });
    S.outlineRect(ctx, 132, 524, 52, 10, '#96592d', P.outline);
    for (let bx = 136; bx < 182; bx += 6) S.rect(ctx, bx, 526, 2, 6, '#5c3218');
    S.outlineRect(ctx, 174, 468, 10, 62, '#96592d', P.outline);
    for (let by = 472; by < 528; by += 6) S.rect(ctx, 176, by, 6, 2, '#5c3218');

    // RENDER ALL 5 CONNECTED WATERWAYS IN UNIFIED LOCKSTEP PASSES (ZERO FORK SEAMS MAP-WIDE!)
    drawUnifiedWaterways(ctx, [
      {
        pts: riverPts,
        cfg: {
          steps: 560,
          baseRadius: 31,
          widthVar: 0.16,
          meanderFreq: 8,
          bankExtra: 8,
          stoneStep: 18,
          grassRadius: 43,
          riparianFromT: 0.68, // Lush riparian willow/cottonwood shore through Moab Portal -> Moonflower -> King's Bottom!
        },
      },
      {
        pts: creekPts,
        cfg: {
          steps: 420,
          baseRadius: 14,
          widthVar: 0.18,
          meanderFreq: 10,
          grassRadius: 34,
          bankExtra: 5,
          stoneStep: 18,
          flareMouth: true,
        },
      },
      {
        pts: packPts,
        cfg: {
          steps: 300,
          baseRadius: 9,
          widthVar: 0.16,
          meanderFreq: 7,
          grassRadius: 24,
          bankExtra: 4,
          stoneStep: 20,
          flareMouth: true,
        },
      },
      {
        pts: kaneCreekPts,
        cfg: {
          steps: 220,
          baseRadius: 4.8,
          widthVar: 0.14,
          meanderFreq: 7,
          grassRadius: 17,
          bankExtra: 3,
          stoneStep: 20,
          flareMouth: true,
        },
      },
      {
        pts: grandstaffPts,
        cfg: {
          steps: 150,
          baseRadius: 7,
          widthVar: 0.16,
          meanderFreq: 6,
          grassRadius: 20,
          bankExtra: 3,
          stoneStep: 20,
          flareMouth: true,
        },
      },
    ]);

    // 2 Satellite-True Sandy Mid-River Gravel Bars / Willow Islands opposite Moonflower Canyon!
    [
      { x: -248, y: 2242, rx: 22, ry: 6.5, ang: -0.74 },
      { x: -414, y: 2418, rx: 24, ry: 7, ang: -0.92 },
    ].forEach((bar) => {
      ctx.save();
      ctx.translate(bar.x, bar.y);
      ctx.rotate(bar.ang);
      ctx.fillStyle = '#593242';
      ctx.beginPath();
      ctx.ellipse(0, 0, bar.rx + 2, bar.ry + 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d8b07a';
      ctx.beginPath();
      ctx.ellipse(0, 0, bar.rx, bar.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5dfb2';
      ctx.beginPath();
      ctx.ellipse(-2, -1, bar.rx * 0.72, bar.ry * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      // Tiny river willow tufts sprouting on the sandy bar
      S.rect(ctx, -8, -2, 5, 3, '#3f8f4e');
      S.rect(ctx, -7, -3, 3, 2, '#79c44e');
      S.rect(ctx, 5, -1, 4, 3, '#2b6e4c');
      ctx.restore();
    });

    // River boulders creating rapids & white-water eddies!
    const localBoulders = [
      { x: 2420, y: 54 },
      { x: 2045, y: 72 },
      { x: 1120, y: 120 },
      { x: 640, y: 162 },
      { x: 255, y: 230 },
      { x: 66, y: 920 },
      { x: 68, y: 1680 },
      { x: -125, y: 2132 },
      { x: -348, y: 2334 },
      { x: -552, y: 2660 },
    ];
    localBoulders.forEach((rb) => {
      S.outlineRect(ctx, rb.x - 6, rb.y - 4, 12, 8, P.mesaFace, P.outline);
      S.rect(ctx, rb.x - 4, rb.y - 3, 6, 3, P.mesaTop);
    });
    ns.RIVER_BOULDERS = localBoulders.map((rb) => ({ x: rb.x + ox, y: rb.y + oy }));

    // Marsh cattails & reeds along Matheson Wetlands (strictly NORTH of Mill Creek!)
    for (let y = 340; y < 1820; y += 52) {
      const sway = Math.round(Math.sin(y * 0.008) * 12);
      const rx = (y < 600 ? 155 : 104) + sway + Math.floor(S.hash2(7, y) * 14);
      S.rect(ctx, rx, y, 2, 10, P.grassDark);
      S.rect(ctx, rx + 4, y + 2, 2, 8, P.grassDark);
      S.rect(ctx, rx, y - 2, 2, 3, '#6b3f22');
    }
  }

  function drawLionsPark(ctx) {
    // Lions Park sits cleanly on the south riverbank of Colorado River, NORTH of UT-128 (River Rd)!
    const lp = ns.LANDMARKS.lionsPark;
    drawDetailedLawn(ctx, lp.x, lp.y, lp.w, lp.h);
    // Cute stone park trailhead walkway connecting from UT-128 sidewalk into the park
    S.rect(ctx, lp.x + lp.w / 2 - 8, lp.y + lp.h - 4, 16, 10, P.sidewalk);
    S.drawPicnicTable(ctx, lp.x + 84, lp.y + 34, '#2a9d8f');
    S.drawCottonwoodTree(ctx, lp.x + 28, lp.y + 30, 0.85);
    S.drawCottonwoodTree(ctx, lp.x + lp.w - 28, lp.y + 30, 0.85);

    // Lions Park Transit Hub Pull-Off Bay & Bus Stop Shelter (cleanly between Lions Park, River Pathway & UT-128!)
    S.outlineRect(ctx, 730, 182, 46, 20, '#6b6661', '#382a24');
    S.rect(ctx, 732, 184, 42, 16, '#7c7670');
    S.rect(ctx, 734, 186, 38, 1, '#e8d7b0');
    S.rect(ctx, 734, 197, 38, 1, '#e8d7b0');
    // Mini teal-and-cream bus stop shelter bench + signpost on NW edge of pull-off
    S.outlineRect(ctx, 731, 173, 18, 8, '#2a8c8f', '#2b1810');
    S.rect(ctx, 733, 175, 14, 3, '#f5ebd1');
    S.rect(ctx, 755, 172, 2, 10, '#4a4f59');
    S.outlineRect(ctx, 751, 169, 10, 5, '#df643a', '#2b1810');
    S.rect(ctx, 753, 171, 6, 1, '#fff8e1');
  }

  // Sparkling 16-Bit Ken's Lake Reservoir, Seamless Faux Falls Stream & BLM Campground at South End of Map!
  function drawKensLakeAndFauxFalls(ctx, OX, OY) {
    const ox = OX || 0;
    const oy = OY || 0;
    const cx = 1665;
    const cy = 4235;
    const fx = 1772;
    const fy = 4035;

    const meadowDiscs = [
      [1600, 4210, 62], [1665, 4195, 70], [1728, 4212, 64],
      [1608, 4266, 62], [1672, 4276, 70], [1732, 4262, 60],
    ];
    const waterDiscs = [
      [1606, 4215, 48], [1665, 4204, 56], [1724, 4218, 50],
      [1614, 4260, 48], [1670, 4266, 56], [1726, 4256, 46],
    ];
    // Faux Falls stream enters cleanly into the NE water cove of Ken's Lake (unified multi-pass = ZERO inlet seam!)
    const fauxStream = sampleWaterway([
      { x: fx, y: fy + 28 },
      { x: fx - 12, y: fy + 76 },
      { x: fx - 26, y: fy + 114 },
      { x: 1732, y: 4180 },
      { x: 1718, y: 4208 },
    ], {
      steps: 90,
      baseRadius: 7,
      widthVar: 0.14,
      meanderFreq: 5,
      grassRadius: 18,
      bankExtra: 3,
      flareMouth: true,
    });

    // PASS 0: Unified riparian grass meadow for Ken's Lake + Faux Falls plunge pool + stream!
    meadowDiscs.forEach(([x, y, r]) => stampPixelDisc(ctx, x, y, r + 14, P.grassMid));
    for (const s of fauxStream.samples) stampPixelDisc(ctx, s.x, s.y, 18 * (0.94 + Math.sin(s.t * 23) * 0.1), P.grassMid);
    stampPixelDisc(ctx, fx, fy + 26, 22, P.grassMid);
    meadowDiscs.forEach(([x, y, r]) => stampPixelDisc(ctx, x, y, r + 6, P.grassBase));
    for (const s of fauxStream.samples) stampPixelDisc(ctx, s.x, s.y, 14, P.grassBase);
    stampPixelDisc(ctx, fx, fy + 26, 19, P.grassBase);
    for (const s of fauxStream.samples) stampPixelDisc(ctx, s.x, s.y, 10, P.grassLight);

    // PASS 1: Unified sandy shore & bank for Ken's Lake + Faux Falls stream!
    meadowDiscs.forEach(([x, y, r]) => stampPixelDisc(ctx, x, y, r, P.waterBank));
    for (const s of fauxStream.samples) stampPixelDisc(ctx, s.x, s.y, s.r + 3.5, '#f2d9aa');
    for (const s of fauxStream.samples) stampPixelDisc(ctx, s.x, s.y, s.r + 2.2, P.waterBank);

    // PASS 2: Unified dark wet waterline rim for Ken's Lake + Faux Falls plunge pool + stream!
    waterDiscs.forEach(([x, y, r]) => stampPixelDisc(ctx, x, y, r + 3, '#593242'));
    for (const s of fauxStream.samples) stampPixelDisc(ctx, s.x, s.y, s.r + 1.5, '#593242');
    stampPixelDisc(ctx, fx, fy + 26, 16, '#593242');

    // PASS 3-6: Unified water passes (aqua shelf -> turquoise -> cerulean -> deep core) — 100% seamless inlet!
    waterDiscs.forEach(([x, y, r]) => stampPixelDisc(ctx, x, y, r + 0.5, '#6cded8'));
    for (const s of fauxStream.samples) stampPixelDisc(ctx, s.x, s.y, s.r + 0.5, '#6cded8');
    waterDiscs.forEach(([x, y, r]) => stampPixelDisc(ctx, x, y, r, P.waterLight));
    for (const s of fauxStream.samples) stampPixelDisc(ctx, s.x, s.y, s.r * 0.86, P.waterLight);
    stampPixelDisc(ctx, fx, fy + 26, 14, P.waterLight);
    waterDiscs.forEach(([x, y, r]) => stampPixelDisc(ctx, x, y, r * 0.84, P.waterMid));
    for (const s of fauxStream.samples) stampPixelDisc(ctx, s.x, s.y, s.r * 0.72, P.waterMid);
    stampPixelDisc(ctx, fx, fy + 26, 9, P.waterMid);
    // Smooth unified deep cerulean-indigo reservoir core + stream thalweg!
    [
      [1632, 4236, 42], [1666, 4236, 48], [1702, 4236, 42],
    ].forEach(([x, y, r]) => stampPixelDisc(ctx, x, y, r, P.waterDeep));
    for (const s of fauxStream.samples) stampPixelDisc(ctx, s.x, s.y, s.r * 0.44, P.waterDeep);
    // Crisp *Sea of Stars* dappled surface ripples across the reservoir!
    [[1618, 4202, 16], [1686, 4196, 18], [1642, 4232, 22], [1694, 4254, 16], [1614, 4268, 14]].forEach(([rx, ry, rw]) => {
      S.rect(ctx, rx, ry, rw, 2, P.waterLight);
      S.rect(ctx, rx + 4, ry - 2, Math.max(4, rw - 10), 2, P.waterFoam);
    });

    // Earthen western reservoir dam embankment
    S.outlineRect(ctx, 1554, 4178, 14, 118, '#b58d58', '#6e4e2d');
    for (let dy = 4184; dy < 4292; dy += 10) {
      S.rect(ctx, 1557, dy, 8, 4, '#d9b478');
    }
    // North sandy shoreline beach + wooden kayak launch dock
    S.rect(ctx, 1600, 4148, 114, 15, '#f2daab');
    S.rect(ctx, 1608, 4151, 98, 8, '#f7e6c4');
    S.outlineRect(ctx, 1662, 4158, 18, 22, '#96592d', P.outline);
    for (let dy = 4162; dy < 4178; dy += 5) S.rect(ctx, 1664, dy, 14, 2, '#5c3218');
    S.rect(ctx, 1661, 4176, 4, 4, '#4a2514');
    S.rect(ctx, 1677, 4176, 4, 4, '#4a2514');

    [
      [1586, 4296], [1620, 4312], [1710, 4308], [1762, 4282],
      [1768, 4242], [1762, 4202], [1720, 4154],
    ].forEach(([rx, ry]) => {
      S.rect(ctx, rx, ry, 2, 10, P.grassDark);
      S.rect(ctx, rx + 4, ry + 2, 2, 8, P.grassDark);
      S.rect(ctx, rx, ry - 2, 2, 3, '#6b3f22');
    });

    // Faux Falls (Sheley Tunnel Waterfall) sandstone cliff & foaming spout cleanly on top of the plunge pool!
    drawSculptedMesa(ctx, fx - 26, fy - 42, 88, 36, 30, { shadowX: -6, shadowY: 10, noTrees: true });
    S.outlineRect(ctx, fx - 8, fy - 18, 18, 12, '#2b160c', P.outline);
    S.rect(ctx, fx - 7, fy - 10, 16, 30, P.waterLight);
    S.rect(ctx, fx - 4, fy - 10, 10, 30, '#e3fbff');

    // Ken's Lake BLM Campground pad perched just north of Ken's Lake Rd (matches real UGRC GIS!)
    S.outlineRect(ctx, 1544, 4050, 104, 42, '#d9ba86', '#8f623d');
    S.rect(ctx, 1550, 4056, 92, 30, '#e8cfa0');
    S.drawPicnicTable(ctx, 1572, 4072, '#2a9d8f');
    S.drawPicnicTable(ctx, 1620, 4072, '#e06a41');
    [[1556, 4058, '#e63946'], [1596, 4058, '#3b9ab0'], [1632, 4060, '#f0b429']].forEach(([tx, ty, col]) => {
      S.outlineRect(ctx, tx, ty, 12, 9, col, P.outline);
      S.rect(ctx, tx + 4, ty + 3, 4, 6, '#3b1f12');
    });

    ns.KENS_LAKE = { cx: cx + ox, cy: cy + oy, rx: 100, ry: 64 };
    ns.FAUX_FALLS = { x: fx + ox, y: fy + oy };
  }

  // Fine 16-bit pixel grass texture filler (delicate grass blades, clover & tiny flowers — no giant blocky squares!)
  function drawDetailedLawn(ctx, x, y, w, h) {
    S.outlineRect(ctx, x, y, w, h, P.grassBase, P.grassDark);
    // Soft sun-dappled mowed lawn stripes (4px subtle texture)
    for (let ly = y + 4; ly < y + h - 4; ly += 12) {
      S.rect(ctx, x + 3, ly, w - 6, 6, P.grassLight);
    }
    // Delicate 2px pixel grass tufts & clover dots
    for (let ly = y + 6; ly < y + h - 8; ly += 10) {
      for (let lx = x + 6; lx < x + w - 8; lx += 12) {
        const r = hashInt(lx, ly);
        if (r > 0.55) {
          S.rect(ctx, lx, ly, 2, 3, P.grassDark);
          S.rect(ctx, lx + 2, ly + 1, 2, 2, P.grassBright);
        } else if (r < 0.12) {
          S.rect(ctx, lx, ly, 2, 2, '#fff5b8'); // tiny white/yellow lawn daisy
        }
      }
    }
  }

  function drawParks(ctx) {
    // 1. Swanny City Park (fine pixel grass blades, flowerbeds, gazebo & benches!)
    const sp = ns.LANDMARKS.swannyPark;
    drawDetailedLawn(ctx, sp.x, sp.y, sp.w, sp.h);
    // Sandstone cobblestone paths
    S.rect(ctx, sp.x + sp.w / 2 - 8, sp.y + 6, 16, sp.h - 12, P.sidewalkBrick);
    S.rect(ctx, sp.x + sp.w / 2 - 6, sp.y + 6, 12, sp.h - 12, P.sidewalkLight);
    S.rect(ctx, sp.x + 6, sp.y + sp.h / 2 - 8, sp.w - 12, 16, P.sidewalkBrick);
    S.rect(ctx, sp.x + 6, sp.y + sp.h / 2 - 6, sp.w - 12, 12, P.sidewalkLight);
    // Shingled wooden park gazebo
    S.outlineRect(ctx, sp.x + sp.w / 2 - 18, sp.y + sp.h / 2 - 14, 36, 24, '#cf8c4e', P.outline);
    S.outlineRect(ctx, sp.x + sp.w / 2 - 22, sp.y + sp.h / 2 - 22, 44, 12, '#8c3c27', P.outline);
    S.rect(ctx, sp.x + sp.w / 2 - 18, sp.y + sp.h / 2 - 20, 36, 3, '#b8573d');
    // Colorful pixel flowerbeds!
    [[sp.x + 18, sp.y + 84], [sp.x + 18, sp.y + 98]].forEach(([fx, fy]) => {
      S.rect(ctx, fx, fy, 26, 6, P.grassDark);
      for (let i = 0; i < 4; i++) {
        S.rect(ctx, fx + 3 + i * 6, fy + 1, 3, 3, i % 2 === 0 ? '#f25c54' : '#ffd166');
      }
    });
    S.drawCottonwoodTree(ctx, sp.x + 30, sp.y + 34, 0.9);
    S.drawCottonwoodTree(ctx, sp.x + sp.w - 30, sp.y + 36, 0.9);
    S.drawPicnicTable(ctx, sp.x + sp.w - 34, sp.y + sp.h - 32, '#e06a41');
    drawWoodenSign(ctx, sp.x + sp.w / 2, sp.y + sp.h - 14, sp.name);

    // 2. Center Street Ballparks — TRUE Moab Square 4-Field Cloverleaf Baseball Complex!
    const bp = ns.LANDMARKS.ballparks;
    const cx = bp.x + bp.w / 2;
    const cy = bp.y + bp.h / 2;

    // North & south shade strips + neat ballpark parking area off E Center St
    S.outlineRect(ctx, bp.x + 12, bp.y - 46, bp.w - 24, 34, '#b8aa96', '#6b5c4b');
    for (let px = bp.x + 26; px < bp.x + bp.w - 26; px += 18) {
      S.rect(ctx, px, bp.y - 44, 2, 14, '#ede2cc');
    }
    S.drawPixelVehicle(ctx, bp.x + 42, bp.y - 34, '#3b9ab0', true, 1);
    S.drawPixelVehicle(ctx, bp.x + 96, bp.y - 34, '#d9483b', true, 1);
    S.drawPixelVehicle(ctx, bp.x + 132, bp.y - 34, '#f0b429', true, 1);
    S.drawCottonwoodTree(ctx, bp.x + 24, bp.y + bp.h + 24, 0.85);
    S.drawCottonwoodTree(ctx, bp.x + bp.w - 24, bp.y + bp.h + 24, 0.85);
    S.drawPicnicTable(ctx, cx, bp.y + bp.h + 28, '#2a9d8f');

    // Outer square complex turf & dark chain-link fence border
    ctx.fillStyle = 'rgba(43, 22, 12, 0.22)';
    ctx.fillRect(bp.x + 3, bp.y + 4, bp.w, bp.h);
    S.outlineRect(ctx, bp.x, bp.y, bp.w, bp.h, P.grassBase, P.grassDark);
    for (let ly = bp.y + 4; ly < bp.y + bp.h - 4; ly += 10) {
      S.rect(ctx, bp.x + 3, ly, bp.w - 6, 5, P.grassLight);
    }

    // Cross sandstone pedestrian walkways separating the 4 fields
    S.rect(ctx, cx - 7, bp.y + 4, 14, bp.h - 8, P.sidewalk);
    S.rect(ctx, bp.x + 4, cy - 7, bp.w - 8, 14, P.sidewalk);
    S.rect(ctx, cx - 5, bp.y + 4, 10, bp.h - 8, P.sidewalkLight);
    S.rect(ctx, bp.x + 4, cy - 5, bp.w - 8, 10, P.sidewalkLight);

    // 4 Symmetrical Cloverleaf Baseball Diamonds (NW, NE, SW, SE quadrants facing central hub!)
    const quadrants = [
      { qx: -1, qy: -1 },
      { qx: 1, qy: -1 },
      { qx: -1, qy: 1 },
      { qx: 1, qy: 1 },
    ];
    quadrants.forEach(({ qx, qy }) => {
      // Home plate near the inner hub corner, outfield fanning toward outer corner
      const hx = cx + qx * 20;
      const hy = cy + qy * 20;
      const infieldR = 35;
      const outfieldR = 62;
      const startAngle =
        qx === 1 && qy === 1 ? 0 :
        qx === -1 && qy === 1 ? Math.PI / 2 :
        qx === -1 && qy === -1 ? Math.PI :
        1.5 * Math.PI;
      const endAngle = startAngle + Math.PI / 2;

      // Outfield warning track & dark green outfield fence arc
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.arc(hx, hy, outfieldR, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = '#539142';
      ctx.fill();
      ctx.strokeStyle = '#2d5728';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Clay warning track rim along outfield fence
      ctx.beginPath();
      ctx.arc(hx, hy, outfieldR - 3, startAngle + 0.06, endAngle - 0.06);
      ctx.strokeStyle = '#cfa06e';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Tan infield dirt wedge
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.arc(hx, hy, infieldR, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = '#d9a46c';
      ctx.fill();

      // Inner emerald grass infield diamond
      const mx = hx + qx * 16;
      const my = hy + qy * 16;
      ctx.fillStyle = P.grassLight;
      ctx.beginPath();
      ctx.moveTo(hx + qx * 7, hy + qy * 7);
      ctx.lineTo(hx + qx * 25, hy + qy * 7);
      ctx.lineTo(hx + qx * 25, hy + qy * 25);
      ctx.lineTo(hx + qx * 7, hy + qy * 25);
      ctx.closePath();
      ctx.fill();

      // Crisp white chalk foul lines
      ctx.strokeStyle = 'rgba(255, 252, 240, 0.88)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + qx * outfieldR, hy);
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx, hy + qy * outfieldR);
      ctx.stroke();

      // Pitcher's mound + 4 crisp white bases (home, 1st, 2nd, 3rd)
      S.rect(ctx, mx - 2, my - 2, 5, 5, '#d9a46c');
      S.rect(ctx, mx - 1, my - 1, 3, 2, '#fffaf0');
      S.rect(ctx, hx - 2, hy - 2, 4, 4, '#ffffff');
      S.rect(ctx, hx + qx * 24 - 2, hy + qy * 4 - 2, 4, 4, '#ffffff');
      S.rect(ctx, hx + qx * 4 - 2, hy + qy * 24 - 2, 4, 4, '#ffffff');
      S.rect(ctx, hx + qx * 25 - 2, hy + qy * 25 - 2, 4, 4, '#ffffff');

      // Tiny team dugout roofs along foul lines
      S.rect(ctx, hx + qx * 11 - 4, hy - qy * 4 - 2, 8, 4, '#47657d');
      S.rect(ctx, hx - qx * 4 - 2, hy + qy * 11 - 4, 4, 8, '#47657d');
      ctx.restore();
    });

    // Central Square Concession Stand & Announcer Hub linking all 4 fields!
    S.outlineRect(ctx, cx - 14, cy - 14, 28, 28, '#c97b4b', P.outline);
    S.rect(ctx, cx - 11, cy - 11, 22, 10, '#8c3c27');
    S.rect(ctx, cx - 9, cy - 9, 18, 3, '#b8573d');
    S.rect(ctx, cx - 5, cy + 2, 10, 6, '#fff4d6');

    // 3. Moab Golf Club, Spanish Valley Pastures, Old Spanish Trail Rodeo Ring & Hospital Helipad!
    // Moab Golf Club fairways & pond on the east side of Spanish Valley Dr
    S.outlineRect(ctx, 1656, 3075, 118, 195, P.grassBase, P.grassDark);
    for (let gy = 3082; gy < 3262; gy += 12) {
      S.rect(ctx, 1660, gy, 110, 6, P.grassLight);
    }
    S.outlineRect(ctx, 1676, 3102, 74, 42, P.grassBright, P.grassMid);
    S.rect(ctx, 1732, 3120, 2, 14, '#ffffff');
    S.rect(ctx, 1734, 3120, 7, 5, '#e63946');
    S.outlineRect(ctx, 1672, 3158, 28, 18, '#f0d8a8', '#c49f68');
    S.outlineRect(ctx, 1708, 3172, 44, 28, P.waterMid, P.grassDark);
    S.rect(ctx, 1714, 3178, 32, 16, P.waterLight);
    S.drawCottonwoodTree(ctx, 1674, 3228, 0.85);
    S.drawCottonwoodTree(ctx, 1752, 3222, 0.85);

    // Outdoor Rodeo Arena Corral cleanly south of Old Spanish Trail Arena (clear of Pack Creek!)
    S.outlineRect(ctx, 1498, 3538, 86, 52, '#d9a46c', '#7a4a24');
    S.rect(ctx, 1504, 3544, 74, 40, '#e3b682');
    for (let fx = 1502; fx <= 1580; fx += 12) {
      S.rect(ctx, fx, 3538, 2, 4, '#fff4d6');
      S.rect(ctx, fx, 3586, 2, 4, '#fff4d6');
    }

    // Green Spanish Valley Ranch Pastures (west of US-191 South) with crisp cedar split-rail fences!
    drawDetailedLawn(ctx, 1135, 3315, 138, 102);
    ctx.strokeStyle = '#8f5932';
    ctx.lineWidth = 3;
    ctx.strokeRect(1135, 3315, 138, 102);
    drawDetailedLawn(ctx, 1185, 3475, 155, 105);
    ctx.strokeRect(1185, 3475, 155, 105);
    // Cute red Spanish Valley ranch barn!
    S.outlineRect(ctx, 1152, 3330, 32, 22, '#b83b2c', P.outline);
    S.outlineRect(ctx, 1149, 3322, 38, 10, '#5c261c', P.outline);
    S.rect(ctx, 1163, 3338, 10, 12, '#f5e8cc');

    // Tiny grazing brown & white horses inside the Arena Corral AND Spanish Valley green pastures!
    [[1522, 3560, '#6e3d20'], [1554, 3566, '#f2e8d5'], [1208, 3366, '#8c4c27'], [1238, 3384, '#f2e8d5'], [1252, 3525, '#6e3d20']].forEach(([hx, hy, col]) => {
      S.rect(ctx, hx, hy, 8, 5, col);
      S.rect(ctx, hx + 7, hy - 3, 3, 4, col);
      S.rect(ctx, hx + 1, hy + 5, 2, 3, '#3b1f12');
      S.rect(ctx, hx + 5, hy + 5, 2, 3, '#3b1f12');
    });

    // Moab Regional Hospital Northeast Helipad (painted 'H' circle on Care Campus!)
    const hpx = 314;
    const hpy = 1278;
    S.outlineRect(ctx, hpx - 20, hpy - 16, 40, 32, '#919aa3', '#49525c');
    ctx.save();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(hpx, hpy, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    S.rect(ctx, hpx - 5, hpy - 6, 3, 12, '#ffffff');
    S.rect(ctx, hpx + 2, hpy - 6, 3, 12, '#ffffff');
    S.rect(ctx, hpx - 3, hpy - 1, 6, 3, '#ffffff');

    // 4. SATELLITE-VERIFIED MOAB LANDMARKS FILLING OPEN VALLEY BLOCKS!
    // 4a. Grand County High School & Red Devils Football Field + Clay Oval Track (608 S 400 E, between 100 E & 400 E!)
    const hsX = 1358;
    const hsY = 2450;
    const hsW = 270;
    const hsH = 194;
    drawDetailedLawn(ctx, hsX, hsY, hsW, hsH);
    // Main High School terracotta-brick campus wing (south-west side)
    S.outlineRect(ctx, hsX + 12, hsY + 132, 108, 46, '#c46c47', P.outline);
    S.rect(ctx, hsX + 16, hsY + 136, 100, 12, '#7d3a24');
    S.rect(ctx, hsX + 16, hsY + 148, 100, 26, '#e3be96');
    for (let wx = hsX + 24; wx < hsX + 110; wx += 16) {
      S.rect(ctx, wx, hsY + 154, 10, 8, '#7fb8d4');
    }
    // Red clay 400m oval running track + crisp green Red Devils football field!
    ctx.save();
    const fx = hsX + 166;
    const fy = hsY + 72;
    ctx.fillStyle = '#b84b39';
    ctx.strokeStyle = '#6e281d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(fx, fy, 92, 54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // White oval lane stripe
    ctx.strokeStyle = 'rgba(255, 248, 232, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(fx, fy, 84, 46, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Emerald football turf inside the track!
    S.outlineRect(ctx, fx - 60, fy - 28, 120, 56, '#4c9442', '#2b5927');
    // Alternating mowed turf stripes + yard lines + Red Devils end zones!
    for (let sx = fx - 50; sx < fx + 50; sx += 20) {
      S.rect(ctx, sx, fy - 26, 10, 52, '#5ca84e');
    }
    S.rect(ctx, fx - 58, fy - 26, 10, 52, '#c83e2b');
    S.rect(ctx, fx + 48, fy - 26, 10, 52, '#c83e2b');
    for (let sx = fx - 48; sx <= fx + 48; sx += 16) {
      S.rect(ctx, sx, fy - 26, 1, 52, 'rgba(255, 252, 240, 0.85)');
    }
    // Midfield emblem + yellow goalposts
    S.rect(ctx, fx - 4, fy - 4, 8, 8, '#c83e2b');
    S.rect(ctx, fx - 2, fy - 2, 4, 4, '#ffd166');
    S.rect(ctx, fx - 57, fy - 7, 2, 14, '#ffd166');
    S.rect(ctx, fx + 55, fy - 7, 2, 14, '#ffd166');
    // Home bleachers along south side of track
    S.outlineRect(ctx, fx - 42, fy + 58, 84, 16, '#8f9ba6', P.outline);
    S.rect(ctx, fx - 38, fy + 62, 76, 3, '#c8d2db');
    S.rect(ctx, fx - 38, fy + 68, 76, 3, '#c8d2db');
    ctx.restore();
    S.drawCottonwoodTree(ctx, hsX + 32, hsY + 42, 0.82);
    S.drawCottonwoodTree(ctx, hsX + 34, hsY + 102, 0.78);
    drawWoodenSign(ctx, hsX + hsW / 2, hsY + hsH - 4, 'GRAND COUNTY HIGH SCHOOL');

    // 4b. Rotary Park (680 S Mill Creek Dr — shaded cottonwood park, music chimes & playground!)
    const rpX = 1692;
    const rpY = 2536;
    const rpW = 86;
    const rpH = 88;
    drawDetailedLawn(ctx, rpX, rpY, rpW, rpH);
    // Shaded picnic pavilion + playground sandbox + xylophone chimes
    S.outlineRect(ctx, rpX + 10, rpY + 14, 32, 22, '#9e5c32', P.outline);
    S.rect(ctx, rpX + 13, rpY + 17, 26, 7, '#c47b47');
    S.outlineRect(ctx, rpX + 48, rpY + 18, 28, 24, '#e6c896', '#9e7a48');
    S.rect(ctx, rpX + 54, rpY + 22, 6, 12, '#e63946'); // bright red playground slide!
    S.rect(ctx, rpX + 64, rpY + 26, 8, 5, '#ffd166');
    S.drawCottonwoodTree(ctx, rpX + 20, rpY + 62, 0.78);
    S.drawCottonwoodTree(ctx, rpX + 68, rpY + 64, 0.78);
    drawWoodenSign(ctx, rpX + rpW / 2 + 4, rpY + rpH - 4, 'ROTARY PARK');

    // 4c. Helen M. Knight Elementary School & Playfield (505 N Mivida Dr, north of W 400 N!)
    const hmX = 424;
    const hmY = 448;
    const hmW = 136;
    const hmH = 74;
    drawDetailedLawn(ctx, hmX, hmY, hmW, hmH);
    // School building (west wing) + playground basketball court (east)
    S.outlineRect(ctx, hmX + 10, hmY + 12, 64, 42, '#d9b88c', P.outline);
    S.rect(ctx, hmX + 12, hmY + 14, 60, 12, '#4d7c9e');
    S.rect(ctx, hmX + 14, hmY + 16, 56, 3, '#72a4c7');
    for (let wx = hmX + 18; wx < hmX + 66; wx += 14) {
      S.rect(ctx, wx, hmY + 32, 8, 7, '#8ec6e6');
    }
    // Outdoor blacktop basketball court
    S.outlineRect(ctx, hmX + 82, hmY + 16, 44, 30, '#787e85', '#42474d');
    S.rect(ctx, hmX + 103, hmY + 17, 2, 28, '#f5ecd4');
    S.rect(ctx, hmX + 84, hmY + 26, 6, 10, '#e06a41');
    S.rect(ctx, hmX + 118, hmY + 26, 6, 10, '#e06a41');
    S.drawCottonwoodTree(ctx, hmX + 118, hmY + 58, 0.72);
    drawWoodenSign(ctx, hmX + hmW / 2, hmY + hmH - 3, 'H.M.K. ELEMENTARY');

    // 4d. Grand Valley Cemetery (2651 Spanish Valley Dr — peaceful green lawn, stone gate & cypress rows!)
    const cmX = 1656;
    const cmY = 2925;
    const cmW = 104;
    const cmH = 112;
    drawDetailedLawn(ctx, cmX, cmY, cmW, cmH);
    // Neat sandstone walking path & tidy rows of little pixel headstones
    S.rect(ctx, cmX + cmW / 2 - 4, cmY + 4, 8, cmH - 8, P.sidewalk);
    for (let gy = cmY + 14; gy < cmY + cmH - 18; gy += 16) {
      for (let gx = cmX + 12; gx < cmX + cmW - 14; gx += 16) {
        if (Math.abs(gx - (cmX + cmW / 2)) < 10) continue;
        S.rect(ctx, gx, gy, 5, 6, '#d9d4c7');
        S.rect(ctx, gx, gy + 5, 5, 2, '#8c8678');
      }
    }
    S.drawCottonwoodTree(ctx, cmX + 18, cmY + 22, 0.72);
    S.drawCottonwoodTree(ctx, cmX + cmW - 18, cmY + 24, 0.72);
    drawWoodenSign(ctx, cmX + cmW / 2, cmY + cmH - 4, 'VALLEY CEMETERY');

    drawWoodenSign(ctx, cx, bp.y + bp.h + 4, 'CENTER ST BALLPARKS');
  }

  // Helper to stroke a smooth rounded spline or polyline path
  function traceRoadPath(ctx, pts, smooth) {
    ctx.beginPath();
    if (!smooth || pts.length < 3) {
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      return;
    }
    const steps = pts.length * 14;
    for (let i = 0; i <= steps; i++) {
      const p = sampleSpline(pts, i / steps);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
  }

  // ===== REAL USGS 3DEP DEM-SLOPED 2.5D ROAD ENGINE =====
  // Samples real USGS 3DEP Bare-Earth elevation & slope (ns.DemElevation) along every highway & canyon road so roads
  // physically slope, carve uphill rock-cuts, drop downhill sandstone retaining walls, sprout cliffside guardrails,
  // catch directional NW-sun hillshading across the asphalt, and display uphill climbing chevrons & grade markers!
  function sampleRoadDense(pts, smooth, stepPx) {
    const raw = [];
    if (!smooth || pts.length < 3) {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const n = Math.max(1, Math.ceil(len / stepPx));
        const tx = (b.x - a.x) / len;
        const ty = (b.y - a.y) / len;
        for (let k = 0; k < n; k++) {
          const u = k / n;
          raw.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, tx, ty, nx: -ty, ny: tx });
        }
      }
      const last = pts[pts.length - 1];
      const prev = raw[raw.length - 1] || { tx: 1, ty: 0, nx: 0, ny: 1 };
      raw.push({ x: last.x, y: last.y, tx: prev.tx, ty: prev.ty, nx: prev.nx, ny: prev.ny });
    } else {
      let approxLen = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        approxLen += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      }
      const n = Math.max(12, Math.ceil(approxLen / stepPx));
      for (let i = 0; i <= n; i++) {
        raw.push(sampleSpline(pts, i / n));
      }
    }
    let dist = 0;
    for (let i = 0; i < raw.length; i++) {
      if (i > 0) dist += Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
      raw[i].dist = dist;
    }
    return raw;
  }

  function isBridgeOrFlatDowntown(lx, ly, oy) {
    if (oy > 0) {
      // Flat Downtown Moab city street grid (keep downtown curbs 100% level & crisp!)
      if (lx >= 230 && lx <= 1698 && ly >= 545 && ly <= 2365) return true;
      // Colorado River US-191 steel girder bridge deck
      if (lx >= 440 && lx <= 530 && ly >= 110 && ly <= 240) return true;
      // Mill Creek & Pack Creek wooden bridge spans
      if (Math.abs(lx - 1488) < 28 && Math.abs(ly - 2335) < 24) return true;
      if (Math.abs(lx - 1675) < 26 && Math.abs(ly - 2425) < 28) return true;
    } else {
      // Skip river seam at very bottom of Arches US-191
      if (ly > 1445) return true;
    }
    return false;
  }

  function isValleyFloorRoadPoint(rd, lx, ly, oy) {
    if (rd.demMode === 'valley') return true;
    // Flat Arches Entrance -> Visitor Center basin (Photo 3!) stays recessed on the valley floor until the Moab Fault Switchbacks begin at x >= 736!
    if (oy === 0 && rd.archesScenic && lx < 736 && ly > 1335) return true;
    return false;
  }

  // PASS A (Pre-Road): Smooth Connected 2.5D Terraced Sandstone Retaining-Wall Ribbons & Uphill Carved Rock-Cut Banks!
  function drawDemRoadFoundations(ctx, roadSpecs, ox, oy) {
    const dem = ns.DemElevation;
    if (!dem) return;
    ctx.save();
    for (const rd of roadSpecs) {
      if (rd.noDemSlope || rd.demMode === 'valley') continue;
      const samples = sampleRoadDense(rd.pts, rd.smooth, 6);
      const halfSpan = rd.w / 2 + (rd.walk || 3) + 1;
      const wallPts = [];

      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        if (isBridgeOrFlatDowntown(s.x, s.y, oy) || isValleyFloorRoadPoint(rd, s.x, s.y, oy)) {
          wallPts.push(null);
          continue;
        }
        const info = dem.sampleSlope(s.x + ox, s.y + oy, 20);
        if (info.slopeMag < 0.32) {
          wallPts.push(null);
          continue;
        }

        const cross = info.dzdx * s.nx + info.dzdy * s.ny;
        const along = info.dzdx * s.tx + info.dzdy * s.ty;
        const absCross = Math.abs(cross);
        const absAlong = Math.abs(along);

        // Record smooth connected downhill retaining-wall anchor & drop height!
        if (absCross >= 0.30 || absAlong >= 0.40) {
          let dnX = 0;
          let dnY = 1;
          if (absCross >= 0.30) {
            const dnSign = cross > 0 ? -1 : 1;
            dnX = s.nx * dnSign;
            dnY = s.ny * dnSign;
          } else {
            dnX = s.ny >= 0 ? s.nx : -s.nx;
            dnY = Math.abs(s.ny);
          }
          const topX = s.x + dnX * (halfSpan - 2);
          const topY = s.y + dnY * (halfSpan - 2);
          const wallH = Math.min(22, Math.max(5, info.slopeMag * 4.5));
          const botX = topX + dnX * Math.min(8, wallH * 0.36);
          const botY = topY + Math.max(5, wallH * 0.78 + Math.max(0, dnY) * wallH * 0.34);
          wallPts.push({ topX, topY, botX, botY, wallH, dnX, dnY, crossSign: cross >= 0 ? 1 : -1 });
        } else {
          wallPts.push(null);
        }

        // 2. UPHILL CARVED RED-ROCK ROAD-CUT SHADOW & BLUFF DITCH (road physically biting INTO the hillside!)
        if (absCross >= 0.44) {
          const upSign = cross > 0 ? 1 : -1;
          const ux = s.x + s.nx * upSign * (halfSpan + 2);
          const uy = s.y + s.ny * upSign * (halfSpan + 2);
          const cutW = Math.min(12, Math.max(5, Math.round(absCross * 2.9)));
          ctx.fillStyle = 'rgba(46, 18, 52, 0.40)';
          ctx.fillRect(Math.round(ux - cutW / 2), Math.round(uy - cutW / 2), cutW, cutW);
          if (i % 2 === 0) {
            ctx.fillStyle = '#873a36';
            ctx.fillRect(Math.round(ux - 2), Math.round(uy - 2), 5, 3);
          }
        }
      }

      // Render smooth connected quadrilateral sandstone retaining-wall ribbons (pure *Octopath II* / *Sea of Stars* 2.5D relief!)
      for (let i = 1; i < wallPts.length; i++) {
        const a = wallPts[i - 1];
        const b = wallPts[i];
        if (!a || !b || a.crossSign !== b.crossSign || Math.hypot(b.topX - a.topX, b.topY - a.topY) > 18) continue;

        // Layer 1: Soft cool royal-plum cast embankment shadow spilling downslope!
        ctx.fillStyle = 'rgba(40, 16, 52, 0.30)';
        ctx.beginPath();
        ctx.moveTo(a.botX, a.botY - 1);
        ctx.lineTo(b.botX, b.botY - 1);
        ctx.lineTo(b.botX + b.dnX * 4 + 2, b.botY + 6);
        ctx.lineTo(a.botX + a.dnX * 4 + 2, a.botY + 6);
        ctx.closePath();
        ctx.fill();

        // Layer 2: Deep plum-crimson masonry base wall
        ctx.fillStyle = '#5c2334';
        ctx.beginPath();
        ctx.moveTo(a.topX, a.topY);
        ctx.lineTo(b.topX, b.topY);
        ctx.lineTo(b.botX, b.botY);
        ctx.lineTo(a.botX, a.botY);
        ctx.closePath();
        ctx.fill();

        // Layer 3: Rich Kayenta terracotta mid-wall tier (upper 68% of retaining wall)
        const aMidX = a.topX + (a.botX - a.topX) * 0.68;
        const aMidY = a.topY + (a.botY - a.topY) * 0.68;
        const bMidX = b.topX + (b.botX - b.topX) * 0.68;
        const bMidY = b.topY + (b.botY - b.topY) * 0.68;
        ctx.fillStyle = '#a84738';
        ctx.beginPath();
        ctx.moveTo(a.topX, a.topY);
        ctx.lineTo(b.topX, b.topY);
        ctx.lineTo(bMidX, bMidY);
        ctx.lineTo(aMidX, aMidY);
        ctx.closePath();
        ctx.fill();

        // Layer 4: Sunlit warm apricot upper coping ledge along road shoulder!
        const aRimX = a.topX + (a.botX - a.topX) * 0.28;
        const aRimY = a.topY + (a.botY - a.topY) * 0.28;
        const bRimX = b.topX + (b.botX - b.topX) * 0.28;
        const bRimY = b.topY + (b.botY - b.topY) * 0.28;
        ctx.fillStyle = '#e08552';
        ctx.beginPath();
        ctx.moveTo(a.topX, a.topY);
        ctx.lineTo(b.topX, b.topY);
        ctx.lineTo(bRimX, bRimY);
        ctx.lineTo(aRimX, aRimY);
        ctx.closePath();
        ctx.fill();

        // Horizontal stone masonry course seam + crisp vertical block divider ticks!
        ctx.strokeStyle = 'rgba(42, 18, 54, 0.44)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(aMidX, aMidY);
        ctx.lineTo(bMidX, bMidY);
        if (i % 2 === 0) {
          ctx.moveTo(a.topX, a.topY + 1);
          ctx.lineTo(a.botX, a.botY - 1);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // PASS B (Post-Asphalt, Pre-Lines): Continuous Directional NW-Sun Slope Lighting & 100-ft Contour Steps across the Roadbed!
  function drawDemRoadSurfaceShading(ctx, roadSpecs, ox, oy) {
    const dem = ns.DemElevation;
    if (!dem) return;
    // NW sunlight vector matching build_dem_terrain.py (azimuth 312 deg, warm sunlit NW climbs vs cool plum SE descents!)
    const lxSun = -0.66;
    const lySun = -0.52;
    const lzSun = 0.54;

    ctx.save();
    ctx.lineCap = 'butt';
    for (const rd of roadSpecs) {
      if (rd.noDemSlope) continue;
      const samples = sampleRoadDense(rd.pts, rd.smooth, 7);
      let prevBand = -1;
      for (let i = 1; i < samples.length; i++) {
        const a = samples[i - 1];
        const b = samples[i];
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        if (isBridgeOrFlatDowntown(mx, my, oy)) {
          prevBand = -1;
          continue;
        }
        const info = dem.sampleSlope(mx + ox, my + oy, 20);
        if (info.slopeMag < 0.24) {
          prevBand = Math.floor(info.z / 100);
          continue;
        }

        // Compute normalized 3D road-surface normal from real DEM gradient!
        const gx = info.dzdx * 0.42;
        const gy = info.dzdy * 0.42;
        const invLen = 1 / Math.hypot(gx, gy, 1.0);
        const nx3 = -gx * invLen;
        const ny3 = -gy * invLen;
        const nz3 = 1.0 * invLen;
        const dot = nx3 * lxSun + ny3 * lySun + nz3 * lzSun;
        const delta = dot - lzSun; // 0 on flat ground, >0 facing NW sun, <0 shadowed SE slope!

        if (Math.abs(delta) > 0.025) {
          const alpha = Math.min(0.46, Math.abs(delta) * 1.08);
          ctx.strokeStyle = delta > 0
            ? `rgba(255, 224, 174, ${alpha.toFixed(2)})` // warm sunlit sandstone-kissed slope!
            : `rgba(38, 16, 56, ${alpha.toFixed(2)})`;   // cool royal-plum shadowed slope!
          ctx.lineWidth = Math.max(4, rd.w - 2);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }

        // Subtle uphill-cut cliff shadow spilling across the uphill edge of canyon shelf roads!
        const cross = info.dzdx * b.nx + info.dzdy * b.ny;
        if (Math.abs(cross) >= 0.72) {
          const upSign = cross > 0 ? 1 : -1;
          const off = (rd.w * 0.34) * upSign;
          ctx.strokeStyle = 'rgba(38, 16, 54, 0.26)';
          ctx.lineWidth = Math.max(3, rd.w * 0.34);
          ctx.beginPath();
          ctx.moveTo(a.x + a.nx * off, a.y + a.ny * off);
          ctx.lineTo(b.x + b.nx * off, b.y + b.ny * off);
          ctx.stroke();
        }

        // Crisp subtle 100-ft real USGS 3DEP elevation contour step band crossing the highway!
        const band = Math.floor(info.z / 100);
        if (prevBand !== -1 && band !== prevBand) {
          const hw = rd.w * 0.46;
          ctx.strokeStyle = band > prevBand ? 'rgba(255, 236, 188, 0.38)' : 'rgba(36, 16, 52, 0.38)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(mx - b.nx * hw, my - b.ny * hw);
          ctx.lineTo(mx + b.nx * hw, my + b.ny * hw);
          ctx.stroke();
        }
        prevBand = band;
      }
    }
    ctx.restore();
  }

  // PASS C (Post-Lines): Automatic Cliffside Steel Highway Guardrails & Uphill-Pointing Steep-Grade Chevrons!
  function drawDemRoadGuardrailsAndChevrons(ctx, roadSpecs, ox, oy) {
    const dem = ns.DemElevation;
    if (!dem) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const rd of roadSpecs) {
      if (rd.noDemSlope) continue;
      const samples = sampleRoadDense(rd.pts, rd.smooth, 8);
      const railOff = rd.w / 2 + 2.5;
      let prevRail = null;
      let lastChevDist = -999;

      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        if (isBridgeOrFlatDowntown(s.x, s.y, oy) || isValleyFloorRoadPoint(rd, s.x, s.y, oy)) {
          prevRail = null;
          continue;
        }
        const info = dem.sampleSlope(s.x + ox, s.y + oy, 20);
        const cross = info.dzdx * s.nx + info.dzdy * s.ny;
        const along = info.dzdx * s.tx + info.dzdy * s.ty;

        // 1. AUTOMATIC CLIFFSIDE WHITE-AND-STEEL GUARDRAIL ON STEEP DOWNHILL DROP-OFFS!
        if (Math.abs(cross) >= 0.72) {
          const dnSign = cross > 0 ? -1 : 1;
          const rx = s.x + s.nx * dnSign * railOff;
          const ry = s.y + s.ny * dnSign * railOff;
          if (prevRail && prevRail.dnSign === dnSign && Math.hypot(rx - prevRail.x, ry - prevRail.y) < 16) {
            // Dark guardrail shadow rail + crisp metallic steel top beam!
            ctx.strokeStyle = '#332438';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(prevRail.x, prevRail.y + 1.5);
            ctx.lineTo(rx, ry + 1.5);
            ctx.stroke();

            ctx.strokeStyle = '#dce6ef';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(prevRail.x, prevRail.y);
            ctx.lineTo(rx, ry);
            ctx.stroke();
          }
          // Crisp white-capped guardrail reflector post every ~12px
          if (i % 2 === 0) {
            ctx.fillStyle = '#2b1829';
            ctx.fillRect(Math.round(rx - 1), Math.round(ry - 1), 3, 4);
            ctx.fillStyle = '#fff6d1';
            ctx.fillRect(Math.round(rx - 1), Math.round(ry - 2), 3, 2);
          }
          prevRail = { x: rx, y: ry, dnSign };
        } else {
          prevRail = null;
        }

        // 2. SUBTLE UPHILL-POINTING PAVEMENT CLIMBING CHEVRONS ON STEEP GRADES (>= 5% real DEM climb!)
        if (Math.abs(along) >= 0.45 && s.dist - lastChevDist >= 30 && rd.w >= 16) {
          lastChevDist = s.dist;
          const upDir = along > 0 ? 1 : -1;
          const ux = s.tx * upDir;
          const uy = s.ty * upDir;
          const hw = Math.min(6, rd.w * 0.28);
          const tipX = s.x + ux * 3.5;
          const tipY = s.y + uy * 3.5;
          const tailL_x = s.x - ux * 2.5 - s.nx * hw;
          const tailL_y = s.y - uy * 2.5 - s.ny * hw;
          const tailR_x = s.x - ux * 2.5 + s.nx * hw;
          const tailR_y = s.y - uy * 2.5 + s.ny * hw;

          ctx.strokeStyle = 'rgba(38, 16, 52, 0.35)';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(tailL_x, tailL_y + 1);
          ctx.lineTo(tipX, tipY + 1);
          ctx.lineTo(tailR_x, tailR_y + 1);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(255, 240, 196, 0.46)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(tailL_x, tailL_y);
          ctx.lineTo(tipX, tipY);
          ctx.lineTo(tailR_x, tailR_y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // Authentic 16-Bit Utah DOT Yellow Steep-Grade Sign & Brown Elevation Marker Plaque!
  function drawDemGradeSign(ctx, x, y, text, kind) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.font = 'bold 7px "Silkscreen", monospace';
    const tw = Math.max(54, ctx.measureText(text).width + 12);
    // Tiny steel post & cast shadow
    ctx.fillStyle = 'rgba(38, 16, 52, 0.28)';
    ctx.fillRect(rx - 1, ry + 5, 5, 8);
    S.rect(ctx, rx - 1, ry + 3, 2, 9, '#4c5466');
    if (kind === 'grade') {
      // UDOT High-Visibility Yellow Steep-Grade Signboard!
      S.outlineRect(ctx, rx - tw / 2, ry - 8, tw, 13, '#f7c931', '#2b162d');
      S.rect(ctx, rx - tw / 2 + 2, ry - 6, tw - 4, 2, '#fff0a8');
      ctx.fillStyle = '#2b162d';
    } else {
      // Official NPS / UDOT Brown Elevation Plaque!
      S.outlineRect(ctx, rx - tw / 2, ry - 8, tw, 13, '#6e4228', '#2b162d');
      S.rect(ctx, rx - tw / 2 + 2, ry - 6, tw - 4, 2, '#9c623d');
      ctx.fillStyle = '#fff4d6';
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, rx, ry - 1);
    ctx.restore();
  }

  // True Wooden-Plank 16-Bit Bridge Deck with plank seams & corner posts!
  function drawWoodenBridge(ctx, b) {
    const x = b.x - b.w / 2;
    const y = b.y - b.h / 2;
    ctx.fillStyle = 'rgba(20, 40, 50, 0.32)';
    ctx.fillRect(x + 3, y + 4, b.w, b.h);
    S.outlineRect(ctx, x, y, b.w, b.h, '#96592d', P.outline);
    if (b.vertical) {
      S.rect(ctx, x + 5, y + 2, b.w - 10, b.h - 4, '#c4864b');
      for (let py = y + 5; py < y + b.h - 4; py += 6) {
        S.rect(ctx, x + 5, py, b.w - 10, 2, '#8a5026');
        S.rect(ctx, x + 6, py - 2, b.w - 12, 1, '#deb076');
      }
      [[x + 1, y + 2], [x + b.w - 5, y + 2], [x + 1, y + b.h - 6], [x + b.w - 5, y + b.h - 6]].forEach(([px, py]) => {
        S.rect(ctx, px, py, 4, 4, '#5c3218');
      });
    } else {
      S.rect(ctx, x + 2, y + 5, b.w - 4, b.h - 10, '#c4864b');
      for (let px = x + 5; px < x + b.w - 4; px += 6) {
        S.rect(ctx, px, y + 5, 2, b.h - 10, '#8a5026');
        S.rect(ctx, px - 2, y + 6, 1, b.h - 12, '#deb076');
      }
      [[x + 2, y + 1], [x + b.w - 6, y + 1], [x + 2, y + b.h - 5], [x + b.w - 6, y + b.h - 5]].forEach(([px, py]) => {
        S.rect(ctx, px, py, 4, 4, '#5c3218');
      });
    }
  }

  // Perfectly aligned 16-Bit Moab US-191 Colorado River Steel-Girder Bridge!
  function drawColoradoRiverBridge(ctx, pStart, pEnd) {
    const cx = (pStart.x + pEnd.x) / 2;
    const cy = (pStart.y + pEnd.y) / 2;
    const dx = pEnd.x - pStart.x;
    const dy = pEnd.y - pStart.y;
    const length = Math.hypot(dx, dy);
    // Exact road axis angle (aligned along local +Y axis!)
    const angle = Math.atan2(dy, dx) - Math.PI / 2;

    const roadW = 42;
    const totalW = 58;
    const halfL = length / 2 + 8;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    // 1. Bridge cast shadow over the turquoise Colorado River below
    ctx.fillStyle = 'rgba(14, 34, 48, 0.38)';
    ctx.fillRect(-totalW / 2 + 7, -halfL + 6, totalW, halfL * 2 - 10);

    // 2. Concrete stone abutments gripping north & south riverbanks
    S.outlineRect(ctx, -totalW / 2 - 4, -halfL - 6, totalW + 8, 16, P.stoneMid, P.outline);
    S.rect(ctx, -totalW / 2 - 2, -halfL - 4, totalW + 4, 4, P.stoneLight);
    S.outlineRect(ctx, -totalW / 2 - 4, halfL - 10, totalW + 8, 16, P.stoneMid, P.outline);
    S.rect(ctx, -totalW / 2 - 2, halfL - 8, totalW + 4, 4, P.stoneLight);

    // 3. Bridge steel deck frame + crisp matching asphalt roadbed
    S.outlineRect(ctx, -totalW / 2, -halfL, totalW, halfL * 2, '#62727e', P.outline);
    // Raised pedestrian walkways on both sides of bridge
    S.rect(ctx, -totalW / 2 + 3, -halfL + 2, 6, halfL * 2 - 4, '#bcc6cf');
    S.rect(ctx, totalW / 2 - 9, -halfL + 2, 6, halfL * 2 - 4, '#bcc6cf');
    // Continuous bridge asphalt roadway
    S.rect(ctx, -roadW / 2, -halfL - 4, roadW, halfL * 2 + 8, P.roadBase);
    // Subtle expansion joints at both ends of the bridge
    S.rect(ctx, -roadW / 2, -halfL + 6, roadW, 2, '#4a423b');
    S.rect(ctx, -roadW / 2, halfL - 8, roadW, 2, '#4a423b');

    // Double yellow highway centerline straight down the bridge!
    S.rect(ctx, -3, -halfL - 2, 2, halfL * 2 + 4, P.roadLine);
    S.rect(ctx, 1, -halfL - 2, 2, halfL * 2 + 4, P.roadLine);
    // White edge lines
    S.rect(ctx, -roadW / 2 + 2, -halfL, 2, halfL * 2, 'rgba(245, 236, 212, 0.75)');
    S.rect(ctx, roadW / 2 - 4, -halfL, 2, halfL * 2, 'rgba(245, 236, 212, 0.75)');

    // 4. Steel truss side railings & posts (classic US-191 Moab River Bridge look!)
    for (let y = -halfL + 4; y <= halfL - 10; y += 14) {
      // Left girder post + cap highlight
      S.outlineRect(ctx, -totalW / 2 - 1, y, 7, 9, '#7f919e', P.outline);
      S.rect(ctx, -totalW / 2 + 1, y + 2, 3, 5, '#dce5ec');
      // Right girder post + cap highlight
      S.outlineRect(ctx, totalW / 2 - 6, y, 7, 9, '#7f919e', P.outline);
      S.rect(ctx, totalW / 2 - 4, y + 2, 3, 5, '#dce5ec');
    }

    ctx.restore();
  }

  function drawRoadNetwork(ctx, W, H, OX, OY) {
    const ox = OX || 0;
    const oy = OY || 0;
    const r = ns.LANDMARKS.roads;

    const us191Smooth = [
      { x: 414, y: -12 },
      { x: 424, y: 42 },
      { x: 454, y: 122 },
      { x: 485, y: 175 },
      { x: 522, y: 235 },
      { x: 650, y: 332 },
      { x: 830, y: 458 },
      { x: 928, y: 528 },
      { x: 958, y: 575 },
      { x: 960, y: 640 },
      { x: 960, y: 1480 },
      { x: 960, y: 2295 },
      { x: 965, y: 2365 },
      { x: 1020, y: 2475 },
      { x: 1125, y: 2655 },
      { x: 1205, y: 2815 },
      { x: 1285, y: 2990 },
      { x: 1350, y: 3145 },
      { x: 1418, y: 3365 },
      { x: 1492, y: 3585 },
      { x: 1475, y: 3785 },
      { x: 1425, y: 3960 }, // Old Airport Rd junction (NORTH of Ken's Lake!)
      { x: 1365, y: 4185 },
      { x: 1315, y: 4395 }, // Ken's Lake Cutoff Rd junction (SOUTH of Ken's Lake!)
      { x: 1295, y: H + 30 },
    ];

    const roadSpecs = [
      // Local / Neighborhood streets (UGRC UtahRoads GIS-verified)
      { pts: [{ x: r.west500X, y: r.parkDrY }, { x: r.west100X, y: r.parkDrY }], w: 14, walk: 3, smooth: false }, // Park Dr
      { pts: [{ x: r.west500X, y: 1246 }, { x: 295, y: 1246 }], w: 15, walk: 3, smooth: false }, // Care Campus Dr (Moab Regional Hospital!)
      { pts: [{ x: 242, y: r.centerY }, { x: r.west100X, y: r.centerY }], w: 16, walk: 3, smooth: false }, // W Center St (stops west of 100 W near Shields Ln, serving Moab Kitchen!)
      { pts: [{ x: r.east100X, y: r.north200Y }, { x: r.east100X, y: 1985 }], w: 16, walk: 3, smooth: false }, // N/S 100 E (north of Mill Creek)
      { pts: [{ x: r.east100X, y: 2275 }, { x: r.east100X, y: 2588 }], w: 16, walk: 3, smooth: false }, // S 100 E (south of Mill Creek -> High School / City Market)
      { pts: [{ x: 1086, y: 2588 }, { x: r.east100X, y: 2588 }], w: 15, walk: 3, smooth: false }, // Uranium Ave (S Main -> S 100 E)
      { pts: [{ x: r.east200X, y: r.north200Y }, { x: r.east200X, y: r.south300Y }], w: 16, walk: 3, smooth: false }, // 200 E
      { pts: [{ x: r.east300X, y: r.north200Y }, { x: r.east300X, y: r.centerY }], w: 16, walk: 3, smooth: false }, // N 300 E (stops at Ballparks!)
      { pts: [{ x: r.east300X, y: r.south100Y }, { x: r.east300X, y: r.south300Y }], w: 16, walk: 3, smooth: false }, // S 300 E
      // Powerhouse Ln (Powerhouse Dam Rd) branching east off S Mill Creek Dr up to the Powerhouse Dam / Mill Creek Falls Trailhead!
      {
        pts: [
          { x: 1824, y: 2552 },
          { x: 1852, y: 2548 },
          { x: 1882, y: 2540 },
        ],
        w: 15, walk: 3, smooth: true, dash: false,
      },
      // Sand Flats Rd climbing NE from S Mill Creek Dr past Lion's Back, Fee Booth, Hell's Revenge, Slickrock & Fins & Things!
      {
        pts: [
          { x: 1812, y: 2436 },
          { x: 1888, y: 2406 },
          { x: 1922, y: 2312 },
          { x: 1945, y: 2215 },
          { x: 2018, y: 2145 },
          { x: 2115, y: 2114 },
          { x: 2285, y: 2116 },
          { x: 2465, y: 2112 },
          { x: W + 25, y: 2092 },
        ],
        w: 18, walk: 3, smooth: true, dash: true,
      },

      // Secondary Downtown & Valley Arteries (UGRC CARTOCODE=10 Collectors)
      { pts: [{ x: 96, y: r.north400Y }, { x: r.mainX, y: r.north400Y }], w: 20, walk: 4, smooth: false, dash: true }, // W 400 N
      { pts: [{ x: 275, y: r.north200Y }, { x: r.east400X, y: r.north200Y }], w: 18, walk: 4, smooth: false, dash: true }, // W/E 200 N
      { pts: [{ x: r.west100X, y: r.north100Y }, { x: r.east400X, y: r.north100Y }], w: 24, walk: 5, smooth: false, dash: true }, // W/E 100 N (flat downtown to 400 E; climbs steeply east in drawEmsHillBench!)
      { pts: [{ x: r.west500X, y: 1372 }, { x: 260, y: 1365 }, { x: r.west100X, y: 1385 }], w: 20, walk: 4, smooth: true, dash: true }, // Williams Way (UGRC collector: 500 W -> 100 W!)
      { pts: [{ x: r.west100X, y: r.centerY }, { x: r.east400X + 94, y: r.centerY }], w: 26, walk: 5, smooth: false, dash: true }, // E Center St (extends past City Hall & Library to 500 E!)
      { pts: [{ x: r.west100X, y: r.south100Y }, { x: r.east400X, y: r.south100Y }], w: 20, walk: 4, smooth: false, dash: true }, // W/E 100 S
      // 200 S: W 200 S connects all the way to S 500 W; E 200 S pauses at Mill Creek (no car bridge!) and continues east past 400 E!
      { pts: [{ x: r.west500X, y: 2195 }, { x: 375, y: r.south200Y }, { x: 1215, y: r.south200Y }], w: 18, walk: 3, smooth: false, dash: true },
      { pts: [{ x: 1345, y: r.south200Y }, { x: 1760, y: r.south200Y }], w: 18, walk: 3, smooth: false, dash: true },
      { pts: [{ x: 740, y: r.south300Y }, { x: r.east400X, y: r.south300Y }], w: 18, walk: 3, smooth: false, dash: true }, // W/E 300 S
      { pts: [{ x: r.west100X, y: r.north400Y - 22 }, { x: r.west100X, y: r.south100Y }], w: 20, walk: 4, smooth: false, dash: true }, // N/S 100 W

      // Smooth curved Valley Arteries & State Highways (UGRC CARTOCODE 5 & 10)
      {
        // UT-279 (Potash Rd Scenic Byway) sweeping SW along north/west bank of Colorado River past Jaycee Park, Wall Street, Poison Spider & Corona Arch!
        pts: [
          { x: 434, y: 96 },
          { x: 315, y: 134 },
          { x: 175, y: 204 },
          { x: 40, y: 335 },
          { x: -65, y: 520 },
          { x: -135, y: 745 },
          { x: -235, y: 985 },
          { x: -295, y: 1165 },
          { x: -395, y: 1465 },
          { x: -495, y: 1815 },
          { x: -605, y: 2110 },
          { x: -710, y: 2315 },
        ],
        w: 22, walk: 4, smooth: true, dash: true,
      },
      {
        // N/S 500 W (runs straight N-S past W 400 N along east edge of Matheson Wetlands up to ~1000 N US-191!)
        pts: [
          { x: r.west500X, y: 2225 },
          { x: r.west500X, y: 1200 },
          { x: r.west500X, y: 560 },
          { x: r.west500X, y: 412 },
          { x: 270, y: 378 },
          { x: 495, y: 378 },
          { x: 716, y: 382 },
        ],
        w: 18, walk: 3, smooth: true, dash: true,
      },
      {
        pts: [
          { x: r.east400X, y: r.north200Y - 12 },
          { x: r.east400X, y: 1650 },
          { x: r.east400X, y: 2610 },
          { x: 1645, y: 2715 },
          { x: 1515, y: 2775 },
          { x: 1205, y: 2812 },
        ],
        w: 22, walk: 4, smooth: true, dash: true,
      },
      {
        pts: [
          { x: 522, y: 238 },
          { x: 660, y: 242 },
          { x: 855, y: 185 },
          { x: 1260, y: 152 },
          { x: 1650, y: 124 },
          { x: 2175, y: 108 },
          { x: W + 25, y: 84 },
        ],
        w: 24, walk: 4, smooth: true, dash: true, demMode: 'valley',
      },
      {
        // Paved Kane Creek Blvd sweeping SW past Moab Rim, Moonflower Box Canyon & Echo Canyon -> ends cleanly at King's Bottom timber bridge!
        pts: [
          { x: 1125, y: 2655 },
          { x: 960, y: 2575 },
          { x: 760, y: 2475 },
          { x: 515, y: 2340 },
          { x: 265, y: 2245 },
          { x: 145, y: 2225 },
          { x: 10, y: 2270 },
          { x: -115, y: 2350 },
          { x: -255, y: 2535 },
          { x: -355, y: 2750 },
          { x: -418, y: 2908 },
          { x: -468, y: 2982 }, // Seamless transition to graded red-dirt Kane Springs Rd at King's Bottom Bridge!
        ],
        w: 22, walk: 4, smooth: true, dash: true, demMode: 'valley',
      },
      {
        pts: [
          { x: r.east400X, y: r.millcreekY },
          { x: 1755, y: 2418 },
          { x: 1845, y: 2448 },
          { x: 1815, y: 2595 },
          { x: 1742, y: 2785 },
          { x: 1620, y: 2965 },
          { x: 1485, y: 3065 },
          { x: 1350, y: 3145 },
        ],
        w: 20, walk: 4, smooth: true, dash: true,
      },
      {
        // Spanish Valley Dr -> La Sal Loop Rd (sweeps past Old Airport Rd, west & south of Ken's Lake toward the La Sal Mountains!)
        pts: [
          { x: 1618, y: 2968 },
          { x: 1638, y: 3165 },
          { x: 1682, y: 3395 },
          { x: 1712, y: 3615 },
          { x: 1668, y: 3795 },
          { x: 1575, y: 3960 }, // Old Airport Rd junction -> becomes La Sal Loop Rd!
          { x: 1478, y: 4165 }, // West of Ken's Lake
          { x: 1515, y: 4325 }, // 4-way junction with Ken's Lake Cutoff (SW) & Ken's Lake Rd (NE)!
          { x: 1665, y: 4412 }, // Sweeping SE along the SOUTHERN side of Ken's Lake!
          { x: 1845, y: 4438 }, // Climbing east toward the La Sal Mountains!
          { x: 2180, y: 4455 },
          { x: W + 25, y: 4415 },
        ],
        w: 20, walk: 4, smooth: true, dash: true,
      },
      {
        // Old Airport Rd (UGRC GIS-verified E-W connector NORTH of Ken's Lake: US-191 -> Spanish Valley Dr / La Sal Loop Rd)
        pts: [
          { x: 1425, y: 3960 },
          { x: 1500, y: 3960 },
          { x: 1575, y: 3960 },
        ],
        w: 18, walk: 3, smooth: false, dash: true,
      },
      {
        // Ken's Lake Cutoff Rd (UGRC GIS-verified SOUTHERN connector: US-191 South -> NE to La Sal Loop Rd / Ken's Lake Rd!)
        pts: [
          { x: 1315, y: 4395 },
          { x: 1418, y: 4362 },
          { x: 1515, y: 4325 },
        ],
        w: 18, walk: 3, smooth: true, dash: true,
      },
      {
        // Ken's Lake Rd (branches NE from Ken's Lake Cutoff / La Sal Loop Rd junction up along north shore to Campground & Faux Falls!)
        pts: [
          { x: 1515, y: 4325 },
          { x: 1534, y: 4225 },
          { x: 1568, y: 4130 },
          { x: 1655, y: 4108 },
          { x: 1718, y: 4094 }, // Stops cleanly west of Faux Falls stream trailhead!
        ],
        w: 16, walk: 3, smooth: true, dash: true,
      },
      {
        // Murphy Ln (UGRC CARTOCODE=10): upper Spanish Valley bench road east of Moab Golf Club!
        pts: [
          { x: 1742, y: 2785 },
          { x: 1786, y: 2980 },
          { x: 1796, y: 3195 },
          { x: 1806, y: 3425 },
        ],
        w: 16, walk: 3, smooth: true,
      },
      {
        // Spanish Trail Rd (UGRC CARTOCODE=10): connects US-191 (Old Spanish Trail Arena) -> Spanish Valley Dr -> Murphy Ln!
        pts: [
          { x: 1426, y: 3395 },
          { x: 1682, y: 3395 },
          { x: 1806, y: 3425 },
        ],
        w: 18, walk: 3, smooth: false, dash: true,
      },
      {
        // Angel Rock Rd -> Rimrock Rd (west off US-191 South to Hidden Valley & Pipe Dream South Trailhead!)
        pts: [
          { x: 1445, y: 3442 },
          { x: 1345, y: 3445 },
          { x: 1175, y: 3448 },
          { x: 1105, y: 3432 },
          { x: 1068, y: 3405 },
        ],
        w: 15, walk: 3, smooth: true,
      },

      // Primary Spine: US-191 / Main Street
      { pts: us191Smooth, w: 42, walk: 7, smooth: true, doubleYellow: true },
    ];

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Graded Red-Dirt Kane Springs Rd (King's Bottom Timber Bridge -> Amasa Back -> Birthing Rock -> Pritchett Canyon / Hurrah Pass!)
    // Stays strictly on the west canyon bench (ZERO double-crossings of southern Kane Springs Creek!)
    const kaneSpringsDirtPts = [
      { x: -468, y: 2982 },
      { x: -492, y: 3095 },
      { x: -524, y: 3215 },
      { x: -474, y: 3335 },
      { x: -528, y: 3455 },
      { x: -572, y: 3640 },
    ];
    traceRoadPath(ctx, kaneSpringsDirtPts, true);
    ctx.strokeStyle = 'rgba(138, 72, 46, 0.36)';
    ctx.lineWidth = 22;
    ctx.stroke();
    traceRoadPath(ctx, kaneSpringsDirtPts, true);
    ctx.strokeStyle = '#754128';
    ctx.lineWidth = 17;
    ctx.stroke();
    traceRoadPath(ctx, kaneSpringsDirtPts, true);
    ctx.strokeStyle = '#c88d60';
    ctx.lineWidth = 13;
    ctx.stroke();
    traceRoadPath(ctx, kaneSpringsDirtPts, true);
    ctx.strokeStyle = '#e6c396';
    ctx.lineWidth = 6;
    ctx.stroke();

    // PASS 0 (USGS 3DEP DEM Foundations): 2.5D Downhill Sandstone Retaining Walls & Uphill Rock-Cut Slopes!
    drawDemRoadFoundations(ctx, roadSpecs, ox, oy);

    // PASS 1: Soft dusty terracotta shoulder blending roadbed organically into the Moab desert sand!
    for (const rd of roadSpecs) {
      traceRoadPath(ctx, rd.pts, rd.smooth);
      ctx.strokeStyle = 'rgba(176, 120, 74, 0.34)';
      ctx.lineWidth = rd.w + rd.walk * 2 + 10;
      ctx.stroke();
    }

    // PASS 2: Unified crisp stone curb outer rim (zero intersection cuts!)
    for (const rd of roadSpecs) {
      traceRoadPath(ctx, rd.pts, rd.smooth);
      ctx.strokeStyle = P.sidewalkBorder;
      ctx.lineWidth = rd.w + rd.walk * 2 + 3;
      ctx.stroke();
    }

    // PASS 3: Unified warm sandstone sidewalk apron
    for (const rd of roadSpecs) {
      traceRoadPath(ctx, rd.pts, rd.smooth);
      ctx.strokeStyle = P.sidewalk;
      ctx.lineWidth = rd.w + rd.walk * 2;
      ctx.stroke();
    }

    // PASS 4: Unified dark asphalt gutter edge
    for (const rd of roadSpecs) {
      traceRoadPath(ctx, rd.pts, rd.smooth);
      ctx.strokeStyle = P.roadEdge;
      ctx.lineWidth = rd.w + 3;
      ctx.stroke();
    }

    // PASS 5: Unified weathered desert-gray asphalt roadbed (100% seamless at every intersection!)
    for (const rd of roadSpecs) {
      traceRoadPath(ctx, rd.pts, rd.smooth);
      ctx.strokeStyle = P.roadBase;
      ctx.lineWidth = rd.w;
      ctx.stroke();
    }

    // Subtle sunlit asphalt highlight along inner roadbed for clean 16-bit depth
    for (const rd of roadSpecs) {
      traceRoadPath(ctx, rd.pts, rd.smooth);
      ctx.strokeStyle = 'rgba(130, 118, 108, 0.28)';
      ctx.lineWidth = Math.max(4, rd.w - 8);
      ctx.stroke();
    }

    // PASS 5b (USGS 3DEP DEM Roadbed Slope Shading): Sunlit NW Climbs vs Cool-Plum SE Slopes + 100-ft Contours!
    drawDemRoadSurfaceShading(ctx, roadSpecs, ox, oy);

    // PASS 6: Crisp subtle lane dashes on arteries + double-yellow centerline on US-191
    for (const rd of roadSpecs) {
      if (rd.dash) {
        traceRoadPath(ctx, rd.pts, rd.smooth);
        ctx.strokeStyle = 'rgba(235, 208, 120, 0.78)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 14]);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (rd.doubleYellow) {
        // Subtle white shoulder lines + crisp dashed golden highway centerline
        traceRoadPath(ctx, rd.pts, rd.smooth);
        ctx.strokeStyle = 'rgba(245, 236, 212, 0.42)';
        ctx.lineWidth = rd.w - 6;
        ctx.stroke();
        traceRoadPath(ctx, rd.pts, rd.smooth);
        ctx.strokeStyle = P.roadBase;
        ctx.lineWidth = rd.w - 10;
        ctx.stroke();
        traceRoadPath(ctx, rd.pts, rd.smooth);
        ctx.strokeStyle = P.roadLine;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([12, 12]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();

    // PASS 7 (USGS 3DEP DEM Guardrails, Climbing Chevrons & Landmark Elevation Shoulder Plaques — steep grade signs removed!)
    drawDemRoadGuardrailsAndChevrons(ctx, roadSpecs, ox, oy);
    drawDemGradeSign(ctx, 2328, 2080, 'ELEV 4,860 FT', 'elev');     // Sand Flats Slickrock plateau!
    drawDemGradeSign(ctx, 2530, 4374, 'ELEV 5,850 FT', 'elev');     // La Sal Foothills elevation!
    drawDemGradeSign(ctx, -328, 1045, 'ELEV 4,160 FT', 'elev');     // UT-279 Wall St cliff shelf!

    // ===== OCTOPATH II / REAL DOWNTOWN MOAB WIDE FLAGGED SIDEWALKS, BRICK CURBS, CROSSWALKS & STREETSCAPE! =====
    // 1. Wide 15px Raised Sandstone & Red-Brick-Trimmed Boulevard Sidewalks along BOTH sides of Main Street (400 N -> 300 S)!
    const mainWalkSegments = [
      [576, 838], [872, 1175], [1215, 1544], [1586, 1897], [1933, 1988], [2036, 2188], [2222, 2318],
    ];
    mainWalkSegments.forEach(([y0, y1]) => {
      const h = y1 - y0;
      // West Main St Promenade Sidewalk (x: 922..937)
      S.rect(ctx, 922, y0, 15, h, '#edd8b4');
      S.rect(ctx, 922, y0, 2, h, '#fbf0d4'); // sunlit butter-cream inner lip
      S.rect(ctx, 933, y0, 4, h, '#b85c44'); // authentic Moab Main St red-brick curb edging strip!
      S.rect(ctx, 937, y0, 2, h, '#3a2234'); // crisp 2.5D raised curb drop-shadow into road gutter!
      // East Main St Promenade Sidewalk (x: 983..998)
      S.rect(ctx, 983, y0, 15, h, '#edd8b4');
      S.rect(ctx, 983, y0, 4, h, '#b85c44'); // red-brick curb edging strip!
      S.rect(ctx, 981, y0, 2, h, '#3a2234'); // crisp 2.5D raised curb shadow!
      S.rect(ctx, 996, y0, 2, h, '#c7a476'); // outer stone edge
      // Crisp 12px flagstone sidewalk joints & alternating red brick pavers!
      for (let sy = y0 + 6; sy < y1 - 4; sy += 12) {
        S.rect(ctx, 923, sy, 10, 1, 'rgba(92, 56, 58, 0.30)');
        S.rect(ctx, 987, sy, 10, 1, 'rgba(92, 56, 58, 0.30)');
        S.rect(ctx, 933, sy, 4, 2, '#964234');
        S.rect(ctx, 983, sy, 4, 2, '#964234');
      }
      // Tactile yellow ADA corner curb-ramp pads at top & bottom of each block!
      S.rect(ctx, 931, y0 + 2, 5, 4, '#f2c94c');
      S.rect(ctx, 984, y0 + 2, 5, 4, '#f2c94c');
      S.rect(ctx, 931, y1 - 6, 5, 4, '#f2c94c');
      S.rect(ctx, 984, y1 - 6, 5, 4, '#f2c94c');
    });

    // 2. Wide Flagged Concrete Sidewalks along E/W Center St, 100 N, 100 S & 200 N with Curb Shadow & Expansion Joints!
    // Note: On E Center St north side (Main -> 200 E), the raised red-brick sidewalk sits cleanly at y:1532..1542 ABOVE the recessed angled parking bays (y:1543..1552)!
    const horizWalkCorridors = [
      { y: r.centerY, halfRoad: 13, xSegs: [[392, 922], [998, 1280], [1310, 1460], [1490, 1570], [1600, 1658], [1692, 1762]] },
      { y: r.north100Y, halfRoad: 12, xSegs: [[392, 922], [998, 1280], [1310, 1460], [1490, 1570], [1600, 1658]] },
      { y: r.south100Y, halfRoad: 10, xSegs: [[392, 922], [998, 1280], [1310, 1460], [1490, 1570], [1600, 1658]] },
      { y: r.north200Y, halfRoad: 9, xSegs: [[392, 922], [998, 1280], [1310, 1460], [1490, 1570], [1600, 1658]] },
    ];
    horizWalkCorridors.forEach(({ y, halfRoad, xSegs }) => {
      const sTop = y + halfRoad + 1;
      xSegs.forEach(([x0, x1]) => {
        const w = x1 - x0;
        const hasAngledBay = y === r.centerY && (x0 === 998 || x0 === 1310);
        const nTop = hasAngledBay ? y - halfRoad - 19 : y - halfRoad - 10;
        // North Sidewalk
        S.rect(ctx, x0, nTop, w, 9, '#edd8b4');
        S.rect(ctx, x0, nTop, w, 2, '#faf0d6');
        S.rect(ctx, x0, nTop + 7, w, 2, y === r.centerY ? '#b85c44' : '#c9ae82'); // brick trim on Center St!
        S.rect(ctx, x0, nTop + 9, w, 2, '#3a2234'); // raised curb shadow
        // South Sidewalk
        S.rect(ctx, x0, sTop, w, 9, '#edd8b4');
        S.rect(ctx, x0, sTop, w, 2, y === r.centerY ? '#b85c44' : '#faf0d6');
        S.rect(ctx, x0, sTop + 8, w, 2, '#b09166');
        // Expansion slab joints every 14px
        for (let sx = x0 + 8; sx < x1 - 4; sx += 14) {
          S.rect(ctx, sx, nTop + 1, 1, 6, 'rgba(92, 56, 58, 0.28)');
          S.rect(ctx, sx, sTop + 2, 1, 6, 'rgba(92, 56, 58, 0.28)');
        }
        // Corner ADA tactile curb ramps
        S.rect(ctx, x0 + 2, nTop + 5, 4, 3, '#f2c94c');
        S.rect(ctx, x1 - 6, nTop + 5, 4, 3, '#f2c94c');
        S.rect(ctx, x0 + 2, sTop + 1, 4, 3, '#f2c94c');
        S.rect(ctx, x1 - 6, sTop + 1, 4, 3, '#f2c94c');
      });
    });

    // 3. Satellite-Verified Recessed Angled Downtown Parking Bays along E Center St (tucked cleanly BELOW the raised north brick sidewalk!)
    const drawAngledCenterStBays = (x0, x1, yEdge) => {
      S.rect(ctx, x0, yEdge - 9, x1 - x0, 9, '#69606b');
      for (let bx = x0 + 10; bx < x1 - 10; bx += 16) {
        ctx.strokeStyle = 'rgba(245, 236, 212, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bx, yEdge);
        ctx.lineTo(bx + 5, yEdge - 8);
        ctx.stroke();
      }
    };
    drawAngledCenterStBays(1012, 1268, r.centerY - 12); // North E Center St angled parking bay!
    drawAngledCenterStBays(1322, 1456, r.centerY - 12); // Courthouse / Star Hall angled parking bay!
    // Subtle *Eastward* / *Octopath II* Downtown Asphalt Micro-Craft: cast-iron manholes, curb storm grates & white turn arrows on Main St!
    [760, 1040, 1360, 1740, 2100].forEach((my) => {
      S.outlineRect(ctx, r.mainX - 3, my - 3, 6, 6, '#524954', '#2e2633');
      S.rect(ctx, r.mainX - 1, my - 1, 2, 2, '#7d7280');
      // Curb storm-drain grates tucked neatly in the Main St gutter!
      S.rect(ctx, r.mainX - 20, my + 24, 3, 6, '#362d38');
      S.rect(ctx, r.mainX + 17, my + 24, 3, 6, '#362d38');
    });
    // Crisp painted white lane arrows approaching Main St & Center St!
    [[950, 1515, -1], [970, 1615, 1], [950, 1148, -1], [970, 1244, 1]].forEach(([ax, ay, dy]) => {
      S.rect(ctx, ax, ay - 4, 2, 9, 'rgba(247, 240, 220, 0.72)');
      S.rect(ctx, ax - 2, ay + (dy > 0 ? 2 : -4), 6, 2, 'rgba(247, 240, 220, 0.72)');
    });

    // 4. Full 4-Way White Zebra Pedestrian Crosswalks & Stop Bars at ALL Main St & Downtown Cross-Street Intersections!
    const draw4WayCrosswalk = (ix, iy, halfW, halfH) => {
      S.rect(ctx, ix - halfW + 1, iy - halfH + 1, halfW * 2 - 2, halfH * 2 - 2, P.roadBase);
      // North & South zebra bars
      for (let sx = ix - halfW + 3; sx <= ix + halfW - 6; sx += 7) {
        S.rect(ctx, sx, iy - halfH - 7, 4, 7, '#f7f0dc');
        S.rect(ctx, sx, iy + halfH, 4, 7, '#f7f0dc');
      }
      // East & West zebra bars
      for (let sy = iy - halfH + 3; sy <= iy + halfH - 6; sy += 7) {
        S.rect(ctx, ix - halfW - 7, sy, 7, 4, '#f7f0dc');
        S.rect(ctx, ix + halfW, sy, 7, 4, '#f7f0dc');
      }
    };
    // Main Street primary intersections (400 N, 200 N, 100 N, Center St, 100 S, 200 S, 300 S)
    [r.north400Y, r.north200Y, r.north100Y, r.centerY, r.south100Y, r.south200Y, r.south300Y].forEach((cy) => {
      draw4WayCrosswalk(r.mainX, cy, 20, 14);
    });
    // Downtown cross-street intersections (100 W, 100 E, 200 E, 300 E, 400 E × 100 N / Center St / 100 S)!
    [r.west100X, r.east100X, r.east200X, r.east300X, r.east400X].forEach((cx) => {
      [r.north100Y, r.centerY, r.south100Y].forEach((cy) => {
        if (cx === r.east300X && cy === r.south100Y) return;
        draw4WayCrosswalk(cx, cy, 10, 12);
      });
    });

    // 5. Downtown Moab Streetscape Furniture on the Raised Sidewalks (Tree Grates, Benches, Bike Racks, Hydrants, Traffic Signals!)
    const sidewalkFurniture = [
      // Main St 4-corner Intersection Traffic Signals (Main & 100 N, Main & Center St, Main & 100 S)
      [931, 1179, 'traffic_signal'], [989, 1212, 'traffic_signal'],
      [931, 1546, 'traffic_signal'], [989, 1584, 'traffic_signal'],
      [931, 1900, 'traffic_signal'], [989, 1930, 'traffic_signal'],
      // Red-Brick Tree Grates with Compact Downtown Shade Trees along Main St & Center St!
      [928, 742, 'tree_grate'], [992, 742, 'tree_grate'],
      [928, 950, 'tree_grate'], [992, 950, 'tree_grate'],
      [928, 1102, 'tree_grate'], [992, 1090, 'tree_grate'],
      [928, 1335, 'tree_grate'], [992, 1326, 'tree_grate'],
      [928, 1442, 'tree_grate'], [992, 1438, 'tree_grate'],
      [928, 1665, 'tree_grate'], [992, 1672, 'tree_grate'],
      [928, 1824, 'tree_grate'], [992, 1828, 'tree_grate'],
      [928, 2195, 'tree_grate'], [992, 2195, 'tree_grate'],
      // E Center St Civic & Restaurant Row Shade Tree Grates (elevated onto raised north brick promenade above angled bays!)
      [1062, 1536, 'tree_grate'], [1218, 1536, 'tree_grate'],
      [1385, 1536, 'tree_grate'], [1495, 1543, 'tree_grate'], [1708, 1543, 'tree_grate'],
      [620, 1546, 'tree_grate'], [775, 1546, 'tree_grate'],
      // Cozy Cedar Sidewalk Benches, Moab Bike Racks, Trash Bins & Red Fire Hydrants!
      [928, 1255, 'bench'], [992, 1476, 'bench'], [928, 1742, 'bench'], [992, 1748, 'bench'],
      [1130, 1536, 'bench'], [1345, 1536, 'bench'], [1516, 1544, 'bench'], [728, 1546, 'bench'],
      [926, 1515, 'bike_rack'], [994, 1358, 'bike_rack'], [994, 1608, 'bike_rack'],
      [1078, 1584, 'bike_rack'], [1218, 1584, 'bike_rack'], [545, 1584, 'bike_rack'],
      [932, 875, 'hydrant'], [988, 1222, 'hydrant'], [932, 1592, 'hydrant'], [988, 1894, 'hydrant'],
      [1278, 1546, 'hydrant'], [1458, 1546, 'hydrant'], [394, 1546, 'hydrant'],
      [930, 1030, 'trash_bin'], [990, 1412, 'trash_bin'], [930, 1806, 'trash_bin'], [990, 1682, 'trash_bin'],
      [1160, 1584, 'trash_bin'], [1396, 1584, 'trash_bin'],
      // Sidewalk Bistro Patio Umbrellas outside Main St & Center St Cafes!
      [914, 1656, 'cafe_patio', 0], [914, 1742, 'cafe_patio', 1], [1008, 1750, 'cafe_patio', 0],
      [1008, 1326, 'cafe_patio', 1], [1115, 1495, 'cafe_patio', 0], [1198, 1495, 'cafe_patio', 1],
    ];
    sidewalkFurniture.forEach(([px, py, kind, v]) => S.drawSidewalkProp(ctx, px, py, kind, v || 0));

    // HEROIC, MATHEMATICALLY ALIGNED US-191 COLORADO RIVER STEEL-GIRDER BRIDGE!
    drawColoradoRiverBridge(ctx, { x: 454, y: 122 }, { x: 516, y: 226 });

    // True 16-Bit Wooden-Plank Bridges at EVERY Mill Creek & Pack Creek road crossing (zero water over asphalt!)
    [
      // Mill Creek bridges (West -> East)
      { x: 145, y: 1978, w: 30, h: 42, vertical: true },   // S 500 W over Mill Creek
      { x: 960, y: 2010, w: 56, h: 42, vertical: true },   // Main St over Mill Creek
      { x: 1285, y: 2205, w: 38, h: 14, vertical: false }, // Slim Mill Creek Parkway footbridge at E 200 S
      { x: 1475, y: 2326, w: 26, h: 36, vertical: true },  // S 200 E over Mill Creek
      { x: 1495, y: 2335, w: 36, h: 28, vertical: false }, // E 300 S over Mill Creek
      { x: 1675, y: 2425, w: 34, h: 44, vertical: true },  // S 400 E over Mill Creek
      { x: 1839, y: 2471, w: 32, h: 40, vertical: true },  // S Mill Creek Dr over Mill Creek
      // Pack Creek bridges (West -> South-East)
      { x: 572, y: 2205, w: 36, h: 26, vertical: false },  // W 200 S over Pack Creek
      { x: 790, y: 2492, w: 38, h: 30, vertical: false },  // Kane Creek Blvd over Pack Creek
      { x: 1132, y: 2658, w: 54, h: 44, vertical: true },  // US-191 South over Pack Creek
      { x: 1384, y: 2792, w: 36, h: 28, vertical: false }, // 400 E over Pack Creek
      { x: 1486, y: 3060, w: 36, h: 28, vertical: false }, // S Mill Creek Dr over Pack Creek
      { x: 1600, y: 3395, w: 34, h: 26, vertical: false }, // Spanish Trail Rd over Pack Creek
      { x: 1712, y: 3638, w: 34, h: 40, vertical: true },  // Spanish Valley Dr over Pack Creek
      // Single rustic timber bridge crossing real southern Kane Springs Creek at King's Bottom (paved -> dirt transition!)
      { x: -468, y: 2982, w: 30, h: 24, vertical: true },
    ].forEach((b) => drawWoodenBridge(ctx, b));

    // Export 78 Ornamental Cast-Iron Downtown Moab Streetlamps (World Coords + Style Variant!)
    // Placed squarely on the raised sidewalk curb clear of intersections & building doorways!
    const localLamps = [
      // Main Street Boulevard Twin-Globe Banner Lamps (both sides, 400 N -> 300 S!)
      [930, 616, 'banner'], [990, 616, 'banner'],
      [930, 704, 'double'], [990, 704, 'double'],
      [930, 796, 'banner'], [990, 796, 'banner'],
      [930, 902, 'double'], [990, 902, 'double'],
      [930, 994, 'banner'], [990, 994, 'banner'],
      [930, 1068, 'double'], [990, 1068, 'double'],
      [930, 1146, 'banner'], [990, 1146, 'banner'],
      [930, 1288, 'banner'], [990, 1288, 'banner'],
      [930, 1388, 'double'], [990, 1388, 'double'],
      [930, 1492, 'banner'], [990, 1492, 'banner'],
      [930, 1624, 'banner'], [990, 1624, 'banner'],
      [930, 1708, 'double'], [990, 1708, 'double'],
      [930, 1784, 'banner'], [990, 1784, 'banner'],
      [930, 1864, 'double'], [990, 1864, 'double'],
      [930, 1966, 'banner'], [990, 1966, 'banner'],
      [930, 2074, 'double'], [990, 2074, 'double'],
      [930, 2152, 'banner'], [990, 2152, 'banner'],
      [930, 2262, 'double'], [990, 2262, 'double'],
      // E & W Center Street Twin-Globe Heritage Streetlamps (100 W -> 400 E, Civic Core & Restaurant Row!)
      [440, 1546, 'double'], [565, 1546, 'double'], [695, 1546, 'double'], [825, 1546, 'double'],
      [495, 1584, 'single'], [655, 1584, 'single'], [805, 1584, 'single'],
      [1045, 1536, 'double'], [1175, 1536, 'double'], [1255, 1536, 'double'],
      [1055, 1584, 'double'], [1185, 1584, 'double'],
      [1330, 1536, 'double'], [1435, 1536, 'double'], [1535, 1545, 'double'], [1625, 1545, 'double'], [1725, 1545, 'double'],
      [1370, 1584, 'single'], [1535, 1584, 'single'], [1635, 1584, 'single'],
      // W & E 100 North Streetlamps (Food Truck Park, Trailhead, Moonflower, MARC!)
      [455, 1178, 'double'], [595, 1178, 'double'], [735, 1178, 'double'], [855, 1178, 'double'],
      [1045, 1178, 'double'], [1175, 1178, 'double'], [1345, 1178, 'single'], [1535, 1178, 'single'],
      // W & E 100 South Streetlamps (Zax, Cafe Italiano, Fire Station, Ballparks South!)
      [485, 1900, 'single'], [645, 1900, 'single'], [815, 1900, 'single'],
      [1065, 1900, 'single'], [1215, 1900, 'single'], [1375, 1900, 'single'], [1535, 1900, 'single'],
      // Side-Street Corner Heritage Lamps (100 W, 100 E, 200 E, 400 E)
      [359, 1345, 'single'], [359, 1695, 'single'],
      [1281, 1365, 'single'], [1281, 1735, 'single'],
      [1461, 1735, 'single'], [1660, 1735, 'single'],
    ];
    ns.STREETLAMP_POINTS = localLamps.map(([lx, ly, variant]) => [lx + ox, ly + oy, variant || 'double']);
  }

  function drawFoodTruckParkPlaza(ctx) {
    const fp = ns.LANDMARKS.foodTruckPark;
    // Cedar rail fence + dark drop edge
    ctx.fillStyle = 'rgba(43, 22, 12, 0.25)';
    ctx.fillRect(fp.x - 2, fp.y - 2, fp.w + 12, fp.h + 12);
    S.outlineRect(ctx, fp.x - 6, fp.y - 6, fp.w + 12, fp.h + 12, '#8c552b', P.outline);
    S.rect(ctx, fp.x, fp.y, fp.w, fp.h, P.plazaGravel);

    // 1. Flagstone & Fine-Pebbled Gravel Courtyard (replacing clunky 16x16 tiles!)
    for (let y = fp.y + 4; y < fp.y + fp.h - 6; y += 10) {
      for (let x = fp.x + 4; x < fp.x + fp.w - 6; x += 12) {
        const r = hashInt(x, y);
        if (r > 0.62) {
          S.rect(ctx, x, y, 8, 6, P.plazaTile);
          S.rect(ctx, x + 1, y + 1, 6, 2, P.plazaTileLight);
        } else if (r < 0.25) {
          S.rect(ctx, x + 2, y + 2, 4, 2, '#c29963');
        }
      }
    }

    // Northern Timber Entry Archway onto W 100 North
    S.rect(ctx, fp.x + 146, fp.y - 10, 66, 18, P.plazaGravel);
    S.outlineRect(ctx, fp.x + 136, fp.y - 12, 12, 22, '#6e3b1e', P.outline);
    S.outlineRect(ctx, fp.x + 210, fp.y - 12, 12, 22, '#6e3b1e', P.outline);

    // Central Shaded Picnic Courtyard Island with flagstone border & lush turf
    const cx = fp.x + 86;
    const cy = fp.y + 92;
    S.outlineRect(ctx, cx, cy, 186, 114, '#c4a472', '#7d5b32');
    S.rect(ctx, cx + 8, cy + 8, 170, 98, P.grassBase);
    S.rect(ctx, cx + 12, cy + 12, 162, 90, P.grassLight);

    S.drawPicnicTable(ctx, cx + 44, cy + 38, '#e06a41');
    S.drawPicnicTable(ctx, cx + 94, cy + 38, '#2a9d8f');
    S.drawPicnicTable(ctx, cx + 144, cy + 38, '#f0b429');
    S.drawPicnicTable(ctx, cx + 68, cy + 80, '#d9483b');
    S.drawPicnicTable(ctx, cx + 122, cy + 80, '#4fa3d1');

    // Grand Wooden Overhead Park Signboard
    S.outlineRect(ctx, fp.x + 42, fp.y - 25, 276, 25, '#5c311b', P.outline);
    S.rect(ctx, fp.x + 46, fp.y - 21, 268, 17, '#8b4f2b');
    S.rect(ctx, fp.x + 46, fp.y - 21, 268, 2, '#c48349');
    ctx.fillStyle = '#ffe599';
    ctx.font = 'bold 11px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★ MOAB FOOD TRUCK PARK (39 W 100 N) ★', fp.x + 180, fp.y - 12);
  }

  function drawWoodenSign(ctx, x, y, text) {
    ctx.save();
    ctx.font = 'bold 10px "Silkscreen", monospace';
    const w = Math.max(82, ctx.measureText(text).width + 18);
    // Tiny wood signpost shadow
    ctx.fillStyle = 'rgba(43, 22, 12, 0.25)';
    ctx.fillRect(x - w / 2 + 2, y - 8, w, 20);
    S.outlineRect(ctx, x - w / 2, y - 11, w, 20, '#6e3d20', P.outline);
    S.rect(ctx, x - w / 2 + 2, y - 9, w - 4, 16, '#8f542e');
    S.rect(ctx, x - w / 2 + 2, y - 9, w - 4, 2, '#c48349');
    ctx.fillStyle = '#fff2cc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawValleyScenery(ctx, W, H, OX) {
    // 0. West Moab Scenic Details: Expanded Echo Canyon Floodplain, Real Carved Moonflower Box Canyon & Moab Local Controversies!
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 0b. MOAB LOCAL CONTROVERSY GROUND PADS (Expanded Riverfront Echo Canyon Floodplain, Built Lionsback Resort Grounds, UMTRA Mound & SITLA Lot!)
    // 1. EXPANDED ECHO CANYON RIVERBANK FLOODPLAIN FILL EMBANKMENT (stretches all the way down the cleared King's Bottom bench!)
    // Strictly +14.4px..+24.0px CLEAR west of paved Kane Creek Blvd!
    const echoPoly = [
      [-376, 2450], // North tip hugging Colorado River SE shoreline!
      [-468, 2556], // Upper-NW riverbank riprap levee!
      [-534, 2685], // Mid-SW riverbank riprap levee flush along Colorado River shoreline!
      [-560, 2845], // Reclaimed southern King's Bottom corner (old rock outcrop cleared!)
      [-438, 2872], // Southern SE corner cleanly NW of Kane Creek Blvd!
      [-392, 2758], // Mid-SE edge cleanly west of Kane Creek Blvd!
      [-328, 2608], // East edge cleanly west of Kane Creek Blvd!
      [-296, 2525], // NE corner cleanly west of Kane Creek Blvd!
    ];
    // 10-foot raised floodplain embankment drop-shadow along south & west edges
    ctx.fillStyle = 'rgba(54, 24, 14, 0.34)';
    ctx.beginPath();
    echoPoly.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px + 3, py + 7) : ctx.lineTo(px + 3, py + 7)));
    ctx.closePath();
    ctx.fill();
    // Terraced red-ochre compacted structural fill pad
    ctx.fillStyle = '#b57444';
    ctx.beginPath();
    echoPoly.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#63361c';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Brighter upper graded fill terrace inside embankment
    ctx.fillStyle = '#cf9662';
    ctx.beginPath();
    echoPoly.forEach(([px, py], idx) => {
      const ix = px + (px < -430 ? 7 : -7);
      const iy = py + (py < 2670 ? 7 : -7);
      if (idx === 0) ctx.moveTo(ix, iy);
      else ctx.lineTo(ix, iy);
    });
    ctx.closePath();
    ctx.fill();

    // Continuous heavy gray-sandstone riprap boulder flood levee tracing the ENTIRE NW/W Colorado River shoreline!
    const riprapSegs = [
      [[-376, 2450], [-468, 2556], 9],
      [[-468, 2556], [-534, 2685], 9],
      [[-534, 2685], [-560, 2845], 10],
    ];
    let ripIdx = 0;
    riprapSegs.forEach(([[x0, y0], [x1, y1], count]) => {
      for (let i = 0; i < count; i++) {
        const f = i / count;
        const rx = Math.round(x0 + (x1 - x0) * f);
        const ry = Math.round(y0 + (y1 - y0) * f);
        S.outlineRect(ctx, rx - 5, ry - 4, 10, 8, ripIdx % 2 === 0 ? '#7c756c' : '#968c80', '#3d332c');
        S.rect(ctx, rx - 3, ry - 3, 5, 3, '#b8afa2');
        ripIdx++;
      }
    });
    // Freshly cut riparian cottonwood stumps & felled trunks along the cleared riverfront!
    [
      [-406, 2514], [-450, 2566], [-494, 2628], [-530, 2694],
      [-544, 2758], [-546, 2816], [-482, 2838],
    ].forEach(([sx, sy], idx) => {
      S.outlineRect(ctx, sx - 4, sy - 3, 8, 6, '#7a4b2a', '#2b1810');
      S.rect(ctx, sx - 3, sy - 2, 6, 3, '#e8c492');
      S.rect(ctx, sx - 1, sy - 1, 2, 1, '#a66d3f');
      if (idx % 2 === 0) {
        S.outlineRect(ctx, sx + 5, sy + 1, 10, 4, '#6e4225', '#2b1810');
      }
    });
    // Internal dusty red-dirt construction haul road + short flush stub stopping cleanly outside Kane Creek Blvd's west curb!
    const echoHaulPts = [
      { x: -358, y: 2678 }, // Stops cleanly west of Kane Creek Blvd's west curb (0px asphalt overlap!)
      { x: -396, y: 2694 },
      { x: -454, y: 2742 },
      { x: -492, y: 2806 },
    ];
    traceRoadPath(ctx, echoHaulPts, true);
    ctx.strokeStyle = '#9e5d38';
    ctx.lineWidth = 14;
    ctx.stroke();
    traceRoadPath(ctx, echoHaulPts, true);
    ctx.strokeStyle = '#cfa074';
    ctx.lineWidth = 9;
    ctx.stroke();

    // 18 Phase-1 plat white survey pin flags dotting both upper & reclaimed southern King's Bottom terraces!
    [
      [-342, 2528], [-388, 2536], [-434, 2576], [-334, 2584], [-382, 2592],
      [-468, 2624], [-416, 2642], [-506, 2668], [-456, 2684], [-364, 2652],
      [-406, 2722], [-512, 2736], [-454, 2774], [-414, 2796], [-482, 2826],
      [-446, 2848], [-532, 2824], [-384, 2740],
    ].forEach(([fx, fy]) => {
      S.rect(ctx, fx, fy - 5, 1, 6, '#4a4f59');
      S.rect(ctx, fx + 1, fy - 5, 4, 3, '#ffffff');
      S.rect(ctx, fx + 2, fy - 4, 2, 1, '#ff4d4d');
    });
    // Bright orange construction silt-fence border tracing the perimeter!
    ctx.strokeStyle = '#ff6a1a';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    echoPoly.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    // (Echo Canyon protesters stand directly on natural sandy Kane Creek roadside terrain — zero rectangular pad!)

    // 2. ORGANIC LIONSBACK RESORT (WEST / NW SIDE OF SAND FLATS RD — NO BOXY SLAB, ZERO ROAD OVERLAP!)
    // Slender curved private desert resort lane stopping cleanly at the NW curb of Sand Flats Rd (1956, 2180)!
    const lbLanePts = [
      { x: 1954, y: 2176 }, // Meets NW shoulder of Sand Flats Rd cleanly without entering lanes!
      { x: 1924, y: 2144 },
      { x: 1894, y: 2110 },
      { x: 1852, y: 2076 },
    ];
    traceRoadPath(ctx, lbLanePts, true);
    ctx.strokeStyle = '#d6b88e';
    ctx.lineWidth = 13;
    ctx.stroke();
    traceRoadPath(ctx, lbLanePts, true);
    ctx.strokeStyle = '#5c5654';
    ctx.lineWidth = 9;
    ctx.stroke();

    // Compact natural travertine heated resort pool & steaming spa court nestled directly on the red slickrock!
    ctx.fillStyle = 'rgba(42, 18, 54, 0.24)';
    ctx.fillRect(1856, 2068, 60, 32);
    S.outlineRect(ctx, 1852, 2064, 60, 32, '#f4e4c6', '#8f6944');
    S.outlineRect(ctx, 1857, 2069, 32, 16, '#289ec4', '#3b2416');
    S.rect(ctx, 1859, 2071, 28, 12, '#4cc4e8');
    S.rect(ctx, 1861, 2072, 18, 3, '#9eeeff'); // sun glint on heated pool
    // Circular steaming spa hot tub
    ctx.fillStyle = '#3b2416';
    ctx.beginPath();
    ctx.arc(1900, 2076, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5ee0f5';
    ctx.beginPath();
    ctx.arc(1900, 2076, 5.5, 0, Math.PI * 2);
    ctx.fill();
    // Plush white resort loungers beside heated pool
    [1860, 1874].forEach((lx) => {
      S.outlineRect(ctx, lx, 2088, 9, 5, '#fffdf7', '#5e4532');
      S.rect(ctx, lx + 1, 2089, 4, 3, '#e07a5f');
    });
    // (Disdainful Moab locals now stand directly on the open natural red-rock terrain across Sand Flats Rd — zero pad!)

    // 3. Moab UMTRA 16M-Ton Uranium Tailings Mound Base & Mini DOE Rail Spur (cleanly tucked NW of US-191 & UT-279!)
    ctx.fillStyle = 'rgba(42, 18, 54, 0.25)';
    ctx.fillRect(256, 62, 88, 32);
    S.outlineRect(ctx, 254, 56, 84, 30, '#998972', '#3b2e26');
    S.rect(ctx, 258, 59, 76, 17, '#b8a88e');
    S.rect(ctx, 266, 62, 60, 9, '#cfc2aa'); // flat remediated tailings cap
    // Short DOE rail spur running along south base of the pile (100% clear of UT-279!)
    S.rect(ctx, 250, 90, 92, 5, '#594b42');
    for (let tx = 252; tx < 340; tx += 6) S.rect(ctx, tx, 89, 2, 7, '#3b2b20');
    S.rect(ctx, 250, 91, 92, 1, '#cfd8e3');
    S.rect(ctx, 250, 94, 92, 1, '#cfd8e3');

    // SITLA Spanish Valley Auction Parcel (cleanly centered between US-191 South & Spanish Valley Dr, well clear of neighboring ranch!)
    S.outlineRect(ctx, 1540, 3768, 82, 60, '#d4a674', '#7a4b2a');
    S.rect(ctx, 1544, 3772, 74, 52, '#e6be8c');
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(1542, 3770, 78, 56);
    ctx.setLineDash([]);

    const westAndLakeTrails = [
      { pts: [{ x: -495, y: 1815 }, { x: -540, y: 1765 }, { x: -575, y: 1720 }], col: '#80d47e' },
      { pts: [{ x: -135, y: 745 }, { x: -195, y: 690 }, { x: -245, y: 650 }], col: '#fff0c7' },
      // Moab Rim Trail climbing strictly east of Kane Creek Blvd curb!
      { pts: [{ x: -94, y: 2354 }, { x: -64, y: 2398 }, { x: -32, y: 2445 }], col: '#fff0c7' },
      // Amasa Back / Captain Ahab singletrack climbing west above King's Bottom!
      { pts: [{ x: -556, y: 3000 }, { x: -608, y: 2992 }, { x: -642, y: 3022 }], col: '#fff0c7' },
      { pts: [{ x: 1720, y: 4094 }, { x: 1752, y: 4068 }, { x: 1768, y: 4046 }], col: '#fff0c7' },
      // PIPE DREAM TRAIL (4.7-mi technical MTB singletrack hugging the western Moab Rim cliff base from Hidden Valley TH -> Aspen Ave / Kane Creek Blvd!)
      {
        pts: [
          { x: 1068, y: 3405 }, // Hidden Valley / Pipe Dream South TH (Rimrock Rd)
          { x: 1035, y: 3315 },
          { x: 995, y: 3205 },
          { x: 945, y: 3095 },
          { x: 915, y: 2975 },  // Mid Pipe Dream bench cut!
          { x: 865, y: 2865 },
          { x: 805, y: 2755 },
          { x: 735, y: 2645 },
          { x: 665, y: 2545 },
          { x: 585, y: 2455 },
          { x: 515, y: 2365 },  // North End at Kane Creek Blvd / Aspen Ave!
        ],
        col: '#9be884',
      },
      // HIDDEN VALLEY TRAIL (Steep 600-ft cliff switchbacks climbing UP into the perched Hidden Valley hanging canyon -> Petroglyphs -> Moab Rim Pass!)
      {
        pts: [
          { x: 1068, y: 3405 }, // Hidden Valley Trailhead (Rimrock Rd)
          { x: 1018, y: 3384 }, // Steep cliff switchback 1
          { x: 1028, y: 3352 }, // Hairpin 1 east
          { x: 966, y: 3356 },  // Hairpin 2 west climbing Wingate wall!
          { x: 974, y: 3312 },  // Hairpin 3 east
          { x: 912, y: 3294 },  // Final rim push
          { x: 855, y: 3252 },  // Topping the carved sandstone rim notch!
          { x: 805, y: 3212 },  // Entering Hidden Valley hanging canyon!
          { x: 725, y: 3155 },  // Winding NW through Hidden Valley floor
          { x: 605, y: 3045 },
          { x: 485, y: 2915 },
          { x: 395, y: 2795 },  // Ancient Hidden Valley Petroglyphs!
          { x: 305, y: 2705 },  // Moab Rim saddle pass!
        ],
        col: '#fff3cf',
      },
      // Mill Creek Falls Canyon Trail (from Powerhouse Dam Trailhead lot up along Mill Creek to the Waterfall & Swimming Hole!)
      {
        pts: [
          { x: 1884, y: 2536 },
          { x: 1924, y: 2518 },
          { x: 1978, y: 2504 },
          { x: 2028, y: 2498 },
        ],
        col: '#fff3cf',
      },
    ];
    westAndLakeTrails.forEach(({ pts, col }) => {
      traceRoadPath(ctx, pts, true);
      ctx.strokeStyle = col === '#9be884' ? '#264d24' : '#5c311b';
      ctx.lineWidth = 6;
      ctx.setLineDash([6, 5]);
      ctx.stroke();
      traceRoadPath(ctx, pts, true);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.8;
      ctx.setLineDash([6, 5]);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();

    // Powerhouse Dam Trailhead gravel parking lot, parked hiker rigs & historic masonry dam weir on Mill Creek!
    S.outlineRect(ctx, 1872, 2530, 34, 20, '#c7a474', '#6e4e2d');
    S.rect(ctx, 1875, 2533, 28, 14, '#dbb98a');
    S.drawPixelVehicle(ctx, 1882, 2540, '#3b9ab0', true, 1);
    S.drawPixelVehicle(ctx, 1896, 2540, '#e06a41', true, 1);
    // Historic stone Powerhouse Dam masonry weir across Mill Creek just north of the trailhead lot
    S.outlineRect(ctx, 1880, 2480, 12, 22, '#9c9288', P.outline);
    S.rect(ctx, 1882, 2482, 8, 4, '#d9d2c7');
    S.rect(ctx, 1883, 2487, 6, 12, '#82e6e2'); // foaming spillway over old dam!

    // Hidden Valley / Pipe Dream South Trailhead gravel parking lot & parked Moab trail rigs (Rimrock Rd)!
    S.outlineRect(ctx, 1046, 3392, 44, 24, '#c7a474', '#6e4e2d');
    S.drawPixelVehicle(ctx, 1064, 3403, '#2a9d8f', false, -1);
    S.drawPixelVehicle(ctx, 1080, 3408, '#e06a41', false, -1);
    // Stacked stone cairns along Hidden Valley & Pipe Dream!
    [[922, 3330], [848, 3242], [658, 3095], [452, 2872], [932, 3065], [768, 2705]].forEach(([cx, cy]) => {
      S.rect(ctx, cx - 3, cy, 6, 3, '#7a301a');
      S.rect(ctx, cx - 2, cy - 3, 4, 3, '#c7572e');
      S.rect(ctx, cx - 1, cy - 5, 2, 2, '#f0a672');
    });

    // REAL CARVED MOONFLOWER BOX CANYON INTERIOR (38°33'17"N 109°35'12"W — strictly +19px CLEAR east of Kane Creek Blvd!)
    // Shaded sandstone slot floor, delicate USGS NHD intermittent spring stream (FCode 46003), back-canyon emerald pool,
    // dark-varnish north wall petroglyph panel, tiny BLM walk-in camper tent & scree boulders!
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const moonFloorPts = [
      { x: -186, y: 2494 }, // Mouth strictly +19.2px CLEAR east of Kane Creek Blvd curb!
      { x: -142, y: 2520 },
      { x: -98, y: 2552 },
      { x: -58, y: 2586 },  // Shaded box-end amphitheater!
    ];
    // 1. Cool royal-plum canyon shadow rim + recessed sandy floor + winding canyon footpath
    traceRoadPath(ctx, moonFloorPts, true);
    ctx.strokeStyle = 'rgba(54, 20, 48, 0.52)';
    ctx.lineWidth = 28;
    ctx.stroke();
    traceRoadPath(ctx, moonFloorPts, true);
    ctx.strokeStyle = '#c89b6e';
    ctx.lineWidth = 21;
    ctx.stroke();
    traceRoadPath(ctx, moonFloorPts, true);
    ctx.strokeStyle = '#e6c696';
    ctx.lineWidth = 11;
    ctx.stroke();

    // 2. Delicate USGS NHD Intermittent Spring Stream (FCode 46003) flowing NW down canyon floor (+23.6px CLEAR of road!)
    const moonSpringPts = [
      { x: -60, y: 2584 },
      { x: -102, y: 2554 },
      { x: -146, y: 2522 },
      { x: -182, y: 2496 },
    ];
    traceRoadPath(ctx, moonSpringPts, true);
    ctx.strokeStyle = '#593242';
    ctx.lineWidth = 6.2;
    ctx.stroke();
    traceRoadPath(ctx, moonSpringPts, true);
    ctx.strokeStyle = '#6cded8';
    ctx.lineWidth = 4.2;
    ctx.stroke();
    traceRoadPath(ctx, moonSpringPts, true);
    ctx.strokeStyle = '#28a4c9';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // 3. Shaded back-canyon emerald seasonal waterfall pool at box-end amphitheater!
    ctx.fillStyle = '#3b1c36';
    ctx.beginPath();
    ctx.ellipse(-57, 2586, 11, 8, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#248fa8';
    ctx.beginPath();
    ctx.ellipse(-57, 2586, 9, 6, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#79ebe6';
    ctx.beginPath();
    ctx.ellipse(-58, 2585, 6, 3.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    S.rect(ctx, -60, 2583, 4, 2, '#f5feff'); // tiny seasonal trickle foam highlight!
    ctx.restore();

    // 4. Dark-varnish north wall Moonflower Petroglyph Panel + tiny BLM walk-in tent + canyon scree boulders!
    S.outlineRect(ctx, -152, 2497, 20, 10, '#4a2434', P.outline);
    S.rect(ctx, -148, 2500, 3, 2, '#fff0c7');
    S.rect(ctx, -147, 2502, 1, 3, '#fff0c7');
    S.rect(ctx, -142, 2500, 4, 2, '#f5d493');
    S.rect(ctx, -136, 2501, 2, 3, '#fff0c7');
    // Tiny BLM walk-in canyon-mouth camp tent (+38px clear east of Kane Creek Blvd!)
    S.outlineRect(ctx, -178, 2510, 12, 9, '#e07a5f', P.outline);
    S.rect(ctx, -174, 2513, 4, 6, '#3b1f12');
    S.drawRedBoulder(ctx, -124, 2544, 16, 10);
    S.drawRedBoulder(ctx, -84, 2576, 18, 11);

    // 1. Rich Lived-In Moab Neighborhoods & Satellite-Guided Town Fill (170+ Stardew cottages, adobes, parking lots, gas stations, churches, hotel pools & gardens!)
    const townProps = [
      // North Moab & US-191 hotel / gas / residential corridor (H.M.K. Elementary sits at x:424..560, y:448..522!)
      [355, 455, 'motel'], [602, 475, 'ranch'], [678, 485, 'gas'], [265, 485, 'cottage'], [355, 515, 'adobe'],
      [1125, 455, 'motel'], [1048, 515, 'pool'], [1195, 515, 'adobe'], [1290, 495, 'ranch'], [1395, 515, 'cottage'], [1505, 515, 'adobe'], [1615, 515, 'ranch'], [1705, 515, 'cottage'],
      [1145, 615, 'cottage'], [1235, 615, 'adobe'], [1335, 615, 'ranch'], [1435, 615, 'cottage'], [1545, 615, 'adobe'], [1635, 615, 'garden'], [1065, 635, 'adobe'],
      [1145, 705, 'ranch'], [1245, 705, 'cottage'], [1355, 705, 'adobe'], [1455, 705, 'garden'], [1555, 705, 'ranch'], [1635, 705, 'pool'], [1065, 735, 'cottage'],
      [1185, 790, 'cottage'], [1385, 790, 'adobe'], [1535, 790, 'cottage'], [1625, 790, 'ranch'], [1105, 795, 'garden'], [1325, 795, 'ranch'],
      [1720, 650, 'cottage'], [1720, 745, 'adobe'], [1720, 845, 'garden'], [1720, 585, 'ranch'],

      // North-West residential blocks (500 W -> 100 W, Park Dr -> Care Campus Dr — leaving 1240..1360 open for Moab Regional Hospital!)
      [225, 800, 'cottage'], [305, 800, 'adobe'], [265, 865, 'garden'],
      [225, 925, 'ranch'], [305, 925, 'garden'], [265, 975, 'cottage'],
      [225, 1025, 'adobe'], [305, 1025, 'cottage'], [315, 1115, 'ranch'],
      [225, 1118, 'church'],

      // West Downtown blocks (100 W -> Main St, north of Food Truck Park — Hoodoo Moab hotel & downtown parking!)
      [465, 650, 'motel'], [555, 650, 'pool'], [655, 655, 'adobe'], [745, 645, 'gas'],
      [465, 765, 'cottage'], [575, 765, 'adobe'], [685, 765, 'cottage'], [765, 765, 'garden'],
      [465, 935, 'cottage'], [565, 935, 'ranch'], [675, 935, 'adobe'], [765, 935, 'cottage'], [515, 995, 'garden'], [625, 995, 'cottage'],
      [465, 1055, 'motel'], [565, 1055, 'pool'], [675, 1055, 'parking'], [765, 1055, 'cottage'], // Hoodoo Moab courtyard!

      // East Side Commercial Hotel & Retail Plaza (Main St -> 100 E, 200 N -> 100 N) + Residential East of 100 E!
      [1048, 624, 'storefront'], [1048, 790, 'storefront'], // Continuous East Main St historic brick storefronts!
      [1048, 945, 'storefront'], [1048, 1025, 'storefront'], // Main St retail strip opposite Love Muffin / Rooted Vine / Doughbird!
      [1185, 1015, 'courtyard_hotel'], [1142, 1068, 'pool'], // Satellite-true Downtown Main St Hotel & Pool!
      [1385, 945, 'ranch'], [1535, 945, 'cottage'], [1625, 945, 'adobe'],
      [1385, 1060, 'church'], [1535, 1060, 'adobe'], [1625, 1060, 'cottage'],
      [1335, 1005, 'cottage'], [1575, 1005, 'garden'], [1385, 1125, 'adobe'], [1545, 1125, 'ranch'], [1635, 1125, 'cottage'],

      // East Side Commercial Core North of Center St (100 N -> Center St, Main -> 100 E) & Residential East of 100 E!
      [1238, 1345, 'storefront'], [1238, 1425, 'solar_annex'], // Historic 100 E commercial storefronts fronting the shared downtown lot!
      [1065, 1455, 'plaza_court'], // Cozy brick bistro courtyard between Moab Garage Co. & Dos Más!
      [1345, 1285, 'cottage'], [1415, 1285, 'ranch'], [1535, 1285, 'adobe'], [1625, 1285, 'cottage'],
      [1385, 1326, 'pool'], [1535, 1355, 'cottage'], [1625, 1355, 'adobe'], [1720, 1355, 'garden'],

      // South-West Downtown Commercial Plaza, Free Parking & Resort Inn (500 W -> Main St, Center St -> 200 S — Satellite-True!)
      [225, 1685, 'cottage'], [315, 1685, 'ranch'], [225, 1785, 'adobe'], [315, 1785, 'garden'],
      [568, 1632, 'solar_annex'], [638, 1646, 'storefront'], [712, 1646, 'storefront'], [786, 1646, 'storefront'], // Continuous 4-building W Center St Commercial Row!
      [742, 1732, 'plaza_court'], // Shaded Downtown Brick Pocket Plaza & Fountain behind Pasta Jay's & Peace Tree!
      [656, 1742, 'solar_annex'], // Moab Outdoor Gear & Bike Rental Courtyard connecting Free Parking to the Brick Plaza!
      [485, 1842, 'storefront'], [758, 1838, 'storefront'], // W 100 S shops flanking El Local!
      [225, 2062, 'cottage'], [315, 2062, 'ranch'],
      [624, 2088, 'courtyard_hotel'], [624, 2154, 'pool'], // Satellite-true terracotta Moab Resort Inn & Pool cleanly SOUTH of Mill Creek & EAST of Pack Creek!
      [874, 1962, 'storefront'], [874, 2060, 'storefront'], // Continuous West Main St historic storefronts cleanly framing Mill Creek!
      [225, 2138, 'garden'], [315, 2138, 'cottage'],

      // South-East Downtown Commercial Rear Plaza (Main -> 100 E) & Residential East of 100 E (Center St -> 300 S)
      [1146, 1824, 'plaza_court'], [1232, 1824, 'storefront'], // Shaded Center St rear brick courtyard & historic 100 E gallery!
      [1190, 2002, 'courtyard_hotel'], [1190, 2066, 'pool'], // Satellite-true U-shaped Sandstone Courtyard Motel & Pool cleanly north of Mill Creek!
      [1365, 2025, 'cottage'], [1435, 2025, 'garden'], [1530, 2025, 'adobe'], [1625, 2025, 'ranch'],
      [1385, 2115, 'ranch'], [1530, 2115, 'cottage'], [1625, 2115, 'pool'],
      [1720, 995, 'adobe'], [1720, 1095, 'cottage'], [1720, 1665, 'adobe'], [1720, 1795, 'cottage'], [1720, 1995, 'cottage'],
      [1720, 2105, 'garden'], [1720, 2245, 'ranch'],

      // South Moab, Kane Creek & Mill Creek neighborhoods (Grand County High School occupies x:1358..1628, y:2450..2645; Rotary Park occupies x:1684..1776, y:2536..2624!)
      [565, 2275, 'ranch'], [665, 2275, 'cottage'], [775, 2275, 'adobe'], [845, 2365, 'parking'], [455, 2275, 'adobe'],
      [1135, 2275, 'ranch'], [1225, 2275, 'cottage'], [1335, 2275, 'adobe'],
      [1220, 2405, 'pool'], [1385, 2398, 'parking'], [1565, 2318, 'cottage'],
      [1385, 2692, 'adobe'], [1485, 2692, 'cottage'], [1595, 2692, 'garden'], [1675, 2692, 'ranch'],
      [615, 2485, 'ranch'], [715, 2565, 'cottage'], [805, 2625, 'adobe'], [895, 2685, 'ranch'], [888, 2498, 'cottage'],
      [915, 2785, 'cottage'], [995, 2855, 'adobe'], [1485, 2845, 'ranch'], [1575, 2845, 'cottage'], [1365, 2905, 'adobe'],

      // Spanish Valley ranches, desert homesteads & quiet neighborhoods (Grand Valley Cemetery sits at x:1656..1760, y:2925..3037!)
      [1135, 2975, 'ranch'], [1205, 3045, 'adobe'], [1045, 3055, 'cottage'], [1285, 3115, 'gas'],
      [1018, 2945, 'adobe'], [1085, 3145, 'cottage'], [1145, 3425, 'ranch'], [1285, 3685, 'adobe'],
      [1525, 2935, 'ranch'], [1695, 2715, 'cottage'], [1635, 2825, 'adobe'],
      [1185, 3185, 'ranch'], [1275, 3245, 'cottage'], [1115, 3255, 'garden'], [1625, 3245, 'church'],
      [1745, 3325, 'ranch'], [1765, 2865, 'cottage'],
      [1355, 3445, 'cottage'], [1395, 3605, 'ranch'], [1265, 3425, 'adobe'],
      [1765, 3505, 'ranch'], [1765, 3585, 'cottage'], [1765, 3665, 'garden'],
      [1235, 3625, 'garden'], [1415, 3665, 'cottage'], [1565, 3655, 'adobe'], [1610, 3720, 'ranch'],
      // South Spanish Valley ranches & homesteads leading down to Old Airport Rd & Ken's Lake!
      [1335, 3810, 'ranch'], [1526, 3895, 'adobe'], [1745, 3845, 'cottage'],
      [1315, 3965, 'garden'], [1695, 3935, 'ranch'], [1785, 3955, 'adobe'],
      [1295, 4095, 'cottage'], [1432, 4065, 'ranch'],
    ];
    townProps.forEach(([x, y, style], idx) => S.drawTownPropHouse(ctx, x, y, style, idx));

    // Export World-Space Nighttime Window Light Coordinates for ALL Storefronts, Hotels, Cottages & Motels!
    // (So EVERY building in Downtown Moab glows warm *Octopath II* golden-amber at Sunset & Starry Night!)
    const propWinPts = [];
    const propOx = OX || ns.MOAB_OFFSET_X || 680;
    const propOy = ns.MOAB_OFFSET_Y || 1480;
    townProps.forEach(([px, py, style], idx) => {
      const wx = px + propOx;
      const wy = py + propOy;
      if (style === 'storefront') {
        propWinPts.push([wx - 22, wy - 13, 9, 8, false, idx], [wx - 6, wy - 13, 9, 8, false, idx + 1], [wx + 10, wy - 13, 9, 8, false, idx + 2]);
        propWinPts.push([wx - 25, wy + 2, 16, 9, true, idx], [wx + 9, wy + 2, 16, 9, true, idx + 1]);
      } else if (style === 'courtyard_hotel') {
        for (let gx = -38; gx <= 26; gx += 16) {
          propWinPts.push([wx + gx, wy - 12, 8, 9, false, idx + gx]);
          propWinPts.push([wx + gx + 9, wy + 6, 5, 6, true, idx + gx + 1]);
        }
      } else if (style === 'solar_annex') {
        propWinPts.push([wx - 23, wy - 5, 28, 14, true, idx]);
      } else if (style === 'motel') {
        for (let mx = -22; mx <= 10; mx += 16) propWinPts.push([wx + mx + 9, wy + 2, 5, 5, false, idx + mx]);
      } else if (style === 'cottage' || style === 'adobe') {
        propWinPts.push([wx - 14, wy, 9, 7, false, idx]);
      } else if (style === 'ranch') {
        propWinPts.push([wx - 21, wy - 1, 10, 7, false, idx], [wx + 6, wy - 1, 10, 7, false, idx + 1]);
      }
    });
    ns.PROP_NIGHT_WINDOWS = propWinPts;

    // Tiny parked Moab Jeeps, Subarus & camper vans in Downtown Parking Lots, Angled E Center St Bays & Trailheads!
    [
      [715, 628, '#d9483b', false, 1],
      [1622, 1980, '#2a9d8f', true, 1],
      [425, 2292, '#f0b429', false, 1],
      [615, 420, '#457b9d', false, -1],
      [510, 695, '#e76f51', false, 1],
      [1295, 665, '#4d8a4b', false, -1],
      [265, 865, '#3b9ab0', false, 1],
      [1435, 2075, '#d9483b', false, 1],
      [1878, 2225, '#2a9d8f', true, -1], // Slickrock Trailhead Jeep!
      // Downtown Free Parking & EV Asphalt Plaza (408..614, 1666..1792) parked rigs!
      [432, 1680, '#4ea352', true, 1], [464, 1680, '#3b9ab0', true, 1], [528, 1680, '#e06a41', true, 1], [576, 1680, '#f0b429', true, 1],
      [448, 1776, '#d9483b', true, -1], [512, 1776, '#457b9d', true, -1], [576, 1776, '#f2e8d5', true, -1],
      // Shared Downtown Rear Parking Court (1098..1214, 1310..1424) parked cars!
      [1122, 1324, '#e63946', true, 1], [1154, 1324, '#2a9d8f', true, 1], [1186, 1324, '#f0b429', true, 1],
      [1138, 1408, '#457b9d', true, -1], [1186, 1408, '#e06a41', true, -1],
      // Center St Rear Parking Court (1098..1262, 1680..1766) parked cars!
      [1122, 1694, '#4d8a4b', true, 1], [1170, 1694, '#d9483b', true, 1], [1234, 1694, '#f0b429', true, 1],
      [1154, 1752, '#3b6ea5', true, -1], [1218, 1752, '#e76f51', true, -1],
      // NE Main & 100 N Hotel Lot + SW Resort Lot (cleanly south of Mill Creek!) parked cars!
      [1126, 906, '#2a9d8f', true, 1], [1190, 906, '#d9483b', true, 1], [1238, 906, '#f2e8d5', true, 1],
      [682, 2082, '#e06a41', true, 1], [746, 2082, '#457b9d', true, 1], [778, 2136, '#f0b429', true, -1],
    ].forEach(([x, y, col, vert, dir]) => S.drawPixelVehicle(ctx, x, y, col, vert, dir));

    // 2. Red-rock boulders & canyon talus (strictly clear of H.M.K. Elementary, Matheson Wetlands & High School!)
    const boulders = [
      [1120, 325, 44, 24], [1380, 385, 48, 28], [1610, 460, 44, 26],
      [1745, 920, 38, 24], [1764, 1368, 38, 22],
      [255, 2060, 36, 22], [445, 2540, 46, 28], [625, 2690, 42, 26],
      [1520, 2860, 44, 26], [1220, 240, 38, 22],
      [1695, 550, 40, 24], [285, 2420, 44, 26], [1795, 2265, 38, 22],
      // Rich red-rock talus boulders flanking Pipe Dream Trail & western US-191 foothills (cleanly off-trail!)
      [575, 2545, 36, 22], [705, 2715, 38, 22], [818, 2895, 40, 24],
      [925, 3165, 38, 22], [1054, 3274, 34, 20], [1085, 3615, 42, 24],
      [1145, 3835, 40, 24], [1165, 4065, 38, 22],
      [968, 2875, 30, 18], [1052, 3095, 32, 20], [1105, 3285, 30, 18], [1195, 3725, 34, 20],
      // Natural sculpted 16-bit Moab red-rock talus boulders framing southern Kane Springs Canyon (NO flat trapezoid rock!)
      [-376, 2962, 28, 18], [-392, 3045, 26, 16], [-348, 3165, 30, 18], [-556, 3164, 26, 16],
    ];
    boulders.forEach(([x, y, w, h]) => S.drawRedBoulder(ctx, x, y, w, h));

    // 3. Desert Cacti & Flowering Rabbitbrush
    const cacti = [
      [1185, 380], [1450, 470], [1615, 540], [535, 610],
      [255, 995], [215, 1460], [1714, 1146], [545, 2115],
      [355, 2520], [735, 2740], [1745, 2140],
      [1310, 285], [1515, 350], [320, 485], [1815, 2140],
      // Cacti & yucca along Pipe Dream, Hidden Valley & West US-191 slopes!
      [685, 2625], [825, 2815], [965, 3015], [1055, 3225], [1095, 3515], [1145, 3745], [1225, 3965],
      [545, 2975], [685, 3135], [1025, 2895], [1135, 3115],
    ];
    cacti.forEach(([x, y]) => S.drawCactus(ctx, x, y));

    const shrubs = [
      [625, 445], [1120, 560], [1340, 560], [1510, 560], [580, 995],
      [1235, 995], [1485, 1020], [1595, 1340], [245, 1690], [565, 1745],
      [1315, 2425], [755, 2610], [1815, 2655],
      [1240, 360], [1420, 450], [1660, 745], [450, 2120], [820, 2780],
      // Golden rabbitbrush & sagebrush filling western US-191 foothills!
      [615, 2505], [725, 2675], [865, 2845], [975, 3045], [1045, 3235], [1115, 3495], [1165, 3715], [1215, 3915],
      [965, 2935], [1065, 2995], [1125, 3175], [1075, 3315], [1175, 3575], [1255, 3765],
    ];
    shrubs.forEach(([x, y]) => S.drawDesertShrub(ctx, x, y));
    // Pinyon-juniper trees dotted across the western Moab Rim foothills & Angel Rock Rd!
    [
      [955, 2845], [1025, 2975], [1095, 3095], [1055, 3275], [1135, 3465],
      [1115, 3555], [1165, 3675], [1225, 3825], [1245, 3995], [875, 2755],
    ].forEach(([jx, jy]) => drawRimJuniper(ctx, jx, jy));

    // 4. Lush Cottonwoods along Mill Creek, Wetlands, and Downtown / Neighborhood Shade Spots
    const trees = [
      [1862, 2464], [1770, 2480], [1615, 2445], [1540, 2395],
      [1345, 2265], [1165, 2140], [765, 1995], [540, 1945], [275, 1915],
      [105, 540], [95, 860], [98, 1220], [94, 1620], [102, 2060],
      [1160, 895], [1365, 1300], [1515, 1300], [1345, 2070],
      [1215, 2380], [1335, 2595], [790, 455], [1030, 325], [460, 610],
      // Extra lush neighborhood shade trees, street-corner cottonwoods & civic lawn trees (cleanly clear of parking lots & plazas!)
      [1285, 560], [1495, 665], [1295, 745], [265, 860], [265, 1075],
      [520, 800], [635, 990], [1465, 995], [1465, 1385],
      [375, 2085], [1455, 2075], [1175, 2310], [670, 2525],
      [1085, 515], [1345, 505], [1565, 505], [1675, 575], [1195, 665], [1405, 665], [1605, 665],
      [425, 705], [625, 715], [735, 815], [515, 885], [715, 985], [425, 1005],
      [1345, 1115], [1505, 1095], [1665, 1025],
      [1314, 1466], [1468, 1445], [1585, 1445], [1685, 1445],
      [275, 1645], [275, 1835], [412, 1848], [802, 1732],
      [1092, 1858], [1268, 1858], [1445, 2155], [1665, 2065],
      [415, 2115], [556, 2056], [815, 2115], [525, 2245], [725, 2245], [1265, 2325],
      [1185, 2865], [1325, 3045], [1515, 3165], [1645, 3265], [1375, 3365],
      // Spanish Valley cottonwood groves along Pack Creek banks, ranches, Arena & Ken's Lake shoreline!
      [1468, 3095], [1515, 3335], [1592, 3465], [1695, 3585],
      [1245, 3125], [1295, 3345], [1345, 3545], [1745, 3455],
      [1685, 3785], [1725, 3895], [1785, 3965],
      [1585, 4156], [1625, 4145], [1705, 4146], [1772, 4195], [1772, 4290], [1585, 4315], [1695, 4322],
      // West Moab Fremont cottonwoods along Potash Rd, Moonflower Box Canyon & lush southern Kane Springs Creek (ALL strictly clear of roads!)
      [-95, 720], [-145, 795], [-235, 1185], [-345, 1525], [-435, 1865],
      // Moonflower Box Canyon shaded cottonwoods (strictly east of Kane Creek Blvd!)
      [-158, 2528], [-116, 2560], [-78, 2566],
      // Real southern Kane Springs Creek cottonwood gallery (strictly along creek / clear of dirt Kane Springs Rd!)
      [-524, 2948], [-422, 3032], [-418, 3112], [-438, 3188], [-398, 3268], [-380, 3348], [-404, 3432], [-396, 3522], [-348, 3605],
    ];
    trees.forEach(([x, y]) => S.drawCottonwoodTree(ctx, x, y, 0.9));

    // 5. Crisp Street Name Labels
    ctx.save();
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ns.LANDMARKS.streetLabels.forEach((lbl) => {
      ctx.save();
      ctx.translate(lbl.x, lbl.y);
      if (lbl.angle) ctx.rotate(lbl.angle);
      const w = ctx.measureText(lbl.text).width + 12;
      ctx.fillStyle = 'rgba(42, 20, 46, 0.84)';
      ctx.fillRect(-w / 2, -8, w, 16);
      ctx.strokeStyle = 'rgba(250, 214, 130, 0.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-w / 2, -8, w, 16);
      ctx.fillStyle = '#fff0cb';
      ctx.fillText(lbl.text, 0, 1);
      ctx.restore();
    });
    ctx.restore();

    // 6. Wooden Valley Signposts
    ns.LANDMARKS.signposts.forEach((sp) => drawWoodenSign(ctx, sp.x, sp.y, sp.text));
  }

  // ===================================================================================================
  // ARCHES NATIONAL PARK HIGH DESERT PLATEAU + WEST US-191 NW / MOAB BRANDS (y: 0..1480)
  // ===================================================================================================
  function drawArchesNationalPark(ctx, W, OY, OX, hasDem) {
    const ox = OX || 0;
    const westEdge = -ox - 24;

    // 1. Towering Northern Arches Rim Mesas (fallback if DEM absent) & Snow-Capped LA SAL MOUNTAINS on NE Horizon!
    if (!hasDem) {
      drawSculptedMesa(ctx, -ox - 20, -22, W + ox + 40, 56, 30, { shadowX: 0, shadowY: 14, noTrees: true });
      [
        [-690, 10, 355, 50, 40],
        [-345, 12, 335, 52, 42],
        [-18, 12, 340, 52, 42],
        [320, 8, 290, 48, 40],
        [608, 4, 340, 46, 38],
        [950, 8, 365, 48, 40],
        [1315, 10, 265, 46, 38],
      ].forEach(([bx, by, bw, bh, ch]) => {
        drawSculptedMesa(ctx, bx, by, bw, bh, ch, { shadowX: 8, shadowY: 14 });
      });
    }

    // Snow-Capped LA SAL MOUNTAIN PEAKS (*Octopath Traveler II* faceted alpine twilight ridges across NE horizon!)
    const peaks = [
      { cx: 1620, baseY: 96, w: 225, h: 90 },
      { cx: 1825, baseY: 96, w: 270, h: 102 },
      { cx: 2045, baseY: 96, w: 265, h: 98 },
      { cx: 2275, baseY: 96, w: 280, h: 106 },
      { cx: 2495, baseY: 96, w: 250, h: 94 },
    ];
    peaks.forEach((pk) => {
      for (let row = 0; row < pk.h; row += 3) {
        const ratio = row / pk.h;
        const halfW = Math.round((pk.w / 2) * ratio);
        const py = pk.baseY - pk.h + row;
        const snowLine = 0.40 + Math.sin(row * 0.25 + pk.cx) * 0.05;
        S.rect(ctx, pk.cx - halfW, py, halfW, 3, ratio < snowLine ? P.mtnSnow : P.mtnBase);
        S.rect(ctx, pk.cx, py, halfW, 3, ratio < snowLine + 0.05 ? P.mtnSnowShade : P.mtnShade);
        // Sunlit alpine ridge edge highlight
        if (halfW > 6) {
          S.rect(ctx, pk.cx - halfW, py, 4, 3, ratio < snowLine ? '#ffffff' : '#8584b3');
          S.rect(ctx, pk.cx - 2, py, 3, 3, ratio < snowLine ? '#ffeccc' : '#736fa1');
        }
      }
    });
    if (!hasDem) {
      // Sculpted red-rock foothill mesas organically anchoring the La Sal Mountain base!
      drawSculptedMesa(ctx, 1435, 76, 265, 36, 28, { shadowX: 6, shadowY: 10 });
      drawSculptedMesa(ctx, 1695, 74, 280, 38, 30, { shadowX: 6, shadowY: 10 });

      // Far-Western (West of US-191 NW / Moab Brands) & Eastern Framing Canyon Escarpments!
      drawSideCanyonWall(ctx, 'west', 85, 340, (y) => -620 + Math.sin(y * 0.012) * 16, W, 1, westEdge);
      drawSideCanyonWall(ctx, 'west', 640, OY - 20, (y) => -610 + Math.sin(y * 0.014) * 16, W, 1, westEdge);
      drawSideCanyonWall(ctx, 'east', 105, OY - 20, (y) => 1855 - Math.sin(y * 0.011 + 0.4) * 24 - Math.cos(y * 0.027) * 12, W, 1);

      // West US-191 NW / Moab Brands & Gemini Bridges Red-Rock Mesas!
      drawSculptedMesa(ctx, -565, 145, 255, 78, 40, { shadowX: 10, shadowY: 12 });
      drawSculptedMesa(ctx, -235, 245, 195, 72, 38, { shadowX: 8, shadowY: 12 });
      drawSculptedMesa(ctx, -575, 965, 265, 86, 42, { shadowX: 10, shadowY: 14 });
      drawSculptedMesa(ctx, -255, 1145, 235, 78, 40, { shadowX: 10, shadowY: 14 });
      drawSculptedMesa(ctx, -180, 415, 155, 58, 30, { shadowX: 8, shadowY: 10 });
      drawSculptedMesa(ctx, -45, 655, 138, 52, 28, { shadowX: 8, shadowY: 10 });

      // 1b. Salt Valley, Herdina Park, Willow Springs & Courthouse Pasture Red-Rock Geology (fills western Arches richly!)
      const westArchesMesas = [
        [155, 435, 168, 62, 32],   // Klondike south ridge
        [425, 425, 178, 66, 34],   // Salt Valley west rim
        [715, 465, 142, 54, 28],   // Salt Valley bench
        [255, 615, 195, 68, 36],   // Herdina Park / Eye of the Whale mesa!
        [545, 635, 172, 60, 32],   // Mid Salt Valley dome
        [815, 665, 145, 56, 30],   // Panorama West butte
        [115, 955, 185, 64, 34],   // Willow Springs south rim
        [415, 975, 192, 68, 36],   // Courthouse Pasture mesa
        [665, 1025, 155, 58, 30],  // Great Wall west escarpment!
        [835, 915, 96, 76, 34],    // The Great Wall sandstone cliff flanking Petrified Dunes!
        [1265, 1065, 195, 66, 34], // South Windows / Garden of Eden lower rim
        [1555, 1115, 215, 72, 36], // East canyon rim bench
      ];
      westArchesMesas.forEach(([mx, my, mw, mh, ch]) => {
        drawSculptedMesa(ctx, mx, my, mw, mh, ch, { shadowX: 9, shadowY: 12 });
      });

      // 2a. Moab Fault Cliff Face along the southern rim (fallback when DEM not loaded)
      drawSculptedMesa(ctx, 735, 1340, 290, 48, 36, { shadowX: 8, shadowY: 12, noTrees: true });
      drawSculptedMesa(ctx, 1020, 1318, 420, 66, 44, { shadowX: 10, shadowY: 14 });
      drawSculptedMesa(ctx, 1445, 1295, 390, 82, 48, { shadowX: 10, shadowY: 16 });
      drawSculptedMesa(ctx, 64, 1255, 295, 76, 44, { shadowX: 12, shadowY: 14 });

      // 2b. Park Avenue & Courthouse Towers Monolith Walls
      drawSculptedMesa(ctx, 748, 1225, 92, 68, 34, { shadowX: 8, shadowY: 10 });
      drawSculptedMesa(ctx, 945, 1175, 118, 86, 40, { shadowX: 10, shadowY: 12 });
      drawSculptedMesa(ctx, 1105, 1140, 145, 74, 38, { shadowX: 10, shadowY: 12 });
    }

    // Organic Warm Navajo Slickrock Sandstone Benches across Arches Plateau (subtle highlight over DEM!)
    const slickrockSlabs = [
      [1085, 760, 210, 95],  // Balanced Rock slickrock apron
      [1315, 775, 265, 185], // Windows & Double Arch slickrock shelf
      [965, 240, 175, 155],  // Sand Dune & Devils Garden slickrock meadow
      [665, 130, 285, 115],  // Landscape Arch & Double O slickrock bench
      [215, 175, 185, 95],   // Tower Arch slickrock apron
      [515, 765, 225, 85],   // Willow Springs dino-track slickrock
      [-375, 515, 195, 145], // Moab Brands (Bar M) slickrock bench
    ];
    slickrockSlabs.forEach(([sx, sy, sw, sh]) => {
      S.rect(ctx, sx, sy, sw, sh, hasDem ? 'rgba(214, 128, 76, 0.16)' : 'rgba(214, 128, 76, 0.30)');
      S.rect(ctx, sx + 14, sy + 10, sw - 28, sh - 20, hasDem ? 'rgba(235, 160, 104, 0.18)' : 'rgba(235, 160, 104, 0.34)');
      S.rect(ctx, sx + 28, sy + 18, sw - 56, Math.max(12, sh - 44), hasDem ? 'rgba(247, 192, 140, 0.16)' : 'rgba(247, 192, 140, 0.28)');
    });

    // 2c. Petrified Dunes — Sweeping Undulating Golden-Orange Frozen Jurassic Sand Dune Waves!
    for (let i = 0; i < 9; i++) {
      const dx = 945 + (i % 3) * 88 + (Math.floor(i / 3) % 2) * 32;
      const dy = 915 + Math.floor(i / 3) * 56 + (i % 2) * 12;
      S.rect(ctx, dx - 40, dy - 12, 80, 26, '#cf7646');
      S.rect(ctx, dx - 32, dy - 18, 64, 20, '#df8a56');
      S.rect(ctx, dx - 22, dy - 22, 44, 10, '#eda472');
      S.rect(ctx, dx - 14, dy - 22, 24, 4, '#f7c192');
      S.rect(ctx, dx - 26, dy - 4, 52, 2, '#b05630');
      S.rect(ctx, dx - 18, dy + 4, 38, 2, '#9c4724');
    }

    // 2d. The Windows, Parade of Elephants & Garden of Eden Sandstone Fin Ridges!
    if (!hasDem) {
      drawSculptedMesa(ctx, 1545, 815, 155, 92, 42, { shadowX: 10, shadowY: 12 });
      drawSculptedMesa(ctx, 1292, 735, 96, 46, 26, { shadowX: 8, shadowY: 10, noTrees: true });
      drawSculptedMesa(ctx, 1495, 975, 195, 78, 38, { shadowX: 10, shadowY: 12 });
    }
    // Parade of Elephants sandstone monolith row along Windows Rd!
    for (let e = 0; e < 4; e++) {
      const ex = 1280 + e * 28;
      const ey = 895 + (e % 2) * 8;
      S.outlineRect(ctx, ex, ey, 18, 28, '#c9542b', P.outline);
      S.rect(ctx, ex + 2, ey + 2, 7, 24, '#f09864');
      S.rect(ctx, ex + 13, ey + 4, 3, 22, '#7d2414');
    }

    // 2e. Delicate Arch Slickrock Dome & Amphitheater Bowl (sweeping smooth Navajo sandstone dome!)
    const daX = 1652;
    const daY = 472;
    S.rect(ctx, daX, daY + 14, 178, 92, '#cf6f40');
    S.rect(ctx, daX + 12, daY + 4, 156, 98, '#de8250');
    S.rect(ctx, daX + 26, daY - 4, 128, 86, '#eb9765');
    S.rect(ctx, daX + 46, daY + 2, 92, 54, '#f2ac79');
    // Subtle sandstone bowl rim contour lines
    S.rect(ctx, daX + 56, daY + 62, 72, 4, '#b8542c');
    S.rect(ctx, daX + 40, daY + 76, 98, 3, '#9e4422');
    // Rugged Cache Valley mesas north of Delicate Arch (fallback only — real DEM renders Cache Valley natively!)
    if (!hasDem) {
      drawSculptedMesa(ctx, 1540, 295, 255, 82, 42, { shadowX: 10, shadowY: 14 });
      drawSculptedMesa(ctx, 1345, 365, 155, 62, 34, { shadowX: 8, shadowY: 12 });
    }

    // 2f. Fiery Furnace Red-Rock Labyrinth (tightly packed narrow parallel crimson sandstone fins!)
    const ffFins = [
      [1112, 444, 22, 62], [1142, 434, 24, 72], [1174, 448, 22, 64],
      [1204, 438, 26, 76], [1238, 452, 22, 58], [1124, 524, 26, 46],
      [1198, 526, 24, 48], [1228, 514, 22, 52],
    ];
    ffFins.forEach(([fx, fy, fw, fh]) => {
      ctx.fillStyle = 'rgba(46, 14, 10, 0.28)';
      ctx.fillRect(fx + 5, fy + 6, fw, fh);
      S.outlineRect(ctx, fx, fy, fw, fh, '#c44625', P.outline);
      S.rect(ctx, fx + 2, fy + 2, 7, fh - 4, '#e06d3f');
      S.rect(ctx, fx + 2, fy + 2, 3, fh - 6, '#f5a874');
      S.rect(ctx, fx + fw - 7, fy + 4, 5, fh - 6, '#7a2216');
    });

    // 2g & 2h. Devils Garden / Klondike filler mesas (fallback when DEM not loaded — real DEM sculpts Devils Garden & Klondike!)
    if (!hasDem) {
      const dgFins = [
        [602, 92, 44, 86], [662, 78, 38, 92], [752, 86, 42, 78],
        [818, 98, 44, 88], [895, 118, 40, 82], [978, 128, 46, 86],
        [1048, 168, 58, 72], [1135, 225, 128, 66], [625, 205, 92, 58],
      ];
      dgFins.forEach(([fx, fy, fw, fh]) => {
        drawSculptedMesa(ctx, fx, fy, fw, Math.round(fh * 0.56), Math.round(fh * 0.44), { shadowX: 6, shadowY: 8, noTrees: true });
      });

      drawSculptedMesa(ctx, 138, 128, 138, 68, 36, { shadowX: 10, shadowY: 12 });
      drawSculptedMesa(ctx, 355, 138, 142, 64, 34, { shadowX: 8, shadowY: 12 });
      drawSculptedMesa(ctx, 178, 286, 118, 58, 32, { shadowX: 8, shadowY: 10 });
    }
    // Tiny Marching Men monolith row!
    for (let m = 0; m < 5; m++) {
      const mx = 296 + m * 14;
      const my = 172 + (m % 2) * 5;
      S.outlineRect(ctx, mx, my, 9, 24, '#c7512c', P.outline);
      S.rect(ctx, mx + 2, my + 2, 3, 20, '#eb9765');
    }

    // 2i. Salt Valley & Courthouse Dry Sandy Washes (soft ochre meandering desert washes!)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const dryWashes = [
      // Courthouse Wash winding from Park Ave down toward Colorado River
      [{ x: 878, y: 1225 }, { x: 815, y: 1295 }, { x: 745, y: 1320 }, { x: 655, y: 1340 }, { x: 565, y: 1395 }],
      // Salt Wash running east past Wolfe Ranch
      [{ x: 1418, y: 552 }, { x: 1525, y: 562 }, { x: 1625, y: 595 }, { x: 1735, y: 632 }, { x: 1795, y: 646 }],
      // Salt Valley Wash meandering NW -> SE across the central basin!
      [{ x: 545, y: 265 }, { x: 635, y: 395 }, { x: 735, y: 555 }, { x: 855, y: 695 }, { x: 965, y: 815 }],
      // Winter Camp / Willow Springs Wash curving southwest toward US-191!
      [{ x: 465, y: 745 }, { x: 325, y: 825 }, { x: 185, y: 925 }, { x: 45, y: 1045 }],
    ];
    dryWashes.forEach((wPts) => {
      traceRoadPath(ctx, wPts, true);
      ctx.strokeStyle = 'rgba(235, 206, 152, 0.72)';
      ctx.lineWidth = 14;
      ctx.stroke();
      traceRoadPath(ctx, wPts, true);
      ctx.strokeStyle = 'rgba(189, 142, 86, 0.45)';
      ctx.lineWidth = 6;
      ctx.stroke();
    });
    ctx.restore();

    // 3. REAL UGRC GIS ROAD NETWORK INSIDE ARCHES NATIONAL PARK + WEST US-191 NW & UT-313!
    // Smooth continuous curve straight off the Colorado River Bridge into the wide carved Moab Canyon Valley Floor (Photos 1, 2 & 3!)
    const archesUs191 = [
      { x: 454, y: OY + 122 },
      { x: 424, y: OY + 42 },
      { x: 414, y: 1468 },
      { x: 405, y: 1378 },      // Clean Arches Entrance T-Junction inside open valley basin!
      { x: 330, y: 1265 },
      { x: 210, y: 1135 },
      { x: 70, y: 1005 },
      { x: -75, y: 875 },
      { x: -245, y: 745 },
      { x: -395, y: 635 },
      { x: -535, y: 530 },
      { x: -710, y: 395 },
    ];

    const archesScenicDrive = [
      { x: 405, y: 1378 },      // Clean US-191 Entrance T-Junction in open valley floor
      { x: 535, y: 1380 },
      { x: 646, y: 1384 },      // Iconic Arches Visitor Center Entry Roundabout (Photo 3!)
      { x: 718, y: 1372 },      // Arches Visitor Center foot of Moab Fault wall
      { x: 770, y: 1396 },      // Moab Fault Switchback 1 (steep climb begins!)
      { x: 828, y: 1365 },      // Switchback Hairpin East
      { x: 788, y: 1335 },      // Switchback Hairpin West
      { x: 890, y: 1314 },      // Park Avenue Trailhead
      { x: 945, y: 1308 },
      { x: 886, y: 1228 },      // Courthouse Towers / La Sal Viewpoint
      { x: 955, y: 1105 },
      { x: 1035, y: 965 },      // Petrified Dunes Viewpoint
      { x: 1110, y: 851 },
      { x: 1191, y: 794 },      // Balanced Rock!
      { x: 1288, y: 679 },      // Panorama Point
      { x: 1416, y: 614 },      // Delicate Arch Rd Junction
      { x: 1290, y: 558 },
      { x: 1168, y: 516 },      // Fiery Furnace Viewpoint
      { x: 1055, y: 455 },      // Salt Valley Rd Junction
      { x: 1052, y: 368 },      // Sand Dune / Broken Arch TH
      { x: 986, y: 342 },
      { x: 942, y: 318 },       // Skyline Arch TH
      { x: 946, y: 258 },       // Devils Garden Trailhead Loop!
    ];

    const pavedParkRoads = [
      { pts: archesUs191, w: 42, walk: 7, smooth: true, doubleYellow: true, demMode: 'valley' },
      { pts: [{ x: -535, y: 530 }, { x: -620, y: 552 }, { x: -710, y: 565 }], w: 22, walk: 4, smooth: true, dash: true },
      { pts: archesScenicDrive, w: 22, walk: 4, smooth: true, dash: true, archesScenic: true },
      { pts: [{ x: 1210, y: 778 }, { x: 1352, y: 844 }, { x: 1388, y: 816 }, { x: 1478, y: 904 }], w: 18, walk: 3, smooth: true, dash: true },
      { pts: [{ x: 1416, y: 614 }, { x: 1582, y: 564 }, { x: 1748, y: 578 }], w: 18, walk: 3, smooth: true, dash: true },
      { pts: [{ x: 965, y: 274 }, { x: 1038, y: 274 }], w: 15, walk: 3, smooth: false },
    ];

    const dirtParkRoads = [
      [{ x: 1055, y: 455 }, { x: 780, y: 385 }, { x: 515, y: 310 }, { x: 315, y: 235 }],
      [{ x: 1155, y: 818 }, { x: 765, y: 845 }, { x: 310, y: 865 }, { x: -75, y: 875 }],
      // Clean east-branching Bar M / Moab Brands Trailhead gravel entry spur off US-191 N
      [{ x: -395, y: 635 }, { x: -358, y: 618 }, { x: -326, y: 604 }],
    ];

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Dirt roads rendered first with REAL USGS 3DEP DEM retaining walls, warm packed-terracotta base & twin pale dusty wheel tracks!
    const dirtSpecs = dirtParkRoads.map((pts) => ({ pts, w: 12, walk: 2, smooth: true }));
    drawDemRoadFoundations(ctx, dirtSpecs, ox, 0);
    for (const dPts of dirtParkRoads) {
      traceRoadPath(ctx, dPts, true);
      ctx.strokeStyle = '#9e5d38';
      ctx.lineWidth = 14;
      ctx.stroke();
      traceRoadPath(ctx, dPts, true);
      ctx.strokeStyle = '#cfa074';
      ctx.lineWidth = 10;
      ctx.stroke();
      traceRoadPath(ctx, dPts, true);
      ctx.strokeStyle = 'rgba(247, 230, 196, 0.72)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    drawDemRoadSurfaceShading(ctx, dirtSpecs, ox, 0);

    // Continuous Moab Canyon Pathway (Photo 1 & Photo 3!) drawn BEFORE paved highways so Arches Entrance crosses cleanly OVER it!
    const moabCanyonPathwayNorth = [
      { x: 382, y: OY + 2 }, { x: 374, y: 1392 }, { x: 298, y: 1280 }, { x: 178, y: 1152 },
      { x: 38, y: 1022 }, { x: -108, y: 894 }, { x: -278, y: 765 }, { x: -428, y: 656 },
      { x: -568, y: 552 }, { x: -710, y: 446 },
    ];
    traceRoadPath(ctx, moabCanyonPathwayNorth, true);
    ctx.strokeStyle = '#2d6e4e';
    ctx.lineWidth = 7.5;
    ctx.stroke();
    traceRoadPath(ctx, moabCanyonPathwayNorth, true);
    ctx.strokeStyle = '#efe0c0';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    traceRoadPath(ctx, moabCanyonPathwayNorth, true);
    ctx.strokeStyle = '#52b788';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Unified Multi-Pass Paved National Park Roads with REAL USGS 3DEP DEM Sloping, Retaining Walls & Guardrails!
    drawDemRoadFoundations(ctx, pavedParkRoads, ox, 0);
    for (const rd of pavedParkRoads) {
      traceRoadPath(ctx, rd.pts, rd.smooth);
      ctx.strokeStyle = 'rgba(176, 120, 74, 0.36)';
      ctx.lineWidth = rd.w + rd.walk * 2 + 8;
      ctx.stroke();
    }
    for (const rd of pavedParkRoads) {
      traceRoadPath(ctx, rd.pts, rd.smooth);
      ctx.strokeStyle = P.sidewalkBorder;
      ctx.lineWidth = rd.w + rd.walk * 2 + 2;
      ctx.stroke();
    }
    for (const rd of pavedParkRoads) {
      traceRoadPath(ctx, rd.pts, rd.smooth);
      ctx.strokeStyle = P.sidewalk;
      ctx.lineWidth = rd.w + rd.walk * 2;
      ctx.stroke();
    }
    for (const rd of pavedParkRoads) {
      traceRoadPath(ctx, rd.pts, rd.smooth);
      ctx.strokeStyle = P.roadEdge;
      ctx.lineWidth = rd.w + 3;
      ctx.stroke();
    }
    for (const rd of pavedParkRoads) {
      traceRoadPath(ctx, rd.pts, rd.smooth);
      ctx.strokeStyle = P.roadBase;
      ctx.lineWidth = rd.w;
      ctx.stroke();
    }
    for (const rd of pavedParkRoads) {
      traceRoadPath(ctx, rd.pts, rd.smooth);
      ctx.strokeStyle = 'rgba(130, 118, 108, 0.28)';
      ctx.lineWidth = Math.max(4, rd.w - 8);
      ctx.stroke();
    }
    // USGS 3DEP DEM Directional Slope Shading across Arches Scenic Drive, US-191 N & UT-313!
    drawDemRoadSurfaceShading(ctx, pavedParkRoads, ox, 0);
    for (const rd of pavedParkRoads) {
      if (rd.dash) {
        traceRoadPath(ctx, rd.pts, rd.smooth);
        ctx.strokeStyle = 'rgba(240, 212, 118, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([9, 12]);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (rd.doubleYellow) {
        traceRoadPath(ctx, rd.pts, rd.smooth);
        ctx.strokeStyle = 'rgba(245, 236, 212, 0.42)';
        ctx.lineWidth = rd.w - 6;
        ctx.stroke();
        traceRoadPath(ctx, rd.pts, rd.smooth);
        ctx.strokeStyle = P.roadBase;
        ctx.lineWidth = rd.w - 10;
        ctx.stroke();
        traceRoadPath(ctx, rd.pts, rd.smooth);
        ctx.strokeStyle = P.roadLine;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([12, 12]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    // Iconic Arches Visitor Center Entry Roundabout & Landscaped Sagebrush Basin (Photo 3!)
    const rbX = 646;
    const rbY = 1384;
    // Paved spur looping up to the Arches Visitor Center front apron
    S.outlineRect(ctx, 640, 1344, 68, 22, '#736c66', '#3a2b3d');
    S.rect(ctx, 644, 1348, 60, 14, '#7d756f');
    // Circular asphalt roundabout ring + landscaped desert sagebrush island!
    ctx.beginPath();
    ctx.arc(rbX, rbY, 17, 0, Math.PI * 2);
    ctx.fillStyle = P.sidewalk;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rbX, rbY, 14, 0, Math.PI * 2);
    ctx.fillStyle = P.roadBase;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rbX, rbY, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#d9b589';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rbX, rbY, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#5e9c54';
    ctx.fill();
    // Arches Visitor Center Shuttle Turnout Shoulder + Miniature "FREE SHUTTLE" Signpost (SW of roundabout!)
    S.outlineRect(ctx, 526, 1396, 56, 22, '#b89468', '#5e3c28');
    S.rect(ctx, 528, 1398, 52, 18, '#cfa97a');
    S.rect(ctx, 520, 1398, 2, 12, '#4a4f59');
    S.outlineRect(ctx, 515, 1392, 12, 7, '#2a8c8f', '#2b1810');
    S.rect(ctx, 517, 1394, 8, 3, '#fff5d6');

    // Automatic USGS 3DEP Cliffside Guardrails, Uphill Climbing Chevrons & Arches Elevation Plaques (steep grade signs removed!)
    drawDemRoadGuardrailsAndChevrons(ctx, pavedParkRoads, ox, 0);
    drawDemGradeSign(ctx, 1002, 1280, 'ELEV 4,580 FT', 'elev');     // Park Ave Rim Top!
    drawDemGradeSign(ctx, 875, 224, 'ELEV 5,188 FT', 'elev');       // Devils Garden High Plateau!

    // Re-stamp Colorado River Bridge abutments & UT-279 junction patch cleanly on top of the seam so US-191 flows without any rounded-cap overlap!
    ctx.save();
    ctx.translate(0, OY);
    drawColoradoRiverBridge(ctx, { x: 454, y: 122 }, { x: 516, y: 226 });
    ctx.restore();

    // 4. COMPLETE REAL NPS / UGRC HIKING & MTB TRAIL NETWORK INSIDE ARCHES NP & MOAB BRANDS!
    const hikingTrails = [
      // Park Avenue Canyon Trail (Park Ave Overlook -> Canyon Floor -> Courthouse Towers!)
      [{ x: 892, y: 1308 }, { x: 866, y: 1272 }, { x: 864, y: 1245 }, { x: 882, y: 1218 }],
      // Courthouse Wash Rock Art Trail
      [{ x: 882, y: 1218 }, { x: 822, y: 1252 }, { x: 755, y: 1278 }, { x: 685, y: 1298 }],
      // Balanced Rock 360° Loop + Viewing Spur
      [{ x: 1191, y: 812 }, { x: 1224, y: 794 }, { x: 1191, y: 766 }, { x: 1158, y: 794 }, { x: 1191, y: 812 }],
      // The Windows Loop (North Window, South Window, Turret Arch) + Primitive Backside Loop!
      [{ x: 1478, y: 904 }, { x: 1526, y: 876 }, { x: 1546, y: 912 }, { x: 1512, y: 952 }, { x: 1446, y: 938 }, { x: 1435, y: 906 }, { x: 1478, y: 904 }],
      // Garden of Eden & Turret Arch Side Spur
      [{ x: 1352, y: 844 }, { x: 1395, y: 868 }, { x: 1446, y: 894 }],
      // Double Arch Cathedral Cove Trail
      [{ x: 1352, y: 844 }, { x: 1372, y: 828 }, { x: 1396, y: 806 }],
      // Delicate Arch Trail (Wolfe Ranch -> Salt Wash Bridge -> Slickrock Climb -> Rim Ledge -> Delicate Arch Bowl!)
      [{ x: 1582, y: 564 }, { x: 1618, y: 558 }, { x: 1662, y: 572 }, { x: 1702, y: 548 }, { x: 1724, y: 518 }, { x: 1756, y: 522 }],
      // Ute Petroglyphs Side Spur off Wolfe Ranch
      [{ x: 1605, y: 560 }, { x: 1618, y: 530 }, { x: 1642, y: 518 }],
      // Lower & Upper Delicate Arch Viewpoints Trail
      [{ x: 1748, y: 578 }, { x: 1765, y: 562 }, { x: 1756, y: 544 }],
      // Fiery Furnace Guided Labyrinth Loop
      [{ x: 1168, y: 516 }, { x: 1142, y: 472 }, { x: 1185, y: 446 }, { x: 1226, y: 478 }, { x: 1205, y: 522 }, { x: 1168, y: 516 }],
      // Sand Dune Arch Slot + Broken Arch + Tapestry Arch + Campground Meadow Loop!
      [{ x: 1052, y: 368 }, { x: 1094, y: 332 }, { x: 1078, y: 282 }, { x: 1036, y: 268 }, { x: 996, y: 318 }, { x: 1052, y: 368 }],
      [{ x: 1052, y: 368 }, { x: 1084, y: 378 }], // Sand Dune slot spur
      // Skyline Arch Out-and-Back
      [{ x: 942, y: 318 }, { x: 904, y: 298 }],
      // Devils Garden Main Trail (TH -> Pine Tree/Tunnel Spur -> Landscape Arch -> Partition/Navajo -> Double O -> Dark Angel!)
      [{ x: 946, y: 258 }, { x: 908, y: 224 }, { x: 862, y: 212 }, { x: 794, y: 175 }, { x: 718, y: 146 }, { x: 647, y: 122 }],
      [{ x: 908, y: 224 }, { x: 932, y: 198 }], // Pine Tree & Tunnel Arch spur!
      [{ x: 794, y: 175 }, { x: 765, y: 196 }], // Partition & Navajo Arch spur!
      // Devils Garden Primitive Return Loop through Fin Canyon!
      [{ x: 718, y: 146 }, { x: 845, y: 108 }, { x: 958, y: 152 }, { x: 984, y: 235 }, { x: 946, y: 258 }],
      // Tower Arch & Marching Men Backcountry Trail (Klondike Bluffs)
      [{ x: 315, y: 235 }, { x: 292, y: 204 }, { x: 262, y: 192 }, { x: 235, y: 188 }],
      // Eye of the Whale Arch / Herdina Park Backcountry Trail (off Willow Springs Rd!)
      [{ x: 525, y: 852 }, { x: 475, y: 765 }, { x: 425, y: 695 }, { x: 365, y: 655 }],
      // Panorama Point Rim Walk
      [{ x: 1288, y: 679 }, { x: 1326, y: 662 }, { x: 1352, y: 684 }],
    ];

    for (const tPts of hikingTrails) {
      traceRoadPath(ctx, tPts, true);
      ctx.strokeStyle = '#5c311b';
      ctx.lineWidth = 6.5;
      ctx.setLineDash([7, 6]);
      ctx.stroke();
      traceRoadPath(ctx, tPts, true);
      ctx.strokeStyle = '#fff3cf';
      ctx.lineWidth = 3.2;
      ctx.setLineDash([7, 6]);
      ctx.stroke();
    }

    // Moab Brands (Bar M) Flowing MTB Singletrack Loops — 100% cleanly on the EAST side of US-191 N!
    const mtbTrails = [
      // Bar M & Lazy EZ Beginner/Intermediate Loop
      [{ x: -284, y: 594 }, { x: -232, y: 545 }, { x: -165, y: 492 }, { x: -252, y: 472 }, { x: -322, y: 522 }, { x: -284, y: 594 }],
      // Circle O & North 40 Slickrock Loop
      [{ x: -165, y: 492 }, { x: -72, y: 476 }, { x: -18, y: 542 }, { x: -88, y: 616 }, { x: -188, y: 614 }, { x: -232, y: 545 }],
      // Deadman's Ridge & Killer B South Loop
      [{ x: -284, y: 594 }, { x: -188, y: 614 }, { x: -102, y: 668 }, { x: -62, y: 745 }, { x: -145, y: 742 }, { x: -222, y: 678 }, { x: -284, y: 594 }],
    ];
    for (const mPts of mtbTrails) {
      traceRoadPath(ctx, mPts, true);
      ctx.strokeStyle = '#264d24';
      ctx.lineWidth = 5.5;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      traceRoadPath(ctx, mPts, true);
      ctx.strokeStyle = '#9be884';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Bar M / Moab Brands Trailhead Gravel Parking Lot (east of US-191 N, right beside the trailhead kiosk)
    S.outlineRect(ctx, -346, 588, 50, 24, '#c4966a', '#6e4528');
    S.rect(ctx, -343, 591, 44, 18, '#d6ad82');
    // Timber wheel stops + 2 parked Moab biker rigs clearly visible beside the trailhead
    S.rect(ctx, -338, 594, 12, 2, '#6e4528');
    S.rect(ctx, -321, 594, 12, 2, '#6e4528');
    S.outlineRect(ctx, -337, 597, 10, 10, '#3b7fa8', '#2a1830');
    S.rect(ctx, -335, 599, 6, 3, '#a6e0f2');
    S.outlineRect(ctx, -320, 597, 10, 10, '#c94c38', '#2a1830');
    S.rect(ctx, -318, 599, 6, 3, '#f7d9b0');

    ctx.restore();

    // 5. Historic 1898 Wolfe Ranch Pioneer Cabin, Split-Rail Corral & Salt Wash Wooden Footbridge!
    S.outlineRect(ctx, 1528, 578, 30, 20, '#8c532b', P.outline);
    S.outlineRect(ctx, 1525, 570, 36, 10, '#593018', P.outline);
    S.rect(ctx, 1538, 586, 8, 12, '#3b1f12');
    ctx.strokeStyle = '#9c6234';
    ctx.lineWidth = 2;
    ctx.strokeRect(1514, 598, 44, 18);
    // Wooden pedestrian footbridge crossing Salt Wash on the Delicate Arch Trail!
    S.outlineRect(ctx, 1610, 558, 22, 10, '#96592d', P.outline);
    for (let bx = 1614; bx < 1630; bx += 4) S.rect(ctx, bx, 560, 2, 6, '#5c3218');

    // 6. Lush High-Desert Pinyon-Juniper Groves, Red-Rock Boulders, Cacti, Rabbitbrush, Yucca & Stacked Stone Cairns!
    const archesJunipers = [
      [755, 1285], [975, 1265], [1075, 1185], [1165, 925], [1265, 865],
      [1345, 725], [1465, 655], [1515, 515], [1635, 625], [1285, 485],
      [1125, 385], [965, 395], [845, 285], [765, 255], [585, 285],
      [425, 265], [245, 275], [345, 585], [545, 725], [785, 695],
      [885, 525], [645, 965], [465, 1085], [1345, 1045], [1625, 1125],
      [1725, 765], [1745, 395], [1425, 255], [1245, 285], [1085, 235],
      // Extra rich pinyon-juniper clusters filling Salt Valley, Willow Springs, Klondike & Moab Brands!
      [65, 485], [125, 565], [215, 745], [345, 785], [485, 565], [645, 415],
      [745, 355], [875, 425], [695, 765], [595, 895], [345, 1095], [185, 1125],
      [615, 1175], [825, 1115], [1165, 1055], [1415, 995], [1685, 915], [1695, 685],
      [1485, 465], [1315, 345], [1185, 195], [515, 195], [375, 355], [115, 345],
      [-85, 325], [-215, 435], [-345, 445], [-465, 495], [-415, 695], [-118, 705],
      [-125, 895], [-325, 965], [-165, 1045], [25, 835], [195, 865], [35, 685],
    ];
    archesJunipers.forEach(([jx, jy]) => drawRimJuniper(ctx, jx, jy));

    const archesBoulders = [
      [515, 1155, 42, 24], [745, 1055, 46, 26], [1245, 965, 48, 28],
      [1585, 715, 44, 24], [1365, 475, 42, 24], [885, 415, 48, 26],
      [585, 515, 44, 24], [415, 735, 46, 26], [1685, 1045, 48, 28],
      [145, 695, 46, 26], [285, 915, 44, 24], [645, 585, 42, 24],
      [795, 815, 46, 26], [1085, 655, 44, 24], [1445, 745, 42, 24],
      [1395, 225, 48, 26], [495, 295, 44, 24], [85, 235, 46, 26],
      [-255, 528, 38, 22], [-142, 554, 42, 24], [-225, 855, 44, 24],
      [1145, 1235, 44, 24], [1645, 1185, 46, 26], [855, 1085, 42, 24],
    ];
    archesBoulders.forEach(([bx, by, bw, bh]) => S.drawRedBoulder(ctx, bx, by, bw, bh));

    const archesCacti = [
      [625, 1195], [845, 1025], [1185, 1025], [1415, 745], [1545, 635],
      [1015, 545], [765, 475], [485, 385], [365, 675], [695, 795],
      [1655, 695], [1465, 425], [835, 345], [555, 235], [225, 515],
      [345, 845], [585, 985], [1265, 1145], [1565, 1045], [1745, 845],
      [1315, 415], [965, 465], [625, 365], [145, 795], [-165, 565],
      [-315, 745], [-485, 785], [-85, 975], [285, 1165], [985, 1115],
    ];
    archesCacti.forEach(([cx, cy]) => S.drawCactus(ctx, cx, cy));

    // Flowering golden desert rabbitbrush & sagebrush clumps scattered across Salt Valley, Windows & Devils Garden!
    const archesShrubs = [
      [215, 365], [385, 315], [595, 335], [765, 295], [925, 465], [1085, 495],
      [1295, 595], [1495, 685], [1665, 785], [1425, 1065], [1195, 985], [945, 865],
      [735, 895], [515, 925], [295, 1025], [115, 895], [265, 745], [445, 615],
      [645, 695], [835, 615], [1045, 695], [1225, 745], [1365, 915], [1585, 945],
      [-145, 485], [-295, 645], [-425, 815], [-215, 945], [45, 745], [185, 615],
      [1485, 335], [1265, 225], [1095, 165], [545, 145], [365, 195], [745, 1145],
    ];
    archesShrubs.forEach(([sx, sy]) => S.drawDesertShrub(ctx, sx, sy));

    // Tiny stacked stone trail cairns guiding hikers across Delicate Arch, Windows, Devils Garden & Tower Arch slickrock!
    [
      [1652, 566], [1696, 548], [1726, 524], [824, 188], [768, 160],
      [842, 112], [944, 165], [1522, 882], [1452, 932], [1086, 332],
      [1042, 274], [288, 204], [472, 765], [866, 1265],
    ].forEach(([cx, cy]) => {
      S.rect(ctx, cx - 3, cy, 6, 3, '#7a301a');
      S.rect(ctx, cx - 2, cy - 3, 4, 3, '#c7572e');
      S.rect(ctx, cx - 1, cy - 5, 2, 2, '#f0a672');
    });

    // 7. Crisp Arches Park Road & Trail Labels + Grand National Park Signboards!
    ctx.save();
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const archesLabels = [
      { text: 'US-191 N → I-70', x: -165, y: 805, angle: 0.62 },
      { text: 'UT-313 → CANYONLANDS', x: -582, y: 586, angle: -0.14 },
      { text: 'MOAB FAULT SWITCHBACKS', x: 805, y: 1412, angle: 0 },
      { text: 'ARCHES SCENIC DRIVE (18 MI)', x: 965, y: 1095, angle: -1.04 },
      { text: 'THE WINDOWS RD', x: 1320, y: 856, angle: 0.42 },
      { text: 'DELICATE ARCH RD', x: 1502, y: 586, angle: -0.28 },
      { text: 'DELICATE ARCH TRAIL (3 MI)', x: 1672, y: 604, angle: 0.12 },
      { text: 'SALT VALLEY RD (DIRT)', x: 645, y: 348, angle: 0.27 },
      { text: 'WILLOW SPRINGS RD (DIRT)', x: 545, y: 856, angle: -0.05 },
      { text: 'DEVILS GARDEN PRIMITIVE LOOP', x: 858, y: 96, angle: 0 },
      { text: 'BAR M / MOAB BRANDS MTB TRAILS', x: -195, y: 446, angle: 0 },
    ];
    archesLabels.forEach((lbl) => {
      ctx.save();
      ctx.translate(lbl.x, lbl.y);
      if (lbl.angle) ctx.rotate(lbl.angle);
      const lw = ctx.measureText(lbl.text).width + 12;
      ctx.fillStyle = 'rgba(42, 20, 46, 0.84)';
      ctx.fillRect(-lw / 2, -8, lw, 16);
      ctx.strokeStyle = 'rgba(250, 214, 130, 0.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-lw / 2, -8, lw, 16);
      ctx.fillStyle = '#fff0cb';
      ctx.fillText(lbl.text, 0, 1);
      ctx.restore();
    });
    ctx.restore();

    // Grand Wooden National Park Signboards!
    drawWoodenSign(ctx, 575, 1326, '★ ARCHES NATIONAL PARK ★');
    drawWoodenSign(ctx, 2185, 114, 'LA SAL MOUNTAINS (12,721 FT)');
    drawWoodenSign(ctx, 648, 108, 'DARK ANGEL SPIRE');
  }

  ns.Terrain = {
    buildMoabTerrain,
    onDemReady,
    sampleSpline,
    samplePolyline: sampleSpline,
  };
})(window.MoabMap);
