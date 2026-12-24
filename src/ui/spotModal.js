window.MoabMap = window.MoabMap || {};

(function (ns) {
  class SpotModalController {
    constructor(opts) {
      this.onToggleFavorite = opts.onToggleFavorite;
      this.onClose = opts.onClose;
      this.getLightsOn = opts.getLightsOn;
      this.onSelectNearby = opts.onSelectNearby;

      this.backdrop = document.getElementById('spot-modal-backdrop');
      this.spriteCanvas = document.getElementById('modal-sprite-preview');
      this.typeBadge = document.getElementById('modal-type-badge');
      this.categoryBadge = document.getElementById('modal-category-badge');
      this.priceBadge = document.getElementById('modal-price-badge');
      this.nameEl = document.getElementById('modal-spot-name');
      this.taglineEl = document.getElementById('modal-spot-tagline');
      this.summaryEl = document.getElementById('modal-summary-text');
      this.quickFactsEl = document.getElementById('modal-quick-facts');
      this.localTipBox = document.getElementById('modal-local-tip-box');
      this.localTipText = document.getElementById('modal-local-tip-text');
      this.addressEl = document.getElementById('modal-address');
      this.districtEl = document.getElementById('modal-district');
      this.hoursEl = document.getElementById('modal-hours');
      this.mapsLinkEl = document.getElementById('modal-maps-link');
      this.highlightsEl = document.getElementById('modal-highlights');
      this.menuTabsEl = document.getElementById('modal-menu-tabs');
      this.menuSectionsEl = document.getElementById('modal-menu-sections');
      this.menuNoteEl = document.getElementById('modal-menu-note');
      this.nearbyListEl = document.getElementById('modal-nearby-list');
      this.favBtn = document.getElementById('modal-favorite-btn');
      this.favLabel = document.getElementById('modal-fav-label');
      this.shareBtn = document.getElementById('modal-share-btn');
      this.closeBtn = document.getElementById('modal-close-btn');
      this.scroller = this.backdrop.querySelector('.modal-body-scroll');
      this.overviewSection = document.getElementById('modal-overview-section');
      this.menuSection = document.getElementById('modal-menu-section');
      this.navOverviewBtn = document.getElementById('modal-nav-overview');
      this.navMenuBtn = document.getElementById('modal-nav-menu');
      this.navMapsLink = document.getElementById('modal-nav-maps');

      this.currentSpot = null;
      this.activeSectionIdx = -1; // -1 = All Sections
      this._shareTimer = null;

      this._bind();
    }

    _bind() {
      this.closeBtn.addEventListener('click', () => this.close());
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !this.backdrop.classList.contains('hidden')) {
          this.close();
        }
      });
      this.favBtn.addEventListener('click', () => {
        if (!this.currentSpot) return;
        const isSaved = this.onToggleFavorite(this.currentSpot.id);
        this._syncFavoriteBtn(isSaved);
        if (ns.sfx) ns.sfx.playFavorite(isSaved);
      });

      if (this.shareBtn) {
        this.shareBtn.addEventListener('click', () => {
          if (!this.currentSpot) return;
          const url = `${window.location.href.split('#')[0]}#spot=${encodeURIComponent(this.currentSpot.id)}`;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).catch(() => {});
          }
          if (ns.sfx) ns.sfx.playFavorite(true);
          this.shareBtn.textContent = '✓';
          this.shareBtn.classList.add('copied');
          clearTimeout(this._shareTimer);
          this._shareTimer = setTimeout(() => {
            this.shareBtn.textContent = '🔗';
            this.shareBtn.classList.remove('copied');
          }, 1500);
        });
      }

      if (this.navOverviewBtn && this.scroller) {
        this.navOverviewBtn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playMenuTab();
          this.scroller.scrollTo({ top: 0, behavior: 'smooth' });
          this._setActiveNav('overview');
        });
      }

      if (this.navMenuBtn && this.scroller && this.menuSection) {
        this.navMenuBtn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playMenuTab();
          const top = Math.max(0, this.menuSection.offsetTop - 10);
          this.scroller.scrollTo({ top, behavior: 'smooth' });
          this._setActiveNav('menu');
        });
      }

      if (this.scroller && this.menuSection) {
        this.scroller.addEventListener('scroll', () => {
          const threshold = Math.max(40, this.menuSection.offsetTop - 48);
          this._setActiveNav(this.scroller.scrollTop >= threshold ? 'menu' : 'overview');
        });
      }
    }

    _setActiveNav(which) {
      if (this.navOverviewBtn) this.navOverviewBtn.classList.toggle('active', which === 'overview');
      if (this.navMenuBtn) this.navMenuBtn.classList.toggle('active', which === 'menu');
    }

    _syncFavoriteBtn(isSaved) {
      this.favBtn.classList.toggle('saved', isSaved);
      this.favLabel.textContent = isSaved ? 'Saved' : 'Save';
    }

    _getDefaultLocalTip(spot) {
      if (spot.localTip) return spot.localTip;
      if (spot.type === 'food-truck') {
        if (spot.district === 'Moab Food Truck Park') {
          return 'Grab a shaded picnic table in the central lawn under the string lights—great for groups wanting tacos, Asian bowls, BBQ, and gelato all in one stop!';
        }
        return 'Food truck hours can shift with desert weather and seasons—swing by around lunch or early evening for the freshest menu selection!';
      }
      if (spot.type === 'civic') {
        return 'Most Moab municipal & county offices sit within a 2-block stroll along East Center Street right near free public parking.';
      }
      if (spot.district && spot.district.includes('Downtown')) {
        return 'Main Street fills quickly at peak dinner hours (6–8 PM in spring & fall)—park free in the municipal lot off W Center St & 100 W and stroll over!';
      }
      if (spot.district && spot.district.includes('South Main')) {
        return 'Easy stop along US-191 South when returning from Spanish Valley, Ken’s Lake, or Needles—often with easier parking than central Main St!';
      }
      return 'Peak Moab dining seasons are March–May and September–October—arriving a little early beats the post-trail rush!';
    }

    _renderNearby(spot) {
      if (!this.nearbyListEl) return;
      this.nearbyListEl.innerHTML = '';
      const all = ns.ALL_SPOTS || [];
      const nearest = all
        .filter((s) => s.id !== spot.id)
        .map((s) => ({ spot: s, dist: Math.hypot(s.x - spot.x, s.y - spot.y) }))
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 3);

      nearest.forEach(({ spot: nb, dist }) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nearby-spot-btn';
        const travel =
          dist < 140 ? '1 min walk' :
          dist < 280 ? '3 min walk' :
          dist < 520 ? '6 min walk' :
          '3–5 min drive';
        const dotClass = nb.type;
        btn.innerHTML = `
          <span class="dir-type-dot ${dotClass}"></span>
          <span class="nearby-name">${nb.name.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>
          <span class="nearby-dist">${travel}</span>
        `;
        btn.addEventListener('click', () => {
          if (this.onSelectNearby) this.onSelectNearby(nb);
        });
        this.nearbyListEl.appendChild(btn);
      });
    }

    open(spot, isFavorite) {
      this.currentSpot = spot;
      this.activeSectionIdx = -1;

      // Pixel portrait preview
      ns.Sprites.drawSpotPreview(this.spriteCanvas, spot, this.getLightsOn());

      // Header badges & meta
      const typeLabels = {
        'food-truck': 'Food Truck',
        civic: 'Civic & Medical',
        trail: 'Trails & Parks',
        essential: 'Gear & Markets',
        restaurant: 'Restaurant',
      };
      const typeLabel = typeLabels[spot.type] || 'Restaurant';
      this.typeBadge.textContent = typeLabel;
      this.typeBadge.className = `badge type-${spot.type}`;
      const hideDupCat = spot.type === 'trail' || spot.type === 'essential' || spot.type === 'civic' || spot.category === typeLabel;
      this.categoryBadge.style.display = hideDupCat ? 'none' : '';
      this.categoryBadge.textContent = spot.category;
      this.priceBadge.textContent = spot.priceTier;
      this.nameEl.textContent = spot.name;
      this.taglineEl.textContent = spot.tagline;

      // Quick-fact chips
      if (this.quickFactsEl) {
        this.quickFactsEl.innerHTML = '';
        const facts = spot.quickFacts && spot.quickFacts.length
          ? spot.quickFacts
          : [
              spot.type === 'food-truck' ? '🚚 Walk-Up Counter' : spot.type === 'civic' ? '🏛 Public Facility' : '🍽 Local Dining',
              `📍 ${spot.district}`,
              `💵 ${spot.priceTier}`,
            ];
        facts.forEach((f) => {
          const sp = document.createElement('span');
          sp.className = 'quick-fact-chip';
          sp.textContent = f;
          this.quickFactsEl.appendChild(sp);
        });
      }

      // Summary card
      this.summaryEl.textContent = spot.summary;
      this.addressEl.textContent = spot.address;
      this.districtEl.textContent = spot.district;
      this.hoursEl.textContent = spot.hours;
      const query = encodeURIComponent(`${spot.name} ${spot.address}`);
      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;
      this.mapsLinkEl.href = mapsUrl;
      if (this.navMapsLink) this.navMapsLink.href = mapsUrl;

      // Local insider tip
      if (this.localTipBox && this.localTipText) {
        const tip = this._getDefaultLocalTip(spot);
        this.localTipText.textContent = tip;
        this.localTipBox.style.display = tip ? 'block' : 'none';
      }

      this.highlightsEl.innerHTML = '';
      (spot.highlights || []).forEach((h) => {
        const pill = document.createElement('span');
        pill.className = 'highlight-pill';
        pill.textContent = `✦ ${h}`;
        this.highlightsEl.appendChild(pill);
      });

      this._syncFavoriteBtn(isFavorite);
      const totalItems = (spot.menu || []).reduce((acc, s) => acc + (s.items ? s.items.length : 0), 0);
      const isFood = spot.type === 'restaurant' || spot.type === 'food-truck';
      const ribbon = this.backdrop.querySelector('.menu-ribbon');
      if (ribbon) ribbon.textContent = spot.menuTitle || 'HOUSE MENU';
      if (this.navMenuBtn) {
        const label =
          spot.type === 'trail' ? 'Trails' :
          spot.type === 'essential' ? 'Info' :
          spot.type === 'civic' ? 'Services' :
          'Menu';
        this.navMenuBtn.textContent = totalItems > 0 ? `${label} (${totalItems})` : label;
      }
      const legend = this.backdrop.querySelector('.menu-legend');
      if (legend) legend.style.display = isFood ? 'flex' : 'none';
      this._renderMenuTabs(spot);
      this._renderMenuSections(spot);
      this.menuNoteEl.textContent = spot.menuNote || 'Representative details; hours and pricing may vary seasonally.';
      this._renderNearby(spot);

      this._setActiveNav('overview');
      this.backdrop.classList.remove('hidden');
      if (this.scroller) {
        this.scroller.scrollTo({ top: 0, behavior: 'instant' });
        this.scroller.scrollTop = 0;
      }
    }

    _renderMenuTabs(spot) {
      this.menuTabsEl.innerHTML = '';
      const sections = spot.menu || [];
      if (sections.length <= 1) {
        this.menuTabsEl.style.display = 'none';
        return;
      }
      this.menuTabsEl.style.display = 'flex';

      const allBtn = document.createElement('button');
      allBtn.className = `menu-tab-btn${this.activeSectionIdx === -1 ? ' active' : ''}`;
      allBtn.textContent = spot.type === 'civic' ? 'All Services' : 'Full Menu';
      allBtn.addEventListener('click', () => {
        if (ns.sfx) ns.sfx.playMenuTab();
        this.activeSectionIdx = -1;
        this._renderMenuTabs(spot);
        this._renderMenuSections(spot);
      });
      this.menuTabsEl.appendChild(allBtn);

      sections.forEach((sec, idx) => {
        const btn = document.createElement('button');
        btn.className = `menu-tab-btn${this.activeSectionIdx === idx ? ' active' : ''}`;
        btn.textContent = sec.title;
        btn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playMenuTab();
          this.activeSectionIdx = idx;
          this._renderMenuTabs(spot);
          this._renderMenuSections(spot);
        });
        this.menuTabsEl.appendChild(btn);
      });
    }

    _renderMenuSections(spot) {
      this.menuSectionsEl.innerHTML = '';
      const sections = spot.menu || [];
      const visible = this.activeSectionIdx === -1 ? sections : [sections[this.activeSectionIdx]].filter(Boolean);

      visible.forEach((sec) => {
        const block = document.createElement('div');
        block.className = 'menu-section-block';

        const header = document.createElement('div');
        header.className = 'menu-section-head';

        const title = document.createElement('h3');
        title.className = 'menu-section-title';
        title.textContent = sec.title;

        const count = document.createElement('span');
        count.className = 'menu-section-count';
        count.textContent = `${sec.items.length}`;

        header.appendChild(title);
        header.appendChild(count);
        block.appendChild(header);

        const grid = document.createElement('div');
        grid.className = 'menu-items-grid';

        sec.items.forEach((item) => {
          const tags = item.tags || [];
          const isPopular = tags.includes('Popular');

          const card = document.createElement('div');
          card.className = `menu-item-card${isPopular ? ' is-popular' : ''}`;

          const top = document.createElement('div');
          top.className = 'menu-item-top';

          const name = document.createElement('span');
          name.className = 'menu-item-name';
          name.textContent = item.name;

          const leader = document.createElement('span');
          leader.className = 'menu-item-leader';
          leader.setAttribute('aria-hidden', 'true');

          const price = document.createElement('span');
          price.className = 'menu-item-price';
          price.textContent = item.price;

          top.appendChild(name);
          top.appendChild(leader);
          top.appendChild(price);
          card.appendChild(top);

          const desc = document.createElement('p');
          desc.className = 'menu-item-desc';
          desc.textContent = item.description;
          card.appendChild(desc);

          if (tags.length > 0) {
            const tagRow = document.createElement('div');
            tagRow.className = 'menu-item-tags';
            tags.forEach((tg) => {
              const span = document.createElement('span');
              const cls = tg.toLowerCase();
              span.className = `diet-pill ${cls}`;
              span.textContent = tg === 'Popular' ? '★ Popular' : tg;
              tagRow.appendChild(span);
            });
            card.appendChild(tagRow);
          }

          grid.appendChild(card);
        });

        block.appendChild(grid);
        this.menuSectionsEl.appendChild(block);
      });
    }

    refreshPreview() {
      if (this.currentSpot && !this.backdrop.classList.contains('hidden')) {
        ns.Sprites.drawSpotPreview(this.spriteCanvas, this.currentSpot, this.getLightsOn());
      }
    }

    close(silent) {
      const wasOpen = !this.backdrop.classList.contains('hidden');
      this.backdrop.classList.add('hidden');
      this.currentSpot = null;
      if (wasOpen && !silent && ns.sfx) ns.sfx.playClose();
      if (this.onClose) this.onClose();
    }
  }

  ns.SpotModalController = SpotModalController;
})(window.MoabMap);
