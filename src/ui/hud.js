window.MoabMap = window.MoabMap || {};

(function (ns) {
  class HudController {
    constructor(opts) {
      this.opts = opts;
      this.spots = opts.spots;
      this.onFilterChange = opts.onFilterChange;
      this.onTimeChange = opts.onTimeChange;
      this.onQuickJump = opts.onQuickJump;
      this.onZoomIn = opts.onZoomIn;
      this.onZoomOut = opts.onZoomOut;
      this.onResetView = opts.onResetView;
      this.onSelectSpotFromList = opts.onSelectSpotFromList;

      this.state = {
        query: '',
        type: 'all',
        category: 'All',
        favoritesOnly: false,
      };

      this.searchInput = document.getElementById('search-input');
      this.clearSearchBtn = document.getElementById('clear-search-btn');
      this.categoryBar = document.getElementById('category-bar');
      this.typeBtns = Array.from(document.querySelectorAll('.type-toggle .pixel-btn'));
      this.favFilterBtn = document.getElementById('favorites-filter-btn');
      this.favCountEl = document.getElementById('fav-count');
      this.timeBtns = Array.from(document.querySelectorAll('.time-btn'));
      this.jumpBtns = Array.from(document.querySelectorAll('.quick-jump-panel .pixel-btn'));
      this.zoomReadout = document.getElementById('zoom-readout');
      this.tooltip = document.getElementById('hover-tooltip');
      this.drawer = document.getElementById('directory-drawer');
      this.drawerToggleBtn = document.getElementById('directory-toggle-btn');
      this.drawerCloseBtn = document.getElementById('close-directory-btn');
      this.drawerList = document.getElementById('directory-list');
      this.drawerSummary = document.getElementById('directory-summary');
      this.soundToggleBtn = document.getElementById('sound-toggle-btn');

      // Popover controls (Cuisines + iNaturalist Bird Sightings Filters)
      this.cuisinePopoverBtn = document.getElementById('cuisine-popover-btn');
      this.cuisinePopover = document.getElementById('cuisine-popover');
      this.cuisineCloseBtn = document.getElementById('cuisine-close-btn');
      this.cuisineResetBtn = document.getElementById('cuisine-reset-btn');
      this.cuisineActiveDot = document.getElementById('cuisine-active-dot');

      this.birdsToggleBtn = document.getElementById('birds-toggle-btn');
      this.birdsCountPill = document.getElementById('birds-count-pill');
      this.birdPopoverBtn = document.getElementById('bird-popover-btn');
      this.birdActiveDot = document.getElementById('bird-active-dot');
      this.birdPopoverCloseBtn = document.getElementById('bird-popover-close-btn');
      this.birdVisibilityHint = document.getElementById('bird-visibility-hint');
      this.birdFilterBar = document.getElementById('bird-filter-bar');
      this.birdGuildChipsEl = document.getElementById('bird-guild-chips');
      this.birdWindowBtns = Array.from(document.querySelectorAll('.bird-win-btn'));
      this.birdUpdatedLabel = document.getElementById('bird-updated-label');
      this.birdRefreshBtn = document.getElementById('bird-refresh-btn');

      this._initCounts();
      this._initSoundButton();
      this._buildCategoryBar();
      this._bindEvents();
      this._bindBirdEvents();
      this._bindPopoverEvents();
    }

    _initSoundButton() {
      if (!this.soundToggleBtn || !ns.sfx) return;
      const sync = () => {
        const muted = ns.sfx.isMuted();
        this.soundToggleBtn.textContent = muted ? '🔇' : '🔊';
        this.soundToggleBtn.classList.toggle('active', !muted);
        this.soundToggleBtn.classList.toggle('muted', muted);
        this.soundToggleBtn.title = muted ? 'Sound effects muted (click to unmute)' : 'Sound effects on (click to mute)';
      };
      sync();
      this.soundToggleBtn.addEventListener('click', () => {
        ns.sfx.toggleMute();
        sync();
      });
    }

    _initCounts() {
      const restCount = this.spots.filter((s) => s.type === 'restaurant').length;
      const truckCount = this.spots.filter((s) => s.type === 'food-truck').length;
      const trailCount = this.spots.filter((s) => s.type === 'trail').length;
      const essCount = this.spots.filter((s) => s.type === 'essential').length;
      const civicCount = this.spots.filter((s) => s.type === 'civic').length;
      document.getElementById('count-all').textContent = this.spots.length;
      document.getElementById('count-rest').textContent = restCount;
      document.getElementById('count-truck').textContent = truckCount;
      const trailEl = document.getElementById('count-trail');
      if (trailEl) trailEl.textContent = trailCount;
      const essEl = document.getElementById('count-essential');
      if (essEl) essEl.textContent = essCount;
      const civicEl = document.getElementById('count-civic');
      if (civicEl) civicEl.textContent = civicCount;
    }

    _buildCategoryBar() {
      this.categoryBar.innerHTML = '';
      // Deduplicate categories already represented directly by the top Type pills!
      const redundant = new Set(['Food Trucks', 'Trails & Parks', 'Gear & Essentials', 'Government & Civic']);
      const visibleCats = ns.CATEGORIES.filter((c) => !redundant.has(c));
      visibleCats.forEach((cat) => {
        const btn = document.createElement('button');
        btn.className = `cat-chip${cat === 'All' ? ' active' : ''}`;
        btn.textContent = cat;
        btn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playClick();
          this.state.category = cat;
          if (cat === 'Arches National Park') {
            this.state.type = 'trail';
            this._syncTypeButtons();
            if (this.onQuickJump) {
              this.jumpBtns.forEach((b) => b.classList.toggle('active', b.dataset.jump === 'arches'));
              this.onQuickJump('arches');
            }
          } else if (cat === 'All') {
            this.state.type = 'all';
            this._syncTypeButtons();
          } else if (this.state.type === 'trail' || this.state.type === 'essential' || this.state.type === 'civic') {
            this.state.type = 'all';
            this._syncTypeButtons();
          }
          this._syncCategoryButtons();
          this._emitFilter();
          this.closePopovers();
        });
        this.categoryBar.appendChild(btn);
      });
    }

    _syncTypeButtons() {
      this.typeBtns.forEach((b) => {
        b.classList.toggle('active', b.dataset.type === this.state.type);
      });
    }

    _syncCategoryButtons() {
      Array.from(this.categoryBar.children).forEach((b) => {
        b.classList.toggle('active', b.textContent === this.state.category);
      });
      const hasCuisine = this.state.category !== 'All';
      if (this.cuisineActiveDot) this.cuisineActiveDot.classList.toggle('hidden', !hasCuisine);
      if (this.cuisineResetBtn) this.cuisineResetBtn.classList.toggle('hidden', !hasCuisine);
      if (this.cuisinePopoverBtn) {
        this.cuisinePopoverBtn.classList.toggle('has-filter', hasCuisine);
        this.cuisinePopoverBtn.title = hasCuisine
          ? `Active filter: ${this.state.category} (click to change)`
          : 'Filter by cuisine or Arches NP';
      }
    }

    _bindEvents() {
      this.searchInput.addEventListener('input', () => {
        this.state.query = this.searchInput.value.trim();
        this.clearSearchBtn.classList.toggle('hidden', !this.state.query);
        this._emitFilter();
      });

      this.searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && this.opts && this.opts.onSearchEnter) {
          e.preventDefault();
          this.opts.onSearchEnter();
        }
      });

      this.clearSearchBtn.addEventListener('click', () => {
        this.searchInput.value = '';
        this.state.query = '';
        this.clearSearchBtn.classList.add('hidden');
        this._emitFilter();
        this.searchInput.focus();
      });

      this.typeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playClick();
          this.state.type = btn.dataset.type;
          if (
            (this.state.category === 'Food Trucks' && this.state.type !== 'food-truck') ||
            (this.state.category === 'Government & Civic' && this.state.type !== 'civic') ||
            ((this.state.category === 'Trails & Parks' || this.state.category === 'Arches National Park') && this.state.type !== 'trail') ||
            (this.state.category === 'Gear & Essentials' && this.state.type !== 'essential')
          ) {
            this.state.category = 'All';
            this._syncCategoryButtons();
          }
          this._syncTypeButtons();
          this._emitFilter();
        });
      });

      this.favFilterBtn.addEventListener('click', () => {
        if (ns.sfx) ns.sfx.playClick();
        this.state.favoritesOnly = !this.state.favoritesOnly;
        this.favFilterBtn.classList.toggle('active', this.state.favoritesOnly);
        this._emitFilter();
      });

      this.timeBtns.forEach((btn) => {
        if (btn.id === 'sound-toggle-btn') return;
        btn.addEventListener('click', () => {
          this.timeBtns.forEach((b) => {
            if (b.id !== 'sound-toggle-btn') b.classList.remove('active');
          });
          btn.classList.add('active');
          if (ns.sfx) ns.sfx.playTimeSwitch(btn.dataset.time);
          this.onTimeChange(btn.dataset.time);
        });
      });

      this.jumpBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.jumpBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          if (ns.sfx) ns.sfx.playQuickJump();
          this.onQuickJump(btn.dataset.jump);
        });
      });

      document.getElementById('zoom-in-btn').addEventListener('click', () => {
        if (ns.sfx) ns.sfx.playZoom(true);
        this.onZoomIn();
      });
      document.getElementById('zoom-out-btn').addEventListener('click', () => {
        if (ns.sfx) ns.sfx.playZoom(false);
        this.onZoomOut();
      });
      document.getElementById('reset-view-btn').addEventListener('click', () => {
        if (ns.sfx) ns.sfx.playQuickJump();
        this.jumpBtns.forEach((b) => b.classList.toggle('active', b.dataset.jump === 'overview'));
        this.onResetView();
      });

      this.drawerToggleBtn.addEventListener('click', () => {
        this.closePopovers();
        const isOpen = !this.drawer.classList.contains('collapsed');
        if (!isOpen) this._positionBelowHud(this.drawer);
        this.drawer.classList.toggle('collapsed', isOpen);
        this.drawerToggleBtn.classList.toggle('active', !isOpen);
        if (ns.sfx) {
          if (isOpen) ns.sfx.playClose();
          else ns.sfx.playMenuTab();
        }
        if (!isOpen && this.opts && this.opts.onOpenDirectory) {
          this.opts.onOpenDirectory();
        }
      });

      this.drawerCloseBtn.addEventListener('click', () => {
        if (ns.sfx) ns.sfx.playClose();
        this.closeDirectory();
      });
    }

    _bindBirdEvents() {
      if (this.birdsToggleBtn) {
        this.birdsToggleBtn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playClick();
          if (this.opts.onToggleBirds) this.opts.onToggleBirds();
        });
      }
      this.birdWindowBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playClick();
          const days = Number(btn.dataset.days) || 90;
          if (this.opts.onBirdWindowChange) this.opts.onBirdWindowChange(days);
        });
      });
      if (this.birdRefreshBtn) {
        this.birdRefreshBtn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playClick();
          if (this.opts.onBirdRefreshLive) this.opts.onBirdRefreshLive();
        });
      }
    }

    _positionBelowHud(el) {
      if (!el) return;
      const topHud = document.querySelector('.top-hud');
      if (!topHud) return;
      const rect = topHud.getBoundingClientRect();
      if (rect.bottom > 0) {
        el.style.top = `${Math.ceil(rect.bottom + 6)}px`;
      }
    }

    _bindPopoverEvents() {
      const togglePopover = (targetEl, triggerBtn, otherEl, otherBtn) => {
        if (!targetEl) return;
        const willOpen = targetEl.classList.contains('hidden');
        this.closePopovers();
        if (willOpen) {
          this.closeDirectory();
          this._positionBelowHud(targetEl);
          targetEl.classList.remove('hidden');
          if (triggerBtn) {
            triggerBtn.setAttribute('aria-expanded', 'true');
            triggerBtn.classList.add('popover-open');
          }
          if (otherEl) otherEl.classList.add('hidden');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
        if (ns.sfx) ns.sfx.playClick();
      };

      if (this.cuisinePopoverBtn) {
        this.cuisinePopoverBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          togglePopover(this.cuisinePopover, this.cuisinePopoverBtn, this.birdFilterBar, this.birdPopoverBtn);
        });
      }
      if (this.birdPopoverBtn) {
        this.birdPopoverBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          togglePopover(this.birdFilterBar, this.birdPopoverBtn, this.cuisinePopover, this.cuisinePopoverBtn);
        });
      }
      if (this.cuisineCloseBtn) {
        this.cuisineCloseBtn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playClose();
          this.closePopovers();
        });
      }
      if (this.birdPopoverCloseBtn) {
        this.birdPopoverCloseBtn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playClose();
          this.closePopovers();
        });
      }
      if (this.cuisineResetBtn) {
        this.cuisineResetBtn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playClick();
          this.state.category = 'All';
          this._syncCategoryButtons();
          this._emitFilter();
        });
      }

      // Close popovers when clicking outside (including panning/tapping the map canvas!) or pressing Escape
      document.addEventListener('pointerdown', (e) => {
        const insideCuisine = this.cuisinePopover && this.cuisinePopover.contains(e.target);
        const insideBird = this.birdFilterBar && this.birdFilterBar.contains(e.target);
        const onCuisineBtn = this.cuisinePopoverBtn && this.cuisinePopoverBtn.contains(e.target);
        const onBirdBtn = this.birdPopoverBtn && this.birdPopoverBtn.contains(e.target);
        if (!insideCuisine && !insideBird && !onCuisineBtn && !onBirdBtn) {
          this.closePopovers();
        }
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.closePopovers();
      });
    }

    closePopovers() {
      if (this.cuisinePopover) this.cuisinePopover.classList.add('hidden');
      if (this.birdFilterBar) this.birdFilterBar.classList.add('hidden');
      if (this.cuisinePopoverBtn) {
        this.cuisinePopoverBtn.setAttribute('aria-expanded', 'false');
        this.cuisinePopoverBtn.classList.remove('popover-open');
      }
      if (this.birdPopoverBtn) {
        this.birdPopoverBtn.setAttribute('aria-expanded', 'false');
        this.birdPopoverBtn.classList.remove('popover-open');
      }
    }

    updateBirdState(info) {
      const enabled = Boolean(info.enabled);
      if (this.birdsToggleBtn) {
        this.birdsToggleBtn.classList.toggle('active', enabled);
        this.birdsToggleBtn.setAttribute('aria-pressed', String(enabled));
        this.birdsToggleBtn.title = enabled
          ? 'Living iNaturalist birds ON — click to hide'
          : 'Living iNaturalist birds OFF — click to show';
      }
      if (this.birdPopoverBtn) {
        this.birdPopoverBtn.classList.toggle('active', enabled);
      }
      if (this.birdsCountPill) {
        this.birdsCountPill.textContent = enabled ? info.totalMatching : info.totalLoaded;
      }
      const hasBirdFilter = info.activeGuild !== 'all' || info.windowDays !== 90;
      if (this.birdActiveDot) {
        this.birdActiveDot.classList.toggle('hidden', !hasBirdFilter);
      }
      if (this.birdVisibilityHint) {
        this.birdVisibilityHint.textContent = enabled
          ? `Showing ${info.totalMatching} living birds on map`
          : 'Birds hidden — tap 🦅 Birds to show';
      }
      if (!enabled && this.birdFilterBar) {
        this.birdFilterBar.classList.add('hidden');
        if (this.birdPopoverBtn) this.birdPopoverBtn.setAttribute('aria-expanded', 'false');
      }
      if (this.birdWindowBtns.length) {
        this.birdWindowBtns.forEach((b) => {
          b.classList.toggle('active', Number(b.dataset.days) === info.windowDays);
        });
      }
      if (this.birdRefreshBtn) {
        this.birdRefreshBtn.disabled = Boolean(info.isRefreshing);
        this.birdRefreshBtn.textContent = info.isRefreshing ? '…' : '↻ Live';
      }
      if (this.birdUpdatedLabel) {
        if (info.isRefreshing) {
          this.birdUpdatedLabel.textContent = 'Syncing…';
        } else if (info.updatedAt) {
          const d = new Date(info.updatedAt);
          const dateStr = Number.isNaN(d.getTime())
            ? 'Updated'
            : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
          this.birdUpdatedLabel.textContent = info.isLive ? `Live · ${dateStr}` : `iNat · ${dateStr}`;
        } else {
          this.birdUpdatedLabel.textContent = 'iNaturalist';
        }
      }

      // Build/update the 8 bird-group chips cleanly
      if (this.birdGuildChipsEl) {
        const order = ns.BIRD_GUILD_ORDER || ['raptor', 'owl', 'waterbird', 'corvid', 'woodpecker', 'hummingbird', 'upland', 'songbird'];
        const guilds = ns.BIRD_GUILDS || {};
        const counts = info.guildCounts || {};
        this.birdGuildChipsEl.innerHTML = '';

        const makeChip = (key, label, count, rimColor) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `bird-guild-chip${info.activeGuild === key ? ' active' : ''}${count === 0 && key !== 'all' ? ' empty' : ''}`;
          const dot = rimColor ? `<span class="bird-guild-dot" style="background:${rimColor}"></span>` : '';
          btn.innerHTML = `${dot}<span>${this._esc(label)}</span><span class="bird-chip-cnt">${count}</span>`;
          btn.addEventListener('click', () => {
            if (ns.sfx) ns.sfx.playClick();
            if (this.opts.onBirdGuildChange) this.opts.onBirdGuildChange(key);
          });
          this.birdGuildChipsEl.appendChild(btn);
        };

        makeChip('all', 'All Birds', info.windowTotal || 0, null);
        order.forEach((k) => {
          const gm = guilds[k];
          if (!gm) return;
          makeChip(k, gm.short, counts[k] || 0, gm.rim);
        });
      }
    }

    updateBirdHoverTooltip(cluster, sx, sy) {
      if (!cluster) {
        this.tooltip.classList.add('hidden');
        return;
      }
      if (cluster.items.length > 1) {
        const uniqueSp = new Set(cluster.items.map((b) => b.commonName)).size;
        const topSpecies = cluster.items.slice(0, 2).map((b) => b.commonName).join(', ');
        const actionHint = cluster.spread > 32 ? 'Click to zoom in & spread sightings' : 'Click to browse all birds at this hotspot';
        this.tooltip.innerHTML = `
          <div class="tt-top">
            <div class="tt-name">🐦 ${cluster.items.length} Bird Sightings</div>
            <div class="tt-price">${uniqueSp} spp</div>
          </div>
          <div class="tt-meta">${this._esc(cluster.zone || 'Moab Valley')}</div>
          <div class="tt-address">${this._esc(topSpecies)}${cluster.items.length > 2 ? '…' : ''}</div>
          <div class="tt-hint">${actionHint}</div>
        `;
      } else {
        const b = cluster.items[0];
        const gm = (ns.BIRD_GUILDS && ns.BIRD_GUILDS[b.guild]) || { label: 'Wild Bird' };
        this.tooltip.innerHTML = `
          <div class="tt-top">
            <div class="tt-name">${this._esc(b.commonName || 'Wild Bird')}</div>
            <div class="tt-price">${this._esc(b.observedOn || 'Recent')}</div>
          </div>
          <div class="tt-meta">${this._esc(gm.label)}${b.qualityGrade === 'research' ? ' · ★ Research Grade' : ''}</div>
          <div class="tt-address">${this._esc(b.zone || 'Moab Valley')}</div>
          <div class="tt-hint">Click for photo &amp; iNaturalist sighting</div>
        `;
      }
      const vw = window.innerWidth || 1280;
      const clampedX = Math.max(145, Math.min(vw - 145, Math.round(sx)));
      const showBelow = sy < 185;
      this.tooltip.classList.toggle('below', showBelow);
      this.tooltip.style.left = `${clampedX}px`;
      this.tooltip.style.top = `${Math.round(sy)}px`;
      this.tooltip.classList.remove('hidden');
    }

    closeDirectory() {
      this.drawer.classList.add('collapsed');
      this.drawerToggleBtn.classList.remove('active');
    }

    _emitFilter() {
      this.onFilterChange({ ...this.state });
    }

    updateFavoriteCount(count) {
      this.favCountEl.textContent = count;
    }

    updateZoom(zoom) {
      this.zoomReadout.textContent = `${Math.round(zoom * 100)}%`;
    }

    updateHoverTooltip(spot, sx, sy) {
      if (!spot) {
        this.tooltip.classList.add('hidden');
        return;
      }
      const typeText =
        spot.type === 'food-truck' ? 'Food Truck' :
        spot.type === 'civic' ? 'Civic & Medical' :
        spot.type === 'trail' ? 'Trails & Parks' :
        spot.type === 'essential' ? 'Gear & Markets' :
        spot.category;
      const hintText =
        spot.type === 'civic' ? 'Click for info & services' :
        spot.type === 'trail' ? 'Click for trail info & local tips' :
        spot.type === 'essential' ? 'Click for hours, tips & info' :
        'Click for summary & menu';
      const addressLine = spot.address ? `<div class="tt-address">${this._esc(spot.address.replace(/,\s*Moab,\s*UT.*$/i, ''))}</div>` : '';
      this.tooltip.innerHTML = `
        <div class="tt-top">
          <div class="tt-name">${this._esc(spot.name)}</div>
          <div class="tt-price">${this._esc(spot.priceTier)}</div>
        </div>
        <div class="tt-meta">${this._esc(typeText)}</div>
        ${addressLine}
        <div class="tt-hint">${hintText}</div>
      `;
      const vw = window.innerWidth || 1280;
      const clampedX = Math.max(145, Math.min(vw - 145, Math.round(sx)));
      const showBelow = sy < 185;
      this.tooltip.classList.toggle('below', showBelow);
      this.tooltip.style.left = `${clampedX}px`;
      this.tooltip.style.top = `${Math.round(sy)}px`;
      this.tooltip.classList.remove('hidden');
    }

    renderDirectory(matchedSpots, menuMatchesById, favoriteIds) {
      this.drawerSummary.textContent = `Showing ${matchedSpots.length} of ${this.spots.length} spots`;
      this.drawerList.innerHTML = '';

      if (matchedSpots.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'dir-item';
        empty.style.cursor = 'default';
        empty.innerHTML = '<div class="dir-item-name">No matching Moab spots found</div><div class="dir-item-meta">Try clearing a filter or searching another dish!</div>';
        this.drawerList.appendChild(empty);
        return;
      }

      matchedSpots.forEach((spot) => {
        const btn = document.createElement('button');
        btn.className = 'dir-item';
        const heart = favoriteIds.has(spot.id) ? ' <span style="color:#d93848">♥</span>' : '';
        const menuHit = menuMatchesById.get(spot.id);
        const menuBadge = menuHit ? `<div class="dir-menu-match">Menu match: ${this._esc(menuHit)}</div>` : '';

        btn.innerHTML = `
          <div class="dir-item-top">
            <span class="dir-item-name">${this._esc(spot.name)}${heart}</span>
            <span class="dir-item-price">${this._esc(spot.priceTier)}</span>
          </div>
          <div class="dir-item-meta">
            <span class="dir-type-dot ${spot.type}"></span>
            <span>${this._esc(spot.category)}</span>
            <span>·</span>
            <span>${this._esc(spot.district)}</span>
          </div>
          ${menuBadge}
        `;
        btn.addEventListener('click', () => this.onSelectSpotFromList(spot));
        this.drawerList.appendChild(btn);
      });
    }

    _esc(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }
  }

  ns.HudController = HudController;
})(window.MoabMap);
