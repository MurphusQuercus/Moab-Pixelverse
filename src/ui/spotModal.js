window.MoabMap = window.MoabMap || {};

(function (ns) {
  class SpotModalController {
    constructor(opts) {
      this.onToggleFavorite = opts.onToggleFavorite;
      this.onClose = opts.onClose;
      this.getLightsOn = opts.getLightsOn;
      this.onSelectNearby = opts.onSelectNearby;

      this.backdrop = document.getElementById('spot-modal-backdrop');
      this.modalEl = document.getElementById('spot-modal');
      this.headerToggleBtn = document.getElementById('modal-header-toggle-btn');
      this.spriteCanvas = document.getElementById('modal-sprite-preview');
      this.typeBadge = document.getElementById('modal-type-badge');
      this.categoryBadge = document.getElementById('modal-category-badge');
      this.priceBadge = document.getElementById('modal-price-badge');
      this.nameEl = document.getElementById('modal-spot-name');
      this.taglineEl = document.getElementById('modal-spot-tagline');
      this.overviewRibbon = document.getElementById('modal-overview-ribbon');
      this.birdBackBtn = document.getElementById('modal-bird-back-btn');
      this.birdPhotoWrap = document.getElementById('modal-bird-photo-wrap');
      this.birdPhotoImg = document.getElementById('modal-bird-photo');
      this.birdPhotoCredit = document.getElementById('modal-bird-photo-credit');
      this.birdFlockWrap = document.getElementById('modal-bird-flock-wrap');
      this.infoGridEl = document.getElementById('modal-info-grid');
      this.label1El = document.getElementById('modal-label-1');
      this.label2El = document.getElementById('modal-label-2');
      this.label3El = document.getElementById('modal-label-3');
      this.label4El = document.getElementById('modal-label-4');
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
      this.navBar = this.backdrop.querySelector('.modal-nav-bar');
      this.overviewSection = document.getElementById('modal-overview-section');
      this.menuSection = document.getElementById('modal-menu-section');
      this.navOverviewBtn = document.getElementById('modal-nav-overview');
      this.navMenuBtn = document.getElementById('modal-nav-menu');
      this.navMapsLink = document.getElementById('modal-nav-maps');

      this.currentMode = 'spot'; // 'spot' | 'bird' | 'bird-cluster'
      this.currentSpot = null;
      this.currentBird = null;
      this.currentCluster = null;
      this.backCluster = null;
      this.activeSectionIdx = -1; // -1 = All Sections
      this._shareTimer = null;
      this._headerCompact = false;
      this._compactPinned = false;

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

      if (this.birdBackBtn) {
        this.birdBackBtn.addEventListener('click', () => {
          if (this.backCluster) {
            if (ns.sfx) ns.sfx.playMenuTab();
            this.openBirdCluster(this.backCluster);
          }
        });
      }

      if (this.shareBtn) {
        this.shareBtn.addEventListener('click', () => {
          let hash = '';
          if (this.currentMode === 'bird' && this.currentBird) {
            hash = `#bird=${encodeURIComponent(this.currentBird.id)}`;
          } else if (this.currentSpot) {
            hash = `#spot=${encodeURIComponent(this.currentSpot.id)}`;
          } else {
            return;
          }
          const url = `${window.location.href.split('#')[0]}${hash}`;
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

      if (this.headerToggleBtn) {
        this.headerToggleBtn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playMenuTab();
          const next = !this._headerCompact;
          this._setHeaderCompact(next, next);
        });
      }

      if (this.spriteCanvas) {
        this.spriteCanvas.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playMenuTab();
          const next = !this._headerCompact;
          this._setHeaderCompact(next, next);
        });
      }

      if (this.navOverviewBtn && this.scroller) {
        this.navOverviewBtn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playMenuTab();
          this._setHeaderCompact(true, true);
          this.scroller.scrollTo({ top: 0, behavior: 'smooth' });
          this._setActiveNav('overview');
        });
      }

      if (this.navMenuBtn && this.scroller && this.menuSection) {
        this.navMenuBtn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playMenuTab();
          this._setHeaderCompact(true, true);
          requestAnimationFrame(() => {
            const top = Math.max(0, this.menuSection.offsetTop - 8);
            this.scroller.scrollTo({ top, behavior: 'smooth' });
          });
          this._setActiveNav('menu');
        });
      }

      if (this.scroller && this.menuSection) {
        this.scroller.addEventListener('scroll', () => {
          const st = this.scroller.scrollTop;
          const threshold = Math.max(40, this.menuSection.offsetTop - 48);
          this._setActiveNav(st >= threshold ? 'menu' : 'overview');
          if (st > 18 && !this._headerCompact) {
            this._setHeaderCompact(true, false);
          } else if (st <= 4 && this._headerCompact && !this._compactPinned) {
            this._setHeaderCompact(false, false);
          }
        });
      }
    }

    _setHeaderCompact(compact, pinned) {
      this._headerCompact = Boolean(compact);
      if (typeof pinned === 'boolean') this._compactPinned = pinned;
      if (this.modalEl) {
        this.modalEl.classList.toggle('header-compact', this._headerCompact);
      }
      if (this.headerToggleBtn) {
        this.headerToggleBtn.innerHTML = this._headerCompact ? '&#9662;' : '&#9652;';
        this.headerToggleBtn.title = this._headerCompact ? 'Expand spot header' : 'Compact header for reading';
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

    _renderNearbyForCoords(x, y, excludeId) {
      if (!this.nearbyListEl) return;
      this.nearbyListEl.innerHTML = '';
      const all = ns.ALL_SPOTS || [];
      const nearest = all
        .filter((s) => s.id !== excludeId)
        .map((s) => ({ spot: s, dist: Math.hypot(s.x - x, s.y - y) }))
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

    _renderNearby(spot) {
      this._renderNearbyForCoords(spot.x, spot.y, spot.id);
    }

    open(spot, isFavorite) {
      this.currentMode = 'spot';
      this.currentSpot = spot;
      this.currentBird = null;
      this.currentCluster = null;
      this.backCluster = null;
      this.activeSectionIdx = -1;

      // Restore standard spot modal elements & hide bird-only sections
      if (this.birdBackBtn) this.birdBackBtn.classList.add('hidden');
      if (this.birdPhotoWrap) this.birdPhotoWrap.classList.add('hidden');
      if (this.birdFlockWrap) this.birdFlockWrap.classList.add('hidden');
      if (this.menuSection) this.menuSection.style.display = '';
      if (this.navBar) this.navBar.style.display = '';
      if (this.navMenuBtn) this.navMenuBtn.style.display = '';
      if (this.favBtn) this.favBtn.style.display = '';
      if (this.shareBtn) this.shareBtn.style.display = '';
      if (this.infoGridEl) this.infoGridEl.style.display = '';
      if (this.overviewRibbon) this.overviewRibbon.textContent = 'ABOUT THIS SPOT';
      if (this.label1El) this.label1El.textContent = 'Address';
      if (this.label2El) this.label2El.textContent = 'District';
      if (this.label3El) this.label3El.textContent = 'Typical Hours';
      if (this.label4El) this.label4El.textContent = 'Directions';
      if (this.mapsLinkEl) this.mapsLinkEl.textContent = 'Open in Google Maps ↗';
      if (this.navMapsLink) this.navMapsLink.textContent = 'Maps ↗';
      this.typeBadge.style.background = '';
      this.typeBadge.style.borderColor = '';
      this.taglineEl.style.fontStyle = '';
      this.summaryEl.style.display = '';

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

      this._setHeaderCompact(false, false);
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

    openBird(bird, backCluster) {
      this.currentMode = 'bird';
      this.currentSpot = null;
      this.currentBird = bird;
      this.currentCluster = null;
      this.backCluster = backCluster || null;

      const guild = (ns.BIRD_GUILDS && ns.BIRD_GUILDS[bird.guild]) || {
        key: 'songbird',
        label: bird.guildLabel || 'Songbirds',
        rim: '#3a84bd',
      };

      ns.Sprites.drawBirdPreview(this.spriteCanvas, guild.key, this.getLightsOn());

      this.typeBadge.textContent = guild.label;
      this.typeBadge.className = 'badge bird-guild-badge';
      this.typeBadge.style.background = guild.rim;
      this.typeBadge.style.borderColor = '#2b160c';

      const isResearch = bird.qualityGrade === 'research';
      this.categoryBadge.style.display = '';
      this.categoryBadge.className = `badge ${isResearch ? 'bird-grade-research' : 'bird-grade-needs'}`;
      this.categoryBadge.textContent = isResearch ? '★ Research Grade' : 'Needs ID';

      this.priceBadge.textContent = bird.observedOn || 'Recent';

      this.nameEl.textContent = bird.commonName || 'Wild Bird';
      this.taglineEl.textContent = bird.scientificName || 'Aves · Moab Valley';
      this.taglineEl.style.fontStyle = 'italic';

      if (this.favBtn) this.favBtn.style.display = 'none';
      if (this.shareBtn) this.shareBtn.style.display = '';
      if (this.menuSection) this.menuSection.style.display = 'none';
      if (this.navBar) this.navBar.style.display = '';
      if (this.navMenuBtn) this.navMenuBtn.style.display = 'none';
      if (this.birdFlockWrap) this.birdFlockWrap.classList.add('hidden');
      if (this.birdBackBtn) this.birdBackBtn.classList.toggle('hidden', !backCluster);
      if (this.overviewRibbon) this.overviewRibbon.textContent = 'iNATURALIST BIRD SIGHTING';

      // Real iNaturalist wildlife photo + attribution
      if (this.birdPhotoWrap && this.birdPhotoImg && this.birdPhotoCredit) {
        if (bird.photoUrl) {
          this.birdPhotoImg.src = bird.photoUrl;
          this.birdPhotoImg.alt = `${bird.commonName} photographed near ${bird.zone || 'Moab, UT'}`;
          this.birdPhotoCredit.textContent = bird.photoAttribution
            ? `Photo: ${bird.photoAttribution} · iNaturalist`
            : `Photo by @${bird.observer || 'iNaturalist observer'} · iNaturalist`;
          this.birdPhotoWrap.classList.remove('hidden');
        } else {
          this.birdPhotoWrap.classList.add('hidden');
        }
      }

      if (this.quickFactsEl) {
        this.quickFactsEl.innerHTML = '';
        const facts = [
          `📍 ${bird.zone || 'Moab Valley'}`,
          `📅 ${bird.observedOn || 'Recent'}`,
          `👤 @${bird.observer || 'observer'}`,
        ];
        facts.forEach((f) => {
          const sp = document.createElement('span');
          sp.className = 'quick-fact-chip';
          sp.textContent = f;
          this.quickFactsEl.appendChild(sp);
        });
      }

      this.summaryEl.style.display = '';
      this.summaryEl.textContent = `Spotted in ${bird.zone || 'the Moab Valley'} and shared with open GPS coordinates by the iNaturalist community. Click below to view full field notes, audio, or confirm IDs on iNaturalist.`;

      if (this.infoGridEl) this.infoGridEl.style.display = '';
      if (this.label1El) this.label1El.textContent = 'Observed On';
      if (this.label2El) this.label2El.textContent = 'Moab Area';
      if (this.label3El) this.label3El.textContent = 'GPS Coordinates';
      if (this.label4El) this.label4El.textContent = 'iNaturalist Record';

      this.addressEl.textContent = bird.observedOn || 'Recent';
      this.districtEl.textContent = bird.zone || 'Moab Valley';
      this.hoursEl.textContent = typeof bird.lat === 'number' && typeof bird.lon === 'number'
        ? `${bird.lat.toFixed(4)}° N, ${Math.abs(bird.lon).toFixed(4)}° W`
        : 'Open Moab GPS';

      const inatUrl = bird.inatUrl || `https://www.inaturalist.org/observations/${bird.id}`;
      this.mapsLinkEl.href = inatUrl;
      this.mapsLinkEl.textContent = 'View Observation on iNaturalist ↗';

      const gpsMapsUrl = typeof bird.lat === 'number' && typeof bird.lon === 'number'
        ? `https://www.google.com/maps/search/?api=1&query=${bird.lat},${bird.lon}`
        : inatUrl;
      if (this.navMapsLink) {
        this.navMapsLink.href = gpsMapsUrl;
        this.navMapsLink.textContent = 'GPS Maps ↗';
      }

      if (this.localTipBox && this.localTipText) {
        this.localTipText.textContent = 'Respect Moab wildlife: keep a quiet distance, stay on designated trails & boardwalks, and never feed ravens or songbirds.';
        this.localTipBox.style.display = 'block';
      }

      this.highlightsEl.innerHTML = '';
      this._renderNearbyForCoords(bird.x, bird.y, null);

      this._setHeaderCompact(false, false);
      this._setActiveNav('overview');
      this.backdrop.classList.remove('hidden');
      if (this.scroller) {
        this.scroller.scrollTo({ top: 0, behavior: 'instant' });
        this.scroller.scrollTop = 0;
      }
    }

    openBirdCluster(cluster) {
      this.currentMode = 'bird-cluster';
      this.currentSpot = null;
      this.currentBird = null;
      this.currentCluster = cluster;
      this.backCluster = null;

      const guild = (ns.BIRD_GUILDS && ns.BIRD_GUILDS[cluster.dominantGuild]) || {
        key: 'songbird',
        label: 'Birds',
        rim: '#3a84bd',
      };

      ns.Sprites.drawBirdPreview(this.spriteCanvas, guild.key, this.getLightsOn());

      this.typeBadge.textContent = `${cluster.items.length} Sightings`;
      this.typeBadge.className = 'badge bird-guild-badge';
      this.typeBadge.style.background = guild.rim;
      this.typeBadge.style.borderColor = '#2b160c';

      const uniqueSpecies = new Set(cluster.items.map((b) => b.commonName)).size;
      this.categoryBadge.style.display = '';
      this.categoryBadge.className = 'badge cat';
      this.categoryBadge.textContent = `${uniqueSpecies} Species`;
      this.priceBadge.textContent = 'Hotspot';

      this.nameEl.textContent = `${cluster.zone || 'Moab'} Bird Hotspot`;
      this.taglineEl.textContent = `${cluster.items.length} recent iNaturalist sightings spotted in this area`;
      this.taglineEl.style.fontStyle = '';

      if (this.favBtn) this.favBtn.style.display = 'none';
      if (this.shareBtn) this.shareBtn.style.display = 'none';
      if (this.menuSection) this.menuSection.style.display = 'none';
      if (this.navBar) this.navBar.style.display = 'none';
      if (this.birdBackBtn) this.birdBackBtn.classList.add('hidden');
      if (this.birdPhotoWrap) this.birdPhotoWrap.classList.add('hidden');
      if (this.infoGridEl) this.infoGridEl.style.display = 'none';
      if (this.localTipBox) this.localTipBox.style.display = 'none';
      if (this.overviewRibbon) this.overviewRibbon.textContent = 'BIRD HOTSPOT FLOCK';

      // Guild breakdown quick-fact chips
      if (this.quickFactsEl) {
        this.quickFactsEl.innerHTML = '';
        Object.entries(cluster.guildCounts || {})
          .sort((a, b) => b[1] - a[1])
          .forEach(([gk, cnt]) => {
            const gm = (ns.BIRD_GUILDS && ns.BIRD_GUILDS[gk]) || { label: gk, rim: '#3a84bd' };
            const sp = document.createElement('span');
            sp.className = 'quick-fact-chip';
            sp.innerHTML = `<span class="bird-guild-dot" style="background:${gm.rim}"></span> ${cnt} ${gm.label}`;
            this.quickFactsEl.appendChild(sp);
          });
      }

      this.summaryEl.style.display = '';
      this.summaryEl.textContent = 'Tap any sighting below to inspect its full iNaturalist photo, observer credit, and exact Moab GPS location:';

      if (this.birdFlockWrap) {
        this.birdFlockWrap.innerHTML = '';
        const sortedItems = [...cluster.items].sort((a, b) => String(b.observedOn || '').localeCompare(String(a.observedOn || '')));
        sortedItems.forEach((b) => {
          const gm = (ns.BIRD_GUILDS && ns.BIRD_GUILDS[b.guild]) || { rim: '#3a84bd', short: 'Bird' };
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'bird-flock-item';
          const thumbHtml = b.thumbUrl
            ? `<img class="bird-flock-thumb" src="${b.thumbUrl.replace(/"/g, '&quot;')}" alt="" loading="lazy" />`
            : `<span class="bird-flock-thumb bird-flock-thumb-empty">🐦</span>`;
          const gradeStar = b.qualityGrade === 'research' ? ' <span class="bird-star" title="Research Grade">★</span>' : '';
          btn.innerHTML = `
            ${thumbHtml}
            <div class="bird-flock-meta">
              <div class="bird-flock-name">${(b.commonName || 'Wild Bird').replace(/&/g, '&amp;').replace(/</g, '&lt;')}${gradeStar}</div>
              <div class="bird-flock-sub">
                <span class="bird-guild-dot" style="background:${gm.rim}"></span>
                <span>${gm.short}</span>
                <span>·</span>
                <span>${b.observedOn || 'Recent'}</span>
              </div>
            </div>
            <span class="bird-flock-arrow">&rsaquo;</span>
          `;
          btn.addEventListener('click', () => {
            if (ns.sfx) ns.sfx.playClick();
            this.openBird(b, cluster);
          });
          this.birdFlockWrap.appendChild(btn);
        });
        this.birdFlockWrap.classList.remove('hidden');
      }

      this.highlightsEl.innerHTML = '';
      this._renderNearbyForCoords(cluster.x, cluster.y, null);

      this._setHeaderCompact(false, false);
      this.backdrop.classList.remove('hidden');
      if (this.scroller) {
        this.scroller.scrollTo({ top: 0, behavior: 'instant' });
        this.scroller.scrollTop = 0;
      }
    }

    refreshPreview() {
      if (this.backdrop.classList.contains('hidden')) return;
      if (this.currentMode === 'spot' && this.currentSpot) {
        ns.Sprites.drawSpotPreview(this.spriteCanvas, this.currentSpot, this.getLightsOn());
      } else if (this.currentMode === 'bird' && this.currentBird) {
        ns.Sprites.drawBirdPreview(this.spriteCanvas, this.currentBird.guild, this.getLightsOn());
      } else if (this.currentMode === 'bird-cluster' && this.currentCluster) {
        ns.Sprites.drawBirdPreview(this.spriteCanvas, this.currentCluster.dominantGuild, this.getLightsOn());
      }
    }

    close(silent) {
      const wasOpen = !this.backdrop.classList.contains('hidden');
      this.backdrop.classList.add('hidden');
      this.currentSpot = null;
      this.currentBird = null;
      this.currentCluster = null;
      this.backCluster = null;
      if (wasOpen && !silent && ns.sfx) ns.sfx.playClose();
      if (this.onClose) this.onClose();
    }
  }

  ns.SpotModalController = SpotModalController;
})(window.MoabMap);
