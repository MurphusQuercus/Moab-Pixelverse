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

      this._initCounts();
      this._initSoundButton();
      this._buildCategoryBar();
      this._bindEvents();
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
      ns.CATEGORIES.forEach((cat) => {
        const btn = document.createElement('button');
        btn.className = `cat-chip${cat === 'All' ? ' active' : ''}`;
        btn.textContent = cat;
        btn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playClick();
          this.state.category = cat;
          if (cat === 'Food Trucks') {
            this.state.type = 'food-truck';
            this._syncTypeButtons();
          } else if (cat === 'Government & Civic') {
            this.state.type = 'civic';
            this._syncTypeButtons();
          } else if (cat === 'Trails & Parks' || cat === 'Arches National Park') {
            this.state.type = 'trail';
            this._syncTypeButtons();
            if (cat === 'Arches National Park' && this.onQuickJump) {
              this.jumpBtns.forEach((b) => b.classList.toggle('active', b.dataset.jump === 'arches'));
              this.onQuickJump('arches');
            }
          } else if (cat === 'Gear & Essentials') {
            this.state.type = 'essential';
            this._syncTypeButtons();
          } else if (cat === 'All') {
            this.state.type = 'all';
            this._syncTypeButtons();
          } else if (this.state.type === 'trail' || this.state.type === 'essential' || this.state.type === 'civic') {
            this.state.type = 'all';
            this._syncTypeButtons();
          }
          this._syncCategoryButtons();
          this._emitFilter();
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
        const isOpen = !this.drawer.classList.contains('collapsed');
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
