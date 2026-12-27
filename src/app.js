window.MoabMap = window.MoabMap || {};

(function (ns) {
  const FAV_STORAGE_KEY = 'moab_pixel_map_favorites_v1';

  function loadFavorites() {
    try {
      const raw = localStorage.getItem(FAV_STORAGE_KEY);
      if (!raw) return new Set();
      return new Set(JSON.parse(raw));
    } catch {
      return new Set();
    }
  }

  function saveFavorites(set) {
    try {
      localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(Array.from(set)));
    } catch {
      // ignore storage quota errors
    }
  }

  function findMenuMatch(spot, qLower) {
    for (const sec of spot.menu || []) {
      for (const item of sec.items || []) {
        const hay = `${item.name} ${item.description} ${(item.tags || []).join(' ')}`.toLowerCase();
        if (hay.includes(qLower)) return item.name;
      }
    }
    return null;
  }

  // ===== iNaturalist Live Fetcher & Exact 2-Zone GPS -> Canvas Projector (mirrors scripts/fetch_inat_birds.py) =====
  const INAT_MOAB_LAT_Y = [
    [38.4625, 4395.0],
    [38.4750, 4235.0],
    [38.4875, 3960.0],
    [38.5235, 3465.0],
    [38.5520, 2940.0],
    [38.5625, 2655.0],
    [38.5733, 1565.0],
    [38.5845, 560.0],
    [38.6020, 175.0],
    [38.6080, 45.0],
  ];
  const INAT_MOAB_LAT_LON = [
    [38.4625, -109.4457],
    [38.4750, -109.4570],
    [38.4875, -109.4628],
    [38.5235, -109.5230],
    [38.5625, -109.5468],
    [38.5733, -109.5498],
    [38.5845, -109.5515],
    [38.6020, -109.5750],
    [38.6080, -109.5800],
  ];
  const INAT_MOAB_LAT_X = [
    [38.4625, 1315.0],
    [38.4750, 1365.0],
    [38.4875, 1425.0],
    [38.5235, 1445.0],
    [38.5625, 1125.0],
    [38.5733, 960.0],
    [38.5845, 955.0],
    [38.6020, 485.0],
    [38.6080, 428.0],
  ];

  function interpPiecewise(val, knots) {
    if (val <= knots[0][0]) {
      const [x0, y0] = knots[0];
      const [x1, y1] = knots[1];
      return y0 + ((val - x0) * (y1 - y0)) / (x1 - x0);
    }
    const last = knots.length - 1;
    if (val >= knots[last][0]) {
      const [x0, y0] = knots[last - 1];
      const [x1, y1] = knots[last];
      return y0 + ((val - x0) * (y1 - y0)) / (x1 - x0);
    }
    for (let i = 0; i < last; i++) {
      const [x0, y0] = knots[i];
      const [x1, y1] = knots[i + 1];
      if (val >= x0 && val <= x1) {
        return y0 + ((val - x0) / (x1 - x0)) * (y1 - y0);
      }
    }
    return knots[0][1];
  }

  function projectBirdGps(lat, lon) {
    const OX = ns.MOAB_OFFSET_X || 1320;
    const OY = ns.MOAB_OFFSET_Y || 1480;
    const W = (ns.WORLD && ns.WORLD.width) || 4600;
    const H = (ns.WORLD && ns.WORLD.height) || 6020;
    if (lat >= 38.6075) {
      const x = OX + 140.0 + ((lon - -109.685) / (-109.495 - -109.685)) * 1670.0;
      const y = 1410.0 - ((lat - 38.610) / (38.806 - 38.610)) * 1320.0;
      if (x < 55 || x > W - 55 || y < 65 || y > OY - 35) return null;
      return { x: Math.round(x), y: Math.round(y) };
    }
    if (lat < 38.464) return null;
    const localY = interpPiecewise(lat, INAT_MOAB_LAT_Y);
    const refLon = interpPiecewise(lat, INAT_MOAB_LAT_LON);
    const refX = interpPiecewise(lat, INAT_MOAB_LAT_X) + OX;
    const dlon = lon - refLon;
    let dx;
    if (dlon >= 0) {
      const avail = Math.max(90, (W - 68) - refX);
      const coreSpan = Math.min(avail * 0.62, 1180);
      const coreDeg = coreSpan / 76000;
      if (dlon <= coreDeg) {
        dx = dlon * 76000;
      } else {
        const extra = dlon - coreDeg;
        dx = coreSpan + (avail - coreSpan) * (extra / (extra + 0.055));
      }
    } else {
      const avail = Math.max(120, refX - 68);
      const coreSpan = Math.min(avail * 0.62, 1140);
      const coreDeg = coreSpan / 76000;
      if (Math.abs(dlon) <= coreDeg) {
        dx = dlon * 76000;
      } else {
        const extra = Math.abs(dlon) - coreDeg;
        dx = -(coreSpan + (avail - coreSpan) * (extra / (extra + 0.048)));
      }
    }
    const x = Math.max(58, Math.min(W - 58, refX + dx));
    const y = localY + OY;
    if (y < OY + 35 || y > H - 55) return null;
    return { x: Math.round(x), y: Math.round(y) };
  }

  function classifyBirdGuild(taxon) {
    const anc = new Set((taxon && taxon.ancestor_ids) || []);
    const n = String((taxon && (taxon.preferred_common_name || taxon.name)) || '').toLowerCase();
    if (anc.has(19350) || n.includes('owl')) return 'owl';
    if (anc.has(71261) || anc.has(67570) || anc.has(559244) || /hawk|eagle|falcon|kestrel|merlin|vulture|osprey|harrier/.test(n)) return 'raptor';
    if ([6888, 67566, 67561, 67564, 4, 5, 4265, 2114].some((id) => anc.has(id)) || /duck|mallard|merganser|goose|heron|egret|teal|grebe|coot|killdeer|sandpiper|ibis|kingfisher|gull/.test(n)) return 'waterbird';
    if (anc.has(7823) || /raven|crow|jay|magpie|nutcracker/.test(n)) return 'corvid';
    if (anc.has(17550) || /woodpecker|flicker|sapsucker/.test(n)) return 'woodpecker';
    if (anc.has(5562) || anc.has(67572) || anc.has(47126) || /hummingbird|swift/.test(n)) return 'hummingbird';
    if (anc.has(2708) || anc.has(573) || anc.has(67562) || /dove|pigeon|quail|chukar|roadrunner|turkey|grouse/.test(n)) return 'upland';
    return 'songbird';
  }

  function describeBirdZone(x, y) {
    const OX = ns.MOAB_OFFSET_X || 1320;
    const OY = ns.MOAB_OFFSET_Y || 1480;
    const lx = x - OX;
    if (y < OY) {
      if (lx < 0) return 'West US-191 & Moab Brands';
      if (y < 380 && lx > 560) return 'Arches — Devils Garden';
      if (lx < 560 && y < 520) return 'Arches — Klondike Bluffs';
      if (lx > 1440 && y < 700) return 'Arches — Delicate Arch';
      if (lx > 1140 && y >= 680 && y <= 1040) return 'Arches — Balanced Rock & Windows';
      if (y > 1140) return 'Arches — Park Ave & Entrance';
      return 'Arches National Park';
    }
    const ly = y - OY;
    if (ly >= 4080) return 'Ken’s Lake & Faux Falls';
    if (lx < -600 && ly >= 2150) return 'Kane Creek & Amasa Back';
    if (lx < -600) return 'Potash Rd & Colorado Portal';
    if (lx > 2560 && ly < 780) return 'Grandstaff Canyon & UT-128 East';
    if (lx > 2420 && ly >= 780 && ly <= 2380) return 'Hell’s Revenge & Sand Flats';
    if (ly < 320) return 'Colorado River & Lions Park';
    if (lx < -420 && ly >= 260 && ly <= 1880) return 'Matheson Wetlands Preserve';
    if (lx < 368 && ly >= 260 && ly <= 2280) return 'West Moab';
    if (ly > 2820) return 'Spanish Valley';
    if (lx > 1680 && ly <= 2680) return 'East Moab & Mill Creek';
    if (ly >= 650 && ly <= 2280 && lx >= 340 && lx <= 1680) return 'Downtown Moab';
    if (ly < 900) return 'North Moab';
    return 'South Moab';
  }

  async function fetchLiveInatBirds() {
    const d1Date = new Date(Date.now() - 90 * 86400 * 1000).toISOString().slice(0, 10);
    const params = new URLSearchParams({
      taxon_id: '3',
      swlat: '38.464',
      swlng: '-109.740',
      nelat: '38.808',
      nelng: '-109.375',
      d1: d1Date,
      photos: 'true',
      geoprivacy: 'open',
      quality_grade: 'research,needs_id',
      order_by: 'observed_on',
      order: 'desc',
      per_page: '200',
    });
    const resp = await fetch(`https://api.inaturalist.org/v1/observations?${params.toString()}`);
    if (!resp.ok) throw new Error(`iNaturalist HTTP ${resp.status}`);
    const data = await resp.json();
    const used = [];
    const out = [];
    const W = (ns.WORLD && ns.WORLD.width) || 4600;
    const H = (ns.WORLD && ns.WORLD.height) || 6020;

    for (const obs of data.results || []) {
      if (out.length >= 160) break;
      if (obs.obscured || obs.geoprivacy === 'obscured' || obs.geoprivacy === 'private') continue;
      if (!obs.location || !String(obs.location).includes(',')) continue;
      const [latS, lonS] = String(obs.location).split(',');
      const lat = parseFloat(latS);
      const lon = parseFloat(lonS);
      if (Number.isNaN(lat) || Number.isNaN(lon)) continue;
      const proj = projectBirdGps(lat, lon);
      if (!proj) continue;
      let px = proj.x;
      let py = proj.y;
      let attempt = 0;
      while (used.some(([ux, uy]) => Math.hypot(px - ux, py - uy) < 16) && attempt < 18) {
        attempt++;
        const ang = attempt * 2.39996;
        const rad = 12 + attempt * 2.4;
        px = Math.max(56, Math.min(W - 56, Math.round(proj.x + Math.cos(ang) * rad)));
        py = Math.max(70, Math.min(H - 60, Math.round(proj.y + Math.sin(ang) * rad)));
      }
      used.push([px, py]);
      const taxon = obs.taxon || {};
      const guild = classifyBirdGuild(taxon);
      const gm = (ns.BIRD_GUILDS && ns.BIRD_GUILDS[guild]) || { label: 'Songbirds' };
      const photos = obs.photos || [];
      const thumbUrl = photos[0] ? photos[0].url || '' : '';
      const photoUrl = thumbUrl.includes('square.') ? thumbUrl.replace('square.', 'medium.') : thumbUrl;
      out.push({
        id: obs.id,
        commonName: (taxon.preferred_common_name || taxon.name || 'Wild Bird').trim(),
        scientificName: (taxon.name || '').trim(),
        guild,
        guildLabel: gm.label,
        observedOn: obs.observed_on || String(obs.time_observed_at || '').slice(0, 10),
        qualityGrade: obs.quality_grade || 'needs_id',
        x: px,
        y: py,
        lat: Number(lat.toFixed(5)),
        lon: Number(lon.toFixed(5)),
        zone: describeBirdZone(px, py),
        observer: (obs.user && (obs.user.login || obs.user.name)) || 'iNaturalist observer',
        photoUrl,
        thumbUrl,
        photoAttribution: photos[0] ? (photos[0].attribution || '').trim() : '',
        inatUrl: obs.uri || `https://www.inaturalist.org/observations/${obs.id}`,
      });
    }
    return {
      updatedAt: new Date().toISOString(),
      observations: out,
      isLive: true,
    };
  }

  function init() {
    const spots = ns.ALL_SPOTS;
    const favorites = loadFavorites();
    let currentTime = 'noon';
    let lastMatchedSpots = [];
    let filterState = { query: '', type: 'all', category: 'All', favoritesOnly: false };

    // Living iNaturalist Bird Sightings State (ON by default, cleanly toggleable OFF!)
    const birdState = {
      enabled: true,
      allBirds: [],
      filteredBirds: [],
      guild: 'all',
      windowDays: 90,
      updatedAt: '',
      isLive: false,
      isRefreshing: false,
    };

    const canvas = document.getElementById('moab-canvas');

    const modal = new ns.SpotModalController({
      getLightsOn: () => Boolean((ns.TIME_PRESETS[currentTime] || {}).lightsOn),
      onToggleFavorite: (id) => {
        if (favorites.has(id)) {
          favorites.delete(id);
        } else {
          favorites.add(id);
        }
        saveFavorites(favorites);
        hud.updateFavoriteCount(favorites.size);
        engine.setFavorites(favorites);
        applyFilters();
        return favorites.has(id);
      },
      onSelectNearby: (nbSpot) => openSpotCard(nbSpot, true),
      onClose: () => {
        engine.setSelectedSpot(null);
        engine.setSelectedBird(null);
        if (window.location.hash.startsWith('#spot=') || window.location.hash.startsWith('#bird=')) {
          try {
            history.replaceState(null, '', window.location.pathname + window.location.search);
          } catch {
            // ignore on restricted file:// origins
          }
        }
      },
    });

    function framePointForSidePanel(wx, wy, targetZoom) {
      const isMobile = window.innerWidth <= 680;
      const sideOffsetWorld = (!isMobile && window.innerWidth > 900 ? 178 : 0) / targetZoom;
      const mobileBottomOffsetWorld = (isMobile ? Math.round(window.innerHeight * 0.24) : 0) / targetZoom;
      engine.flyTo(wx + sideOffsetWorld, wy + mobileBottomOffsetWorld, targetZoom);
    }

    function openSpotCard(spot, shouldZoom) {
      hud.closeDirectory();
      if (visitorGuide) visitorGuide.close(true);
      engine.setSelectedBird(null);
      engine.setSelectedSpot(spot.id);
      modal.open(spot, favorites.has(spot.id));
      if (ns.sfx) ns.sfx.playOpenSpot(spot);
      try {
        history.replaceState(null, '', `#spot=${encodeURIComponent(spot.id)}`);
      } catch {
        // ignore on restricted file:// origins
      }
      const isMobile = window.innerWidth <= 680;
      const targetZoom = shouldZoom
        ? (spot.type === 'food-truck' ? (isMobile ? 1.15 : 1.32) : (isMobile ? 0.96 : 1.08))
        : Math.max(engine.cam.zoom, isMobile ? 0.78 : 0.85);
      framePointForSidePanel(spot.x, spot.y, targetZoom);
    }

    function openBirdCard(bird, backCluster, shouldZoom) {
      hud.closeDirectory();
      if (visitorGuide) visitorGuide.close(true);
      engine.setSelectedSpot(null);
      engine.setSelectedBird(bird.id);
      modal.openBird(bird, backCluster);
      if (ns.sfx) ns.sfx.playMenuTab();
      try {
        history.replaceState(null, '', `#bird=${encodeURIComponent(bird.id)}`);
      } catch {
        // ignore on restricted file:// origins
      }
      const isMobile = window.innerWidth <= 680;
      const targetZoom = shouldZoom ? (isMobile ? 1.05 : 1.2) : Math.max(engine.cam.zoom, isMobile ? 0.85 : 0.95);
      framePointForSidePanel(bird.x, bird.y, targetZoom);
    }

    function openBirdClusterCard(cluster) {
      hud.closeDirectory();
      if (visitorGuide) visitorGuide.close(true);
      engine.setSelectedSpot(null);
      engine.setSelectedBird(null);
      modal.openBirdCluster(cluster);
      if (ns.sfx) ns.sfx.playMenuTab();
      const isMobile = window.innerWidth <= 680;
      const targetZoom = Math.max(engine.cam.zoom, isMobile ? 0.85 : 0.95);
      framePointForSidePanel(cluster.x, cluster.y, targetZoom);
    }

    const visitorGuide = ns.VisitorGuideController
      ? new ns.VisitorGuideController({
          onJumpToSpot: (spotId) => {
            const target = spots.find((s) => s.id === spotId);
            if (target) openSpotCard(target, true);
          },
        })
      : null;

    const elevReadoutEl = document.getElementById('elev-readout');
    let lastElevText = '';
    function renderElevationReadout(info) {
      if (!elevReadoutEl || !info || !Number.isFinite(info.z)) return;
      const ft = Math.round(info.z);
      const gradeGlyph = info.slopeMag >= 1.2 ? ' ⬆' : info.slopeMag >= 0.45 ? ' ↗' : '';
      const next = `⛰ ${ft.toLocaleString()}ft${gradeGlyph}`;
      if (next !== lastElevText) {
        lastElevText = next;
        elevReadoutEl.textContent = next;
      }
    }

    const engine = new ns.MoabMapEngine(canvas, {
      onHover: (spot, sx, sy) => hud.updateHoverTooltip(spot, sx, sy),
      onHoverBird: (cluster, sx, sy) => hud.updateBirdHoverTooltip(cluster, sx, sy),
      onGeologyHover: (unit) => renderGeologyReadout(unit),
      onElevationHover: (info) => renderElevationReadout(info),
      onSelectSpot: (spot) => openSpotCard(spot, false),
      onSelectBird: (bird) => openBirdCard(bird, null, false),
      onSelectBirdCluster: (cluster) => openBirdClusterCard(cluster),
      onZoomChange: (z) => hud.updateZoom(z),
    });
    ns.engine = engine;

    // HD-2D WebGL Normal-Mapped Lighting & River Reflections Toggle (ON by default!)
    let hd2dEnabled = true;
    const hd2dToggleBtn = document.getElementById('hd2d-toggle-btn');
    function syncHd2dButton() {
      if (!hd2dToggleBtn) return;
      const supported = Boolean(engine.hd2d && engine.hd2d.ready);
      const active = supported && hd2dEnabled;
      hd2dToggleBtn.classList.toggle('active', active);
      hd2dToggleBtn.setAttribute('aria-pressed', String(active));
      hd2dToggleBtn.title = !supported
        ? 'HD-2D WebGL unavailable on this browser (Canvas 2D fallback active)'
        : active
          ? 'HD-2D WebGL Normal-Mapped Lighting & River Reflections ON (click to toggle)'
          : 'HD-2D WebGL Lighting OFF (click to enable)';
    }
    if (hd2dToggleBtn) {
      syncHd2dButton();
      hd2dToggleBtn.addEventListener('click', () => {
        hd2dEnabled = !hd2dEnabled;
        if (engine.setHd2dEnabled) engine.setHd2dEnabled(hd2dEnabled);
        syncHd2dButton();
        if (ns.sfx) ns.sfx.playClick();
      });
    }

    // Live National Weather Service (api.weather.gov) Moab Weather & Desert Alerts HUD!
    if (ns.NwsWeatherController) {
      ns.weatherController = new ns.NwsWeatherController({
        onWeatherChange: (w) => {
          if (engine.setWeatherState) engine.setWeatherState(w);
        },
      });
    }

    // Real UGRC Open SGID / Utah Geological Survey Moab Geology Strata Explorer
    let geologyEnabled = false;
    let lastGeoCode = null;
    const geoToggleBtn = document.getElementById('geology-toggle-btn');
    const geoPanel = document.getElementById('geology-legend-panel');
    const geoCloseBtn = document.getElementById('geology-close-btn');
    const geoReadout = document.getElementById('geology-live-readout');
    const geoSwatchList = document.getElementById('geology-swatch-list');

    function renderGeologyReadout(unit, force) {
      if (!geoReadout) return;
      const nextCode = unit ? unit.code : null;
      if (!force && nextCode === lastGeoCode) return;
      lastGeoCode = nextCode;
      if (!unit) {
        geoReadout.innerHTML = '<span class="geo-live-hint">Move cursor over any cliff, arch, or valley...</span>';
        if (geoSwatchList) {
          geoSwatchList.querySelectorAll('.geo-swatch-item').forEach((el) => el.classList.remove('active'));
        }
        return;
      }
      geoReadout.innerHTML =
        `<div class="geo-live-head"><span class="geo-swatch-box" style="background:${unit.color}"></span><span>${unit.name} (${unit.code})</span></div>` +
        `<div class="geo-live-age">${unit.age}</div>` +
        `<div class="geo-live-desc">${unit.desc}</div>`;
      if (geoSwatchList) {
        geoSwatchList.querySelectorAll('.geo-swatch-item').forEach((el) => {
          el.classList.toggle('active', el.dataset.code === unit.code);
        });
      }
    }

    if (geoSwatchList && ns.UGRC_GEOLOGY && Array.isArray(ns.UGRC_GEOLOGY.units)) {
      geoSwatchList.innerHTML = '';
      ns.UGRC_GEOLOGY.units.forEach((u) => {
        const item = document.createElement('div');
        item.className = 'geo-swatch-item';
        item.dataset.code = u.code;
        item.innerHTML =
          `<span class="geo-swatch-box" style="background:${u.color}"></span>` +
          `<span class="geo-swatch-code">${u.code}</span>` +
          `<span class="geo-swatch-name">${u.name}</span>`;
        item.addEventListener('mouseenter', () => renderGeologyReadout(u, true));
        item.addEventListener('click', () => renderGeologyReadout(u, true));
        geoSwatchList.appendChild(item);
      });
    }

    function setGeologyMode(next) {
      geologyEnabled = Boolean(next);
      engine.setShowGeology(geologyEnabled);
      if (geoToggleBtn) {
        geoToggleBtn.classList.toggle('active', geologyEnabled);
        geoToggleBtn.setAttribute('aria-pressed', String(geologyEnabled));
      }
      if (geoPanel) geoPanel.classList.toggle('hidden', !geologyEnabled);
      if (!geologyEnabled) renderGeologyReadout(null, true);
      if (ns.sfx) ns.sfx.playClick();
    }

    if (geoToggleBtn) {
      geoToggleBtn.addEventListener('click', () => setGeologyMode(!geologyEnabled));
    }
    if (geoCloseBtn) {
      geoCloseBtn.addEventListener('click', () => setGeologyMode(false));
    }

    function applyBirdFilters() {
      const q = (filterState.query || '').toLowerCase();
      // Compute cutoff relative to newest observation date in dataset (or today) so 7d/30d/90d always feel accurate!
      const nowMs = Date.now();
      const cutoffMs = nowMs - birdState.windowDays * 86400 * 1000;

      const inWindow = [];
      const guildCounts = {};
      for (const b of birdState.allBirds) {
        if (b.observedOn) {
          const ts = Date.parse(`${b.observedOn}T12:00:00Z`);
          if (!Number.isNaN(ts) && ts < cutoffMs) continue;
        }
        if (q) {
          const hay = `${b.commonName || ''} ${b.scientificName || ''} ${b.guildLabel || ''} ${b.zone || ''} ${b.observer || ''}`.toLowerCase();
          if (!hay.includes(q)) continue;
        }
        inWindow.push(b);
        const gk = b.guild || 'songbird';
        guildCounts[gk] = (guildCounts[gk] || 0) + 1;
      }

      const filtered = birdState.guild === 'all'
        ? inWindow
        : inWindow.filter((b) => b.guild === birdState.guild);

      birdState.filteredBirds = filtered;
      engine.setBirdLayerState(birdState.enabled, filtered);
      hud.updateBirdState({
        enabled: birdState.enabled,
        totalMatching: filtered.length,
        totalLoaded: birdState.allBirds.length,
        windowTotal: inWindow.length,
        guildCounts,
        activeGuild: birdState.guild,
        windowDays: birdState.windowDays,
        updatedAt: birdState.updatedAt,
        isLive: birdState.isLive,
        isRefreshing: birdState.isRefreshing,
      });
    }

    async function loadBirdsCache() {
      try {
        const resp = await fetch('src/data/inatBirds.json', { cache: 'no-cache' });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        birdState.allBirds = Array.isArray(data.observations) ? data.observations : [];
        birdState.updatedAt = data.updatedAt || '';
        birdState.isLive = false;
        applyBirdFilters();
        openBirdFromHashIfNeeded();
      } catch {
        // Fallback for direct file:// opens or missing local cache -> query live iNaturalist API!
        await refreshBirdsLive();
      }
    }

    async function refreshBirdsLive() {
      if (birdState.isRefreshing) return;
      birdState.isRefreshing = true;
      applyBirdFilters();
      try {
        const res = await fetchLiveInatBirds();
        birdState.allBirds = res.observations;
        birdState.updatedAt = res.updatedAt;
        birdState.isLive = true;
      } catch {
        // Keep previously loaded cache if offline
      } finally {
        birdState.isRefreshing = false;
        applyBirdFilters();
        openBirdFromHashIfNeeded();
      }
    }

    const hud = new ns.HudController({
      spots,
      onFilterChange: (next) => {
        filterState = next;
        applyFilters();
        applyBirdFilters();
      },
      onToggleBirds: () => {
        birdState.enabled = !birdState.enabled;
        applyBirdFilters();
        if (!birdState.enabled && (modal.currentMode === 'bird' || modal.currentMode === 'bird-cluster')) {
          modal.close(true);
        }
      },
      onBirdGuildChange: (guildKey) => {
        birdState.guild = guildKey;
        applyBirdFilters();
      },
      onBirdWindowChange: (days) => {
        birdState.windowDays = days;
        applyBirdFilters();
      },
      onBirdRefreshLive: () => refreshBirdsLive(),
      onTimeChange: (time) => {
        currentTime = time;
        engine.setTimeOfDay(time);
        modal.refreshPreview();
      },
      onQuickJump: (key) => {
        const target = ns.QUICK_JUMPS[key];
        if (target) engine.flyTo(target.x, target.y, target.zoom);
      },
      onZoomIn: () => engine.zoomBy(1.25),
      onZoomOut: () => engine.zoomBy(0.8),
      onResetView: () => {
        const ov = ns.QUICK_JUMPS.overview;
        engine.flyTo(ov.x, ov.y, ov.zoom);
      },
      onOpenDirectory: () => {
        modal.close(true);
        if (visitorGuide) visitorGuide.close(true);
      },
      onSearchEnter: () => {
        if (lastMatchedSpots.length > 0) {
          openSpotCard(lastMatchedSpots[0], true);
        } else if (birdState.enabled && birdState.filteredBirds.length > 0) {
          openBirdCard(birdState.filteredBirds[0], null, true);
        }
      },
      onSelectSpotFromList: (spot) => openSpotCard(spot, true),
    });

    function applyFilters() {
      const q = filterState.query.toLowerCase();
      const hasActive = Boolean(
        q ||
        filterState.type !== 'all' ||
        filterState.category !== 'All' ||
        filterState.favoritesOnly
      );

      const matched = [];
      const matchingIds = new Set();
      const menuMatchesById = new Map();

      for (const spot of spots) {
        if (filterState.type !== 'all' && spot.type !== filterState.type) continue;
        if (filterState.category === 'Food Trucks') {
          if (spot.type !== 'food-truck') continue;
        } else if (filterState.category === 'Trails & Parks') {
          if (spot.type !== 'trail') continue;
        } else if (filterState.category === 'Gear & Essentials') {
          if (spot.type !== 'essential') continue;
        } else if (filterState.category !== 'All' && spot.category !== filterState.category) {
          continue;
        }
        if (filterState.favoritesOnly && !favorites.has(spot.id)) continue;

        if (q) {
          const baseHay = `${spot.name} ${spot.category} ${spot.district} ${spot.tagline} ${spot.summary} ${(spot.highlights || []).join(' ')} ${(spot.quickFacts || []).join(' ')} ${spot.localTip || ''}`.toLowerCase();
          const menuHit = findMenuMatch(spot, q);
          if (!baseHay.includes(q) && !menuHit) continue;
          if (menuHit) menuMatchesById.set(spot.id, menuHit);
        }

        matched.push(spot);
        matchingIds.add(spot.id);
      }

      if (q) {
        matched.sort((a, b) => {
          const aLower = a.name.toLowerCase();
          const bLower = b.name.toLowerCase();
          const aExact = aLower.startsWith(q) ? 2 : aLower.includes(q) ? 1 : 0;
          const bExact = bLower.startsWith(q) ? 2 : bLower.includes(q) ? 1 : 0;
          if (aExact !== bExact) return bExact - aExact;
          return aLower.length - bLower.length;
        });
      }

      lastMatchedSpots = matched;
      engine.setFilterState(matchingIds, hasActive);
      hud.renderDirectory(matched, menuMatchesById, favorites);
    }

    // Helpful keyboard shortcuts for desktop visitors ('/' searches, '+'/'-' zooms)
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === '/') {
        e.preventDefault();
        const input = document.getElementById('search-input');
        if (input) input.focus();
      } else if (e.key === '+' || e.key === '=') {
        engine.zoomBy(1.2);
      } else if (e.key === '-') {
        engine.zoomBy(0.83);
      }
    });

    // Initial sync
    engine.setFavorites(favorites);
    hud.updateFavoriteCount(favorites.size);
    const ov = ns.QUICK_JUMPS.overview;
    engine.cam = { x: ov.x, y: ov.y, zoom: ov.zoom };
    engine.targetCam = { x: ov.x, y: ov.y, zoom: ov.zoom };
    hud.updateZoom(ov.zoom);
    applyFilters();
    loadBirdsCache();

    function openBirdFromHashIfNeeded() {
      if (!window.location.hash.startsWith('#bird=')) return;
      const bid = decodeURIComponent(window.location.hash.slice(6));
      const found = birdState.allBirds.find((b) => String(b.id) === bid);
      if (found) {
        if (!birdState.enabled) {
          birdState.enabled = true;
          applyBirdFilters();
        }
        openBirdCard(found, null, true);
      }
    }

    // Open deep-linked spot or bird if URL contains #spot=<id> or #bird=<id>
    function openFromHash() {
      if (window.location.hash.startsWith('#bird=')) {
        openBirdFromHashIfNeeded();
        return;
      }
      if (!window.location.hash.startsWith('#spot=')) return;
      const deepId = decodeURIComponent(window.location.hash.slice(6));
      const found = spots.find((s) => s.id === deepId);
      if (found) openSpotCard(found, true);
    }
    window.addEventListener('hashchange', openFromHash);
    if (window.location.hash.startsWith('#spot=')) {
      setTimeout(openFromHash, 120);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window.MoabMap);
