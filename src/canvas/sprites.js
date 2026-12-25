window.MoabMap = window.MoabMap || {};

(function (ns) {
  const P = ns.PALETTE;

  function hash2(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  // Darken or lighten a hex color cleanly for 16-bit shading ramps
  function shadeHex(hex, amt) {
    if (!hex || hex[0] !== '#' || hex.length !== 7) return hex;
    const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + amt));
    const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + amt));
    const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + amt));
    return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function outlineRect(ctx, x, y, w, h, fill, stroke) {
    rect(ctx, x, y, w, h, stroke || P.outline);
    rect(ctx, x + 2, y + 2, w - 4, h - 4, fill);
  }

  // Hanging Wooden Guild Signboard with crisp 16-bit Pixel Food Icon
  function drawPixelIcon(ctx, icon, cx, cy) {
    const x = Math.round(cx - 7);
    const y = Math.round(cy - 7);
    // Tiny iron bracket shadow + wooden beveled plaque
    rect(ctx, x - 3, y - 3, 20, 20, P.outline);
    rect(ctx, x - 2, y - 2, 18, 18, '#a66838');
    rect(ctx, x - 1, y - 1, 16, 16, '#f8e7bf');
    rect(ctx, x - 1, y + 14, 16, 1, '#d1b07b');

    switch (icon) {
      case 'burger':
        rect(ctx, x + 2, y + 2, 10, 3, '#e09138');
        rect(ctx, x + 4, y + 2, 2, 1, '#fff3c4');
        rect(ctx, x + 8, y + 3, 2, 1, '#fff3c4');
        rect(ctx, x + 1, y + 5, 12, 2, '#5cb346');
        rect(ctx, x + 2, y + 7, 10, 1, '#f5d03b');
        rect(ctx, x + 1, y + 8, 12, 2, '#6e321a');
        rect(ctx, x + 2, y + 10, 10, 3, '#d4822e');
        break;
      case 'taco':
      case 'quesadilla':
        rect(ctx, x + 2, y + 5, 10, 6, '#f2ba36');
        rect(ctx, x + 3, y + 3, 8, 3, '#58a846');
        rect(ctx, x + 4, y + 4, 3, 2, '#d9412e');
        rect(ctx, x + 8, y + 4, 2, 2, '#fff0a6');
        rect(ctx, x + 1, y + 9, 12, 2, '#c9881c');
        rect(ctx, x + 4, y + 7, 2, 1, '#b87616');
        rect(ctx, x + 9, y + 8, 2, 1, '#b87616');
        break;
      case 'pizza':
        rect(ctx, x + 2, y + 2, 10, 2, '#c97b32');
        rect(ctx, x + 3, y + 4, 8, 3, '#f5c74c');
        rect(ctx, x + 4, y + 7, 6, 3, '#f5c74c');
        rect(ctx, x + 6, y + 10, 2, 2, '#f5c74c');
        rect(ctx, x + 4, y + 5, 2, 2, '#c83e2b');
        rect(ctx, x + 8, y + 6, 2, 2, '#c83e2b');
        rect(ctx, x + 6, y + 8, 2, 1, '#4d8a4b');
        break;
      case 'coffee':
      case 'muffin':
        rect(ctx, x + 3, y + 5, 7, 7, '#fffdf7');
        rect(ctx, x + 3, y + 10, 7, 2, '#d8d0c0');
        rect(ctx, x + 4, y + 6, 5, 2, '#6b3e26');
        rect(ctx, x + 10, y + 6, 2, 4, '#fffdf7');
        rect(ctx, x + 4, y + 2, 2, 2, '#c4ae91');
        rect(ctx, x + 7, y + 1, 2, 3, '#c4ae91');
        break;
      case 'donut':
        rect(ctx, x + 2, y + 3, 10, 8, '#e87490');
        rect(ctx, x + 2, y + 9, 10, 2, '#d49552');
        rect(ctx, x + 5, y + 5, 4, 4, '#f8e7bf');
        rect(ctx, x + 4, y + 4, 2, 1, '#fff');
        rect(ctx, x + 9, y + 7, 2, 1, '#ffe066');
        break;
      case 'beer':
        rect(ctx, x + 3, y + 4, 7, 8, '#e8a82e');
        rect(ctx, x + 4, y + 5, 2, 6, '#ffd966');
        rect(ctx, x + 3, y + 2, 7, 3, '#fffdf5');
        rect(ctx, x + 10, y + 5, 2, 5, '#c9881a');
        break;
      case 'sushi':
        rect(ctx, x + 2, y + 4, 10, 6, '#262b30');
        rect(ctx, x + 3, y + 5, 8, 4, '#fffdf7');
        rect(ctx, x + 5, y + 6, 4, 2, '#e65c4f');
        rect(ctx, x + 6, y + 6, 1, 1, '#76c25b');
        break;
      case 'noodle':
      case 'bowl':
        rect(ctx, x + 2, y + 7, 10, 5, '#c84b31');
        rect(ctx, x + 3, y + 10, 8, 2, '#8c2b1a');
        rect(ctx, x + 3, y + 4, 8, 3, '#f5d97e');
        rect(ctx, x + 8, y + 2, 4, 2, '#5c311b');
        break;
      case 'bbq':
      case 'steak':
        rect(ctx, x + 2, y + 4, 10, 7, '#8c3523');
        rect(ctx, x + 4, y + 5, 6, 4, '#bf5039');
        rect(ctx, x + 5, y + 6, 2, 2, '#f2e0c4');
        rect(ctx, x + 8, y + 5, 1, 4, '#591c12');
        break;
      case 'hotdog':
        rect(ctx, x + 1, y + 5, 12, 5, '#de9b47');
        rect(ctx, x + 2, y + 6, 10, 3, '#b83c2a');
        rect(ctx, x + 3, y + 7, 8, 1, '#f7d43b');
        break;
      case 'gelato':
      case 'shaveice':
      case 'shake':
        rect(ctx, x + 4, y + 7, 6, 5, '#d49a57');
        rect(ctx, x + 5, y + 8, 4, 3, '#b87c3b');
        rect(ctx, x + 3, y + 3, 8, 4, icon === 'shaveice' ? '#4fa3d1' : '#e87ca0');
        rect(ctx, x + 5, y + 2, 4, 2, '#ffe066');
        break;
      case 'pasta':
        rect(ctx, x + 2, y + 7, 10, 4, '#f4f1e6');
        rect(ctx, x + 3, y + 4, 8, 4, '#f0be4d');
        rect(ctx, x + 5, y + 4, 4, 2, '#c83e2b');
        rect(ctx, x + 6, y + 3, 2, 1, '#4d8a4b');
        break;
      case 'pancake':
        rect(ctx, x + 2, y + 8, 10, 3, '#c98038');
        rect(ctx, x + 2, y + 5, 10, 3, '#de9847');
        rect(ctx, x + 5, y + 3, 4, 2, '#ffe57a');
        rect(ctx, x + 8, y + 5, 2, 4, '#8c4418');
        break;
      case 'leaf':
        rect(ctx, x + 3, y + 4, 8, 6, '#4d9c48');
        rect(ctx, x + 5, y + 2, 5, 3, '#72c25b');
        rect(ctx, x + 2, y + 9, 3, 3, '#3b6e2e');
        break;
      case 'wine':
        rect(ctx, x + 4, y + 2, 6, 5, '#8c233a');
        rect(ctx, x + 5, y + 3, 2, 2, '#c94a66');
        rect(ctx, x + 6, y + 7, 2, 4, '#e3e8eb');
        rect(ctx, x + 4, y + 11, 6, 1, '#e3e8eb');
        break;
      case 'courthouse':
        rect(ctx, x + 2, y + 10, 10, 2, '#5c6b7a');
        rect(ctx, x + 3, y + 5, 2, 5, '#fffdf7');
        rect(ctx, x + 6, y + 5, 2, 5, '#fffdf7');
        rect(ctx, x + 9, y + 5, 2, 5, '#fffdf7');
        rect(ctx, x + 2, y + 3, 10, 2, '#c9973e');
        rect(ctx, x + 5, y + 1, 4, 2, '#c9973e');
        break;
      case 'civic':
        rect(ctx, x + 2, y + 5, 10, 7, '#3d5a73');
        rect(ctx, x + 5, y + 2, 4, 3, '#c9973e');
        rect(ctx, x + 6, y + 7, 2, 5, '#f8e7bf');
        break;
      case 'book':
        rect(ctx, x + 2, y + 3, 5, 8, '#3d8b8c');
        rect(ctx, x + 7, y + 3, 5, 8, '#2b6d6e');
        rect(ctx, x + 3, y + 4, 3, 6, '#fffdf5');
        rect(ctx, x + 8, y + 4, 3, 6, '#fffdf5');
        break;
      case 'mail':
        rect(ctx, x + 1, y + 4, 12, 7, '#fffdf5');
        rect(ctx, x + 1, y + 4, 12, 2, '#2b4f81');
        rect(ctx, x + 4, y + 6, 6, 2, '#c83e2b');
        break;
      case 'info':
        rect(ctx, x + 2, y + 2, 10, 10, '#2d7d5e');
        rect(ctx, x + 6, y + 4, 2, 2, '#fffdf5');
        rect(ctx, x + 6, y + 7, 2, 4, '#fffdf5');
        break;
      case 'museum':
        rect(ctx, x + 2, y + 9, 10, 3, '#7a3f28');
        rect(ctx, x + 3, y + 5, 2, 4, '#d9b58c');
        rect(ctx, x + 9, y + 5, 2, 4, '#d9b58c');
        rect(ctx, x + 2, y + 3, 10, 2, '#2f8f9d');
        break;
      case 'badge':
        rect(ctx, x + 5, y + 2, 4, 10, '#f0b429');
        rect(ctx, x + 2, y + 5, 10, 4, '#f0b429');
        rect(ctx, x + 5, y + 5, 4, 4, '#fff4b8');
        break;
      case 'fire':
        rect(ctx, x + 4, y + 6, 6, 6, '#d93829');
        rect(ctx, x + 5, y + 3, 4, 6, '#f28b30');
        rect(ctx, x + 6, y + 7, 2, 4, '#ffe57a');
        break;
      case 'swim':
        rect(ctx, x + 1, y + 6, 12, 5, '#3b9ab0');
        rect(ctx, x + 2, y + 7, 4, 2, '#c4f4ff');
        rect(ctx, x + 8, y + 9, 4, 2, '#c4f4ff');
        rect(ctx, x + 5, y + 3, 4, 3, '#f0b429');
        break;
      case 'ems':
      case 'hospital':
        rect(ctx, x + 2, y + 2, 10, 10, '#ffffff');
        rect(ctx, x + 5, y + 3, 4, 8, '#d93848');
        rect(ctx, x + 3, y + 5, 8, 4, '#d93848');
        break;
      case 'arena':
        rect(ctx, x + 2, y + 3, 10, 8, '#7d3924');
        rect(ctx, x + 5, y + 4, 4, 6, '#f0b429');
        rect(ctx, x + 3, y + 6, 8, 2, '#f0b429');
        break;
      case 'arch':
        rect(ctx, x + 1, y + 2, 12, 10, '#7fc2e0');
        rect(ctx, x + 2, y + 3, 10, 3, '#d96b38');
        rect(ctx, x + 2, y + 6, 3, 6, '#b84b26');
        rect(ctx, x + 9, y + 6, 3, 6, '#b84b26');
        break;
      case 'trail':
        rect(ctx, x + 6, y + 2, 2, 10, '#5c311b');
        rect(ctx, x + 2, y + 3, 9, 3, '#4d8a4b');
        rect(ctx, x + 3, y + 7, 9, 3, '#f0b429');
        break;
      case 'bird':
        rect(ctx, x + 3, y + 5, 7, 4, '#3b9ab0');
        rect(ctx, x + 9, y + 4, 3, 3, '#f7f9fc');
        rect(ctx, x + 11, y + 5, 2, 1, '#f0b429');
        break;
      case 'tree':
        rect(ctx, x + 6, y + 8, 2, 4, '#6b3f22');
        rect(ctx, x + 3, y + 3, 8, 6, '#4d8a4b');
        rect(ctx, x + 5, y + 2, 4, 3, '#87c25d');
        break;
      case 'baseball':
        rect(ctx, x + 3, y + 3, 8, 8, '#ffffff');
        rect(ctx, x + 4, y + 4, 2, 6, '#d93848');
        rect(ctx, x + 8, y + 4, 2, 6, '#d93848');
        break;
      case 'bike':
        rect(ctx, x + 2, y + 7, 4, 4, '#2b2d30');
        rect(ctx, x + 8, y + 7, 4, 4, '#2b2d30');
        rect(ctx, x + 4, y + 5, 6, 2, '#f0b429');
        rect(ctx, x + 8, y + 3, 2, 4, '#d93848');
        break;
      case 'water':
        rect(ctx, x + 2, y + 2, 10, 10, '#318ea6');
        rect(ctx, x + 5, y + 2, 4, 8, '#c4eff5');
        rect(ctx, x + 2, y + 9, 10, 3, '#59bdd1');
        break;
      case 'golf':
        rect(ctx, x + 2, y + 9, 10, 3, '#58a346');
        rect(ctx, x + 6, y + 2, 2, 9, '#ffffff');
        rect(ctx, x + 8, y + 2, 4, 4, '#e63946');
        break;
      case 'jeep':
        rect(ctx, x + 2, y + 5, 10, 5, '#d9483b');
        rect(ctx, x + 4, y + 3, 6, 3, '#8ad2eb');
        rect(ctx, x + 3, y + 9, 3, 3, '#2b2d30');
        rect(ctx, x + 8, y + 9, 3, 3, '#2b2d30');
        break;
      case 'market':
        rect(ctx, x + 2, y + 6, 10, 6, '#4d8a4b');
        rect(ctx, x + 3, y + 3, 3, 3, '#e63946');
        rect(ctx, x + 7, y + 3, 4, 3, '#f0b429');
        break;
      case 'art':
        rect(ctx, x + 2, y + 3, 10, 8, '#f0d8a8');
        rect(ctx, x + 4, y + 5, 2, 2, '#d93848');
        rect(ctx, x + 7, y + 4, 2, 2, '#2f8f9d');
        rect(ctx, x + 8, y + 7, 2, 2, '#f0b429');
        break;
      case 'parking':
        rect(ctx, x + 2, y + 2, 10, 10, '#2b5b84');
        rect(ctx, x + 4, y + 3, 2, 8, '#ffffff');
        rect(ctx, x + 6, y + 3, 4, 4, '#ffffff');
        rect(ctx, x + 6, y + 4, 2, 2, '#2b5b84');
        break;
      case 'raft':
        rect(ctx, x + 1, y + 8, 12, 4, '#318ea6');
        rect(ctx, x + 3, y + 5, 8, 4, '#f0b429');
        rect(ctx, x + 5, y + 3, 4, 3, '#e63946');
        break;
      case 'gear':
        rect(ctx, x + 4, y + 3, 6, 9, '#3b9ab0');
        rect(ctx, x + 5, y + 2, 4, 2, '#ffffff');
        rect(ctx, x + 5, y + 6, 4, 4, '#c4eff5');
        break;
      case 'camp':
        rect(ctx, x + 2, y + 9, 10, 3, '#4d8a4b');
        rect(ctx, x + 3, y + 5, 8, 5, '#e89d3c');
        rect(ctx, x + 5, y + 3, 4, 3, '#f0b429');
        rect(ctx, x + 6, y + 7, 2, 3, '#4b2718');
        break;
      case 'kebab':
      default:
        rect(ctx, x + 2, y + 6, 10, 2, '#8a817c');
        rect(ctx, x + 3, y + 4, 3, 6, '#9c4327');
        rect(ctx, x + 7, y + 4, 3, 6, '#589c46');
        break;
    }
  }

  // Ultra-detailed 16-Bit Stardew Valley Restaurant Building Sprite (104x96 canvas, centered at 52,58)
  function drawRestaurantBuilding(ctx, spot, lightsOn) {
    const s = spot.sprite;
    const wallLight = shadeHex(s.wall, 16);
    const wallDark = shadeHex(s.wall, -22);
    const roofLight = shadeHex(s.roof, 18);
    const roofDark = shadeHex(s.roof, -24);
    const winColor = lightsOn ? P.windowGlow : P.windowDay;
    const winHot = lightsOn ? P.windowGlowHot : '#c7edfa';
    const winDeep = lightsOn ? '#f0a830' : P.windowDayDark;

    // 1. Soft stepped pixel ground shadow
    ctx.fillStyle = 'rgba(43, 22, 12, 0.28)';
    ctx.fillRect(-39, 17, 82, 13);
    ctx.fillRect(-35, 28, 74, 4);

    // 2. Warm Wooden Porch / Flagstone Entry Apron
    outlineRect(ctx, -18, 20, 36, 9, '#b8834d', P.outline);
    rect(ctx, -16, 22, 32, 3, '#d4a068');

    // 3. Stone Masonry Foundation + Main Facade Body
    outlineRect(ctx, -35, -12, 70, 36, s.wall, P.outline);
    // Top-left sunlit wall highlight + right shadow edge
    rect(ctx, -33, -10, 66, 3, wallLight);
    rect(ctx, 29, -10, 4, 32, wallDark);
    // Stone foundation strip along bottom of building
    rect(ctx, -33, 17, 66, 5, P.stoneMid);
    for (let sx = -31; sx < 31; sx += 8) {
      rect(ctx, sx, 17, 6, 2, P.stoneLight);
      rect(ctx, sx + 6, 17, 2, 5, P.stoneDark);
    }

    // Wall Texture by architectural style (bricks, wood clapboard, or adobe plaster)
    if (s.kind === 'brick' || s.kind === 'lodge') {
      ctx.fillStyle = 'rgba(43, 22, 12, 0.14)';
      for (let by = -6; by < 16; by += 5) {
        ctx.fillRect(-33, by, 66, 1);
        const off = (by % 10 === 0) ? 0 : 5;
        for (let bx = -30 + off; bx < 30; bx += 10) {
          ctx.fillRect(bx, by, 1, 5);
        }
      }
    } else if (s.kind === 'adobe') {
      // Subtle plaster highlight patches + corner buttresses
      rect(ctx, -33, -8, 6, 24, wallLight);
      rect(ctx, 27, -8, 6, 24, wallDark);
      rect(ctx, -18, 2, 8, 3, wallLight);
      rect(ctx, 10, -4, 7, 3, wallDark);
    } else {
      // Cozy horizontal wooden clapboard siding
      ctx.fillStyle = 'rgba(43, 22, 12, 0.11)';
      for (let by = -6; by < 16; by += 4) {
        ctx.fillRect(-33, by, 66, 1);
      }
    }

    // Corner Timber Pillars for rustic warmth
    if (s.kind === 'pub' || s.kind === 'brewery' || s.kind === 'smokehouse' || s.kind === 'lodge') {
      rect(ctx, -33, -10, 4, 27, P.woodDark);
      rect(ctx, -32, -10, 2, 27, P.woodMid);
      rect(ctx, 29, -10, 4, 27, P.woodDark);
      rect(ctx, 30, -10, 2, 27, P.woodMid);
    }

    // 4. Bespoke 16-Bit Roof Architecture & Props
    if (s.kind === 'adobe') {
      // Stepped Pueblo Southwest adobe parapet with wooden viga beams & red chili ristra!
      outlineRect(ctx, -37, -25, 74, 15, s.wall, P.outline);
      rect(ctx, -35, -23, 70, 3, wallLight);
      outlineRect(ctx, -21, -32, 42, 11, s.roof, P.outline);
      rect(ctx, -19, -30, 38, 3, roofLight);
      for (let vx = -29; vx <= 25; vx += 9) {
        rect(ctx, vx, -17, 4, 4, P.woodDark);
        rect(ctx, vx, -17, 4, 1, P.woodLight);
      }
      // Colorful Southwest tile trim band
      rect(ctx, -35, -12, 70, 3, s.accent);
      // Hanging red chili ristra next to doorway!
      rect(ctx, -13, 3, 3, 11, '#c93326');
      rect(ctx, -12, 5, 2, 2, '#f05442');
      rect(ctx, -12, 9, 2, 2, '#f05442');
    } else if (s.kind === 'diner') {
      // 1950s Chrome Diner with twin neon trim strips & rooftop parapet!
      outlineRect(ctx, -39, -24, 78, 15, s.roof, P.outline);
      rect(ctx, -37, -22, 74, 3, roofLight);
      rect(ctx, -37, -17, 74, 4, lightsOn ? '#ff5e5e' : s.accent);
      if (lightsOn) {
        ctx.fillStyle = 'rgba(255, 94, 94, 0.28)';
        ctx.fillRect(-41, -21, 82, 12);
      }
      rect(ctx, -37, -12, 74, 2, '#eef5fa');
      // Checkered diner floor trim along lower facade
      for (let cx = -32; cx < 30; cx += 4) {
        rect(ctx, cx, 13, 4, 4, ((cx + 32) / 4) % 2 === 0 ? '#2b2d42' : '#fff8eb');
      }
    } else if (s.kind === 'asian') {
      // Layered curved pagoda eaves with upturned tile tips & glowing red lanterns!
      outlineRect(ctx, -42, -16, 84, 8, s.roof, P.outline);
      rect(ctx, -42, -18, 6, 4, s.roof);
      rect(ctx, 36, -18, 6, 4, s.roof);
      outlineRect(ctx, -33, -25, 66, 11, s.roof, P.outline);
      rect(ctx, -31, -23, 62, 3, roofLight);
      outlineRect(ctx, -20, -32, 40, 9, s.roof, P.outline);
      rect(ctx, -18, -30, 36, 3, roofLight);
      rect(ctx, -39, -14, 78, 2, s.accent);
      // Twin glowing red paper lanterns
      [-28, 22].forEach((lx) => {
        rect(ctx, lx + 2, -8, 2, 3, P.outline);
        outlineRect(ctx, lx, -5, 7, 9, lightsOn ? '#ff594d' : '#c9382b', P.outline);
        rect(ctx, lx + 2, -3, 3, 4, lightsOn ? '#ffe073' : '#eb7363');
        if (lightsOn) {
          ctx.fillStyle = 'rgba(255, 110, 75, 0.25)';
          ctx.fillRect(lx - 4, -8, 15, 16);
        }
      });
    } else if (s.kind === 'smokehouse' || s.kind === 'brewery') {
      // Stone smokestack chimney
      outlineRect(ctx, 16, -40, 13, 24, P.stoneMid, P.outline);
      rect(ctx, 18, -38, 4, 20, P.stoneLight);
      rect(ctx, 14, -42, 17, 4, P.stoneDark);
      // Gable timber roof
      outlineRect(ctx, -39, -20, 78, 12, s.roof, P.outline);
      outlineRect(ctx, -29, -29, 58, 11, s.roof, P.outline);
      outlineRect(ctx, -17, -36, 34, 9, s.roof, P.outline);
      rect(ctx, -15, -34, 30, 2, roofLight);
      rect(ctx, -27, -27, 54, 2, roofLight);
      rect(ctx, -37, -18, 74, 2, roofLight);
      // Shingles
      for (let rx = -32; rx <= 26; rx += 8) {
        rect(ctx, rx, -14, 4, 2, roofDark);
      }
      if (s.kind === 'brewery') {
        // Oak beer barrels stacked outside!
        outlineRect(ctx, -39, 10, 12, 14, '#965628', P.outline);
        rect(ctx, -37, 13, 8, 2, '#3b2416');
        rect(ctx, -37, 19, 8, 2, '#3b2416');
        rect(ctx, -36, 12, 2, 10, '#c47b43');
      } else {
        // Stacked hickory firewood pile beside smokehouse!
        outlineRect(ctx, -39, 14, 13, 10, '#7a4722', P.outline);
        rect(ctx, -37, 16, 3, 3, '#d9a468');
        rect(ctx, -33, 16, 3, 3, '#d9a468');
        rect(ctx, -35, 19, 3, 3, '#d9a468');
      }
    } else if (s.kind === 'shack') {
      // Classic 1954 roadside burger stand with crisp awning & retro trim
      outlineRect(ctx, -39, -23, 78, 14, s.roof, P.outline);
      rect(ctx, -37, -21, 74, 3, roofLight);
      for (let sx = -37; sx < 35; sx += 8) {
        rect(ctx, sx, -13, 4, 6, '#fff8e6');
      }
      rect(ctx, -37, -7, 74, 2, P.outline);
    } else if (s.kind === 'modern') {
      // Desert-modern flat cedar & steel roofline with skylight ridge
      outlineRect(ctx, -39, -24, 78, 13, s.roof, P.outline);
      rect(ctx, -37, -22, 74, 3, roofLight);
      rect(ctx, -37, -13, 74, 4, s.accent);
      rect(ctx, -20, -28, 40, 5, '#72b0c9');
    } else if (s.kind === 'courthouse' || s.kind === 'cityhall' || s.kind === 'museum') {
      // Grand Classical Civic Pediment, Clock/Cupola & Stone Columns!
      outlineRect(ctx, -39, -22, 78, 12, s.roof, P.outline);
      rect(ctx, -37, -20, 74, 3, roofLight);
      outlineRect(ctx, -28, -30, 56, 10, s.roof, P.outline);
      if (s.kind === 'courthouse') {
        // Golden courthouse dome/cupola!
        outlineRect(ctx, -11, -40, 22, 12, s.accent, P.outline);
        rect(ctx, -7, -38, 14, 4, '#ffe599');
      }
      // Classical white stone front portico columns!
      [-24, -12, 10, 22].forEach((cx) => {
        rect(ctx, cx, -8, 4, 28, '#f5efe2');
        rect(ctx, cx + 3, -8, 1, 28, '#bfb39c');
      });
      // Tiny US/Utah flag pole beside civic entrance!
      rect(ctx, 36, -24, 2, 44, '#cfd8de');
      rect(ctx, 38, -23, 8, 5, '#2b4f81');
      rect(ctx, 38, -20, 8, 2, '#d93848');
    } else if (s.kind === 'firestation' || s.kind === 'ems') {
      // Classic Civic Apparatus Station with Twin Overhead Bay Doors!
      outlineRect(ctx, -39, -24, 78, 14, s.roof, P.outline);
      rect(ctx, -37, -22, 74, 3, roofLight);
      rect(ctx, -37, -13, 74, 3, s.accent);
      // Flashing emergency beacon light on roof corner!
      rect(ctx, -30, -28, 6, 4, lightsOn ? '#ff4d4d' : '#c83e2b');
      rect(ctx, 24, -28, 6, 4, lightsOn ? '#4da6ff' : '#2b6cb0');
      // Big garage bay door on left side!
      outlineRect(ctx, -30, 0, 24, 22, '#3d2a22', P.outline);
      rect(ctx, -28, 2, 20, 18, s.kind === 'firestation' ? '#e8dfd1' : '#dce6f0');
      for (let by = 6; by < 19; by += 4) {
        rect(ctx, -28, by, 20, 1, '#9c9286');
      }
    } else if (s.kind === 'postoffice' || s.kind === 'sheriff' || s.kind === 'library' || s.kind === 'visitor' || s.kind === 'aquatic') {
      // Clean Civic Hip/Gable Roof + Distinctive Accent Trim
      outlineRect(ctx, -39, -22, 78, 13, s.roof, P.outline);
      rect(ctx, -37, -20, 74, 3, roofLight);
      outlineRect(ctx, -24, -30, 48, 10, s.roof, P.outline);
      rect(ctx, -22, -28, 44, 2, roofLight);
      rect(ctx, -37, -11, 74, 3, s.accent);
      if (s.kind === 'postoffice') {
        // Iconic blue USPS street mailbox outside!
        outlineRect(ctx, 27, 13, 9, 11, '#2b4f81', P.outline);
        rect(ctx, 29, 15, 5, 2, '#f5f5f5');
      } else if (s.kind === 'aquatic') {
        // Glass atrium skylight roof
        rect(ctx, -18, -28, 36, 6, '#78d6e6');
        rect(ctx, -14, -27, 10, 2, '#e8fbff');
      }
    } else if (s.kind === 'hospital') {
      // Modern Moab Regional Hospital wing with stepped medical tower, bold Red Cross & ER canopy!
      outlineRect(ctx, -40, -22, 80, 13, s.roof, P.outline);
      rect(ctx, -38, -20, 76, 3, roofLight);
      outlineRect(ctx, -20, -34, 40, 14, '#f7fafc', P.outline);
      rect(ctx, -18, -32, 36, 3, '#d9e6f2');
      // Crisp red hospital cross right on the medical tower!
      rect(ctx, -3, -30, 6, 10, '#d93848');
      rect(ctx, -6, -27, 12, 4, '#d93848');
      // Blue ER entrance canopy & tiny parked red/white ambulance!
      outlineRect(ctx, -16, -9, 32, 7, '#2d689c', P.outline);
      rect(ctx, -12, -7, 24, 2, '#99d6f2');
      outlineRect(ctx, -35, 16, 18, 9, '#ffffff', P.outline);
      rect(ctx, -33, 19, 14, 2, '#d93848');
      rect(ctx, -22, 17, 4, 4, '#8ad2eb');
    } else if (s.kind === 'arena') {
      // Grand Western Arched Rodeo Arena Roof with timber gable & golden star!
      outlineRect(ctx, -41, -20, 82, 11, s.roof, P.outline);
      outlineRect(ctx, -33, -29, 66, 11, s.roof, P.outline);
      outlineRect(ctx, -20, -35, 40, 8, s.roof, P.outline);
      rect(ctx, -39, -18, 78, 2, roofLight);
      rect(ctx, -31, -27, 62, 2, roofLight);
      // Wide arched wooden arena entry & golden Western star emblem!
      outlineRect(ctx, -15, -8, 30, 6, s.accent, P.outline);
      rect(ctx, -3, -25, 6, 6, '#ffd166');
      rect(ctx, -1, -27, 2, 10, '#ffd166');
      rect(ctx, -5, -23, 10, 2, '#ffd166');
    } else if (s.kind === 'bikeshop' || s.kind === 'gearshop' || s.kind === 'grocery' || s.kind === 'jeep') {
      // Bright Moab Outfitter / Market Storefront with bold striped awning & sidewalk displays!
      outlineRect(ctx, -39, -23, 78, 13, s.roof, P.outline);
      rect(ctx, -37, -21, 74, 3, roofLight);
      rect(ctx, -37, -12, 74, 3, s.accent);
      for (let ax = -31; ax < 31; ax += 6) {
        const col = ((ax + 31) / 6) % 2 === 0 ? s.accent : '#fff8e6';
        rect(ctx, ax, -9, 6, 6, col);
      }
      if (s.kind === 'bikeshop') {
        // Tiny pixel mountain bikes racked out front!
        [-28, 18].forEach((bx) => {
          rect(ctx, bx, 17, 4, 4, '#2b2d30');
          rect(ctx, bx + 7, 17, 4, 4, '#2b2d30');
          rect(ctx, bx + 2, 15, 7, 2, '#f0b429');
        });
      } else if (s.kind === 'gearshop') {
        // Famous blue filtered water refill jug station outside!
        outlineRect(ctx, 24, 12, 9, 11, '#3b9ab0', P.outline);
        rect(ctx, 26, 14, 5, 4, '#c4eff5');
      } else if (s.kind === 'jeep') {
        // Tiny parked red lifted Jeep out front!
        outlineRect(ctx, -33, 15, 16, 9, '#d9483b', P.outline);
        rect(ctx, -30, 17, 6, 4, '#8ad2eb');
      }
    } else if (s.kind === 'camping') {
      // Cozy Moab Campground Timber Lodge + Canvas Tent + Campfire!
      outlineRect(ctx, -38, -20, 76, 12, s.roof, P.outline);
      outlineRect(ctx, -28, -28, 56, 10, s.roof, P.outline);
      rect(ctx, -36, -18, 72, 2, roofLight);
      // Little triangular canvas tent beside lodge
      outlineRect(ctx, 20, 10, 16, 12, '#f2b84b', P.outline);
      rect(ctx, 26, 15, 4, 6, '#4b2718');
    } else if (s.kind === 'parking') {
      // Clean Municipal Parking & EV Charging Hub Pavilion!
      outlineRect(ctx, -37, -20, 74, 12, s.roof, P.outline);
      rect(ctx, -35, -18, 70, 3, roofLight);
      rect(ctx, -35, -10, 70, 3, s.accent);
      // Green EV charger post out front
      outlineRect(ctx, 25, 11, 8, 12, '#4d8a4b', P.outline);
      rect(ctx, 27, 13, 4, 4, '#b8f2c2');
    } else {
      // Classic Stardew Valley Pitched Shingled Roof (lodge, cottage, brick, cafe, pub)
      outlineRect(ctx, -39, -20, 78, 12, s.roof, P.outline);
      outlineRect(ctx, -31, -29, 62, 11, s.roof, P.outline);
      outlineRect(ctx, -19, -36, 38, 9, s.roof, P.outline);
      rect(ctx, -17, -34, 34, 2, roofLight);
      rect(ctx, -29, -27, 58, 2, roofLight);
      rect(ctx, -37, -18, 74, 2, roofLight);
      // Detailed individual 16-bit roof shingles
      for (let rx = -26; rx <= 22; rx += 8) {
        rect(ctx, rx, -24, 5, 2, roofDark);
        rect(ctx, rx - 3, -15, 5, 2, roofDark);
      }
      // Cute gable trim fascia under eave
      rect(ctx, -37, -10, 74, 2, roofDark);
    }

    // Cast under-eave shadow onto top of wall
    ctx.fillStyle = 'rgba(43, 22, 12, 0.22)';
    ctx.fillRect(-33, -10, 66, 3);

    // Striped scalloped canvas awnings for cafes, brick bistros & cottages
    if (s.kind === 'cafe' || s.kind === 'brick' || s.kind === 'cottage') {
      for (let ax = -31; ax < 31; ax += 6) {
        const col = ((ax + 31) / 6) % 2 === 0 ? s.accent : '#fff7e6';
        rect(ctx, ax, -9, 6, 7, col);
        rect(ctx, ax + 1, -2, 4, 2, col); // scalloped fringe!
      }
      rect(ctx, -31, -10, 62, 2, P.outline);
    }

    // 5. Detailed Framed Wooden Door with Glass Transom
    outlineRect(ctx, -9, 2, 18, 22, s.trim, P.outline);
    rect(ctx, -7, 4, 14, 18, shadeHex(s.trim, 14));
    rect(ctx, -5, 6, 10, 8, winColor);
    rect(ctx, -4, 7, 4, 3, winHot);
    rect(ctx, 4, 15, 2, 2, '#f7cf54'); // shiny brass doorknob

    // 6. Detailed Left & Right Mullioned Windows
    [-29, 14].forEach((wx) => {
      outlineRect(ctx, wx, 1, 15, 13, winColor, P.outline);
      rect(ctx, wx + 2, 3, 5, 4, winHot);
      rect(ctx, wx + 2, 9, 11, 3, winDeep);
      rect(ctx, wx + 7, 1, 2, 13, P.outline);
      rect(ctx, wx + 1, 7, 13, 2, P.outline);
      // Wooden windowsill
      rect(ctx, wx - 1, 13, 17, 3, P.woodDark);
      rect(ctx, wx, 13, 15, 1, P.woodLight);
      // Night/Sunset window light bloom
      if (lightsOn) {
        ctx.fillStyle = 'rgba(255, 220, 110, 0.26)';
        ctx.fillRect(wx - 4, -2, 23, 21);
      }
    });

    // Blooming Stardew Flowerboxes under windows!
    [-28, 15].forEach((fx) => {
      rect(ctx, fx, 15, 13, 4, P.woodMid);
      rect(ctx, fx + 1, 13, 11, 3, P.grassBase);
      rect(ctx, fx + 2, 12, 2, 2, '#f25c54');
      rect(ctx, fx + 6, 12, 2, 2, '#ffd166');
      rect(ctx, fx + 9, 12, 2, 2, '#f25c54');
    });

    // Tiny sidewalk A-frame menu board for cafes & diners!
    if (s.kind === 'cafe' || s.kind === 'diner' || s.kind === 'shack') {
      outlineRect(ctx, 25, 17, 9, 10, '#303438', P.outline);
      rect(ctx, 27, 19, 5, 1, '#fff3d1');
      rect(ctx, 27, 21, 4, 1, '#f2c14e');
      rect(ctx, 27, 23, 5, 1, '#fff3d1');
    }

    // 7. Rooftop Hanging Wooden Emblem Plaque
    drawPixelIcon(ctx, s.icon, 0, -37);
  }

  // Ultra-Detailed 16-Bit Pixel Food Truck Sprite
  function drawFoodTruck(ctx, spot, lightsOn) {
    const s = spot.sprite;
    const bodyLight = shadeHex(s.body, 22);
    const bodyDark = shadeHex(s.body, -24);
    const winColor = lightsOn ? P.windowGlowHot : '#fff4d4';

    // Stepped shadow
    ctx.fillStyle = 'rgba(43, 22, 12, 0.30)';
    ctx.fillRect(-35, 13, 72, 10);

    // Main truck chassis with 16-bit highlight & lower skirt shadow
    outlineRect(ctx, -33, -17, 54, 31, s.body, P.outline);
    rect(ctx, -31, -15, 50, 3, bodyLight);
    rect(ctx, -31, 8, 50, 4, bodyDark);

    // Cab front (right) with bumper
    outlineRect(ctx, 19, -9, 17, 23, s.body, P.outline);
    rect(ctx, 21, -7, 13, 3, bodyLight);
    rect(ctx, 33, 8, 4, 5, '#b8bec4'); // chrome bumper
    rect(ctx, 33, 2, 3, 4, lightsOn ? '#fff8a8' : '#f2d98d'); // glowing headlight
    if (lightsOn) {
      ctx.fillStyle = 'rgba(255, 245, 160, 0.25)';
      ctx.fillRect(35, -1, 10, 10);
    }

    // Roof cap & tiny exhaust vent
    outlineRect(ctx, -33, -22, 54, 7, s.roof, P.outline);
    rect(ctx, -31, -20, 50, 2, '#ffffff');
    outlineRect(ctx, -28, -26, 8, 5, '#8f99a3', P.outline);

    // Cab windshield with diagonal pixel glare
    outlineRect(ctx, 22, -6, 11, 10, lightsOn ? '#ffe89c' : '#8ad2eb', P.outline);
    rect(ctx, 24, -4, 3, 4, '#ffffff');

    // Open Serving Window + tiny chef & condiment counter!
    outlineRect(ctx, -25, -11, 36, 15, '#3d2214', P.outline);
    rect(ctx, -23, -9, 32, 11, winColor);
    // Tiny pixel chef inside
    rect(ctx, -11, -7, 7, 4, '#ffffff'); // tall chef toque
    rect(ctx, -10, -3, 5, 4, '#e0a070');
    rect(ctx, -12, 0, 9, 2, '#d9483b'); // apron
    // Tiny ketchup & mustard bottles on counter!
    rect(ctx, 2, -2, 2, 4, '#d93838');
    rect(ctx, 5, -2, 2, 4, '#f2c14e');

    // Steel fold-out serving ledge
    rect(ctx, -27, 4, 40, 3, '#f2ece1');
    rect(ctx, -27, 7, 40, 2, P.outline);

    // Scalloped Striped Awning
    for (let ax = -27; ax < 13; ax += 6) {
      const col = ((ax + 27) / 6) % 2 === 0 ? s.awningA : s.awningB;
      rect(ctx, ax, -15, 6, 6, col);
      rect(ctx, ax + 1, -9, 4, 2, col);
    }
    rect(ctx, -27, -16, 40, 2, P.outline);

    // Racing paint stripe
    rect(ctx, -31, 9, 62, 2, s.awningA);

    // Detailed Wheels with rims & wheel wells
    [-25, 13].forEach((wx) => {
      outlineRect(ctx, wx, 10, 13, 13, '#26272b', P.outline);
      rect(ctx, wx + 3, 13, 7, 7, '#4f5259');
      rect(ctx, wx + 5, 15, 3, 3, '#d9dee3');
    });

    if (lightsOn) {
      ctx.fillStyle = 'rgba(255, 224, 122, 0.28)';
      ctx.fillRect(-28, -11, 42, 23);
    }

    // Rooftop Food Signboard
    drawPixelIcon(ctx, s.icon, -6, -30);
  }

  // Compact 16-Bit Outdoor Trailhead, Park Gazebo, Sandstone Arch & Waterfall Markers (never hide terrain underneath!)
  function drawTrailLandmark(ctx, spot, lightsOn) {
    const s = spot.sprite;
    ctx.fillStyle = 'rgba(43, 22, 12, 0.26)';
    ctx.fillRect(-20, 10, 42, 7);

    if (s.kind === 'archgate' || s.kind === 'visitor_center') {
      // Modern Red-Rock Arches National Park Entrance Archway & NPS Visitor Center!
      outlineRect(ctx, -30, -14, 60, 26, '#e3c39b', P.outline);
      rect(ctx, -28, -12, 56, 3, '#f2d9b8');
      outlineRect(ctx, -33, -22, 66, 9, '#6e3a24', P.outline);
      rect(ctx, -31, -20, 62, 3, '#9c5233');
      // Panoramic glass front & iconic brown NPS Arrowhead entrance sign!
      outlineRect(ctx, -18, -6, 36, 14, '#7ac4db', P.outline);
      rect(ctx, -16, -4, 10, 4, '#d9f5ff');
      rect(ctx, -3, -6, 2, 14, P.outline);
      rect(ctx, 8, -6, 2, 14, P.outline);
      outlineRect(ctx, -31, 6, 15, 10, '#5c311b', P.outline);
      rect(ctx, -28, 9, 9, 4, '#ffe599');
    } else if (s.kind === 'delicate_arch') {
      // Utah's Iconic Sculpted Freestanding DELICATE ARCH in glowing Navajo sandstone!
      outlineRect(ctx, -26, 8, 52, 8, '#cc6135', P.outline);
      rect(ctx, -22, 10, 44, 3, '#eb9260');
      // Thick left pillar & graceful slender right leg curving into the classic crown!
      outlineRect(ctx, -22, -16, 12, 26, '#c44f28', P.outline);
      rect(ctx, -20, -14, 5, 22, '#e37748');
      outlineRect(ctx, 10, -14, 10, 24, '#c44f28', P.outline);
      rect(ctx, 12, -12, 4, 20, '#e37748');
      outlineRect(ctx, -20, -24, 40, 10, '#db683b', P.outline);
      rect(ctx, -16, -22, 30, 4, '#f5aa76');
      // Sky peeking right through the iconic arch opening!
      rect(ctx, -10, -14, 20, 22, '#87cde6');
      rect(ctx, -10, 0, 20, 8, '#f0be88');
    } else if (s.kind === 'balanced_rock') {
      // Iconic 128-ft BALANCED ROCK perched precariously on its eroded pedestal!
      outlineRect(ctx, -22, 8, 44, 8, '#b54624', P.outline);
      outlineRect(ctx, -10, -6, 20, 16, '#c4502b', P.outline);
      rect(ctx, -8, -4, 7, 12, '#e07546');
      // Colossal overhanging top cap boulder!
      outlineRect(ctx, -18, -26, 36, 22, '#d96738', P.outline);
      rect(ctx, -15, -24, 22, 6, '#f5a976');
      rect(ctx, 4, -20, 12, 14, '#a63a1e');
    } else if (s.kind === 'windows_arch') {
      // Twin NORTH & SOUTH WINDOWS pierced through a soaring sandstone wall!
      outlineRect(ctx, -30, -22, 60, 34, '#c9572e', P.outline);
      rect(ctx, -28, -20, 56, 5, '#ed9361');
      rect(ctx, -28, 6, 56, 4, '#8c2f1b');
      // Left & Right oval sky windows!
      outlineRect(ctx, -22, -11, 16, 14, '#87cde6', '#7a2818');
      outlineRect(ctx, 6, -11, 16, 14, '#87cde6', '#7a2818');
      rect(ctx, -20, -2, 12, 4, '#f0be88');
      rect(ctx, 8, -2, 12, 4, '#f0be88');
    } else if (s.kind === 'double_arch') {
      // Colossal crossing twin spans of DOUBLE ARCH!
      outlineRect(ctx, -28, -24, 56, 36, '#cc5a30', P.outline);
      rect(ctx, -26, -22, 52, 5, '#f09c69');
      outlineRect(ctx, -18, -14, 22, 24, '#87cde6', '#6e2214');
      outlineRect(ctx, 0, -10, 18, 20, '#6bb8d6', '#6e2214');
      rect(ctx, -4, -18, 8, 28, '#d96c3f'); // central crossing stone rib!
    } else if (s.kind === 'landscape_arch') {
      // Graceful ultra-slender 306-ft LANDSCAPE ARCH ribbon span!
      outlineRect(ctx, -32, -12, 12, 24, '#b84824', P.outline);
      outlineRect(ctx, 20, -12, 12, 24, '#b84824', P.outline);
      outlineRect(ctx, -30, -20, 60, 7, '#de7040', P.outline);
      rect(ctx, -26, -18, 52, 3, '#f5b07c');
      rect(ctx, -20, -13, 40, 23, '#87cde6');
      rect(ctx, -20, 2, 40, 8, '#e8c494');
    } else if (s.kind === 'double_o_arch') {
      // Stacked twin-hole DOUBLE O ARCH!
      outlineRect(ctx, -24, -24, 48, 36, '#c8542c', P.outline);
      rect(ctx, -22, -22, 44, 4, '#f09c69');
      outlineRect(ctx, -12, -16, 24, 11, '#87cde6', '#6e2214'); // Upper O
      outlineRect(ctx, -8, -1, 16, 9, '#87cde6', '#6e2214');   // Lower O
    } else if (s.kind === 'fin_maze') {
      // Towering parallel Wingate sandstone fins (Park Ave / Courthouse Towers / Fiery Furnace)!
      outlineRect(ctx, -28, -22, 14, 34, '#b84624', P.outline);
      rect(ctx, -26, -20, 5, 30, '#e07a4a');
      outlineRect(ctx, -10, -28, 18, 40, '#cc562e', P.outline);
      rect(ctx, -8, -26, 7, 36, '#f09a67');
      outlineRect(ctx, 12, -20, 15, 32, '#a83c1e', P.outline);
      rect(ctx, 14, -18, 5, 28, '#d96c3f');
    } else if (s.kind === 'sand_arch') {
      // Scenic Sandstone Slot / Span Arch (Sand Dune, Broken, Skyline, Tower Arch)!
      outlineRect(ctx, -24, -20, 48, 32, '#d46638', P.outline);
      rect(ctx, -22, -18, 44, 4, '#f2a472');
      outlineRect(ctx, -11, -10, 22, 18, '#87cde6', '#6e2214');
      rect(ctx, -11, 2, 22, 6, '#f0d4a4'); // soft desert sand floor!
    } else if (s.kind === 'campground') {
      // Devils Garden Red-Rock Campground with twin canvas tents & cozy campfire!
      outlineRect(ctx, -26, -6, 22, 16, '#e89d3c', P.outline);
      rect(ctx, -18, 1, 6, 9, '#4b2718');
      outlineRect(ctx, 4, -8, 22, 18, '#4d8a4b', P.outline);
      rect(ctx, 12, 0, 6, 10, '#2a4728');
      // Glowing pixel campfire in the center!
      rect(ctx, -4, 8, 8, 4, '#5c311b');
      rect(ctx, -2, 3, 4, 6, '#f28b30');
      rect(ctx, -1, 5, 2, 3, '#ffe57a');
    } else if (s.kind === 'waterfall') {
      // Shaded Red-Rock Canyon Waterfall & Turquoise Swimming Hole!
      outlineRect(ctx, -22, -20, 44, 24, '#c85a32', P.outline);
      rect(ctx, -18, -18, 36, 4, '#e68c5c');
      rect(ctx, -7, -16, 14, 20, '#59bdd1');
      rect(ctx, -3, -16, 6, 18, '#d4f7ff');
      outlineRect(ctx, -24, 2, 48, 12, '#318ea6', P.outline);
      rect(ctx, -18, 4, 36, 6, '#59bdd1');
      rect(ctx, -10, 5, 20, 2, '#e6fbff');
    } else if (s.kind === 'wetlands') {
      // Timber Wildlife Observation Deck & Cattail Reeds!
      outlineRect(ctx, -22, -14, 44, 24, '#8f5932', P.outline);
      rect(ctx, -19, -11, 38, 18, '#b87d4b');
      outlineRect(ctx, -24, -22, 48, 9, '#5c311b', P.outline);
      rect(ctx, -14, -8, 28, 10, '#4cb5c9');
      rect(ctx, -10, -5, 20, 3, '#c4eff5');
    } else if (s.kind === 'golf') {
      // Charming Golf Clubhouse Flag & Green Pin!
      outlineRect(ctx, -20, -10, 40, 20, s.wall, P.outline);
      outlineRect(ctx, -22, -19, 44, 10, s.roof, P.outline);
      rect(ctx, -18, -17, 36, 2, '#6db34f');
      rect(ctx, 16, -24, 2, 32, '#ffffff');
      rect(ctx, 18, -24, 8, 5, '#e63946');
    } else {
      // Classic Timber Moab Trailhead Kiosk / Park Pavilion with Map Board & Wooden Sign!
      outlineRect(ctx, -20, -14, 40, 24, '#8f542e', P.outline);
      rect(ctx, -16, -10, 32, 14, '#f6e6c2');
      rect(ctx, -13, -7, 14, 8, '#6ca64b');
      rect(ctx, 3, -7, 10, 3, '#c85232');
      rect(ctx, 3, -2, 10, 3, '#5c311b');
      outlineRect(ctx, -24, -23, 48, 10, s.roof, P.outline);
      rect(ctx, -21, -21, 42, 3, shadeHex(s.roof, 22));
      rect(ctx, -18, 10, 4, 6, '#4d2b16');
      rect(ctx, 14, 10, 4, 6, '#4d2b16');
    }

    if (lightsOn) {
      ctx.fillStyle = 'rgba(255, 228, 130, 0.24)';
      ctx.fillRect(-16, -12, 32, 22);
    }

    // Crisp Rooftop Landmark Badge (omit on pure sculptural sandstone arch/monument sprites so the rock silhouette shines unobstructed!)
    const sculpturalKinds = new Set([
      'delicate_arch', 'balanced_rock', 'windows_arch', 'double_arch',
      'landscape_arch', 'double_o_arch', 'fin_maze', 'sand_arch', 'campground',
    ]);
    if (!sculpturalKinds.has(s.kind)) {
      outlineRect(ctx, -9, -38, 18, 17, '#fdf3d7', P.outline);
      drawPixelIcon(ctx, s.icon, -7, -36);
    }
  }

  // Sprite cache keyed by `${spot.id}_${lightsOn ? 1 : 0}`
  const spriteCache = new Map();

  function getSpotSprite(spot, lightsOn) {
    const key = `${spot.id}_${lightsOn ? 1 : 0}`;
    if (spriteCache.has(key)) return spriteCache.get(key);

    const c = document.createElement('canvas');
    c.width = 104;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.translate(52, 58);

    if (spot.type === 'food-truck') {
      drawFoodTruck(ctx, spot, lightsOn);
    } else if (spot.type === 'trail') {
      drawTrailLandmark(ctx, spot, lightsOn);
    } else {
      drawRestaurantBuilding(ctx, spot, lightsOn);
    }

    spriteCache.set(key, c);
    return c;
  }

  function drawSpotPreview(canvas, spot, lightsOn) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Mini Moab canyon backdrop inside portrait box
    ctx.fillStyle = lightsOn ? '#2c1e42' : '#7ec4e6';
    ctx.fillRect(0, 0, canvas.width, 36);
    ctx.fillStyle = lightsOn ? '#6e2d24' : '#db6c3f';
    ctx.fillRect(0, 26, canvas.width, 12);
    ctx.fillStyle = lightsOn ? '#4f1e1a' : '#a83d22';
    ctx.fillRect(10, 20, 28, 10);
    ctx.fillRect(52, 22, 24, 8);
    ctx.fillStyle = '#e4be84';
    ctx.fillRect(0, 38, canvas.width, canvas.height - 38);

    const sprite = getSpotSprite(spot, lightsOn);
    ctx.drawImage(sprite, -8, -8, canvas.width + 16, canvas.height + 14);
  }

  // ===== RICH 16-BIT ENVIRONMENT PROPS =====

  // Lush Stardew Valley–Style Cottonwood Tree (rounded overlapping pixel-leaf clusters, warm bark & dappled sunlight!)
  function drawCottonwoodTree(ctx, x, y, scale) {
    const sc = scale || 1;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(sc, sc);
    // Soft dappled round Stardew ground shadow
    ctx.fillStyle = 'rgba(43, 22, 12, 0.22)';
    ctx.fillRect(-15, 7, 30, 8);
    ctx.fillRect(-11, 14, 22, 3);
    // Curved textured bark trunk with root flare
    outlineRect(ctx, -5, -4, 10, 16, '#6e3f20', P.outline);
    rect(ctx, -7, 8, 4, 4, '#6e3f20');
    rect(ctx, 3, 8, 4, 4, '#6e3f20');
    rect(ctx, -3, -2, 3, 12, '#965c34');
    rect(ctx, 2, 0, 2, 10, '#4f2a14');
    // Organic rounded Stardew leaf crown (overlapping puff silhouettes, zero boxy squares!)
    outlineRect(ctx, -19, -22, 38, 16, '#2d5c26', P.outline);
    outlineRect(ctx, -15, -29, 30, 24, '#3e7a32', P.outline);
    outlineRect(ctx, -10, -34, 20, 12, '#4f943e', P.outline);
    // Soft inner mid-tone leaf puffs
    rect(ctx, -17, -20, 34, 12, '#428035');
    rect(ctx, -13, -27, 26, 18, '#5aa343');
    // Sunlit Stardew upper-left leaf clusters & golden-green dapples!
    rect(ctx, -11, -31, 14, 7, '#7cc454');
    rect(ctx, -8, -32, 8, 4, '#a6e06c');
    rect(ctx, 3, -26, 9, 6, '#7cc454');
    rect(ctx, 5, -25, 5, 3, '#a6e06c');
    rect(ctx, -15, -19, 8, 5, '#68b349');
    rect(ctx, 7, -17, 8, 5, '#4c913b');
    // Occasional tiny golden Moab autumn-cottonwood leaf fleck!
    if (hash2(Math.round(x), Math.round(y)) > 0.62) {
      rect(ctx, -4, -22, 3, 2, '#f2d06b');
      rect(ctx, 6, -28, 2, 2, '#f2d06b');
    }
    ctx.restore();
  }

  // Detailed Desert Sagebrush & Golden Rabbitbrush Blossoms
  function drawDesertShrub(ctx, x, y) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.fillStyle = 'rgba(43, 22, 12, 0.16)';
    ctx.fillRect(rx - 7, ry + 3, 14, 3);
    rect(ctx, rx - 7, ry, 14, 4, '#6a8251');
    rect(ctx, rx - 5, ry - 3, 10, 4, '#8aa668');
    rect(ctx, rx - 3, ry - 5, 6, 3, '#a9c484');
    // Tiny yellow Moab rabbitbrush flower dots!
    if (hash2(rx, ry) > 0.45) {
      rect(ctx, rx - 4, ry - 4, 2, 2, '#f2c14e');
      rect(ctx, rx + 2, ry - 5, 2, 2, '#f2c14e');
    }
  }

  // Detailed 16-Bit Prickly Pear / Desert Cactus with crimson blossoms
  function drawCactus(ctx, x, y) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.fillStyle = 'rgba(43, 22, 12, 0.22)';
    ctx.fillRect(rx - 6, ry + 5, 13, 4);
    outlineRect(ctx, rx - 4, ry - 10, 8, 17, '#4f8c42', P.outline);
    rect(ctx, rx - 2, ry - 8, 2, 13, '#72b55e');
    outlineRect(ctx, rx - 10, ry - 5, 7, 6, '#4f8c42', P.outline);
    outlineRect(ctx, rx + 3, ry - 7, 7, 6, '#4f8c42', P.outline);
    rect(ctx, rx - 2, ry - 12, 4, 3, '#f25c54'); // blooming desert blossom!
    rect(ctx, rx - 1, ry - 12, 2, 1, '#ffe066');
  }

  // Sculpted 3-Tone Red-Rock Navajo Sandstone Boulder
  function drawRedBoulder(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(43, 22, 12, 0.24)';
    ctx.fillRect(x + 2, y + h - 3, w + 2, 6);
    outlineRect(ctx, x, y, w, h, P.mesaFace, P.outline);
    rect(ctx, x + 2, y + 2, w - 4, Math.max(5, Math.floor(h * 0.52)), P.mesaTop);
    rect(ctx, x + 4, y + 3, Math.max(6, Math.floor(w * 0.45)), 3, P.mesaRim);
    rect(ctx, x + 2, y + h - 6, w - 4, 4, P.mesaShadow);
  }

  // Cozy Picnic Table with Checkered Cloth & Striped Patio Umbrella
  function drawPicnicTable(ctx, x, y, umbrellaColor) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.fillStyle = 'rgba(43, 22, 12, 0.24)';
    ctx.fillRect(rx - 15, ry + 6, 30, 6);
    outlineRect(ctx, rx - 13, ry - 6, 26, 13, '#b87643', P.outline);
    rect(ctx, rx - 11, ry - 4, 22, 9, '#d69960');
    rect(ctx, rx - 15, ry - 3, 3, 6, '#7a4722');
    rect(ctx, rx + 12, ry - 3, 3, 6, '#7a4722');
    if (umbrellaColor) {
      outlineRect(ctx, rx - 13, ry - 22, 26, 13, umbrellaColor, P.outline);
      rect(ctx, rx - 5, ry - 20, 10, 9, '#fff7e6');
      rect(ctx, rx - 11, ry - 20, 4, 3, shadeHex(umbrellaColor, 24));
      rect(ctx, rx - 1, ry - 9, 2, 9, '#5c311b');
    }
  }

  // Rich Stardew-Valley-Style Moab Homes, Yards, Hotels, Parking Lots, Gas Stations, Churches & Gardens!
  function drawTownPropHouse(ctx, x, y, style, variant) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const v = typeof variant === 'number' ? variant : Math.floor(hash2(rx, ry) * 6);
    const roofPal = ['#94543d', '#b04b31', '#486e50', '#4f6b82', '#a66e38', '#7d463b'];
    const wallPal = ['#efe0c2', '#f5e9cf', '#e6cca8', '#edd3b8', '#e0dcc4', '#f2e0be'];
    const adobePal = ['#e3b990', '#d9a277', '#e8c7a2', '#d19268', '#e4bc96', '#d6a37c'];
    const trimPal = ['#2f8f9d', '#b84b31', '#4d8a4b', '#52687d', '#9e6233', '#3b6ea5'];
    const roofCol = roofPal[v % roofPal.length];
    const wallCol = wallPal[(v + 2) % wallPal.length];
    const adobeCol = adobePal[v % adobePal.length];
    const trimCol = trimPal[(v + 1) % trimPal.length];

    ctx.save();
    ctx.translate(rx, ry);

    if (style === 'pool') {
      // Sparkling Moab motel pool + sandstone deck + striped umbrella + lounge chairs!
      ctx.fillStyle = 'rgba(43, 22, 12, 0.18)';
      ctx.fillRect(-21, 10, 44, 6);
      outlineRect(ctx, -22, -12, 44, 24, '#e6d8be', P.outline);
      outlineRect(ctx, -18, -8, 36, 16, '#4cc4db', '#2b7d91');
      rect(ctx, -14, -5, 11, 2, '#d4f7ff');
      rect(ctx, 2, 2, 12, 2, '#d4f7ff');
      rect(ctx, 13, -11, 7, 4, '#fff7e6');
      outlineRect(ctx, -21, -15, 11, 8, trimCol, P.outline);
      rect(ctx, -17, -14, 3, 6, '#fff7e6');
    } else if (style === 'parking') {
      // Satellite-accurate paved Moab parking lot with white stalls, shade planter & parked Jeeps!
      outlineRect(ctx, -28, -15, 56, 30, '#73685e', '#473e37');
      rect(ctx, -26, -13, 52, 26, '#807469');
      for (let px = -18; px <= 18; px += 12) {
        rect(ctx, px, -12, 2, 9, '#ebe2ce');
        rect(ctx, px, 3, 2, 9, '#ebe2ce');
      }
      // Two tiny parked cars + green corner planter
      outlineRect(ctx, -23, -11, 8, 6, trimCol, P.outline);
      outlineRect(ctx, 9, 4, 8, 6, '#e06a41', P.outline);
      rect(ctx, -26, 6, 8, 6, '#589444');
    } else if (style === 'gas') {
      // Moab Highway Fuel Station Canopy + Pumps + Mini Mart!
      ctx.fillStyle = 'rgba(43, 22, 12, 0.22)';
      ctx.fillRect(-27, 10, 56, 7);
      rect(ctx, -26, -14, 52, 28, '#877b70');
      outlineRect(ctx, -24, -14, 48, 12, '#f7f5f0', P.outline);
      rect(ctx, -22, -12, 44, 4, trimCol);
      rect(ctx, -14, -2, 4, 9, '#d93848'); // red fuel pump 1
      rect(ctx, 10, -2, 4, 9, '#d93848');  // red fuel pump 2
      rect(ctx, -20, 8, 40, 3, '#d9ccb2');
    } else if (style === 'church') {
      // Charming Moab neighborhood chapel with white steeple & lush lawn!
      rect(ctx, -26, -14, 52, 32, '#78ab4e');
      rect(ctx, -24, -12, 48, 28, '#8cc25c');
      ctx.fillStyle = 'rgba(43, 22, 12, 0.22)';
      ctx.fillRect(-19, 10, 40, 7);
      outlineRect(ctx, -19, -7, 38, 19, '#f5efe2', '#4a3525');
      outlineRect(ctx, -21, -15, 42, 9, '#6e4e3a', '#3b1f12');
      outlineRect(ctx, -5, -26, 10, 13, '#ffffff', '#4a3525'); // steeple!
      rect(ctx, -2, -31, 4, 6, '#d9b45b');
      outlineRect(ctx, -4, 2, 8, 10, '#6e4326', '#3b1f12');
    } else if (style === 'adobe') {
      // Stardew-detailed Southwest Moab Adobe Home with warm courtyard, vigas & desert blooms!
      rect(ctx, -24, -12, 48, 28, 'rgba(186, 148, 98, 0.45)');
      rect(ctx, -22, 10, 44, 6, '#78ab4e');
      ctx.fillStyle = 'rgba(43, 22, 12, 0.20)';
      ctx.fillRect(-19, 10, 40, 7);
      outlineRect(ctx, -19, -11, 38, 23, adobeCol, '#593622');
      rect(ctx, -17, -9, 34, 4, shadeHex(adobeCol, 22));
      for (let vx = -14; vx <= 12; vx += 6) {
        rect(ctx, vx, -6, 3, 3, '#5c311b');
      }
      outlineRect(ctx, -13, -1, 9, 8, '#72abc2', trimCol);
      rect(ctx, -11, 1, 3, 3, '#d4f5ff');
      outlineRect(ctx, 3, 0, 9, 11, '#6e4326', '#3b1f12');
      rect(ctx, 5, 11, 5, 5, '#d9c49e'); // cobblestone doorstep
      rect(ctx, 13, 6, 4, 5, '#c85232');
      rect(ctx, 14, 3, 2, 4, '#4f8c42');
      rect(ctx, -16, 10, 3, 3, '#f2c14e'); // marigold bloom
    } else if (style === 'ranch') {
      // Wide Stardew-style Moab Ranch Home with lush yard, wooden fence, stone walkway & shingled roof!
      rect(ctx, -28, -10, 56, 28, '#74a84b');
      rect(ctx, -26, -8, 52, 24, '#87bd59');
      // Crisp cedar yard fence posts
      for (let fx = -26; fx <= 24; fx += 8) {
        rect(ctx, fx, 15, 3, 3, '#8f5932');
      }
      ctx.fillStyle = 'rgba(43, 22, 12, 0.20)';
      ctx.fillRect(-25, 10, 52, 7);
      outlineRect(ctx, -25, -7, 50, 18, wallCol, '#52311d');
      outlineRect(ctx, -27, -15, 54, 9, roofCol, '#3b1f12');
      rect(ctx, -24, -13, 48, 3, shadeHex(roofCol, 24));
      for (let sx = -20; sx <= 16; sx += 9) rect(ctx, sx, -9, 5, 2, shadeHex(roofCol, -18)); // shingles!
      outlineRect(ctx, -20, -2, 11, 7, '#7cb2c7', '#4a2e1d');
      rect(ctx, -18, 0, 4, 2, '#d4f2ff');
      outlineRect(ctx, -4, 0, 8, 10, trimCol, '#3b1f12');
      rect(ctx, -3, 11, 6, 6, '#dfd0b0'); // front walkway
      outlineRect(ctx, 9, -2, 11, 7, '#7cb2c7', '#4a2e1d');
      outlineRect(ctx, 14, -20, 6, 7, '#a85a3a', '#3b1f12');
    } else if (style === 'motel') {
      // Classic Moab Desert Resort / Motel Wing with landscaped courtyard & breezeway!
      rect(ctx, -30, -14, 60, 32, '#d6c29e');
      ctx.fillStyle = 'rgba(43, 22, 12, 0.22)';
      ctx.fillRect(-27, 11, 56, 7);
      outlineRect(ctx, -27, -10, 54, 22, '#f2e4ca', '#4d2b18');
      outlineRect(ctx, -29, -17, 58, 8, trimCol, '#2b1810');
      rect(ctx, -26, -15, 52, 3, shadeHex(trimCol, 24));
      rect(ctx, -25, -2, 50, 3, '#c7a476');
      for (let mx = -21; mx <= 13; mx += 16) {
        outlineRect(ctx, mx, 2, 7, 9, '#7a4726', '#3b1f12');
        rect(ctx, mx + 9, 2, 5, 5, '#7cb2c7');
      }
      rect(ctx, -28, 13, 10, 4, '#589444');
      rect(ctx, 18, 13, 10, 4, '#589444');
    } else if (style === 'garden') {
      // Cozy Stardew Valley Fenced Backyard Garden with veggie crops, sunflowers & wooden shed!
      ctx.fillStyle = 'rgba(43, 22, 12, 0.14)';
      ctx.fillRect(-20, 10, 42, 5);
      outlineRect(ctx, -21, -11, 42, 24, '#78ab4e', '#8f5c34');
      rect(ctx, -19, -9, 38, 20, '#8fc45e');
      outlineRect(ctx, -16, -6, 15, 7, '#754d2b', '#4d2f18');
      rect(ctx, -14, -5, 3, 3, '#4f8c42');
      rect(ctx, -8, -5, 3, 3, '#f2c14e');
      rect(ctx, -4, -5, 2, 3, '#e85d4a');
      outlineRect(ctx, -16, 3, 15, 7, '#754d2b', '#4d2f18');
      rect(ctx, -13, 4, 3, 3, '#e85d4a');
      rect(ctx, -7, 4, 3, 3, '#72c254');
      outlineRect(ctx, 4, -8, 14, 15, '#c48f5a', '#4d2b18');
      outlineRect(ctx, 2, -13, 18, 6, '#8c432b', '#3b1f12');
      rect(ctx, 8, 0, 5, 6, '#5c311b');
    } else {
      // Cozy Stardew Valley Pitched-Roof Cottage with lush yard, flowerbox, chimney & cobblestone path!
      rect(ctx, -24, -10, 48, 28, '#78ab4e');
      rect(ctx, -22, -8, 44, 24, '#8cc25c');
      ctx.fillStyle = 'rgba(43, 22, 12, 0.18)';
      ctx.fillRect(-20, 10, 42, 7);
      outlineRect(ctx, -19, -6, 38, 18, wallCol, '#593622');
      outlineRect(ctx, -21, -15, 42, 10, roofCol, '#3b1f12');
      rect(ctx, -19, -13, 38, 3, shadeHex(roofCol, 24));
      for (let sx = -15; sx <= 13; sx += 8) rect(ctx, sx, -9, 4, 2, shadeHex(roofCol, -18));
      outlineRect(ctx, -14, -20, 5, 7, '#a85a3a', '#3b1f12');
      outlineRect(ctx, -13, -1, 9, 7, '#6fa3b8', '#4a2e1d');
      rect(ctx, -11, 1, 3, 2, '#d4f2ff');
      rect(ctx, -13, 6, 9, 2, '#e85d4a');
      outlineRect(ctx, 4, 0, 8, 11, trimCol, '#3b1f12');
      rect(ctx, 9, 5, 2, 2, '#ffd966');
      rect(ctx, 5, 12, 6, 5, '#dfd0b0'); // cobblestone garden path!
      rect(ctx, -17, 13, 3, 3, '#f25c54'); // blooming yard tulip
      rect(ctx, -12, 14, 3, 2, '#ffd166');
    }
    ctx.restore();
  }

  // Cute 16-Bit Slickrock Trailhead Kiosk, Bike Rack & White Painted Slickrock Bike Dashes!
  function drawSlickrockTrailhead(ctx, x, y) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);
    // Navajo sandstone dome pad
    rect(ctx, -38, -22, 92, 48, '#d47c4c');
    rect(ctx, -32, -18, 82, 38, '#e39464');
    rect(ctx, -26, -14, 62, 10, '#f0b184');
    // Iconic Moab Slickrock Trail white painted dashes curving across the rock!
    ctx.strokeStyle = '#fffaf0';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(-18, 16);
    ctx.quadraticCurveTo(6, 4, 24, -8);
    ctx.quadraticCurveTo(38, -16, 52, -12);
    ctx.stroke();
    ctx.setLineDash([]);
    // Wooden Slickrock Trailhead Info Kiosk
    outlineRect(ctx, -28, -16, 20, 14, '#8b4f2b', P.outline);
    rect(ctx, -25, -13, 14, 8, '#f6e6c2');
    rect(ctx, -23, -11, 10, 2, '#c85232');
    rect(ctx, -23, -8, 7, 2, '#5c311b');
    outlineRect(ctx, -30, -21, 24, 6, '#5c311b', P.outline);
    rect(ctx, -24, -2, 3, 8, '#4a2514');
    rect(ctx, -15, -2, 3, 8, '#4a2514');
    // Tiny metal bike rack
    rect(ctx, -2, 2, 14, 2, '#5e6b75');
    rect(ctx, 0, -2, 2, 6, '#5e6b75');
    rect(ctx, 6, -2, 2, 6, '#5e6b75');
    rect(ctx, 11, -2, 2, 6, '#5e6b75');
    ctx.restore();
  }

  // Animated 16-Bit Stardew-Style Pixel Townsperson (strollers, hikers, park visitors, baseball players!)
  function drawPixelPerson(ctx, x, y, person, t) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const moving = person.moving !== false;
    const stride = moving ? Math.sin(t * (person.strideRate || 9) + (person.phase || 0)) : 0;
    const bob = moving ? Math.abs(stride) * 1.2 : Math.sin(t * 2.5 + (person.phase || 0)) * 0.4;
    const legL = stride > 0.25 ? -1 : stride < -0.25 ? 1 : 0;
    const legR = -legL;

    ctx.save();
    ctx.translate(rx, Math.round(ry - bob));
    // Soft ground shadow
    ctx.fillStyle = 'rgba(35, 16, 8, 0.28)';
    ctx.fillRect(-4, 4, 8, 3);
    // Legs / boots
    rect(ctx, -3, 1 + legL, 2, 4, person.pants || '#354f6b');
    rect(ctx, 1, 1 + legR, 2, 4, person.pants || '#354f6b');
    // Optional hiker backpack
    if (person.backpack) {
      rect(ctx, -5, -4, 2, 5, person.backpack);
    }
    // Torso / shirt
    outlineRect(ctx, -4, -5, 8, 7, person.shirt || '#d96b43', '#2b1810');
    // Head
    outlineRect(ctx, -3, -10, 6, 5, person.skin || '#f4c7a1', '#2b1810');
    // Hair or desert sun hat / ballcap
    if (person.hat) {
      rect(ctx, -5, -11, 10, 2, person.hat);
      rect(ctx, -3, -13, 6, 2, person.hat);
    } else {
      rect(ctx, -3, -11, 6, 2, person.hair || '#4a2c18');
    }
    // Cute tiny companion dog trotting beside!
    if (person.dog) {
      const dogBob = Math.round(Math.abs(Math.sin(t * 11 + (person.phase || 0))));
      rect(ctx, 6, 1 - dogBob, 5, 3, person.dog);
      rect(ctx, 10, -1 - dogBob, 3, 3, person.dog);
      rect(ctx, 5, 0 - dogBob, 1, 2, '#fff4d6'); // wagging tail
    }
    ctx.restore();
  }

  // Animated 16-Bit Moab Mountain Biker (pedaling Sand Flats Rd, Kane Creek & Mill Creek!)
  function drawPixelCyclist(ctx, x, y, rider, t) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const bounce = Math.round(Math.sin(t * 12 + (rider.phase || 0)) * 0.8);
    ctx.save();
    ctx.translate(rx, ry + bounce);
    if (rider.dir < 0) ctx.scale(-1, 1);
    ctx.fillStyle = 'rgba(35, 16, 8, 0.28)';
    ctx.fillRect(-7, 4, 15, 3);
    // Two pixel bike tires
    outlineRect(ctx, -7, 0, 5, 5, '#2b2d30', '#1a1a1c');
    outlineRect(ctx, 3, 0, 5, 5, '#2b2d30', '#1a1a1c');
    // Bike frame
    rect(ctx, -4, -1, 9, 2, rider.bike || '#f0b429');
    rect(ctx, 2, -4, 2, 5, '#5e6b75');
    // Rider jersey & helmet
    outlineRect(ctx, -3, -8, 6, 6, rider.shirt || '#2a9d8f', '#2b1810');
    outlineRect(ctx, -1, -12, 5, 4, '#f4c7a1', '#2b1810');
    rect(ctx, -2, -13, 7, 2, rider.helmet || '#e63946');
    ctx.restore();
  }

  // Multi-Species Animated 16-Bit Moab Birds (ambient + guild-matched iNaturalist hotspot flocks!)
  function drawPixelBird(ctx, x, y, bird, t, isNight) {
    const bx = Math.round(x);
    const by = Math.round(y);
    const guild = bird.guild || (bird.kind === 'hawk' ? 'raptor' : bird.kind === 'waterfowl' ? 'waterbird' : 'songbird');
    const phase = bird.phase || 0;

    if (guild === 'raptor') {
      // Soaring Golden Eagle / Red-Tailed Hawk with wide wings & subtle canyon shadow below!
      const flap = Math.sin(t * 5.2 + phase);
      ctx.fillStyle = 'rgba(43, 18, 10, 0.12)';
      ctx.fillRect(bx + 8, by + 26, 10, 4);
      const bodyCol = isNight ? '#443f63' : '#5e2f1c';
      const wingCol = isNight ? '#58527d' : '#9c4e28';
      const tailCol = '#d46333';
      rect(ctx, bx - 3, by - 1, 6, 3, bodyCol);
      rect(ctx, bx - 5, by, 2, 2, tailCol);
      const wy = flap > 0.3 ? -3 : flap < -0.3 ? 2 : -1;
      rect(ctx, bx - 8, by + wy, 6, 2, wingCol);
      rect(ctx, bx + 2, by + wy, 6, 2, wingCol);
      rect(ctx, bx - 10, by + wy - 1, 3, 2, bodyCol);
      rect(ctx, bx + 7, by + wy - 1, 3, 2, bodyCol);
      rect(ctx, bx + 3, by - 1, 2, 1, '#f5c238'); // golden beak glint
    } else if (guild === 'owl') {
      // Broad silent gliding Owl with cream-umber wings
      const flap = Math.sin(t * 4.6 + phase);
      const bodyCol = isNight ? '#8c7ca8' : '#7d5b42';
      const wingCol = isNight ? '#b5a6cf' : '#c9a882';
      const wy = flap > 0.2 ? -2 : 2;
      rect(ctx, bx - 3, by - 1, 6, 3, bodyCol);
      rect(ctx, bx - 8, by + wy, 5, 3, wingCol);
      rect(ctx, bx + 3, by + wy, 5, 3, wingCol);
      rect(ctx, bx - 1, by - 2, 3, 1, '#ffd53d');
    } else if (guild === 'waterbird') {
      // White / Blue-Gray Heron or Mallard gliding over Matheson Wetlands & Colorado River!
      const wingUp = Math.sin(t * 7 + phase) > 0;
      const col = isNight ? '#a7b8d4' : '#f7f9fc';
      const tip = isNight ? '#687996' : '#3a9eb5';
      rect(ctx, bx - 3, by, 6, 2, col);
      rect(ctx, bx + 3, by - 1, 3, 1, '#e89d3c');
      rect(ctx, bx - 6, wingUp ? by - 3 : by + 2, 5, 2, tip);
      rect(ctx, bx + 1, wingUp ? by - 3 : by + 2, 5, 2, col);
    } else if (guild === 'corvid') {
      // Glossy Indigo-Black Common Raven / Scrub-Jay with deep rhythmic wingbeats!
      const flap = Math.sin(t * 6.4 + phase);
      ctx.fillStyle = 'rgba(30, 18, 28, 0.11)';
      ctx.fillRect(bx + 6, by + 20, 8, 3);
      const bodyCol = isNight ? '#2c3352' : '#1d2238';
      const sheenCol = isNight ? '#465480' : '#4a68ad';
      const wy = flap > 0.25 ? -3 : flap < -0.25 ? 2 : 0;
      rect(ctx, bx - 3, by - 1, 6, 3, bodyCol);
      rect(ctx, bx - 5, by, 2, 2, bodyCol); // wedge tail
      rect(ctx, bx - 7, by + wy, 5, 2, sheenCol);
      rect(ctx, bx + 2, by + wy, 5, 2, sheenCol);
      rect(ctx, bx - 9, by + wy - 1, 2, 2, bodyCol);
      rect(ctx, bx + 7, by + wy - 1, 2, 2, bodyCol);
    } else if (guild === 'woodpecker') {
      // Bold black-and-white barred Woodpecker with crimson crown fleck!
      const wingUp = Math.sin(t * 9.5 + phase) > 0;
      const dark = isNight ? '#3c3b4d' : '#26242b';
      const light = isNight ? '#b5b8c9' : '#f5efe4';
      rect(ctx, bx - 2, by, 5, 2, dark);
      rect(ctx, bx + 2, by - 1, 2, 1, '#e0352b'); // red crown
      rect(ctx, bx - 5, wingUp ? by - 2 : by + 1, 4, 2, light);
      rect(ctx, bx + 1, wingUp ? by - 2 : by + 1, 4, 2, dark);
    } else if (guild === 'hummingbird') {
      // Rapid-flutter emerald Hummingbird with ruby throat glint!
      const wingUp = Math.sin(t * 22 + phase) > 0;
      const green = isNight ? '#449e77' : '#25965d';
      rect(ctx, bx - 1, by, 3, 2, green);
      rect(ctx, bx + 2, by, 2, 1, '#e83f6f');
      rect(ctx, bx - 2, wingUp ? by - 3 : by + 1, 2, 2, '#74d99f');
      rect(ctx, bx + 1, wingUp ? by - 3 : by + 1, 2, 2, '#74d99f');
    } else if (guild === 'upland') {
      // Swift desert Mourning Dove / Quail in warm tan & sandstone tones
      const wingUp = Math.sin(t * 10 + phase) > 0;
      const body = isNight ? '#7a685c' : '#b88b63';
      const wing = isNight ? '#9c897a' : '#e0c29b';
      rect(ctx, bx - 2, by, 5, 2, body);
      rect(ctx, bx - 5, wingUp ? by - 2 : by + 1, 3, 2, wing);
      rect(ctx, bx + 2, wingUp ? by - 2 : by + 1, 3, 2, wing);
    } else {
      // Cheerful little Moab desert songbird / Western Bluebird / Canyon Wren!
      const wingUp = Math.sin(t * 11 + phase) > 0;
      const col = isNight ? '#5c6080' : (bird.color || '#3580bd');
      const breast = isNight ? '#826e60' : '#f2a444';
      rect(ctx, bx - 1, by, 3, 2, col);
      rect(ctx, bx, by + 1, 2, 1, breast);
      rect(ctx, bx - 4, wingUp ? by - 2 : by + 1, 3, 2, col);
      rect(ctx, bx + 2, wingUp ? by - 2 : by + 1, 3, 2, col);
    }
  }

  // ===== 8-GROUP 16-BIT STARDEW BIRD SYMBOLOGY (iNaturalist Sightings Layer) =====
  const BIRD_GUILDS = {
    raptor: {
      key: 'raptor',
      label: 'Birds of Prey',
      short: 'Prey',
      examples: 'Golden Eagle, Hawk, Merlin',
      rim: '#c95e27',
      bg: '#fae4b8',
      pal: { O: '#26130b', '1': '#8f4520', '2': '#c97438', '3': '#f5c238', '4': '#fff6dc', '5': '#4f2210' },
      grid: [
        '................',
        '......OOOO......',
        '.....O4441O.....',
        '....O44O411OO...',
        '....O44441333O..',
        '.....O2211OO3O..',
        '....O11221O.....',
        '..OO1112211O....',
        '.O511211211O....',
        'O551221111O.....',
        'O51111511O......',
        'OO55O555O.......',
        '....O3O3O.......',
        '...OOOOOOO......',
        '................',
        '................',
      ],
    },
    owl: {
      key: 'owl',
      label: 'Owls',
      short: 'Owls',
      examples: 'Great Horned, Screech-Owl',
      rim: '#6d4c8c',
      bg: '#efe3fa',
      pal: { O: '#26130b', '1': '#7d5b42', '2': '#c9a882', '3': '#ffd53d', '4': '#fffdf5', '5': '#4a3224' },
      grid: [
        '................',
        '....OO....OO....',
        '....O5OOOO5O....',
        '....O111111O....',
        '...O143O143O1...',
        '...O133O133O1...',
        '...O11233211O...',
        '...O51222215O...',
        '...O51252515O...',
        '...O51222215O...',
        '....O525255O....',
        '....O552255O....',
        '.....O3OO3O.....',
        '....OOOOOOOO....',
        '................',
        '................',
      ],
    },
    waterbird: {
      key: 'waterbird',
      label: 'Waterbirds',
      short: 'Water',
      examples: 'Mallard, Merganser, Heron',
      rim: '#28869c',
      bg: '#d7f4fa',
      pal: { O: '#26130b', '1': '#2a754c', '2': '#a68563', '3': '#f09c2b', '4': '#ffffff', '5': '#3db6d1' },
      grid: [
        '................',
        '.........OOO....',
        '........O111O...',
        '........O141OO..',
        '........O11133O.',
        '........O444OO..',
        '..OO....O22O....',
        '.O22OOOO2222O...',
        '.O22244222222O..',
        '..O2222222222O..',
        '..O5555555555O..',
        '.O545554555455O.',
        '..OOO555555OOO..',
        '....O545545O....',
        '................',
        '................',
      ],
    },
    corvid: {
      key: 'corvid',
      label: 'Corvids',
      short: 'Corvids',
      examples: 'Raven, Scrub-Jay, Magpie',
      rim: '#364978',
      bg: '#dce6fa',
      pal: { O: '#1a1423', '1': '#2c3654', '2': '#5472b8', '3': '#8fa6cc', '4': '#ffffff', '5': '#1c2236' },
      grid: [
        '................',
        '.......OO.......',
        '......O21OO.....',
        '.....O11411OOO..',
        '.....O11111333O.',
        '.....O11111OOO..',
        '....O11221O.....',
        '...O1122211O....',
        '..O51122111O....',
        '.O55111111O.....',
        'O555O5111O......',
        'OOO..O55O.......',
        '.....O3O3O......',
        '....OOOOOOO.....',
        '................',
        '................',
      ],
    },
    woodpecker: {
      key: 'woodpecker',
      label: 'Woodpeckers',
      short: 'Peckers',
      examples: 'Flicker, Hairy, Sapsucker',
      rim: '#b83b32',
      bg: '#fae3dd',
      pal: { O: '#26130b', '1': '#2f2c33', '2': '#e8dfd1', '3': '#e0352b', '4': '#ffffff', '5': '#8a5a36' },
      grid: [
        '................',
        '......OOO.......',
        '.....O333O......',
        '.....O4O41OOO...',
        '......O441111O..',
        '......O221OOO...',
        '.....O2211O5O...',
        '....O22141O5O...',
        '....O22111O5O...',
        '....O22141O5O...',
        '.....O1111O5O...',
        '.....O11OO5O....',
        '....O11O..O5O...',
        '....OOO...O5O...',
        '................',
        '................',
      ],
    },
    hummingbird: {
      key: 'hummingbird',
      label: 'Hummingbirds',
      short: 'Hummers',
      examples: 'Black-chinned, Broad-tailed',
      rim: '#2c9c6b',
      bg: '#d9fae9',
      pal: { O: '#1b2e24', '1': '#25965d', '2': '#74d99f', '3': '#e83f6f', '4': '#ffffff', '5': '#195e3d' },
      grid: [
        '................',
        '..OOO...........',
        '.O222O..........',
        '..O212O...OOO...',
        '...O111O.O141O..',
        '....O111OO133OOO',
        '.....O1211333O..',
        '.....O11211OO...',
        '....O51121O.....',
        '...O55111O......',
        '..O555O5O.......',
        '.O55OO..........',
        '.OOO............',
        '................',
        '................',
        '................',
      ],
    },
    upland: {
      key: 'upland',
      label: 'Upland & Doves',
      short: 'Upland',
      examples: "Gambel's Quail, Dove, Roadrunner",
      rim: '#b57b3c',
      bg: '#faebd2',
      pal: { O: '#26130b', '1': '#9e734c', '2': '#dfc29b', '3': '#472c1c', '4': '#ffffff', '5': '#6b472b' },
      grid: [
        '................',
        '..........OO....',
        '.........O33O...',
        '..........O3O...',
        '........OO11O...',
        '.......O11411O..',
        '.......O11333O..',
        '...OOOO1122OO...',
        '..O111112222O...',
        '.O51141222222O..',
        '.O51111225522O..',
        '..O551122222O...',
        '....OO5555OO....',
        '......O3O3O.....',
        '.....OOOOOOO....',
        '................',
      ],
    },
    songbird: {
      key: 'songbird',
      label: 'Songbirds',
      short: 'Songbirds',
      examples: 'Canyon Wren, Bluebird, Finch',
      rim: '#3a84bd',
      bg: '#dcf0ff',
      pal: { O: '#1d2433', '1': '#3580bd', '2': '#f2a444', '3': '#ffd447', '4': '#ffffff', '5': '#225282' },
      grid: [
        '................',
        '................',
        '........OOO.....',
        '.......O111O....',
        '.......O1411OO..',
        '.......O11133O..',
        '..OO...O122OO...',
        '.O51O.O11222O...',
        '..O51OO15222O...',
        '...O11115222O...',
        '....O115522O....',
        '.....OO11OO.....',
        '......O3O3O.....',
        '.....OOOOOOO....',
        '................',
        '................',
      ],
    },
  };

  const BIRD_GUILD_ORDER = ['raptor', 'owl', 'waterbird', 'corvid', 'woodpecker', 'hummingbird', 'upland', 'songbird'];

  // Living 2-frame Stardew-style animated 16-bit bird sprites (NO circular badges!)
  const LIVING_BIRD_ANIM = {
    raptor: {
      drawW: 30,
      drawH: 18,
      pal: { O: '#26130b', '1': '#8f4520', '2': '#c97438', '3': '#f5c238', '4': '#fff6dc', '5': '#4f2210' },
      frameA: [
        '....................',
        '.......OOOOOO.......',
        '....OOO221122OOO....',
        '..OO511221122115OO..',
        '.O5511111441111155O.',
        'OO51111O4444O11115OO',
        '.OO55OO.O43O.OO55OO.',
        '...OO...O11O...OO...',
        '.......O1221O.......',
        '......O512215O......',
        '......OO5555OO......',
        '........OOOO........',
      ],
      frameB: [
        '....................',
        '........OOOO........',
        '.......O4444O.......',
        '......OO4334OO......',
        '....OO11111111OO....',
        '..OO512211112215OO..',
        '.O5511211221121155O.',
        'OO511OO112211OO115OO',
        '.OOOO..O5225O..OOOO.',
        '.......O5555O.......',
        '........OOOO........',
        '....................',
      ],
    },
    owl: {
      drawW: 24,
      drawH: 21,
      pal: { O: '#26130b', '1': '#7d5b42', '2': '#c9a882', '3': '#ffd53d', '4': '#fffdf5', '5': '#4a3224', B: '#754829', L: '#a66c3f' },
      frameA: [
        '....OO....OO....',
        '....O5OOOO5O....',
        '....O111111O....',
        '...O143O143O1...',
        '...O133O133O1...',
        '...O11233211O...',
        '...O51222215O...',
        '...O51252515O...',
        '....O522225O....',
        '....O552255O....',
        '.....O3OO3O.....',
        '...OOOBLLBOOO...',
        '..OOBBLLLLBBOO..',
        '..OOBBBLLBBBOO..',
      ],
      frameB: [
        '....OO....OO....',
        '....O5OOOO5O....',
        '....O111111O....',
        '...O11111111O...',
        '...O155O155O1...',
        '...O11233211O...',
        '...O51222215O...',
        '...O51252515O...',
        '....O522225O....',
        '....O552255O....',
        '.....O3OO3O.....',
        '...OOOBLLBOOO...',
        '..OOBBLLLLBBOO..',
        '..OOBBBLLBBBOO..',
      ],
    },
    waterbird: {
      drawW: 26,
      drawH: 20,
      pal: { O: '#26130b', '1': '#2a754c', '2': '#a68563', '3': '#f09c2b', '4': '#ffffff', '5': '#6de0f7' },
      frameA: [
        '.........OOO....',
        '........O111O...',
        '........O141OO..',
        '........O11133O.',
        '........O444OO..',
        '..OO....O22O....',
        '.O22OOOO2222O...',
        '.O22244222222O..',
        '..O2222222222O..',
        '.O555555555555O.',
        '..545555455545..',
        '....55555555....',
      ],
      frameB: [
        '................',
        '.........OOO....',
        '........O111O...',
        '........O141OO..',
        '........O11133O.',
        '........O444OO..',
        '..OO....O22O....',
        '.O22OOOO2222O...',
        '.O22244222222O..',
        '..O2222222222O..',
        '55O5555555555O55',
        '...5545555455...',
      ],
    },
    corvid: {
      drawW: 26,
      drawH: 21,
      pal: { O: '#14101c', '1': '#293352', '2': '#5472b8', '3': '#8fa6cc', '4': '#ffffff', '5': '#191e30' },
      frameA: [
        '.......OO.......',
        '......O21OO.....',
        '.....O11411OOO..',
        '.....O11111333O.',
        '.....O11111OOO..',
        '....O11221O.....',
        '...O1122211O....',
        '..O51122111O....',
        '.O55111111O.....',
        'O555O5111O......',
        'OOO..O55O.......',
        '.....O3O3O......',
        '....OO.OOO......',
      ],
      frameB: [
        '......OO........',
        '.....O21OO......',
        '....O11411OOO...',
        '....O11111333O..',
        '....O11111OOO...',
        '..OO112221O.....',
        '.O221122211O....',
        '.O511122111O....',
        'O555111111O.....',
        'OOO.O5111O......',
        '.....O55O.......',
        '....O3..O3O.....',
        '................',
      ],
    },
    woodpecker: {
      drawW: 24,
      drawH: 20,
      pal: { O: '#26130b', '1': '#2f2c33', '2': '#e8dfd1', '3': '#e0352b', '4': '#ffffff', '5': '#8a5a36' },
      frameA: [
        '......OOO.......',
        '.....O333O......',
        '.....O4O41OOO...',
        '......O441111O..',
        '......O221OOO...',
        '.....O2211O5O...',
        '....O22141O5O...',
        '....O22111O5O...',
        '....O22141O5O...',
        '.....O1111O5O...',
        '.....O11OO5O....',
        '....O11O..O5O...',
        '....OOO...O5O...',
      ],
      frameB: [
        '........OOO.....',
        '.......O333O....',
        '.......O4O41OO..',
        '........O44111O.',
        '.......O2211OO..',
        '......O2211O5O..',
        '.....O22141O5O..',
        '.....O22111O5O..',
        '.....O22141O5O..',
        '......O1111O5O..',
        '......O11OO5O...',
        '.....O11O..O5O..',
        '.....OOO...O5O..',
      ],
    },
    hummingbird: {
      drawW: 24,
      drawH: 18,
      pal: { O: '#1b2e24', '1': '#25965d', '2': '#74d99f', '3': '#e83f6f', '4': '#ffffff', '5': '#195e3d' },
      frameA: [
        '..OOO...........',
        '.O222O..........',
        '..O212O...OOO...',
        '...O111O.O141O..',
        '....O111OO133OOO',
        '.....O1211333O..',
        '.....O11211OO...',
        '....O51121O.....',
        '...O55111O......',
        '..O555O5O.......',
        '.O55OO..........',
        '.OOO............',
      ],
      frameB: [
        '................',
        '..........OOO...',
        '.........O141O..',
        '......OOOO133OOO',
        '....OO2211333O..',
        '..OO2211211OO...',
        '.O22111121O.....',
        '..OO55111O......',
        '...O555O5O......',
        '..O55OO.........',
        '..OOO...........',
        '................',
      ],
    },
    upland: {
      drawW: 24,
      drawH: 21,
      pal: { O: '#26130b', '1': '#9e734c', '2': '#dfc29b', '3': '#472c1c', '4': '#ffffff', '5': '#6b472b' },
      frameA: [
        '..........OO....',
        '.........O33O...',
        '..........O3O...',
        '........OO11O...',
        '.......O11411O..',
        '.......O11333O..',
        '...OOOO1122OO...',
        '..O111112222O...',
        '.O51141222222O..',
        '.O51111225522O..',
        '..O551122222O...',
        '....OO5555OO....',
        '......O3O3O.....',
        '.....OO...OO....',
      ],
      frameB: [
        '...........OO...',
        '..........O33O..',
        '..........O3O...',
        '........OO11O...',
        '.......O11411O..',
        '.......O11333O..',
        '...OOOO1122OO...',
        '..O111112222O...',
        '.O51141222222O..',
        '.O51111225522O..',
        '..O551122222O...',
        '....OO5555OO....',
        '.....O3..O3.....',
        '....OO....OO....',
      ],
    },
    songbird: {
      drawW: 24,
      drawH: 18,
      pal: { O: '#1d2433', '1': '#3580bd', '2': '#f2a444', '3': '#ffd447', '4': '#ffffff', '5': '#225282' },
      frameA: [
        '........OOO.....',
        '.......O111O....',
        '.......O1411OO..',
        '.......O11133O..',
        '..OO...O122OO...',
        '.O51O.O11222O...',
        '..O51OO15222O...',
        '...O11115222O...',
        '....O115522O....',
        '.....OO11OO.....',
        '......O3O3O.....',
        '.....OO...OO....',
      ],
      frameB: [
        '.......OOO......',
        '......O111O.....',
        '......O1411OO...',
        '......O11133O...',
        '.OO..OO122OO....',
        'O51OO2211222O...',
        '.O511115222O....',
        '..O11115222O....',
        '...O115522O.....',
        '....OO11OO......',
        '.....O3..O3.....',
        '................',
      ],
    },
  };

  const livingBirdFrameCache = new Map();

  function _rasterGrid(grid, pal, flipX) {
    const h = grid.length;
    const w = grid[0].length;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    for (let gy = 0; gy < h; gy++) {
      const row = grid[gy];
      for (let gx = 0; gx < w; gx++) {
        const ch = row[gx];
        if (ch !== '.' && pal[ch]) {
          ctx.fillStyle = pal[ch];
          ctx.fillRect(flipX ? w - 1 - gx : gx, gy, 1, 1);
        }
      }
    }
    return c;
  }

  function getLivingBirdFrames(guildKey) {
    const key = LIVING_BIRD_ANIM[guildKey] ? guildKey : 'songbird';
    if (livingBirdFrameCache.has(key)) return livingBirdFrameCache.get(key);
    const def = LIVING_BIRD_ANIM[key];
    const entry = {
      a: _rasterGrid(def.frameA, def.pal, false),
      b: _rasterGrid(def.frameB, def.pal, false),
      aFlip: _rasterGrid(def.frameA, def.pal, true),
      bFlip: _rasterGrid(def.frameB, def.pal, true),
      drawW: def.drawW,
      drawH: def.drawH,
    };
    livingBirdFrameCache.set(key, entry);
    return entry;
  }

  // Deterministic live animation pose for each guild (shared by renderer & hit-testing!)
  function computeLivingBirdPose(guildKey, baseX, baseY, seed, t) {
    const g = LIVING_BIRD_ANIM[guildKey] ? guildKey : 'songbird';
    const s = typeof seed === 'number' ? seed : 0.5;
    const ph = s * Math.PI * 2;

    if (g === 'raptor') {
      const dir = s > 0.5 ? 1 : -1;
      const spd = 0.65 + (s * 0.25);
      const ang = t * spd * dir + ph;
      const rx = 20 + s * 8;
      const ry = 11 + s * 5;
      const drawX = baseX + Math.cos(ang) * rx;
      const drawY = baseY - 15 + Math.sin(ang) * ry;
      const vx = -Math.sin(ang) * dir;
      return {
        drawX,
        drawY,
        shadowX: drawX + 4,
        shadowY: drawY + 23,
        shadowRx: 10,
        shadowRy: 4,
        flipX: vx < 0,
        frameIdx: Math.sin(t * 4.2 + ph) > 0.35 ? 1 : 0,
      };
    }

    if (g === 'hummingbird') {
      const drawX = baseX + Math.sin(t * 2.0 + ph) * 10;
      const drawY = baseY - 11 + Math.sin(t * 4.0 + ph * 2) * 4.5;
      const vx = Math.cos(t * 2.0 + ph);
      return {
        drawX,
        drawY,
        shadowX: drawX + 2,
        shadowY: drawY + 17,
        shadowRx: 6,
        shadowRy: 2.5,
        flipX: vx < 0,
        frameIdx: Math.floor(t * 18 + s * 10) % 2,
      };
    }

    if (g === 'waterbird') {
      const sway = Math.sin(t * 0.65 + ph) * 9;
      const bob = Math.sin(t * 3.0 + ph) * 1.3;
      const vx = Math.cos(t * 0.65 + ph);
      return {
        drawX: baseX + sway,
        drawY: baseY + bob,
        shadowX: baseX + sway,
        shadowY: baseY + 8,
        shadowRx: 0,
        shadowRy: 0,
        flipX: vx < 0,
        frameIdx: Math.sin(t * 3.0 + ph) > 0 ? 1 : 0,
      };
    }

    if (g === 'owl') {
      const blink = ((t + s * 5) % 3.4) < 0.24;
      const breathe = Math.sin(t * 2.2 + ph) * 0.6;
      return {
        drawX: baseX,
        drawY: baseY + breathe,
        shadowX: baseX,
        shadowY: baseY + 9,
        shadowRx: 9,
        shadowRy: 3.5,
        flipX: s > 0.5,
        frameIdx: blink ? 1 : 0,
      };
    }

    if (g === 'woodpecker') {
      const cycle = (t + s * 4) % 2.6;
      const pecking = cycle < 0.72 && Math.sin(cycle * 24) > 0;
      return {
        drawX: baseX + (pecking ? 1.5 : 0),
        drawY: baseY,
        shadowX: baseX,
        shadowY: baseY + 9,
        shadowRx: 8,
        shadowRy: 3.2,
        flipX: false,
        frameIdx: pecking ? 1 : 0,
      };
    }

    // Ground-hopping guilds: songbird, corvid, upland!
    const wanderSpeed = g === 'upland' ? 1.05 : g === 'corvid' ? 0.62 : 0.78;
    const wanderAmp = g === 'upland' ? 11 : g === 'corvid' ? 8 : 9;
    const wander = Math.sin(t * wanderSpeed + ph) * wanderAmp;
    const vx = Math.cos(t * wanderSpeed + ph);
    const hopRate = g === 'songbird' ? 1.15 : g === 'upland' ? 1.35 : 0.85;
    const hopCycle = (t * hopRate + s * 6) % 2.2;
    const inHop = hopCycle < 0.42;
    const hopU = inHop ? hopCycle / 0.42 : 0;
    const hopPeak = g === 'corvid' ? 7 : g === 'upland' ? 4.5 : 7.5;
    const hopArc = inHop ? Math.sin(hopU * Math.PI) * hopPeak : 0;

    return {
      drawX: baseX + wander,
      drawY: baseY - hopArc,
      shadowX: baseX + wander,
      shadowY: baseY + 8,
      shadowRx: Math.max(5, 8.5 - hopArc * 0.28),
      shadowRy: Math.max(2.2, 3.6 - hopArc * 0.12),
      flipX: vx < 0,
      frameIdx: inHop ? 1 : 0,
    };
  }

  function _drawLivingBirdSprite(ctx, guildKey, baseX, baseY, seed, t, opts) {
    const o = opts || {};
    const frames = getLivingBirdFrames(guildKey);
    const pose = computeLivingBirdPose(guildKey, baseX, baseY, seed, t);
    const scale = (o.scale || 1) * (o.isHovered || o.isSelected ? 1.15 : 1);
    const dw = Math.round(frames.drawW * scale);
    const dh = Math.round(frames.drawH * scale);
    const dx = Math.round(pose.drawX);
    const dy = Math.round(pose.drawY);

    ctx.save();
    // Subtle golden Stardew selection/hover ground ring ONLY when hovered or selected
    if (o.isHovered || o.isSelected) {
      const pulse = 1 + Math.sin(t * 6) * 0.08;
      ctx.save();
      ctx.translate(Math.round(pose.shadowX), Math.round(pose.shadowY));
      ctx.scale(pulse, pulse);
      ctx.fillStyle = 'rgba(255, 224, 102, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd966';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Natural soft pixel ground shadow
    if (pose.shadowRx > 0) {
      ctx.fillStyle = 'rgba(38, 18, 9, 0.28)';
      ctx.beginPath();
      ctx.ellipse(
        Math.round(pose.shadowX),
        Math.round(pose.shadowY),
        pose.shadowRx * (o.scale || 1),
        pose.shadowRy * (o.scale || 1),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Crisp 16-bit animated bird sprite
    const img = pose.frameIdx === 1
      ? (pose.flipX ? frames.bFlip : frames.b)
      : (pose.flipX ? frames.aFlip : frames.a);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, Math.round(dx - dw / 2), Math.round(dy - dh / 2), dw, dh);

    // Subtle bouncing golden Stardew chirp/pointer cue above bird ONLY when hovered or selected
    if (o.isHovered || o.isSelected) {
      const ay = dy - Math.round(dh / 2) - 8 + Math.round(Math.sin(t * 8) * 2);
      rect(ctx, dx - 4, ay - 3, 8, 3, '#2b160c');
      rect(ctx, dx - 3, ay - 2, 6, 2, '#ffd94a');
      rect(ctx, dx - 2, ay, 4, 2, '#2b160c');
      rect(ctx, dx - 1, ay, 2, 1, '#f0b429');
    }
    ctx.restore();

    return { x: pose.drawX, y: pose.drawY };
  }

  function drawBirdSightingPin(ctx, x, y, bird, t, isHovered, isSelected) {
    const seed = hash2(Math.round(x) + (bird.id % 97), Math.round(y));
    return _drawLivingBirdSprite(ctx, bird.guild, x, y, seed, t, {
      isHovered,
      isSelected,
      scale: 1.05,
    });
  }

  function drawBirdClusterPin(ctx, x, y, cluster, t, isHovered) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const count = cluster.items.length;

    ctx.save();
    // Subtle warm natural ground glow ONLY when hovered or for dense hotspots
    if (isHovered) {
      const pulse = 1 + Math.sin(t * 5) * 0.07;
      ctx.fillStyle = 'rgba(255, 224, 115, 0.24)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 8, 28 * pulse, 14 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd966';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    // Render a living mini-flock of 2-3 guild-matched birds hopping/soaring together!
    const guildsSorted = Object.entries(cluster.guildCounts || {})
      .sort((a, b) => b[1] - a[1])
      .map(([k]) => k);
    const birdNum = count >= 5 ? 3 : 2;
    const offsets = birdNum === 3
      ? [[-14, -4], [14, -2], [0, 8]]
      : [[-11, -2], [12, 4]];

    const livePoints = [];
    for (let i = 0; i < birdNum; i++) {
      const gk = guildsSorted[i % guildsSorted.length] || cluster.dominantGuild || 'songbird';
      const [ox, oy] = offsets[i];
      const seed = hash2(rx + i * 31, ry + i * 19);
      const pt = _drawLivingBirdSprite(ctx, gk, rx + ox, ry + oy, seed, t, {
        isHovered: isHovered && i === 0,
        scale: birdNum === 3 && i === 0 ? 1.02 : 0.94,
      });
      livePoints.push(pt);
    }

    // Small, unobtrusive Stardew parchment flock count tag tucked cleanly underneath (no circular badge!)
    const tagText = `×${count}`;
    ctx.save();
    ctx.font = 'bold 9.5px "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const bw = Math.max(20, Math.ceil(ctx.measureText(tagText).width) + 8);
    const bh = 14;
    const bx = Math.round(rx - bw / 2);
    const by = Math.round(ry + 17);
    outlineRect(ctx, bx, by, bw, bh, isHovered ? '#ffe066' : '#f5e2ba', '#3b1f12');
    ctx.fillStyle = '#2b160c';
    ctx.fillText(tagText, bx + bw / 2, by + bh / 2 + 0.5);
    ctx.restore();

    return livePoints;
  }

  function drawBirdPreview(canvas, guildKey, lightsOn) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Mini Moab red-rock canyon sky backdrop inside portrait box (NO circular badge ring!)
    ctx.fillStyle = lightsOn ? '#2c1e42' : '#7ec4e6';
    ctx.fillRect(0, 0, canvas.width, 40);
    ctx.fillStyle = lightsOn ? '#6e2d24' : '#db6c3f';
    ctx.fillRect(0, 30, canvas.width, 14);
    ctx.fillStyle = lightsOn ? '#4f1e1a' : '#a83d22';
    ctx.fillRect(8, 22, 26, 12);
    ctx.fillRect(52, 24, 24, 10);
    ctx.fillStyle = guildKey === 'waterbird' ? '#40a4c4' : '#e4be84';
    ctx.fillRect(0, 42, canvas.width, canvas.height - 42);

    const frames = getLivingBirdFrames(guildKey);
    const scale = Math.min((canvas.width - 14) / frames.a.width, (canvas.height - 14) / frames.a.height);
    const intScale = Math.max(2, Math.floor(scale));
    const dw = frames.a.width * intScale;
    const dh = frames.a.height * intScale;
    const dx = Math.round((canvas.width - dw) / 2);
    const dy = Math.round((canvas.height - dh) / 2) + 2;

    // Ground shadow inside portrait box
    if (guildKey !== 'waterbird') {
      ctx.fillStyle = 'rgba(43, 22, 12, 0.26)';
      ctx.beginPath();
      ctx.ellipse(canvas.width / 2, dy + dh - 2, dw * 0.36, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.drawImage(frames.a, dx, dy, dw, dh);
  }

  // Decorative Vintage Pixel Streetlamp (casts warm golden pools in Sunset & Night!)
  function drawStreetlamp(ctx, x, y, lightsOn) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    rect(ctx, rx - 1, ry - 14, 3, 16, '#2b2d30');
    rect(ctx, rx - 3, ry + 1, 7, 3, '#4a4e54');
    outlineRect(ctx, rx - 4, ry - 20, 9, 7, lightsOn ? '#fff2a6' : '#c9d6de', '#2b2d30');
  }

  // Tiny 16-Bit Moab Jeep / Camper Van (used both parked & cruising!)
  function drawPixelVehicle(ctx, x, y, color, vertical, dir) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (vertical) ctx.rotate(dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    else if (dir < 0) ctx.scale(-1, 1);

    ctx.fillStyle = 'rgba(43, 22, 12, 0.28)';
    ctx.fillRect(-10, -4, 21, 12);
    // Jeep / Van pixel body
    outlineRect(ctx, -10, -6, 20, 12, color, P.outline);
    rect(ctx, -8, -4, 9, 8, shadeHex(color, 26)); // roof rack / soft top
    rect(ctx, 2, -4, 4, 8, '#8ad2eb'); // windshield
    rect(ctx, 8, -5, 2, 3, '#fff5a8'); // headlights
    rect(ctx, 8, 2, 2, 3, '#fff5a8');
    rect(ctx, -10, -4, 2, 3, '#e63946'); // taillights
    rect(ctx, -10, 1, 2, 3, '#e63946');
    ctx.restore();
  }

  // Tiny Animated Stardew-Style Pixel Butterfly fluttering near parks, gardens & wetlands!
  function drawPixelButterfly(ctx, x, y, color, t, phase) {
    const bx = Math.round(x);
    const by = Math.round(y);
    const open = Math.sin(t * 14 + phase) > 0;
    if (open) {
      rect(ctx, bx - 3, by - 2, 2, 3, color);
      rect(ctx, bx + 1, by - 2, 2, 3, color);
      rect(ctx, bx - 1, by - 1, 2, 2, '#3b1f12');
    } else {
      rect(ctx, bx - 1, by - 2, 2, 4, color);
    }
  }

  ns.BIRD_GUILDS = BIRD_GUILDS;
  ns.BIRD_GUILD_ORDER = BIRD_GUILD_ORDER;

  ns.Sprites = {
    hash2,
    shadeHex,
    rect,
    outlineRect,
    getSpotSprite,
    drawSpotPreview,
    getLivingBirdFrames,
    computeLivingBirdPose,
    drawBirdSightingPin,
    drawBirdClusterPin,
    drawBirdPreview,
    drawCottonwoodTree,
    drawDesertShrub,
    drawCactus,
    drawRedBoulder,
    drawPicnicTable,
    drawTownPropHouse,
    drawSlickrockTrailhead,
    drawPixelPerson,
    drawPixelCyclist,
    drawPixelBird,
    drawPixelButterfly,
    drawStreetlamp,
    drawPixelVehicle,
  };
})(window.MoabMap);
