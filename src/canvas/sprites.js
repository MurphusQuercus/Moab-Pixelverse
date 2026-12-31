window.MoabMap = window.MoabMap || {};

(function (ns) {
  const P = ns.PALETTE;

  function hash2(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  // Hue-shifted 16-bit shading (*Octopath II* / *Sea of Stars* / *Eastward* color theory!):
  // Darkening shifts toward cool royal-plum/violet (less green, preserved blue); brightening shifts warm golden-cream!
  function shadeHex(hex, amt) {
    if (!hex || hex[0] !== '#' || hex.length !== 7) return hex;
    let r = parseInt(hex.slice(1, 3), 16);
    let g = parseInt(hex.slice(3, 5), 16);
    let b = parseInt(hex.slice(5, 7), 16);
    if (amt < 0) {
      r = Math.round(r + amt * 0.90);
      g = Math.round(g + amt * 1.18);
      b = Math.round(b + amt * 0.56);
    } else if (amt > 0) {
      r = Math.round(r + amt * 1.12);
      g = Math.round(g + amt * 1.04);
      b = Math.round(b + amt * 0.70);
    }
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));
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

  // Helper: Draw a crisp 16-bit 3/4 oblique polygon (for shaded right-side walls, roofs & angled SE cast shadows!)
  function fillPoly(ctx, pts, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(Math.round(px), Math.round(py));
      else ctx.lineTo(Math.round(px), Math.round(py));
    });
    ctx.closePath();
    ctx.fill();
  }

  function strokeOutlinePoly(ctx, pts, fill, stroke) {
    fillPoly(ctx, pts, fill);
    ctx.strokeStyle = stroke || P.outline;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(Math.round(px), Math.round(py));
      else ctx.lineTo(Math.round(px), Math.round(py));
    });
    ctx.closePath();
    ctx.stroke();
  }

  // Real-World Google-Researched Architectural Profiles for Iconic Moab Buildings!
  // Tailors exact proportions (width/stories), siding materials, patios, murals, signs & street props per spot!
  const BESPOKE_BUILDINGS = {
    'sunset-grill': { w: 76, h: 36, wall: '#c7a480', roof: '#5c3b29', accent: '#e08a42', arch: 'mansion_terrace', tex: 'stone', feature: 'panorama_deck' },
    'moab-diner': { w: 68, h: 34, wall: '#f7f5ee', roof: '#cf2d27', accent: '#e63946', arch: 'retro_diner', tex: 'smooth', feature: 'neon_diner_sign' },
    'milts-stop-and-eat': { w: 50, h: 30, wall: '#f5f0e1', roof: '#c43b2b', accent: '#3d8a4b', arch: 'burger_stand', tex: 'clapboard', feature: 'giant_sycamore' },
    'jailhouse-cafe': { w: 62, h: 32, wall: '#d6a478', roof: '#6b3e28', accent: '#4d8a4b', arch: 'historic_jail', tex: 'adobe', feature: 'garden_wall' },
    'the-spoke-on-center': { w: 64, h: 40, wall: '#c94c38', roof: '#3d2820', accent: '#f0b429', arch: 'two_story_deck', tex: 'brick', feature: 'upper_deck_bikes' },
    'zax-restaurant': { w: 66, h: 40, wall: '#c98e5b', roof: '#522c1b', accent: '#d96b43', arch: 'two_story_deck', tex: 'timber', feature: 'upper_balcony' },
    'trailhead-public-house': { w: 64, h: 40, wall: '#c9885c', roof: '#5c311b', accent: '#e5a93c', arch: 'rooftop_patio', tex: 'adobe', feature: 'rooftop_railing' },
    'moab-garage-co': { w: 66, h: 36, wall: '#9e4332', roof: '#383d42', accent: '#f2d9a0', arch: 'historic_garage', tex: 'brick', feature: 'garage_windows' },
    'eklecticafe': { w: 60, h: 34, wall: '#ebd1a4', roof: '#b84b31', accent: '#2f8f9d', arch: 'eclectic_cafe', tex: 'adobe', feature: 'giant_coffee_mug' },
    'red-rock-bakery': { w: 62, h: 34, wall: '#d98a5b', roof: '#70321e', accent: '#f2c14e', arch: 'solar_bakery', tex: 'brick', feature: 'solar_panels' },
    'broken-oar': { w: 66, h: 34, wall: '#784828', roof: '#422515', accent: '#e08a42', arch: 'log_cabin', tex: 'logs', feature: 'cabin_lantern' },
    'moab-brewery': { w: 76, h: 36, wall: '#d6b68c', roof: '#4e2f1e', accent: '#e5a93c', arch: 'brewpub', tex: 'stone', feature: 'beer_garden_tanks' },
    'miguels-baja-grill': { w: 64, h: 34, wall: '#e88b5a', roof: '#2f8f9d', accent: '#f2c14e', arch: 'baja_atrium', tex: 'adobe', feature: 'papel_picado' },
    'desert-bistro': { w: 62, h: 34, wall: '#d4a67d', roof: '#6b3a24', accent: '#4d8a4b', arch: 'garden_bistro', tex: 'adobe', feature: 'lush_trellis' },
    'pasta-jays': { w: 64, h: 36, wall: '#e8d0ad', roof: '#2e6b3e', accent: '#c83e2b', arch: 'italian_trattoria', tex: 'brick', feature: 'tricolore_patio' },
    'spitfire-smokehouse': { w: 66, h: 34, wall: '#8f5936', roof: '#38383b', accent: '#e06a41', arch: 'roadhouse_bbq', tex: 'metal_wood', feature: 'smoker_stack' },
    'the-blu-pig': { w: 66, h: 34, wall: '#3b648c', roof: '#2c2623', accent: '#f0a242', arch: 'blues_bbq', tex: 'clapboard', feature: 'blues_neon' },
    'woodys-tavern': { w: 62, h: 32, wall: '#6b5344', roof: '#382a24', accent: '#f0b429', arch: 'mural_tavern', tex: 'smooth', feature: 'desert_mural' },
    'wicked-brew': { w: 46, h: 30, wall: '#613c29', roof: '#2f6e5c', accent: '#f0b429', arch: 'drive_thru', tex: 'clapboard', feature: 'espresso_kiosk' },
    'susies-branding-iron': { w: 68, h: 34, wall: '#b88354', roof: '#5e2f1b', accent: '#f0b429', arch: 'western_ranch', tex: 'logs', feature: 'corral_rail' },
    'proper-brewing': { w: 68, h: 36, wall: '#3e444a', roof: '#26292e', accent: '#d98a42', arch: 'modern_taproom', tex: 'metal_wood', feature: 'clerestory_glass' },
    'grand-county-courthouse': { w: 72, h: 42, wall: '#e3d0a8', roof: '#6b5c48', accent: '#c9973e', arch: 'art_deco_courthouse', tex: 'brick', feature: 'deco_pilasters' },
    'star-hall': { w: 62, h: 38, wall: '#bf4f3d', roof: '#46324d', accent: '#f7ca54', arch: 'historic_star_hall', tex: 'brick', feature: 'star_hall_marquee' },
    'center-street-gym': { w: 68, h: 38, wall: '#cf926e', roof: '#4a4358', accent: '#e06742', arch: 'civic_gym', tex: 'brick', feature: 'gym_clerestory' },
    'moab-city-hall': { w: 68, h: 36, wall: '#d9c5a7', roof: '#3d5a73', accent: '#d96b43', arch: 'civic_modern', tex: 'stone', feature: 'civic_flag' },
    'grand-county-library': { w: 68, h: 36, wall: '#e0c7a0', roof: '#6b4232', accent: '#3d8b8c', arch: 'library_wing', tex: 'stone', feature: 'reading_arch' },
    'moab-post-office': { w: 66, h: 34, wall: '#e8e2d5', roof: '#2b4f81', accent: '#c83e2b', arch: 'post_office', tex: 'brick', feature: 'usps_box' },
    'moab-information-center': { w: 68, h: 34, wall: '#d9a476', roof: '#4d3322', accent: '#2e6e49', arch: 'sandstone_pavilion', tex: 'stone', feature: 'corner_glass' },
    'moab-museum': { w: 68, h: 34, wall: '#d4a379', roof: '#6e3722', accent: '#2f8f9d', arch: 'desert_museum', tex: 'stone', feature: 'cantilever_canopy' },
    'moab-aquatic-center': { w: 72, h: 34, wall: '#e3edf2', roof: '#2d7d9a', accent: '#f0b429', arch: 'aquatic_complex', tex: 'smooth', feature: 'outdoor_pool_slide' },
    'moab-regional-hospital': { w: 76, h: 38, wall: '#f0f3f7', roof: '#2d689c', accent: '#d93848', arch: 'hospital_campus', tex: 'smooth', feature: 'er_canopy_tower' },
    'old-spanish-trail-arena': { w: 78, h: 36, wall: '#d6be9c', roof: '#7c8791', accent: '#b84222', arch: 'arched_arena', tex: 'metal_wood', feature: 'rodeo_star' },
    'moab-arts-rec-center': { w: 60, h: 40, wall: '#a84e3b', roof: '#4a2b20', accent: '#f0b429', arch: 'historic_church_marc', tex: 'brick', feature: 'art_banner' },
    'poison-spider-bicycles': { w: 68, h: 34, wall: '#d9c29e', roof: '#2d687d', accent: '#f0b429', arch: 'mural_bikeshop', tex: 'smooth', feature: 'spider_mural_bikes' },
    'chile-pepper-bike-shop': { w: 64, h: 34, wall: '#e0b384', roof: '#a83424', accent: '#4d8a4b', arch: 'chile_bikes', tex: 'adobe', feature: 'bikes_racked' },
    'gearheads-outdoor-store': { w: 72, h: 36, wall: '#d4ad7d', roof: '#4a6b42', accent: '#3b9ab0', arch: 'gear_emporium', tex: 'timber', feature: 'water_station_tent' },
    'moab-adventure-center': { w: 68, h: 34, wall: '#dfc092', roof: '#2d687d', accent: '#e06a41', arch: 'raft_outfitter', tex: 'timber', feature: 'yellow_raft' },
    'city-market-grocery': { w: 78, h: 34, wall: '#f2ece1', roof: '#2c5d8f', accent: '#d93848', arch: 'supermarket', tex: 'smooth', feature: 'sliding_doors_carts' },
    'moonflower-coop': { w: 64, h: 34, wall: '#efe2c2', roof: '#4d8a4b', accent: '#f0b429', arch: 'coop_market', tex: 'clapboard', feature: 'produce_crates' },
    'peace-tree-cafe': { w: 62, h: 34, wall: '#e8d7b5', roof: '#3d7a47', accent: '#f0b429', arch: 'patio_cafe', tex: 'clapboard', feature: 'patio_umbrella' },
    'love-muffin-cafe': { w: 60, h: 34, wall: '#f2e0c4', roof: '#a8422d', accent: '#f0b429', arch: 'patio_cafe', tex: 'brick', feature: 'patio_umbrella' },
    'sweet-cravings': { w: 64, h: 34, wall: '#f5e8d3', roof: '#b55265', accent: '#6bb09e', arch: 'patio_cafe', tex: 'clapboard', feature: 'bakery_display' },
    'bonjour-bakery': { w: 60, h: 34, wall: '#f7f1e3', roof: '#3a5b82', accent: '#d9483b', arch: 'patio_cafe', tex: 'smooth', feature: 'bakery_display' },
    'moab-coffee-roasters': { w: 64, h: 34, wall: '#c7976b', roof: '#4a2b1a', accent: '#e08a42', arch: 'roastery_cafe', tex: 'brick', feature: 'patio_umbrella' },
    'antica-forma': { w: 62, h: 34, wall: '#e6dcc8', roof: '#8c3222', accent: '#3d7a47', arch: 'italian_trattoria', tex: 'smooth', feature: 'tricolore_patio' },
    'fiesta-mexicana': { w: 66, h: 34, wall: '#f2b866', roof: '#c84b31', accent: '#2a9d8f', arch: 'baja_atrium', tex: 'adobe', feature: 'papel_picado' },
    'el-tapatio': { w: 64, h: 34, wall: '#e8a258', roof: '#b83c26', accent: '#3d8a4b', arch: 'baja_atrium', tex: 'adobe', feature: 'papel_picado' },
    'cactus-jacks': { w: 62, h: 34, wall: '#e8c492', roof: '#4d8a4b', accent: '#d96b43', arch: 'southwest_cafe', tex: 'adobe', feature: 'saguaro_sign' },
    'moyo-frozen-yogurt': { w: 58, h: 32, wall: '#f7f0f4', roof: '#d45079', accent: '#4cb5c9', arch: 'modern_sweet', tex: 'smooth', feature: 'swirl_awning' },
    'doughbird': { w: 58, h: 34, wall: '#f5e6cc', roof: '#c85a32', accent: '#f2c14e', arch: 'patio_cafe', tex: 'clapboard', feature: 'patio_umbrella' },
    // Remaining 18 Downtown Restaurants + 3 Civic Safety + 4 Essentials — 100% Bespoke Moab Architecture!
    'sultan-mediterranean': { w: 62, h: 34, wall: '#f2dfbd', roof: '#2d6ea3', accent: '#f0b429', arch: 'mediterranean_arch', tex: 'adobe', feature: 'blue_dome' },
    'josie-wyatts-grille': { w: 68, h: 36, wall: '#c9a684', roof: '#4a3028', accent: '#f0b429', arch: 'mansion_terrace', tex: 'stone', feature: 'hearth_lanterns' },
    'arches-thai': { w: 62, h: 34, wall: '#ebd6b0', roof: '#2e6e49', accent: '#f2c14e', arch: 'asian', tex: 'smooth', feature: 'thai_gable' },
    'sabaku-sushi': { w: 62, h: 34, wall: '#423945', roof: '#272936', accent: '#3d8ea8', arch: 'sushi_izakaya', tex: 'timber', feature: 'noren_curtain' },
    'singha-thai': { w: 62, h: 34, wall: '#e8cfa6', roof: '#8f2930', accent: '#ffd166', arch: 'asian', tex: 'smooth', feature: 'thai_gable' },
    'thai-bella': { w: 60, h: 34, wall: '#e6d9be', roof: '#4b6e44', accent: '#e89d3c', arch: 'asian', tex: 'clapboard', feature: 'lotus_lanterns' },
    'indo-grill': { w: 64, h: 34, wall: '#f0cc96', roof: '#b83c2b', accent: '#ffd166', arch: 'mediterranean_arch', tex: 'adobe', feature: 'saffron_dome' },
    '98-center': { w: 64, h: 36, wall: '#544a48', roof: '#2e2629', accent: '#e08a42', arch: 'modern_taproom', tex: 'metal_wood', feature: 'clerestory_glass' },
    'rooted-vine': { w: 62, h: 34, wall: '#b85c44', roof: '#3d5238', accent: '#87bd59', arch: 'garden_bistro', tex: 'brick', feature: 'lush_trellis' },
    'elsies-cafe': { w: 58, h: 34, wall: '#f5ead6', roof: '#4a6b8c', accent: '#e8a248', arch: 'patio_cafe', tex: 'clapboard', feature: 'bakery_display' },
    'dos-mas-desert-tropics': { w: 60, h: 34, wall: '#f2e0ba', roof: '#2b95b3', accent: '#ff7a59', arch: 'patio_cafe', tex: 'adobe', feature: 'patio_umbrella' },
    'deweys-restaurant': { w: 64, h: 36, wall: '#b36244', roof: '#3d2824', accent: '#f0b429', arch: 'two_story_deck', tex: 'brick', feature: 'upper_balcony' },
    'cafe-italiano': { w: 62, h: 34, wall: '#e8c492', roof: '#9c3424', accent: '#3d824b', arch: 'italian_trattoria', tex: 'brick', feature: 'tricolore_patio' },
    'gilibertos': { w: 62, h: 32, wall: '#f7d06b', roof: '#c83e2b', accent: '#2e7d32', arch: 'baja_atrium', tex: 'adobe', feature: 'papel_picado' },
    'la-duena': { w: 62, h: 34, wall: '#e39a68', roof: '#2f8f9d', accent: '#ffd166', arch: 'baja_atrium', tex: 'adobe', feature: 'papel_picado' },
    'unravel-coffee': { w: 62, h: 34, wall: '#3c4047', roof: '#24262b', accent: '#d49a5a', arch: 'modern_taproom', tex: 'metal_wood', feature: 'clerestory_glass' },
    'moab-canyon-pizza': { w: 62, h: 34, wall: '#b8513c', roof: '#472820', accent: '#f2c14e', arch: 'italian_trattoria', tex: 'brick', feature: 'tricolore_patio' },
    'moab-grill': { w: 68, h: 34, wall: '#e8d4b0', roof: '#8c3424', accent: '#f0b429', arch: 'retro_diner', tex: 'timber', feature: 'neon_diner_sign' },
    'grand-county-sheriff': { w: 66, h: 36, wall: '#ded4c1', roof: '#2b384d', accent: '#f0b429', arch: 'sheriff_hq', tex: 'stone', feature: 'patrol_cruiser' },
    'moab-fire-dept': { w: 68, h: 36, wall: '#ba4134', roof: '#472320', accent: '#ffd166', arch: 'fire_station_1', tex: 'brick', feature: 'fire_engine' },
    'grand-county-ems': { w: 70, h: 36, wall: '#eef2f7', roof: '#295b8f', accent: '#d93848', arch: 'ems_modern_hq', tex: 'smooth', feature: 'star_of_life' },
    'canyonlands-jeep-rentals': { w: 68, h: 34, wall: '#e0c69e', roof: '#c7522c', accent: '#f0b429', arch: 'jeep_rental_lot', tex: 'timber', feature: 'two_jeeps' },
    'downtown-free-parking-ev': { w: 66, h: 30, wall: '#d9d4c7', roof: '#2b5878', accent: '#52b788', arch: 'ev_solar_hub', tex: 'smooth', feature: 'solar_ev' },
    'sun-outdoors-moab-downtown': { w: 66, h: 34, wall: '#d9b584', roof: '#4d7a42', accent: '#f0b429', arch: 'rv_resort_lodge', tex: 'logs', feature: 'rv_camper' },
    'moab-rim-campark': { w: 66, h: 34, wall: '#d4a678', roof: '#6b3e28', accent: '#e08a42', arch: 'rv_resort_lodge', tex: 'timber', feature: 'rv_camper' },
  };

  // Ultra-detailed 16-Bit 3/4-Perspective Bespoke Moab Building Sprite (116x106 canvas, centered at 58,66)
  function drawRestaurantBuilding(ctx, spot, lightsOn) {
    const s = spot.sprite;
    const bp = BESPOKE_BUILDINGS[spot.id] || null;
    const wallCol = (bp && bp.wall) || s.wall;
    const roofCol = (bp && bp.roof) || s.roof;
    const accentCol = (bp && bp.accent) || s.accent;
    const wallLight = shadeHex(wallCol, 18);
    const wallMidShadow = shadeHex(wallCol, -16);
    const wallSide = shadeHex(wallCol, -38);
    const wallSideDeep = shadeHex(wallCol, -54);
    const roofLight = shadeHex(roofCol, 22);
    const roofDark = shadeHex(roofCol, -24);
    const roofSide = shadeHex(roofCol, -42);
    const winColor = lightsOn ? P.windowGlow : P.windowDay;
    const winHot = lightsOn ? P.windowGlowHot : '#c7edfa';
    const winDeep = lightsOn ? '#f0a830' : P.windowDayDark;

    // Variable real-world building footprint & height!
    const fw = (bp && bp.w) || 64;
    const fh = (bp && bp.h) || 36;
    const fBot = 24;
    const fTop = fBot - fh;
    const fxL = Math.round(-fw / 2 - 4);
    const fxR = fxL + fw;
    const fMid = Math.round((fxL + fxR) / 2);
    const dx = fw >= 72 ? 11 : 10; // 3/4 right-side depth
    const dy = -7;                 // 3/4 upward recession
    const arch = (bp && bp.arch) || s.kind;
    const tex = (bp && bp.tex) || s.kind;
    const feature = bp && bp.feature;

    // 1. Rich Hue-Shifted Royal-Plum Angled SE Ground Cast Shadow + Contact AO (*Octopath II* / *Sea of Stars*!)
    fillPoly(ctx, [
      [fxL + 4, fBot + 1],
      [fxR + 3, fBot + 1],
      [fxR + dx + 11, fBot + dy + 7],
      [fxR + dx + 12, fBot + 7],
      [fxR + 9, fBot + 12],
      [fxL + 10, fBot + 12],
    ], 'rgba(38, 16, 52, 0.25)');
    fillPoly(ctx, [
      [fxL + 1, fBot - 1],
      [fxR + 1, fBot - 1],
      [fxR + dx + 6, fBot + dy + 3],
      [fxR + dx + 5, fBot + 2],
      [fxR + 4, fBot + 7],
      [fxL + 4, fBot + 7],
    ], 'rgba(34, 14, 48, 0.26)');
    // Crisp dark sidewalk contact AO line anchoring the masonry foundation!
    rect(ctx, fxL, fBot, fw + 2, 2, 'rgba(30, 12, 42, 0.34)');

    // 2. Stepped 3D Entry Porch / Garden Stone Step
    const porchW = Math.min(34, Math.round(fw * 0.48));
    outlineRect(ctx, fMid - Math.round(porchW / 2), fBot - 2, porchW, 9, '#a66e3d', P.outline);
    rect(ctx, fMid - Math.round(porchW / 2) + 2, fBot, porchW - 4, 3, '#deb078');
    rect(ctx, fMid - Math.round(porchW / 2) + 2, fBot + 3, porchW - 4, 2, '#7d4c26');
    fillPoly(ctx, [
      [fMid + Math.round(porchW / 2), fBot - 2],
      [fMid + Math.round(porchW / 2) + 4, fBot - 5],
      [fMid + Math.round(porchW / 2) + 4, fBot + 3],
      [fMid + Math.round(porchW / 2), fBot + 6],
    ], '#633a1d');

    // 3. 3/4 Shaded Right-Side Return Wall (gives unmistakable 3D volume!)
    strokeOutlinePoly(ctx, [
      [fxR - 1, fTop + 1],
      [fxR + dx, fTop + dy + 1],
      [fxR + dx, fBot + dy],
      [fxR - 1, fBot],
    ], wallSide, P.outline);
    // Shaded side stone foundation
    fillPoly(ctx, [
      [fxR, fBot - 7],
      [fxR + dx - 1, fBot + dy - 7],
      [fxR + dx - 1, fBot + dy - 1],
      [fxR, fBot - 1],
    ], P.stoneDark);
    fillPoly(ctx, [
      [fxR + dx - 3, fTop + dy + 2],
      [fxR + dx - 1, fTop + dy + 2],
      [fxR + dx - 1, fBot + dy - 2],
      [fxR + dx - 3, fBot + dy - 2],
    ], wallSideDeep);
    // Subtle angled siding / log / brick perspective lines on right return wall
    ctx.strokeStyle = 'rgba(30, 12, 6, 0.22)';
    ctx.lineWidth = 1;
    for (let sy = fTop + 6; sy < fBot - 8; sy += 6) {
      ctx.beginPath();
      ctx.moveTo(fxR + 1, sy);
      ctx.lineTo(fxR + dx - 1, sy + dy);
      ctx.stroke();
    }
    // 3/4 Side Window (or shiny brewing tank window for Moab Brewery!)
    if (feature === 'beer_garden_tanks') {
      fillPoly(ctx, [[fxR + 2, fTop + 8], [fxR + 9, fTop + 4], [fxR + 9, fBot - 10], [fxR + 2, fBot - 6]], P.outline);
      fillPoly(ctx, [[fxR + 3, fTop + 9], [fxR + 8, fTop + 6], [fxR + 8, fBot - 11], [fxR + 3, fBot - 8]], '#b8cad6');
      fillPoly(ctx, [[fxR + 4, fTop + 10], [fxR + 6, fTop + 9], [fxR + 6, fBot - 10], [fxR + 4, fBot - 9]], '#eef6fa');
    } else {
      const swY = Math.round((fTop + fBot) / 2) - 4;
      fillPoly(ctx, [[fxR + 3, swY], [fxR + 8, swY - 3], [fxR + 8, swY + 6], [fxR + 3, swY + 9]], P.outline);
      fillPoly(ctx, [[fxR + 4, swY + 1], [fxR + 7, swY - 1], [fxR + 7, swY + 5], [fxR + 4, swY + 7]], lightsOn ? '#f5c242' : shadeHex(P.windowDayDark, -18));
    }

    // 4. Main Sunlit Front Facade Body + Stone Masonry Foundation
    outlineRect(ctx, fxL, fTop, fw, fh, wallCol, P.outline);
    rect(ctx, fxL + 2, fTop + 2, fw - 4, 3, wallLight);
    rect(ctx, fxL + 2, fTop + 2, 3, fh - 8, wallLight);
    rect(ctx, fxR - 4, fTop + 2, 2, fh - 8, wallMidShadow);
    // Stone masonry foundation strip
    rect(ctx, fxL + 2, fBot - 7, fw - 4, 5, P.stoneMid);
    for (let sx = fxL + 4; sx < fxR - 6; sx += 8) {
      rect(ctx, sx, fBot - 7, 6, 2, P.stoneLight);
      rect(ctx, sx + 6, fBot - 7, 2, 5, P.stoneDark);
    }
    rect(ctx, fxL + 2, fBot - 3, fw - 4, 1, P.stoneDark);

    // Authentic Real-World Wall Material Texture!
    if (tex === 'logs') {
      // Real horizontal notched cabin logs with alternating sunlit crowns & rounded protruding corner ends!
      for (let by = fTop + 3; by < fBot - 7; by += 5) {
        rect(ctx, fxL + 2, by, fw - 4, 2, wallLight);
        rect(ctx, fxL + 2, by + 3, fw - 4, 2, wallSide);
        rect(ctx, fxL - 2, by + 1, 4, 3, wallSide); // protruding left log notch
        rect(ctx, fxR - 2, by + 1, 4, 3, wallSideDeep); // protruding right log notch
      }
    } else if (tex === 'brick' || tex === 'lodge') {
      ctx.fillStyle = 'rgba(43, 22, 12, 0.16)';
      for (let by = fTop + 5; by < fBot - 7; by += 5) {
        ctx.fillRect(fxL + 2, by, fw - 4, 1);
        const off = (by % 10 === 0) ? 0 : 5;
        for (let bx = fxL + 5 + off; bx < fxR - 4; bx += 10) {
          ctx.fillRect(bx, by, 1, 5);
        }
      }
    } else if (tex === 'stone') {
      for (let by = fTop + 4; by < fBot - 7; by += 6) {
        rect(ctx, fxL + 2, by, fw - 4, 1, 'rgba(43, 22, 12, 0.14)');
        for (let bx = fxL + 4 + ((by / 6) % 2) * 6; bx < fxR - 6; bx += 12) {
          rect(ctx, bx, by + 1, 9, 4, ((bx + by) % 3 === 0) ? wallLight : wallMidShadow);
        }
      }
    } else if (tex === 'metal_wood') {
      // Vertical corrugated steel lower wainscoting + warm upper timber!
      rect(ctx, fxL + 2, fTop + 14, fw - 4, fh - 21, '#5d6770');
      for (let mx = fxL + 4; mx < fxR - 3; mx += 4) {
        rect(ctx, mx, fTop + 14, 2, fh - 21, '#7c8894');
      }
    } else if (tex === 'adobe') {
      rect(ctx, fxL + 2, fTop + 4, 6, fh - 12, wallLight);
      rect(ctx, fxR - 7, fTop + 4, 5, fh - 12, wallMidShadow);
      rect(ctx, fMid - 14, fTop + 12, 8, 3, wallLight);
      rect(ctx, fMid + 8, fTop + 7, 7, 3, wallMidShadow);
    } else if (tex !== 'smooth') {
      ctx.fillStyle = 'rgba(43, 22, 12, 0.12)';
      for (let by = fTop + 5; by < fBot - 7; by += 4) {
        ctx.fillRect(fxL + 2, by, fw - 4, 1);
      }
    }

    // Timber corner posts on rustic lodges, breweries & pubs
    if (tex === 'timber' || s.kind === 'pub' || s.kind === 'brewery' || s.kind === 'smokehouse') {
      rect(ctx, fxL + 2, fTop + 2, 4, fh - 9, P.woodDark);
      rect(ctx, fxL + 3, fTop + 2, 2, fh - 9, P.woodMid);
      rect(ctx, fxR - 6, fTop + 2, 4, fh - 9, P.woodDark);
      rect(ctx, fxR - 5, fTop + 2, 2, fh - 9, P.woodMid);
    }

    // Cast under-eave shadow onto top of BOTH front facade and right side wall
    ctx.fillStyle = 'rgba(35, 14, 7, 0.28)';
    ctx.fillRect(fxL + 2, fTop + 2, fw - 4, 4);
    fillPoly(ctx, [
      [fxR, fTop + 2],
      [fxR + dx - 1, fTop + dy + 2],
      [fxR + dx - 1, fTop + dy + 7],
      [fxR, fTop + 7],
    ], 'rgba(28, 10, 4, 0.34)');

    // 5. Modular 3/4 Roof Helpers (parameterized to each building's exact footprint!)
    const draw3DPitchedRoof = (topW, baseY, peakH) => {
      const rBase = baseY !== undefined ? baseY : fTop + 2;
      const rL = fxL - 4;
      const rR = fxR + 4;
      const peakY = rBase - (peakH || 23);
      const halfTop = Math.round((topW || Math.round(fw * 0.56)) / 2);

      strokeOutlinePoly(ctx, [
        [rR - 1, rBase],
        [rR + dx, rBase + dy],
        [fMid + halfTop + dx - 2, peakY + dy + 2],
        [fMid + halfTop, peakY],
      ], roofSide, P.outline);
      ctx.strokeStyle = 'rgba(24, 10, 5, 0.26)';
      ctx.lineWidth = 1;
      for (let k = 1; k <= 3; k++) {
        const u = k / 4;
        const sx0 = (rR - 1) + (fMid + halfTop - (rR - 1)) * u;
        const sy0 = rBase + (peakY - rBase) * u;
        ctx.beginPath();
        ctx.moveTo(sx0 + 1, sy0);
        ctx.lineTo(sx0 + dx - 1, sy0 + dy);
        ctx.stroke();
      }
      strokeOutlinePoly(ctx, [
        [rL, rBase],
        [rR, rBase],
        [fMid + halfTop, peakY],
        [fMid - halfTop, peakY],
      ], roofCol, P.outline);
      fillPoly(ctx, [
        [fMid - halfTop + 2, peakY + 2],
        [fMid + halfTop - 2, peakY + 2],
        [fMid + halfTop + 2, peakY + 6],
        [fMid - halfTop - 2, peakY + 6],
      ], roofLight);
      for (let row = 0; row < 3; row++) {
        const ry = peakY + 7 + row * 5;
        if (ry >= rBase - 3) break;
        const t = (ry - peakY) / (rBase - peakY);
        const x0 = Math.round(fMid - halfTop + (rL - (fMid - halfTop)) * t) + 4;
        const x1 = Math.round(fMid + halfTop + (rR - (fMid + halfTop)) * t) - 6;
        rect(ctx, x0, ry, x1 - x0, 1, roofDark);
        for (let sx = x0 + (row % 2) * 4; sx < x1 - 3; sx += 8) {
          rect(ctx, sx, ry + 1, 4, 2, row === 0 ? roofLight : roofDark);
        }
      }
      rect(ctx, rL + 1, rBase - 2, rR - rL - 2, 3, roofDark);
      rect(ctx, rL + 2, rBase - 2, rR - rL - 4, 1, roofLight);
    };

    const draw3DFlatParapetRoof = (roofH, topColor, frontColor, trimAccent) => {
      const rL = fxL - 3;
      const rR = fxR + 3;
      const rTop = fTop - roofH;
      strokeOutlinePoly(ctx, [
        [rL, rTop],
        [rL + dx, rTop + dy],
        [rR + dx, rTop + dy],
        [rR, rTop],
      ], topColor || roofLight, P.outline);
      fillPoly(ctx, [
        [rL + 5, rTop - 1],
        [rL + dx + 2, rTop + dy + 2],
        [rR + dx - 3, rTop + dy + 2],
        [rR - 3, rTop - 1],
      ], shadeHex(topColor || roofCol, -16));
      strokeOutlinePoly(ctx, [
        [rR, rTop],
        [rR + dx, rTop + dy],
        [rR + dx, fTop + dy + 2],
        [rR, fTop + 2],
      ], roofSide, P.outline);
      outlineRect(ctx, rL, rTop, rR - rL, roofH + 2, frontColor || roofCol, P.outline);
      rect(ctx, rL + 2, rTop + 2, rR - rL - 4, 2, '#fff2d1'); // Octopath II butter-cream top-edge sun rim!
      rect(ctx, rL + 2, rTop + 4, rR - rL - 4, 2, roofLight);
      // Crisp historic brick/sandstone parapet cornice dentils along the roofline!
      if (roofH >= 9) {
        for (let dxDent = rL + 4; dxDent < rR - 5; dxDent += 6) {
          rect(ctx, dxDent, rTop + 6, 3, 2, 'rgba(42, 18, 54, 0.22)');
        }
      }
      // Authentic Moab rooftop evaporative swamp-cooler / HVAC louver box (satellite-true rooftop detail!)
      if (fw >= 58 && arch !== 'ev_solar_hub' && arch !== 'rooftop_patio' && arch !== 'mansion_terrace') {
        const acX = fxR - 14;
        const acY = rTop - 4;
        outlineRect(ctx, acX, acY, 10, 6, '#b8c0c8', '#38303d');
        rect(ctx, acX + 2, acY + 2, 6, 1, '#eef3f7');
        rect(ctx, acX + 2, acY + 4, 6, 1, '#6d7782');
      }
      if (trimAccent) {
        rect(ctx, rL + 2, fTop - 2, rR - rL - 4, 3, trimAccent);
        fillPoly(ctx, [
          [rR + 1, fTop - 2],
          [rR + dx - 1, fTop + dy - 2],
          [rR + dx - 1, fTop + dy + 1],
          [rR + 1, fTop + 1],
        ], shadeHex(trimAccent, -32));
      }
    };

    // 6. BESPOKE REAL-WORLD MOAB ROOF & ARCHITECTURAL SILHOUETTES!
    let iconY = fTop - 29;
    let skipStandardDoorWindows = false;

    if (arch === 'mansion_terrace') {
      // SUNSET GRILL — Charlie Steen's sprawling cliffside mid-century stone & timber mansion!
      draw3DFlatParapetRoof(8, '#8a5d42', roofCol, accentCol);
      // Stepped upper view penthouse level
      strokeOutlinePoly(ctx, [[16, fTop - 20], [24, fTop - 25], [24, fTop - 11], [16, fTop - 6]], roofSide, P.outline);
      outlineRect(ctx, -26, fTop - 20, 42, 13, wallCol, P.outline);
      rect(ctx, -22, fTop - 16, 34, 6, winColor); // sweeping panoramic valley-view windows!
      rect(ctx, -20, fTop - 15, 10, 2, winHot);
      outlineRect(ctx, -29, fTop - 25, 48, 6, roofCol, P.outline);
      // Sweeping lower wraparound terrace deck railing!
      rect(ctx, fxL + 2, fBot - 11, fw - 4, 3, P.woodDark);
      for (let rx = fxL + 4; rx < fxR - 4; rx += 6) rect(ctx, rx, fBot - 15, 2, 6, P.woodLight);
      iconY = fTop - 37;
    } else if (arch === 'retro_diner' || arch === 'diner') {
      // MOAB DINER — Crisp white mid-century diner, crimson roof, glowing rooftop DINER neon marquee!
      draw3DFlatParapetRoof(12, '#e65045', roofCol, '#eef5fa');
      // Iconic retro rooftop marquee sign box!
      outlineRect(ctx, fMid - 18, fTop - 24, 36, 12, '#242938', P.outline);
      rect(ctx, fMid - 16, fTop - 22, 32, 8, lightsOn ? '#ff4d4d' : '#d93829');
      rect(ctx, fMid - 13, fTop - 19, 26, 2, '#fff5cc');
      if (lightsOn) {
        ctx.fillStyle = 'rgba(255, 82, 82, 0.30)';
        ctx.fillRect(fMid - 22, fTop - 27, 44, 18);
      }
      // Classic red-and-white checkered floor band
      for (let cx = fxL + 3; cx < fxR - 3; cx += 4) {
        rect(ctx, cx, fBot - 11, 4, 4, ((cx - fxL) / 4) % 2 === 0 ? '#cf2d27' : '#ffffff');
      }
      iconY = fTop - 36;
    } else if (arch === 'burger_stand') {
      // MILT'S STOP & EAT — Iconic 1954 tiny white walk-up burger shack + GIANT shading sycamore tree!
      draw3DFlatParapetRoof(9, '#d95343', roofCol, '#ffffff');
      // Striped walk-up order awning
      ctx.fillStyle = 'rgba(35, 14, 7, 0.28)';
      ctx.fillRect(fxL + 3, fTop + 6, fw - 6, 4);
      for (let ax = fxL + 2; ax < fxR - 3; ax += 6) {
        rect(ctx, ax, fTop + 1, 6, 5, ((ax - fxL) / 6) % 2 === 0 ? '#3d8a4b' : '#fff8e6');
      }
      // Walk-up service window + shelf
      outlineRect(ctx, fMid - 14, fTop + 9, 28, 10, winColor, P.outline);
      rect(ctx, fMid - 16, fTop + 19, 32, 3, '#ded5c3');
      skipStandardDoorWindows = true;
      // Famous giant shading sycamore tree overhanging Milt's!
      drawCottonwoodTree(ctx, fxL - 9, fBot - 8, 0.92);
      iconY = fTop - 24;
    } else if (arch === 'two_story_deck') {
      // THE SPOKE ON CENTER & ZAX — Authentic 2-story Main Street landmarks with upper covered balcony deck!
      draw3DFlatParapetRoof(9, roofLight, roofCol, accentCol);
      // 2nd-story wooden balcony deck & railing across upper half of facade!
      rect(ctx, fxL + 2, fTop + 13, fw - 4, 4, P.woodDark);
      rect(ctx, fxL + 2, fTop + 13, fw - 4, 2, P.woodLight);
      ctx.fillStyle = 'rgba(30, 12, 5, 0.30)';
      ctx.fillRect(fxL + 2, fTop + 17, fw - 4, 3); // deep cast balcony shadow onto 1st floor!
      // Upper balcony railing posts & warm upper French doors/umbrellas!
      for (let rx = fxL + 4; rx < fxR - 4; rx += 5) {
        rect(ctx, rx, fTop + 6, 2, 7, P.woodLight);
      }
      rect(ctx, fxL + 3, fTop + 6, fw - 6, 2, P.woodDark);
      // Glowing upper-floor windows behind the deck
      [-18, 2].forEach((ux) => {
        rect(ctx, fMid + ux, fTop + 1, 14, 6, winColor);
        rect(ctx, fMid + ux + 2, fTop + 2, 4, 2, winHot);
      });
      if (feature === 'upper_deck_bikes') {
        // Signature bicycles racked outside The Spoke on Center!
        [-24, 14].forEach((bx) => {
          rect(ctx, fMid + bx, fBot - 6, 4, 4, '#242629');
          rect(ctx, fMid + bx + 6, fBot - 6, 4, 4, '#242629');
          rect(ctx, fMid + bx + 2, fBot - 8, 6, 2, '#f0b429');
        });
      }
      iconY = fTop - 23;
    } else if (arch === 'rooftop_patio') {
      // TRAILHEAD PUBLIC HOUSE (1886 Hammond Mercantile) — 2-story thick adobe with open rooftop patio deck!
      draw3DFlatParapetRoof(7, '#d9b589', roofCol, accentCol);
      // Rooftop patio timber railing & twin colorful patio umbrellas!
      for (let rx = fxL + 2; rx < fxR - 2; rx += 6) {
        rect(ctx, rx, fTop - 13, 2, 6, '#7a4722');
      }
      rect(ctx, fxL + 1, fTop - 13, fw - 2, 2, '#5c311b');
      // Mini rooftop umbrella
      outlineRect(ctx, fMid - 22, fTop - 19, 14, 6, '#e06a41', P.outline);
      rect(ctx, fMid - 17, fTop - 18, 4, 4, '#fff7e6');
      // 2nd-story heritage arched windows
      [-20, 6].forEach((ux) => {
        outlineRect(ctx, fMid + ux, fTop + 4, 12, 10, winColor, P.outline);
        rect(ctx, fMid + ux + 2, fTop + 6, 4, 3, winHot);
      });
      iconY = fTop - 28;
    } else if (arch === 'historic_garage') {
      // MOAB GARAGE CO. (1928 red brick auto garage!) — Stepped brick parapet + tall industrial glass garage bays!
      draw3DFlatParapetRoof(10, '#6e757d', roofCol, '#f2d9a0');
      // Vintage painted fascia sign band
      rect(ctx, fxL + 5, fTop - 7, fw - 10, 5, '#2b2d30');
      rect(ctx, fxL + 9, fTop - 5, fw - 18, 2, '#f5e2ba');
      // Tall multi-pane black-framed industrial auto-garage glass bay!
      outlineRect(ctx, fxL + 5, fTop + 6, 28, 22, '#24292e', P.outline);
      for (let gx = 0; gx < 3; gx++) {
        for (let gy = 0; gy < 2; gy++) {
          rect(ctx, fxL + 7 + gx * 8, fTop + 8 + gy * 9, 6, 7, winColor);
          rect(ctx, fxL + 8 + gx * 8, fTop + 9 + gy * 9, 2, 2, winHot);
        }
      }
      // Cozy cafe door on right
      outlineRect(ctx, fxR - 22, fTop + 10, 15, 22, '#4a2b1a', P.outline);
      rect(ctx, fxR - 19, fTop + 13, 9, 8, winColor);
      skipStandardDoorWindows = true;
      iconY = fTop - 24;
    } else if (arch === 'solar_bakery') {
      // RED ROCK BAKERY — Sandstone downtown storefront topped with gleaming blue rooftop SOLAR PANEL ARRAY!
      draw3DPitchedRoof(40, fTop + 2, 22);
      // Gleaming tilted blue solar panel array across the sunlit front roof slope!
      for (let sp = 0; sp < 4; sp++) {
        const px = fxL + 6 + sp * 13;
        outlineRect(ctx, px, fTop - 16, 11, 12, '#1d568c', '#102842');
        rect(ctx, px + 2, fTop - 14, 7, 3, '#5ea8e6');
        rect(ctx, px + 2, fTop - 9, 7, 1, '#9ad4ff');
        rect(ctx, px + 5, fTop - 14, 1, 8, '#102842');
      }
      iconY = fTop - 34;
    } else if (arch === 'eclectic_cafe') {
      // EKLECTICAFE — Colorful mosaic tile band + FAMOUS GIANT MOSAIC COFFEE MUG SCULPTURE out front!
      draw3DFlatParapetRoof(10, roofLight, roofCol, null);
      // Rainbow mosaic tile strip along upper facade!
      const mosaicCols = ['#e63946', '#f4a261', '#f2d04e', '#4d9c48', '#3b9ab0', '#8c4fa8'];
      for (let mx = fxL + 2, i = 0; mx < fxR - 4; mx += 5, i++) {
        rect(ctx, mx, fTop - 3, 5, 4, mosaicCols[i % mosaicCols.length]);
      }
      // Famous Giant Mosaic Coffee Mug Sculpture standing outside!
      outlineRect(ctx, fxL - 7, fBot - 15, 13, 15, '#2f8f9d', P.outline);
      rect(ctx, fxL - 5, fBot - 13, 9, 3, '#f4a261');
      rect(ctx, fxL - 5, fBot - 8, 9, 3, '#e63946');
      rect(ctx, fxL + 5, fBot - 12, 3, 8, '#2f8f9d'); // mug handle
      iconY = fTop - 24;
    } else if (arch === 'log_cabin') {
      // THE BROKEN OAR — Authentic dark-brown notched log cabin with stone chimney & warm porch lantern!
      strokeOutlinePoly(ctx, [[fMid + 18, fTop - 28], [fMid + 23, fTop - 31], [fMid + 23, fTop - 12], [fMid + 18, fTop - 9]], P.stoneDark, P.outline);
      outlineRect(ctx, fMid + 10, fTop - 28, 9, 20, P.stoneMid, P.outline);
      draw3DPitchedRoof(38, fTop + 2, 22);
      // Warm hanging cabin porch lantern
      rect(ctx, fMid - 14, fTop + 6, 4, 6, lightsOn ? '#ffe066' : '#d99a36');
      iconY = fTop - 34;
    } else if (arch === 'brewpub') {
      // MOAB BREWERY — Wide contemporary desert-tan stucco & river-stone brewpub with clerestory roof & beer garden!
      draw3DFlatParapetRoof(9, '#7a5238', roofCol, accentCol);
      // Raised brewhouse clerestory lantern roof with glowing upper brew-hall glass!
      strokeOutlinePoly(ctx, [[16, fTop - 21], [23, fTop - 26], [23, fTop - 14], [16, fTop - 9]], roofSide, P.outline);
      outlineRect(ctx, -26, fTop - 21, 42, 12, wallCol, P.outline);
      outlineRect(ctx, -28, fTop - 25, 46, 5, roofCol, P.outline);
      for (let cx = -22; cx <= 8; cx += 10) rect(ctx, cx, fTop - 18, 7, 5, winColor);
      // Fenced outdoor beer garden patio + oak barrel on left!
      outlineRect(ctx, fxL - 6, fBot - 14, 11, 14, '#965628', P.outline);
      rect(ctx, fxL - 4, fBot - 11, 7, 2, '#3b2416');
      rect(ctx, fxL - 4, fBot - 5, 7, 2, '#3b2416');
      iconY = fTop - 37;
    } else if (arch === 'baja_atrium') {
      // MIGUEL'S BAJA GRILL / FIESTA MEXICANA / EL TAPATIO — Vibrant Baja adobe + glass patio + papel picado bunting!
      draw3DFlatParapetRoof(11, wallLight, wallCol, accentCol);
      for (let vx = fxL + 5; vx <= fxR - 8; vx += 9) {
        rect(ctx, vx + 1, fTop - 3, 4, 2, 'rgba(35, 14, 7, 0.32)');
        rect(ctx, vx, fTop - 6, 4, 4, P.woodDark);
      }
      // Festive colorful papel picado bunting flags strung across the entrance!
      const flagCols = ['#e63946', '#f2c14e', '#2a9d8f', '#f47ca0', '#4fa3d1'];
      for (let fx = fxL + 4, fi = 0; fx < fxR - 6; fx += 7, fi++) {
        rect(ctx, fx, fTop + 2, 5, 4, flagCols[fi % flagCols.length]);
        rect(ctx, fx + 1, fTop + 6, 3, 2, flagCols[fi % flagCols.length]);
      }
      // Potted agave / cactus beside doorway
      rect(ctx, fxL + 4, fBot - 11, 6, 5, '#c85232');
      rect(ctx, fxL + 5, fBot - 16, 4, 5, '#4d8a4b');
      iconY = fTop - 25;
    } else if (arch === 'historic_jail' || arch === 'garden_bistro') {
      // JAILHOUSE CAFE (1885 Courthouse/Jail) & DESERT BISTRO — Low historic masonry + lush stone-walled garden patio!
      draw3DPitchedRoof(36, fTop + 2, 20);
      // Stone garden courtyard wall & lush flowering bushes out front!
      outlineRect(ctx, fxL - 5, fBot - 10, 14, 10, P.stoneMid, P.outline);
      rect(ctx, fxL - 3, fBot - 13, 10, 4, P.grassBase);
      rect(ctx, fxL - 1, fBot - 14, 3, 2, '#f25c54');
      rect(ctx, fxL + 4, fBot - 13, 2, 2, '#ffd166');
      if (arch === 'historic_jail') {
        // Tiny historic wrought-iron jailhouse window bars over left window!
        for (let jb = fxL + 8; jb <= fxL + 18; jb += 3) rect(ctx, jb, fTop + 12, 1, 11, '#262426');
      }
      iconY = fTop - 32;
    } else if (arch === 'italian_trattoria') {
      // PASTA JAY'S & ANTICA FORMA — Italian red/white/green tricolore awning + outdoor patio umbrella!
      draw3DPitchedRoof(38, fTop + 2, 21);
      ctx.fillStyle = 'rgba(35, 14, 7, 0.28)';
      ctx.fillRect(fxL + 3, fTop + 9, fw - 6, 4);
      const tri = ['#2e7d32', '#fff8e6', '#c83e2b'];
      for (let ax = fxL + 3, ti = 0; ax < fxR - 5; ax += 6, ti++) {
        rect(ctx, ax, fTop + 2, 6, 6, tri[ti % 3]);
        rect(ctx, ax + 1, fTop + 8, 4, 2, tri[ti % 3]);
      }
      // Sidewalk patio umbrella
      outlineRect(ctx, fxL - 6, fBot - 18, 14, 7, '#c83e2b', P.outline);
      rect(ctx, fxL - 1, fBot - 17, 4, 5, '#fff7e6');
      rect(ctx, fxL, fBot - 11, 2, 10, '#5c311b');
      iconY = fTop - 33;
    } else if (arch === 'roadhouse_bbq' || arch === 'blues_bbq' || s.kind === 'smokehouse' || s.kind === 'brewery') {
      // SPITFIRE SMOKEHOUSE & THE BLU PIG — Heavy black steel BBQ smoker stack + firewood pile + roadhouse roof!
      strokeOutlinePoly(ctx, [[fMid + 18, fTop - 30], [fMid + 23, fTop - 33], [fMid + 23, fTop - 10], [fMid + 18, fTop - 7]], '#26282b', P.outline);
      outlineRect(ctx, fMid + 11, fTop - 30, 8, 22, '#3d4247', P.outline);
      rect(ctx, fMid + 9, fTop - 32, 12, 3, '#1d1f21');
      draw3DPitchedRoof(36, fTop + 2, 21);
      // Stacked hickory firewood pile
      outlineRect(ctx, fxL - 5, fBot - 10, 12, 10, '#7a4722', P.outline);
      rect(ctx, fxL - 3, fBot - 8, 3, 3, '#d9a468');
      rect(ctx, fxL + 1, fBot - 8, 3, 3, '#d9a468');
      rect(ctx, fxL - 1, fBot - 5, 3, 3, '#d9a468');
      if (arch === 'blues_bbq') {
        // Cobalt-blue neon glow sign for The Blu Pig!
        rect(ctx, fMid - 14, fTop - 4, 28, 4, lightsOn ? '#5ce1ff' : '#3a9eb5');
      }
      iconY = fTop - 33;
    } else if (arch === 'mural_tavern' || arch === 'mural_bikeshop') {
      // WOODY'S TAVERN & POISON SPIDER BICYCLES — Famous colorful red-rock desert mural painted right across the facade!
      draw3DFlatParapetRoof(11, roofLight, roofCol, accentCol);
      // Painted Moab sunset & Delicate Arch wall mural across left/upper wall!
      const mx = fxL + 4;
      const my = fTop + 5;
      outlineRect(ctx, mx, my, 24, 15, '#59b5d9', P.outline);
      rect(ctx, mx + 2, my + 2, 20, 4, '#f7c159'); // golden sunset stripe
      rect(ctx, mx + 2, my + 6, 20, 4, '#e06a41'); // redrock mesa stripe
      rect(ctx, mx + 6, my + 7, 12, 6, '#9c321c'); // painted canyon arch silhouette
      rect(ctx, mx + 9, my + 9, 6, 4, '#f7c159');
      if (arch === 'mural_bikeshop') {
        // Row of colorful mountain bikes racked outside Poison Spider Bicycles!
        [-28, -14, 12].forEach((bx, bi) => {
          rect(ctx, fMid + bx, fBot - 6, 4, 4, '#242629');
          rect(ctx, fMid + bx + 6, fBot - 6, 4, 4, '#242629');
          rect(ctx, fMid + bx + 2, fBot - 8, 6, 2, bi === 1 ? '#e63946' : '#f0b429');
        });
      }
      iconY = fTop - 25;
    } else if (arch === 'drive_thru') {
      // WICKED BREW — Compact drive-thru espresso cabin with pitched roof & steaming coffee window!
      draw3DPitchedRoof(24, fTop + 2, 18);
      outlineRect(ctx, fMid - 12, fTop + 8, 24, 12, winColor, P.outline);
      rect(ctx, fMid - 14, fTop + 20, 28, 3, '#c48f5a');
      skipStandardDoorWindows = true;
      iconY = fTop - 30;
    } else if (arch === 'western_ranch') {
      // SUSIE'S BRANDING IRON — Rustic timber ranch steakhouse with corral porch rail & golden brand star!
      draw3DPitchedRoof(40, fTop + 2, 22);
      rect(ctx, fMid - 3, fTop - 14, 6, 6, '#ffd166');
      rect(ctx, fxL + 2, fBot - 9, fw - 4, 2, '#b87643');
      for (let rx = fxL + 4; rx < fxR - 4; rx += 8) rect(ctx, rx, fBot - 11, 2, 6, '#7a4722');
      iconY = fTop - 34;
    } else if (arch === 'modern_taproom' || arch === 'modern') {
      // PROPER BREWING & DESERT MODERN — Sleek charcoal & warm cedar cantilevered roof + tall clerestory glass!
      draw3DFlatParapetRoof(10, roofLight, roofCol, accentCol);
      strokeOutlinePoly(ctx, [[12, fTop - 18], [18, fTop - 22], [18, fTop - 15], [12, fTop - 12]], '#4b8299', P.outline);
      outlineRect(ctx, -22, fTop - 18, 34, 7, '#72b0c9', P.outline);
      rect(ctx, -20, fTop - 16, 26, 2, '#c7f0ff');
      iconY = fTop - 30;
    } else if (arch === 'art_deco_courthouse') {
      // GRAND COUNTY COURTHOUSE (1937 Buff-Brick Art Deco!) — Stepped Art Deco crown + vertical fluted piers!
      draw3DFlatParapetRoof(9, '#d6c194', wallCol, accentCol);
      // Stepped Art Deco central tower crown (true 1937 Moab Courthouse look!)
      strokeOutlinePoly(ctx, [[12, fTop - 22], [19, fTop - 27], [19, fTop - 14], [12, fTop - 9]], '#a69168', P.outline);
      outlineRect(ctx, -22, fTop - 22, 34, 14, wallCol, P.outline);
      rect(ctx, -18, fTop - 19, 26, 3, accentCol); // golden Art Deco relief band
      rect(ctx, -12, fTop - 14, 14, 4, '#5c4b37');
      // Tall 2-story vertical Art Deco fluted brick pilasters casting clean shadows!
      [-28, -16, 6, 18].forEach((px) => {
        rect(ctx, fMid + px + 4, fTop + 2, 2, fh - 9, 'rgba(35, 14, 7, 0.25)');
        rect(ctx, fMid + px, fTop + 2, 4, fh - 9, '#f2e4c4');
      });
      // Flagpole (flag animated live in mapEngine!)
      rect(ctx, fxR + dx + 3, fTop - 14, 2, fh + 14, '#cfd8de');
      iconY = fTop - 35;
    } else if (arch === 'historic_star_hall') {
      // HISTORIC STAR HALL (1906 Red-Brick Moab Performing Arts Theater!) — Steep pitched roof, golden 5-point star gable crest, arched entry & glowing brass theater sconces!
      draw3DPitchedRoof(28, fTop + 2, 22);
      // Warm sandstone pediment gable trim & iconic golden STAR crest!
      outlineRect(ctx, fMid - 12, fTop - 16, 24, 15, '#e8cfa4', P.outline);
      rect(ctx, fMid - 10, fTop - 14, 20, 11, '#b8483c');
      // Crisp 16-bit golden Star Hall emblem!
      rect(ctx, fMid - 2, fTop - 13, 4, 8, '#ffe066');
      rect(ctx, fMid - 5, fTop - 10, 10, 3, '#ffe066');
      rect(ctx, fMid - 1, fTop - 11, 2, 4, '#fffbe0');
      // Classic arched sandstone entrance + vintage marquee beam & glowing theater sconces
      outlineRect(ctx, fMid - 11, fBot - 19, 22, 17, '#e8d0a6', P.outline);
      rect(ctx, fMid - 8, fBot - 16, 16, 14, '#3d2234');
      rect(ctx, fMid - 6, fBot - 15, 5, 13, '#7a3b38');
      rect(ctx, fMid + 1, fBot - 15, 5, 13, '#7a3b38');
      // Glowing warm marquee lights flanking the stage doors
      rect(ctx, fMid - 15, fBot - 15, 3, 4, lightsOn ? '#fff299' : '#f2c14e');
      rect(ctx, fMid + 12, fBot - 15, 3, 4, lightsOn ? '#fff299' : '#f2c14e');
      // Tall arched side theater windows
      outlineRect(ctx, fxL + 5, fTop + 8, 9, 14, winColor, P.outline);
      rect(ctx, fxL + 7, fTop + 10, 3, 5, winHot);
      outlineRect(ctx, fxR - 14, fTop + 8, 9, 14, winColor, P.outline);
      rect(ctx, fxR - 12, fTop + 10, 3, 5, winHot);
      skipStandardDoorWindows = true;
      iconY = fTop - 34;
    } else if (arch === 'civic_gym') {
      // CENTER STREET GYM — Historic Moab brick & sandstone community gymnasium with vaulted clerestory roof, arched gym windows & basketball emblem!
      draw3DPitchedRoof(42, fTop + 2, 18);
      // Raised clerestory daylight ridge along gym roofline
      strokeOutlinePoly(ctx, [[16, fTop - 19], [22, fTop - 23], [22, fTop - 15], [16, fTop - 11]], shadeHex(roofCol, -28), P.outline);
      outlineRect(ctx, fMid - 20, fTop - 19, 36, 9, roofCol, P.outline);
      for (let gx = fMid - 16; gx <= fMid + 10; gx += 7) {
        rect(ctx, gx, fTop - 16, 4, 4, lightsOn ? '#ffe073' : '#8fd4eb');
      }
      // Tall brick pilasters & arched high gym windows!
      [-26, -12, 10, 24].forEach((px) => {
        rect(ctx, fMid + px, fTop + 3, 3, fh - 10, '#ebd2ab');
      });
      [-21, 14].forEach((wx) => {
        outlineRect(ctx, fMid + wx, fTop + 7, 9, 12, winColor, P.outline);
        rect(ctx, fMid + wx + 2, fTop + 9, 3, 4, winHot);
      });
      // Double wooden rec center doors + mini orange basketball medallion over entry!
      outlineRect(ctx, fMid - 8, fBot - 15, 16, 13, '#4e2b36', P.outline);
      rect(ctx, fMid - 6, fBot - 13, 5, 11, '#9c583a');
      rect(ctx, fMid + 1, fBot - 13, 5, 11, '#9c583a');
      outlineRect(ctx, fMid - 4, fTop + 5, 8, 8, '#f07838', P.outline);
      rect(ctx, fMid - 2, fTop + 7, 4, 2, '#ffc478');
      skipStandardDoorWindows = true;
      iconY = fTop - 32;
    } else if (arch === 'historic_church_marc') {
      // MOAB ARTS & REC CENTER (MARC — 1925 red-brick former church!) — Steep pitched gable, bell cupola & tall arched windows!
      draw3DPitchedRoof(26, fTop + 2, 24);
      strokeOutlinePoly(ctx, [[2, fTop - 33], [6, fTop - 36], [6, fTop - 25], [2, fTop - 22]], '#7a3022', P.outline);
      outlineRect(ctx, -10, fTop - 33, 12, 12, wallCol, P.outline);
      rect(ctx, -6, fTop - 29, 4, 5, '#ffd166');
      // Colorful community arts banner out front!
      rect(ctx, fxL + 5, fTop + 4, 12, 6, '#2f8f9d');
      rect(ctx, fxL + 7, fTop + 6, 8, 2, '#f0b429');
      iconY = fTop - 44;
    } else if (arch === 'sandstone_pavilion' || arch === 'desert_museum') {
      // MOAB INFO CENTER (MIC) & MOAB MUSEUM — Cantilevered red-sandstone desert shade canopy + huge showcase glass!
      draw3DFlatParapetRoof(10, '#9c5a38', roofCol, accentCol);
      // Sleek cantilevered desert pergola overhang casting deep cool shadow!
      rect(ctx, fxL - 5, fTop + 1, fw + 10, 3, '#5c311b');
      ctx.fillStyle = 'rgba(28, 12, 5, 0.30)';
      ctx.fillRect(fxL + 2, fTop + 4, fw - 4, 5);
      // Flagpole on Museum
      if (arch === 'desert_museum') rect(ctx, fxR + dx + 3, fTop - 12, 2, fh + 12, '#cfd8de');
      iconY = fTop - 24;
    } else if (arch === 'aquatic_complex') {
      // MOAB REC & AQUATIC CENTER (MRAC) — Glass-atrium wave roof + SPARKLING TURQUOISE OUTDOOR POOL & SLIDE!
      draw3DPitchedRoof(44, fTop + 2, 21);
      rect(ctx, fMid - 18, fTop - 14, 36, 7, '#78d6e6');
      rect(ctx, fMid - 14, fTop - 13, 12, 2, '#e8fbff');
      // Sparkling outdoor turquoise pool & curved yellow waterslide right beside the building!
      outlineRect(ctx, fxL - 9, fBot - 11, 20, 12, '#3ebbd1', '#216375');
      rect(ctx, fxL - 6, fBot - 8, 10, 2, '#d4f7ff');
      rect(ctx, fxL - 7, fBot - 17, 4, 8, '#f0b429'); // mini waterslide!
      rect(ctx, fxL - 4, fBot - 13, 5, 3, '#f0b429');
      iconY = fTop - 33;
    } else if (arch === 'hospital_campus' || s.kind === 'hospital') {
      // MOAB REGIONAL HOSPITAL — Wide 2-wing desert medical campus, 3D Red Cross tower, blue ER canopy & ambulance!
      draw3DFlatParapetRoof(10, roofLight, roofCol, null);
      strokeOutlinePoly(ctx, [[14, fTop - 24], [22, fTop - 29], [22, fTop - 14], [14, fTop - 9]], '#bfd0de', P.outline);
      outlineRect(ctx, -22, fTop - 24, 36, 15, '#f7fafc', P.outline);
      rect(ctx, -20, fTop - 22, 32, 3, '#d9e6f2');
      rect(ctx, -7, fTop - 20, 6, 10, '#d93848');
      rect(ctx, -10, fTop - 17, 12, 4, '#d93848');
      ctx.fillStyle = 'rgba(28, 12, 6, 0.34)';
      ctx.fillRect(-19, fTop + 10, 32, 5);
      outlineRect(ctx, -20, fTop + 3, 32, 7, '#2d689c', P.outline);
      rect(ctx, -16, fTop + 5, 24, 2, '#99d6f2');
      outlineRect(ctx, fxL + 2, fBot - 8, 18, 9, '#ffffff', P.outline);
      rect(ctx, fxL + 4, fBot - 5, 14, 2, '#d93848');
      rect(ctx, fxL + 15, fBot - 7, 4, 4, '#8ad2eb');
      iconY = fTop - 37;
    } else if (arch === 'arched_arena' || s.kind === 'arena') {
      // OLD SPANISH TRAIL ARENA — Wide corrugated-metal arched rodeo hall with timber gates & golden Western star!
      draw3DPitchedRoof(54, fTop + 2, 20);
      // Metal roof seam ribs
      for (let rx = fxL + 4; rx < fxR - 4; rx += 9) rect(ctx, rx, fTop - 14, 2, 14, '#59636e');
      outlineRect(ctx, fMid - 16, fTop + 4, 32, 6, accentCol, P.outline);
      rect(ctx, fMid - 3, fTop - 13, 6, 6, '#ffd166');
      rect(ctx, fMid - 1, fTop - 15, 2, 10, '#ffd166');
      rect(ctx, fMid - 5, fTop - 11, 10, 2, '#ffd166');
      iconY = fTop - 32;
    } else if (arch === 'supermarket') {
      // CITY MARKET — Wide modern supermarket with bold blue/red parapet, big glass sliding doors & shopping carts!
      draw3DFlatParapetRoof(12, '#4c7fb5', roofCol, accentCol);
      rect(ctx, fxL + 8, fTop - 8, fw - 16, 4, '#ffffff');
      // Big glass sliding supermarket entrance
      outlineRect(ctx, fMid - 16, fTop + 8, 32, 20, '#8ad2eb', P.outline);
      rect(ctx, fMid - 1, fTop + 8, 2, 20, P.outline);
      rect(ctx, fMid - 13, fTop + 11, 8, 4, '#e6f9ff');
      // Tiny row of silver shopping carts out front!
      for (let sc = 0; sc < 3; sc++) {
        rect(ctx, fxL + 5 + sc * 5, fBot - 7, 4, 5, '#cfd8de');
        rect(ctx, fxL + 6 + sc * 5, fBot - 7, 2, 2, '#d93848');
      }
      skipStandardDoorWindows = true;
      iconY = fTop - 26;
    } else if (arch === 'raft_outfitter' || arch === 'gear_emporium' || arch === 'chile_bikes' || arch === 'coop_market' || s.kind === 'bikeshop' || s.kind === 'gearshop' || s.kind === 'grocery' || s.kind === 'jeep') {
      draw3DFlatParapetRoof(11, roofLight, roofCol, accentCol);
      ctx.fillStyle = 'rgba(35, 14, 7, 0.30)';
      ctx.fillRect(fxL + 3, fTop + 8, fw - 6, 4);
      for (let ax = fxL + 2; ax < fxR - 4; ax += 6) {
        rect(ctx, ax, fTop + 2, 6, 6, ((ax - fxL) / 6) % 2 === 0 ? accentCol : '#fff8e6');
      }
      if (arch === 'raft_outfitter') {
        // Bright yellow Colorado River inflatable raft displayed out front!
        outlineRect(ctx, fxL - 5, fBot - 11, 18, 10, '#f2c14e', P.outline);
        rect(ctx, fxL - 2, fBot - 8, 12, 4, '#3b9ab0');
      } else if (arch === 'gear_emporium' || s.kind === 'gearshop') {
        // Famous Gearheads free filtered-water refill jug station + mini display tent!
        outlineRect(ctx, fxR - 12, fBot - 12, 9, 11, '#3b9ab0', P.outline);
        rect(ctx, fxR - 10, fBot - 10, 5, 4, '#c4eff5');
        outlineRect(ctx, fxL - 5, fBot - 10, 13, 10, '#e06a41', P.outline);
      } else if (arch === 'coop_market') {
        // Wooden organic produce crates outside Moonflower Co-op!
        outlineRect(ctx, fxL - 4, fBot - 9, 12, 8, '#a66e3d', P.outline);
        rect(ctx, fxL - 2, fBot - 8, 4, 3, '#e63946');
        rect(ctx, fxL + 3, fBot - 8, 4, 3, '#58a346');
      } else if (arch === 'chile_bikes' || s.kind === 'bikeshop') {
        [-26, 12].forEach((bx) => {
          rect(ctx, fMid + bx, fBot - 6, 4, 4, '#2b2d30');
          rect(ctx, fMid + bx + 7, fBot - 6, 4, 4, '#2b2d30');
          rect(ctx, fMid + bx + 2, fBot - 8, 7, 2, '#f0b429');
        });
      } else if (s.kind === 'jeep') {
        outlineRect(ctx, fxL + 1, fBot - 9, 16, 9, '#d9483b', P.outline);
        rect(ctx, fxL + 4, fBot - 7, 6, 4, '#8ad2eb');
      }
      iconY = fTop - 25;
    } else if (s.kind === 'asian') {
      strokeOutlinePoly(ctx, [[fxR + 4, fTop + 2], [fxR + dx + 5, fTop + 2 + dy], [fxR + dx + 2, fTop - 5 + dy], [fxR + 2, fTop - 5]], roofSide, P.outline);
      outlineRect(ctx, fxL - 5, fTop - 5, fw + 10, 8, roofCol, P.outline);
      rect(ctx, fxL - 6, fTop - 7, 6, 4, roofCol);
      rect(ctx, fxR + 1, fTop - 7, 6, 4, roofCol);
      strokeOutlinePoly(ctx, [[fxR - 2, fTop - 5], [fxR + dx - 1, fTop - 5 + dy], [fMid + 22 + dx, fTop - 14 + dy], [fMid + 22, fTop - 14]], roofSide, P.outline);
      outlineRect(ctx, fMid - 29, fTop - 13, 58, 10, roofCol, P.outline);
      rect(ctx, fMid - 27, fTop - 11, 54, 3, roofLight);
      outlineRect(ctx, fMid - 18, fTop - 20, 36, 9, roofCol, P.outline);
      rect(ctx, fMid - 16, fTop - 18, 32, 3, roofLight);
      rect(ctx, fxL - 3, fTop - 2, fw + 6, 2, accentCol);
      [fxL + 5, fxR - 12].forEach((lx) => {
        rect(ctx, lx + 2, fTop + 4, 2, 3, P.outline);
        outlineRect(ctx, lx, fTop + 7, 7, 9, lightsOn ? '#ff594d' : '#c9382b', P.outline);
        rect(ctx, lx + 2, fTop + 9, 3, 4, lightsOn ? '#ffe073' : '#eb7363');
      });
      iconY = fTop - 32;
    } else if (arch === 'mediterranean_arch') {
      // SULTAN MEDITERRANEAN & INDO GRILL — Cobalt/Crimson tiled dome + golden crescent/finial & scalloped archway!
      draw3DFlatParapetRoof(10, roofLight, roofCol, accentCol);
      outlineRect(ctx, fMid - 14, fTop - 22, 28, 12, roofCol, P.outline);
      rect(ctx, fMid - 10, fTop - 20, 14, 4, roofLight);
      rect(ctx, fMid - 1, fTop - 27, 2, 6, accentCol);
      rect(ctx, fMid - 3, fTop - 25, 6, 2, accentCol);
      iconY = fTop - 36;
    } else if (arch === 'sushi_izakaya') {
      // SABAKU SUSHI — Modern Japanese cedar izakaya with stepped dark slate eaves, blue noren curtain & warm lanterns!
      draw3DFlatParapetRoof(10, '#4a5368', roofCol, accentCol);
      rect(ctx, fxL - 4, fTop - 3, fw + 8, 4, '#2a3040');
      // Blue Japanese noren entry curtain panels!
      [-10, -4, 2, 8].forEach((nx) => {
        rect(ctx, fMid + nx, fTop + 3, 4, 8, '#2b6cb0');
        rect(ctx, fMid + nx + 1, fTop + 5, 2, 2, '#f7fafc');
      });
      [fxL + 5, fxR - 11].forEach((lx) => {
        outlineRect(ctx, lx, fTop + 5, 6, 9, lightsOn ? '#fff299' : '#f5e6c4', P.outline);
        rect(ctx, lx + 2, fTop + 8, 2, 3, '#e63946');
      });
      iconY = fTop - 26;
    } else if (arch === 'jeep_rental_lot') {
      // CANYONLANDS JEEP RENTALS — Moab outfitter lot with TWO lifted 4x4 Wrangler Jeeps parked out front!
      draw3DFlatParapetRoof(11, roofLight, roofCol, accentCol);
      outlineRect(ctx, fxL - 2, fBot - 10, 17, 10, '#d9483b', P.outline);
      rect(ctx, fxL + 1, fBot - 8, 6, 4, '#8ad2eb');
      outlineRect(ctx, fxR - 15, fBot - 10, 17, 10, '#f0b429', P.outline);
      rect(ctx, fxR - 12, fBot - 8, 6, 4, '#8ad2eb');
      iconY = fTop - 25;
    } else if (arch === 'ev_solar_hub') {
      // DOWNTOWN FREE PARKING & EV HUB — Sleek blue solar shade canopy + glowing green EV charger pedestals!
      draw3DFlatParapetRoof(11, '#3b7aa8', '#224766', '#52b788');
      for (let sx = fxL + 4; sx < fxR - 6; sx += 10) rect(ctx, sx, fTop - 9, 7, 5, '#59a6d9');
      [-16, 12].forEach((ex) => {
        outlineRect(ctx, fMid + ex, fBot - 13, 8, 13, '#edf2f7', P.outline);
        rect(ctx, fMid + ex + 2, fBot - 11, 4, 4, '#52b788');
      });
      iconY = fTop - 25;
    } else if (arch === 'rv_resort_lodge') {
      // SUN OUTDOORS & MOAB RIM CAMPARK — Timber welcome lodge + shiny silver-and-amber RV camper trailer!
      draw3DPitchedRoof(40, fTop + 2, 20);
      outlineRect(ctx, fxR - 16, fBot - 13, 20, 12, '#e6edf2', P.outline);
      rect(ctx, fxR - 14, fBot - 9, 16, 3, accentCol);
      rect(ctx, fxR - 13, fBot - 11, 6, 3, '#8ad2eb');
      rect(ctx, fxR - 10, fBot - 2, 5, 3, '#241e26');
      iconY = fTop - 32;
    } else if (arch === 'fire_station_1' || arch === 'ems_modern_hq' || s.kind === 'firestation' || s.kind === 'ems') {
      draw3DFlatParapetRoof(12, roofLight, roofCol, accentCol);
      rect(ctx, fxL + 5, fTop - 16, 6, 4, lightsOn ? '#ff4d4d' : '#c83e2b');
      rect(ctx, fxR - 11, fTop - 16, 6, 4, lightsOn ? '#4da6ff' : '#2b6cb0');
      outlineRect(ctx, fxL + 4, fTop + 11, 26, 23, '#3d2a22', P.outline);
      if (arch === 'fire_station_1' || s.kind === 'firestation') {
        // Classic Station 1 open bay with shiny crimson fire engine bumper & brass bell!
        rect(ctx, fxL + 6, fTop + 13, 22, 19, '#3a2228');
        outlineRect(ctx, fxL + 8, fTop + 21, 18, 11, '#d93848', P.outline);
        rect(ctx, fxL + 10, fTop + 23, 14, 3, '#a8e4f5');
        rect(ctx, fxL + 9, fTop + 28, 3, 2, '#fff5a8');
        rect(ctx, fxL + 22, fTop + 28, 3, 2, '#fff5a8');
        rect(ctx, fMid + 2, fTop - 16, 5, 5, '#ffd166'); // brass fire bell!
      } else {
        // Modern 2021 Grand County EMS bay + Star-of-Life blue crest!
        rect(ctx, fxL + 6, fTop + 13, 22, 19, '#dce6f0');
        for (let by = fTop + 17; by < fBot - 3; by += 4) rect(ctx, fxL + 6, by, 22, 1, '#9c9286');
        rect(ctx, fMid + 8, fTop + 4, 4, 10, '#2b6cb0');
        rect(ctx, fMid + 5, fTop + 7, 10, 4, '#2b6cb0');
        rect(ctx, fMid + 9, fTop + 6, 2, 6, '#ffffff');
      }
      iconY = fTop - 26;
    } else if (arch === 'sheriff_hq') {
      // GRAND COUNTY SHERIFF HQ — Civic stone headquarters + golden star crest + parked patrol cruiser!
      draw3DPitchedRoof(44, fTop + 2, 21);
      rect(ctx, fxL + 1, fTop + 1, fw - 2, 3, accentCol);
      rect(ctx, fMid - 3, fTop - 14, 6, 6, '#ffd166'); // golden sheriff star!
      outlineRect(ctx, fxL - 2, fBot - 9, 17, 8, '#f7fafc', P.outline);
      rect(ctx, fxL + 2, fBot - 7, 9, 4, '#242938');
      rect(ctx, fxL + 5, fBot - 10, 4, 2, '#3b9cff');
      iconY = fTop - 34;
    } else if (arch === 'civic_modern' || s.kind === 'cityhall') {
      // MOAB CITY HALL — "Officially Sponsored by Jeep": flat civic roof deck, bold JEEP + 7-slot grille facade banner, AND a lifted Firecracker-Red Jeep Wrangler parked right on top of the roof!
      draw3DFlatParapetRoof(10, roofLight, roofCol, accentCol);
      // Classic limestone civic columns flanking front entrance
      [-24, -13, 7, 18].forEach((cx) => {
        rect(ctx, fMid + cx + 4, fTop + 10, 2, fh - 17, 'rgba(35, 14, 7, 0.25)');
        rect(ctx, fMid + cx, fTop + 10, 4, fh - 17, '#f5efe2');
      });

      // Corporate Sponsorship Marquee: Matte Obsidian Plaque + Gold Trim + 7-Slot Jeep Grille + Bold Pixel "JEEP" Logo!
      const signX = fxL + 3;
      const signY = fTop - 3;
      const signW = fw - 6; // 62px wide
      const signH = 14;
      outlineRect(ctx, signX, signY, signW, signH, '#191a20', P.outline);
      rect(ctx, signX + 1, signY + 1, signW - 2, 1, '#f4be37');
      rect(ctx, signX + 1, signY + signH - 2, signW - 2, 1, '#f4be37');
      if (lightsOn) {
        ctx.fillStyle = 'rgba(255, 224, 128, 0.24)';
        ctx.fillRect(signX - 3, signY - 2, signW + 6, signH + 4);
      }

      // Iconic 7-Slot Jeep Front Grille + Round Headlights Emblem (left of plaque)
      const gx = signX + 3;
      const gy = signY + 3;
      rect(ctx, gx, gy, 17, 8, '#cfd7e0');
      rect(ctx, gx + 1, gy + 1, 15, 6, '#eef3f7');
      // Round Jeep headlights on left & right of grille
      rect(ctx, gx + 1, gy + 2, 3, 3, lightsOn ? '#fff7a8' : '#ffe38a');
      rect(ctx, gx + 2, gy + 2, 1, 1, '#ffffff');
      rect(ctx, gx + 13, gy + 2, 3, 3, lightsOn ? '#fff7a8' : '#ffe38a');
      rect(ctx, gx + 14, gy + 2, 1, 1, '#ffffff');
      // Crisp vertical Jeep grille slots between headlights
      [5, 7, 9, 11].forEach((sx) => {
        rect(ctx, gx + sx, gy + 1, 1, 6, '#1c1d24');
      });

      // Crisp Pixel-Art Bold "J E E P" Lettering (x = signX + 23 .. signX + 57, y = signY + 3 .. signY + 11)
      const lx = signX + 23;
      const ly = signY + 3;
      const jInk = lightsOn ? '#fff9d6' : '#ffffff';
      const jGold = '#f4be37';
      // J (width 7)
      rect(ctx, lx, ly, 7, 2, jInk);
      rect(ctx, lx + 4, ly, 2, 7, jInk);
      rect(ctx, lx, ly + 5, 2, 2, jInk);
      rect(ctx, lx + 1, ly + 6, 4, 2, jGold);
      // E (width 7)
      const ex1 = lx + 9;
      rect(ctx, ex1, ly, 2, 8, jInk);
      rect(ctx, ex1, ly, 7, 2, jInk);
      rect(ctx, ex1, ly + 3, 5, 2, jInk);
      rect(ctx, ex1, ly + 6, 7, 2, jGold);
      // E (width 7)
      const ex2 = lx + 18;
      rect(ctx, ex2, ly, 2, 8, jInk);
      rect(ctx, ex2, ly, 7, 2, jInk);
      rect(ctx, ex2, ly + 3, 5, 2, jInk);
      rect(ctx, ex2, ly + 6, 7, 2, jGold);
      // P (width 7)
      const pxL = lx + 27;
      rect(ctx, pxL, ly, 2, 8, jInk);
      rect(ctx, pxL, ly, 6, 2, jInk);
      rect(ctx, pxL + 5, ly + 1, 2, 3, jInk);
      rect(ctx, pxL, ly + 4, 6, 2, jGold);

      // HEROIC LIFTED FIRECRACKER-RED 16-BIT JEEP WRANGLER PARKED ON TOP OF MOAB CITY HALL!!
      const jx = fMid - 19; // centered on roof deck (-23 .. +19)
      const jy = fTop - 32; // roof deck sits near fTop - 10; Jeep sits cleanly at fTop - 33 .. fTop - 9
      // Rooftop display shadow + mini red-rock "flex boulder" under front right wheel!
      fillPoly(ctx, [
        [jx + 1, jy + 21],
        [jx + 41, jy + 21],
        [jx + 44, jy + 24],
        [jx - 1, jy + 24],
      ], 'rgba(24, 14, 28, 0.42)');
      // Mini Moab slickrock display ramp under front tire
      fillPoly(ctx, [
        [jx + 27, jy + 22],
        [jx + 33, jy + 17],
        [jx + 41, jy + 18],
        [jx + 43, jy + 22],
      ], '#c95e3a');
      rect(ctx, jx + 32, jy + 17, 6, 2, '#f0945d');

      // Lifted steel chassis & coil springs between big tires
      rect(ctx, jx + 11, jy + 16, 18, 3, '#2d313b');
      rect(ctx, jx + 14, jy + 17, 12, 1, '#687487');

      // Full-size spare mud tire mounted on rear tailgate (left side of Jeep)
      outlineRect(ctx, jx - 1, jy + 7, 5, 10, '#1e1b24', '#100c14');
      rect(ctx, jx, jy + 9, 2, 6, '#393e4a');

      // Classic boxy Firecracker-Red Jeep Wrangler lower body & flat hood
      outlineRect(ctx, jx + 4, jy + 8, 33, 9, '#df3a2f', P.outline);
      rect(ctx, jx + 6, jy + 9, 29, 2, '#ff7866'); // top sun highlight
      rect(ctx, jx + 6, jy + 14, 29, 2, '#9c1d18'); // lower panel shadow
      // Matte black Jeep fender flares & door seam
      rect(ctx, jx + 5, jy + 12, 10, 4, '#242129');
      rect(ctx, jx + 25, jy + 11, 10, 4, '#242129');
      rect(ctx, jx + 17, jy + 9, 1, 7, '#7d1714');
      rect(ctx, jx + 19, jy + 11, 3, 1, '#1e1b24'); // door handle
      // Front steel winch bull-bar bumper + glowing round headlight!
      outlineRect(ctx, jx + 35, jy + 11, 5, 5, '#2b2e36', '#100c14');
      rect(ctx, jx + 35, jy + 9, 3, 3, lightsOn ? '#fff8a8' : '#ffe68c');
      rect(ctx, jx + 36, jy + 9, 1, 1, '#ffffff');
      if (lightsOn) {
        fillPoly(ctx, [
          [jx + 38, jy + 9],
          [jx + 48, jy + 6],
          [jx + 48, jy + 15],
          [jx + 38, jy + 12],
        ], 'rgba(255, 240, 150, 0.34)');
      }

      // Open Black Roll Cage + Angled Sky-Blue Windshield + 5-Bulb KC Roof Lightbar!
      outlineRect(ctx, jx + 7, jy + 1, 18, 8, '#26232e', P.outline);
      rect(ctx, jx + 9, jy + 3, 13, 5, '#465c73'); // open cab interior
      rect(ctx, jx + 14, jy + 3, 2, 5, '#1e1b24'); // center rollbar post
      // Angled bright windshield
      fillPoly(ctx, [
        [jx + 22, jy + 1],
        [jx + 26, jy + 1],
        [jx + 29, jy + 8],
        [jx + 24, jy + 8],
      ], '#242129');
      fillPoly(ctx, [
        [jx + 23, jy + 2],
        [jx + 25, jy + 2],
        [jx + 27, jy + 7],
        [jx + 25, jy + 7],
      ], '#9ee4fa');
      // Golden KC off-road rooftop lightbar!
      rect(ctx, jx + 19, jy - 1, 7, 2, '#221e29');
      rect(ctx, jx + 20, jy - 2, 2, 2, lightsOn ? '#fff9a6' : '#f4be37');
      rect(ctx, jx + 23, jy - 2, 2, 2, lightsOn ? '#fff9a6' : '#f4be37');

      // Oversized Chunky Knobby Off-Road Mud Tires (front tire flexed slightly higher on boulder!)
      [[jx + 6, jy + 14], [jx + 27, jy + 12]].forEach(([wx, wy]) => {
        outlineRect(ctx, wx, wy, 9, 9, '#1c1a22', '#0f0c14');
        rect(ctx, wx + 2, wy + 2, 5, 5, '#596373'); // alloy wheel
        rect(ctx, wx + 3, wy + 3, 3, 3, '#dce4ed'); // bright hubcap
        rect(ctx, wx + 4, wy + 4, 1, 1, '#2a2e38');
      });

      // Right-side City Hall Flagpole (flies the animated waving black-and-gold Jeep sponsor flag!)
      rect(ctx, fxR + dx + 3, fTop - 16, 2, fh + 16, '#cfd8de');
      rect(ctx, fxR + dx + 3, fTop - 18, 2, 2, '#f4be37');

      iconY = fTop - 44;
    } else if (arch === 'library_wing' || arch === 'post_office' || s.kind === 'sheriff') {
      draw3DPitchedRoof(44, fTop + 2, 22);
      rect(ctx, fxL + 1, fTop + 1, fw - 2, 3, accentCol);
      if (arch === 'post_office') {
        outlineRect(ctx, fxR - 10, fBot - 11, 9, 11, '#2b4f81', P.outline);
        rect(ctx, fxR - 8, fBot - 9, 5, 2, '#f5f5f5');
        rect(ctx, fxR + dx + 3, fTop - 12, 2, fh + 12, '#cfd8de');
      } else if (arch === 'library_wing') {
        // Real satellite-verified rooftop solar panel array on Grand County Public Library!
        for (let sp = 0; sp < 3; sp++) {
          const px = fxL + 7 + sp * 13;
          outlineRect(ctx, px, fTop - 15, 11, 10, '#1f5a8f', '#102842');
          rect(ctx, px + 2, fTop - 13, 7, 2, '#69b3ed');
          rect(ctx, px + 5, fTop - 13, 1, 6, '#102842');
        }
      }
      iconY = fTop - 34;
    } else if (s.kind === 'camping') {
      draw3DPitchedRoof(36, fTop + 2, 20);
      outlineRect(ctx, fxR - 14, fBot - 14, 16, 12, '#f2b84b', P.outline);
      fillPoly(ctx, [[fxR + 2, fBot - 14], [fxR + 7, fBot - 17], [fxR + 7, fBot - 6], [fxR + 2, fBot - 2]], '#b57b24');
      rect(ctx, fxR - 8, fBot - 9, 4, 6, '#4b2718');
      iconY = fTop - 32;
    } else if (s.kind === 'parking') {
      draw3DFlatParapetRoof(10, roofLight, roofCol, accentCol);
      outlineRect(ctx, fxR - 10, fBot - 13, 8, 12, '#4d8a4b', P.outline);
      rect(ctx, fxR - 8, fBot - 11, 4, 4, '#b8f2c2');
      iconY = fTop - 24;
    } else if (s.kind === 'adobe' || arch === 'southwest_cafe') {
      draw3DFlatParapetRoof(10, wallLight, wallCol, accentCol);
      for (let vx = fxL + 6; vx <= fxR - 8; vx += 9) {
        rect(ctx, vx + 1, fTop - 3, 4, 2, 'rgba(35, 14, 7, 0.32)');
        rect(ctx, vx, fTop - 6, 4, 4, P.woodDark);
      }
      if (feature === 'saguaro_sign') {
        // Cute little saguaro cactus outside Cactus Jack's!
        rect(ctx, fxL - 4, fBot - 16, 4, 15, '#4d8a4b');
        rect(ctx, fxL - 8, fBot - 12, 4, 3, '#4d8a4b');
        rect(ctx, fxL, fBot - 14, 4, 3, '#4d8a4b');
      }
      iconY = fTop - 24;
    } else if (arch === 'patio_cafe' || arch === 'roastery_cafe' || arch === 'modern_sweet') {
      draw3DPitchedRoof(36, fTop + 2, 20);
      ctx.fillStyle = 'rgba(35, 14, 7, 0.28)';
      ctx.fillRect(fxL + 3, fTop + 9, fw - 6, 4);
      for (let ax = fxL + 3; ax < fxR - 5; ax += 6) {
        rect(ctx, ax, fTop + 2, 6, 6, ((ax - fxL) / 6) % 2 === 0 ? accentCol : '#fff7e6');
        rect(ctx, ax + 1, fTop + 8, 4, 2, ((ax - fxL) / 6) % 2 === 0 ? accentCol : '#fff7e6');
      }
      if (feature === 'patio_umbrella') {
        outlineRect(ctx, fxL - 6, fBot - 17, 13, 6, accentCol, P.outline);
        rect(ctx, fxL - 1, fBot - 16, 3, 4, '#fff7e6');
        rect(ctx, fxL, fBot - 11, 2, 10, '#5c311b');
      }
      iconY = fTop - 32;
    } else {
      // Classic Stardew 3/4 Pitched Shingled Roof + 3D Brick Chimney!
      strokeOutlinePoly(ctx, [[fMid + 18, fTop - 27], [fMid + 22, fTop - 30], [fMid + 22, fTop - 16], [fMid + 18, fTop - 13]], '#783422', P.outline);
      outlineRect(ctx, fMid + 11, fTop - 27, 8, 15, '#b35339', P.outline);
      rect(ctx, fMid + 13, fTop - 25, 2, 11, '#d97a5b');
      draw3DPitchedRoof(36, fTop + 2, 22);
      if (s.kind === 'cafe' || s.kind === 'brick' || s.kind === 'cottage') {
        ctx.fillStyle = 'rgba(35, 14, 7, 0.28)';
        ctx.fillRect(fxL + 4, fTop + 10, fw - 8, 4);
        for (let ax = fxL + 3; ax < fxR - 5; ax += 6) {
          const col = ((ax - fxL) / 6) % 2 === 0 ? accentCol : '#fff7e6';
          rect(ctx, ax, fTop + 2, 6, 7, col);
          rect(ctx, ax + 1, fTop + 9, 4, 2, col);
        }
        rect(ctx, fxL + 3, fTop + 1, fw - 6, 2, P.outline);
      }
      iconY = fTop - 34;
    }

    // 7. Deep-Set Door & Mullioned Windows with Octopath II Lintels, Wall Sconces & Night Sidewalk Light Spill!
    if (!skipStandardDoorWindows) {
      const doorY = fBot - 22;
      // Warm golden light spill trapezoid projecting out onto the sidewalk at Sunset & Night!
      if (lightsOn) {
        fillPoly(ctx, [
          [fMid - 9, fBot],
          [fMid + 9, fBot],
          [fMid + 16, fBot + 11],
          [fMid - 16, fBot + 11],
        ], 'rgba(255, 224, 128, 0.26)');
      }
      // Stone door header lintel
      rect(ctx, fMid - 10, doorY - 2, 20, 2, '#f5e4c2');
      outlineRect(ctx, fMid - 9, doorY, 18, 22, s.trim, P.outline);
      rect(ctx, fMid - 7, doorY + 2, 14, 18, shadeHex(s.trim, 14));
      rect(ctx, fMid - 7, doorY + 2, 14, 2, 'rgba(30, 12, 5, 0.35)');
      rect(ctx, fMid - 7, doorY + 2, 2, 18, 'rgba(30, 12, 5, 0.25)');
      rect(ctx, fMid - 5, doorY + 4, 10, 8, winColor);
      rect(ctx, fMid - 4, doorY + 5, 4, 3, winHot);
      rect(ctx, fMid + 4, doorY + 13, 2, 2, '#f7cf54');

      // Flanking warm brass entrance wall sconces!
      [-12, 10].forEach((sx) => {
        rect(ctx, fMid + sx, doorY + 3, 2, 4, '#2b1d28');
        rect(ctx, fMid + sx, doorY + 4, 2, 2, lightsOn ? '#fff299' : '#d6a45c');
      });

      const winW = fw >= 70 ? 17 : 15;
      const winY = fBot - 23;
      const winLeft = fxL + 5;
      const winRight = fxR - 5 - winW;
      // Skip left window on mural buildings or fire stations where mural/bay door occupies left facade!
      const winPositions = (arch === 'mural_tavern' || arch === 'mural_bikeshop' || s.kind === 'firestation' || s.kind === 'ems')
        ? [winRight]
        : [winLeft, winRight];
      winPositions.forEach((wx) => {
        // Warm sidewalk window glow puddle at Dusk/Night!
        if (lightsOn) {
          fillPoly(ctx, [
            [wx + 1, fBot],
            [wx + winW - 1, fBot],
            [wx + winW + 4, fBot + 9],
            [wx - 4, fBot + 9],
          ], 'rgba(255, 214, 108, 0.20)');
        }
        // Bright carved stone lintel cap above each window + deep sill shadow below
        rect(ctx, wx - 1, winY - 2, winW + 2, 2, '#f0dbb4');
        ctx.fillStyle = 'rgba(35, 14, 7, 0.30)';
        ctx.fillRect(wx, winY + 15, winW + 1, 2);
        outlineRect(ctx, wx, winY, winW, 13, winColor, P.outline);
        rect(ctx, wx + 2, winY + 2, winW - 4, 2, 'rgba(28, 12, 6, 0.26)');
        // Crisp diagonal pixel glass reflection or warm interior glow highlight
        rect(ctx, wx + 2, winY + 3, 5, 3, winHot);
        rect(ctx, wx + 6, winY + 5, 3, 2, winHot);
        rect(ctx, wx + 2, winY + 8, winW - 4, 3, winDeep);
        rect(ctx, wx + Math.floor(winW / 2), winY, 2, 13, P.outline);
        rect(ctx, wx + 1, winY + 6, winW - 2, 2, P.outline);
        rect(ctx, wx - 1, winY + 12, winW + 2, 3, P.woodDark);
        rect(ctx, wx, winY + 12, winW, 1, P.woodLight);
        if (lightsOn) {
          ctx.fillStyle = 'rgba(255, 220, 110, 0.28)';
          ctx.fillRect(wx - 4, winY - 3, winW + 8, 21);
        }
        // Blooming Stardew/Octopath flowerboxes on cozy cafes/cottages/bistros/bakeries
        if (s.kind === 'cafe' || s.kind === 'cottage' || s.kind === 'brick' || arch === 'patio_cafe' || arch === 'italian_trattoria' || arch === 'garden_bistro') {
          rect(ctx, wx + 1, winY + 14, winW - 2, 4, P.woodMid);
          rect(ctx, wx + 2, winY + 12, winW - 4, 3, P.grassBase);
          rect(ctx, wx + 3, winY + 11, 2, 2, '#f25c54');
          rect(ctx, wx + 7, winY + 11, 2, 2, '#ffd166');
          rect(ctx, wx + 11, winY + 11, 2, 2, '#ff9eb8');
        }
      });
    }

    // Sidewalk A-frame chalkboard menu on cafés & diners + potted desert agave on southwest storefronts!
    if (s.kind === 'cafe' || arch === 'retro_diner' || arch === 'patio_cafe' || arch === 'roastery_cafe') {
      outlineRect(ctx, fxR - 10, fBot - 7, 9, 10, '#303438', P.outline);
      rect(ctx, fxR - 8, fBot - 5, 5, 1, '#fff3d1');
      rect(ctx, fxR - 8, fBot - 3, 4, 1, '#f2c14e');
      rect(ctx, fxR - 8, fBot - 1, 5, 1, '#fff3d1');
    } else if (fw >= 60 && arch !== 'fire_station_1' && arch !== 'ems_modern_hq' && arch !== 'jeep_rental_lot') {
      // Tiny terracotta sidewalk planter with desert agave beside entrance!
      rect(ctx, fxR - 8, fBot - 4, 5, 4, '#c85232');
      rect(ctx, fxR - 7, fBot - 7, 3, 3, '#4e9c5c');
      rect(ctx, fxR - 9, fBot - 6, 2, 2, '#6ebf6b');
    }

    // 8. Rooftop Hanging Wooden Emblem Plaque
    drawPixelIcon(ctx, s.icon, fMid, iconY);
  }

  // Ultra-Detailed 3/4 16-Bit Bespoke Moab Food Truck Sprite (unique liveries & street props per truck!)
  function drawFoodTruck(ctx, spot, lightsOn) {
    const s = spot.sprite;
    const id = spot.id || '';
    const isYellowQM = id === 'quesadilla-mobilla';
    const isPinkGelato = id === 'miss-gelato';
    const isTikiShave = id === 'hokulia-shave-ice';
    const isBbqSmoker = id === 'desert-smoke-bbq';
    const isWoodPizza = id === 'big-dons-pizza';
    const isCedarVegan = id === 'moab-kitchen';
    const isCactusTaco = id === 'el-local';
    const isStreetDog = id === 'moab-street-dogs';
    const isFreshGreen = id === 'fresh-2-go';
    const isMedWrap = id === 'wrap-it-up-mediterranean';
    const isSmokedBowl = id === 'smoked-bowls';
    const isTacoBunting = ['tacos-el-gordo', 'la-preferida', 'teys-mexican', 'el-charro-loco'].includes(id);
    const isAsianLantern = ['red-wok-express', 'ak-roll-and-bowl', 'little-asian-kitchen'].includes(id);

    const bodyCol = isYellowQM ? '#f7c931' : isPinkGelato ? '#f59eb8' : isTikiShave ? '#38b5c4' : isBbqSmoker ? '#363230' : isCedarVegan ? '#b37b47' : isFreshGreen ? '#48a868' : isMedWrap ? '#2b6cb0' : isSmokedBowl ? '#4a3028' : s.body;
    const bodyLight = shadeHex(bodyCol, 22);
    const bodyDark = shadeHex(bodyCol, -26);
    const bodySide = shadeHex(bodyCol, -40);
    const winColor = lightsOn ? P.windowGlowHot : '#fff4d4';

    // Deeper angled SE under-chassis ground shadow
    fillPoly(ctx, [
      [-35, 13], [36, 13], [42, 19], [36, 24], [-29, 24], [-37, 18],
    ], 'rgba(38, 16, 8, 0.34)');

    // Desert Smoke BBQ: Attached rear cylindrical steel offset BBQ smoker barrel & tall flue!
    if (isBbqSmoker) {
      outlineRect(ctx, -45, -14, 5, 16, '#2b2d30', P.outline);
      outlineRect(ctx, -47, -2, 15, 13, '#474340', P.outline);
      rect(ctx, -45, 0, 11, 3, '#7a736e');
      rect(ctx, -45, 7, 11, 2, '#c96f32');
    }

    // 3/4 Top Roof Perspective Deck
    strokeOutlinePoly(ctx, [
      [-33, -22], [-27, -27], [26, -27], [21, -22],
    ], shadeHex(s.roof, 18), P.outline);
    strokeOutlinePoly(ctx, [
      [19, -9], [25, -14], [39, -14], [36, -9],
    ], bodyLight, P.outline);
    fillPoly(ctx, [[35, -9], [39, -14], [39, 9], [35, 14]], bodySide);

    // Main truck chassis with bespoke real-world livery patterns!
    outlineRect(ctx, -33, -17, 54, 31, bodyCol, P.outline);
    rect(ctx, -31, -15, 50, 3, bodyLight);
    rect(ctx, -31, 8, 50, 4, bodyDark);

    if (isPinkGelato) {
      // Miss Gelato's iconic pink-and-white vertical candy stripes!
      for (let gx = -31; gx < 18; gx += 6) rect(ctx, gx, -15, 3, 25, '#fff6f9');
    } else if (isCedarVegan) {
      // Moab Kitchen's natural horizontal cedar-plank paneling!
      for (let cy = -12; cy < 11; cy += 4) rect(ctx, -31, cy, 50, 1, '#7a4b24');
    } else if (isWoodPizza) {
      // Big Don's Italian tricolore stripe + brick oven chimney!
      rect(ctx, -31, 6, 50, 2, '#2e7d32');
      rect(ctx, -31, 8, 50, 2, '#ffffff');
      rect(ctx, -31, 10, 50, 2, '#c83e2b');
      outlineRect(ctx, -29, -31, 7, 9, '#9e4332', P.outline);
    } else if (isFreshGreen) {
      // Fresh2Go crisp white-and-lime fresh produce stripe!
      rect(ctx, -31, 5, 50, 4, '#f7fff7');
      rect(ctx, -31, 9, 50, 2, '#a4e36d');
    } else if (isMedWrap) {
      // Wrap It Up Santorini cobalt & white Mediterranean wave border!
      rect(ctx, -31, 6, 50, 4, '#f7fafc');
      for (let mx = -28; mx < 16; mx += 8) rect(ctx, mx, 7, 4, 2, '#f0b429');
    } else if (isSmokedBowl) {
      // Smoked Bowls sizzling ember flame stripe + rooftop smoker flue!
      rect(ctx, -31, 7, 50, 3, '#e06a41');
      rect(ctx, -31, 10, 50, 2, '#ffd166');
      outlineRect(ctx, -28, -30, 5, 8, '#2b2d30', P.outline);
    }

    // Cab front (right) with bumper & 3D depth
    outlineRect(ctx, 19, -9, 17, 23, bodyCol, P.outline);
    rect(ctx, 21, -7, 13, 3, bodyLight);
    rect(ctx, 21, 9, 13, 3, bodyDark);
    rect(ctx, 33, 8, 4, 5, '#b8bec4');
    rect(ctx, 33, 2, 3, 4, lightsOn ? '#fff8a8' : '#f2d98d');
    if (lightsOn) {
      ctx.fillStyle = 'rgba(255, 245, 160, 0.25)';
      ctx.fillRect(35, -1, 10, 10);
    }

    // Front roof cap & exhaust vent
    outlineRect(ctx, -33, -22, 54, 7, s.roof, P.outline);
    rect(ctx, -31, -20, 50, 2, '#ffffff');
    if (!isWoodPizza) {
      outlineRect(ctx, -27, -29, 9, 5, '#8f99a3', P.outline);
      rect(ctx, -25, -28, 5, 2, '#cfd8e0');
    }

    // Cab windshield
    outlineRect(ctx, 22, -6, 11, 10, lightsOn ? '#ffe89c' : '#8ad2eb', P.outline);
    rect(ctx, 24, -4, 3, 4, '#ffffff');

    // Recessed Open Serving Window + tiny chef & counter
    outlineRect(ctx, -25, -11, 36, 15, '#3d2214', P.outline);
    rect(ctx, -23, -9, 32, 11, winColor);
    rect(ctx, -23, -9, 32, 3, 'rgba(43, 22, 12, 0.24)');
    rect(ctx, -11, -7, 7, 4, '#ffffff');
    rect(ctx, -10, -3, 5, 4, '#e0a070');
    rect(ctx, -12, 0, 9, 2, '#d9483b');
    if (isCedarVegan) {
      // Potted green herbs on Moab Kitchen's serving shelf!
      rect(ctx, 2, -1, 3, 3, '#c85232');
      rect(ctx, 2, -4, 3, 3, '#4d9c48');
      rect(ctx, 6, -1, 3, 3, '#c85232');
      rect(ctx, 6, -3, 3, 2, '#72c254');
    } else {
      rect(ctx, 2, -2, 2, 4, '#d93838');
      rect(ctx, 5, -2, 2, 4, '#f2c14e');
    }

    // Steel fold-out serving ledge + underside shadow
    rect(ctx, -26, 9, 38, 2, 'rgba(35, 14, 7, 0.30)');
    rect(ctx, -27, 4, 40, 3, '#f2ece1');
    rect(ctx, -27, 7, 40, 2, P.outline);

    // Bespoke Awning Trim (Tiki thatch, festive papel picado, Asian lanterns, or striped canvas!)
    if (isTikiShave) {
      for (let ax = -27; ax < 13; ax += 4) {
        rect(ctx, ax, -15, 4, 7, (ax % 8 === 0) ? '#e8c16b' : '#c99b42');
        rect(ctx, ax + 1, -8, 2, 3, '#b88332');
      }
      rect(ctx, -24, -14, 4, 4, '#ff6b8b'); // tropical hibiscus!
      rect(ctx, 6, -14, 4, 4, '#ff6b8b');
    } else {
      for (let ax = -27; ax < 13; ax += 6) {
        const col = ((ax + 27) / 6) % 2 === 0 ? s.awningA : s.awningB;
        rect(ctx, ax, -15, 6, 6, col);
        rect(ctx, ax + 1, -9, 4, 2, col);
      }
    }
    rect(ctx, -27, -16, 40, 2, P.outline);

    if (isTacoBunting) {
      const fCols = ['#e63946', '#f2c14e', '#2a9d8f', '#f47ca0'];
      for (let fx = -24, fi = 0; fx < 10; fx += 7, fi++) rect(ctx, fx, -8, 4, 3, fCols[fi % 4]);
    } else if (isAsianLantern) {
      [-24, 6].forEach((lx) => {
        rect(ctx, lx, -9, 5, 6, lightsOn ? '#ff594d' : '#c83226');
        rect(ctx, lx + 1, -8, 3, 3, '#ffe073');
      });
    }

    // Racing paint stripe (checkered on Quesadilla Mobilla!)
    if (isYellowQM) {
      for (let qx = -31; qx < 31; qx += 4) {
        rect(ctx, qx, 8, 4, 3, ((qx + 31) / 4) % 2 === 0 ? '#2b2218' : '#fff8e6');
      }
    } else if (!isWoodPizza) {
      rect(ctx, -31, 9, 62, 2, s.awningA);
    }

    // Side street props (El Local potted cactus / Moab Street Dogs umbrella!)
    if (isCactusTaco) {
      outlineRect(ctx, -40, 4, 7, 10, '#c85232', P.outline);
      rect(ctx, -38, -2, 3, 6, '#4d8a4b');
    } else if (isStreetDog) {
      outlineRect(ctx, -44, -8, 12, 6, '#e63946', P.outline);
      rect(ctx, -40, -7, 4, 4, '#f2c14e');
      rect(ctx, -39, -2, 2, 14, '#5c311b');
    }

    // Detailed Wheels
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
    drawPixelIcon(ctx, s.icon, -6, -35);
  }

  // Helper: Draw a TRUE 3/4 Sculptural Curved Open-Air Sandstone Arch (ZERO fake blue sky rectangles!)
  // Uses smooth outer & inner Bezier curves so the opening is 100% TRANSPARENT OPEN AIR showing real terrain behind it!
  function drawCurvedArch(ctx, cfg) {
    const {
      xL, xR, baseY, peakY,
      legL, legR, crownThick,
      skewX = 0, depthX = 8, depthY = -5,
      colFront = '#d96436', colTop = '#f7b27a', colMid = '#c24e26', colDeep = '#7d2615',
      shadowOffX = 11, shadowOffY = 7,
    } = cfg;
    const midX = (xL + xR) / 2 + skewX;
    const innerL = xL + legL;
    const innerR = xR - legR;
    const innerPeakY = peakY + crownThick;
    const spanW = xR - xL;

    const traceArch = (ox, oy) => {
      ctx.beginPath();
      // Left foot outer base -> curves up over crown -> right foot outer base
      ctx.moveTo(xL + ox, baseY + oy);
      ctx.bezierCurveTo(
        xL - spanW * 0.04 + ox, peakY + (baseY - peakY) * 0.34 + oy,
        midX - spanW * 0.30 + ox, peakY + oy,
        midX + ox, peakY + oy
      );
      ctx.bezierCurveTo(
        midX + spanW * 0.30 + ox, peakY + oy,
        xR + spanW * 0.04 + ox, peakY + (baseY - peakY) * 0.34 + oy,
        xR + ox, baseY + oy
      );
      // Right foot bottom -> inner right leg curving cleanly underneath crown -> inner left leg -> close!
      ctx.lineTo(innerR + ox, baseY + oy);
      ctx.bezierCurveTo(
        innerR + ox, innerPeakY + (baseY - innerPeakY) * 0.38 + oy,
        midX + (innerR - innerL) * 0.30 + ox, innerPeakY + oy,
        midX + ox, innerPeakY + oy
      );
      ctx.bezierCurveTo(
        midX - (innerR - innerL) * 0.30 + ox, innerPeakY + oy,
        innerL + ox, innerPeakY + (baseY - innerPeakY) * 0.38 + oy,
        innerL + ox, baseY + oy
      );
      ctx.closePath();
    };

    // 1. Dramatic Cool Royal-Plum Curved Cast Ground Shadow onto desert slickrock (proves the arch stands tall in open air!)
    ctx.save();
    ctx.fillStyle = 'rgba(44, 18, 54, 0.30)';
    ctx.beginPath();
    ctx.ellipse(xL + legL * 0.5 + 4, baseY + 3, legL * 0.85, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(xR - legR * 0.5 + 4, baseY + 3, legR * 0.85, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Sweeping cast shadow of the arch bridge curving across the ground behind/right!
    ctx.strokeStyle = 'rgba(44, 18, 54, 0.24)';
    ctx.lineWidth = Math.max(5, crownThick * 0.72);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(xL + legL * 0.5 + 3, baseY + 2);
    ctx.quadraticCurveTo(midX + shadowOffX, baseY + shadowOffY + 7, xR - legR * 0.5 + shadowOffX * 0.5, baseY + 3);
    ctx.stroke();
    ctx.restore();

    // 2. 3/4 Shaded Rear Sandstone Depth (hue-shifted cool plum-burgundy inner arch soffit ceiling!)
    ctx.save();
    traceArch(depthX, depthY);
    ctx.fillStyle = shadeHex(colDeep, -4);
    ctx.fill();
    ctx.strokeStyle = P.outline;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // 3. Front Sculpted Sandstone Arch Body + Clipped Geological Strata & Luminous Butter-Cream NW Rim!
    ctx.save();
    traceArch(0, 0);
    ctx.fillStyle = colFront;
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Sunlit upper-NW butter-gold sandstone crown highlight
    ctx.fillStyle = colTop;
    ctx.fillRect(xL - 4, peakY - 2, spanW + 8, Math.max(5, Math.round(crownThick * 0.54)));
    ctx.fillStyle = '#ffe8b5';
    ctx.fillRect(xL - 2, peakY - 1, spanW + 4, 2);
    // Left sunlit vertical highlight strip on legs
    ctx.fillStyle = colTop;
    ctx.fillRect(xL, peakY, Math.max(4, Math.round(legL * 0.36)), baseY - peakY);
    ctx.fillRect(innerR, peakY, Math.max(3, Math.round(legR * 0.32)), baseY - peakY);
    // Horizontal sedimentary Navajo / Entrada sandstone strata bands (hue-shifted rose-plum crevices!)
    for (let sy = peakY + 6; sy < baseY; sy += 7) {
      ctx.fillStyle = (sy % 14 === 0) ? colMid : 'rgba(104, 34, 62, 0.36)';
      ctx.fillRect(xL - 4, sy, spanW + 8, 2);
    }
    // Grounded cool royal-plum base contact ambient occlusion
    ctx.fillStyle = 'rgba(50, 20, 52, 0.34)';
    ctx.fillRect(xL - 4, baseY - 3, spanW + 8, 4);
    ctx.restore();

    // Crisp 16-bit selective plum-umber outline tracing BOTH outer silhouette and open inner arch!
    traceArch(0, 0);
    ctx.strokeStyle = P.outline;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // Handcrafted 3/4 16-Bit Sculptural Moab & Arches National Park Landmarks!
  function drawTrailLandmark(ctx, spot, lightsOn) {
    const s = spot.sprite;
    const id = spot.id || '';

    const isOpenArch = new Set([
      'delicate_arch', 'balanced_rock', 'windows_arch', 'double_arch',
      'landscape_arch', 'double_o_arch', 'fin_maze', 'sand_arch',
    ]).has(s.kind) || new Set([
      'corona-arch-potash-rd', 'grandstaff-canyon-trail', 'courthouse-towers-viewpoint',
      'petrified-dunes-viewpoint', 'panorama-point-arches',
    ]).has(id);

    // Base ground shadow for non-open-arch structures (open arches draw their own custom curved cast shadows!)
    if (!isOpenArch) {
      fillPoly(ctx, [[-26, 10], [26, 10], [34, 16], [-18, 17]], 'rgba(42, 18, 54, 0.26)');
    }

    if (id === 'arches-visitor-center' || s.kind === 'archgate' || s.kind === 'visitor_center') {
      // ARCHES VISITOR CENTER (2005 sandstone & glass NPS pavilion + bronze bighorn sheep sculpture!)
      strokeOutlinePoly(ctx, [[29, -14], [38, -20], [38, 6], [29, 12]], '#b58d62', P.outline);
      strokeOutlinePoly(ctx, [[33, -22], [42, -28], [42, -19], [33, -13]], '#472213', P.outline);
      strokeOutlinePoly(ctx, [[-34, -22], [-25, -28], [42, -28], [33, -22]], '#9c5233', P.outline);
      outlineRect(ctx, -31, -14, 60, 26, '#e3c096', P.outline);
      rect(ctx, -29, -12, 56, 3, '#f2d9b8');
      rect(ctx, -29, -11, 56, 3, 'rgba(35, 14, 7, 0.24)');
      outlineRect(ctx, -34, -22, 67, 9, '#6e3a24', P.outline);
      rect(ctx, -32, -20, 63, 3, '#9c5233');
      outlineRect(ctx, -18, -7, 38, 15, lightsOn ? P.windowGlow : '#7ac4db', P.outline);
      rect(ctx, -16, -5, 12, 4, lightsOn ? P.windowGlowHot : '#d9f5ff');
      rect(ctx, -4, -7, 2, 15, P.outline);
      rect(ctx, 8, -7, 2, 15, P.outline);
      outlineRect(ctx, -32, 4, 14, 10, '#5c311b', P.outline);
      rect(ctx, -29, 7, 8, 4, '#ffe599');
      rect(ctx, 21, 5, 7, 5, '#7a5838'); // bronze bighorn sheep!
      rect(ctx, 26, 2, 3, 4, '#9c734b');
      // Authentic NPS Flagpole beside Arches Visitor Center!
      rect(ctx, -37, -28, 2, 38, '#dce5ec');
      rect(ctx, -35, -27, 8, 5, '#c83e2b');
      rect(ctx, -35, -27, 4, 3, '#2b4f81');
    } else if (s.kind === 'delicate_arch') {
      // DELICATE ARCH — Utah's Iconic 52-ft Freestanding Asymmetrical Entrada Arch + Sloping Slickrock Bowl + Tiny Silhouetted Hikers!
      fillPoly(ctx, [[-44, 19], [-24, 9], [34, 10], [45, 20], [-36, 22]], '#c9623b');
      fillPoly(ctx, [[-34, 16], [-18, 10], [28, 11], [34, 17], [-28, 19]], '#f5b27a');
      fillPoly(ctx, [[-26, 14], [-14, 11], [22, 12], [24, 15], [-20, 16]], '#ffe2a8');
      drawCurvedArch(ctx, {
        xL: -32, xR: 28, baseY: 14, peakY: -44,
        legL: 15, legR: 10, crownThick: 12,
        skewX: 2, depthX: 8, depthY: -4,
        colFront: '#e06c3a', colTop: '#ffd699', colMid: '#bf4b32', colDeep: '#6b2238',
        shadowOffX: 13, shadowOffY: 7,
      });
      // Characteristic flared sandstone foot pedestal on left leg
      strokeOutlinePoly(ctx, [[-37, 15], [-32, 4], [-22, 6], [-20, 16]], '#cf5c2e', P.outline);
      rect(ctx, -33, 9, 5, 5, '#ffd096');
      // Two tiny silhouetted hikers admiring Delicate Arch from the slickrock bowl for instant epic scale!
      rect(ctx, -4, 11, 2, 5, '#2b162d');
      rect(ctx, -4, 9, 2, 2, '#f0b429');
      rect(ctx, 2, 12, 2, 4, '#2b162d');
      rect(ctx, 2, 10, 2, 2, '#3b9ab0');
    } else if (s.kind === 'landscape_arch') {
      // LANDSCAPE ARCH — North America's Longest 306-ft Ultra-Slender Ribbon Arch + Viewing Trail Hikers!
      strokeOutlinePoly(ctx, [[-52, 15], [-49, -16], [-35, -24], [-31, 15]], '#b8492e', P.outline);
      strokeOutlinePoly(ctx, [[31, 15], [35, -22], [49, -14], [52, 15]], '#8f3038', P.outline);
      drawCurvedArch(ctx, {
        xL: -48, xR: 48, baseY: 14, peakY: -35,
        legL: 13, legR: 13, crownThick: 6,
        skewX: 0, depthX: 6, depthY: -4,
        colFront: '#e07240', colTop: '#ffe0a8', colMid: '#bf4d30', colDeep: '#6b2238',
        shadowOffX: 10, shadowOffY: 8,
      });
      // Tiny desert sagebrush & silhouetted canyon hikers standing far below the colossal 306-ft span!
      rect(ctx, -18, 13, 8, 4, '#4c8f58');
      rect(ctx, -16, 11, 5, 2, '#8ed669');
      rect(ctx, 12, 14, 7, 3, '#4c8f58');
      rect(ctx, -2, 11, 2, 4, '#2b162d');
      rect(ctx, -2, 9, 2, 2, '#e63946');
    } else if (s.kind === 'double_arch') {
      // DOUBLE ARCH — Twin Soaring 112-ft Intersecting Cathedral Arches (Open Air Under BOTH Spans!)
      // Back secondary soaring sandstone arch angling to the right
      drawCurvedArch(ctx, {
        xL: -24, xR: 46, baseY: 13, peakY: -38,
        legL: 12, legR: 11, crownThick: 11,
        skewX: 4, depthX: 7, depthY: -5,
        colFront: '#bf4c26', colTop: '#e88b5a', colMid: '#9c351a', colDeep: '#631b10',
        shadowOffX: 10, shadowOffY: 6,
      });
      // Front colossal main cathedral arch rising even higher (50px tall!)
      drawCurvedArch(ctx, {
        xL: -42, xR: 22, baseY: 16, peakY: -46,
        legL: 15, legR: 11, crownThick: 12,
        skewX: -2, depthX: 8, depthY: -5,
        colFront: '#db6436', colTop: '#fab47d', colMid: '#ba4822', colDeep: '#7a2213',
        shadowOffX: 12, shadowOffY: 8,
      });
    } else if (s.kind === 'windows_arch') {
      // THE WINDOWS (North & South Window) + Freestanding TURRET ARCH!
      // Curved cast ground shadow under the twin window ridge
      ctx.fillStyle = 'rgba(46, 16, 10, 0.28)';
      ctx.beginPath();
      ctx.ellipse(-6, 17, 42, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      const traceTwinFin = (ox, oy) => {
        ctx.beginPath();
        // Outer organic curving red sandstone fin ridge
        ctx.moveTo(-48 + ox, 14 + oy);
        ctx.bezierCurveTo(-48 + ox, -20 + oy, -30 + ox, -34 + oy, -12 + ox, -30 + oy);
        ctx.bezierCurveTo(4 + ox, -36 + oy, 26 + ox, -26 + oy, 28 + ox, 14 + oy);
        ctx.closePath();
        // Punch North Window (TRUE transparent curved arch opening!)
        ctx.moveTo(-36 + ox, 8 + oy);
        ctx.bezierCurveTo(-36 + ox, -14 + oy, -18 + ox, -14 + oy, -18 + ox, 8 + oy);
        ctx.closePath();
        // Punch South Window (TRUE transparent curved arch opening!)
        ctx.moveTo(-4 + ox, 8 + oy);
        ctx.bezierCurveTo(-4 + ox, -14 + oy, 14 + ox, -14 + oy, 14 + ox, 8 + oy);
        ctx.closePath();
      };
      // 3/4 Shaded rear rock depth
      ctx.save();
      traceTwinFin(7, -5);
      ctx.fillStyle = '#7a2414';
      ctx.fill('evenodd');
      ctx.strokeStyle = '#3b160c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      // Front sunlit Entrada sandstone fin with TWO transparent open windows!
      ctx.save();
      traceTwinFin(0, 0);
      ctx.fillStyle = '#d45e32';
      ctx.fill('evenodd');
      ctx.save();
      ctx.clip('evenodd');
      rect(ctx, -50, -36, 80, 10, '#f5aa76');
      for (let sy = -22; sy < 14; sy += 7) rect(ctx, -50, sy, 80, 2, 'rgba(122, 34, 16, 0.36)');
      ctx.restore();
      traceTwinFin(0, 0);
      ctx.strokeStyle = '#3b160c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Freestanding sculpted TURRET ARCH (tall spire + cute miniature open arch!) right beside the Windows!
      drawCurvedArch(ctx, {
        xL: 26, xR: 50, baseY: 16, peakY: -12,
        legL: 7, legR: 6, crownThick: 6,
        depthX: 5, depthY: -3,
        colFront: '#de6b3c', colTop: '#f7b27a', colDeep: '#7d2414',
      });
      // Tall iconic turret spire crowning Turret Arch!
      strokeOutlinePoly(ctx, [[30, -10], [34, -36], [42, -34], [43, -10]], '#d45f32', '#3b160c');
      rect(ctx, 34, -32, 3, 20, '#f7b27a');
    } else if (s.kind === 'balanced_rock') {
      // BALANCED ROCK — Dramatic 128-ft Overhanging Stratified Boulder on Pinched Pedestal!
      ctx.fillStyle = 'rgba(46, 16, 10, 0.30)';
      ctx.beginPath();
      ctx.ellipse(6, 16, 36, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Eroded conical red talus base mound
      strokeOutlinePoly(ctx, [[-34, 15], [-16, -2], [16, -2], [34, 15]], '#b54624', '#3b160c');
      fillPoly(ctx, [[-26, 12], [-12, 0], [8, 0], [18, 12]], '#d96b3d');
      // Dramatically NARROW pinched Dewey Bridge mudstone neck!
      strokeOutlinePoly(ctx, [[-9, 1], [-7, -14], [7, -14], [9, 1]], '#c44f28', '#3b160c');
      rect(ctx, -6, -12, 4, 11, '#eb8c5b');
      // Colossal organic overhanging 3,600-ton Slick Rock cap boulder!
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-12, -12);
      ctx.bezierCurveTo(-28, -14, -30, -36, -12, -46);
      ctx.bezierCurveTo(6, -52, 28, -42, 26, -24);
      ctx.bezierCurveTo(25, -14, 14, -10, 10, -12);
      ctx.closePath();
      ctx.fillStyle = '#d96638';
      ctx.fill();
      ctx.save();
      ctx.clip();
      // Sunlit NW boulder crown + shaded SE under-overhang + sedimentary rock stripes!
      fillPoly(ctx, [[-28, -48], [16, -52], [12, -34], [-28, -28]], '#f7b37e');
      fillPoly(ctx, [[10, -44], [30, -34], [28, -8], [4, -10]], '#8c2b17');
      rect(ctx, -28, -32, 56, 3, 'rgba(130, 38, 18, 0.42)');
      rect(ctx, -28, -22, 56, 3, 'rgba(110, 30, 14, 0.45)');
      rect(ctx, -26, -15, 52, 4, 'rgba(59, 20, 10, 0.40)');
      ctx.restore();
      ctx.strokeStyle = '#3b160c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    } else if (s.kind === 'double_o_arch') {
      // DOUBLE O ARCH (Stacked Figure-8 Transparent Twin Arches) + DARK ANGEL Spire!
      ctx.fillStyle = 'rgba(46, 16, 10, 0.28)';
      ctx.beginPath();
      ctx.ellipse(2, 16, 32, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      const traceDoubleO = (ox, oy) => {
        ctx.beginPath();
        ctx.moveTo(-34 + ox, 14 + oy);
        ctx.bezierCurveTo(-36 + ox, -22 + oy, -18 + ox, -42 + oy, 0 + ox, -42 + oy);
        ctx.bezierCurveTo(20 + ox, -42 + oy, 32 + ox, -20 + oy, 30 + ox, 14 + oy);
        ctx.closePath();
        // Upper giant O opening (transparent!)
        ctx.moveTo(16 + ox, -20 + oy);
        ctx.ellipse(0 + ox, -20 + oy, 16, 11, 0, 0, Math.PI * 2);
        // Lower smaller O opening (transparent!)
        ctx.moveTo(10 + ox, 3 + oy);
        ctx.ellipse(0 + ox, 3 + oy, 10, 7, 0, 0, Math.PI * 2);
      };
      ctx.save();
      traceDoubleO(7, -5);
      ctx.fillStyle = '#752214';
      ctx.fill('evenodd');
      ctx.strokeStyle = '#3b160c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      ctx.save();
      traceDoubleO(0, 0);
      ctx.fillStyle = '#d45d32';
      ctx.fill('evenodd');
      ctx.save();
      ctx.clip('evenodd');
      rect(ctx, -36, -44, 70, 10, '#f7b27a');
      for (let sy = -30; sy < 14; sy += 7) rect(ctx, -36, sy, 70, 2, 'rgba(115, 32, 15, 0.36)');
      ctx.restore();
      traceDoubleO(0, 0);
      ctx.strokeStyle = '#3b160c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      // Iconic tall dark sandstone Dark Angel pinnacle rising sentinel on left!
      strokeOutlinePoly(ctx, [[-44, 14], [-40, -34], [-34, -36], [-32, 14]], '#6e281a', '#2b1008');
      rect(ctx, -40, -32, 3, 42, '#a8472a');
    } else if (s.kind === 'fin_maze') {
      // PARK AVENUE & FIERY FURNACE — Dramatic Staggered Jagged 3/4 Sandstone Monoliths & Narrow Slot Canyons!
      const fins = id === 'fiery-furnace-trail'
        ? [[-42, -26, 12, 40, '#c43e1e', '#f5955d'], [-26, -38, 13, 52, '#db5428', '#fab27a'], [-8, -32, 14, 46, '#ba391c', '#eb844e'], [11, -40, 13, 54, '#d94f26', '#f7a66d'], [29, -24, 12, 38, '#a63318', '#de7040']]
        : [[-40, -32, 18, 46, '#c7522b', '#f29e68'], [-14, -44, 22, 58, '#d96336', '#fab882'], [18, -30, 20, 44, '#b84624', '#e88250']];
      ctx.fillStyle = 'rgba(46, 16, 10, 0.28)';
      ctx.fillRect(-40, 12, 86, 8);
      fins.forEach(([fx, fy, fw, fh, col, hi]) => {
        strokeOutlinePoly(ctx, [[fx + fw, fy + 3], [fx + fw + 6, fy - 2], [fx + fw + 6, fy + fh - 3], [fx + fw, fy + fh]], shadeHex(col, -38), '#3b160c');
        strokeOutlinePoly(ctx, [[fx, fy + fh], [fx + 2, fy + 4], [fx + fw * 0.5, fy], [fx + fw, fy + 3], [fx + fw, fy + fh]], col, '#3b160c');
        rect(ctx, fx + 3, fy + 4, Math.max(3, Math.round(fw * 0.36)), fh - 6, hi);
        for (let sy = fy + 10; sy < fy + fh - 4; sy += 8) rect(ctx, fx + 2, sy, fw - 4, 2, 'rgba(92, 24, 12, 0.32)');
      });
    } else if (id === 'courthouse-towers-viewpoint') {
      // COURTHOUSE TOWERS — Sculpted THREE GOSSIPS (3 leaning sandstone heads) + THE ORGAN monolith!
      ctx.fillStyle = 'rgba(46, 16, 10, 0.26)';
      ctx.fillRect(-38, 12, 78, 7);
      // Three Gossips leaning together on left
      [[-34, -26, 10, 40], [-22, -32, 11, 46], [-10, -24, 10, 38]].forEach(([gx, gy, gw, gh]) => {
        strokeOutlinePoly(ctx, [[gx, gy + gh], [gx + 1, gy + 6], [gx + gw * 0.5, gy], [gx + gw, gy + 5], [gx + gw - 1, gy + gh]], '#d45e32', '#3b160c');
        rect(ctx, gx + 2, gy + 5, 3, gh - 8, '#f7b27a');
      });
      // Towering Organ monolith on right
      strokeOutlinePoly(ctx, [[28, -38], [35, -43], [35, 9], [28, 14]], '#7a2515', '#3b160c');
      outlineRect(ctx, 8, -38, 21, 52, '#c9542b', '#3b160c');
      rect(ctx, 10, -36, 7, 48, '#f5a874');
      for (let sy = -28; sy < 10; sy += 8) rect(ctx, 10, sy, 17, 2, 'rgba(110, 30, 14, 0.35)');
    } else if (id === 'petrified-dunes-viewpoint') {
      // PETRIFIED DUNES — Sweeping Undulating Frozen Golden-Orange Jurassic Sandstone Dune Waves!
      ctx.fillStyle = 'rgba(46, 16, 10, 0.22)';
      ctx.fillRect(-40, 11, 82, 7);
      strokeOutlinePoly(ctx, [[-42, 14], [-26, -14], [-4, -4], [18, -22], [42, 14]], '#d97642', '#3b160c');
      fillPoly(ctx, [[-34, 10], [-24, -11], [-8, -2], [16, -19], [30, 10]], '#f2aa72');
      strokeOutlinePoly(ctx, [[-34, 14], [-14, -6], [6, 2], [28, -10], [40, 14]], '#cc6234', '#3b160c');
      fillPoly(ctx, [[-24, 11], [-12, -3], [4, 4], [24, -7], [30, 11]], '#eb9560');
    } else if (id === 'panorama-point-arches') {
      // PANORAMA POINT — High Red-Rock Overlook Rim + Wooden Rail + Brass Telescope!
      ctx.fillStyle = 'rgba(46, 16, 10, 0.26)';
      ctx.fillRect(-30, 12, 64, 7);
      strokeOutlinePoly(ctx, [[-32, 14], [-26, -4], [26, -4], [32, 14]], '#cc5d32', '#3b160c');
      fillPoly(ctx, [[-26, -4], [26, -4], [22, 4], [-22, 4]], '#f0a672');
      // Wooden overlook railing & brass viewfinder telescope
      for (let rx = -22; rx <= 22; rx += 11) rect(ctx, rx, -13, 2, 10, '#5c311b');
      rect(ctx, -23, -13, 48, 2, '#9c6234');
      rect(ctx, -2, -20, 3, 12, '#473e37');
      rect(ctx, -6, -22, 12, 4, '#f0b429');
    } else if (id === 'corona-arch-potash-rd') {
      // CORONA ARCH — Massive 140-ft Sweeping Freestanding Crimson Rainbow Arch!
      drawCurvedArch(ctx, {
        xL: -42, xR: 42, baseY: 14, peakY: -40,
        legL: 13, legR: 12, crownThick: 11,
        depthX: 8, depthY: -5,
        colFront: '#d95b2e', colTop: '#fab07a', colMid: '#b5431e', colDeep: '#752214',
        shadowOffX: 12, shadowOffY: 7,
      });
    } else if (id === 'grandstaff-canyon-trail') {
      // MORNING GLORY NATURAL BRIDGE — Graceful Sandstone Arch Spanning Over Sparkling Creek & Cottonwoods!
      rect(ctx, -24, 9, 48, 8, '#3b9ab0');
      rect(ctx, -18, 11, 32, 3, '#c4f4ff');
      drawCurvedArch(ctx, {
        xL: -40, xR: 40, baseY: 14, peakY: -34,
        legL: 13, legR: 13, crownThick: 10,
        depthX: 7, depthY: -4,
        colFront: '#d6693a', colTop: '#f5b27e', colMid: '#b84c24', colDeep: '#782616',
        shadowOffX: 10, shadowOffY: 6,
      });
      drawCottonwoodTree(ctx, -34, 10, 0.55);
      drawCottonwoodTree(ctx, 34, 10, 0.55);
    } else if (id === 'tower-arch-klondike-bluffs') {
      // TOWER ARCH — Remote Curved Sandstone Arch Flanked by Its Iconic Tall Vertical Tower Spire!
      strokeOutlinePoly(ctx, [[-44, 15], [-40, -40], [-30, -38], [-28, 15]], '#c44d27', '#3b160c');
      rect(ctx, -39, -36, 4, 48, '#f5a874');
      drawCurvedArch(ctx, {
        xL: -26, xR: 40, baseY: 15, peakY: -32,
        legL: 12, legR: 12, crownThick: 10,
        depthX: 7, depthY: -4,
        colFront: '#d96336', colTop: '#f7b27a', colMid: '#b84824', colDeep: '#752314',
        shadowOffX: 10, shadowOffY: 7,
      });
    } else if (id === 'skyline-arch-trail') {
      // SKYLINE ARCH — High Sweeping Sky-Ridge Arch Above Its Famous 1940 Fallen Talus Slabs!
      drawCurvedArch(ctx, {
        xL: -38, xR: 38, baseY: 14, peakY: -38,
        legL: 13, legR: 13, crownThick: 10,
        depthX: 7, depthY: -5,
        colFront: '#d45e32', colTop: '#f7b07c', colMid: '#b54520', colDeep: '#752214',
        shadowOffX: 11, shadowOffY: 7,
      });
      // Famous 1940 fallen sandstone boulders resting right below the arch!
      strokeOutlinePoly(ctx, [[-12, 15], [-6, 7], [6, 9], [10, 15]], '#b84824', '#3b160c');
      rect(ctx, -6, 9, 8, 3, '#eb8e5c');
    } else if (s.kind === 'sand_arch') {
      // SAND DUNE ARCH & BROKEN ARCH — Cool Shaded Sandstone Slot Fins Arching Over Bright Soft Sand!
      fillPoly(ctx, [[-28, 15], [-18, 8], [22, 8], [30, 15]], '#f5dfb3'); // bright beach-like desert sand floor!
      drawCurvedArch(ctx, {
        xL: -36, xR: 36, baseY: 14, peakY: -32,
        legL: 13, legR: 13, crownThick: 10,
        depthX: 7, depthY: -4,
        colFront: '#de6f3e', colTop: '#fab884', colMid: '#bf5028', colDeep: '#7d2816',
        shadowOffX: 10, shadowOffY: 6,
      });
    } else if (id === 'wall-street-climbing') {
      // WALL STREET ROCK CLIMBING — Sheer 3/4 Wingate sandstone crag with vertical cracks + 2 tiny colorful climbers!
      strokeOutlinePoly(ctx, [[20, -28], [28, -33], [28, 6], [20, 12]], '#7a2515', P.outline);
      outlineRect(ctx, -26, -28, 46, 40, '#c7522c', P.outline);
      rect(ctx, -24, -26, 18, 36, '#e88250');
      rect(ctx, -6, -24, 2, 32, '#54180e');
      rect(ctx, 7, -22, 2, 30, '#54180e');
      rect(ctx, -5, -16, 1, 24, '#f7e58c');
      rect(ctx, -8, -14, 5, 5, '#2f8f9d');
      rect(ctx, -7, -17, 3, 3, '#f0b429');
      rect(ctx, 5, -4, 5, 5, '#e63946');
      rect(ctx, 6, -7, 3, 3, '#ffffff');
    } else if (id === 'poison-spider-dino-tracks' || id === 'birthing-rock-panel') {
      strokeOutlinePoly(ctx, [[-24, 12], [-22, -16], [0, -24], [22, -14], [26, 12]], '#8c3920', P.outline);
      fillPoly(ctx, [[-20, -14], [0, -21], [16, -14], [14, 8], [-18, 8]], '#592518');
      fillPoly(ctx, [[-18, -17], [0, -22], [18, -15], [14, -12], [-14, -12]], '#d97848');
      rect(ctx, -12, -8, 6, 2, '#f5e2ba');
      rect(ctx, -10, -6, 2, 5, '#f5e2ba');
      rect(ctx, -6, -6, 2, 5, '#f5e2ba');
      rect(ctx, 4, -9, 6, 2, '#f5e2ba');
      rect(ctx, 6, -7, 2, 6, '#f5e2ba');
      rect(ctx, 2, -4, 2, 4, '#f5e2ba');
      rect(ctx, 10, -4, 2, 4, '#f5e2ba');
    } else if (id === 'wolfe-ranch-delicate-arch-trail') {
      // WOLFE RANCH — Historic 1898 weathered pioneer log cabin & split-rail fence!
      strokeOutlinePoly(ctx, [[18, -10], [25, -15], [25, 6], [18, 11]], '#5c3419', P.outline);
      strokeOutlinePoly(ctx, [[21, -9], [28, -14], [21, -24], [14, -19]], '#3b2010', P.outline);
      outlineRect(ctx, -22, -10, 40, 21, '#8f5932', P.outline);
      for (let ly = -7; ly < 9; ly += 4) rect(ctx, -20, ly, 36, 1, '#5c311b');
      strokeOutlinePoly(ctx, [[-25, -9], [21, -9], [14, -20], [-18, -20]], '#633a1d', P.outline);
      outlineRect(ctx, -6, -2, 10, 12, '#3b1f12', P.outline);
      rect(ctx, -24, 11, 48, 2, '#9c6234');
    } else if (id === 'pipe-dream-trail') {
      // PIPE DREAM TRAIL — Narrow cliff-hugging red-rock bench-cut singletrack with stacked rock garden & MTB!
      strokeOutlinePoly(ctx, [[-34, 14], [-28, -22], [-10, -28], [-6, 14]], '#b84824', '#3b160c');
      fillPoly(ctx, [[-30, -20], [-14, -25], [-12, 10], [-30, 10]], '#e88250');
      // Narrow cliffside bench shelf & sage-green singletrack ribbon!
      strokeOutlinePoly(ctx, [[-14, 14], [-8, -2], [32, 4], [30, 14]], '#d98a58', '#3b160c');
      rect(ctx, -6, 3, 30, 3, '#9be884');
      // Technical mountain bike poised right on the singletrack!
      outlineRect(ctx, -2, -5, 6, 6, '#26272b', P.outline);
      outlineRect(ctx, 12, -4, 6, 6, '#26272b', P.outline);
      rect(ctx, 1, -7, 14, 2, '#f0b429');
      rect(ctx, 10, -11, 2, 6, '#e63946');
    } else if (id === 'hidden-valley-trail') {
      // HIDDEN VALLEY — Secluded perched red-rock hanging canyon framed by twin sheer rim walls + petroglyph rock!
      fillPoly(ctx, [[-30, 14], [30, 14], [24, 2], [-24, 2]], '#edd19f'); // sandy hanging valley floor!
      // Left & Right sheer layered red-rock rim walls framing the hanging canyon!
      strokeOutlinePoly(ctx, [[-36, 14], [-34, -26], [-14, -30], [-10, 12]], '#c9542b', '#3b160c');
      rect(ctx, -31, -24, 7, 34, '#f29e68');
      strokeOutlinePoly(ctx, [[12, 12], [16, -24], [34, -22], [36, 14]], '#b54624', '#3b160c');
      rect(ctx, 17, -21, 6, 30, '#e67d4c');
      // Winding cream footpath & tiny petroglyph boulder inside the valley!
      rect(ctx, -4, 3, 8, 10, '#fff3cf');
      rect(ctx, -18, 5, 10, 7, '#592518');
      rect(ctx, -16, 7, 4, 2, '#f5e2ba');
      rect(ctx, 8, 4, 6, 5, '#6a8251'); // valley sagebrush
    } else if (id === 'slickrock-bike-trail' || id === 'moab-brands-bar-m' || id === 'kane-creek-amasa-back') {
      strokeOutlinePoly(ctx, [[-30, 12], [-18, -10], [8, -18], [30, -4], [28, 12]], '#d96c3a', P.outline);
      fillPoly(ctx, [[-18, -8], [8, -16], [24, -4], [-10, 4]], '#f29f68');
      for (let dx = -16; dx <= 16; dx += 8) rect(ctx, dx, -3 - Math.round(Math.sin(dx * 0.1) * 4), 5, 2, '#fffaf0');
      outlineRect(ctx, -10, 1, 6, 6, '#26272b', P.outline);
      outlineRect(ctx, 4, 1, 6, 6, '#26272b', P.outline);
      rect(ctx, -7, -1, 14, 2, '#f0b429');
      rect(ctx, 2, -5, 2, 6, '#e63946');
    } else if (id === 'kens-lake-reservoir') {
      strokeOutlinePoly(ctx, [[16, -12], [23, -17], [23, 5], [16, 10]], '#63371b', P.outline);
      outlineRect(ctx, -22, -12, 38, 22, '#8f5932', P.outline);
      rect(ctx, -19, -9, 32, 16, '#c48f5a');
      outlineRect(ctx, -25, -20, 45, 9, '#3d7a47', P.outline);
      rect(ctx, -22, -18, 39, 3, '#68b35e');
      outlineRect(ctx, -24, 6, 18, 6, '#f2c14e', P.outline);
      outlineRect(ctx, 2, 7, 18, 6, '#e63946', P.outline);
    } else if (id === 'swanny-city-park') {
      strokeOutlinePoly(ctx, [[16, -12], [23, -17], [23, 6], [16, 11]], '#63371b', P.outline);
      outlineRect(ctx, -20, -12, 36, 23, '#cfa06e', P.outline);
      outlineRect(ctx, -24, -22, 44, 11, '#8c3c27', P.outline);
      rect(ctx, -21, -20, 38, 3, '#c45b3e');
      rect(ctx, -14, -8, 24, 12, '#78ab4e');
      strokeOutlinePoly(ctx, [[15, 11], [28, 11], [28, -2], [22, 6]], '#cfd8de', P.outline);
    } else if (id === 'lions-park-riverway') {
      strokeOutlinePoly(ctx, [[18, -12], [25, -17], [25, 5], [18, 10]], '#8c4c2e', P.outline);
      outlineRect(ctx, -22, -12, 40, 22, '#c97b52', P.outline);
      outlineRect(ctx, -25, -21, 46, 10, '#3d7a47', P.outline);
      rect(ctx, -22, -19, 40, 3, '#68b35e');
      rect(ctx, -16, 4, 28, 7, '#3b9ab0');
      rect(ctx, -12, 6, 14, 2, '#d4f7ff');
    } else if (s.kind === 'campground') {
      outlineRect(ctx, -28, -6, 22, 16, '#e89d3c', P.outline);
      fillPoly(ctx, [[-6, -6], [-1, -10], [-1, 6], [-6, 10]], '#b57122');
      rect(ctx, -20, 1, 6, 9, '#4b2718');
      outlineRect(ctx, 4, -8, 22, 18, '#4d8a4b', P.outline);
      fillPoly(ctx, [[26, -8], [31, -12], [31, 6], [26, 10]], '#2f5c2e');
      rect(ctx, 12, 0, 6, 10, '#2a4728');
      rect(ctx, -4, 8, 8, 4, '#5c311b');
      rect(ctx, -2, 3, 4, 6, '#f28b30');
      rect(ctx, -1, 5, 2, 3, '#ffe57a');
    } else if (id === 'hells-revenge-trail') {
      // HELL'S REVENGE 4x4 TRAIL — Sculpted curved Navajo sandstone fin + painted golden trail dashes + lifted crimson Moab Jeep Wrangler!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.30)';
      ctx.fillRect(-34, 11, 70, 8);
      strokeOutlinePoly(ctx, [[-36, 14], [-24, -14], [2, -26], [28, -10], [34, 14]], '#c9522e', P.outline);
      fillPoly(ctx, [[-26, -11], [2, -23], [22, -10], [8, 4], [-22, 6]], '#f29e68');
      fillPoly(ctx, [[-22, -10], [2, -22], [14, -14], [-10, -4]], '#ffdba0');
      fillPoly(ctx, [[12, -10], [28, -10], [32, 12], [8, 12]], '#7d2838');
      // Painted Moab golden-amber 4x4 slickrock dashes scaling the fin!
      for (let i = 0; i < 4; i++) {
        rect(ctx, -24 + i * 11, 6 - i * 5, 6, 2, '#ffd166');
      }
      // Lifted 16-bit crimson Moab 4x4 Jeep Wrangler crawling right up the slickrock crest!
      outlineRect(ctx, -14, -14, 24, 11, '#d93848', P.outline);
      rect(ctx, -12, -12, 20, 3, '#ff737d');
      rect(ctx, -10, -20, 14, 7, '#2d1c30'); // black roll cage!
      rect(ctx, -8, -18, 10, 5, '#8ad2eb');  // windshield glint
      rect(ctx, 10, -13, 3, 7, '#241e26');   // rear spare tire!
      rect(ctx, -14, -11, 2, 3, '#fff5a8');  // glowing KC headlights!
      outlineRect(ctx, -13, -5, 8, 8, '#241e26', P.outline);
      rect(ctx, -11, -3, 4, 4, '#8c949e');
      outlineRect(ctx, 3, -5, 8, 8, '#241e26', P.outline);
      rect(ctx, 5, -3, 4, 4, '#8c949e');
    } else if (id === 'hells-gate-hot-tub') {
      // HELL'S GATE & DEVIL'S HOT TUB — Towering crimson V-notch sandstone chute + twin black tire stripes + concave Hot Tub bowl!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.30)';
      ctx.fillRect(-38, 11, 78, 8);
      // Left & Right sheer V-notch fins of Hell's Gate!
      strokeOutlinePoly(ctx, [[-38, 14], [-34, -30], [-14, -36], [-6, 14]], '#c94c2c', P.outline);
      rect(ctx, -32, -28, 7, 38, '#f5a874');
      strokeOutlinePoly(ctx, [[4, 14], [12, -34], [32, -28], [36, 14]], '#a8392c', P.outline);
      rect(ctx, 13, -28, 6, 36, '#e67d4c');
      // Steep central V-notch chute + twin dark rubber tire tracks!
      strokeOutlinePoly(ctx, [[-10, 14], [-5, -18], [7, -18], [10, 14]], '#d97648', P.outline);
      rect(ctx, -3, -15, 2, 27, '#3a2234');
      rect(ctx, 2, -15, 2, 27, '#3a2234');
      // Sculpted Devil's Hot Tub concave slickrock bowl in foreground!
      ctx.fillStyle = '#ffe0a8';
      ctx.beginPath();
      ctx.ellipse(-20, 10, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#542138';
      ctx.beginPath();
      ctx.ellipse(-19, 11, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'abyss-overlook-hells-revenge') {
      // ABYSS & COLORADO RIVER OVERLOOK — Dramatic sheer sandstone promontory overhanging cool plum canyon abyss!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.36)';
      ctx.fillRect(-34, 6, 70, 12);
      strokeOutlinePoly(ctx, [[-34, 14], [-32, -12], [28, -14], [34, 14]], '#8f3038', P.outline);
      strokeOutlinePoly(ctx, [[-36, -12], [-24, -22], [24, -22], [32, -12]], '#e88b56', P.outline);
      fillPoly(ctx, [[-30, -14], [-22, -20], [18, -20], [24, -14]], '#ffe0a8');
      // Overlook wooden safety rail, stacked cairn & brass binoculars!
      for (let rx = -22; rx <= 18; rx += 10) rect(ctx, rx, -28, 2, 9, '#5c311b');
      rect(ctx, -23, -28, 44, 2, '#9c6234');
      rect(ctx, -2, -33, 3, 12, '#473e37');
      rect(ctx, -6, -35, 11, 4, '#f0b429');
      rect(ctx, 20, -24, 6, 3, '#7a301a');
      rect(ctx, 21, -27, 4, 3, '#d96b38');
    } else if (id === 'fins-and-things-trail') {
      // FINS & THINGS 4x4 & SAND FLATS CAMP — Staggered dinosaur-back Navajo fins + teal 4x4 + cozy sandstone camper tent!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.28)';
      ctx.fillRect(-36, 11, 74, 8);
      // Staggered rolling Navajo dinosaur-back fins
      strokeOutlinePoly(ctx, [[-36, 14], [-24, -22], [-6, -12], [-2, 14]], '#cc5632', P.outline);
      fillPoly(ctx, [[-26, -18], [-22, -20], [-10, -10], [-14, 8]], '#f7b27a');
      strokeOutlinePoly(ctx, [[-6, 14], [8, -28], [28, -14], [34, 14]], '#d96638', P.outline);
      fillPoly(ctx, [[4, -24], [10, -26], [22, -12], [10, 8]], '#ffe0a8');
      // Cozy red-rock camper tent tucked beneath fin + teal 4x4 crawler!
      outlineRect(ctx, -32, 2, 16, 11, '#e63946', P.outline);
      rect(ctx, -26, 6, 5, 7, '#3b1f12');
      outlineRect(ctx, 2, 0, 20, 9, '#2a9d8f', P.outline);
      rect(ctx, 5, -5, 11, 5, '#8ad2eb');
      outlineRect(ctx, 3, 6, 6, 6, '#241e26', P.outline);
      outlineRect(ctx, 15, 6, 6, 6, '#241e26', P.outline);
    } else if (s.kind === 'spring' || id === 'matrimony-spring-ut128') {
      // MATRIMONY SPRING (UGRC SpringsNHDHighRes) — Red-rock cliff wall with silver artesian spout pouring crystal water into mossy stone basin!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.28)';
      ctx.fillRect(-30, 10, 62, 7);
      strokeOutlinePoly(ctx, [[18, -24], [25, -29], [25, 4], [18, 9]], '#6e2636', P.outline);
      strokeOutlinePoly(ctx, [[-26, 8], [-24, -24], [20, -24], [22, 8]], '#c95334', P.outline);
      rect(ctx, -22, -22, 40, 5, '#f7b27a');
      // Lush hanging maidenhair moss & silver artesian cliff spout!
      rect(ctx, -14, -14, 24, 8, '#3b8c52');
      rect(ctx, -10, -16, 16, 4, '#8ed669');
      outlineRect(ctx, -4, -10, 12, 4, '#cfd8de', P.outline);
      // Gleaming crystal water arc pouring into stone trough + traveler's blue water jug!
      rect(ctx, 4, -6, 5, 13, '#47c9d4');
      rect(ctx, 5, -6, 2, 12, '#f5feff');
      outlineRect(ctx, -14, 4, 34, 10, '#857d72', P.outline);
      rect(ctx, -11, 6, 28, 5, '#53d1d9');
      rect(ctx, -7, 7, 14, 2, '#f5feff');
      outlineRect(ctx, -22, 2, 8, 10, '#3b9cff', P.outline); // traveler's water jug!
      rect(ctx, -20, 0, 4, 3, '#ffffff');
    } else if (id === 'porcupine-rim-trail') {
      // PORCUPINE RIM — Sheer 1,000-ft Castle Valley rim overhang + green Whole Enchilada singletrack + technical MTB!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.34)';
      ctx.fillRect(-34, 8, 70, 10);
      strokeOutlinePoly(ctx, [[-34, 14], [-30, -14], [14, -20], [32, -8], [34, 14]], '#c95232', P.outline);
      fillPoly(ctx, [[-28, -12], [12, -18], [26, -8], [-20, -2]], '#f7b27a');
      rect(ctx, -22, -10, 38, 3, '#9be884'); // Whole Enchilada singletrack!
      outlineRect(ctx, -10, -18, 6, 6, '#241e26', P.outline);
      outlineRect(ctx, 4, -17, 6, 6, '#241e26', P.outline);
      rect(ctx, -7, -20, 14, 2, '#f0b429');
      rect(ctx, 2, -24, 2, 6, '#e63946');
    } else if (id === 'pritchett-canyon-trail') {
      // PRITCHETT CANYON 4x4 & ARCH — Stepped canyon rock obstacles + secluded red-rock Pritchett Arch + crawler rig!
      drawCurvedArch(ctx, {
        xL: -34, xR: 34, baseY: 12, peakY: -34,
        legL: 11, legR: 11, crownThick: 9,
        depthX: 6, depthY: -4,
        colFront: '#cf5630', colTop: '#f7b27a', colMid: '#ad3e28', colDeep: '#6b2238',
        shadowOffX: 9, shadowOffY: 6,
      });
      // Built orange 4x4 rock-crawler scaling the canyon boulder step below!
      outlineRect(ctx, -10, 2, 18, 8, '#ff9f43', P.outline);
      rect(ctx, -6, -3, 10, 5, '#8ad2eb');
      outlineRect(ctx, -10, 8, 6, 6, '#241e26', P.outline);
      outlineRect(ctx, 2, 8, 6, 6, '#241e26', P.outline);
    } else if (s.kind === 'boat_ramp') {
      // UGRC COLORADO RIVER BOAT RAMP (Take Out Beach / Moab Bridge) — Concrete launch ramp, crystal turquoise water & bright yellow raft!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.24)';
      ctx.fillRect(-32, 10, 66, 7);
      // Sparkling crystal *Sea of Stars* river cove
      outlineRect(ctx, -32, -2, 64, 16, '#2b95b3', P.outline);
      rect(ctx, -28, 0, 56, 8, '#53d1d9');
      rect(ctx, -20, 3, 24, 2, '#f5feff');
      // Warm sandy beach & beveled concrete boat ramp sloping into water!
      strokeOutlinePoly(ctx, [[-32, -2], [-24, -18], [26, -18], [32, -2]], '#ebd09e', P.outline);
      strokeOutlinePoly(ctx, [[-12, 6], [-8, -18], [10, -18], [14, 6]], '#b8b2a8', P.outline);
      for (let ry = -14; ry <= 2; ry += 5) rect(ctx, -7, ry, 16, 1, '#7a736c');
      // Vibrant yellow 16-bit Colorado River whitewater raft + crossed blue oars!
      outlineRect(ctx, -26, -12, 18, 11, '#ffd166', P.outline);
      rect(ctx, -23, -9, 12, 5, '#3b5875');
      rect(ctx, -24, -14, 14, 2, '#2d7fb8'); // oar!
      // Timber river-access signboard
      outlineRect(ctx, 16, -24, 14, 10, '#8f542e', P.outline);
      rect(ctx, 18, -22, 10, 6, '#f6e6c2');
      rect(ctx, 22, -14, 3, 8, '#4d2b16');
    } else if (id === 'moonflower-canyon') {
      // NATURAL MOONFLOWER CANYON ROCK-ART BOULDER & COMPACT BLM TRAILHEAD MARKER (lets the real carved DEM box canyon shine!)
      ctx.fillStyle = 'rgba(42, 18, 54, 0.26)';
      ctx.fillRect(-16, 4, 34, 6);
      // Warm dark-varnished red sandstone petroglyph boulder tucked into the canyon mouth
      strokeOutlinePoly(ctx, [[-16, 6], [-13, -9], [2, -12], [11, -5], [13, 6]], '#a63e34', P.outline);
      fillPoly(ctx, [[-12, -7], [1, -10], [8, -4], [-4, -1]], '#e88b58');
      rect(ctx, -11, -2, 16, 6, '#592334'); // dark desert-varnish petroglyph panel!
      rect(ctx, -9, -1, 3, 2, '#fff0c7');   // tiny carved spiral/bighorn figure
      rect(ctx, -8, 1, 1, 2, '#fff0c7');
      rect(ctx, -3, -1, 4, 2, '#f5d493');
      rect(ctx, 2, 0, 2, 2, '#fff0c7');
      // Compact cedar BLM canyon trail post + mini stacked cairn beside boulder
      rect(ctx, 14, -7, 3, 13, '#5c311b');
      outlineRect(ctx, 11, -11, 9, 5, '#e8cfa0', P.outline);
      rect(ctx, 13, -9, 5, 1, '#5c311b');
      rect(ctx, -18, 3, 5, 3, '#7a301a');
      rect(ctx, -17, 1, 3, 2, '#d96b38');
    } else if (s.kind === 'waterfall') {
      // SCULPTED 3-TIER *SEA OF STARS* DESERT WATERFALL AMPHITHEATER (Mill Creek Falls & Moonflower Canyon!)
      ctx.fillStyle = 'rgba(42, 18, 54, 0.28)';
      ctx.fillRect(-32, 10, 66, 8);
      // Layered red-rock canyon walls framing the cascade
      strokeOutlinePoly(ctx, [[22, -26], [30, -31], [30, 2], [22, 8]], '#6e2636', P.outline);
      strokeOutlinePoly(ctx, [[-30, 6], [-28, -26], [24, -26], [26, 6]], '#c95334', P.outline);
      rect(ctx, -26, -24, 48, 5, '#f7b27a'); // sunlit golden caprock lip!
      rect(ctx, -26, -14, 48, 3, '#7d2838'); // strata fracture
      // Cool royal-plum shadowed wet cavern behind the waterfall!
      rect(ctx, -12, -22, 24, 26, '#401c38');
      // Gleaming crystal aqua-mint waterfall curtain + pure white foam streaks!
      rect(ctx, -9, -22, 18, 26, '#39b8c9');
      rect(ctx, -6, -22, 12, 25, '#82f0eb');
      rect(ctx, -3, -22, 5, 24, '#f5feff');
      rect(ctx, 4, -18, 2, 18, '#e3fbff');
      // Sparkling emerald-turquoise swimming hole + foamy white splash cloud!
      outlineRect(ctx, -30, 1, 60, 14, '#247da1', P.outline);
      rect(ctx, -26, 3, 52, 8, '#47c9d4');
      rect(ctx, -16, 2, 32, 4, '#f5feff'); // frothy splash plume!
      rect(ctx, -22, 8, 16, 2, '#99f7f2');
      // Lush canyon ferns flanking the pool
      rect(ctx, -29, -4, 7, 5, '#3b8c52');
      rect(ctx, -27, -6, 4, 3, '#8be06c');
      rect(ctx, 21, -4, 7, 5, '#2b6e4c');
      rect(ctx, 22, -6, 4, 3, '#74cf63');
    } else if (s.kind === 'wetlands') {
      strokeOutlinePoly(ctx, [[19, -14], [26, -19], [26, 5], [19, 10]], '#633a1d', P.outline);
      strokeOutlinePoly(ctx, [[22, -22], [29, -27], [29, -18], [22, -13]], '#3b1c0e', P.outline);
      outlineRect(ctx, -22, -14, 42, 24, '#8f5932', P.outline);
      rect(ctx, -19, -11, 36, 18, '#b87d4b');
      rect(ctx, -19, -11, 36, 3, 'rgba(35, 14, 7, 0.26)');
      outlineRect(ctx, -24, -22, 46, 9, '#5c311b', P.outline);
      rect(ctx, -21, -20, 40, 2, '#8a4c2a');
      rect(ctx, -14, -8, 26, 10, '#4cb5c9');
      rect(ctx, -10, -5, 18, 3, '#c4eff5');
      rect(ctx, 13, 3, 4, 6, '#f7f9fc');
      rect(ctx, 15, 0, 3, 4, '#f7f9fc');
      rect(ctx, 18, 1, 3, 1, '#f0b429');
    } else if (s.kind === 'golf') {
      strokeOutlinePoly(ctx, [[17, -10], [24, -15], [24, 5], [17, 10]], shadeHex(s.wall, -36), P.outline);
      strokeOutlinePoly(ctx, [[20, -19], [27, -24], [27, -14], [20, -9]], shadeHex(s.roof, -38), P.outline);
      outlineRect(ctx, -20, -10, 38, 20, s.wall, P.outline);
      rect(ctx, -18, -8, 34, 3, 'rgba(35, 14, 7, 0.22)');
      outlineRect(ctx, -22, -19, 42, 10, s.roof, P.outline);
      rect(ctx, -18, -17, 34, 2, '#6db34f');
      rect(ctx, 16, -24, 2, 32, '#ffffff');
    } else {
      // UPGRADED MOAB BLM / NPS TIMBER TRAILHEAD KIOSK — Gabled shingled cedar roof, beveled topo map glass & stacked trail cairn!
      strokeOutlinePoly(ctx, [[17, -14], [24, -19], [24, 5], [17, 10]], '#592e28', P.outline);
      strokeOutlinePoly(ctx, [[22, -21], [29, -26], [23, -34], [16, -29]], shadeHex(s.roof, -36), P.outline);
      outlineRect(ctx, -20, -14, 38, 24, '#8f542e', P.outline);
      rect(ctx, -16, -10, 30, 15, '#f6e6c2');
      rect(ctx, -16, -10, 30, 2, 'rgba(42, 18, 54, 0.22)');
      // Detailed miniature Moab topo map inside kiosk glass!
      rect(ctx, -13, -7, 13, 9, '#73b358');
      rect(ctx, -10, -5, 7, 3, '#e07a47');
      rect(ctx, -12, -2, 11, 2, '#53d1d9');
      rect(ctx, 2, -7, 10, 3, '#c85232');
      rect(ctx, 2, -2, 10, 2, '#5c311b');
      rect(ctx, 2, 1, 7, 2, '#8c6244');
      // Gabled shingled cedar canopy roof
      strokeOutlinePoly(ctx, [[-25, -14], [23, -14], [17, -26], [-19, -26]], s.roof, P.outline);
      rect(ctx, -17, -24, 32, 3, shadeHex(s.roof, 26));
      for (let sx = -18; sx <= 12; sx += 10) rect(ctx, sx, -18, 6, 2, shadeHex(s.roof, -20));
      // Sturdy timber posts + stacked sandstone trail cairn right beside the kiosk!
      rect(ctx, -18, 10, 4, 6, '#4d2b16');
      rect(ctx, 12, 10, 4, 6, '#4d2b16');
      rect(ctx, 19, 10, 7, 3, '#8a342a');
      rect(ctx, 20, 7, 5, 3, '#d96b38');
      rect(ctx, 21, 5, 3, 2, '#ffe0a8');
    }

    if (lightsOn && !isOpenArch) {
      ctx.fillStyle = 'rgba(255, 228, 130, 0.22)';
      ctx.fillRect(-16, -12, 32, 22);
    }

    // Crisp Centered Rooftop Badge (omit on pure sculptural sandstone landmarks so silhouettes shine unobstructed!)
    const sculpturalKinds = new Set([
      'delicate_arch', 'balanced_rock', 'windows_arch', 'double_arch',
      'landscape_arch', 'double_o_arch', 'fin_maze', 'sand_arch', 'campground', 'boat_ramp', 'spring',
    ]);
    const sculpturalIds = new Set([
      'corona-arch-potash-rd', 'grandstaff-canyon-trail', 'wall-street-climbing',
      'poison-spider-dino-tracks', 'birthing-rock-panel', 'slickrock-bike-trail',
      'moab-brands-bar-m', 'kane-creek-amasa-back', 'courthouse-towers-viewpoint',
      'petrified-dunes-viewpoint', 'panorama-point-arches', 'pipe-dream-trail', 'hidden-valley-trail',
      'hells-revenge-trail', 'hells-gate-hot-tub', 'abyss-overlook-hells-revenge', 'fins-and-things-trail',
      'matrimony-spring-ut128', 'porcupine-rim-trail', 'pritchett-canyon-trail', 'big-bend-campground-ramp',
      'moonflower-canyon',
    ]);
    if (!sculpturalKinds.has(s.kind) && !sculpturalIds.has(id)) {
      drawPixelIcon(ctx, s.icon, 0, -34);
    }
  }

  // Sprite cache keyed by `${spot.id}_${lightsOn ? 1 : 0}`
  const spriteCache = new Map();

  function getSpotSprite(spot, lightsOn) {
    const key = `${spot.id}_${lightsOn ? 1 : 0}`;
    if (spriteCache.has(key)) return spriteCache.get(key);

    const c = document.createElement('canvas');
    c.width = 116;
    c.height = 106;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.translate(58, 66);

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

    // Prefer high-craft Pixelorama hero landmark sheets in modal portrait when ready!
    const heroMeta = getHeroSheetMeta(spot);
    if (heroMeta && ns.SpriteSheets && ns.SpriteSheets.isReady(heroMeta.key)) {
      const sc = heroMeta.key === 'waterfall' ? 0.96 : 0.68;
      ns.SpriteSheets.drawAnimated(ctx, heroMeta.key, heroMeta.row, 0, 0, canvas.width / 2, canvas.height * 0.72, {
        scale: sc,
      });
      return;
    }

    const sprite = getSpotSprite(spot, lightsOn);
    ctx.drawImage(sprite, -14, -14, canvas.width + 28, canvas.height + 24);
  }

  function getHeroSheetMeta(spot) {
    if (!spot) return null;
    const id = spot.id || '';
    const kind = (spot.sprite && spot.sprite.kind) || '';
    if (id === 'delicate-arch-monument' || kind === 'delicate_arch') {
      return { key: 'archesHero', row: 0, scale: 0.94, oy: 6 };
    }
    if (id === 'balanced-rock-trail' || kind === 'balanced_rock') {
      return { key: 'archesHero', row: 1, scale: 0.90, oy: 6 };
    }
    if (id === 'landscape-arch-trail' || kind === 'landscape_arch') {
      return { key: 'archesHero', row: 2, scale: 0.96, oy: 6 };
    }
    if (id === 'mill-creek-waterfall') {
      return { key: 'waterfall', row: 0, scale: 1.05, oy: 4 };
    }
    if (id === 'faux-falls-waterfall') {
      return { key: 'waterfall', row: 1, scale: 1.02, oy: 4 };
    }
    return null;
  }

  function drawAnimatedHeroSpot(ctx, spot, t, lightsOn, bounceY) {
    const meta = getHeroSheetMeta(spot);
    if (!meta || !ns.SpriteSheets || !ns.SpriteSheets.isReady(meta.key)) return false;
    const phase = hash2(Math.round(spot.x), Math.round(spot.y));
    ns.SpriteSheets.drawAnimated(
      ctx,
      meta.key,
      meta.row,
      t || 0,
      phase,
      Math.round(spot.x),
      Math.round(spot.y + (meta.oy || 0) + (bounceY || 0)),
      { scale: meta.scale }
    );
    return true;
  }

  const NEON_SIGN_SPECS = {
    'moab-diner':          { row: 0, ox: 0,  oy: -31, scale: 0.92 },
    'moab-brewery':        { row: 1, ox: -2, oy: -29, scale: 0.84 },
    'zax-restaurant':      { row: 1, ox: 0,  oy: -32, scale: 0.80 },
    'the-blu-pig':         { row: 2, ox: 0,  oy: -29, scale: 0.84 },
    'spitfire-smokehouse': { row: 2, ox: -2, oy: -30, scale: 0.80 },
    'moab-grill':          { row: 3, ox: 0,  oy: -31, scale: 0.86 },
    'pasta-jays':          { row: 3, ox: 0,  oy: -29, scale: 0.80 },
  };

  function drawNeonMarquee(ctx, spot, t, lightsOn) {
    if (!lightsOn || !spot || !ns.SpriteSheets || !ns.SpriteSheets.isReady('neonSign')) return false;
    const spec = NEON_SIGN_SPECS[spot.id];
    if (!spec) return false;
    const phase = hash2(Math.round(spot.x), Math.round(spot.y));
    return ns.SpriteSheets.drawAnimated(
      ctx,
      'neonSign',
      spec.row,
      t || 0,
      phase,
      Math.round(spot.x + spec.ox),
      Math.round(spot.y + spec.oy),
      { scale: spec.scale }
    );
  }

  function drawAnimatedCottonwood(ctx, x, y, scale, variant, t, windFactor, phase) {
    if (ns.SpriteSheets && ns.SpriteSheets.isReady('cottonwood')) {
      const fps = 1.6 + (windFactor || 1.0) * 1.1;
      return ns.SpriteSheets.drawAnimated(
        ctx,
        'cottonwood',
        (variant || 0) % 2,
        t || 0,
        phase || 0,
        Math.round(x),
        Math.round(y),
        { scale: scale || 0.92, fps }
      );
    }
    drawCottonwoodTree(ctx, x, y, scale || 0.92);
    return false;
  }

  function drawAnimatedCampfire(ctx, x, y, t, phase, lightsOn) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    if (lightsOn) {
      const flick = 0.84 + 0.16 * Math.sin((t || 0) * 9.5 + (phase || 0) * 6.28);
      const rad = 34 * flick;
      const g = ctx.createRadialGradient(rx, ry - 2, 2, rx, ry - 2, rad);
      g.addColorStop(0, `rgba(255, 198, 92, ${(0.56 * flick).toFixed(2)})`);
      g.addColorStop(0.5, `rgba(242, 108, 48, ${(0.24 * flick).toFixed(2)})`);
      g.addColorStop(1, 'rgba(210, 60, 30, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(rx, ry - 2, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    if (ns.SpriteSheets && ns.SpriteSheets.isReady('campfire')) {
      return ns.SpriteSheets.drawAnimated(ctx, 'campfire', 0, t || 0, phase || 0, rx, ry + 3, { scale: 0.92 });
    }
    const fh = 4 + Math.round(Math.abs(Math.sin((t || 0) * 11 + (phase || 0) * 5)) * 3);
    rect(ctx, rx - 2, ry - fh, 4, fh, '#ff7b29');
    rect(ctx, rx - 1, ry - Math.max(2, fh - 2), 2, Math.max(2, fh - 2), '#ffe875');
    return false;
  }

  // ===== RICH 16-BIT ENVIRONMENT PROPS =====

  // AUTHENTIC 16-BIT MOAB FREMONT COTTONWOOD TREE (*Populus fremontii* — *Octopath II* / *Sea of Stars* Pixel Craft!)
  // Solid seamless trunk-to-canopy connection (ZERO holes!), gnarled pale silver-gray furrowed bark & spreading roots,
  // broad billowing 8-lobe asymmetrical umbrella crown with deep pine-teal under-canopy shade & shimmering yellow-green desert leaves!
  function drawCottonwoodTree(ctx, x, y, scale) {
    const sc = scale || 1;
    const hSeed = hash2(Math.round(x), Math.round(y));
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(sc, sc);

    // 1. Soft dappled royal-plum ground cast shadow beneath wide umbrella canopy
    ctx.fillStyle = 'rgba(42, 18, 54, 0.28)';
    ctx.fillRect(-18, 5, 37, 7);
    ctx.fillStyle = 'rgba(42, 18, 54, 0.19)';
    ctx.fillRect(-13, 11, 27, 3);

    // 2. Gnarled pale silver-gray Fremont cottonwood trunk extending seamlessly up into the shaded under-canopy (ZERO gap!)
    rect(ctx, -8, 6, 4, 4, '#24192b');     // left exposed root outline
    rect(ctx, 4, 6, 4, 4, '#24192b');      // right exposed root outline
    rect(ctx, -5, -13, 10, 21, '#24192b'); // solid trunk outline extending deep into canopy!
    // Connected V-bough forks growing directly out of the upper trunk into the shaded foliage!
    rect(ctx, -9, -13, 5, 5, '#24192b');
    rect(ctx, 4, -13, 5, 5, '#24192b');
    // Bark fills: sunlit silver-gray left ridge, weathered ash-gray core, deep furrowed crevice, cool plum-gray right shade
    rect(ctx, -7, 7, 4, 2, '#9c9186');
    rect(ctx, 4, 7, 3, 2, '#635558');
    rect(ctx, -4, -12, 8, 20, '#7a6f68');
    rect(ctx, -4, -12, 3, 19, '#b8ada0');  // sunlit pale silver-gray cottonwood bark!
    rect(ctx, -1, -10, 1, 16, '#4a3b44');  // vertical bark furrow
    rect(ctx, 2, -11, 2, 18, '#59484f');
    // Connected forked bough fills meeting the trunk solidly
    rect(ctx, -8, -12, 5, 3, '#9c9186');
    rect(ctx, -7, -10, 4, 2, '#6b5f5c');
    rect(ctx, 3, -12, 5, 3, '#59484f');
    rect(ctx, 3, -10, 4, 2, '#4a3b44');

    // 3. Broad, Billowing, Continuous 8-Lobe Cottonwood Umbrella Crown (wraps tightly over trunk fork — ZERO holes!)
    const outlineLobes = [
      [-22, -21, 14, 12], [8, -20, 15, 11],       // wide lower spreading left & right bough lobes
      [-13, -19, 26, 10],                         // SOLID central lower canopy lobe bridging right across the trunk fork!
      [-19, -28, 19, 15], [0, -27, 19, 14],       // broad billowing mid-crown lobes
      [-14, -34, 17, 11], [1, -32, 14, 10],       // upper asymmetrical sunlit crown domes
      [-7, -37, 13, 7],                           // top breezy cottonwood crest
    ];
    for (let i = 0; i < outlineLobes.length; i++) {
      const [dx, dy, w, h] = outlineLobes[i];
      rect(ctx, dx - 1, dy - 1, w + 2, h + 2, '#24192b');
    }

    // Deep cool pine-teal shaded lower under-canopy wrapping continuously over the trunk & forked boughs!
    [
      [-21, -18, 13, 8], [8, -17, 14, 8],
      [-13, -18, 26, 9],
      [-17, -23, 35, 10],
    ].forEach(([dx, dy, w, h]) => rect(ctx, dx, dy, w, h, '#1e524a'));
    // Subtle shaded under-canopy cast shadow right across the top of the trunk fork for crisp 2.5D depth!
    rect(ctx, -4, -9, 8, 2, '#3a2e38');

    // Rich sage-emerald mid-canopy cottonwood foliage clusters
    [
      [-20, -21, 13, 8], [9, -20, 13, 8],
      [-12, -19, 24, 7],
      [-18, -27, 18, 13], [0, -26, 18, 12],
      [-13, -33, 16, 10], [1, -31, 13, 9],
      [-6, -36, 11, 6],
    ].forEach(([dx, dy, w, h]) => rect(ctx, dx, dy, w, h, '#3f8f4e'));

    // Subtle interior foliage shadow pockets (organic leafy depth!)
    rect(ctx, -10, -18, 5, 3, '#26634d');
    rect(ctx, 5, -18, 5, 3, '#26634d');
    rect(ctx, -1, -24, 4, 3, '#2b6e50');

    // Luminous sunlit yellow-green & chartreuse Fremont cottonwood leaf puffs (NW sunlight!)
    [
      [-19, -21, 9, 5], [-16, -27, 13, 8], [-12, -33, 12, 7],
      [-6, -36, 10, 5], [2, -30, 10, 6], [10, -20, 8, 4], [-2, -23, 11, 5],
    ].forEach(([dx, dy, w, h]) => rect(ctx, dx, dy, w, h, '#79c44e'));

    // Sparkling sunlit chartreuse-gold & shimmering pale-gold cottonwood crown highlights!
    [
      [-15, -27, 8, 4], [-11, -33, 9, 4], [-5, -36, 7, 3],
      [3, -30, 6, 3], [-18, -21, 5, 2], [0, -23, 6, 2],
    ].forEach(([dx, dy, w, h]) => rect(ctx, dx, dy, w, h, '#c7e868'));
    rect(ctx, -10, -33, 4, 2, '#f5f293');
    rect(ctx, -4, -36, 4, 2, '#fff099');
    rect(ctx, -14, -26, 3, 2, '#ffe375');
    if (hSeed > 0.5) {
      rect(ctx, 4, -29, 3, 2, '#ffe375');
      rect(ctx, 11, -19, 3, 2, '#d8f078');
    } else {
      rect(ctx, -17, -20, 3, 2, '#ffe375');
      rect(ctx, 3, -22, 3, 2, '#f5f293');
    }
    ctx.restore();
  }

  // Detailed Hue-Shifted Desert Sagebrush & Golden Rabbitbrush Blossoms
  function drawDesertShrub(ctx, x, y) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.fillStyle = 'rgba(42, 18, 54, 0.20)';
    ctx.fillRect(rx - 7, ry + 3, 14, 3);
    rect(ctx, rx - 7, ry, 14, 4, '#36635a');
    rect(ctx, rx - 5, ry - 3, 10, 4, '#629c6e');
    rect(ctx, rx - 3, ry - 5, 6, 3, '#9bd182');
    if (hash2(rx, ry) > 0.42) {
      rect(ctx, rx - 4, ry - 4, 2, 2, '#ffe066');
      rect(ctx, rx + 2, ry - 5, 2, 2, '#ffcf54');
    }
  }

  // Detailed 16-Bit Hue-Shifted Prickly Pear / Desert Cactus with warm coral-gold blossoms
  function drawCactus(ctx, x, y) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.fillStyle = 'rgba(42, 18, 54, 0.24)';
    ctx.fillRect(rx - 6, ry + 5, 13, 4);
    outlineRect(ctx, rx - 4, ry - 10, 8, 17, '#347d54', P.outline);
    rect(ctx, rx - 2, ry - 8, 2, 13, '#7cd169');
    rect(ctx, rx + 1, ry - 6, 1, 11, '#1f4f4b');
    outlineRect(ctx, rx - 10, ry - 5, 7, 6, '#347d54', P.outline);
    rect(ctx, rx - 8, ry - 4, 2, 3, '#7cd169');
    outlineRect(ctx, rx + 3, ry - 7, 7, 6, '#27664e', P.outline);
    rect(ctx, rx - 2, ry - 12, 4, 3, '#f75c6e');
    rect(ctx, rx - 1, ry - 12, 2, 1, '#fff099');
  }

  // Sculpted 16-Bit *Sea of Stars* / *Octopath II* Hue-Shifted Navajo Sandstone Boulder!
  function drawRedBoulder(ctx, x, y, w, h) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.max(18, Math.round(w));
    const rh = Math.max(12, Math.round(h));
    const seed = hash2(rx, ry);

    // Soft cool royal-plum tapered cast ground shadow
    ctx.fillStyle = 'rgba(44, 18, 54, 0.26)';
    ctx.fillRect(rx + 4, ry + rh - 2, rw - 2, 5);
    ctx.fillRect(rx + 8, ry + rh + 2, rw - 10, 2);

    // Organic stepped pixel-art outer contour (rounded/faceted dome top, wider grounded base!)
    const insetTop = Math.max(4, Math.round(rw * 0.22));
    const insetMid = Math.max(2, Math.round(rw * 0.09));
    outlineRect(ctx, rx + insetTop, ry, rw - insetTop * 2, rh - 2, P.mesaTop, P.outline);
    outlineRect(ctx, rx + insetMid, ry + 3, rw - insetMid * 2, rh - 4, P.mesaStrataA, P.outline);
    outlineRect(ctx, rx, ry + Math.round(rh * 0.38), rw, Math.max(6, rh - Math.round(rh * 0.38)), P.mesaFace, P.outline);

    // Inner fill removing interior outline seams
    rect(ctx, rx + insetTop + 2, ry + 2, rw - insetTop * 2 - 4, rh - 6, P.mesaTop);
    rect(ctx, rx + insetMid + 2, ry + 5, rw - insetMid * 2 - 4, rh - 8, P.mesaStrataA);
    rect(ctx, rx + 2, ry + Math.round(rh * 0.42), rw - 4, Math.max(4, rh - Math.round(rh * 0.42) - 2), P.mesaFace);

    // Luminous butter-cream NW sunlit crown facet
    rect(ctx, rx + insetTop + 2, ry + 2, Math.max(6, Math.round((rw - insetTop * 2) * 0.62)), Math.max(3, Math.round(rh * 0.28)), P.mesaHighlight);
    rect(ctx, rx + insetTop + 3, ry + 2, Math.max(4, Math.round((rw - insetTop * 2) * 0.42)), 2, P.mesaRim);

    // Cool royal-plum lower-right shadow plane & deep crevice crack!
    rect(ctx, rx + 2, ry + rh - 6, rw - 4, 4, P.mesaShadow);
    rect(ctx, rx + Math.round(rw * 0.62), ry + Math.round(rh * 0.28), Math.max(4, Math.round(rw * 0.32)), Math.round(rh * 0.56), P.mesaShadow);
    const crackX = rx + Math.round(rw * (0.38 + seed * 0.22));
    rect(ctx, crackX, ry + 4, 2, Math.max(5, Math.round(rh * 0.48)), P.mesaDeep);

    // Companion sandstone cobble
    const cx = seed > 0.5 ? (rx + rw - 2) : (rx - 6);
    const cy = ry + rh - 7;
    outlineRect(ctx, cx, cy, 8, 6, P.mesaFace, P.outline);
    rect(ctx, cx + 2, cy + 1, 3, 2, P.mesaHighlight);
  }

  // ===== 10-YEAR iNATURALIST COLORADO PLATEAU VEGETATION SPRITES (*Octopath II* / *Sea of Stars* / *Eastward* Style!) =====
  // Hue-shifted foliage (chartreuse-gold highlights -> emerald/sage midtones -> cool pine-teal shade + royal-plum cast shadow!)
  function drawInatPlant(ctx, x, y, code, variant) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const seed = hash2(rx, ry);

    if (code === 'cw') {
      drawCottonwoodTree(ctx, rx, ry, 0.78 + seed * 0.14);
      return;
    }

    if (code === 'ju') {
      // Iconic Gnarled Moab Utah Juniper / Two-Needle Pinyon Pine!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.25)';
      ctx.fillRect(rx - 10, ry + 3, 20, 5);
      ctx.fillRect(rx - 7, ry + 7, 14, 2);
      // Twisted reddish-plum canyon bark trunk
      outlineRect(ctx, rx - 3, ry - 4, 6, 10, '#78423d', P.outline);
      rect(ctx, rx - 1, ry - 2, 2, 7, '#a3644e');
      // Asymmetric layered blue-sage / pine-teal needle boughs
      outlineRect(ctx, rx - 12, ry - 12, 24, 10, '#1c4a4c', P.outline);
      outlineRect(ctx, rx - 9, ry - 18, 18, 11, '#2f7359', P.outline);
      outlineRect(ctx, rx - 5, ry - 22, 11, 7, '#58a863', P.outline);
      rect(ctx, rx - 10, ry - 10, 20, 6, '#286354');
      rect(ctx, rx - 7, ry - 16, 14, 7, '#428f5b');
      // Luminous sunlit chartreuse-sage crown & dusty-blue juniper berries!
      rect(ctx, rx - 4, ry - 20, 7, 3, '#9be06c');
      rect(ctx, rx - 9, ry - 12, 6, 3, '#69ba64');
      rect(ctx, rx + 3, ry - 14, 2, 2, '#99d6e8'); // tiny blue juniper berry!
      rect(ctx, rx - 5, ry - 9, 2, 2, '#99d6e8');
      return;
    }

    if (code === 'yu') {
      // Moab Banana / Soapweed Yucca — crisp radiating blue-teal sword rosette + sunlit cream flower stalk!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.24)';
      ctx.fillRect(rx - 8, ry + 3, 16, 4);
      // Tall sunlit ivory-cream yucca blossom stalk
      rect(ctx, rx - 1, ry - 16, 2, 16, '#5c9c56');
      outlineRect(ctx, rx - 3, ry - 20, 6, 9, '#fff5cc', P.outline);
      rect(ctx, rx - 1, ry - 18, 2, 5, '#ffffff');
      rect(ctx, rx + 1, ry - 16, 1, 4, '#d4b8c7'); // subtle cool lavender shade on flower spike
      // Spiky radiating jade-teal yucca blades
      rect(ctx, rx - 9, ry - 2, 18, 4, '#1e4f4f');
      rect(ctx, rx - 7, ry - 6, 14, 5, '#3b875c');
      rect(ctx, rx - 8, ry - 5, 4, 2, '#9be06e');
      rect(ctx, rx + 4, ry - 5, 4, 2, '#78c963');
      rect(ctx, rx - 3, ry - 9, 6, 5, '#59ad5e');
      rect(ctx, rx - 2, ry - 10, 3, 3, '#b8eb74');
      return;
    }

    if (code === 'ca') {
      // Real 10-year Moab Cacti: Mojave Kingcup (Claret Cup) mound OR Brown-spined Pricklypear!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.22)';
      ctx.fillRect(rx - 7, ry + 3, 15, 4);
      if (seed > 0.45) {
        // Mojave Kingcup (Claret Cup) — rounded ribbed emerald mound with glowing ruby-scarlet cup flowers!
        outlineRect(ctx, rx - 7, ry - 4, 14, 9, '#23594e', P.outline);
        outlineRect(ctx, rx - 5, ry - 8, 10, 8, '#398756', P.outline);
        rect(ctx, rx - 3, ry - 6, 4, 5, '#8ad966');
        rect(ctx, rx + 2, ry - 5, 2, 5, '#1e4a47');
        // Vivid ruby-crimson Kingcup blossoms!
        rect(ctx, rx - 4, ry - 11, 4, 3, '#f53b57');
        rect(ctx, rx - 3, ry - 11, 2, 1, '#ffe680');
        rect(ctx, rx + 1, ry - 10, 4, 3, '#ff5268');
        rect(ctx, rx + 2, ry - 10, 2, 1, '#ffe680');
      } else {
        // Pricklypear pads with sunlit butter-yellow / coral blossoms!
        outlineRect(ctx, rx - 8, ry - 3, 9, 7, '#2f7850', P.outline);
        outlineRect(ctx, rx, ry - 4, 8, 8, '#235e4c', P.outline);
        outlineRect(ctx, rx - 4, ry - 9, 8, 7, '#4ca65a', P.outline);
        rect(ctx, rx - 2, ry - 7, 3, 3, '#a4e36d');
        rect(ctx, rx - 6, ry - 1, 3, 2, '#86d463');
        rect(ctx, rx - 2, ry - 12, 4, 3, seed > 0.22 ? '#ffd94a' : '#ff6b57');
        rect(ctx, rx - 1, ry - 12, 2, 1, '#fff9cc');
      }
      return;
    }

    if (code === 'rb') {
      // Golden Rubber Rabbitbrush — silvery sage-teal shrub bursting with butter-gold blossom puffs!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.22)';
      ctx.fillRect(rx - 9, ry + 3, 18, 4);
      outlineRect(ctx, rx - 9, ry - 3, 18, 8, '#2b5c5c', P.outline);
      rect(ctx, rx - 7, ry - 6, 14, 7, '#4f8c73');
      rect(ctx, rx - 5, ry - 8, 10, 4, '#88bf8d');
      // Luminous *Sea of Stars* golden-butter rabbitbrush bloom crown!
      rect(ctx, rx - 7, ry - 8, 5, 3, '#ffcf48');
      rect(ctx, rx - 2, ry - 10, 6, 4, '#ffdc59');
      rect(ctx, rx + 3, ry - 8, 5, 3, '#f7b733');
      rect(ctx, rx - 1, ry - 10, 3, 2, '#fff7bd');
      return;
    }

    if (code === 'sa') {
      // Big Sagebrush / Blackbrush / Single-Leaf Ash — cool silvery-teal woody desert scrub!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.20)';
      ctx.fillRect(rx - 8, ry + 3, 16, 4);
      rect(ctx, rx - 2, ry + 1, 4, 3, '#5c3138');
      outlineRect(ctx, rx - 8, ry - 4, 16, 7, '#285257', P.outline);
      rect(ctx, rx - 6, ry - 6, 12, 6, '#50857a');
      rect(ctx, rx - 4, ry - 8, 8, 4, '#8ec2a5');
      rect(ctx, rx - 3, ry - 8, 4, 2, '#bce0c4');
      return;
    }

    if (code === 'wl') {
      // Matheson Wetlands & Riverbank Cattails / Bulrushes!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.22)';
      ctx.fillRect(rx - 7, ry + 3, 14, 3);
      rect(ctx, rx - 6, ry - 6, 2, 10, '#1f4f4b');
      rect(ctx, rx - 3, ry - 10, 2, 14, '#3d8c52');
      rect(ctx, rx, ry - 8, 2, 12, '#7fd463');
      rect(ctx, rx + 3, ry - 11, 2, 15, '#2b6b50');
      rect(ctx, rx + 5, ry - 5, 2, 9, '#4ea358');
      // Velvet plum-umber cattail spikes!
      rect(ctx, rx - 4, ry - 13, 4, 5, '#592334');
      rect(ctx, rx - 3, ry - 13, 1, 3, '#9e4e44');
      rect(ctx, rx + 2, ry - 14, 4, 5, '#592334');
      rect(ctx, rx + 3, ry - 14, 1, 3, '#9e4e44');
      return;
    }

    if (code === 'gr') {
      // Indian Ricegrass / Desert Bunchgrass tuft
      ctx.fillStyle = 'rgba(42, 18, 54, 0.16)';
      ctx.fillRect(rx - 5, ry + 2, 10, 2);
      rect(ctx, rx - 5, ry - 2, 2, 5, '#4c8a52');
      rect(ctx, rx - 2, ry - 5, 2, 8, '#c7a95e');
      rect(ctx, rx + 1, ry - 4, 2, 7, '#edd07b');
      rect(ctx, rx + 4, ry - 2, 2, 5, '#3b734e');
      rect(ctx, rx - 2, ry - 6, 2, 2, '#fff0b3');
      return;
    }

    // Default 'wf': Jewel-Toned Moab Desert Wildflowers (4 authentic real-species color morphs!)
    // v=0: Coral Globemallow | v=1: Golden Prince's Plume | v=2: Crimson Indian Paintbrush | v=3: Moonlight-White Sacred Datura
    ctx.fillStyle = 'rgba(42, 18, 54, 0.18)';
    ctx.fillRect(rx - 6, ry + 2, 12, 3);
    // Hue-shifted emerald/pine-teal foliage rosette
    rect(ctx, rx - 6, ry - 1, 12, 4, '#24594d');
    rect(ctx, rx - 4, ry - 3, 8, 4, '#479457');
    rect(ctx, rx - 2, ry - 4, 4, 2, '#8ed669');
    const pals = [
      ['#f25c3b', '#ffab73', '#fff0c4'], // 0: Desert Globemallow (coral-tangerine)
      ['#f5bc2c', '#ffe66b', '#fffbe0'], // 1: Desert Prince's Plume (butter-gold)
      ['#e83862', '#ff85a2', '#ffe0eb'], // 2: Indian Paintbrush / Penstemon (crimson-rose)
      ['#c9d4ed', '#f5f7ff', '#ffffff'], // 3: Sacred Datura / Pale Evening Primrose (moonlight white + lavender shade!)
    ];
    const [pDeep, pMain, pHi] = pals[(variant || 0) % pals.length];
    rect(ctx, rx - 5, ry - 6, 4, 4, pDeep);
    rect(ctx, rx - 4, ry - 6, 3, 2, pMain);
    rect(ctx, rx - 4, ry - 6, 1, 1, pHi);
    rect(ctx, rx + 1, ry - 7, 4, 4, pDeep);
    rect(ctx, rx + 2, ry - 7, 3, 2, pMain);
    rect(ctx, rx + 2, ry - 7, 1, 1, pHi);
    if (variant === 1 || variant === 3) {
      // Extra central tall bloom spire (Prince's Plume / Sacred Datura trumpet!)
      rect(ctx, rx - 1, ry - 10, 3, 4, pMain);
      rect(ctx, rx - 1, ry - 10, 2, 2, pHi);
    }
  }

  // Cozy Picnic Table with Checkered Cloth & Striped Patio Umbrella
  function drawPicnicTable(ctx, x, y, umbrellaColor) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.fillStyle = 'rgba(42, 18, 54, 0.24)';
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

    if (style === 'storefront') {
      // OCTOPATH II / EASTWARD 2-Story Historic Downtown Moab Sandstone & Red-Brick Storefront!
      // (Rock Shop, Back of Beyond Books, Western Art Galleries, Moab T-Shirt & Gear Shops!)
      const storeWall = ['#e6c39c', '#d1785a', '#f0dec0', '#c78c62', '#dfb88f', '#bf644b'][v % 6];
      const storeTrim = ['#2d7d6f', '#a63429', '#355c7d', '#8c5327', '#4a6e42', '#703d5e'][v % 6];
      const storeAwn = ['#c83e2b', '#2a9d8f', '#d98a2b', '#3b6ea5', '#4d8a4b', '#8c3a54'][(v + 1) % 6];
      const wSide = shadeHex(storeWall, -38);
      // Flagstone sidewalk apron + deep royal-plum angled cast shadow!
      rect(ctx, -31, 10, 66, 9, '#e6d2b0');
      fillPoly(ctx, [[-28, 12], [27, 12], [38, 6], [36, 18], [-22, 19]], 'rgba(38, 16, 52, 0.30)');
      // 3/4 shaded right return wall & flat roof deck
      strokeOutlinePoly(ctx, [[-29, -20], [-21, -26], [35, -26], [27, -20]], shadeHex(storeWall, 18), P.outline);
      strokeOutlinePoly(ctx, [[27, -20], [35, -26], [35, 6], [27, 12]], wSide, P.outline);
      // Main 2-story historic western facade!
      outlineRect(ctx, -29, -20, 56, 32, storeWall, P.outline);
      // Subtle brick/stone masonry courses & crisp stone corner quoins (*Octopath II* wall craft!)
      ctx.fillStyle = 'rgba(42, 18, 54, 0.14)';
      for (let by = -14; by < 10; by += 5) ctx.fillRect(-27, by, 52, 1);
      for (let qy = -18; qy < 10; qy += 6) {
        rect(ctx, -27, qy, 3, 3, shadeHex(storeWall, 18));
        rect(ctx, 22, qy + 3, 3, 3, shadeHex(storeWall, -16));
      }
      // Subtle colorful painted Moab desert mural on alternating shaded side return walls!
      if (v % 2 === 0) {
        fillPoly(ctx, [[29, -12], [33, -15], [33, 0], [29, 3]], '#e8904f');
        fillPoly(ctx, [[29, -6], [33, -9], [33, 0], [29, 3]], '#3b9ab0');
      }
      // Hanging wrought-iron blade shop sign projecting off left facade corner!
      rect(ctx, -35, -10, 6, 1, '#242733');
      outlineRect(ctx, -36, -9, 6, 7, storeAwn, '#242733');
      rect(ctx, -34, -7, 2, 3, '#fff5cc');
      // Stepped Western Parapet Cornice + Butter-cream top sun rim + dentils!
      outlineRect(ctx, -31, -24, 60, 7, storeTrim, P.outline);
      rect(ctx, -29, -22, 56, 2, '#fff0cc');
      for (let dxD = -26; dxD < 26; dxD += 6) rect(ctx, dxD, -19, 3, 2, 'rgba(30, 12, 42, 0.25)');
      // Rooftop Moab evaporative swamp cooler!
      outlineRect(ctx, 14, -29, 9, 5, '#b8c0c8', '#38303d');
      rect(ctx, 16, -27, 5, 1, '#eef3f7');
      // 2nd-Story Heritage Arched Windows with sandstone lintels
      [-22, -6, 10].forEach((wx) => {
        rect(ctx, wx - 1, -15, 11, 2, '#f7e6c4');
        outlineRect(ctx, wx, -13, 9, 8, '#6ca9c2', P.outline);
        rect(ctx, wx + 2, -11, 3, 2, '#d8f4ff');
      });
      // Striped Scalloped Canvas Storefront Awning casting crisp shadow!
      ctx.fillStyle = 'rgba(30, 12, 42, 0.30)';
      ctx.fillRect(-27, -1, 52, 3);
      for (let ax = -27, ai = 0; ax < 25; ax += 6, ai++) {
        const ac = ai % 2 === 0 ? storeAwn : '#fff7e6';
        rect(ctx, ax, -5, 6, 4, ac);
        rect(ctx, ax + 1, -1, 4, 2, ac);
      }
      // Large Glass Plate Display Windows + Recessed Center Shop Door!
      outlineRect(ctx, -25, 2, 16, 9, '#84c5db', P.outline);
      rect(ctx, -23, 4, 4, 3, '#e0f8ff');
      rect(ctx, -15, 6, 4, 3, '#f0b429'); // colorful display merchandise!
      outlineRect(ctx, -5, 1, 10, 11, '#5c311b', P.outline);
      rect(ctx, -3, 3, 6, 5, '#84c5db');
      outlineRect(ctx, 9, 2, 16, 9, '#84c5db', P.outline);
      rect(ctx, 11, 4, 4, 3, '#e0f8ff');
      rect(ctx, 19, 6, 4, 3, '#e63946');
      // Potted agave beside shop entry
      rect(ctx, -29, 8, 4, 4, '#c85232');
      rect(ctx, -28, 5, 2, 3, '#4e9c5c');
    } else if (style === 'courtyard_hotel') {
      // SATELLITE-TRUE LARGE TERRACOTTA-ROOF MOAB RESORT HOTEL L-WING!
      fillPoly(ctx, [[-44, 18], [44, 18], [55, 10], [52, 24], [-36, 25]], 'rgba(38, 16, 52, 0.30)');
      // Main sandstone resort wing + shaded right wall
      strokeOutlinePoly(ctx, [[42, -16], [51, -23], [51, 11], [42, 18]], '#b89b78', P.outline);
      strokeOutlinePoly(ctx, [[44, -15], [53, -22], [46, -32], [37, -25]], '#8c3123', P.outline);
      outlineRect(ctx, -46, -16, 88, 34, '#f0dfc2', P.outline);
      // Iconic Moab Terracotta Spanish-Tile Hipped Roof!
      strokeOutlinePoly(ctx, [[-48, -15], [44, -15], [37, -26], [-41, -26]], '#c84b31', P.outline);
      rect(ctx, -40, -24, 76, 3, '#e87656');
      for (let tx = -42; tx <= 36; tx += 8) rect(ctx, tx, -20, 5, 3, '#9c3420');
      // Shaded 2nd-story guest veranda gallery casting shadow onto 1st-floor doors!
      rect(ctx, -44, -1, 84, 3, '#c7a476');
      rect(ctx, -44, 2, 84, 3, 'rgba(38, 16, 52, 0.28)');
      for (let gx = -38; gx <= 26; gx += 16) {
        outlineRect(ctx, gx, -12, 8, 9, '#6eaac2', P.outline);
        rect(ctx, gx + 2, -10, 3, 2, '#d6f4ff');
        outlineRect(ctx, gx, 5, 7, 11, '#6e4326', P.outline);
        outlineRect(ctx, gx + 9, 6, 5, 6, '#6eaac2', P.outline);
      }
      // Resort landscaped courtyard planter strip out front
      rect(ctx, -44, 18, 22, 4, '#4e9c5c');
      rect(ctx, 20, 18, 22, 4, '#4e9c5c');
    } else if (style === 'plaza_court') {
      // DOWNTOWN MOAB HERRINGBONE-BRICK POCKET PLAZA, DESERT FOUNTAIN & CAFE COURTYARD!
      outlineRect(ctx, -38, -22, 76, 44, '#d9b589', '#7d523c');
      rect(ctx, -35, -19, 70, 38, '#e8cca0');
      // Subtle warm brick paver grid
      ctx.fillStyle = 'rgba(138, 72, 58, 0.20)';
      for (let py = -15; py < 18; py += 6) ctx.fillRect(-34, py, 68, 1);
      for (let px = -30; px < 32; px += 10) ctx.fillRect(px, -18, 1, 36);
      // Central tiered sandstone desert fountain with sparkling turquoise water!
      outlineRect(ctx, -11, -8, 22, 16, '#c9a078', P.outline);
      outlineRect(ctx, -8, -5, 16, 10, '#49c5db', '#277a8c');
      rect(ctx, -3, -2, 6, 4, '#d8f8ff');
      // Two bright bistro patio umbrellas + cedar benches!
      [[-25, -10, '#d9483b'], [23, 8, '#2a9d8f']].forEach(([ux, uy, uc]) => {
        rect(ctx, ux - 6, uy + 2, 14, 5, 'rgba(38, 16, 52, 0.24)');
        outlineRect(ctx, ux - 7, uy - 5, 14, 8, uc, P.outline);
        rect(ctx, ux - 2, uy - 4, 4, 6, '#fff8e6');
      });
      outlineRect(ctx, 14, -15, 16, 5, '#965c32', P.outline);
      outlineRect(ctx, -30, 10, 16, 5, '#965c32', P.outline);
    } else if (style === 'solar_annex') {
      // MODERN MOAB SANDSTONE & SOLAR-ROOF OUTFITTER / GALLERY ANNEX!
      fillPoly(ctx, [[-26, 12], [26, 12], [35, 6], [33, 18], [-20, 18]], 'rgba(38, 16, 52, 0.28)');
      strokeOutlinePoly(ctx, [[-27, -14], [-20, -20], [33, -20], [26, -14]], '#e3c7a0', P.outline);
      strokeOutlinePoly(ctx, [[26, -14], [33, -20], [33, 6], [26, 12]], '#9c7858', P.outline);
      outlineRect(ctx, -27, -14, 53, 26, '#e8cfa6', P.outline);
      // Gleaming rooftop solar panels
      for (let sp = -22; sp <= 10; sp += 11) {
        outlineRect(ctx, sp, -19, 9, 6, '#1e588c', '#102842');
        rect(ctx, sp + 2, -17, 5, 2, '#69b3ed');
      }
      // Large modern outfitter showroom glass
      outlineRect(ctx, -23, -5, 28, 14, '#7ac2db', P.outline);
      rect(ctx, -21, -3, 8, 3, '#dcf7ff');
      outlineRect(ctx, 9, -2, 11, 13, '#4f3528', P.outline);
      rect(ctx, 11, 0, 7, 5, '#7ac2db');
    } else if (style === 'pool') {
      // Sparkling Moab motel pool + sandstone deck + striped umbrella + lounge chairs!
      ctx.fillStyle = 'rgba(42, 18, 54, 0.20)';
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
      // 3/4 Moab Highway Fuel Station Canopy with deep canopy shade + Pumps!
      rect(ctx, -26, -14, 54, 28, '#877b70');
      fillPoly(ctx, [[-23, -2], [25, -2], [32, -7], [30, 13], [-19, 13]], 'rgba(42, 18, 54, 0.28)');
      strokeOutlinePoly(ctx, [[-24, -14], [-18, -19], [30, -19], [24, -14]], '#ffffff', P.outline);
      strokeOutlinePoly(ctx, [[24, -14], [30, -19], [30, -7], [24, -2]], '#c9c4bc', P.outline);
      outlineRect(ctx, -24, -14, 48, 12, '#f7f5f0', P.outline);
      rect(ctx, -22, -12, 44, 4, trimCol);
      fillPoly(ctx, [[24, -12], [29, -16], [29, -12], [24, -8]], shadeHex(trimCol, -30));
      // 3D canopy pillars & red fuel pumps standing under canopy shade
      rect(ctx, -20, -2, 3, 11, '#5e5852');
      rect(ctx, 18, -2, 3, 11, '#5e5852');
      rect(ctx, -14, -1, 5, 9, '#d93848');
      rect(ctx, -10, -1, 2, 9, '#99222d');
      rect(ctx, 9, -1, 5, 9, '#d93848');
      rect(ctx, 13, -1, 2, 9, '#99222d');
      rect(ctx, -20, 8, 40, 3, '#d9ccb2');
    } else if (style === 'church') {
      // 3/4 Charming Moab neighborhood chapel with 3D shaded side wall, white steeple & lush lawn!
      rect(ctx, -26, -14, 54, 32, '#78ab4e');
      rect(ctx, -24, -12, 50, 28, '#8cc25c');
      fillPoly(ctx, [[-17, 12], [17, 12], [26, 7], [23, 17], [-12, 18]], 'rgba(42, 18, 54, 0.28)');
      strokeOutlinePoly(ctx, [[15, -7], [22, -12], [22, 7], [15, 12]], '#c4b9a6', '#4a3525');
      strokeOutlinePoly(ctx, [[17, -15], [24, -20], [24, -11], [17, -6]], '#452d1f', '#3b1f12');
      outlineRect(ctx, -19, -7, 36, 19, '#f5efe2', '#4a3525');
      rect(ctx, -17, -5, 32, 3, 'rgba(35, 14, 7, 0.22)');
      outlineRect(ctx, -21, -15, 40, 9, '#6e4e3a', '#3b1f12');
      rect(ctx, -19, -13, 36, 2, '#967056');
      strokeOutlinePoly(ctx, [[3, -26], [7, -29], [7, -16], [3, -13]], '#cfd8de', '#4a3525');
      outlineRect(ctx, -6, -26, 10, 13, '#ffffff', '#4a3525');
      rect(ctx, -3, -31, 4, 6, '#d9b45b');
      outlineRect(ctx, -5, 2, 8, 10, '#6e4326', '#3b1f12');
    } else if (style === 'adobe') {
      // 3/4 Stardew-detailed Southwest Moab Adobe Home with shaded return wall, roof deck & vigas!
      rect(ctx, -24, -12, 52, 28, 'rgba(186, 148, 98, 0.45)');
      rect(ctx, -22, 10, 46, 6, '#78ab4e');
      fillPoly(ctx, [[-17, 12], [16, 12], [25, 7], [23, 17], [-12, 18]], 'rgba(42, 18, 54, 0.28)');
      strokeOutlinePoly(ctx, [[-19, -11], [-12, -16], [23, -16], [16, -11]], shadeHex(adobeCol, 22), '#593622');
      strokeOutlinePoly(ctx, [[16, -11], [23, -16], [23, 7], [16, 12]], shadeHex(adobeCol, -36), '#593622');
      outlineRect(ctx, -19, -11, 36, 23, adobeCol, '#593622');
      rect(ctx, -17, -9, 32, 3, shadeHex(adobeCol, 22));
      for (let vx = -14; vx <= 10; vx += 6) {
        rect(ctx, vx + 1, -4, 3, 2, 'rgba(35, 14, 7, 0.32)');
        rect(ctx, vx, -6, 3, 3, '#5c311b');
      }
      outlineRect(ctx, -14, -1, 9, 8, '#72abc2', trimCol);
      rect(ctx, -12, 1, 3, 3, '#d4f5ff');
      outlineRect(ctx, 2, 0, 9, 11, '#6e4326', '#3b1f12');
      rect(ctx, 4, 11, 5, 5, '#d9c49e');
      rect(ctx, 12, 6, 4, 5, '#c85232');
      rect(ctx, 13, 3, 2, 4, '#4f8c42');
      rect(ctx, -16, 10, 3, 3, '#f2c14e');
    } else if (style === 'ranch') {
      // 3/4 Wide Stardew-style Moab Ranch Home with shaded side wall, hipped roof & chimney!
      rect(ctx, -28, -10, 60, 28, '#74a84b');
      rect(ctx, -26, -8, 56, 24, '#87bd59');
      for (let fx = -26; fx <= 26; fx += 8) {
        rect(ctx, fx, 15, 3, 3, '#8f5932');
      }
      fillPoly(ctx, [[-23, 11], [22, 11], [32, 5], [29, 16], [-18, 17]], 'rgba(38, 16, 8, 0.28)');
      strokeOutlinePoly(ctx, [[21, -7], [28, -12], [28, 6], [21, 11]], shadeHex(wallCol, -36), '#52311d');
      strokeOutlinePoly(ctx, [[23, -6], [30, -11], [25, -20], [18, -15]], shadeHex(roofCol, -38), '#3b1f12');
      outlineRect(ctx, -25, -7, 46, 18, wallCol, '#52311d');
      rect(ctx, -23, -5, 42, 3, 'rgba(35, 14, 7, 0.24)');
      strokeOutlinePoly(ctx, [[-27, -6], [23, -6], [18, -16], [-21, -16]], roofCol, '#3b1f12');
      rect(ctx, -20, -14, 37, 2, shadeHex(roofCol, 24));
      for (let sx = -21; sx <= 13; sx += 9) rect(ctx, sx, -10, 5, 2, shadeHex(roofCol, -18));
      outlineRect(ctx, -21, -1, 10, 7, '#7cb2c7', '#4a2e1d');
      rect(ctx, -19, 1, 4, 2, '#d4f2ff');
      outlineRect(ctx, -6, 0, 8, 10, trimCol, '#3b1f12');
      rect(ctx, -5, 11, 6, 6, '#dfd0b0');
      outlineRect(ctx, 6, -1, 10, 7, '#7cb2c7', '#4a2e1d');
      strokeOutlinePoly(ctx, [[16, -21], [19, -23], [19, -16], [16, -14]], '#703520', '#3b1f12');
      outlineRect(ctx, 11, -21, 6, 7, '#a85a3a', '#3b1f12');
    } else if (style === 'motel') {
      // 3/4 Classic Moab Desert Resort / Motel Wing with shaded side wall & deep recessed breezeway!
      rect(ctx, -30, -14, 64, 32, '#d6c29e');
      fillPoly(ctx, [[-25, 12], [24, 12], [33, 6], [30, 18], [-20, 18]], 'rgba(38, 16, 8, 0.30)');
      strokeOutlinePoly(ctx, [[23, -10], [30, -15], [30, 7], [23, 12]], '#c2b090', '#4d2b18');
      strokeOutlinePoly(ctx, [[-29, -17], [-22, -22], [32, -22], [25, -17]], shadeHex(trimCol, 22), '#2b1810');
      strokeOutlinePoly(ctx, [[25, -17], [32, -22], [32, -14], [25, -9]], shadeHex(trimCol, -36), '#2b1810');
      outlineRect(ctx, -27, -10, 50, 22, '#f2e4ca', '#4d2b18');
      rect(ctx, -25, -8, 46, 3, 'rgba(35, 14, 7, 0.25)');
      outlineRect(ctx, -29, -17, 54, 8, trimCol, '#2b1810');
      rect(ctx, -26, -15, 48, 3, shadeHex(trimCol, 24));
      // Second-story walkway casting shadow onto ground-floor doors!
      rect(ctx, -25, 1, 46, 3, 'rgba(35, 14, 7, 0.26)');
      rect(ctx, -25, -2, 46, 3, '#c7a476');
      for (let mx = -22; mx <= 10; mx += 16) {
        outlineRect(ctx, mx, 2, 7, 9, '#7a4726', '#3b1f12');
        rect(ctx, mx + 9, 2, 5, 5, '#7cb2c7');
      }
      rect(ctx, -28, 13, 10, 4, '#589444');
      rect(ctx, 18, 13, 10, 4, '#589444');
    } else if (style === 'garden') {
      // 3/4 Cozy Stardew Valley Fenced Backyard Garden with veggie crops & 3D wooden shed!
      ctx.fillStyle = 'rgba(43, 22, 12, 0.16)';
      ctx.fillRect(-19, 11, 42, 5);
      outlineRect(ctx, -21, -11, 44, 24, '#78ab4e', '#8f5c34');
      rect(ctx, -19, -9, 40, 20, '#8fc45e');
      outlineRect(ctx, -16, -6, 15, 7, '#754d2b', '#4d2f18');
      rect(ctx, -14, -5, 3, 3, '#4f8c42');
      rect(ctx, -8, -5, 3, 3, '#f2c14e');
      rect(ctx, -4, -5, 2, 3, '#e85d4a');
      outlineRect(ctx, -16, 3, 15, 7, '#754d2b', '#4d2f18');
      rect(ctx, -13, 4, 3, 3, '#e85d4a');
      rect(ctx, -7, 4, 3, 3, '#72c254');
      fillPoly(ctx, [[5, 7], [16, 7], [22, 3], [20, 10], [8, 10]], 'rgba(38, 16, 8, 0.25)');
      strokeOutlinePoly(ctx, [[15, -8], [20, -11], [20, 4], [15, 7]], '#8c5d33', '#4d2b18');
      strokeOutlinePoly(ctx, [[17, -13], [22, -16], [22, -10], [17, -7]], '#5c2818', '#3b1f12');
      outlineRect(ctx, 3, -8, 13, 15, '#c48f5a', '#4d2b18');
      outlineRect(ctx, 1, -13, 17, 6, '#8c432b', '#3b1f12');
      rect(ctx, 7, 0, 5, 6, '#5c311b');
    } else {
      // 3/4 Cozy Stardew Valley Pitched-Roof Cottage with shaded right wall, hip roof & garden path!
      rect(ctx, -24, -10, 52, 28, '#78ab4e');
      rect(ctx, -22, -8, 48, 24, '#8cc25c');
      fillPoly(ctx, [[-17, 12], [16, 12], [26, 6], [23, 17], [-12, 18]], 'rgba(38, 16, 8, 0.28)');
      strokeOutlinePoly(ctx, [[15, -6], [22, -11], [22, 7], [15, 12]], shadeHex(wallCol, -36), '#593622');
      strokeOutlinePoly(ctx, [[17, -5], [24, -10], [19, -20], [12, -15]], shadeHex(roofCol, -38), '#3b1f12');
      outlineRect(ctx, -19, -6, 35, 18, wallCol, '#593622');
      rect(ctx, -17, -4, 31, 3, 'rgba(35, 14, 7, 0.24)');
      strokeOutlinePoly(ctx, [[-21, -5], [17, -5], [12, -16], [-15, -16]], roofCol, '#3b1f12');
      rect(ctx, -14, -14, 25, 2, shadeHex(roofCol, 24));
      for (let sx = -15; sx <= 9; sx += 8) rect(ctx, sx, -9, 4, 2, shadeHex(roofCol, -18));
      strokeOutlinePoly(ctx, [[-10, -21], [-7, -23], [-7, -16], [-10, -14]], '#703520', '#3b1f12');
      outlineRect(ctx, -15, -21, 5, 7, '#a85a3a', '#3b1f12');
      outlineRect(ctx, -14, 0, 9, 7, '#6fa3b8', '#4a2e1d');
      rect(ctx, -12, 2, 3, 2, '#d4f2ff');
      rect(ctx, -14, 7, 9, 2, '#e85d4a');
      outlineRect(ctx, 2, 0, 8, 11, trimCol, '#3b1f12');
      rect(ctx, 7, 5, 2, 2, '#ffd966');
      rect(ctx, 3, 12, 6, 5, '#dfd0b0');
      rect(ctx, -17, 13, 3, 3, '#f25c54');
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
    // Use crisp 4-frame Pixelorama walk-cycle sprite sheet when loaded (with graceful procedural fallback!)
    if (ns.SpriteSheets && ns.SpriteSheets.isReady('hiker')) {
      const shirtHex = String(person.shirt || '').toLowerCase();
      let row = 0;
      if (shirtHex.includes('2f8') || shirtHex.includes('2a9') || shirtHex.includes('3b9') || shirtHex.includes('3b6')) row = 1;
      else if (shirtHex.includes('f0b') || shirtHex.includes('f4a') || shirtHex.includes('ffd')) row = 2;
      else if (shirtHex.includes('6a4') || shirtHex.includes('457')) row = 3;
      else if (shirtHex.includes('4d8') || shirtHex.includes('58a')) row = 4;
      else if (shirtHex.includes('d94') || shirtHex.includes('e63') || shirtHex.includes('c83') || shirtHex.includes('b84')) row = 5;
      const moving = person.moving !== false;
      const animT = moving ? t : 0;
      const fps = Math.max(5, Math.min(10, Math.round((person.strideRate || 7))));
      ns.SpriteSheets.drawAnimated(ctx, 'hiker', row, animT, person.phase || 0, rx, ry + 5, { scale: 0.84, fps });
      if (person.dog) {
        const dogBob = Math.round(Math.abs(Math.sin(t * 11 + (person.phase || 0))));
        rect(ctx, rx + 7, ry + 1 - dogBob, 5, 3, person.dog);
        rect(ctx, rx + 11, ry - 1 - dogBob, 3, 3, person.dog);
        rect(ctx, rx + 6, ry - dogBob, 1, 2, '#fff4d6');
      }
      return;
    }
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
    if (ns.SpriteSheets && ns.SpriteSheets.isReady('cyclist')) {
      const sh = String(rider.shirt || '').toLowerCase();
      const row = sh.includes('2a9') ? 1 : (sh.includes('3b6') || sh.includes('3b9') ? 2 : 0);
      ns.SpriteSheets.drawAnimated(ctx, 'cyclist', row, t, rider.phase || 0, rx, ry + 4, {
        scale: 0.86,
        flipX: rider.dir < 0,
      });
      return;
    }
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

    if (ns.SpriteSheets && ns.SpriteSheets.isReady('birds')) {
      const rowMap = (ns.SPRITE_MANIFEST && ns.SPRITE_MANIFEST.birds && ns.SPRITE_MANIFEST.birds.rowByGuild) || {};
      const row = rowMap[guild] != null ? rowMap[guild] : 4;
      if (guild === 'raptor' || guild === 'corvid') {
        ctx.fillStyle = isNight ? 'rgba(20, 14, 34, 0.10)' : 'rgba(43, 18, 10, 0.14)';
        ctx.fillRect(bx + 6, by + 24, 12, 4);
      }
      const flipX = typeof bird.vx === 'number' ? bird.vx < 0 : (Math.cos(t * (bird.speed || 0.3) + phase) < 0 && bird.mode === 'circle');
      const sc = guild === 'raptor' ? 0.96 : (guild === 'waterbird' ? 0.92 : (guild === 'songbird' ? 0.72 : 0.86));
      ns.SpriteSheets.drawAnimated(ctx, 'birds', row, t, phase, bx, by, {
        scale: sc,
        flipX,
        alpha: isNight ? 0.72 : 1,
      });
      return;
    }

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

  // OCTOPATH TRAVELER II / MOAB ORNAMENTAL CAST-IRON STREETLAMP!
  // Supports 'double' (twin-globe Main St / Center St boulevard lamp with flower baskets & banner!)
  // and 'single' (shepherd's-crook side-street heritage lamp!)
  function drawStreetlamp(ctx, x, y, lightsOn, variant) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const isDouble = variant !== 'single';

    // Diagonal cool-plum cast pole shadow onto the sidewalk!
    ctx.fillStyle = 'rgba(38, 16, 52, 0.28)';
    fillPoly(ctx, [
      [rx - 2, ry + 2],
      [rx + 3, ry + 2],
      [rx + 14, ry - 4],
      [rx + 11, ry - 6],
    ], 'rgba(38, 16, 52, 0.25)');

    // Fluted cast-iron octagonal pedestal base + dark metallic charcoal-slate shaft with specular rim
    rect(ctx, rx - 4, ry + 1, 9, 3, '#1e1c28');
    rect(ctx, rx - 3, ry - 2, 7, 4, '#363a4a');
    rect(ctx, rx - 2, ry - 1, 2, 2, '#68738c'); // sunlit metallic highlight!
    rect(ctx, rx - 1, ry - 23, 3, 22, '#242733');
    rect(ctx, rx - 1, ry - 22, 1, 20, '#5a637a'); // left sunlit shaft highlight

    const globeFill = lightsOn ? '#fff6b0' : '#dcecf2';
    const globeCore = lightsOn ? '#ffffff' : '#f7fdff';

    if (isDouble) {
      // Twin-arm wrought-iron Moab Main Street boulevard crossbar!
      rect(ctx, rx - 9, ry - 21, 19, 2, '#242733');
      rect(ctx, rx - 8, ry - 19, 2, 2, '#3a4052');
      rect(ctx, rx + 7, ry - 19, 2, 2, '#3a4052');
      // Decorative Moab crimson-gold mini street banner & hanging terracotta flower basket!
      if (variant === 'banner') {
        rect(ctx, rx + 2, ry - 16, 4, 8, '#c84630');
        rect(ctx, rx + 3, ry - 14, 2, 3, '#ffd166');
      }
      // Tiny hanging flower basket on left arm
      rect(ctx, rx - 8, ry - 16, 4, 3, '#8c4b2d');
      rect(ctx, rx - 9, ry - 18, 6, 2, '#4ea352');
      rect(ctx, rx - 7, ry - 18, 2, 2, '#ff6b7a');

      // Twin luminous glass globe lanterns with wrought-iron finial caps!
      [-8, 7].forEach((gx) => {
        if (lightsOn) {
          ctx.fillStyle = 'rgba(255, 226, 122, 0.34)';
          ctx.fillRect(rx + gx - 4, ry - 30, 10, 11);
        }
        outlineRect(ctx, rx + gx - 2, ry - 28, 6, 7, globeFill, '#242733');
        rect(ctx, rx + gx, ry - 26, 2, 3, globeCore);
        rect(ctx, rx + gx - 1, ry - 30, 4, 2, '#1e1c28'); // finial cap!
      });
    } else {
      // Classic single shepherd's-crook side-street heritage lamp!
      if (lightsOn) {
        ctx.fillStyle = 'rgba(255, 226, 122, 0.30)';
        ctx.fillRect(rx - 5, ry - 30, 11, 11);
      }
      outlineRect(ctx, rx - 3, ry - 28, 7, 7, globeFill, '#242733');
      rect(ctx, rx - 1, ry - 26, 3, 3, globeCore);
      rect(ctx, rx - 2, ry - 30, 5, 2, '#1e1c28');
    }
  }

  // RICH 16-BIT DOWNTOWN MOAB SIDEWALK STREETSCAPE PROPS (Brick Tree Grates, Benches, Bike Racks, Hydrants, Traffic Signals!)
  function drawSidewalkProp(ctx, x, y, kind, variant) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);
    if (kind === 'tree_grate') {
      // Authentic Moab Main St Red-Brick Tree Well + Wrought-Iron Grate + Compact Sculpted Shade Tree!
      outlineRect(ctx, -7, -2, 14, 10, '#a8513c', '#4a232b');
      rect(ctx, -5, 0, 10, 6, '#3a2c38'); // dark iron tree grate
      rect(ctx, -3, 1, 6, 4, '#59424f');
      // Soft royal-plum canopy ground shadow
      ctx.fillStyle = 'rgba(38, 16, 52, 0.24)';
      ctx.fillRect(-6, 5, 16, 6);
      // Trunk + lush layered emerald/chartreuse compact downtown canopy!
      rect(ctx, -2, -10, 4, 13, '#6e3f24');
      rect(ctx, -1, -9, 2, 10, '#965c36');
      outlineRect(ctx, -10, -23, 20, 15, '#3b8c4c', '#233b30');
      rect(ctx, -8, -22, 16, 9, '#5eb854');
      rect(ctx, -6, -21, 9, 4, '#9ce06c'); // butter-lime sunlit crown!
      rect(ctx, -8, -12, 16, 3, '#275c42'); // cool pine-teal under-canopy!
    } else if (kind === 'bench') {
      // Warm Cedar & Cast-Iron Moab Downtown Sidewalk Bench!
      ctx.fillStyle = 'rgba(38, 16, 52, 0.24)';
      ctx.fillRect(-7, 2, 16, 4);
      rect(ctx, -8, -4, 2, 7, '#242733');
      rect(ctx, 6, -4, 2, 7, '#242733');
      outlineRect(ctx, -8, -5, 16, 6, '#a66236', '#2b162d');
      rect(ctx, -6, -4, 12, 2, '#d9935b');
    } else if (kind === 'bike_rack') {
      // Black Steel Moab Bike Rack with Two Tiny Colorful Mountain Bikes!
      ctx.fillStyle = 'rgba(38, 16, 52, 0.20)';
      ctx.fillRect(-9, 2, 18, 3);
      rect(ctx, -8, 1, 16, 2, '#3a404d');
      [-6, 0, 6].forEach((bx) => rect(ctx, bx, -3, 2, 5, '#4c5466'));
      // Bike 1 (tangerine) & Bike 2 (turquoise)
      rect(ctx, -8, -4, 3, 4, '#242629');
      rect(ctx, -3, -4, 3, 4, '#242629');
      rect(ctx, -7, -6, 6, 2, '#f0b429');
      rect(ctx, 1, -4, 3, 4, '#242629');
      rect(ctx, 6, -4, 3, 4, '#242629');
      rect(ctx, 2, -6, 6, 2, '#2a9d8f');
    } else if (kind === 'hydrant') {
      // Classic Bright Red Downtown Moab Fire Hydrant!
      ctx.fillStyle = 'rgba(38, 16, 52, 0.26)';
      ctx.fillRect(-2, 1, 7, 3);
      outlineRect(ctx, -3, -6, 6, 8, '#d93848', '#2b162d');
      rect(ctx, -4, -4, 8, 2, '#e85d68');
      rect(ctx, -2, -7, 4, 2, '#fff0c2');
    } else if (kind === 'trash_bin') {
      // Moab Sidewalk Iron Trash Can + Vintage Newspaper Box!
      ctx.fillStyle = 'rgba(38, 16, 52, 0.22)';
      ctx.fillRect(-5, 1, 13, 3);
      outlineRect(ctx, -6, -6, 6, 8, '#366e66', '#242733');
      rect(ctx, -5, -5, 4, 2, '#59a699');
      outlineRect(ctx, 1, -5, 6, 7, '#c84630', '#242733');
      rect(ctx, 2, -3, 4, 3, '#fff7e6');
    } else if (kind === 'cafe_patio') {
      // Sidewalk Bistro Umbrella Table + Two Chairs!
      const col = variant % 2 === 0 ? '#c83e2b' : '#2a9d8f';
      ctx.fillStyle = 'rgba(38, 16, 52, 0.24)';
      ctx.fillRect(-6, 1, 15, 6);
      rect(ctx, -7, -1, 3, 4, '#5c311b');
      rect(ctx, 4, -1, 3, 4, '#5c311b');
      outlineRect(ctx, -7, -10, 14, 8, col, '#2b162d');
      rect(ctx, -2, -9, 4, 6, '#fff8e6');
      rect(ctx, -1, -2, 2, 5, '#47362e');
    } else if (kind === 'traffic_signal') {
      // Downtown Main St Intersection Traffic Signal Post with Red/Amber/Green Glow!
      ctx.fillStyle = 'rgba(38, 16, 52, 0.24)';
      ctx.fillRect(-1, 1, 8, 3);
      rect(ctx, -1, -18, 3, 20, '#242733');
      outlineRect(ctx, -3, -24, 7, 11, '#2d323e', '#14141c');
      rect(ctx, -1, -22, 3, 2, '#ff4d4d');
      rect(ctx, -1, -19, 3, 2, '#ffd166');
      rect(ctx, -1, -16, 3, 2, '#4ae37b');
    }
    ctx.restore();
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

  // Bespoke 16-Bit Lifted Moab 4x4 Jeep Wrangler Rock-Crawler (chunky mud tires, roll-cage, spare tire & KC roof lights!)
  function drawMoabJeep4x4(ctx, x, y, color, isVertical, dir, t) {
    if (ns.SpriteSheets && ns.SpriteSheets.isReady('jeep4x4')) {
      const colL = String(color || '').toLowerCase();
      const row = colL.includes('f0b') ? 1 : (colL.includes('2a9') || colL.includes('3b9') ? 2 : 0);
      if (isVertical && ns.SpriteSheets.isReady('jeepV')) {
        ns.SpriteSheets.drawAnimated(ctx, 'jeepV', row, t || 0, 0, x, y, { scale: 0.96, flipY: dir < 0 });
        return;
      }
      ns.SpriteSheets.drawAnimated(ctx, 'jeep4x4', row, t || 0, 0, x, y + 3, { scale: 0.94, flipX: dir < 0 });
      return;
    }
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (isVertical) ctx.rotate(dir >= 0 ? Math.PI / 2 : -Math.PI / 2);
    else if (dir < 0) ctx.scale(-1, 1);

    // Subtle sandstone dust puff trailing behind the rock-crawler!
    ctx.fillStyle = 'rgba(247, 212, 168, 0.45)';
    ctx.fillRect(-17, -4, 5, 7);
    ctx.fillStyle = 'rgba(42, 18, 54, 0.34)';
    ctx.fillRect(-10, -6, 22, 15);
    // 4 Oversized chunky black Moab off-road tires jutting past fenders!
    [[-8, -9], [4, -9], [-8, 5], [4, 5]].forEach(([tx, ty]) => {
      rect(ctx, tx, ty, 6, 4, '#1c1824');
      rect(ctx, tx + 2, ty + 1, 2, 2, '#5e6472');
    });
    // Jeep chassis body
    outlineRect(ctx, -10, -7, 21, 14, color, '#261426');
    rect(ctx, -8, -5, 17, 3, shadeHex(color, 26));
    // Open black roll-cage & windshield
    rect(ctx, -6, -5, 11, 10, '#2a2233');
    rect(ctx, 2, -4, 4, 8, '#9ce0f5');
    // Rear-mounted full-size spare tire!
    outlineRect(ctx, -13, -4, 4, 8, '#241e26', '#140f17');
    // Glowing golden KC off-road headlights & roof lightbar!
    rect(ctx, 10, -6, 2, 3, '#fff7a8');
    rect(ctx, 10, 3, 2, 3, '#fff7a8');
    rect(ctx, 3, -5, 2, 10, '#ffe066');
    ctx.restore();
  }

  // Vibrant Animated 16-Bit Colorado River Whitewater Raft with crew helmets, paddles & frothy wake!
  function drawRiverRaft(ctx, x, y, color, t, phase) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    if (ns.SpriteSheets && ns.SpriteSheets.isReady('raft')) {
      const colL = String(color || '').toLowerCase();
      const row = colL.includes('e63') ? 1 : (colL.includes('38b') || colL.includes('38a') ? 2 : 0);
      const bob = Math.sin((t || 0) * 4.5 + (phase || 0)) * 1.1;
      ns.SpriteSheets.drawAnimated(ctx, 'raft', row, t || 0, phase || 0, rx, ry + bob, { scale: 0.88 });
      return;
    }
    const bob = Math.sin(t * 4.5 + (phase || 0)) * 1.1;
    const stroke = Math.sin(t * 7 + (phase || 0)) > 0 ? 1 : -1;
    ctx.save();
    ctx.translate(rx, Math.round(ry + bob));
    // Frothy whitewater V-wake trailing behind raft
    ctx.fillStyle = 'rgba(245, 254, 255, 0.65)';
    ctx.fillRect(10, -3, 6, 2);
    ctx.fillRect(10, 2, 6, 2);
    ctx.fillRect(15, -1, 4, 2);
    // Soft river shadow
    ctx.fillStyle = 'rgba(22, 62, 84, 0.36)';
    ctx.fillRect(-9, -4, 20, 11);
    // Inflatable pontoon hull
    outlineRect(ctx, -10, -6, 20, 11, color || '#ffd166', '#2a1830');
    rect(ctx, -7, -3, 14, 5, '#3b5875'); // inner raft floor
    rect(ctx, -8, -5, 16, 2, shadeHex(color || '#ffd166', 28));
    // Two tiny colorful rafter helmets + animated dipping oars!
    rect(ctx, -4, -3, 3, 3, '#e63946');
    rect(ctx, 3, -2, 3, 3, '#2ec4b6');
    rect(ctx, -4 + stroke, -9, 2, 5, '#f7e6c4');
    rect(ctx, 3 - stroke, 4, 2, 5, '#f7e6c4');
    ctx.restore();
  }

  // Real UGRC SpringsNHDHighRes Crystal Desert Spring / Seep Pool (*Sea of Stars* aqua-mint spring + maidenhair ferns!)
  function drawUgrcSpring(ctx, x, y, name) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);
    // Soft lush fern oasis halo
    ctx.fillStyle = 'rgba(46, 128, 84, 0.42)';
    ctx.fillRect(-10, -5, 20, 10);
    // Cool plum wet sandstone rim + crystal aqua-mint spring pool!
    outlineRect(ctx, -8, -4, 16, 8, '#3cc4d4', '#40203b');
    rect(ctx, -6, -2, 12, 4, '#8ff7f2');
    rect(ctx, -3, -2, 5, 2, '#f5feff');
    // Tiny maidenhair fern tufts flanking the spring
    rect(ctx, -10, -5, 4, 3, '#3b8c52');
    rect(ctx, 6, 2, 4, 3, '#6cc464');
    if (name) {
      ctx.font = 'bold 7px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const tw = ctx.measureText(name).width + 8;
      ctx.fillStyle = 'rgba(38, 22, 46, 0.78)';
      ctx.fillRect(-tw / 2, 6, tw, 10);
      ctx.fillStyle = '#c4f7f5';
      ctx.fillText(name, 0, 7);
    }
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

  // ===== GRAND COUNTY COURTHOUSE EDITORIAL-CARTOON SATIRE & ARCHES SHUTTLE GAG SPRITES =====

  // 16-Bit Suited Cartoon County Commissioner (7 distinct unnamed politicians with animated editorial-cartoon actions!)
  function drawCommissionerSprite(ctx, x, y, opts, t) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const action = opts.action || 'shovel';
    const dir = opts.dir === -1 ? -1 : 1;
    const ph = opts.phase || 0;
    const suit = opts.suit || '#2f3a4f';
    const suitLight = shadeHex(suit, 22);
    const tie = opts.tie || '#d93848';
    const skin = opts.skin || '#f4c7a1';
    const hair = opts.hair || '#c8ccd4';

    ctx.save();
    ctx.translate(rx, ry);

    if (action === 'coffee') {
      // Lounging lazily in a tiny striped lawn chair with a steaming coffee mug!
      ctx.fillStyle = 'rgba(35, 16, 8, 0.28)';
      ctx.fillRect(-7, 3, 14, 4);
      // Striped red-and-cream folding lawn chair
      outlineRect(ctx, -6, -6, 12, 9, '#c83e2b', '#2b1810');
      rect(ctx, -4, -4, 8, 2, '#fff5dc');
      rect(ctx, -4, 0, 8, 2, '#fff5dc');
      rect(ctx, -6, 2, 2, 4, '#cfd6df');
      rect(ctx, 4, 2, 2, 4, '#cfd6df');
      // Seated suited commissioner leaning back
      outlineRect(ctx, -4, -7, 8, 7, suit, '#2b1810');
      rect(ctx, -1, -6, 2, 5, '#ffffff');
      rect(ctx, -1, -5, 2, 4, tie);
      outlineRect(ctx, -3, -12, 6, 5, skin, '#2b1810');
      rect(ctx, -3, -13, 6, 2, hair);
      rect(ctx, -2, -10, 1, 1, '#2b1810');
      rect(ctx, 1, -10, 1, 1, '#2b1810');
      // Coffee mug + tiny rising steam wisp
      const sip = Math.sin(t * 2.8 + ph) > 0.45 ? -2 : 0;
      outlineRect(ctx, 4, -7 + sip, 4, 4, '#fff8e1', '#2b1810');
      rect(ctx, 5, -6 + sip, 2, 1, '#6b3e26');
      const steamY = Math.round(((t * 6 + ph) % 4));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(5, -10 + sip - steamY, 2, 2);
      ctx.restore();
      return;
    }

    const cycle = Math.sin(t * 4.8 + ph);
    const bob = action === 'stamp' ? (cycle > 0.35 ? 1 : -1) : Math.abs(cycle) * 0.7;
    ctx.translate(0, Math.round(-bob));

    // Ground shadow
    ctx.fillStyle = 'rgba(35, 16, 8, 0.28)';
    ctx.fillRect(-5, 4, 10, 3);
    // Dress trousers & shoes
    rect(ctx, -3, 1, 2, 4, '#242936');
    rect(ctx, 1, 1, 2, 4, '#242936');
    // Suit jacket + crisp shirt & bright tie
    outlineRect(ctx, -4, -5, 8, 7, suit, '#2b1810');
    rect(ctx, -3, -4, 2, 5, suitLight);
    rect(ctx, -1, -4, 2, 5, '#f7f4ec');
    rect(ctx, 0, -4, 1, 4, tie);
    // Head + distinctive politician hair / bald top + pixel eyes
    outlineRect(ctx, -3, -10, 6, 5, skin, '#2b1810');
    if (opts.bald) {
      rect(ctx, -3, -10, 1, 2, hair);
      rect(ctx, 2, -10, 1, 2, hair);
      rect(ctx, -1, -10, 2, 1, '#ffe4c7'); // shiny bald highlight
    } else {
      rect(ctx, -3, -11, 6, 2, hair);
    }
    rect(ctx, -2, -8, 1, 1, '#2b1810');
    rect(ctx, 1, -8, 1, 1, '#2b1810');

    if (action === 'shovel') {
      // Rhythmic two-phase shoveling & tossing cash into the Money Pit!
      const swing = Math.sin(t * 4.6 + ph);
      const lift = swing > 0.15 ? -3 : 1;
      const reach = dir * (5 + Math.round(swing * 2));
      // Shovel wooden shaft + metal scoop blade
      ctx.strokeStyle = '#6e4020';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dir * 2, -3);
      ctx.lineTo(reach + dir * 4, 1 + lift);
      ctx.stroke();
      outlineRect(ctx, reach + (dir > 0 ? 2 : -7), lift, 5, 4, '#8b96a6', '#2b1810');
      // Heap of bright green pixel cash on the shovel!
      if (swing > -0.25) {
        rect(ctx, reach + (dir > 0 ? 3 : -6), lift - 2, 4, 3, '#4fd165');
        rect(ctx, reach + (dir > 0 ? 4 : -5), lift - 1, 2, 1, '#d7ffcf');
      }
    } else if (action === 'scissors') {
      // Giant gleaming golden ribbon-cutting scissors opening & snipping!
      const snip = Math.sin(t * 5.2 + ph) > 0.1 ? 1 : 0;
      const sx = dir * 5;
      rect(ctx, sx - 1, -4, 3, 3, '#ffd166'); // golden finger rings
      rect(ctx, sx + dir * 2, -5 - snip, 6, 2, '#fff099'); // upper blade
      rect(ctx, sx + dir * 2, -2 + snip, 6, 2, '#e0a426'); // lower blade
      rect(ctx, sx + dir * 2, -3, 2, 1, '#2b1810'); // pivot screw
    } else if (action === 'stamp') {
      // Giant chunky wooden & red rubber stamp slamming down ("APPROVED!")
      const slam = Math.sin(t * 4.2 + ph);
      const stampY = slam > 0.35 ? 1 : -4;
      const sx = dir * 6;
      outlineRect(ctx, sx - 3, stampY - 4, 6, 5, '#8c4b24', '#2b1810'); // wood handle
      outlineRect(ctx, sx - 4, stampY, 8, 3, '#d93848', '#2b1810'); // red rubber pad
      if (slam > 0.45) {
        rect(ctx, sx - 5, stampY + 2, 2, 2, '#ff5263');
        rect(ctx, sx + 4, stampY + 2, 2, 2, '#ff5263');
      }
    } else if (action === 'megaphone') {
      // Barking orders through a yellow & red megaphone with animated "! ? !" comic pips!
      const mx = dir * 4;
      outlineRect(ctx, mx, -7, 6, 4, '#ffd166', '#2b1810');
      rect(ctx, mx + (dir > 0 ? 4 : 0), -8, 2, 6, '#e63946');
      const pulse = ((t * 3.6 + ph) % 1 + 1) % 1;
      const bx = mx + dir * (8 + Math.round(pulse * 7));
      const by = -11 - Math.round(pulse * 3);
      ctx.globalAlpha = Math.max(0.25, 1 - pulse * 0.75);
      // Tiny comic exclamation / speech burst
      outlineRect(ctx, bx - 2, by - 5, 7, 7, '#fff9d6', '#2b1810');
      rect(ctx, bx + 1, by - 4, 1, 3, '#d93848');
      rect(ctx, bx + 1, by, 1, 1, '#d93848');
    }

    ctx.restore();
  }

  // Dug-Out Sandstone "Taxpayer Money Pit" ($500K / 4-3 Vote) + TRT Cash Wheelbarrow + Rising Bills & Flames!
  function drawCourthouseMoneyPit(ctx, x, y, t, lightsOn) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);

    // Warm night/dusk glow cast by the burning pixel cash pit!
    if (lightsOn) {
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
      grad.addColorStop(0, 'rgba(255, 166, 56, 0.45)');
      grad.addColorStop(1, 'rgba(255, 120, 30, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp auto-sized 2-line 16-bit satire billboard helper (always legible, never clips!)
    function drawSatireBoard(cx, cy, line1, line2, hdrBg, hdrFg, bodyFg, posts) {
      ctx.save();
      ctx.font = 'bold 6px monospace';
      const w1 = ctx.measureText(line1).width;
      const w2 = line2 ? ctx.measureText(line2).width : 0;
      const bw = Math.max(36, Math.ceil(Math.max(w1, w2)) + 10);
      const bh = line2 ? 17 : 10;
      const bx = Math.round(cx - bw / 2);
      const by = Math.round(cy - bh);
      if (posts !== false) {
        rect(ctx, bx + 4, by + bh - 1, 2, 7, '#59331c');
        rect(ctx, bx + bw - 6, by + bh - 1, 2, 7, '#59331c');
      }
      outlineRect(ctx, bx, by, bw, bh, '#fff8e3', '#2b1810');
      rect(ctx, bx + 1, by + 1, bw - 2, 8, hdrBg || '#2a8c8f');
      ctx.textAlign = 'center';
      ctx.fillStyle = hdrFg || '#ffffff';
      ctx.fillText(line1, Math.round(cx), by + 7);
      if (line2) {
        ctx.fillStyle = bodyFg || '#a82323';
        ctx.fillText(line2, Math.round(cx), by + 14.5);
      }
      ctx.restore();
    }

    // Bold two-line "ARCHES SHUTTLE / $500K (4-3)" wooden billboard right behind pit rim!
    drawSatireBoard(-4, -16, 'ARCHES SHUTTLE', '$500K (4-3)', '#2a8c8f', '#fffdf5', '#a82323', true);

    // Prefer 6-frame Pixelorama Courthouse Money Pit sprite sheet (roaring flames + flying $ bills + sunk shuttle!)
    if (ns.SpriteSheets && ns.SpriteSheets.isReady('moneyPit')) {
      // Overflowing "TRT / BUDGET" wooden wheelbarrow of cash beside the left pit edge
      outlineRect(ctx, -29, 3, 12, 7, '#8c532b', '#2b1810');
      rect(ctx, -31, 6, 3, 2, '#5c311b');
      rect(ctx, -19, 9, 4, 4, '#242936');
      rect(ctx, -28, 0, 10, 4, '#48c75e');
      rect(ctx, -26, -1, 6, 2, '#a8f7b0');
      ns.SpriteSheets.drawAnimated(ctx, 'moneyPit', 0, t || 0, 0.15, 0, 2, { scale: 0.96 });
      ctx.restore();
      return;
    }

    // Outer excavated red-earth dirt berm + shadowed oval money crater
    ctx.fillStyle = '#a8693c';
    ctx.beginPath();
    ctx.ellipse(0, 1, 19, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3b1f12';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#381e15';
    ctx.beginPath();
    ctx.ellipse(0, 1, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f100d';
    ctx.beginPath();
    ctx.ellipse(0, 2, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Piles of green pixel cash + half-sunk miniature Arches Shuttle bus nose burning inside the pit!
    rect(ctx, -10, 0, 5, 3, '#44b857');
    rect(ctx, 4, 1, 6, 3, '#3ca34d');
    rect(ctx, -5, 2, 5, 2, '#78e382');
    // Half-sunk mini teal-and-white Arches Shuttle bus nose sticking up out of the flames!
    outlineRect(ctx, -4, -4, 9, 6, '#f5f2e9', '#2b1810');
    rect(ctx, -3, -3, 7, 2, '#8ad2eb');
    rect(ctx, -3, 0, 7, 1, '#2a8c8f');
    rect(ctx, -3, -1, 2, 1, '#fff399');
    rect(ctx, 2, -1, 2, 1, '#fff399');

    // Animated flickering 3-tongue pixel flames inside the pit
    const f1 = Math.round(Math.sin(t * 14) * 2);
    const f2 = Math.round(Math.cos(t * 12 + 1.1) * 2);
    rect(ctx, -6, -5 + f1, 4, 7 - f1, '#ff4d24');
    rect(ctx, -5, -3 + f1, 2, 4, '#ffd166');
    rect(ctx, -1, -7 + f2, 5, 9 - f2, '#ff6a26');
    rect(ctx, 0, -5 + f2, 3, 5, '#fff49c');
    rect(ctx, 5, -4 - f1, 3, 6 + f1, '#ff4d24');
    rect(ctx, 6, -2 - f1, 1, 3, '#ffd166');

    // Overflowing "TRT / BUDGET" wooden wheelbarrow of cash beside the left pit edge
    outlineRect(ctx, -27, 4, 12, 7, '#8c532b', '#2b1810');
    rect(ctx, -29, 7, 3, 2, '#5c311b'); // handles
    rect(ctx, -17, 10, 4, 4, '#242936'); // wheel
    rect(ctx, -26, 1, 10, 4, '#48c75e'); // heaped cash stacks
    rect(ctx, -24, 0, 6, 2, '#a8f7b0');

    // 5 looping fluttering green dollar bills & rising smoke puffs!
    for (let i = 0; i < 5; i++) {
      const u = ((t * 0.65 + i * 0.2) % 1 + 1) % 1;
      const bx = Math.round(Math.sin(t * 3.2 + i * 1.9) * 9 + (i - 2) * 3);
      const by = Math.round(-4 - u * 18);
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.92;
      if (u < 0.62) {
        outlineRect(ctx, bx - 2, by - 1, 5, 3, '#56d468', '#1d4f28');
        rect(ctx, bx - 1, by, 3, 1, '#e1ffdb');
      } else {
        ctx.fillStyle = '#9ea6b2';
        ctx.fillRect(bx - 2, by - 2, 4, 4);
      }
    }
    ctx.restore();
  }

  // Option 2 Worthless Project Gag: Gold-Plated Traffic Cone on a Red-Velvet Pedestal + Ceremonial Ribbon!
  function drawGoldenConeMonument(ctx, x, y, t) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);

    // Ground shadow
    ctx.fillStyle = 'rgba(35, 16, 8, 0.28)';
    ctx.fillRect(-10, 3, 21, 5);

    // Stepped sandstone & crimson-velvet pedestal
    outlineRect(ctx, -9, -3, 18, 8, '#9e2230', '#2b1810');
    rect(ctx, -7, -2, 14, 2, '#d43b4c');
    rect(ctx, -5, 1, 10, 3, '#f4be37'); // shiny gold donor plaque!
    rect(ctx, -3, 2, 6, 1, '#5e3410');

    // Gleaming Gold-Plated Traffic Cone mounted on top!
    outlineRect(ctx, -6, -6, 12, 3, '#d99a1c', '#2b1810'); // heavy gold cone base
    fillPoly(ctx, [[-4, -6], [-1, -17], [1, -17], [4, -6]], '#ffd166');
    fillPoly(ctx, [[-2, -6], [-1, -16], [0, -16], [0, -6]], '#fff8bd'); // specular gleam
    rect(ctx, -3, -10, 6, 2, '#fffdf0'); // reflective gold-white cone collar
    ctx.strokeStyle = '#2b1810';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-4, -6);
    ctx.lineTo(-1, -17);
    ctx.lineTo(1, -17);
    ctx.lineTo(4, -6);
    ctx.stroke();

    // Bright crimson ceremonial ribbon stretched across two tiny gold stanchions
    rect(ctx, -13, -4, 2, 8, '#f4be37');
    rect(ctx, 11, -4, 2, 8, '#f4be37');
    const sag = Math.round(Math.sin(t * 5.2) * 1);
    rect(ctx, -11, -2 + sag, 22, 2, '#e63946');
    rect(ctx, -2, -3 + sag, 4, 4, '#ff6b78'); // center bow

    // Periodic golden sparkle glints popping around the glorious golden traffic cone!
    const sp = ((t * 2.2) % 1 + 1) % 1;
    if (sp < 0.7) {
      const sx = Math.round(Math.cos(t * 4) * 7);
      const sy = -14 + Math.round(Math.sin(t * 6) * 3);
      rect(ctx, sx, sy - 2, 1, 5, '#fffdf0');
      rect(ctx, sx - 2, sy, 5, 1, '#ffd166');
    }

    ctx.restore();
  }

  // Overworked County Staffer (scurrying paperwork tower OR sweating desk/cart clerk + "0% COLA" memo easel!)
  function drawOverworkedStaffSprite(ctx, x, y, opts, t) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const role = opts.role || 'paperwork';
    ctx.save();
    ctx.translate(rx, ry);

    if (role === 'easel') {
      // Tiny wooden lawn easel displaying "0% COLA" memo sign beside the bossy commissioners!
      ctx.fillStyle = 'rgba(35, 16, 8, 0.25)';
      ctx.fillRect(-9, 2, 19, 3);
      rect(ctx, -6, -1, 2, 5, '#6b3e22');
      rect(ctx, 5, -1, 2, 5, '#6b3e22');
      outlineRect(ctx, -14, -11, 28, 11, '#fff7e1', '#2b1810');
      rect(ctx, -12, -9, 24, 2, '#c83e2b');
      ctx.fillStyle = '#2b1810';
      ctx.font = 'bold 5.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('0% COLA', 0, -2);
      ctx.restore();
      return;
    }

    if (role === 'paperwork') {
      const stride = Math.sin(t * 11 + (opts.phase || 0));
      const bob = Math.abs(stride) * 1.1;
      const legL = stride > 0.2 ? -1 : 1;
      ctx.translate(0, Math.round(-bob));
      ctx.fillStyle = 'rgba(35, 16, 8, 0.28)';
      ctx.fillRect(-4, 4, 8, 3);
      rect(ctx, -3, 1 + legL, 2, 4, '#36495c');
      rect(ctx, 1, 1 - legL, 2, 4, '#36495c');
      outlineRect(ctx, -4, -5, 8, 7, opts.shirt || '#3a8c8f', '#2b1810');
      rect(ctx, 0, -4, 1, 4, '#ffd166'); // county ID lanyard!
      outlineRect(ctx, -3, -10, 6, 5, opts.skin || '#f4c7a1', '#2b1810');
      rect(ctx, -3, -11, 6, 2, opts.hair || '#5e3c24');

      // Comically towering 16px-tall wobbling stack of file folders held in front!
      const dir = opts.dir === -1 ? -1 : 1;
      const baseX = dir * 4;
      const colors = ['#fffdf7', '#f5dca8', '#fff8eb', '#e8f4fa', '#f2cf96', '#fffdf7'];
      for (let k = 0; k < colors.length; k++) {
        const sway = Math.round(Math.sin(t * 8.2 + k * 0.75) * (0.4 + k * 0.32));
        outlineRect(ctx, baseX - 4 + sway, -5 - k * 3, 8, 3, colors[k], '#2b1810');
      }
      // Tiny fluttering loose sheet drifting behind the hurrying staffer!
      const fu = ((t * 1.1) % 1 + 1) % 1;
      ctx.globalAlpha = 1 - fu;
      rect(ctx, -dir * (6 + Math.round(fu * 10)), -10 + Math.round(fu * 9), 3, 2, '#ffffff');
    } else {
      // Sweating County Clerk behind an overflowing red-tape file cart!
      const bounce = Math.round(Math.sin(t * 7) * 0.6);
      ctx.fillStyle = 'rgba(35, 16, 8, 0.28)';
      ctx.fillRect(-9, 3, 18, 4);
      // Staffer behind cart
      outlineRect(ctx, -7, -6 + bounce, 7, 8, opts.shirt || '#5279a6', '#2b1810');
      outlineRect(ctx, -6, -11 + bounce, 6, 5, opts.skin || '#f2c09b', '#2b1810');
      rect(ctx, -6, -12 + bounce, 6, 2, opts.hair || '#3a2b24');
      // Bouncing cyan sweat-drop pixels!
      const sw = ((t * 2.8) % 1 + 1) % 1;
      ctx.fillStyle = '#73e2ff';
      ctx.fillRect(-9 - Math.round(sw * 3), -13 + Math.round(sw * 5), 2, 2);
      ctx.fillRect(1 + Math.round(sw * 2), -14 + Math.round(sw * 4), 2, 2);
      // Overflowing gray metal file cart wrapped in bright RED TAPE!
      outlineRect(ctx, 0, -4, 11, 8, '#8d99ae', '#2b1810');
      rect(ctx, 1, -8, 9, 4, '#fff7e6'); // piled folders
      rect(ctx, 2, -10, 7, 3, '#f2d398');
      rect(ctx, 0, -2, 11, 2, '#e63946'); // literal red tape!
      rect(ctx, 1, 3, 2, 2, '#242936');
      rect(ctx, 8, 3, 2, 2, '#242936');
    }

    ctx.restore();
  }

  // 16-Bit Moab-Arches Shuttle Pilot Mini-Bus (empty dark windows, flashing hazards, smoking hood OR roaring rear engine fire!)
  function drawArchesShuttleBus(ctx, x, y, opts, t, lightsOn) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const mode = opts.mode || 'smoking-hood'; // 'smoking-hood' | 'on-fire' | 'ghost-crawl'
    const dir = opts.dir === -1 ? -1 : 1;
    const hazardOn = Math.sin(t * 9.5 + (opts.phase || 0)) > 0;

    ctx.save();
    ctx.translate(rx, ry);

    if (mode === 'ghost-crawl') {
      // Vertical top-down empty Arches Shuttle creeping slowly along Downtown Main St past Moab Info Center!
      ctx.fillStyle = 'rgba(38, 16, 52, 0.28)';
      ctx.fillRect(-8, -15, 18, 34);
      // White-and-teal mini transit bus body (16x34)
      outlineRect(ctx, -8, -17, 16, 34, '#f5f2e9', '#2b1810');
      rect(ctx, -6, -15, 12, 30, '#ffffff');
      // Desert-teal side stripes + dark empty side windows (zero passengers!)
      rect(ctx, -8, -11, 2, 22, '#2a8c8f');
      rect(ctx, 6, -11, 2, 22, '#2a8c8f');
      rect(ctx, -6, -10, 2, 18, '#202b38');
      rect(ctx, 4, -10, 2, 18, '#202b38');
      // Rooftop AC unit + canyon-orange roof stripe
      outlineRect(ctx, -4, -5, 8, 9, '#d9d6cc', '#5e5a52');
      rect(ctx, -5, -14, 10, 2, '#df643a');
      rect(ctx, -5, 12, 10, 2, '#df643a');
      // Front windshield (depends on travel dir)
      const frontY = dir > 0 ? 10 : -15;
      const rearY = dir > 0 ? -17 : 15;
      rect(ctx, -5, frontY, 10, 5, '#8ad2eb');
      // Blinking 4-way amber hazard flashers!
      if (hazardOn) {
        rect(ctx, -8, -17, 3, 3, '#ffae24');
        rect(ctx, 5, -17, 3, 3, '#ffae24');
        rect(ctx, -8, 14, 3, 3, '#ffae24');
        rect(ctx, 5, 14, 3, 3, '#ffae24');
      }
      // Periodic sputtery gray exhaust puffs trailing behind the empty shuttle!
      for (let s = 0; s < 3; s++) {
        const u = ((t * 1.2 + s * 0.33) % 1 + 1) % 1;
        const sy = rearY - dir * (3 + Math.round(u * 14));
        const sx = Math.round(Math.sin(t * 4 + s * 2) * 3);
        ctx.globalAlpha = (1 - u) * 0.72;
        ctx.fillStyle = '#9aa3b0';
        ctx.fillRect(sx - 2, sy - 2, 4 + Math.round(u * 2), 4 + Math.round(u * 2));
      }
      // Crisp floating mini roof tag making it unmistakable as the empty Arches Shuttle!
      ctx.globalAlpha = 1;
      outlineRect(ctx, -22, -28, 44, 9, '#2a8c8f', '#2b1810');
      ctx.fillStyle = '#fffdf5';
      ctx.font = 'bold 5.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SHUTTLE: 0', 0, -21.5);
      ctx.restore();
      return;
    }

    // Horizontal 3/4 Profile "ARCHES SHUTTLE" Mini-Bus (Pixelorama 6-frame animated sheet w/ procedural fallback!)
    if (lightsOn && (mode === 'on-fire' || mode === 'smoking-hood')) {
      const fxGlow = mode === 'on-fire' ? 0 : 16;
      const grad = ctx.createRadialGradient(fxGlow, -8, 3, fxGlow, -8, 38);
      grad.addColorStop(0, 'rgba(255, 130, 36, 0.52)');
      grad.addColorStop(1, 'rgba(255, 80, 20, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(fxGlow, -8, 38, 0, Math.PI * 2);
      ctx.fill();
    }
    if (ns.SpriteSheets && ns.SpriteSheets.isReady('shuttle') && (mode === 'smoking-hood' || mode === 'on-fire')) {
      const row = mode === 'on-fire' ? 1 : 0;
      ns.SpriteSheets.drawAnimated(ctx, 'shuttle', row, t || 0, opts.phase || 0, 0, 4, { scale: 1.0 });
      // Keep unmistakable crisp satire placard directly under the smoking/burning Arches Shuttle!
      const tag = mode === 'on-fire' ? 'ARCHES SHUTTLE ($500K)' : 'TRANSPORT PLAN BUS';
      ctx.font = 'bold 5.5px monospace';
      const tw = Math.max(54, ctx.measureText(tag).width + 8);
      outlineRect(ctx, -Math.round(tw / 2), 14, Math.round(tw), 9, mode === 'on-fire' ? '#8c231c' : '#2a5f6b', '#2a1830');
      ctx.fillStyle = '#fff8dc';
      ctx.textAlign = 'center';
      ctx.fillText(tag, 0, 20.5);
      ctx.restore();
      return;
    }

    // Ground cast shadow
    ctx.fillStyle = 'rgba(38, 16, 52, 0.30)';
    ctx.fillRect(-19, 3, 40, 6);

    // Main transit bus chassis (facing right)
    outlineRect(ctx, -19, -11, 37, 15, '#f5f2e9', '#2b1810');
    rect(ctx, -17, -10, 33, 2, '#ffffff'); // roof highlight
    // Desert-teal & canyon-orange Arches Shuttle livery stripes!
    rect(ctx, -18, -2, 35, 3, '#2a8c8f');
    rect(ctx, -18, 1, 35, 2, '#df643a');

    // Row of 4 DARK EMPTY passenger windows (zero riders!) + front windshield
    [-15, -8, -1, 6].forEach((wx) => {
      outlineRect(ctx, wx, -9, 6, 6, '#1f2a38', '#2b1810');
      rect(ctx, wx + 1, -8, 2, 2, '#3d5169'); // subtle empty-glass sheen
    });
    outlineRect(ctx, 13, -9, 4, 6, '#8ad2eb', '#2b1810'); // driver windshield

    // Tiny LED Destination Marquee on roof ("0" / empty indicator!)
    outlineRect(ctx, -11, -15, 20, 5, '#1d1f26', '#2b1810');
    rect(ctx, -9, -13, 16, 1, hazardOn ? '#ff6b4a' : '#ffae2b');

    // Front & rear tires
    [[-12, 1], [10, 1]].forEach(([wx, wy]) => {
      outlineRect(ctx, wx, wy, 7, 7, '#1c1a22', '#0f0c14');
      rect(ctx, wx + 2, wy + 2, 3, 3, '#8d99ae');
    });

    // Blinking amber 4-way hazard lights!
    if (hazardOn) {
      rect(ctx, -20, -2, 3, 3, '#ffae24');
      rect(ctx, 17, -2, 3, 3, '#ffae24');
      rect(ctx, 18, -1, 2, 2, '#fff7b0');
    }

    if (mode === 'smoking-hood') {
      // LIONS PARK TRANSIT HUB: Popped open front hood + sputtering flames + billowing smoke + rear safety cone!
      // Orange safety cone placed behind rear bumper
      fillPoly(ctx, [[-26, 6], [-24, 0], [-22, 6]], '#ff6a26');
      rect(ctx, -25, 3, 2, 1, '#ffffff');
      rect(ctx, -27, 6, 6, 2, '#c83e2b');

      // Popped-open engine hood tilted upward on right front nose
      fillPoly(ctx, [[15, -4], [22, -11], [24, -9], [18, -2]], '#e6e1d5');
      ctx.strokeStyle = '#2b1810';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Sputtering engine flames under popped hood
      const fl = Math.round(Math.sin(t * 15) * 2);
      rect(ctx, 16, -8 + fl, 4, 5 - fl, '#ff4d24');
      rect(ctx, 17, -6 + fl, 2, 3, '#ffe066');

      // 5 billowing gray-charcoal smoke clouds drifting up from engine bay!
      for (let i = 0; i < 5; i++) {
        const u = ((t * 0.72 + i * 0.2) % 1 + 1) % 1;
        const sx = 18 + Math.round(Math.sin(t * 2.8 + i * 1.4) * 5 + u * 5);
        const sy = -10 - Math.round(u * 26);
        const sz = 4 + Math.round(u * 5);
        ctx.globalAlpha = Math.sin(u * Math.PI) * 0.88;
        ctx.fillStyle = u < 0.45 ? '#525866' : '#9aa3b2';
        ctx.fillRect(sx - Math.round(sz / 2), sy - Math.round(sz / 2), sz, sz);
      }
      ctx.globalAlpha = 1;
      // Bold clear "ARCHES SHUTTLE / TRANSIT PLAN · 0 RIDERS" plaque directly above Lions Park stop!
      drawSatirePlaque(ctx, -2, -23, 'ARCHES SHUTTLE', 'TRANSIT PLAN · 0 RIDERS', '#2a8c8f', '#ffffff', '#a82323', false);
    } else if (mode === 'on-fire') {
      // ARCHES VISITOR CENTER ROUNDABOUT: Roaring rear-engine fire + thick smoke plume + shrugging tourist!
      const f1 = Math.round(Math.sin(t * 16) * 2);
      const f2 = Math.round(Math.cos(t * 13 + 0.9) * 2);
      // 3 dancing flame tongues pouring out of rear engine compartment!
      rect(ctx, -21, -14 + f1, 5, 11 - f1, '#e6341c');
      rect(ctx, -20, -11 + f1, 3, 7, '#ffaa2b');
      rect(ctx, -16, -18 + f2, 6, 14 - f2, '#ff4d24');
      rect(ctx, -15, -14 + f2, 4, 9, '#fff599');
      rect(ctx, -11, -13 - f1, 4, 9 + f1, '#ff6a26');
      rect(ctx, -10, -10 - f1, 2, 5, '#ffd166');

      // Tall billowing black-and-gray smoke column!
      for (let i = 0; i < 6; i++) {
        const u = ((t * 0.78 + i * 0.165) % 1 + 1) % 1;
        const sx = -15 + Math.round(Math.sin(t * 2.5 + i * 1.6) * 6 - u * 6);
        const sy = -16 - Math.round(u * 30);
        const sz = 5 + Math.round(u * 6);
        ctx.globalAlpha = Math.sin(u * Math.PI) * 0.90;
        ctx.fillStyle = u < 0.4 ? '#343842' : '#7d8696';
        ctx.fillRect(sx - Math.round(sz / 2), sy - Math.round(sz / 2), sz, sz);
      }
      ctx.globalAlpha = 1;

      // Bewildered pixel tourist with suitcase shrugging right beside the burning shuttle!
      const tx = -30;
      const ty = 2;
      ctx.fillStyle = 'rgba(35, 16, 8, 0.25)';
      ctx.fillRect(tx - 4, ty + 4, 8, 3);
      rect(ctx, tx - 2, ty + 1, 2, 4, '#354f6b');
      rect(ctx, tx + 1, ty + 1, 2, 4, '#354f6b');
      outlineRect(ctx, tx - 3, ty - 5, 7, 7, '#e67e22', '#2b1810');
      outlineRect(ctx, tx - 2, ty - 10, 5, 5, '#f4c7a1', '#2b1810');
      rect(ctx, tx - 3, ty - 11, 7, 2, '#d9b584'); // sun hat
      // Tiny rolling suitcase beside tourist
      outlineRect(ctx, tx - 8, ty - 1, 4, 6, '#3a86ff', '#2b1810');
      rect(ctx, tx - 7, ty - 4, 2, 3, '#2b1810');
      // Bobbing "?" speech pip above tourist's head!
      const qBob = Math.round(Math.sin(t * 4.5) * 1.5);
      outlineRect(ctx, tx - 3, ty - 20 + qBob, 7, 7, '#fff9d6', '#2b1810');
      ctx.fillStyle = '#2b1810';
      ctx.font = 'bold 6px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('?', tx + 0.5, ty - 14.5 + qBob);

      // Bold clear "ARCHES SHUTTLE / TRANSIT PLAN" plaque cleanly below the burning turnout!
      drawSatirePlaque(ctx, -4, 30, 'ARCHES SHUTTLE', 'TRANSIT PLAN · 0 RIDERS', '#2a8c8f', '#ffffff', '#a82323', false);
    }

    ctx.restore();
  }

  // Reusable high-contrast 16-Bit Editorial-Cartoon Plaque / Billboard Helper
  function drawSatirePlaque(ctx, cx, cy, line1, line2, hdrBg, hdrFg, bodyFg, posts) {
    ctx.save();
    ctx.font = 'bold 6px monospace';
    const w1 = ctx.measureText(line1).width;
    const w2 = line2 ? ctx.measureText(line2).width : 0;
    const bw = Math.max(40, Math.ceil(Math.max(w1, w2)) + 10);
    const bh = line2 ? 17 : 10;
    const bx = Math.round(cx - bw / 2);
    const by = Math.round(cy - bh);
    if (posts !== false) {
      rect(ctx, bx + 5, by + bh - 1, 2, 7, '#59331c');
      rect(ctx, bx + bw - 7, by + bh - 1, 2, 7, '#59331c');
    }
    outlineRect(ctx, bx, by, bw, bh, '#fff8e3', '#2b1810');
    rect(ctx, bx + 1, by + 1, bw - 2, 8, hdrBg || '#2a8c8f');
    ctx.textAlign = 'center';
    ctx.fillStyle = hdrFg || '#ffffff';
    ctx.fillText(line1, Math.round(cx), by + 7);
    if (line2) {
      ctx.fillStyle = bodyFg || '#a82323';
      ctx.fillText(line2, Math.round(cx), by + 14.5);
    }
    ctx.restore();
  }

  // CONTROVERSY #2: EXPANDED RIVERFRONT ECHO CANYON FLOODPLAIN CONSTRUCTION SITE (3 Cranes, 3 Framed Condos, Bulldozer, Dump Truck, Excavator & Capped "NO WATER!" Well — NO developer billboard!)
  function drawEchoCanyonScene(ctx, x, y, t, lightsOn) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);

    // Helper: Animated Yellow Lattice Construction Crane + Half-Framed Luxury Condo Shell!
    function drawCraneAndCondo(cx, cy, phase, flipJib) {
      const swing = Math.round(Math.sin(t * 1.45 + phase) * 8);
      // Half-framed Phase 1 Luxury Condo timber shell
      const fx = cx + (flipJib ? 8 : -36);
      const fy = cy - 4;
      ctx.fillStyle = 'rgba(38, 16, 52, 0.25)';
      ctx.fillRect(fx, fy + 20, 34, 8);
      outlineRect(ctx, fx, fy, 32, 22, '#c9935b', '#2b1810');
      rect(ctx, fx + 3, fy + 2, 26, 18, '#875731');
      for (let sx = fx + 5; sx <= fx + 25; sx += 5) rect(ctx, sx, fy + 2, 2, 18, '#e8be84');
      rect(ctx, fx + 2, fy + 10, 28, 3, '#f2d39c');
      rect(ctx, fx + 2, fy, 28, 3, '#f2d39c');

      // Concrete crane base + towering 44px yellow lattice mast
      outlineRect(ctx, cx - 4, cy + 12, 12, 8, '#8d99ae', '#2b1810');
      outlineRect(ctx, cx - 1, cy - 30, 6, 44, '#f4be37', '#2b1810');
      for (let ly = cy - 26; ly < cy + 10; ly += 6) rect(ctx, cx, ly, 4, 2, '#9e6b12');
      outlineRect(ctx, cx - 4, cy - 34, 10, 7, '#f4be37', '#2b1810');
      rect(ctx, cx + 1, cy - 32, 4, 3, '#8ad2eb');
      // Horizontal crane jib & counterweight
      const jibX = flipJib ? cx - 18 : cx - 28;
      outlineRect(ctx, jibX, cy - 36, 48, 4, '#ffd166', '#2b1810');
      outlineRect(ctx, flipJib ? cx - 20 : cx + 14, cy - 37, 8, 6, '#596373', '#2b1810');
      // Swinging cable & roof truss over condo frame!
      const cableX = (flipJib ? cx + 22 : cx - 18) + Math.round(swing * 0.55);
      rect(ctx, cableX, cy - 32, 1, 18, '#2b1810');
      outlineRect(ctx, cableX - 7, cy - 14, 15, 4, '#e0a96d', '#2b1810');
      if (lightsOn && Math.sin(t * 6 + phase) > 0) {
        rect(ctx, cx + 1, cy - 40, 3, 3, '#ff3b30');
      }
    }

    // 1. NW RIVERBANK BULLDOZER shoving structural red fill dirt right toward the Colorado River shoreline!
    const bx = 12 + Math.round(Math.sin(t * 1.8) * 5);
    const by = -124;
    ctx.fillStyle = '#994b28';
    ctx.beginPath();
    ctx.ellipse(bx - 16, by + 2, 14, 7, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c46a3b';
    ctx.beginPath();
    ctx.ellipse(bx - 17, by, 9, 4, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(35, 16, 8, 0.28)';
    ctx.fillRect(bx - 10, by + 4, 22, 5);
    outlineRect(ctx, bx - 9, by + 1, 19, 5, '#2b2d38', '#14131a');
    outlineRect(ctx, bx - 6, by - 7, 15, 9, '#f4be37', '#2b1810');
    rect(ctx, bx - 3, by - 5, 5, 4, '#8ad2eb');
    outlineRect(ctx, bx - 13, by - 5, 4, 11, '#596373', '#2b1810');
    const du = ((t * 1.1) % 1 + 1) % 1;
    ctx.globalAlpha = (1 - du) * 0.72;
    ctx.fillStyle = '#e0b384';
    ctx.fillRect(bx + 12 + Math.round(du * 8), by - 2 - Math.round(du * 6), 5, 5);
    ctx.globalAlpha = 1;

    // 2. NORTH DUMP TRUCK tipping loads of structural fill dirt onto a huge floodplain pile!
    const tx = 86;
    const ty = -112;
    const tilt = Math.sin(t * 2.2) > 0.25 ? 1 : 0;
    ctx.fillStyle = '#8f4424';
    ctx.beginPath();
    ctx.ellipse(tx - 16, ty + 6, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b85f34';
    ctx.beginPath();
    ctx.ellipse(tx - 15, ty + 4, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    outlineRect(ctx, tx + 6, ty - 6, 11, 10, '#f4be37', '#2b1810');
    rect(ctx, tx + 11, ty - 4, 4, 4, '#8ad2eb');
    if (tilt) {
      fillPoly(ctx, [[tx - 12, ty - 2], [tx + 5, ty - 11], [tx + 6, ty - 1], [tx - 10, ty + 4]], '#d99a1c');
      ctx.strokeStyle = '#2b1810';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      outlineRect(ctx, tx - 11, ty - 8, 17, 10, '#d99a1c', '#2b1810');
      rect(ctx, tx - 9, ty - 10, 12, 3, '#a85228');
    }
    rect(ctx, tx - 8, ty + 3, 5, 4, '#1c1a22');
    rect(ctx, tx + 9, ty + 3, 5, 4, '#1c1a22');

    // 3. THREE TOWERING LATTICE CRANES + THREE PHASE-1 FRAMED CONDO SHELLS (spanning upper & reclaimed southern King's Bottom bench!)
    drawCraneAndCondo(-2, -42, 0.0, false);
    drawCraneAndCondo(60, -26, 2.1, false);
    drawCraneAndCondo(-40, 112, 4.2, true);

    // 4. SE TRACKED YELLOW EXCAVATOR digging utility trenches on the reclaimed southern floodplain bench!
    const exX = -10;
    const exY = 152;
    const dig = Math.sin(t * 3.8);
    ctx.fillStyle = 'rgba(35, 16, 8, 0.28)';
    ctx.fillRect(exX - 11, exY + 3, 22, 5);
    outlineRect(ctx, exX - 10, exY, 20, 5, '#2b2d38', '#14131a');
    outlineRect(ctx, exX - 8, exY - 8, 15, 9, '#f4be37', '#2b1810');
    rect(ctx, exX - 6, exY - 6, 5, 4, '#8ad2eb');
    ctx.strokeStyle = '#d99a1c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(exX + 4, exY - 5);
    ctx.lineTo(exX + 12, exY - 12 + Math.round(dig * 3));
    ctx.lineTo(exX + 17, exY - 2 + Math.round(dig * 5));
    ctx.stroke();
    outlineRect(ctx, exX + 14, exY - 3 + Math.round(dig * 5), 6, 5, '#4a4f5c', '#2b1810');
    ctx.fillStyle = '#9e4c28';
    ctx.beginPath();
    ctx.ellipse(exX + 18, exY + 5, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // 5. Red-Capped Wellhead with bold "NO WATER!" Tag (Utah Div. of Water Rights shutdown — cleanly inside the silt fence!)
    const wx = -62;
    const wy = 48;
    outlineRect(ctx, wx - 4, wy - 6, 8, 10, '#788496', '#2b1810');
    outlineRect(ctx, wx - 5, wy - 9, 10, 4, '#d93848', '#2b1810');
    outlineRect(ctx, wx - 16, wy - 18, 34, 8, '#fff7e1', '#2b1810');
    ctx.fillStyle = '#c82333';
    ctx.font = 'bold 5.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NO WATER!', wx + 1, wy - 12);

    // (Developer billboard removed per user review — protesters' "NO ECHO CANYON! / SAVE KANE CREEK" banner cleanly tells the story!)
    ctx.restore();
  }

  // CONTROVERSY #2B: 5 MOAB LOCALS PROTESTING ECHO CANYON DIRECTLY ON NATURAL SANDY TERRAIN ACROSS KANE CREEK BLVD (NO PAD, ZERO ROAD OVERLAP!)
  function drawEchoCanyonProtesters(ctx, x, y, t) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);

    // Crisp high-contrast protest banner cleanly on the wide sunlit Kane Creek bench (+60px clear of road & clear of creek!)
    drawSatirePlaque(ctx, 0, -28, 'NO ECHO CANYON!', 'SAVE KANE CREEK', '#c82333', '#ffffff', '#2b1810', true);

    // 5 Organically Staggered Protesters standing directly on natural sandy canyon terrain with soft ground shadows (zero pad!)
    const protesters = [
      { ox: -18, oy: -4, shirt: '#2a9d8f', hat: '#d9b584', bg: '#fff59d', ph: 0.0 },
      { ox: 6, oy: 0, shirt: '#e76f51', hat: '#3d5a80', bg: '#ffd6d6', ph: 1.2 },
      { ox: -8, oy: 14, shirt: '#457b9d', hat: '#e9c46a', bg: '#d4f5d4', ph: 2.5 },
      { ox: 14, oy: 18, shirt: '#8f4f8c', hat: '#f4a261', bg: '#e3f2fd', ph: 3.8 },
      { ox: -2, oy: 32, shirt: '#d96b43', hat: '#52796f', bg: '#ffe8b8', ph: 5.0 },
    ];

    protesters.forEach((p) => {
      const hop = Math.round(Math.abs(Math.sin(t * 5.2 + p.ph)) * 2.5);
      const px = p.ox;
      const py = p.oy - hop;
      // Soft natural oval shadow directly on sandy riverbank (zero pad!)
      ctx.fillStyle = 'rgba(42, 18, 54, 0.28)';
      ctx.beginPath();
      ctx.ellipse(p.ox, p.oy + 4, 5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      rect(ctx, px - 2, py + 1, 2, 4, '#36495c');
      rect(ctx, px + 1, py + 1, 2, 4, '#36495c');
      outlineRect(ctx, px - 3, py - 5, 7, 7, p.shirt, '#2b1810');
      outlineRect(ctx, px - 2, py - 10, 5, 5, '#f4c7a1', '#2b1810');
      rect(ctx, px - 3, py - 11, 7, 2, p.hat);
      // Raised animated picket sign held cleanly to the east/center (away from road edge!)
      const wave = Math.round(Math.sin(t * 6.5 + p.ph) * 2);
      rect(ctx, px + 4, py - 14, 2, 12, '#6b3e22');
      outlineRect(ctx, px - 3 + wave, py - 21, 16, 8, p.bg, '#2b1810');
      rect(ctx, px - 1 + wave, py - 19, 12, 2, '#c82333');
      rect(ctx, px + wave, py - 16, 9, 1, '#2b1810');
    });

    ctx.restore();
  }

  // CONTROVERSY #3: MOAB UMTRA 16M-TON URANIUM TAILINGS PILE (Real US-191 & UT-279 North Gateway!)
  function drawUmtraPileScene(ctx, x, y, t, lightsOn) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);

    // Subtle tongue-in-cheek Simpsons-style neon-green radioactive shimmer (brighter at Dusk/Night!)
    const pulse = 0.55 + 0.45 * Math.sin(t * 3.4);
    const glowAlpha = lightsOn ? 0.42 * pulse : 0.18 * pulse;
    const grad = ctx.createRadialGradient(-4, -2, 6, -4, -2, 46);
    grad.addColorStop(0, `rgba(116, 255, 64, ${glowAlpha.toFixed(2)})`);
    grad.addColorStop(1, 'rgba(80, 220, 40, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(-4, -2, 46, 0, Math.PI * 2);
    ctx.fill();

    // Floating cartoon neon-green shimmer particles rising gently off the 16M-ton pile
    for (let i = 0; i < 5; i++) {
      const u = ((t * 0.55 + i * 0.2) % 1 + 1) % 1;
      const gx = -32 + i * 14 + Math.round(Math.sin(t * 3 + i) * 3);
      const gy = -8 - Math.round(u * 14);
      ctx.globalAlpha = Math.sin(u * Math.PI) * (lightsOn ? 0.95 : 0.65);
      rect(ctx, gx, gy, 3, 3, '#7cff4f');
    }
    ctx.globalAlpha = 1;

    // Animated yellow DOE excavator perched on the east edge scooping tailings into rail hopper cars!
    const dig = Math.sin(t * 3.2);
    outlineRect(ctx, 18, -10, 12, 7, '#f4be37', '#2b1810');
    rect(ctx, 20, -8, 4, 3, '#8ad2eb');
    rect(ctx, 17, -3, 14, 3, '#242936');
    ctx.strokeStyle = '#d99a1c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(22, -7);
    ctx.lineTo(14, -14 + Math.round(dig * 3));
    ctx.lineTo(10, 8 + Math.round(dig * 4));
    ctx.stroke();

    // 2 Miniature Black DOE Uranium Rail Hopper Cars sitting on the south spur!
    [-22, 6].forEach((cx) => {
      outlineRect(ctx, cx, 11, 22, 10, '#2a2e38', '#14141c');
      rect(ctx, cx + 2, 13, 18, 4, '#596373'); // sealed containment lid
      rect(ctx, cx + 8, 14, 6, 3, '#ffd166'); // yellow radioactive placard!
      rect(ctx, cx + 3, 21, 4, 2, '#14141c');
      rect(ctx, cx + 15, 21, 4, 2, '#14141c');
    });

    // Bold High-Visibility Hazard Billboard!
    drawSatirePlaque(ctx, -4, -19, 'UMTRA URANIUM PILE', '16M TONS · SINCE 2009', '#f4be37', '#1c1a17', '#1f5e24', true);

    ctx.restore();
  }

  // CONTROVERSY #4A: ORGANIC BUILT LIONSBACK RESORT (WEST/NW OF SAND FLATS RD — 5 Modern Casitas, Real-Estate FOR SALE Signs, Occupied vs. Vacant Night Lights, Real-Estate Tour & Champagne Vacationers!)
  function drawLionsbackResortBuilt(ctx, x, y, t, lightsOn) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);

    // Helper: Organic Desert-Modern Lionsback Casita woven directly onto the natural red rock (occupied casitas glow warm gold at night; FOR SALE ones stay dark & vacant!)
    function drawModernCasita(cx, cy, w, h, hasHotTub, isOccupied) {
      const lx = Math.round(cx - w / 2);
      const ty = Math.round(cy - h / 2);
      ctx.fillStyle = 'rgba(42, 18, 54, 0.28)';
      ctx.fillRect(lx + 4, ty + 4, w + 3, h + 3);
      outlineRect(ctx, lx, ty + 4, w, h - 4, '#d9b58c', '#2b1810');
      // Expansive panoramic glass: warm architectural gold at night ONLY on occupied casitas; dark vacant glass on FOR SALE casitas!
      const glassCol = lightsOn ? (isOccupied ? '#ffd978' : '#1b2636') : '#7ec8e3';
      const glassHi = lightsOn ? (isOccupied ? '#fff6bd' : '#2d3f57') : '#c7f0ff';
      outlineRect(ctx, lx + 4, ty + 8, w - 8, h - 10, glassCol, '#2b1810');
      rect(ctx, lx + 6, ty + 9, Math.floor((w - 12) * 0.45), 3, glassHi);
      rect(ctx, lx + Math.floor(w / 2), ty + 8, 2, h - 10, '#3a3538');
      if (lightsOn && isOccupied) {
        ctx.fillStyle = 'rgba(255, 224, 128, 0.24)';
        ctx.fillRect(lx - 2, ty + h, w + 4, 8);
      }
      // Cantilevered dark-steel flat roof + warm cedar soffit
      outlineRect(ctx, lx - 3, ty, w + 6, 5, '#3b363a', '#1c181d');
      rect(ctx, lx - 1, ty + 1, w + 2, 2, '#5c555c');
      rect(ctx, lx - 2, ty + 5, w + 4, 2, '#a6633c');
      if (hasHotTub) {
        outlineRect(ctx, lx + w - 9, ty + h - 4, 9, 6, '#6e4c36', '#2b1810');
        rect(ctx, lx + w - 7, ty + h - 3, 5, 3, '#5ee0f5');
        if (isOccupied) {
          const su = ((t * 0.8 + cx * 0.1) % 1 + 1) % 1;
          ctx.globalAlpha = (1 - su) * 0.72;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(lx + w - 6, ty + h - 6 - Math.round(su * 6), 3, 2);
          ctx.globalAlpha = 1;
        }
      }
    }

    // Helper: Crisp Miniature Red-and-White Real-Estate "FOR SALE" Yard Sign with tiny gold "$3M" top rider!
    function drawForSaleYardSign(sx, sy, priceText) {
      rect(ctx, sx - 1, sy, 2, 7, '#59331c');
      // Tiny golden "$3M" top price rider!
      outlineRect(ctx, sx - 8, sy - 15, 16, 6, '#ffd166', '#2b1810');
      ctx.fillStyle = '#2b1810';
      ctx.font = 'bold 5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(priceText || '$3M', sx, sy - 10.5);
      // Red-and-white classic real-estate yard sign
      outlineRect(ctx, sx - 12, sy - 10, 24, 10, '#fffdf7', '#2b1810');
      rect(ctx, sx - 11, sy - 9, 22, 5, '#c82333');
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 4.5px monospace';
      ctx.fillText('FOR SALE', sx, sy - 5);
      rect(ctx, sx - 7, sy - 2, 14, 1, '#4a4f59');
    }

    // Helper: Glossy White "$200K Sprinter Adventure Van" or Black Luxury G-Wagen SUV!
    function drawLuxuryRig(vx, vy, kind) {
      ctx.fillStyle = 'rgba(35, 16, 8, 0.28)';
      ctx.fillRect(vx - 8, vy - 3, 18, 9);
      if (kind === 'sprinter') {
        outlineRect(ctx, vx - 9, vy - 4, 18, 9, '#f7f5f0', '#2b1810');
        rect(ctx, vx - 7, vy - 3, 10, 2, '#2b2d38');
        rect(ctx, vx + 4, vy - 3, 3, 6, '#8ad2eb');
      } else {
        outlineRect(ctx, vx - 8, vy - 4, 16, 8, '#242730', '#121318');
        rect(ctx, vx - 6, vy - 3, 7, 6, '#3c4252');
        rect(ctx, vx + 2, vy - 3, 3, 6, '#8ad2eb');
        rect(ctx, vx + 7, vy - 3, 2, 2, '#fff7a8');
        rect(ctx, vx + 7, vy + 1, 2, 2, '#fff7a8');
      }
    }

    // 1. FIVE ORGANIC DESERT-MODERN CASITAS ON NATURAL RED ROCK (2 occupied lit at night; 3 FOR SALE dark at night!)
    drawModernCasita(-62, -52, 42, 22, true, false);  // NW Rim Spire (FOR SALE — dark at night!)
    drawModernCasita(6, -58, 44, 22, true, true);     // North Mesa (Occupied — warm golden glow!)
    drawModernCasita(66, -42, 40, 22, true, false);   // NE Slickrock Casita (FOR SALE — dark at night!)
    drawModernCasita(-64, 20, 38, 20, false, true);   // West Strata Casita (Occupied — warm golden glow!)
    drawModernCasita(-2, 58, 42, 22, true, false);    // South Casita (FOR SALE — dark at night!)

    // 2. THREE CRISP REAL-ESTATE "FOR SALE" YARD SIGNS WITH "$3M" / "$4.5M" PRICE RIDERS!
    drawForSaleYardSign(-82, -36, '$3.2M');
    drawForSaleYardSign(84, -26, '$4.5M');
    drawForSaleYardSign(-24, 72, '$2.8M');

    // 3. LUXURY SECOND-HOME VEHICLES (White "$200K" Sprinter Vans & Black Luxury SUVs!)
    drawLuxuryRig(-38, -22, 'sprinter');
    drawLuxuryRig(48, 2, 'suv');
    drawLuxuryRig(-34, 42, 'sprinter');

    // 4. MINIATURE VIP GATE ARM CLEANLY INSIDE THE CURVED RESORT LANE THROAT (WELL NW OF SAND FLATS RD!)
    outlineRect(ctx, 52, 44, 5, 7, '#c99c70', '#2b1810');
    outlineRect(ctx, 41, 57, 5, 7, '#c99c70', '#2b1810');
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(54, 49);
    ctx.lineTo(44, 59);
    ctx.stroke();
    ctx.strokeStyle = '#d93848';
    ctx.lineWidth = 3;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(54, 49);
    ctx.lineTo(44, 59);
    ctx.stroke();
    ctx.setLineDash([]);

    // 5. ANIMATED WEALTHY VACATIONERS & REAL-ESTATE AGENT TOUR!
    // (a) Poolside Champagne Couple in oversized designer sunglasses clinking golden flutes!
    const clink = Math.sin(t * 3.2) > 0.35 ? 1 : 0;
    [[-12, 16, '#f28482', 1], [0, 16, '#4ea8de', -1]].forEach(([gx, gy, outfit, side]) => {
      ctx.fillStyle = 'rgba(35, 16, 8, 0.25)';
      ctx.fillRect(gx - 3, gy + 4, 7, 2);
      rect(ctx, gx - 2, gy + 1, 2, 3, '#fff8e8');
      rect(ctx, gx + 1, gy + 1, 2, 3, '#fff8e8');
      outlineRect(ctx, gx - 3, gy - 5, 6, 6, outfit, '#2b1810');
      outlineRect(ctx, gx - 2, gy - 10, 5, 5, '#f4c7a1', '#2b1810');
      rect(ctx, gx - 2, gy - 9, 5, 2, '#1c1a22'); // designer sunglasses!
      rect(ctx, gx + side * (3 - clink), gy - 9 - clink, 2, 4, '#ffd166');
    });
    if (clink) {
      rect(ctx, -6, 3, 1, 5, '#fffdf0');
      rect(ctx, -8, 5, 5, 1, '#ffd166');
    }

    // (b) Steaming Hot-Tub Lounger relaxing inside the circular resort spa!
    const hx = 26;
    const hy = 0;
    outlineRect(ctx, hx - 2, hy - 5, 5, 4, '#f4c7a1', '#2b1810');
    rect(ctx, hx - 2, hy - 4, 5, 2, '#1c1a22');
    for (let s = 0; s < 3; s++) {
      const su = ((t * 0.75 + s * 0.33) % 1 + 1) % 1;
      ctx.globalAlpha = (1 - su) * 0.78;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(hx - 4 + s * 3, hy - 7 - Math.round(su * 8), 3, 2);
    }
    ctx.globalAlpha = 1;

    // (c) Suited Real-Estate Agent with clipboard touring a Wealthy Buyer in sunglasses past the NW FOR SALE Casita!
    const tourBob = Math.round(Math.sin(t * 3.8) * 1);
    // Agent (navy blazer + white clipboard pointing up toward casita)
    const ax = -44;
    const ay = -6 + tourBob;
    ctx.fillStyle = 'rgba(42, 18, 54, 0.25)';
    ctx.beginPath();
    ctx.ellipse(ax, -2, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    rect(ctx, ax - 2, ay + 1, 2, 3, '#242936');
    rect(ctx, ax + 1, ay + 1, 2, 3, '#242936');
    outlineRect(ctx, ax - 3, ay - 5, 6, 6, '#2b3d59', '#2b1810');
    outlineRect(ctx, ax - 2, ay - 10, 5, 5, '#f4c7a1', '#2b1810');
    rect(ctx, ax - 2, ay - 11, 5, 2, '#d9b584');
    outlineRect(ctx, ax - 6, ay - 4, 3, 4, '#fff8e3', '#2b1810'); // clipboard!
    // Wealthy Buyer (cream resort linen + designer sunglasses)
    const bx = -33;
    const by = -5 - tourBob;
    ctx.fillStyle = 'rgba(42, 18, 54, 0.25)';
    ctx.beginPath();
    ctx.ellipse(bx, -1, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    rect(ctx, bx - 2, by + 1, 2, 3, '#8c7a6b');
    rect(ctx, bx + 1, by + 1, 2, 3, '#8c7a6b');
    outlineRect(ctx, bx - 3, by - 5, 6, 6, '#f4f1de', '#2b1810');
    outlineRect(ctx, bx - 2, by - 10, 5, 5, '#f4c7a1', '#2b1810');
    rect(ctx, bx - 2, by - 9, 5, 2, '#1c1a22'); // oversized sunglasses!

    // (d) Glowing Stone Patio Fire Pit on the SE corner of the pool deck!
    const fx = 26;
    const fy = 14;
    ctx.fillStyle = '#5e5550';
    ctx.beginPath();
    ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    const fl = Math.round(Math.sin(t * 12) * 1.2);
    rect(ctx, fx - 2, fy - 3 + fl, 4, 4 - fl, '#ff6a26');
    rect(ctx, fx - 1, fy - 2 + fl, 2, 2, '#fff49c');
    if (lightsOn) {
      const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, 20);
      fg.addColorStop(0, 'rgba(255, 168, 56, 0.42)');
      fg.addColorStop(1, 'rgba(255, 120, 30, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. BOLD LUXURY RESORT BILLBOARD cleanly crowning the north edge (zero road overlap!)
    drawSatirePlaque(ctx, 2, -78, 'LIONSBACK RESORT', '$2M-$4.5M VACATION HOMES', '#2b242c', '#ffd166', '#9e2230', true);

    ctx.restore();
  }

  // CONTROVERSY #4B: 5 DISDAINFUL MOAB LOCALS STANDING DIRECTLY ON NATURAL RED ROCK ACROSS SAND FLATS RD (NO PAD, ZERO ROAD OVERLAP!)
  function drawLionsbackDisdainLocals(ctx, x, y, t) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);

    // Single punchy top commentary banner cleanly clear of Sand Flats Rd (lower sign removed!)
    drawSatirePlaque(ctx, 4, -34, 'WHERE DO LOCALS LIVE?', '$3M 2ND HOMES · NO HEARING!', '#b82c3d', '#ffffff', '#2b1810', true);

    // 5 Organically Staggered Disdainful Moab Locals standing directly on natural red sandstone (NO PAD!)
    const locals = [
      { ox: -24, oy: -6, shirt: '#3a8c8f', hat: '#df643a', role: 'grump', ph: 0.0 },
      { ox: 4, oy: 0, shirt: '#52796f', hat: '#d9b584', role: 'sign', ph: 1.3 },
      { ox: -14, oy: 20, shirt: '#457b9d', hat: '#2b4f81', role: 'grump', ph: 2.5 },
      { ox: 18, oy: 24, shirt: '#b56576', hat: '#6d597a', role: 'sign', ph: 3.7 },
      { ox: 0, oy: 42, shirt: '#c97b44', hat: '#59331c', role: 'sign', ph: 4.9 },
    ];

    locals.forEach((p, idx) => {
      const shake = Math.round(Math.sin(t * 7.2 + p.ph) * 1.2);
      const px = p.ox;
      const py = p.oy;
      // Soft natural oval shadow directly on red sandstone (zero pad!)
      ctx.fillStyle = 'rgba(42, 18, 54, 0.28)';
      ctx.beginPath();
      ctx.ellipse(px, py + 4, 5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      rect(ctx, px - 2, py + 1, 2, 4, '#36495c');
      rect(ctx, px + 1, py + 1, 2, 4, '#36495c');
      outlineRect(ctx, px - 3, py - 5, 7, 7, p.shirt, '#2b1810');
      outlineRect(ctx, px - 2 + shake, py - 10, 5, 5, '#f4c7a1', '#2b1810');
      rect(ctx, px - 3 + shake, py - 11, 7, 2, p.hat);
      rect(ctx, px - 1 + shake, py - 8, 3, 1, '#2b1810');

      if (p.role === 'sign') {
        const wave = Math.round(Math.sin(t * 5.8 + p.ph) * 2);
        rect(ctx, px + 5, py - 14, 2, 12, '#6b3e22');
        outlineRect(ctx, px - 4 + wave, py - 21, 18, 8, idx === 1 ? '#fff59d' : '#ffd6d6', '#2b1810');
        rect(ctx, px - 2 + wave, py - 19, 14, 2, '#b82c3d');
        rect(ctx, px - 1 + wave, py - 16, 11, 1, '#2b1810');
      } else {
        const pu = ((t * 1.4 + p.ph) % 1 + 1) % 1;
        if (pu < 0.72) {
          ctx.globalAlpha = 1 - pu * 0.6;
          outlineRect(ctx, px - 7, py - 21 - Math.round(pu * 3), 15, 8, '#fff4d6', '#b82c3d');
          ctx.fillStyle = '#b82c3d';
          ctx.font = 'bold 5.5px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(idx === 0 ? 'BOO!' : '#@!', px + 0.5, py - 15 - Math.round(pu * 3));
          ctx.globalAlpha = 1;
        }
      }
    });

    ctx.restore();
  }

  // CONTROVERSY #5: SITLA SPANISH VALLEY MEGADEVELOPMENT & GIANT AQUIFER STRAW!
  function drawSitlaAquiferScene(ctx, x, y, t) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);

    // Shrinking oval blue Spanish Valley Aquifer puddle!
    const shrink = Math.sin(t * 2.4) * 1.5;
    ctx.fillStyle = '#8c6239';
    ctx.beginPath();
    ctx.ellipse(16, 12, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d82b5';
    ctx.beginPath();
    ctx.ellipse(16, 12, 14 - shrink, 6.5 - shrink * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#73d2f3';
    ctx.beginPath();
    ctx.ellipse(14, 11, 8 - shrink * 0.6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // "AQUIFER" micro-tag under puddle
    outlineRect(ctx, -2, 20, 36, 8, '#e3f5ff', '#1b4965');
    ctx.fillStyle = '#1b4965';
    ctx.font = 'bold 5.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('AQUIFER', 16, 26);

    // Comically Giant Red-and-White Striped Drinking Straw jammed straight into the Aquifer!
    outlineRect(ctx, 13, -24, 6, 36, '#ffffff', '#2b1810');
    for (let sy = -22; sy < 10; sy += 6) rect(ctx, 14, sy, 4, 3, '#e63946');
    // Bent top straw elbow pointing toward the SITLA condo billboard
    outlineRect(ctx, -4, -28, 22, 6, '#ffffff', '#2b1810');
    rect(ctx, -1, -27, 4, 4, '#e63946');
    rect(ctx, 7, -27, 4, 4, '#e63946');

    // Animated cyan water droplets being slurped UP the straw!
    for (let i = 0; i < 3; i++) {
      const u = ((t * 1.3 + i * 0.33) % 1 + 1) % 1;
      const by = Math.round(10 - u * 32);
      rect(ctx, 15, by, 2, 3, '#73e2ff');
    }

    // Mini "FOR SALE" stakes dotting the desert parcel
    [-26, -14].forEach((sx) => {
      rect(ctx, sx, 6, 2, 9, '#59331c');
      outlineRect(ctx, sx - 4, 2, 10, 6, '#ffd166', '#2b1810');
      rect(ctx, sx - 2, 4, 6, 2, '#c82333');
    });

    // Bold SITLA Auction Billboard cleanly centered over parcel (+31px clear of BOTH US-191 & Spanish Valley Dr!)
    drawSatirePlaque(ctx, 0, -32, 'SITLA AUCTION', '5,000 CONDOS?', '#1d3557', '#ffd166', '#a82323', true);

    ctx.restore();
  }

  // CONTROVERSY #6A: LOUD NEON LIFTED UTV SIDE-BY-SIDE ("BRAAAP! 110dB")
  function drawLoudUtvSprite(ctx, x, y, color, vertical, dir, t) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);

    // Subtle vibration rattle from loud exhaust!
    const rattle = Math.round(Math.sin(t * 36) * 0.8);
    ctx.save();
    ctx.translate(rattle, 0);
    if (vertical) ctx.rotate(dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    else if (dir < 0) ctx.scale(-1, 1);

    // Ground shadow + oversized black knobby UTV tires
    ctx.fillStyle = 'rgba(35, 16, 8, 0.30)';
    ctx.fillRect(-10, -6, 20, 14);
    rect(ctx, -9, -8, 5, 3, '#1a1820');
    rect(ctx, 4, -8, 5, 3, '#1a1820');
    rect(ctx, -9, 5, 5, 3, '#1a1820');
    rect(ctx, 4, 5, 5, 3, '#1a1820');
    // Aggressive neon side-by-side roll-cage buggy body
    outlineRect(ctx, -9, -6, 18, 12, color, '#2b1810');
    rect(ctx, -5, -4, 9, 8, '#1e1f26'); // open black roll cage
    rect(ctx, -3, -3, 5, 6, '#485263');
    rect(ctx, 6, -5, 3, 3, '#fff7a8');
    rect(ctx, 6, 2, 3, 3, '#fff7a8');
    ctx.restore();

    // Animated Pulsing Crimson Decibel Sound-Wave Arcs + "110dB!" Comic Pop!
    const wave = ((t * 3.8) % 1 + 1) % 1;
    ctx.strokeStyle = `rgba(235, 42, 42, ${(1 - wave * 0.75).toFixed(2)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 10 + wave * 12, -0.8, 0.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 10 + wave * 12, Math.PI - 0.8, Math.PI + 0.8);
    ctx.stroke();

    // Crisp floating "110dB!" comic tag bobbing above the UTV!
    const popY = -16 - Math.round(Math.sin(t * 10) * 1.5);
    outlineRect(ctx, -16, popY - 7, 32, 8, '#fff49c', '#b82222');
    ctx.fillStyle = '#c81d25';
    ctx.font = 'bold 5.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('110dB!', 0, popY - 1);

    ctx.restore();
  }

  // CONTROVERSY #6B: MOAB HOMEOWNER COVERING EARS BY A "UTV NOISE! / QUIET ZONE?" YARD SIGN!
  function drawNoiseResident(ctx, x, y, t) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.save();
    ctx.translate(rx, ry);
    const shake = Math.round(Math.sin(t * 24) * 0.9);
    // Homeowner shaking & clamping both hands over ears!
    ctx.fillStyle = 'rgba(35, 16, 8, 0.28)';
    ctx.fillRect(-5, 4, 10, 3);
    rect(ctx, -3, 1, 2, 4, '#36495c');
    rect(ctx, 1, 1, 2, 4, '#36495c');
    outlineRect(ctx, -4 + shake, -5, 8, 7, '#6b8e4e', '#2b1810');
    outlineRect(ctx, -3 + shake, -10, 6, 5, '#f4c7a1', '#2b1810');
    rect(ctx, -3 + shake, -11, 6, 2, '#5e3c24');
    // Both hands raised clamping ears!
    rect(ctx, -5 + shake, -9, 2, 3, '#f4c7a1');
    rect(ctx, 3 + shake, -9, 2, 3, '#f4c7a1');
    // Bold yard sign right beside homeowner!
    drawSatirePlaque(ctx, 2, -16, 'UTV NOISE!', 'QUIET ZONE?', '#c82333', '#fffdf5', '#2b1810', true);
    ctx.restore();
  }

  // COSMO THE LIBRARY CAT — Large, plush, smooth-curved black-and-white tuxedo cat (~library scale!) hanging out by Grand County Public Library!
  function drawLibraryCat(ctx, x, y, t, opts) {
    const o = opts || {};
    const mode = o.mode || 'sit'; // 'sit' | 'walk' | 'nap'
    const dir = o.dir === -1 ? -1 : 1;
    const rx = Math.round(x);
    const ry = Math.round(y);
    const ink = '#14111c';
    const coat = '#1f1c29';
    const sheen = '#3d3952';
    const furW = '#fcfaf4';
    const furShade = '#e2dcd0';
    const pink = '#f293ae';
    const noseCol = '#eb6b8c';
    const eyeOuter = '#36c96c';
    const eyeBright = '#88f5a6';

    ctx.save();
    ctx.translate(rx, ry);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawSmoothEllipse = (cx, cy, erx, ery, rot, fill, stroke, lw) => {
      ctx.save();
      ctx.translate(cx, cy);
      if (rot) ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, erx, ery, 0, 0, Math.PI * 2);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw || 2;
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawPlushHead = (hx, hy, tilt, isSleeping, blink, facingSide) => {
      ctx.save();
      ctx.translate(hx, hy);
      if (tilt) ctx.rotate(tilt);

      // Pointed curved triangular ears (drawn smoothly behind/blending into head)
      const ears = facingSide
        ? [[-6, -9, -11, -21, -1, -13], [3, -10, 8, -22, 10, -10]]
        : [[-9, -7, -14, -21, -2, -13], [9, -7, 14, -21, 2, -13]];
      for (const [x0, y0, tx, ty, x1, y1] of ears) {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + tx) * 0.5 - 1, (y0 + ty) * 0.5, tx, ty);
        ctx.quadraticCurveTo((tx + x1) * 0.5 + 1, (ty + y1) * 0.5, x1, y1);
        ctx.closePath();
        ctx.fillStyle = coat;
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Soft curved rose-pink inner ear
        ctx.beginPath();
        ctx.moveTo(x0 * 0.8 + tx * 0.2, y0 * 0.85 + ty * 0.15);
        ctx.lineTo(tx * 0.86 + ((x0 + x1) * 0.5) * 0.14, ty * 0.86 + ((y0 + y1) * 0.5) * 0.14);
        ctx.lineTo(x1 * 0.8 + tx * 0.2, y1 * 0.85 + ty * 0.15);
        ctx.closePath();
        ctx.fillStyle = pink;
        ctx.fill();
      }

      // Soft round plush cat head + chubby rounded cheeks
      drawSmoothEllipse(0, 0, 14, 12.2, 0, coat, ink, 2.2);
      // Subtle glossy sheen curve across top of head
      drawSmoothEllipse(-3, -6.5, 6.2, 2.6, -0.18, sheen, null);

      // Classic inverted-V white tuxedo muzzle & plush cheeks!
      ctx.beginPath();
      ctx.moveTo(0, -2.5);
      ctx.quadraticCurveTo(-5, 2, -12.2, 3.5);
      ctx.quadraticCurveTo(-11, 11.2, 0, 11.6);
      ctx.quadraticCurveTo(11, 11.2, 12.2, 3.5);
      ctx.quadraticCurveTo(5, 2, 0, -2.5);
      ctx.closePath();
      ctx.fillStyle = furW;
      ctx.fill();
      // Gentle warm cheek shadow along chin curve
      ctx.beginPath();
      ctx.arc(0, 4.5, 8.8, 0.25 * Math.PI, 0.75 * Math.PI);
      ctx.strokeStyle = furShade;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Re-stroke crisp outer head contour cleanly over muzzle edge
      drawSmoothEllipse(0, 0, 14, 12.2, 0, null, ink, 2.0);

      // Luminous emerald eyes (or peaceful curved sleeping arcs!)
      const eyeXs = facingSide ? [-2.5, 6.8] : [-5.5, 5.5];
      if (isSleeping || blink) {
        ctx.strokeStyle = isSleeping ? '#9aa4b8' : ink;
        ctx.lineWidth = 1.8;
        for (const ex of eyeXs) {
          ctx.beginPath();
          ctx.arc(ex, -0.5, 2.8, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        }
      } else {
        for (const ex of eyeXs) {
          drawSmoothEllipse(ex, -1.2, 3.2, 3.0, 0, eyeOuter, ink, 1.2);
          drawSmoothEllipse(ex, -0.4, 2.1, 1.5, 0, eyeBright, null);
          // Expressive sleek vertical slit pupil
          drawSmoothEllipse(ex + (facingSide ? 0.4 : 0), -1.2, 1.0, 2.5, 0, ink, null);
          // Bright crisp white eye catchlight sparkle!
          drawSmoothEllipse(ex - 1.1, -2.2, 1.0, 0.9, 0, '#ffffff', null);
        }
      }

      // Cute pink heart-triangle nose & gentle ":3" smiling cat mouth!
      const nx = facingSide ? 2.2 : 0;
      ctx.beginPath();
      ctx.moveTo(nx - 2.4, 2.6);
      ctx.lineTo(nx + 2.4, 2.6);
      ctx.lineTo(nx, 5.0);
      ctx.closePath();
      ctx.fillStyle = noseCol;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(nx, 5.0);
      ctx.quadraticCurveTo(nx - 1.8, 7.6, nx - 4.2, 6.2);
      ctx.moveTo(nx, 5.0);
      ctx.quadraticCurveTo(nx + 1.8, 7.6, nx + 4.2, 6.2);
      ctx.stroke();

      // Delicate sweeping whiskers on both cheeks!
      ctx.strokeStyle = 'rgba(252, 250, 244, 0.92)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-10, 3.5); ctx.quadraticCurveTo(-15, 2.2, -19, 3.0);
      ctx.moveTo(-10, 5.8); ctx.quadraticCurveTo(-15, 6.0, -18.5, 7.2);
      ctx.moveTo(10, 3.5); ctx.quadraticCurveTo(15, 2.2, 19, 3.0);
      ctx.moveTo(10, 5.8); ctx.quadraticCurveTo(15, 6.0, 18.5, 7.2);
      ctx.stroke();

      ctx.restore();
    };

    // Soft grounded elliptical drop shadow under big Cosmo!
    drawSmoothEllipse(0, 14, mode === 'nap' ? 24 : 22, 8.5, 0, 'rgba(34, 18, 42, 0.30)', null);

    if (mode === 'nap') {
      // Giant cozy curled-up tuxedo cat loaf napping beside the library!
      const breath = Math.sin(t * 2.2) * 1.1;
      const tailWag = Math.sin(t * 2.4) * 2.5;
      // Plush curled body oval
      drawSmoothEllipse(-2, 3 - breath * 0.4, 22, 13.5 + breath * 0.5, -0.05, coat, ink, 2.3);
      // Soft snowy-white cow-cat flank patch & glossy black sheen
      drawSmoothEllipse(-5, 3 - breath * 0.4, 10, 6.5, 0.18, furW, null);
      drawSmoothEllipse(-12, -3 - breath * 0.4, 7.5, 3.0, -0.22, sheen, null);
      drawSmoothEllipse(8, -4 - breath * 0.4, 6.0, 2.6, 0.2, sheen, null);

      // Plush curved tail tucked snugly around front with snowy-white tip
      ctx.beginPath();
      ctx.moveTo(-20, 6);
      ctx.bezierCurveTo(-24, 16, -6, 17 + tailWag * 0.3, 8, 13 + tailWag * 0.4);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8.5;
      ctx.stroke();
      ctx.strokeStyle = coat;
      ctx.lineWidth = 5.5;
      ctx.stroke();
      drawSmoothEllipse(8, 13 + tailWag * 0.4, 4.2, 3.2, 0.1, furW, ink, 1.5);

      // Cozy tucked white mittens under Cosmo's chin
      drawSmoothEllipse(8, 10, 5.5, 3.5, 0.1, furW, ink, 1.6);
      drawSmoothEllipse(15, 9, 5.2, 3.4, -0.1, furW, ink, 1.6);
      // Smooth resting head
      drawPlushHead(11, -3 - breath * 0.6, 0.14, true, false, false);

      // Soft floating "z" dream bubbles
      const zp = (t * 0.55) % 1;
      const za = Math.sin(zp * Math.PI) * 0.9;
      ctx.fillStyle = `rgba(255, 248, 214, ${za.toFixed(2)})`;
      ctx.font = 'bold 9px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('z', 24 + zp * 6, -15 - zp * 14);
      ctx.restore();
      return;
    }

    ctx.scale(dir, 1);

    // Expressive plush curved S-tail with fluffy white tip waving gently!
    const wag = Math.sin(t * (mode === 'walk' ? 5.8 : 2.9));
    const tailTipX = -24 + wag * 4.5;
    const tailTipY = -20 + Math.abs(wag) * 3.0;
    const drawTail = () => {
      ctx.beginPath();
      ctx.moveTo(-12, 7);
      ctx.bezierCurveTo(-26, 5, -28, -9, tailTipX, tailTipY);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8.8;
      ctx.stroke();
      ctx.strokeStyle = coat;
      ctx.lineWidth = 5.4;
      ctx.stroke();
      // Fluffy snowy-white tail tip
      drawSmoothEllipse(tailTipX, tailTipY, 4.2, 3.6, -0.4, furW, ink, 1.5);
    };
    drawTail();

    const blink = (t % 4.6) > 4.42;

    if (mode === 'sit') {
      // Majestic, plush, library-sized sitting tuxedo cat!
      const breath = Math.sin(t * 2.4) * 0.7;

      // Plump smooth rounded haunches & pear-shaped seated torso
      ctx.beginPath();
      ctx.moveTo(-14, 12);
      ctx.bezierCurveTo(-21, 5, -18, -11, -6, -14);
      ctx.bezierCurveTo(6, -16, 15, -7, 14, 11);
      ctx.quadraticCurveTo(0, 15, -14, 12);
      ctx.closePath();
      ctx.fillStyle = coat;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.3;
      ctx.stroke();

      // Glossy coat back sheen + soft white side belly patch
      drawSmoothEllipse(-10, -4, 5.2, 8.2, 0.25, sheen, null);
      drawSmoothEllipse(-7, 5, 6.8, 5.4, 0.15, furW, null);
      drawSmoothEllipse(-7, 8, 5.5, 2.2, 0.1, furShade, null);

      // Plush snowy-white tuxedo chest bib sweeping smoothly down front!
      ctx.beginPath();
      ctx.moveTo(-1, -12);
      ctx.bezierCurveTo(10, -11, 13, 0, 11, 11);
      ctx.quadraticCurveTo(5, 13, 0, 11);
      ctx.bezierCurveTo(-3, 2, -3, -7, -1, -12);
      ctx.closePath();
      ctx.fillStyle = furW;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Subtle vertical front-leg crease shading on white chest
      ctx.beginPath();
      ctx.moveTo(5.5, 1);
      ctx.lineTo(5.5, 11);
      ctx.strokeStyle = furShade;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Cozy library crimson collar & gleaming gold bell charm!
      ctx.beginPath();
      ctx.arc(3, -12, 9.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = '#c83344';
      ctx.lineWidth = 3.2;
      ctx.stroke();
      drawSmoothEllipse(5, -7.2, 2.6, 2.6, 0, '#ffd166', ink, 1.2);

      // Three plush rounded snowy-white paws with delicate toe ticks!
      drawSmoothEllipse(-12, 12.2, 6.2, 4.0, -0.06, furW, ink, 1.8);
      drawSmoothEllipse(1.5, 12.5, 5.6, 4.0, 0, furW, ink, 1.8);
      drawSmoothEllipse(10.5, 12.2, 5.6, 4.0, 0.05, furW, ink, 1.8);

      // Large, expressive, smoothly rounded Cosmo head!
      drawPlushHead(4, -20 + breath, Math.sin(t * 1.1) * 0.04, false, blink, false);

      // Occasional cozy floating pink heart when sitting happily by the library!
      const hp = (t * 0.28) % 1;
      if (hp < 0.34) {
        const u = hp / 0.34;
        const alpha = Math.sin(u * Math.PI);
        const hx = 12 + Math.sin(u * Math.PI * 2) * 2;
        const hy = -35 - u * 11;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#f25c72';
        ctx.beginPath();
        ctx.moveTo(hx, hy + 4);
        ctx.bezierCurveTo(hx - 6, hy, hx - 5, hy - 5, hx, hy - 2);
        ctx.bezierCurveTo(hx + 5, hy - 5, hx + 6, hy, hx, hy + 4);
        ctx.fill();
        ctx.restore();
      }
    } else {
      // Smooth prowling / strolling giant tuxedo cat across the sunny library lawn!
      const stride = Math.sin(t * 7.2) * 4.5;
      const bob = Math.abs(Math.sin(t * 7.2)) * -1.4;

      // Far legs (drawn behind body)
      drawSmoothEllipse(-10 - stride * 0.7, 9, 4.4, 7.5, stride * 0.04, coat, ink, 1.8);
      drawSmoothEllipse(-10 - stride * 0.7, 13.5, 4.6, 3.2, 0, furW, ink, 1.6);
      drawSmoothEllipse(9 + stride * 0.7, 9, 4.2, 7.2, -stride * 0.04, furW, ink, 1.8);

      // Smooth arched plush cat torso
      drawSmoothEllipse(-1, -1 + bob, 18.5, 11.2, -0.04, coat, ink, 2.3);
      drawSmoothEllipse(-6, -6 + bob, 8.2, 3.2, -0.14, sheen, null);
      // Classic tuxedo snowy-white belly & chest sweep
      drawSmoothEllipse(3, 3.5 + bob, 12.5, 6.2, -0.08, furW, null);
      drawSmoothEllipse(10, -0.5 + bob, 7.2, 7.5, 0.12, furW, null);
      drawSmoothEllipse(-1, -1 + bob, 18.5, 11.2, -0.04, null, ink, 2.2);

      // Near legs (animated smooth stepping white paws!)
      drawSmoothEllipse(-12 + stride, 10, 4.6, 7.5, -stride * 0.04, coat, ink, 1.8);
      drawSmoothEllipse(-12 + stride, 14.2, 4.8, 3.2, 0, furW, ink, 1.6);
      drawSmoothEllipse(11 - stride, 10, 4.4, 7.5, stride * 0.04, furW, ink, 1.8);
      drawSmoothEllipse(11 - stride, 14.2, 4.8, 3.2, 0, furW, ink, 1.6);

      // Crimson collar & gold bell
      ctx.beginPath();
      ctx.arc(13, -7 + bob, 8, 0.25 * Math.PI, 0.9 * Math.PI);
      ctx.strokeStyle = '#c83344';
      ctx.lineWidth = 3.0;
      ctx.stroke();
      drawSmoothEllipse(16, -2 + bob, 2.4, 2.4, 0, '#ffd166', ink, 1.2);

      // Smooth proud Cosmo head
      drawPlushHead(14, -14 + bob, 0.04, false, blink, true);
    }

    ctx.restore();
  }

  // COSMO THE GIANT KAIJU LIBRARY CAT VS. MOAB PD — Over-the-Top 16-Bit Kaiju-Cat Cartoon Chaos (0px overlap with Library!)
  function drawCosmoPoliceBattle(ctx, x, y, t, lightsOn) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const ink = '#14111c';
    const coat = '#1f1c29';
    const sheen = '#3d3952';
    const furW = '#fcfaf4';
    const furShade = '#e2dcd0';
    const pink = '#f293ae';
    const noseCol = '#eb6b8c';
    const eyeOuter = '#36c96c';
    const eyeBright = '#a8ff60';

    // Fast-paced 5.4-second nonstop 3-phase kaiju-cat battle loop:
    // [0.0..1.8] Rapid Triple-Claw Fury Slashes ("SLASH!" / flying sparks, cracked shield & spinning caps!)
    // [1.8..3.6] Blazing Emerald Kaiju Eye-Beams -> Giant Cartoon Explosion ("BOOM!") launching officer spinning head-over-heels!
    // [3.6..5.4] Kaiju Ground-Pound Shockwave ("SMASH!") cracking the yard & shaking the burning overturned cruiser!
    const cycle = ((t % 5.4) + 5.4) % 5.4;
    const isSlash = cycle < 1.8;
    const isBeam = cycle >= 1.8 && cycle < 3.6;
    const isSmash = cycle >= 3.6;

    const pSlash = isSlash ? cycle / 1.8 : 0;
    const pBeam = isBeam ? (cycle - 1.8) / 1.8 : 0;
    const pSmash = isSmash ? (cycle - 3.6) / 1.8 : 0;

    const beamFiring = isBeam && pBeam > 0.22 && pBeam < 0.88;
    const smashHit = isSmash && pSmash > 0.36 && pSmash < 0.84;
    const quake = smashHit ? Math.sin(((pSmash - 0.36) / 0.48) * Math.PI * 3) * 2.2 : 0;

    ctx.save();
    ctx.translate(rx, ry);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const ell = (cx, cy, erx, ery, rot, fill, stroke, lw) => {
      ctx.save();
      ctx.translate(cx, cy);
      if (rot) ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(0.5, erx), Math.max(0.5, ery), 0, 0, Math.PI * 2);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.8; ctx.stroke(); }
      ctx.restore();
    };

    // 1. OVERTURNED, SMOKING & BURNING MOAB PD SQUAD CAR IN THE OPEN NORTH LOT (x:-54, y:-28 -> world 1726, 1414 — 100% clear of Library!)
    (function drawWreckedCruiser(cx, cy) {
      const flashRed = Math.floor(t * 9.5) % 2 === 0;
      const bounce = smashHit ? -Math.abs(quake) * 1.4 : 0;
      ctx.save();
      ctx.translate(cx, cy + bounce);

      // Scorch mark & shadow underneath overturned cruiser
      ell(0, 6, 18, 6.5, 0, 'rgba(32, 18, 22, 0.44)', null);
      // Siren glow aura
      const glowA = lightsOn ? 0.50 : 0.26;
      const gRad = lightsOn ? 24 : 15;
      const gCol = flashRed ? `rgba(255, 42, 58, ${glowA})` : `rgba(48, 148, 255, ${glowA})`;
      const gr = ctx.createRadialGradient(0, 2, 2, 0, 2, gRad);
      gr.addColorStop(0, gCol);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(0, 2, gRad, 0, Math.PI * 2);
      ctx.fill();

      // Upside-down tilted black-and-white Moab PD cruiser!
      ctx.save();
      ctx.rotate(-0.14);
      // Crushed roof + flashing red/blue lightbar pinned underneath!
      outlineRect(ctx, -5, 4, 10, 3, '#2d3342', ink);
      rect(ctx, -4, 4.5, 4, 2, flashRed ? '#ff3b4e' : '#5e1620');
      rect(ctx, 0, 4.5, 4, 2, flashRed ? '#1b3460' : '#42a5ff');
      // Overturned cruiser body (roof down, chassis & spinning wheels up in the air!)
      outlineRect(ctx, -13, -5, 26, 10, '#1e2433', ink);
      rect(ctx, -6, -4, 12, 8, '#f0f3f7'); // white patrol doors
      rect(ctx, -11, -2, 4, 5, '#689ab8'); // cracked windshield
      rect(ctx, 7, -2, 4, 5, '#689ab8');
      // Diagonal scratch marks from Cosmo's claws across the white door!
      ctx.strokeStyle = '#3a222e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-4, -3); ctx.lineTo(3, 3);
      ctx.moveTo(-1, -3); ctx.lineTo(5, 2);
      ctx.stroke();
      // Spinning wheels sticking up in the air!
      for (const wx of [-9, 9]) {
        ell(wx, -6.5, 3.6, 2.8, t * 8, '#1a1a22', ink, 1.3);
        rect(ctx, wx - 1, -7.5, 2, 1.5, '#adb5c4');
      }
      ctx.restore();

      // Flickering cartoon hood flames + rising dark billowing smoke puffs!
      const fH = 6 + Math.sin(t * 22) * 2.5;
      ctx.fillStyle = '#ff5722';
      ctx.beginPath();
      ctx.moveTo(-12, -2); ctx.quadraticCurveTo(-15, -2 - fH, -9, -3 - fH * 0.7);
      ctx.quadraticCurveTo(-6, -2 - fH * 1.15, -5, -2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd93d';
      ctx.beginPath();
      ctx.moveTo(-11, -2); ctx.quadraticCurveTo(-12, -2 - fH * 0.65, -7, -2 - fH * 0.55);
      ctx.lineTo(-6, -2); ctx.closePath(); ctx.fill();

      for (let s = 0; s < 3; s++) {
        const sp = (t * 0.9 + s * 0.33) % 1;
        const sx = -9 + Math.sin(sp * 5 + s) * 3.5 + sp * 4;
        const sy = -7 - sp * 18;
        const sr = 3 + sp * 4.5;
        ell(sx, sy, sr, sr * 0.85, 0, `rgba(54, 46, 62, ${((1 - sp) * 0.58).toFixed(2)})`, null);
      }
      ctx.restore();
    })(-54, -28);

    // 2. SCORCHED BATTLEGROUND CRATER & SCATTERED CARTOON DEBRIS ON EAST PATIO (below Cosmo, clear of Library!)
    ell(4, 44, 18, 9, 0, 'rgba(66, 42, 34, 0.24)', null);
    // Tiny dropped frosted donut on the patio!
    ell(-10, 56, 3.2, 2.2, 0, '#d99b52', ink, 1.0);
    ell(-10, 55.5, 2.4, 1.4, 0, '#f48fb1', null);
    ell(-10, 55.5, 0.9, 0.6, 0, '#d9b589', null);

    // Ground-pound shockwave cracks & ring during SMASH!
    if (smashHit) {
      const u = (pSmash - 0.36) / 0.48;
      ctx.strokeStyle = `rgba(255, 224, 102, ${(1 - u * 0.7).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(2, 36, 12 + u * 22, 6 + u * 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#3b241c';
      ctx.lineWidth = 1.5;
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2 + 0.3;
        ctx.beginPath();
        ctx.moveTo(2 + Math.cos(ang) * 6, 36 + Math.sin(ang) * 3);
        ctx.lineTo(2 + Math.cos(ang) * (16 + u * 10), 36 + Math.sin(ang) * (8 + u * 5));
        ctx.stroke();
      }
    }

    // 3. GIANT FERAL KAIJU COSMO — Positioned cleanly at (0, 0) -> world (1780, 1442), ZERO overlap with Library!
    const jumpY = isSmash
      ? (pSmash < 0.36 ? -Math.sin((pSmash / 0.36) * Math.PI) * 14 : 0)
      : isSlash
        ? Math.sin(t * 20) * 1.6
        : 0;
    const lungeY = isSlash ? Math.sin(pSlash * Math.PI * 3) * 3.5 : isSmash && smashHit ? 4.5 : 0;

    ctx.save();
    ctx.translate(quake * 0.6, jumpY + lungeY);

    // Grounded elliptical shadow (shrinks while leaping for SMASH!)
    const shScale = Math.max(0.65, 1 + jumpY * 0.02);
    ell(0, 14 - jumpY, 21 * shScale, 7.5 * shScale, 0, 'rgba(28, 14, 38, 0.34)', null);

    // Whipping puffed-up spiked battle tail curling RIGHT & UP (stays strictly inside open east grass, never touches Library!)
    const wag = Math.sin(t * 12);
    const tailTipX = 21 + wag * 4.5;
    const tailTipY = -17 + Math.abs(wag) * 3.0;
    ctx.beginPath();
    ctx.moveTo(11, 6);
    ctx.bezierCurveTo(25, 3, 27, -8, tailTipX, tailTipY);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9.8;
    ctx.stroke();
    ctx.strokeStyle = coat;
    ctx.lineWidth = 6.4;
    ctx.stroke();
    ell(tailTipX, tailTipY, 4.4, 3.6, 0.4, furW, ink, 1.5);

    // Smooth plush muscular kaiju-cat body
    const breath = Math.sin(t * 6.0) * 0.9;
    ctx.beginPath();
    ctx.moveTo(-14, 11);
    ctx.bezierCurveTo(-20, 3, -17, -12, -5, -15);
    ctx.bezierCurveTo(7, -16, 16, -6, 14, 11);
    ctx.quadraticCurveTo(0, 15, -14, 11);
    ctx.closePath();
    ctx.fillStyle = coat;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.3;
    ctx.stroke();

    // Glossy coat sheen + snowy-white tuxedo chest bib
    ell(-9, -4, 4.8, 7.6, 0.2, sheen, null);
    ctx.beginPath();
    ctx.moveTo(-7, -11);
    ctx.bezierCurveTo(0, -13, 8, -11, 9, 10);
    ctx.quadraticCurveTo(0, 13, -7, 10);
    ctx.bezierCurveTo(-9, 1, -9, -6, -7, -11);
    ctx.closePath();
    ctx.fillStyle = furW;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Crimson battle collar & gleaming gold bell
    ctx.beginPath();
    ctx.arc(0, -12, 9.5, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.strokeStyle = '#d62839';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ell(0, -7.2, 2.7, 2.7, 0, '#ffd166', ink, 1.2);

    // Giant slashing/pounding white paws with extended razor-sharp cartoon claws!
    const drawBattlePaw = (px, py, rot, showClaws) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ell(0, 0, 6.4, 4.8, 0, furW, ink, 1.8);
      ell(0, 0.6, 2.2, 1.6, 0, pink, null);
      if (showClaws) {
        // 3 gleaming curved cartoon claws!
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.1;
        for (const cx of [-3.2, 0, 3.2]) {
          ctx.beginPath();
          ctx.moveTo(cx - 1.1, 3.5);
          ctx.lineTo(cx, 8.8);
          ctx.lineTo(cx + 1.1, 3.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    if (isSlash) {
      // Rapid alternating left-right claw fury!
      const swL = Math.sin(t * 22);
      const swR = -swL;
      drawBattlePaw(-10 + swL * 4, 11 + Math.max(0, swL) * 7, swL * 0.45, true);
      drawBattlePaw(10 + swR * 4, 11 + Math.max(0, swR) * 7, swR * 0.45, true);
    } else if (isSmash && pSmash < 0.36) {
      // Both giant paws raised high overhead for the body slam!
      drawBattlePaw(-12, -10, -0.5, true);
      drawBattlePaw(12, -10, 0.5, true);
    } else {
      drawBattlePaw(-8, 12.2, -0.1, isSmash);
      drawBattlePaw(8, 12.2, 0.1, isSmash);
    }

    // Smooth fierce kaiju-cat head!
    ctx.save();
    ctx.translate(0, -20 + breath);
    ctx.rotate(isSlash ? Math.sin(t * 16) * 0.08 : 0);

    // Flattened spicy battle airplane ears!
    for (const [x0, y0, tx, ty, x1, y1] of [[-9, -6, -18, -16, -3, -12], [9, -6, 18, -16, 3, -12]]) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + tx) * 0.5, (y0 + ty) * 0.5, tx, ty);
      ctx.quadraticCurveTo((tx + x1) * 0.5, (ty + y1) * 0.5, x1, y1);
      ctx.closePath();
      ctx.fillStyle = coat; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x0 * 0.8 + tx * 0.2, y0 * 0.85 + ty * 0.15);
      ctx.lineTo(tx * 0.84 + ((x0 + x1) * 0.5) * 0.16, ty * 0.84 + ((y0 + y1) * 0.5) * 0.16);
      ctx.lineTo(x1 * 0.8 + tx * 0.2, y1 * 0.85 + ty * 0.15);
      ctx.closePath();
      ctx.fillStyle = pink; ctx.fill();
    }

    // Round plush head + glossy sheen + inverted-V white tuxedo blaze
    ell(0, 0, 14, 12.2, 0, coat, ink, 2.2);
    ell(-3, -6.5, 6.2, 2.6, -0.18, sheen, null);
    ctx.beginPath();
    ctx.moveTo(0, -2.5);
    ctx.quadraticCurveTo(-5, 2, -12.2, 3.5);
    ctx.quadraticCurveTo(-11, 11.2, 0, 11.6);
    ctx.quadraticCurveTo(11, 11.2, 12.2, 3.5);
    ctx.quadraticCurveTo(5, 2, 0, -2.5);
    ctx.closePath();
    ctx.fillStyle = furW; ctx.fill();
    ell(0, 0, 14, 12.2, 0, null, ink, 2.0);

    // Glowing fierce emerald-neon eyes (blazing bright yellow-green during Kaiju Eye-Beam!)
    for (const ex of [-5.5, 5.5]) {
      if (beamFiring) {
        ell(ex, -1.0, 5.2, 4.6, 0, 'rgba(170, 255, 80, 0.55)', null);
        ell(ex, -1.0, 3.4, 3.2, 0, '#fff799', '#36c96c', 1.4);
      } else {
        ell(ex, -1.2, 3.3, 3.1, 0, eyeOuter, ink, 1.2);
        ell(ex, -0.4, 2.2, 1.5, 0, eyeBright, null);
        ell(ex, -1.2, 1.0, 2.5, 0, ink, null);
        ell(ex - 1.0, -2.1, 1.0, 0.9, 0, '#ffffff', null);
      }
    }
    // Fierce angry cartoon V-eyebrows + pulsing anime rage vein symbol!
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-9.5, -5.0); ctx.lineTo(-2.2, -2.2);
    ctx.moveTo(9.5, -5.0);  ctx.lineTo(2.2, -2.2);
    ctx.stroke();
    // Cute pulsing red comic anger-vein mark on temple!
    const angerPulse = 0.85 + Math.sin(t * 16) * 0.25;
    ctx.strokeStyle = '#ff3b4e';
    ctx.lineWidth = 1.4 * angerPulse;
    ctx.beginPath();
    ctx.moveTo(8, -9); ctx.lineTo(10, -7); ctx.lineTo(12, -9);
    ctx.moveTo(8, -5); ctx.lineTo(10, -7); ctx.lineTo(12, -5);
    ctx.stroke();

    // Snarling open fanged kaiju mouth!
    ctx.beginPath();
    ctx.moveTo(-2.4, 2.2); ctx.lineTo(2.4, 2.2); ctx.lineTo(0, 4.6); ctx.closePath();
    ctx.fillStyle = noseCol; ctx.fill();
    ell(0, 7.6, 4.4, 3.0, 0, '#9e1c36', ink, 1.4);
    ell(0, 9.0, 2.5, 1.2, 0, pink, null);
    // Sharp upper & lower cartoon fangs!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-3.2, 5.2); ctx.lineTo(-2.2, 8.0); ctx.lineTo(-1.2, 5.2);
    ctx.moveTo(1.2, 5.2);  ctx.lineTo(2.2, 8.0);  ctx.lineTo(3.2, 5.2);
    ctx.fill();

    // Sweeping whiskers
    ctx.strokeStyle = 'rgba(252, 250, 244, 0.92)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(-10, 3.5); ctx.quadraticCurveTo(-15, 2.2, -18, 3.0);
    ctx.moveTo(-10, 5.8); ctx.quadraticCurveTo(-15, 6.0, -17.5, 7.2);
    ctx.moveTo(10, 3.5);  ctx.quadraticCurveTo(15, 2.2, 18, 3.0);
    ctx.moveTo(10, 5.8);  ctx.quadraticCurveTo(15, 6.0, 17.5, 7.2);
    ctx.stroke();
    ctx.restore(); // end head
    ctx.restore(); // end Cosmo body

    // 4. TWO CHAOTIC MOAB PD OFFICERS ON THE WIDE OPEN EAST PATIO BELOW COSMO (100% clear of Library & 500 E!)
    const drawChaosOfficer = (ox, oy, cfg) => {
      const fly = cfg.fly || 0; // 0..1 spinning ragdoll launch into the air!
      const shake = cfg.shake || 0;
      const capFly = Math.max(fly * 12, shake * 8);
      ctx.save();
      ctx.translate(ox + fly * cfg.flyDx + Math.sin(t * 26) * shake * 2.5, oy - fly * 16 + Math.abs(Math.sin(t * 10 + cfg.phase)) * -1.2);
      if (fly > 0.05) ctx.rotate(fly * cfg.spinDir * Math.PI * 2.2);

      // Ground shadow (only when near ground)
      if (fly < 0.2) ell(0, 7, 5.5, 2.2, 0, 'rgba(28, 16, 36, 0.30)', null);

      // Navy uniform + boots
      rect(ctx, -3, 2, 2.5, 5, '#192942');
      rect(ctx, 0.5, 2, 2.5, 5, '#192942');
      rect(ctx, -3.5, 6, 3, 2, ink);
      rect(ctx, 0.5, 6, 3, 2, ink);
      outlineRect(ctx, -4.5, -5, 9, 8, '#233b63', ink);
      rect(ctx, -3.5, 0, 7, 1.5, '#12151f');
      rect(ctx, 1, -3.5, 2, 2, '#ffd166');

      // Panicked cartoon face (swirling X/O eyes when launched!)
      ell(0, -8.5, 3.8, 3.6, 0, '#f4c7a1', ink, 1.3);
      if (fly > 0.1 || shake > 0.3) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-2.4, -9.8); ctx.lineTo(-0.6, -8.0); ctx.moveTo(-0.6, -9.8); ctx.lineTo(-2.4, -8.0);
        ctx.moveTo(0.6, -9.8);  ctx.lineTo(2.4, -8.0);  ctx.moveTo(2.4, -9.8);  ctx.lineTo(0.6, -8.0);
        ctx.stroke();
        ell(0, -6.4, 1.3, 1.4, 0, '#7a1926', null); // screaming cartoon O-mouth!
      } else {
        rect(ctx, -2.0, -9.4, 1.3, 1.4, ink);
        rect(ctx, 0.8, -9.4, 1.3, 1.4, ink);
      }

      // Flying peaked cap!
      ctx.save();
      ctx.translate(cfg.spinDir * capFly * 0.3, -capFly);
      ctx.rotate(capFly * 0.12);
      outlineRect(ctx, -4.5, -13, 9, 3, '#1a2f52', ink);
      rect(ctx, -5.5, -10.5, 11, 1.5, ink);
      rect(ctx, -1, -12.5, 2, 1.5, '#ffd166');
      ctx.restore();

      // Cracked riot shield + sparking baton / zappy taser!
      if (cfg.role === 'shield') {
        ctx.save();
        ctx.translate(-5.5, -2);
        ctx.rotate(-0.2 - shake * 0.4);
        outlineRect(ctx, -2.8, -6.5, 5, 12, '#5ca8d6', '#1b2c47');
        rect(ctx, -1.6, -4.5, 2.2, 8, '#a8e0ff');
        // Jagged crack down the riot shield!
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-2, -3); ctx.lineTo(0.5, 0); ctx.lineTo(-1, 3.5);
        ctx.stroke();
        ctx.restore();
        // Baton raised!
        ctx.strokeStyle = '#1d2230';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(4, -2); ctx.lineTo(8, -9);
        ctx.stroke();
      } else {
        // Officer firing crackling blue cartoon taser arcs upward (bouncing harmlessly off giant Cosmo!)
        ctx.strokeStyle = '#233b63';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-2, -3); ctx.lineTo(-6, -8);
        ctx.stroke();
        rect(ctx, -8, -10, 3, 2.5, '#f0b429'); // yellow taser
        if (fly < 0.08 && isSlash) {
          ctx.strokeStyle = '#70e4ff';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-7, -9);
          ctx.lineTo(-10 + Math.sin(t * 35) * 3, -18);
          ctx.lineTo(-13 + Math.cos(t * 35) * 3, -27);
          ctx.stroke();
        }
      }

      // Orbiting cartoon stars!
      if (fly > 0.15 || shake > 0.3) {
        for (let s = 0; s < 3; s++) {
          const a = t * 11 + s * 2.1;
          ctx.fillStyle = s % 2 === 0 ? '#ffe052' : '#ff6b6b';
          ctx.fillRect(Math.round(Math.cos(a) * 7 - 1), Math.round(-15 + Math.sin(a) * 2.5 - 1), 2.5, 2.5);
        }
      }
      ctx.restore();
    };

    const officer1Fly = beamFiring ? Math.sin(((pBeam - 0.22) / 0.66) * Math.PI) : smashHit ? Math.sin(((pSmash - 0.36) / 0.48) * Math.PI) * 0.75 : 0;
    const officer2Fly = smashHit ? Math.sin(((pSmash - 0.36) / 0.48) * Math.PI) : beamFiring ? Math.sin(((pBeam - 0.22) / 0.66) * Math.PI) * 0.55 : 0;
    const slashShake = isSlash ? Math.abs(Math.sin(pSlash * Math.PI * 3)) : 0;

    // Officer #1 (South-West of east patio: x=-2, y=50 -> world 1778, 1492) & Officer #2 (East patio: x=15, y=38 -> world 1795, 1480)
    drawChaosOfficer(-2, 50, { role: 'shield', phase: 0.4, spinDir: -1, fly: officer1Fly, flyDx: -4, shake: slashShake });
    drawChaosOfficer(15, 38, { role: 'taser', phase: 2.1, spinDir: 1, fly: officer2Fly, flyDx: 6, shake: slashShake * 0.8 });

    // 5. OVER-THE-TOP COMIC ACTION VFX: TRIPLE CLAW SLASHES, KAIJU LASER BEAMS & EXPLOSION FIREBALL!
    if (isSlash) {
      // Glowing crimson-and-gold triple claw-gash arcs slicing downward across the officers!
      const swPhase = (pSlash * 3) % 1;
      if (swPhase > 0.15 && swPhase < 0.85) {
        const alpha = Math.sin(((swPhase - 0.15) / 0.70) * Math.PI);
        ctx.save();
        ctx.globalAlpha = alpha;
        for (const off of [-5, 0, 5]) {
          ctx.strokeStyle = '#ff3b4e';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(-10 + off, 18);
          ctx.quadraticCurveTo(6 + off, 34, 16 + off, 48);
          ctx.stroke();
          ctx.strokeStyle = '#fff5b8';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-10 + off, 18);
          ctx.quadraticCurveTo(6 + off, 34, 16 + off, 48);
          ctx.stroke();
        }
        // Bright impact sparks flying off the cracked shield!
        for (let sp = 0; sp < 5; sp++) {
          const ang = -0.8 + sp * 0.6 + t * 5;
          const dist = 5 + swPhase * 12;
          ctx.fillStyle = sp % 2 === 0 ? '#ffe052' : '#ff6b35';
          ctx.fillRect(Math.round(4 + Math.cos(ang) * dist), Math.round(36 + Math.sin(ang) * dist), 2.5, 2.5);
        }
        ctx.restore();
        // Bold comic "SLASH!" starburst!
        outlineRect(ctx, -18, 22, 34, 11, '#ff3b4e', '#ffe45e');
        ctx.fillStyle = '#fffef0';
        ctx.font = 'bold 7px "Silkscreen", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SLASH!', -1, 28);
      }
    } else if (beamFiring) {
      // Twin blazing emerald-yellow Kaiju Eye-Beams blasting straight from Cosmo's eyes into a giant cartoon BOOM! fireball!
      const bU = (pBeam - 0.22) / 0.66;
      const blastX = 4;
      const blastY = 44;
      for (const ex of [-5.5, 5.5]) {
        ctx.strokeStyle = 'rgba(136, 245, 100, 0.55)';
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(ex, -21);
        ctx.lineTo(blastX, blastY);
        ctx.stroke();
        ctx.strokeStyle = '#fff9a6';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ex, -21);
        ctx.lineTo(blastX, blastY);
        ctx.stroke();
      }
      // Giant pulsing cartoon fireball explosion on the patio!
      const rBoom = 9 + Math.sin(bU * Math.PI) * 11;
      ell(blastX, blastY, rBoom + 4, (rBoom + 4) * 0.72, 0, 'rgba(255, 82, 36, 0.82)', '#421614', 1.6);
      ell(blastX, blastY - 1, rBoom * 0.72, rBoom * 0.52, 0, '#ffae2b', null);
      ell(blastX, blastY - 1, rBoom * 0.42, rBoom * 0.30, 0, '#fff9c4', null);
      // Bold comic "BOOM!" pop!
      outlineRect(ctx, -14, 34, 34, 12, '#ffe45e', '#b81d2a');
      ctx.fillStyle = '#c81d25';
      ctx.font = 'bold 7.5px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BOOM!', 3, 40);
    } else if (smashHit) {
      // Giant comic "SMASH!" pop right on ground-pound impact!
      outlineRect(ctx, -16, 20, 36, 12, '#ff6b35', ink);
      ctx.fillStyle = '#fffef0';
      ctx.font = 'bold 7.5px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SMASH!', 2, 26);
    }

    ctx.restore();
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
    drawAnimatedHeroSpot,
    drawNeonMarquee,
    drawAnimatedCottonwood,
    drawAnimatedCampfire,
    getLivingBirdFrames,
    computeLivingBirdPose,
    drawBirdSightingPin,
    drawBirdClusterPin,
    drawBirdPreview,
    drawCottonwoodTree,
    drawDesertShrub,
    drawCactus,
    drawInatPlant,
    drawUgrcSpring,
    drawRedBoulder,
    drawPicnicTable,
    drawTownPropHouse,
    drawSlickrockTrailhead,
    drawPixelPerson,
    drawPixelCyclist,
    drawPixelBird,
    drawPixelButterfly,
    drawStreetlamp,
    drawSidewalkProp,
    drawPixelVehicle,
    drawMoabJeep4x4,
    drawRiverRaft,
    drawCommissionerSprite,
    drawCourthouseMoneyPit,
    drawGoldenConeMonument,
    drawOverworkedStaffSprite,
    drawArchesShuttleBus,
    drawEchoCanyonScene,
    drawEchoCanyonProtesters,
    drawUmtraPileScene,
    drawLionsbackResortBuilt,
    drawLionsbackDisdainLocals,
    drawSitlaAquiferScene,
    drawLoudUtvSprite,
    drawNoiseResident,
    drawLibraryCat,
    drawCosmoPoliceBattle,
  };
})(window.MoabMap);
