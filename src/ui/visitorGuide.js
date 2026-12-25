window.MoabMap = window.MoabMap || {};

(function (ns) {
  const GUIDE_TABS = [
    {
      id: 'parks',
      label: 'Parks & Passes',
      cards: [
        {
          ribbon: 'ARCHES NATIONAL PARK (5 MI NORTH)',
          body: 'Home to 2,000+ sandstone arches including Delicate Arch, Landscape Arch, and The Windows. During peak spring–fall months, Timed Entry Reservations are required between 7:00 AM and 4:00 PM on Recreation.gov—or enter before 7:00 AM / after 4:00 PM with no timed ticket needed.',
          chips: ['💵 $30 Vehicle / 7 Days', '🎟 Timed Entry Apr–Oct', '⭐ America the Beautiful Pass OK'],
          jumps: [
            { id: 'arches-visitor-center', label: 'Arches Visitor Center →' },
            { id: 'delicate-arch-monument', label: 'Delicate Arch →' },
            { id: 'landscape-arch-trail', label: 'Landscape Arch →' },
          ],
        },
        {
          ribbon: 'CANYONLANDS & DEAD HORSE POINT (32 MI NW)',
          body: 'Drive north on US-191 and turn west onto UT-313 for soaring mesa-top panoramas at Island in the Sky (Canyonlands NP, $30 or NPS Pass) and Dead Horse Point State Park ($20 Utah State Park fee — NPS Pass not accepted). Plan a full half-day!',
          chips: ['🚗 40 Min Drive NW', '🌅 Mesa Arch at Sunrise', '🏜 Zero Gas Inside Parks'],
          jumps: [{ id: 'moab-information-center', label: 'Visit Moab Info Center →' }],
        },
        {
          ribbon: 'SAND FLATS & BLM TRAILS (RIGHT BY TOWN)',
          body: 'Sand Flats Recreation Area (Slickrock Bike Trail, Fins & Things, Hell’s Revenge) is managed by Grand County and charges a separate $10 vehicle / $5 bike pass (NPS Passes not valid). Grandstaff Canyon, Corona Arch, Mill Creek Waterfall, and Kane Creek are FREE BLM trailheads!',
          chips: ['🚵 Slickrock Trail', '💧 Mill Creek Waterfall', '🪨 Corona Arch & Petroglyphs'],
          jumps: [
            { id: 'slickrock-bike-trail', label: 'Slickrock Trail →' },
            { id: 'corona-arch-potash-rd', label: 'Corona Arch →' },
            { id: 'grandstaff-canyon-trail', label: 'Grandstaff Canyon →' },
          ],
        },
      ],
    },
    {
      id: 'safety',
      label: 'Safety & Water',
      cards: [
        {
          ribbon: 'DESERT HYDRATION & FREE WATER REFILLS',
          body: 'Moab’s high-desert air is bone-dry even on mild days. Carry at least 1 gallon (4 liters) of water per person per day plus salty snacks/electrolytes. Refill reusable bottles and camp jugs completely FREE outside Gearheads Outdoor Store on South Main!',
          chips: ['💧 1 Gal / Person / Day', '☀️ Hike Early in Summer', '🧴 SPF + Sun Hat'],
          jumps: [
            { id: 'gearheads-outdoor-store', label: 'FREE Water at Gearheads →' },
            { id: 'city-market-grocery', label: 'City Market Ice & Supplies →' },
          ],
        },
        {
          ribbon: 'PROTECT MOAB: DON’T BUST THE CRUST & FLASH FLOODS',
          body: 'Stay strictly on marked trails, slickrock, or dry washes—dark bumpy desert dirt is living biological soil crust that takes decades to regrow! Never enter slot canyons or Mill Creek when storms are in the forecast (even distant rain can trigger rapid flash floods).',
          chips: ['🌵 Stay on Marked Trails', '⛈ Check Storm Forecasts', '🪨 Look, Don’t Touch Rock Art'],
          jumps: [{ id: 'mill-creek-waterfall', label: 'Mill Creek Trailhead →' }],
        },
        {
          ribbon: '24/7 EMERGENCY & MEDICAL CARE',
          body: 'Dial 911 for any medical, fire, or backcountry rescue emergency. Moab Regional Hospital (450 W Williams Way) operates a 24/7 Level IV Trauma Emergency Room, walk-in Urgent Care, and air-ambulance helipad right in town.',
          chips: ['🏥 24/7 ER: 450 W Williams Way', '🚑 Grand County EMS', '🚁 Search & Rescue'],
          jumps: [
            { id: 'moab-regional-hospital', label: 'Moab Regional Hospital →' },
            { id: 'grand-county-sheriff', label: 'Sheriff & Search/Rescue →' },
          ],
        },
      ],
    },
    {
      id: 'around',
      label: 'Getting Around',
      cards: [
        {
          ribbon: 'FREE DOWNTOWN PARKING & BIKE PATHS',
          body: 'Skip circling busy Main Street at dinner! Pull into the free municipal parking lot & EV hub just off W Center St & 100 W (2-minute walk to Main St & Food Truck Park). Or park free at Lions Park to ride 20+ miles of paved, car-free Moab Canyon & Colorado Riverway bike paths.',
          chips: ['🅿 Free Lot: 50 W Center St', '🚴 20+ Mi Paved Pathways', '⚡ Public EV Chargers'],
          jumps: [
            { id: 'downtown-free-parking-ev', label: 'Free Downtown Parking →' },
            { id: 'lions-park-riverway', label: 'Lions Park Bike Hub →' },
          ],
        },
        {
          ribbon: 'MOAB’S FAMOUS MAIN STREET ADDRESSING RULE',
          body: 'Moab uses a classic Utah coordinate grid centered at Main St & Center St—with one local quirk: NORTH of Center St, odd numbers are on the WEST side and even on the EAST. SOUTH of Center St, it flips: even numbers are on the WEST and odd on the EAST!',
          chips: ['🧭 Center St = Zero Line', '⬆️ North: Odd W / Even E', '⬇️ South: Even W / Odd E'],
          jumps: [{ id: 'moab-information-center', label: 'Main & Center Hub →' }],
        },
        {
          ribbon: 'BEST SEASONS & LOCAL EVENTS',
          body: 'Spring (Mar–May) and Fall (Sep–Nov) bring 65–80°F perfection (book lodging & dinner tables ahead!). Summer (Jun–Aug) shines for sunrise hikes, Colorado River rafting & Mill Creek swimming holes. Winter (Dec–Feb) rewards visitors with crisp snowy red-rock solitude!',
          chips: ['🌸 Spring & Fall Peak', '🚣 Summer River Rafting', '❄️ Quiet Snowy Red Rocks'],
          jumps: [{ id: 'old-spanish-trail-arena', label: 'Old Spanish Trail Arena →' }],
        },
      ],
    },
    {
      id: 'itineraries',
      label: 'Day Plans',
      cards: [
        {
          ribbon: '🌅 CLASSIC ARCHES & SUNSET DAY',
          body: 'Fuel up early with a downtown breakfast, beat the crowds into Arches National Park, grab lunch at the Moab Food Truck Park, and watch the whole valley glow crimson over prime rib at Sunset Grill.',
          chips: ['☕ Morning Coffee', '🪨 Arches NP', '🌮 Food Truck Lunch', '🌇 Cliffside Dinner'],
          jumps: [
            { id: 'love-muffin-cafe', label: '1. Love Muffin Cafe' },
            { id: 'arches-visitor-center', label: '2. Arches NP' },
            { id: 'quesadilla-mobilla', label: '3. Food Truck Park' },
            { id: 'sunset-grill', label: '4. Sunset Grill' },
          ],
        },
        {
          ribbon: '🚵 SLICKROCK RIDE & BREWERY RECOVERY',
          body: 'Pick up a tuned full-suspension bike and trail intel, climb Sand Flats Rd to ride the world-famous Slickrock Practice or Full Loop, top off free chilled water at Gearheads, and celebrate with cold craft brews.',
          chips: ['🚵 Demo Bike', '🪨 Slickrock Loop', '💧 Free Water', '🍺 Craft Brews'],
          jumps: [
            { id: 'poison-spider-bicycles', label: '1. Poison Spider' },
            { id: 'slickrock-bike-trail', label: '2. Slickrock Trail' },
            { id: 'gearheads-outdoor-store', label: '3. Gearheads Water' },
            { id: 'moab-brewery', label: '4. Moab Brewery' },
          ],
        },
        {
          ribbon: '👨‍👩‍👧‍👦 FAMILY PARK, DINOSAURS & BURGERS DAY',
          body: 'Start with warm pastries at Red Rock Bakery, discover Jurassic dinosaur fossils at the Moab Museum, play and swim at Swanny Park & Aquatic Center, and finish with iconic shakes at Milt’s Stop & Eat!',
          chips: ['🥐 Fresh Pastries', '🦕 Dinosaur Fossils', '🏊 Water Slide Pool', '🍔 Classic Shakes'],
          jumps: [
            { id: 'red-rock-bakery', label: '1. Red Rock Bakery' },
            { id: 'moab-museum', label: '2. Moab Museum' },
            { id: 'swanny-city-park', label: '3. Swanny Park' },
            { id: 'moab-aquatic-center', label: '4. Aquatic Center' },
            { id: 'milts-stop-and-eat', label: '5. Milt’s Stop & Eat' },
          ],
        },
        {
          ribbon: '🏜️ WETLANDS & SPANISH VALLEY EXPLORER',
          body: 'Sip fresh-roasted coffee downtown, spot herons along the Matheson Wetlands wooden boardwalk, head south to golf or roam Spanish Valley, and enjoy homestyle cowboy steaks at Susie’s Branding Iron.',
          chips: ['🐦 Birdwatching', '⛳ Red-Rock Golf', '🥩 Cowboy Steaks', '🤠 Rodeo Arena'],
          jumps: [
            { id: 'moab-coffee-roasters', label: '1. Moab Coffee' },
            { id: 'matheson-wetlands-preserve', label: '2. Matheson Wetlands' },
            { id: 'moab-golf-club', label: '3. Moab Golf Club' },
            { id: 'susies-branding-iron', label: '4. Susie’s Branding Iron' },
          ],
        },
        {
          ribbon: '🚙 HELL’S REVENGE, RIVER & SPRINGS DAY',
          body: 'Fill jugs at Matrimony Spring along UT-128, watch rafters finish the Moab Daily at Take Out Beach, hike Grandstaff Canyon to 243-ft Morning Glory Bridge, and crawl the petrified dunes of Hell’s Revenge at golden hour!',
          chips: ['💧 Matrimony Spring', '🛶 Take Out Beach', '🌉 Morning Glory Bridge', '🚙 Hell’s Revenge'],
          jumps: [
            { id: 'matrimony-spring-ut128', label: '1. Matrimony Spring' },
            { id: 'take-out-beach-ramp', label: '2. Take Out Beach' },
            { id: 'grandstaff-canyon-trail', label: '3. Morning Glory' },
            { id: 'hells-revenge-trail', label: '4. Hell’s Revenge' },
          ],
        },
      ],
    },
    {
      id: 'opendata',
      label: 'UGRC & Data',
      cards: [
        {
          ribbon: '🗺️ UTAH GEOSPATIAL RESOURCE CENTER (UGRC OPEN SGID)',
          body: 'Moab Pixelverse is built directly on official public geospatial datasets from gis.utah.gov: UGRC UtahRoads (street & highway geometry), Utah Geological Survey Moab/San Rafael Geologic Units (1,823 interactive rock-formation polygons), Trails & Pathways (Mill Creek Parkway, Colorado River Parkway, Moab Canyon Pathway), UtahTrailheads, Utah DNR Boat Ramps, UDOT Scenic Byways, SpringsNHDHighRes, and NPS Arches Park Boundaries.',
          chips: ['🪨 1,823 UGS Rock Polygons', '🛣 UGRC UtahRoads', '🛶 Official DNR Boat Ramps', '💧 18 Real Desert Springs'],
        },
        {
          ribbon: '⛰️ USGS 3DEP DEM & LIVE iNATURALIST BIODIVERSITY',
          body: 'Every canyon wall, hanging valley, slickrock mesa, and sloped mountain highway (with 2.5D sandstone retaining walls, cliffside guardrails, uphill rock-cuts & live elevation readout) is sculpted from real USGS 3DEP bare-earth elevation data. Living wildlife birds sync from open-GPS iNaturalist observations, and 560 native plants reflect 10 years (2016–2026) of research-grade Colorado Plateau botany!',
          chips: ['⛰ USGS 3DEP Bare-Earth DEM', '🛣 DEM-Sloped 2.5D Roads', '🦅 Live iNaturalist Birds', '🌵 560 Real 10-Yr Plants', '🎨 141 Custom 16-Bit Models'],
        },
      ],
    },
  ];

  class VisitorGuideController {
    constructor(opts) {
      this.onJumpToSpot = opts.onJumpToSpot;
      this.modal = document.getElementById('visitor-guide-modal');
      this.openBtn = document.getElementById('visitor-guide-btn');
      this.closeBtn = document.getElementById('close-visitor-guide-btn');
      this.tabsEl = document.getElementById('visitor-guide-tabs');
      this.bodyEl = document.getElementById('visitor-guide-body');
      this.activeTab = 'parks';

      if (this.modal && this.openBtn) {
        this._bind();
        this._render();
      }
    }

    _bind() {
      this.openBtn.addEventListener('click', () => {
        const willOpen = this.modal.classList.contains('hidden');
        if (willOpen) {
          this.open();
        } else {
          this.close();
        }
      });
      if (this.closeBtn) {
        this.closeBtn.addEventListener('click', () => this.close());
      }
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) this.close();
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !this.modal.classList.contains('hidden')) {
          this.close();
        }
      });
    }

    open() {
      this.modal.classList.remove('hidden');
      this.openBtn.classList.add('active');
      if (ns.sfx) ns.sfx.playMenuTab();
      if (this.bodyEl) this.bodyEl.scrollTop = 0;
    }

    close(silent) {
      const wasOpen = !this.modal.classList.contains('hidden');
      this.modal.classList.add('hidden');
      this.openBtn.classList.remove('active');
      if (wasOpen && !silent && ns.sfx) ns.sfx.playClose();
    }

    _render() {
      this.tabsEl.innerHTML = '';
      GUIDE_TABS.forEach((tab) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `vg-tab-btn${this.activeTab === tab.id ? ' active' : ''}`;
        btn.textContent = tab.label;
        btn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playMenuTab();
          this.activeTab = tab.id;
          this._render();
          if (this.bodyEl) this.bodyEl.scrollTop = 0;
        });
        this.tabsEl.appendChild(btn);
      });

      const current = GUIDE_TABS.find((t) => t.id === this.activeTab) || GUIDE_TABS[0];
      this.bodyEl.innerHTML = '';
      current.cards.forEach((card) => {
        const sec = document.createElement('section');
        sec.className = 'parchment-card vg-card';

        const rib = document.createElement('div');
        rib.className = 'section-ribbon';
        rib.textContent = card.ribbon;
        sec.appendChild(rib);

        const p = document.createElement('p');
        p.className = 'summary-paragraph vg-body-text';
        p.textContent = card.body;
        sec.appendChild(p);

        if (card.chips && card.chips.length) {
          const chipRow = document.createElement('div');
          chipRow.className = 'quick-facts-row';
          card.chips.forEach((c) => {
            const sp = document.createElement('span');
            sp.className = 'quick-fact-chip';
            sp.textContent = c;
            chipRow.appendChild(sp);
          });
          sec.appendChild(chipRow);
        }

        if (card.jumps && card.jumps.length) {
          const jumpRow = document.createElement('div');
          jumpRow.className = 'vg-jump-row';
          card.jumps.forEach((j) => {
            const jb = document.createElement('button');
            jb.type = 'button';
            jb.className = 'vg-jump-btn';
            jb.textContent = j.label;
            jb.addEventListener('click', () => {
              this.close(true);
              if (this.onJumpToSpot) this.onJumpToSpot(j.id);
            });
            jumpRow.appendChild(jb);
          });
          sec.appendChild(jumpRow);
        }

        this.bodyEl.appendChild(sec);
      });
    }
  }

  ns.VisitorGuideController = VisitorGuideController;
})(window.MoabMap);
