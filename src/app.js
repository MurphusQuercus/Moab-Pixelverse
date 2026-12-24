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

  function init() {
    const spots = ns.ALL_SPOTS;
    const favorites = loadFavorites();
    let currentTime = 'noon';
    let lastMatchedSpots = [];
    let filterState = { query: '', type: 'all', category: 'All', favoritesOnly: false };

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
        if (window.location.hash.startsWith('#spot=')) {
          try {
            history.replaceState(null, '', window.location.pathname + window.location.search);
          } catch {
            // ignore on restricted file:// origins
          }
        }
      },
    });

    function openSpotCard(spot, shouldZoom) {
      hud.closeDirectory();
      if (visitorGuide) visitorGuide.close(true);
      engine.setSelectedSpot(spot.id);
      modal.open(spot, favorites.has(spot.id));
      if (ns.sfx) ns.sfx.playOpenSpot(spot);
      try {
        history.replaceState(null, '', `#spot=${encodeURIComponent(spot.id)}`);
      } catch {
        // ignore on restricted file:// origins
      }
      // Frame the selected building cleanly in the visible map area (left of desktop side card OR above mobile bottom sheet!)
      const isMobile = window.innerWidth <= 680;
      const targetZoom = shouldZoom
        ? (spot.type === 'food-truck' ? (isMobile ? 1.15 : 1.32) : (isMobile ? 0.96 : 1.08))
        : Math.max(engine.cam.zoom, isMobile ? 0.78 : 0.85);
      const sideOffsetWorld = (!isMobile && window.innerWidth > 900 ? 178 : 0) / targetZoom;
      const mobileBottomOffsetWorld = (isMobile ? Math.round(window.innerHeight * 0.24) : 0) / targetZoom;
      engine.flyTo(spot.x + sideOffsetWorld, spot.y + mobileBottomOffsetWorld, targetZoom);
    }

    const visitorGuide = ns.VisitorGuideController
      ? new ns.VisitorGuideController({
          onJumpToSpot: (spotId) => {
            const target = spots.find((s) => s.id === spotId);
            if (target) openSpotCard(target, true);
          },
        })
      : null;

    const engine = new ns.MoabMapEngine(canvas, {
      onHover: (spot, sx, sy) => hud.updateHoverTooltip(spot, sx, sy),
      onSelectSpot: (spot) => openSpotCard(spot, false),
      onZoomChange: (z) => hud.updateZoom(z),
    });

    const hud = new ns.HudController({
      spots,
      onFilterChange: (next) => {
        filterState = next;
        applyFilters();
      },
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

    // Open deep-linked spot if URL contains #spot=<id> (initial load + live hashchange!)
    function openFromHash() {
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
