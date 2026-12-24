window.MoabMap = window.MoabMap || {};

(function (ns) {
  const P = ns.PALETTE;
  const S = ns.Sprites;

  // Build the entire 1960x2980 richly detailed 16-bit pixel-art Moab Valley terrain canvas once
  function buildMoabTerrain() {
    const W = ns.WORLD.width;
    const H = ns.WORLD.height;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // 1. Rich Multi-Tone Stippled 16-Bit Desert Valley Floor
    drawDesertFloor(ctx, W, H);

    // 2. Red-Rock Mesas & Canyon Rim surrounding Moab Valley (drawn BEFORE roads, except Sunset Grill's towering bluff drawn cleanly after roads so the steep switchback climb connects right off US-191!)
    drawCanyonWallEdge(ctx, W, H);

    // 3. Multi-Layered Colorado River & Scott M. Matheson Wetlands Preserve
    drawColoradoRiver(ctx, W, H);

    // 4. Mill Creek & Pack Creek Riparian Corridors
    drawMillCreek(ctx);

    // 5. Swanny City Park & Center Street Ballparks (Stardew detail!)
    drawParks(ctx);

    // 6. Authentic Google-Maps Road Network with Brick Sidewalks & True Wooden-Plank Bridges
    drawRoadNetwork(ctx, W, H);

    // 6a. Lions Park nestled cleanly between the Colorado River (north) and UT-128 (south)!
    drawLionsPark(ctx);

    // 6b. Heroic 3-Tier Sunset Grill Cliffside Promontory & Steep Winding Switchback Incline!
    drawSunsetGrillBluff(ctx);

    // 7. Moab Food Truck Park Flagstone Courtyard Plaza (39 W 100 N)
    drawFoodTruckParkPlaza(ctx);

    // 8. Lived-In Moab Town Props (quiet neighborhood cottages, motel pools, wildflowers, trees, signs)
    drawValleyScenery(ctx, W, H);

    return c;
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

  function drawDesertFloor(ctx, W, H) {
    // Render crisp true 16-bit ground at 2px pixel scale (980x1490 pixels -> scaled 2x with nearest-neighbor!)
    const sw = Math.ceil(W / 2);
    const sh = Math.ceil(H / 2);
    const off = document.createElement('canvas');
    off.width = sw;
    off.height = sh;
    const octx = off.getContext('2d');
    const img = octx.createImageData(sw, sh);
    const buf = new Uint32Array(img.data.buffer);

    // Warm 7-step Moab desert palette: pale alkali sand -> golden sand -> warm ochre -> sandstone -> light terracotta -> red dirt
    const ramp = [
      hexToAbgr('#f2daab'), // 0: sunlit pale sand
      hexToAbgr('#ebd09b'), // 1: warm light desert sand
      hexToAbgr('#e5c38a'), // 2: classic Moab valley sand
      hexToAbgr('#ddb478'), // 3: golden ochre earth
      hexToAbgr('#d5a469'), // 4: dusty sandstone
      hexToAbgr('#ce8e5b'), // 5: light Moab terracotta
      hexToAbgr('#c4794b'), // 6: rich canyon red dirt
    ];
    const pebbleDark = hexToAbgr('#a87346');
    const pebbleLight = hexToAbgr('#f7e6c4');

    for (let y = 0; y < sh; y++) {
      const ny = y * 0.011;
      const bayerRow = (y & 3) * 4;
      for (let x = 0; x < sw; x++) {
        const nx = x * 0.011;

        // Large organic desert biome drift + subtle wind-swept sandstone ripples
        let val = fbm(nx, ny);
        const ripple = Math.sin(x * 0.075 + y * 0.032 + smoothNoise(nx * 2.2, ny * 2.2) * 4.5) * 0.055;
        val += ripple;

        // Gently warm into richer red-rock dirt near canyon cliffs (east, north, and SW rim)
        const eastProx = Math.max(0, (x - 740) / 220);
        const northProx = Math.max(0, (240 - y) / 240);
        const swProx = Math.max(0, (220 - x) / 220) * Math.max(0, (y - 1100) / 300);
        const cliffWarmth = Math.min(0.42, (eastProx * 0.34 + northProx * 0.24 + swProx * 0.32));
        val = Math.max(0, Math.min(0.999, val * 0.72 + cliffWarmth + 0.08));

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
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, 0, 0, W, H);

    // Fine-grained 16-bit ground micro-details: exposed flat slickrock slabs, sandstone cracks, fine grass tufts & wildflowers!
    // 1. Flat exposed Moab slickrock sandstone outcrops peeking through the sand
    const slickrockSlabs = [
      [1130, 420, 66, 30], [1410, 490, 78, 34], [1600, 660, 62, 28],
      [480, 480, 58, 26], [620, 415, 52, 24], [1710, 1080, 64, 30],
      [1720, 1490, 60, 28], [260, 1810, 56, 26], [380, 2460, 74, 32],
      [660, 2640, 72, 30], [1480, 2720, 76, 34], [1660, 2120, 62, 28],
    ];
    slickrockSlabs.forEach(([sx, sy, sw2, sh2]) => {
      // Soft flat layered bedrock slab
      S.rect(ctx, sx + 4, sy, sw2 - 8, sh2, '#cc7d52');
      S.rect(ctx, sx, sy + 4, sw2, sh2 - 8, '#cc7d52');
      S.rect(ctx, sx + 6, sy + 2, sw2 - 12, sh2 - 6, '#dc9468');
      S.rect(ctx, sx + 8, sy + 3, sw2 - 20, 3, '#ebb086');
      // Hairline sandstone crack
      S.rect(ctx, sx + Math.floor(sw2 * 0.35), sy + 8, 10, 2, '#9e5432');
      S.rect(ctx, sx + Math.floor(sw2 * 0.35) + 8, sy + 10, 8, 2, '#9e5432');
    });

    // 2. Fine scattered 2px desert grass blades, tiny gravel clusters & Moab wildflowers
    for (let i = 0; i < 420; i++) {
      const gx = Math.round(hashInt(i, 91) * (W - 60) + 30);
      const gy = Math.round(hashInt(i, 173) * (H - 140) + 110);
      const kind = hashInt(i, 257);
      if (kind < 0.42) {
        // Delicate 3-blade desert bunchgrass tuft (2px crisp strokes)
        S.rect(ctx, gx, gy, 2, 4, '#6d9148');
        S.rect(ctx, gx - 2, gy + 1, 2, 3, '#88ab5c');
        S.rect(ctx, gx + 2, gy + 1, 2, 3, '#587839');
      } else if (kind < 0.72) {
        // Fine 2-stone sandstone gravel cluster
        S.rect(ctx, gx, gy, 4, 2, '#b07b4c');
        S.rect(ctx, gx + 1, gy - 1, 2, 1, '#e8cca0');
        S.rect(ctx, gx + 5, gy + 2, 2, 2, '#9e683d');
      } else if (kind < 0.88) {
        // Tiny blooming wildflower (Indian paintbrush red / desert marigold gold / globemallow apricot)
        S.rect(ctx, gx, gy + 2, 2, 3, '#5c853f');
        S.rect(ctx, gx - 1, gy, 4, 2, kind < 0.78 ? '#e85d4a' : kind < 0.83 ? '#f5c74c' : '#f2935c');
      } else {
        // Subtle wind-etched sand ripple accent
        S.rect(ctx, gx, gy, 10, 2, 'rgba(168, 115, 70, 0.32)');
        S.rect(ctx, gx + 2, gy - 2, 8, 2, 'rgba(247, 230, 196, 0.35)');
      }
    }
  }

  // Tiny 16-Bit Pinyon-Juniper Pine perched high on canyon cliff rims!
  function drawRimJuniper(ctx, x, y) {
    const rx = Math.round(x / 2) * 2;
    const ry = Math.round(y / 2) * 2;
    S.rect(ctx, rx - 1, ry + 1, 3, 4, '#4d2b16');
    S.rect(ctx, rx - 5, ry - 3, 11, 5, '#355c32');
    S.rect(ctx, rx - 4, ry - 6, 9, 4, '#497841');
    S.rect(ctx, rx - 2, ry - 8, 5, 3, '#639454');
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

    // 1. Deep cast shadow onto the valley floor (anchors the cliff with dramatic 3D height!)
    ctx.fillStyle = 'rgba(46, 14, 10, 0.28)';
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
      S.rect(ctx, c.gx, baseY - 2, step, talusH, 'rgba(166, 78, 46, 0.52)');
      if (i % 3 === 0) {
        const bh = 4 + Math.round(hashInt(c.gx, seed + 9) * 4);
        S.rect(ctx, c.gx, baseY - 1, 6, bh, P.mesaFace);
        S.rect(ctx, c.gx + 1, baseY - 1, 3, 2, P.mesaHighlight);
      }
    }

    // 3. Sheer Multi-Faceted Vertical Wingate / Navajo Sandstone Cliff Face!
    for (let i = 0; i < cols.length - 1; i++) {
      const c = cols[i];
      const next = cols[i + 1];
      const slope = next.rimY - c.rimY;
      // Slope-driven 3D pixel facet lighting (sun from NW -> SE-facing ridges catch golden light, SW crevices drop into deep shade!)
      const facetCol =
        slope > 1 ? '#c7512c' :
        slope < -1 ? '#7d2718' :
        (i % 4 === 0 ? '#b34324' : '#9c361d');

      // Base cliff column + dark pixel base rim
      S.rect(ctx, c.gx, c.rimY, step, c.ch, facetCol);
      S.rect(ctx, c.gx, c.rimY + c.ch - 2, step, 2, P.mesaDeep);

      // Horizontal geological strata bands (Kayenta / Chinle / Navajo layers)
      const s1 = c.rimY + Math.round(c.ch * 0.22);
      const s2 = c.rimY + Math.round(c.ch * 0.48);
      const s3 = c.rimY + Math.round(c.ch * 0.74);
      S.rect(ctx, c.gx, s1, step, 4, slope < 0 ? '#691e14' : '#b84827');
      S.rect(ctx, c.gx, s2, step, 4, slope > 0 ? '#d6663a' : '#852b1a');
      S.rect(ctx, c.gx, s3, step, 5, '#611c13');

      // Vertical columnar sandstone fractures & iconic Moab dark desert-varnish streaks!
      const hVal = hashInt(c.gx, seed + 17);
      if (hVal > 0.72) {
        S.rect(ctx, c.gx, c.rimY + 2, 2, Math.max(6, c.ch - 6), '#4d1914'); // dark desert varnish streak
      } else if (hVal < 0.24) {
        S.rect(ctx, c.gx + 2, c.rimY + 2, 2, Math.max(6, c.ch - 8), '#e07a4a'); // sunlit sandstone rib!
      }
      // Deep overhang shadow right beneath caprock lip
      S.rect(ctx, c.gx, c.rimY, step, 4, P.mesaDeep);
      S.rect(ctx, c.gx, c.rimY + 4, step, 2, 'rgba(77, 22, 16, 0.55)');
    }

    // 4. Sunlit Navajo Sandstone Caprock Plateau with wind-carved contours & glowing rim bevel!
    for (let i = 0; i < cols.length - 1; i++) {
      const c = cols[i];
      const capH = Math.max(8, c.rimY - c.topY);
      S.rect(ctx, c.gx, c.topY, step, capH, P.mesaTop);
      // Crisp dark upper outline + sunlit NW golden rim highlight
      S.rect(ctx, c.gx, c.topY, step, 2, P.outline);
      S.rect(ctx, c.gx, c.topY + 2, step, 4, P.mesaRim);
      // Warm sandstone slickrock striations across plateau top
      if (capH > 18) {
        const bandY = c.topY + 10 + Math.round(Math.sin(i * 0.6 + seed) * 3);
        if (bandY < c.rimY - 6) S.rect(ctx, c.gx, bandY, step, 4, P.mesaHighlight);
      }
      if (capH > 32) {
        const bandY2 = c.topY + 24 + Math.round(Math.cos(i * 0.45 + seed) * 4);
        if (bandY2 < c.rimY - 6) S.rect(ctx, c.gx, bandY2, step, 3, '#c7572e');
      }
      // Bright sun-kissed front rim lip just above cliff drop-off!
      S.rect(ctx, c.gx, c.rimY - 4, step, 2, '#f5b07c');
      S.rect(ctx, c.gx, c.rimY - 2, step, 2, P.mesaShadow);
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
  function drawSideCanyonWall(ctx, side, yStart, yEnd, getEdgeX, W, tier) {
    const isEast = side === 'east';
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
      const wallW = isEast ? (W + 24 - p.ex) : (p.ex + 20);
      const wallX = isEast ? p.ex : -20;

      // Base caprock plateau
      S.rect(ctx, wallX, p.y, wallW, step, tier === 2 ? '#e37b4b' : P.mesaTop);

      // Undulating Navajo slickrock contour stripes across the high mesa top
      const swirl = Math.round(Math.sin(p.y * 0.045 + tier * 2) * 12);
      if (isEast) {
        S.rect(ctx, p.ex + 28 + swirl, p.y, 18, step, P.mesaHighlight);
        S.rect(ctx, p.ex + 56 - swirl, p.y, 12, step, '#c4522e');
      } else {
        S.rect(ctx, Math.max(-10, p.ex - 42 + swirl), p.y, 16, step, P.mesaHighlight);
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

  // Sculpted Organic 360° Moab Canyon Amphitheater Surrounding All 4 Sides of the Valley!
  function drawCanyonWallEdge(ctx, W, H) {
    // ===== A. NORTHERN CANYON WALL (Towering Arches Rim & Colorado River Gorge) =====
    // Back upper rim tier
    drawSculptedMesa(ctx, -20, -22, W + 40, 56, 32, { shadowX: 0, shadowY: 16, noTrees: true });
    // Sculpted jagged northern sandstone promontories jutting south toward the Colorado River (leaving clean US-191 River Portal!)
    const northButtes = [
      [-10, 12, 260, 48, 44],
      [255, 8, 165, 36, 36],
      [520, 10, 235, 44, 44],
      [755, 4, 275, 48, 44],
      [1035, 8, 265, 42, 42],
      [1300, 6, 225, 44, 40],
    ];
    northButtes.forEach(([bx, by, bw, bh, ch]) => {
      drawSculptedMesa(ctx, bx, by, bw, bh, ch, { shadowX: 8, shadowY: 14 });
    });

    // Snow-Capped LA SAL MOUNTAIN PEAKS towering majestically on the far NE horizon!
    const peaks = [
      { cx: 1555, baseY: 88, w: 205, h: 86 },
      { cx: 1720, baseY: 88, w: 245, h: 94 },
      { cx: 1882, baseY: 88, w: 195, h: 78 },
    ];
    peaks.forEach((pk) => {
      for (let row = 0; row < pk.h; row += 3) {
        const ratio = row / pk.h;
        const halfW = Math.round((pk.w / 2) * ratio);
        const py = pk.baseY - pk.h + row;
        S.rect(ctx, pk.cx - halfW, py, halfW, 3, ratio < 0.40 ? P.mtnSnow : P.mtnBase);
        S.rect(ctx, pk.cx, py, halfW, 3, ratio < 0.44 ? P.mtnSnowShade : P.mtnShade);
      }
      S.rect(ctx, pk.cx - pk.w * 0.48, pk.baseY - 12, pk.w * 0.96, 14, P.mesaFace);
    });

    // Heroic 16-Bit DELICATE ARCH perched high on the NW Arches Rim
    const ax = 118;
    const ay = 10;
    S.outlineRect(ctx, ax - 18, ay + 60, 118, 22, P.mesaTop, P.outline);
    S.rect(ctx, ax - 14, ay + 62, 110, 4, P.mesaRim);
    S.outlineRect(ctx, ax + 4, ay + 12, 22, 52, P.mesaFace, P.outline);
    S.rect(ctx, ax + 6, ay + 14, 9, 48, P.mesaTop);
    S.rect(ctx, ax + 6, ay + 14, 3, 46, P.mesaRim);
    S.outlineRect(ctx, ax + 56, ay + 16, 20, 48, P.mesaFace, P.outline);
    S.rect(ctx, ax + 58, ay + 18, 7, 44, P.mesaTop);
    S.outlineRect(ctx, ax + 8, ay + 2, 64, 17, P.mesaTop, P.outline);
    S.rect(ctx, ax + 12, ay + 4, 54, 5, P.mesaRim);
    S.rect(ctx, ax + 26, ay + 19, 30, 41, '#7fc2e0');
    S.rect(ctx, ax + 26, ay + 46, 30, 14, '#f2c185');

    // Cute Pixel BALANCED ROCK monument on upper-north canyon rim
    const bx = 1358;
    const by = 14;
    S.outlineRect(ctx, bx - 16, by + 38, 32, 26, P.mesaFace, P.outline);
    S.rect(ctx, bx - 14, by + 40, 12, 22, P.mesaTop);
    S.outlineRect(ctx, bx - 22, by + 12, 44, 28, P.mesaTop, P.outline);
    S.rect(ctx, bx - 18, by + 14, 28, 6, P.mesaRim);
    S.rect(ctx, bx + 4, by + 18, 16, 20, P.mesaFace);

    // ===== B. WESTERN MOAB RIM CLIFFS (Continuous Towering Canyon Wall + Behind-the-Rocks Mesas!) =====
    // Upper-west portal cliffs (north of Matheson Wetlands, framing UT-279 & the Colorado River!)
    drawSculptedMesa(ctx, -20, 96, 138, 56, 42, { shadowX: 14, shadowY: 16 });
    drawSculptedMesa(ctx, -18, 212, 82, 88, 42, { shadowX: 12, shadowY: 14 });
    // Continuous organic sheer Western Moab Rim wall rising along the far west side of the Colorado River!
    drawSideCanyonWall(
      ctx,
      'west',
      420,
      2185,
      (y) => 30 + Math.sin(y * 0.011) * 14 + Math.cos(y * 0.029) * 8,
      W,
      1
    );
    // Massive Southwest Moab Rim / Behind-the-Rocks 2-Tier Sculpted Mesas (south of Kane Creek Blvd all the way down Spanish Valley!)
    const swMesas = [
      [-18, 2308, 245, 118, 52],
      [-18, 2458, 315, 132, 56],
      [-18, 2618, 395, 142, 60],
      [-18, 2785, 510, 148, 62],
      [-18, 2960, 680, 160, 64],
      [-18, 3155, 815, 165, 64],
      [-18, 3355, 920, 165, 66],
      [-18, 3555, 1020, 170, 66],
    ];
    swMesas.forEach(([mx, my, mw, mh, ch]) => {
      drawSculptedMesa(ctx, mx, my, mw, mh, ch, { shadowX: 16, shadowY: 16 });
      drawSculptedMesa(ctx, mx + 12, my + 10, mw - 64, mh - 46, 30, { shadowX: 10, shadowY: 10 });
    });

    // ===== C. EASTERN SLICKROCK & SAND FLATS ESCARPMENT (Towering 2-Tier Canyon Wall!) =====
    // Lower sandstone escarpment bench running down the entire East Side (cleanly clear of houses at x <= 1720 and opening for Sand Flats Rd at y=2135!)
    drawSideCanyonWall(
      ctx,
      'east',
      175,
      2125,
      (y) => 1776 - Math.sin(y * 0.012 + 0.5) * 20 - Math.cos(y * 0.031) * 10,
      W,
      1
    );
    // Towering Upper Canyon Rim Tier rising high behind the lower escarpment!
    drawSideCanyonWall(
      ctx,
      'east',
      165,
      2110,
      (y) => 1852 - Math.sin(y * 0.014 + 1.2) * 18 - Math.cos(y * 0.027) * 9,
      W,
      2
    );
    // Southeastern Spanish Valley Rim (continuous dramatic red-rock wall framing Murphy Ln, Golf Club & Spanish Valley!)
    drawSideCanyonWall(
      ctx,
      'east',
      2575,
      3695,
      (y) => 1838 - Math.sin(y * 0.010 + 0.7) * 18 - Math.cos(y * 0.026) * 8,
      W,
      1
    );
    drawSideCanyonWall(
      ctx,
      'east',
      2590,
      3680,
      (y) => 1898 - Math.sin(y * 0.012 + 1.4) * 14,
      W,
      2
    );

    // ===== D. SOUTHERN SPANISH VALLEY RIM (Completes the 360° Red-Rock Canyon Amphitheater!) =====
    // Flanking both sides of the US-191 South Highway Pass toward Monticello & Canyonlands Needles!
    drawSculptedMesa(ctx, 845, 3672, 495, 76, 38, { shadowX: 10, shadowY: -10 });
    drawSculptedMesa(ctx, 1655, 3672, 330, 76, 38, { shadowX: -10, shadowY: -10 });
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

    // Elevation signpost at the base of the climb!
    drawWoodenSign(ctx, 845, 424, '↑ STEEP HILL (+250 FT)');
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

  // Paint a smooth pixel-snapped organic disc (snapped to 2px grid so curves look flowy yet 16-bit crisp!)
  function stampPixelDisc(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    const rx = Math.round(cx / 2) * 2;
    const ry = Math.round(cy / 2) * 2;
    const ri = Math.max(2, Math.round(r / 2) * 2);
    // Crisp 16-bit octagon/circle silhouette
    ctx.fillRect(rx - ri, ry - Math.round(ri * 0.55), ri * 2, Math.round(ri * 1.1));
    ctx.fillRect(rx - Math.round(ri * 0.55), ry - ri, Math.round(ri * 1.1), ri * 2);
    ctx.fillRect(rx - Math.round(ri * 0.8), ry - Math.round(ri * 0.8), Math.round(ri * 1.6), Math.round(ri * 1.6));
  }

  // Paint a multi-layered sinuous 16-bit river or creek with organic width swell & sandbars
  function drawFlowyWaterway(ctx, pts, cfg) {
    const steps = cfg.steps || 360;
    const samples = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = sampleSpline(pts, t);
      const swell = 1 + Math.sin(t * Math.PI * (cfg.meanderFreq || 9) + (cfg.phase || 0)) * (cfg.widthVar || 0.14);
      samples.push({ ...p, r: cfg.baseRadius * swell, t });
    }

    // Optional riparian lush grass meadow band
    if (cfg.grassRadius) {
      for (const s of samples) {
        stampPixelDisc(ctx, s.x, s.y, cfg.grassRadius * (0.94 + Math.sin(s.t * 23) * 0.1), P.grassMid);
      }
      for (const s of samples) {
        stampPixelDisc(ctx, s.x, s.y, cfg.grassRadius * 0.78, P.grassBase);
      }
      for (const s of samples) {
        stampPixelDisc(ctx, s.x, s.y, cfg.grassRadius * 0.58, P.grassLight);
      }
    }

    // 1. Wet sandy / cobbled bank rim
    for (const s of samples) {
      stampPixelDisc(ctx, s.x, s.y, s.r + (cfg.bankExtra || 7), P.waterBank);
    }
    // 2. Darker wet shoreline edge
    for (const s of samples) {
      stampPixelDisc(ctx, s.x, s.y, s.r + 3, '#8f623d');
    }
    // 3. Bright shallow turquoise water & gentle shoreline foam lip
    for (const s of samples) {
      stampPixelDisc(ctx, s.x, s.y, s.r + 1, P.waterLight);
    }
    // 4. Mid-depth flowing turquoise channel
    for (const s of samples) {
      stampPixelDisc(ctx, s.x, s.y, s.r * 0.80, P.waterMid);
    }
    // 5. Deep sinuous center thalweg current (shifts slightly across bends!)
    for (const s of samples) {
      const shift = Math.sin(s.t * 14) * s.r * 0.18;
      stampPixelDisc(ctx, s.x + s.nx * shift, s.y + s.ny * shift, s.r * 0.48, P.waterDeep);
    }

    // 6. Subtle static shoreline foam flecks & smooth river stones
    for (let i = 4; i < samples.length - 4; i += cfg.stoneStep || 16) {
      const s = samples[i];
      const side = (i % 2 === 0 ? 1 : -1);
      const bx = s.x + s.nx * side * (s.r + 3);
      const by = s.y + s.ny * side * (s.r + 3);
      S.rect(ctx, bx - 3, by - 2, 6, 4, P.stoneMid);
      S.rect(ctx, bx - 2, by - 2, 4, 2, P.stoneLight);
      // Tiny shoreline foam dot
      const fx = s.x - s.nx * side * (s.r - 2);
      const fy = s.y - s.ny * side * (s.r - 2);
      S.rect(ctx, fx - 2, fy - 1, 4, 2, P.waterFoam);
    }
  }

  function drawColoradoRiver(ctx, W, H) {
    // Graceful sinuous Colorado River curving NE -> SW under US-191 bridge -> South through Matheson Wetlands!
    const riverPts = [
      { x: W + 30, y: 54 },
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
      { x: 56, y: 1900 },
      { x: 74, y: 2290 },
      { x: 44, y: 2660 },
      { x: 28, y: H + 30 },
    ];
    ns.RIVER_POINTS = riverPts;

    // Scott M. Matheson Wetlands Preserve — TRUE Google Maps location:
    // Broad lush desert wetland sloughs in the NW (south of the Colorado River bend, west of N 500 W / US-191)
    // tapering south along the east bank of the Colorado River, ending cleanly NORTH of Mill Creek (y ~ 1845)!
    for (let y = 265; y < 1850; y += 12) {
      // Broad widest NW slough basin (y: 265..620) west of 500 W, tapering gently along river down to Mill Creek!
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
    // Cute wooden wildlife viewing boardwalk from W 400 N west access into the NW wetlands!
    S.outlineRect(ctx, 132, 524, 52, 10, '#96592d', P.outline);
    for (let bx = 136; bx < 182; bx += 6) S.rect(ctx, bx, 526, 2, 6, '#5c3218');
    S.outlineRect(ctx, 174, 468, 10, 62, '#96592d', P.outline);
    for (let by = 472; by < 528; by += 6) S.rect(ctx, 176, by, 6, 2, '#5c3218');

    drawFlowyWaterway(ctx, riverPts, {
      steps: 520,
      baseRadius: 31,
      widthVar: 0.16,
      meanderFreq: 8,
      bankExtra: 8,
      stoneStep: 18,
    });

    // River boulders creating rapids & white-water eddies!
    ns.RIVER_BOULDERS = [
      { x: 1120, y: 120 },
      { x: 640, y: 162 },
      { x: 255, y: 230 },
      { x: 66, y: 920 },
      { x: 68, y: 1680 },
    ];
    ns.RIVER_BOULDERS.forEach((rb) => {
      S.outlineRect(ctx, rb.x - 6, rb.y - 4, 12, 8, P.mesaFace, P.outline);
      S.rect(ctx, rb.x - 4, rb.y - 3, 6, 3, P.mesaTop);
    });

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
    drawWoodenSign(ctx, lp.x + lp.w / 2, lp.y + lp.h - 6, lp.name);
  }

  function drawMillCreek(ctx) {
    // Organic winding Mill Creek passing cleanly under all 5 bridges!
    const creekPts = [
      { x: 1975, y: 2515 },
      { x: 1845, y: 2472 },
      { x: 1675, y: 2425 }, // S 400 E bridge
      { x: 1575, y: 2385 },
      { x: 1488, y: 2335 }, // E 300 S bridge
      { x: 1410, y: 2285 }, // S 200 E bridge
      { x: 1285, y: 2205 }, // E 200 S bridge
      { x: 1145, y: 2108 },
      { x: 1055, y: 2050 },
      { x: 960, y: 2010 },  // Main St bridge
      { x: 805, y: 1982 },
      { x: 645, y: 1968 },
      { x: 495, y: 1938 },
      { x: 375, y: 1920 },  // Pack Creek confluence
      { x: 250, y: 1906 },
      { x: 145, y: 1890 },
      { x: 72, y: 1875 },
    ];
    ns.CREEK_POINTS = creekPts;

    // Organic winding Pack Creek meandering north from Spanish Valley -> crossing US-191 cleanly at Kane Creek Blvd -> joining Mill Creek!
    const packPts = [
      { x: 1680, y: 3780 },
      { x: 1645, y: 3560 },
      { x: 1585, y: 3340 },
      { x: 1515, y: 3130 },
      { x: 1445, y: 2960 },
      { x: 1410, y: 2855 },
      { x: 1350, y: 2745 },
      { x: 1235, y: 2690 },
      { x: 1125, y: 2655 }, // crosses US-191 cleanly at Kane Creek Blvd!
      { x: 865, y: 2565 },  // south of Moab Grill & Canyon Pizza Co.
      { x: 705, y: 2405 },
      { x: 585, y: 2225 },
      { x: 485, y: 2055 },
      { x: 375, y: 1920 },
    ];
    ns.PACK_POINTS = packPts;

    drawFlowyWaterway(ctx, packPts, {
      steps: 260,
      baseRadius: 9,
      widthVar: 0.16,
      meanderFreq: 7,
      grassRadius: 24,
      bankExtra: 4,
      stoneStep: 20,
    });

    drawFlowyWaterway(ctx, creekPts, {
      steps: 360,
      baseRadius: 14,
      widthVar: 0.18,
      meanderFreq: 10,
      grassRadius: 34,
      bankExtra: 5,
      stoneStep: 18,
    });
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
    drawWoodenSign(ctx, sp.x + sp.w / 2, sp.y + sp.h - 8, sp.name);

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

  function drawRoadNetwork(ctx, W, H) {
    const r = ns.LANDMARKS.roads;

    // Define the entire Moab road network cleanly by hierarchy (primary US-191, secondary arteries, local streets)
    // Using smooth curves on all diagonal corridors and unified multi-pass rendering so intersections have ZERO seams!
    const us191Smooth = [
      { x: 422, y: 66 },
      { x: 454, y: 122 },
      { x: 485, y: 175 }, // exact Colorado River Bridge center!
      { x: 522, y: 235 }, // UT-128 junction
      { x: 650, y: 332 },
      { x: 830, y: 458 },
      { x: 928, y: 528 },
      { x: 958, y: 575 }, // smooth bend into straight N-S Main St!
      { x: 960, y: 640 },
      { x: 960, y: 1480 },
      { x: 960, y: 2295 },
      { x: 965, y: 2365 }, // smooth bend into SE South Main!
      { x: 1020, y: 2475 },
      { x: 1125, y: 2655 }, // Kane Creek Blvd junction
      { x: 1205, y: 2815 },
      { x: 1285, y: 2990 },
      { x: 1350, y: 3145 }, // S Mill Creek Dr south junction
      { x: 1418, y: 3365 }, // Spanish Trail Rd junction
      { x: 1492, y: 3585 },
      { x: 1555, y: 3785 }, // South toward Monticello / Needles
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
      // Sand Flats Rd climbing NE from S Mill Creek Dr straight up to the Slickrock Trailhead!
      {
        pts: [
          { x: 1812, y: 2436 },
          { x: 1888, y: 2406 },
          { x: 1912, y: 2324 },
          { x: 1912, y: 2232 },
          { x: 1955, y: 2178 },
          { x: W + 25, y: 2152 },
        ],
        w: 18, walk: 3, smooth: true, dash: true,
      },

      // Secondary Downtown & Valley Arteries (UGRC CARTOCODE=10 Collectors)
      { pts: [{ x: 96, y: r.north400Y }, { x: r.mainX, y: r.north400Y }], w: 20, walk: 4, smooth: false, dash: true }, // W 400 N
      { pts: [{ x: 275, y: r.north200Y }, { x: r.east400X, y: r.north200Y }], w: 18, walk: 4, smooth: false, dash: true }, // W/E 200 N
      { pts: [{ x: r.west100X, y: r.north100Y }, { x: 1785, y: r.north100Y }], w: 24, walk: 5, smooth: false, dash: true }, // W/E 100 N (extends to 520 E EMS)
      { pts: [{ x: r.west500X, y: 1372 }, { x: 260, y: 1365 }, { x: r.west100X, y: 1385 }], w: 20, walk: 4, smooth: true, dash: true }, // Williams Way (UGRC collector: 500 W -> 100 W!)
      { pts: [{ x: r.west100X, y: r.centerY }, { x: r.east400X + 68, y: r.centerY }], w: 26, walk: 5, smooth: false, dash: true }, // E Center St (extends to 500 E)
      { pts: [{ x: r.west100X, y: r.south100Y }, { x: r.east400X, y: r.south100Y }], w: 20, walk: 4, smooth: false, dash: true }, // W/E 100 S
      // 200 S: W 200 S connects all the way to S 500 W; E 200 S pauses at Mill Creek (no car bridge!) and continues east past 400 E!
      { pts: [{ x: r.west500X, y: 2195 }, { x: 375, y: r.south200Y }, { x: 1215, y: r.south200Y }], w: 18, walk: 3, smooth: false, dash: true },
      { pts: [{ x: 1345, y: r.south200Y }, { x: 1760, y: r.south200Y }], w: 18, walk: 3, smooth: false, dash: true },
      { pts: [{ x: 740, y: r.south300Y }, { x: r.east400X, y: r.south300Y }], w: 18, walk: 3, smooth: false, dash: true }, // W/E 300 S
      { pts: [{ x: r.west100X, y: r.north400Y - 22 }, { x: r.west100X, y: r.south100Y }], w: 20, walk: 4, smooth: false, dash: true }, // N/S 100 W

      // Smooth curved Valley Arteries & State Highways (UGRC CARTOCODE 5 & 10)
      {
        // UT-279 (Potash Rd Scenic Byway) branching SW off US-191 just north of the Colorado River Bridge!
        pts: [
          { x: 434, y: 96 },
          { x: 315, y: 134 },
          { x: 190, y: 198 },
          { x: 84, y: 288 },
          { x: 16, y: 405 },
          { x: -25, y: 515 },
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
          { x: W + 25, y: 102 },
        ],
        w: 24, walk: 4, smooth: true, dash: true,
      },
      {
        pts: [
          { x: 1125, y: 2655 },
          { x: 960, y: 2575 },
          { x: 760, y: 2475 },
          { x: 515, y: 2340 },
          { x: 265, y: 2245 },
          { x: 145, y: 2225 },
          { x: -25, y: 2235 },
        ],
        w: 22, walk: 4, smooth: true, dash: true,
      },
      {
        // S Mill Creek Dr: connects S 400 E -> past Milt's & Sand Flats Rd -> curves south through foothills to rejoin US-191 in Spanish Valley!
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
        // Spanish Valley Dr (UGRC CARTOCODE=10): parallel eastern spine of Spanish Valley past Moab Golf Club & ranches!
        pts: [
          { x: 1618, y: 2968 },
          { x: 1638, y: 3165 },
          { x: 1682, y: 3395 },
          { x: 1732, y: 3615 },
          { x: 1762, y: 3775 },
        ],
        w: 20, walk: 4, smooth: true, dash: true,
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

      // Primary Spine: US-191 / Main Street
      { pts: us191Smooth, w: 42, walk: 7, smooth: true, doubleYellow: true },
    ];

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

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

    // Fine sidewalk paving stone seams along straight Downtown Main St!
    for (let y = 590; y < 2310; y += 12) {
      S.rect(ctx, r.mainX - 28, y, 5, 1, P.sidewalkBrick);
      S.rect(ctx, r.mainX + 23, y, 5, 1, P.sidewalkBrick);
    }

    // Clean intersection box patches on straight Main St so yellow dashes pause neatly at crosswalks
    [r.north200Y, r.north100Y, r.centerY, r.south100Y].forEach((cy) => {
      S.rect(ctx, r.mainX - 18, cy - 16, 36, 32, P.roadBase);
      // Crisp 16-bit pedestrian crosswalk stripes
      for (let sx = r.mainX - 16; sx <= r.mainX + 12; sx += 7) {
        S.rect(ctx, sx, cy - 23, 4, 8, '#f5ecd4');
        S.rect(ctx, sx, cy + 15, 4, 8, '#f5ecd4');
      }
    });

    // HEROIC, MATHEMATICALLY ALIGNED US-191 COLORADO RIVER STEEL-GIRDER BRIDGE!
    drawColoradoRiverBridge(ctx, { x: 454, y: 122 }, { x: 516, y: 226 });

    // True 16-Bit Wooden-Plank Bridges at every UGRC-verified Mill Creek & Pack Creek crossing!
    [
      { x: 960, y: 2010, w: 56, h: 42, vertical: true },   // Main St over Mill Creek
      { x: 1285, y: 2205, w: 38, h: 14, vertical: false }, // Slim Mill Creek Parkway footbridge at E 200 S (no car bridge in GIS!)
      { x: 1488, y: 2335, w: 44, h: 30, vertical: false }, // E 300 S over Mill Creek
      { x: 1675, y: 2425, w: 34, h: 44, vertical: true },  // S 400 E over Mill Creek
      { x: 572, y: 2205, w: 36, h: 26, vertical: false },  // W 200 S over Pack Creek
    ].forEach((b) => drawWoodenBridge(ctx, b));

    // Export Vintage Streetlamp positions along Main St & Center St for live Sunset/Night lighting!
    ns.STREETLAMP_POINTS = [
      [929, 650], [991, 650], [929, 895], [991, 895],
      [929, 1095], [991, 1095], [929, 1295], [991, 1295],
      [929, 1480], [991, 1480], [929, 1665], [991, 1665],
      [929, 1850], [991, 1850], [929, 2115], [991, 2115],
      [1085, 1545], [1220, 1545], [530, 1178], [760, 1178],
    ];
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

  function drawValleyScenery(ctx, W, H) {
    // 0. Iconic Slickrock Bike Trailhead right at the top of Sand Flats Rd!
    S.drawSlickrockTrailhead(ctx, 1906, 2195);

    // 1. Rich Lived-In Moab Neighborhoods (110+ collision-verified cottages, adobes, ranch homes, lodges, pools & gardens!)
    const townProps = [
      // North Moab & US-191 lodge / residential corridor
      [365, 455, 'motel'], [435, 445, 'pool'], [515, 455, 'adobe'], [595, 475, 'ranch'], [675, 485, 'cottage'],
      [1125, 455, 'motel'], [1048, 515, 'pool'], [1195, 515, 'adobe'], [1290, 495, 'ranch'],
      [1145, 615, 'cottage'], [1235, 615, 'adobe'], [1335, 615, 'ranch'], [1435, 615, 'cottage'], [1545, 615, 'adobe'], [1635, 615, 'garden'],
      [1145, 705, 'ranch'], [1245, 705, 'cottage'], [1355, 705, 'adobe'], [1455, 705, 'garden'], [1555, 705, 'ranch'], [1635, 705, 'pool'],
      [1185, 790, 'cottage'], [1385, 790, 'adobe'], [1535, 790, 'cottage'], [1625, 790, 'ranch'],

      // North-West residential blocks (500 W -> 100 W, Park Dr -> Care Campus Dr — leaving 1240..1360 open for Moab Regional Hospital!)
      [225, 800, 'cottage'], [305, 800, 'adobe'],
      [225, 925, 'ranch'], [305, 925, 'garden'],
      [225, 1025, 'adobe'], [305, 1025, 'cottage'],

      // West Downtown blocks (100 W -> Main St, north of Food Truck Park)
      [465, 650, 'motel'], [555, 650, 'pool'], [745, 645, 'cottage'],
      [575, 765, 'adobe'], [685, 765, 'cottage'], [765, 765, 'garden'],
      [465, 935, 'cottage'], [565, 935, 'ranch'], [675, 935, 'adobe'], [765, 935, 'cottage'],
      [465, 1055, 'adobe'], [565, 1055, 'pool'], [675, 1055, 'motel'], [765, 1055, 'cottage'],

      // East Side residential neighborhoods (100 E -> 400 E, 200 N -> 100 N)
      [1165, 945, 'adobe'], [1235, 945, 'cottage'], [1385, 945, 'ranch'], [1535, 945, 'cottage'], [1625, 945, 'adobe'],
      [1165, 1060, 'ranch'], [1235, 1060, 'garden'], [1385, 1060, 'cottage'], [1535, 1060, 'adobe'], [1625, 1060, 'cottage'],

      // East Side blocks north of Civic Core (100 N -> Center St)
      [1385, 1345, 'pool'], [1535, 1345, 'cottage'], [1625, 1345, 'adobe'],
      [1225, 1385, 'cottage'], [1385, 1415, 'garden'], [1625, 1420, 'ranch'],

      // South-West Downtown neighborhoods (500 W -> Main St, Center St -> 200 S)
      [225, 1685, 'cottage'], [225, 1785, 'adobe'], [465, 1665, 'ranch'], [575, 1665, 'cottage'], [695, 1665, 'adobe'], [780, 1665, 'garden'],
      [465, 1790, 'adobe'], [575, 1790, 'ranch'], [695, 1790, 'cottage'], [780, 1790, 'motel'],
      [225, 2045, 'cottage'], [315, 2045, 'ranch'], [435, 2065, 'adobe'], [545, 2065, 'cottage'], [665, 2065, 'ranch'], [765, 2065, 'pool'],
      [225, 2125, 'garden'], [315, 2125, 'cottage'], [695, 2135, 'adobe'],

      // South-East residential blocks (100 E -> 400 E, 100 S -> 300 S)
      [1135, 2005, 'cottage'], [1365, 2025, 'cottage'], [1530, 2025, 'adobe'], [1625, 2025, 'ranch'],
      [1385, 2115, 'ranch'], [1530, 2115, 'cottage'], [1625, 2115, 'pool'],
      [1720, 995, 'adobe'], [1720, 1095, 'cottage'], [1720, 1415, 'cottage'], [1720, 1665, 'adobe'], [1720, 1795, 'cottage'], [1720, 1995, 'cottage'],

      // South Moab, Kane Creek & Mill Creek neighborhoods
      [665, 2275, 'cottage'], [775, 2275, 'adobe'],
      [1115, 2275, 'ranch'], [1215, 2275, 'cottage'],
      [1125, 2415, 'cottage'], [1220, 2415, 'adobe'], [1385, 2415, 'ranch'], [1505, 2485, 'cottage'], [1605, 2515, 'adobe'],
      [1385, 2535, 'cottage'], [1485, 2575, 'ranch'], [1585, 2605, 'garden'],
      [1385, 2655, 'adobe'], [1475, 2685, 'cottage'],
      [615, 2485, 'ranch'], [715, 2565, 'cottage'], [805, 2625, 'adobe'], [895, 2685, 'ranch'],
      [915, 2785, 'cottage'], [995, 2855, 'adobe'], [1355, 2865, 'cottage'],

      // Spanish Valley ranches, desert homesteads & quiet neighborhoods (cleanly clear of Pack Creek & pastures!)
      [1135, 2975, 'ranch'], [1205, 3045, 'adobe'], [1045, 3055, 'cottage'],
      [1525, 2935, 'ranch'], [1695, 2715, 'cottage'], [1635, 2825, 'adobe'],
      [1185, 3185, 'ranch'], [1275, 3245, 'cottage'], [1115, 3255, 'garden'],
      [1725, 2955, 'cottage'], [1725, 3025, 'adobe'], [1745, 3325, 'ranch'],
      [1355, 3445, 'cottage'], [1395, 3605, 'ranch'],
      [1765, 3505, 'ranch'], [1765, 3585, 'cottage'],
      [1235, 3625, 'garden'], [1415, 3665, 'cottage'], [1585, 3655, 'adobe'],
    ];
    townProps.forEach(([x, y, style], idx) => S.drawTownPropHouse(ctx, x, y, style, idx));

    // Tiny parked Moab Jeeps & camper vans along neighborhood blocks & trailheads
    [
      [715, 628, '#d9483b', false, 1],
      [1622, 1980, '#2a9d8f', true, 1],
      [425, 2292, '#f0b429', false, 1],
      [615, 420, '#457b9d', false, -1],
      [510, 695, '#e76f51', false, 1],
      [1295, 665, '#4d8a4b', false, -1],
      [265, 865, '#3b9ab0', false, 1],
      [635, 1730, '#f4a261', false, -1],
      [1435, 2075, '#d9483b', false, 1],
      [1878, 2225, '#2a9d8f', true, -1], // Slickrock Trailhead Jeep!
    ].forEach(([x, y, col, vert, dir]) => S.drawPixelVehicle(ctx, x, y, col, vert, dir));

    // 2. Red-rock boulders & canyon talus
    const boulders = [
      [1120, 325, 44, 24], [1380, 385, 48, 28], [1610, 460, 44, 26],
      [445, 498, 34, 20], [1745, 920, 38, 24], [1740, 1340, 42, 26],
      [255, 2060, 36, 22], [445, 2540, 46, 28], [625, 2690, 42, 26],
      [1520, 2860, 44, 26], [245, 415, 36, 22], [1220, 240, 38, 22],
      [1695, 550, 40, 24], [285, 2420, 44, 26], [1795, 2265, 38, 22],
    ];
    boulders.forEach(([x, y, w, h]) => S.drawRedBoulder(ctx, x, y, w, h));

    // 3. Desert Cacti & Flowering Rabbitbrush
    const cacti = [
      [1185, 380], [1450, 470], [1615, 540], [535, 610],
      [255, 995], [215, 1460], [1745, 1140], [545, 2115],
      [355, 2520], [735, 2740], [1480, 2640], [1745, 2140],
      [1310, 285], [1515, 350], [320, 485], [1815, 2140],
    ];
    cacti.forEach(([x, y]) => S.drawCactus(ctx, x, y));

    const shrubs = [
      [625, 445], [1120, 560], [1340, 560], [1510, 560], [580, 995],
      [1235, 995], [1485, 1020], [1595, 1340], [245, 1690], [565, 1745],
      [1315, 2425], [1485, 2535], [755, 2610], [1815, 2655],
      [1240, 360], [1420, 450], [1660, 745], [450, 2120], [820, 2780],
    ];
    shrubs.forEach(([x, y]) => S.drawDesertShrub(ctx, x, y));

    // 4. Lush Cottonwoods along Mill Creek, Wetlands, and Downtown / Neighborhood Shade Spots
    const trees = [
      [1870, 2525], [1770, 2480], [1615, 2445], [1540, 2395],
      [1345, 2265], [1165, 2140], [765, 1995], [540, 1945], [275, 1915],
      [105, 540], [95, 860], [98, 1220], [94, 1620], [102, 2060],
      [1160, 895], [1365, 1300], [1515, 1300], [645, 1725], [1345, 2070],
      [1215, 2380], [1335, 2595], [790, 455], [1030, 325], [460, 610],
      // Extra neighborhood yard shade trees!
      [1285, 560], [1495, 665], [1295, 745], [265, 860], [265, 1075],
      [520, 800], [635, 990], [1465, 995], [1465, 1385], [520, 1725],
      [740, 1725], [375, 2085], [1455, 2075], [1175, 2310], [670, 2525],
      // Spanish Valley cottonwood groves along Pack Creek banks, ranches & Arena!
      [1468, 3095], [1515, 3335], [1592, 3465], [1695, 3585],
      [1245, 3125], [1295, 3345], [1345, 3545], [1745, 3455],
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
      ctx.fillStyle = 'rgba(43, 22, 12, 0.80)';
      ctx.fillRect(-w / 2, -8, w, 16);
      ctx.strokeStyle = 'rgba(221, 160, 89, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-w / 2, -8, w, 16);
      ctx.fillStyle = '#f7e5bc';
      ctx.fillText(lbl.text, 0, 1);
      ctx.restore();
    });
    ctx.restore();

    // 6. Wooden Valley Signposts
    ns.LANDMARKS.signposts.forEach((sp) => drawWoodenSign(ctx, sp.x, sp.y, sp.text));
  }

  ns.Terrain = {
    buildMoabTerrain,
    sampleSpline,
    samplePolyline: sampleSpline,
  };
})(window.MoabMap);
