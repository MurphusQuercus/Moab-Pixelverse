window.MoabMap = window.MoabMap || {};

(function (ns) {
  const P = ns.PALETTE;
  const S = ns.Sprites;

  class MoabMapEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.callbacks = callbacks || {};

      this.terrain = ns.Terrain.buildMoabTerrain();
      if (ns.Terrain.onDemReady) {
        ns.Terrain.onDemReady(() => {
          this.terrain = ns.Terrain.buildMoabTerrain();
          this._sortedLamps = null;
          this._sortedCottonwoods = null;
        });
      }
      this.spots = ns.ALL_SPOTS;
      this.sortedSpots = [...this.spots].sort((a, b) => a.y - b.y);
      this.matchingIds = new Set(this.spots.map((s) => s.id));
      this.hasActiveFilter = false;
      this.favoriteIds = new Set();
      this.timeOfDay = 'noon';

      // HD-2D WebGL Normal-Mapped Lighting & Real-Time Shader Water Reflections Engine (ON by default!)
      this.hd2d = ns.MoabHd2dWebGL ? new ns.MoabHd2dWebGL() : null;
      this.hd2dEnabled = true;

      // Live NWS Moab Weather state (modulates cloud speed, cottonwood sway & subtle desert gusts/rain!)
      this.weather = {
        tempF: null,
        windMph: 6,
        gustMph: 0,
        kind: 'clear',
        isWindy: false,
        isRain: false,
        isSnow: false,
        isCloudy: false,
        hasAlert: false,
      };
      this.fps = 60;
      this._fpsFrames = 0;
      this._fpsLast = performance.now();

      // Camera state (world coords at viewport center + zoom)
      const OX = ns.MOAB_OFFSET_X || 0;
      const OY = ns.MOAB_OFFSET_Y || 0;
      this.ox = OX;
      this.oy = OY;
      this.cam = { x: 780 + OX, y: 1120 + OY, zoom: 0.78 };
      this.targetCam = { x: 780 + OX, y: 1120 + OY, zoom: 0.78 };
      this.minZoom = 0.14;
      this.maxZoom = 2.4;

      // Pointer / multi-touch drag, pinch-to-zoom & kinetic inertia state
      this.activePointers = new Map();
      this.isDragging = false;
      this.isPinching = false;
      this.dragMoved = false;
      this.dragPointerId = null;
      this.dragStart = { x: 0, y: 0 };
      this.camStart = { x: 0, y: 0 };
      this.lastMovePos = { x: 0, y: 0 };
      this.lastMoveTime = 0;
      this.vel = { x: 0, y: 0 };
      this.pinchStartDist = 0;
      this.pinchStartZoom = 1;
      this.pinchWorldAnchor = { x: 0, y: 0 };
      this.lastTapTime = 0;
      this.lastTapPos = { x: 0, y: 0 };
      this.hoveredSpot = null;
      this.selectedSpotId = null;

      // Living iNaturalist Bird Sightings Layer (ON by default, cleanly toggleable OFF!)
      this.birdLayerEnabled = true;
      this.filteredBirds = [];
      this.birdClusters = [];
      this.dynamicFlockBirds = [];
      this.lastBirdClusterBucket = -1;
      this.hoveredBirdCluster = null;

      // Real UGRC Open SGID / Utah Geological Survey Moab Geology Strata Layer (toggleable!)
      this.showGeology = false;
      this.geologyImg = null;
      this.geologyReady = false;
      this._lastGeoCode = null;
      const gImg = new Image();
      gImg.onload = () => {
        this.geologyImg = gImg;
        this.geologyReady = true;
      };
      gImg.src = 'src/data/ugrc_geology_overlay.png?v=105';
      this.selectedBirdId = null;

      // Ambient animated particles (fluffy 16-bit clouds, chimney smoke, stars, desert birds, butterflies & cruising Moab Jeeps!)
      this.clouds = [
        { x: 260 + OX, y: 340, w: 155, speed: 5.8 },
        { x: 1140 + OX, y: 890, w: 145, speed: 5.0 },
        { x: 180 + OX, y: 310 + OY, w: 140, speed: 6.5 },
        { x: 950 + OX, y: 690 + OY, w: 165, speed: 4.8 },
        { x: 420 + OX, y: 1580 + OY, w: 150, speed: 5.4 },
        { x: 1320 + OX, y: 2250 + OY, w: 130, speed: 4.2 },
        { x: 240, y: 1850 + OY, w: 150, speed: 5.2 },
        { x: 1480 + OX, y: 4120 + OY, w: 155, speed: 4.6 },
      ];
      // Multi-species Moab & Arches birds (soaring canyon hawks, wetlands waterfowl, fluttering desert songbirds!)
      const moabBirds = [
        // Circling Red-Tailed Canyon Hawks near cliffs & Sunset Grill bluff
        { kind: 'hawk', mode: 'circle', cx: 880, cy: 270, rx: 115, ry: 68, speed: 0.34, phase: 0.4 },
        { kind: 'hawk', mode: 'circle', cx: 1730, cy: 520, rx: 90, ry: 75, speed: -0.28, phase: 2.1 },
        { kind: 'hawk', mode: 'circle', cx: 1750, cy: 1460, rx: 85, ry: 95, speed: 0.30, phase: 4.0 },
        { kind: 'hawk', mode: 'circle', cx: 340, cy: 2560, rx: 120, ry: 75, speed: 0.26, phase: 1.5 },
        { kind: 'hawk', mode: 'circle', cx: 1580, cy: 2680, rx: 110, ry: 70, speed: -0.31, phase: 3.3 },
        { kind: 'hawk', mode: 'circle', cx: 1920, cy: 3650, rx: 140, ry: 85, speed: 0.29, phase: 0.9 },
        { kind: 'hawk', mode: 'circle', cx: 2950, cy: 4180, rx: 130, ry: 90, speed: -0.27, phase: 2.8 },
        // Great Blue Herons & Ducks gliding along Matheson Wetlands & Colorado River
        { kind: 'waterfowl', mode: 'drift', x: -545, y: 580, speed: 16, phase: 0.8 },
        { kind: 'waterfowl', mode: 'drift', x: 760, y: 125, speed: 18, phase: 2.4 },
        { kind: 'waterfowl', mode: 'drift', x: 1320, y: 108, speed: 15, phase: 4.5 },
        { kind: 'waterfowl', mode: 'circle', cx: -555, cy: 610, rx: 52, ry: 48, speed: 0.42, phase: 1.1 },
        { kind: 'waterfowl', mode: 'circle', cx: -555, cy: 1480, rx: 42, ry: 95, speed: -0.38, phase: 3.7 },
        // Cheerful little Moab desert songbirds & mountain bluebirds across town & parks!
        { kind: 'songbird', mode: 'drift', x: 310, y: 650, speed: 24, phase: 0.2, color: '#3d85b8' },
        { kind: 'songbird', mode: 'drift', x: 328, y: 662, speed: 24, phase: 0.9, color: '#5fa3d4' },
        { kind: 'songbird', mode: 'drift', x: 650, y: 1320, speed: 22, phase: 1.8, color: '#d97b38' },
        { kind: 'songbird', mode: 'drift', x: 670, y: 1332, speed: 22, phase: 2.5, color: '#e8a24a' },
        { kind: 'songbird', mode: 'drift', x: 1240, y: 980, speed: 20, phase: 3.2, color: '#3d85b8' },
        { kind: 'songbird', mode: 'drift', x: 1560, y: 1710, speed: 25, phase: 4.1, color: '#d97b38' },
        { kind: 'songbird', mode: 'drift', x: 1580, y: 1724, speed: 25, phase: 4.8, color: '#5fa3d4' },
        { kind: 'songbird', mode: 'drift', x: 1180, y: 2140, speed: 21, phase: 5.5, color: '#3d85b8' },
        { kind: 'songbird', mode: 'drift', x: 520, y: 2010, speed: 23, phase: 1.3, color: '#e8a24a' },
        { kind: 'songbird', mode: 'drift', x: 1410, y: 2460, speed: 19, phase: 2.9, color: '#5fa3d4' },
      ].map((b) => (b.mode === 'circle' ? { ...b, cx: b.cx + OX, cy: b.cy + OY } : { ...b, x: b.x + OX, y: b.y + OY }));

      const archesBirds = [
        { kind: 'hawk', mode: 'circle', cx: 1720 + OX, cy: 505, rx: 115, ry: 72, speed: 0.30, phase: 0.6 },
        { kind: 'hawk', mode: 'circle', cx: 830 + OX, cy: 195, rx: 125, ry: 68, speed: -0.26, phase: 2.3 },
        { kind: 'hawk', mode: 'circle', cx: 1205 + OX, cy: 760, rx: 110, ry: 75, speed: 0.28, phase: 4.1 },
        { kind: 'hawk', mode: 'circle', cx: 880 + OX, cy: 1245, rx: 95, ry: 65, speed: -0.32, phase: 1.2 },
        { kind: 'songbird', mode: 'drift', x: 520 + OX, y: 610, speed: 21, phase: 1.1, color: '#5fa3d4' },
      ];
      this.birds = [...archesBirds, ...moabBirds];

      // Living Stardew-style Moab townsfolk, diners, Arches hikers, park visitors, football/track runners & ballpark players!
      const moabPeople = [
        // Downtown Main St & Center St sidewalk strollers (snapped squarely onto 16x16 Tiled sidewalks!)
        { x1: 928, y1: 1020, x2: 928, y2: 1480, speed: 16, phase: 0.2, shirt: '#e06a41', hat: '#d9b478', backpack: '#4d8a4b' },
        { x1: 992, y1: 1140, x2: 992, y2: 1528, speed: 14, phase: 1.7, shirt: '#2f8f9d', hair: '#3b2416' },
        { x1: 928, y1: 1620, x2: 928, y2: 2060, speed: 15, phase: 3.1, shirt: '#f0b429', hat: '#b84222' },
        { x1: 992, y1: 1680, x2: 992, y2: 2140, speed: 17, phase: 4.4, shirt: '#6a4c93', hair: '#6b3e26', dog: '#d49a62' },
        { x1: 1050, y1: 1532, x2: 1480, y2: 1532, speed: 15, phase: 0.8, shirt: '#4d8a4b', hat: '#f2e0c4' },
        { x1: 1120, y1: 1584, x2: 1520, y2: 1584, speed: 13, phase: 2.5, shirt: '#d9483b', hair: '#2e1c14' },
        { x1: 420, y1: 1184, x2: 890, y2: 1184, speed: 16, phase: 3.9, shirt: '#3b6ea5', backpack: '#e06a41' },
        { x1: 352, y1: 1260, x2: 352, y2: 1780, speed: 14, phase: 1.2, shirt: '#e76f51', hat: '#5c311b' },

        // Moab Food Truck Park courtyard visitors
        { x1: 585, y1: 1335, x2: 725, y2: 1335, speed: 11, phase: 0.5, shirt: '#f0b429', hair: '#3b2416' },
        { x1: 595, y1: 1412, x2: 715, y2: 1412, speed: 10, phase: 2.2, shirt: '#2a9d8f', hat: '#e9c46a' },
        { x1: 575, y1: 1345, x2: 575, y2: 1415, speed: 9, phase: 4.1, shirt: '#e63946', hair: '#6e472b' },
        { x1: 735, y1: 1340, x2: 735, y2: 1410, speed: 10, phase: 1.4, shirt: '#457b9d', backpack: '#d9b478' },

        // Swanny City Park, Rotary Park & Lions Park visitors
        { x1: 205, y1: 645, x2: 330, y2: 645, speed: 11, phase: 0.6, shirt: '#e06a41', dog: '#a86b3e' },
        { x1: 268, y1: 602, x2: 268, y2: 692, speed: 10, phase: 2.8, shirt: '#58a346', hat: '#fff0c2' },
        { x1: 590, y1: 190, x2: 705, y2: 190, speed: 12, phase: 1.9, shirt: '#2f8f9d', backpack: '#c85232' },
        { x1: 1702, y1: 2595, x2: 1762, y2: 2595, speed: 9, phase: 1.3, shirt: '#e63946', dog: '#e8c48e' },

        // Grand County High School Red Devils football/track practice!
        { x1: 1474, y1: 2515, x2: 1574, y2: 2515, speed: 18, phase: 0.4, shirt: '#c83e2b', hat: '#c83e2b', pants: '#fffaf0', strideRate: 8 },
        { x1: 1482, y1: 2532, x2: 1568, y2: 2532, speed: 16, phase: 2.1, shirt: '#fffaf0', hat: '#c83e2b', pants: '#c83e2b', strideRate: 8 },

        // Matheson Wetlands wooden boardwalk hikers (west of Stewart Ln & South Old Tram!)
        { x1: -568, y1: 588, x2: -568, y2: 658, speed: 8, phase: 0.4, shirt: '#4d8a4b', hat: '#c99b5b', backpack: '#3b6ea5' },
        { x1: -550, y1: 1642, x2: -512, y2: 1642, speed: 8, phase: 2.7, shirt: '#d96b43', hat: '#e6d5b8', backpack: '#5c311b' },

        // Center St Ballparks — little baseball players on the 4 square fields!
        { x1: 1544, y1: 1705, x2: 1554, y2: 1705, speed: 5, phase: 0.3, shirt: '#d93848', hat: '#d93848', pants: '#fffaf0', strideRate: 6 },
        { x1: 1518, y1: 1682, x2: 1532, y2: 1692, speed: 7, phase: 1.8, shirt: '#2f6db5', hat: '#2f6db5', pants: '#fffaf0', strideRate: 7 },
        { x1: 1606, y1: 1705, x2: 1618, y2: 1705, speed: 5, phase: 2.4, shirt: '#2f6db5', hat: '#2f6db5', pants: '#fffaf0', strideRate: 6 },
        { x1: 1628, y1: 1685, x2: 1640, y2: 1695, speed: 7, phase: 3.6, shirt: '#d93848', hat: '#d93848', pants: '#fffaf0', strideRate: 7 },
        { x1: 1542, y1: 1776, x2: 1556, y2: 1776, speed: 6, phase: 0.9, shirt: '#4d8a4b', hat: '#4d8a4b', pants: '#fffaf0', strideRate: 6 },
        { x1: 1612, y1: 1776, x2: 1626, y2: 1776, speed: 6, phase: 4.1, shirt: '#f0b429', hat: '#3b1f12', pants: '#fffaf0', strideRate: 6 },

        // Residential neighborhood locals & dog walkers filling the quiet blocks (snapped onto 16x16 residential walks!)
        { x1: 1180, y1: 832, x2: 1560, y2: 832, speed: 13, phase: 0.9, shirt: '#e06a41', dog: '#e8c48e' },
        { x1: 1320, y1: 1184, x2: 1640, y2: 1184, speed: 12, phase: 2.3, shirt: '#3b9ab0', hat: '#d9b478' },
        { x1: 420, y1: 544, x2: 840, y2: 544, speed: 14, phase: 3.4, shirt: '#58a346', backpack: '#f0b429' },
        { x1: -192, y1: 680, x2: -192, y2: 1240, speed: 13, phase: 1.5, shirt: '#d9483b', dog: '#754d2b' },
        // Expanded West Moab, West-of-500W, NW Bench & SW Huntridge neighborhood walkers!
        { x1: -145, y1: 720, x2: 155, y2: 720, speed: 12, phase: 0.7, shirt: '#2a9d8f', dog: '#d49a62' },
        { x1: -415, y1: 848, x2: -200, y2: 848, speed: 12, phase: 2.4, shirt: '#f0b429', hat: '#5c311b' },
        { x1: -512, y1: 660, x2: -512, y2: 1440, speed: 13, phase: 1.2, shirt: '#4d8a4b', backpack: '#3b6ea5' },
        { x1: -140, y1: 354, x2: 240, y2: 354, speed: 12, phase: 3.3, shirt: '#e76f51', dog: '#a86b3e' },
        { x1: 488, y1: 2342, x2: 752, y2: 2608, speed: 11, phase: 0.9, shirt: '#3b6ea5', dog: '#e8c48e' },
        { x1: 460, y1: 1904, x2: 840, y2: 1904, speed: 12, phase: 4.7, shirt: '#6a4c93', hat: '#f2e0c4' },
        { x1: 1320, y1: 2320, x2: 1620, y2: 2320, speed: 13, phase: 2.0, shirt: '#2a9d8f', hair: '#4a2c18' },
        { x1: 1664, y1: 1260, x2: 1664, y2: 1960, speed: 14, phase: 0.5, shirt: '#e76f51', backpack: '#354f6b' },
        { x1: 1140, y1: 2576, x2: 1280, y2: 2576, speed: 11, phase: 3.0, shirt: '#f0b429', hair: '#3b2416' },
        // Expanded East Moab neighborhood dog walkers & strollers (500 E, Tusher St, Walker St & Locust Ln!)
        { x1: 1712, y1: 1532, x2: 2080, y2: 1532, speed: 13, phase: 0.4, shirt: '#2f8f9d', dog: '#d49a62' },
        { x1: 1712, y1: 2192, x2: 2260, y2: 2192, speed: 12, phase: 1.8, shirt: '#4d8a4b', hat: '#f2e0c4' },
        { x1: 1968, y1: 1240, x2: 1968, y2: 2160, speed: 13, phase: 2.9, shirt: '#e06a41', backpack: '#4d8a4b' },
        { x1: 2080, y1: 1620, x2: 2080, y2: 2350, speed: 12, phase: 0.7, shirt: '#6a4c93', dog: '#a86b3e' },
        // Hospital Care Campus, Spanish Valley, West Moab hikers (-640px west!) & Ken's Lake / Faux Falls visitors!
        { x1: -160, y1: 1264, x2: -40, y2: 1264, speed: 10, phase: 1.1, shirt: '#2d689c', hair: '#3b2416' },
        ...(() => {
          const sv = ns.SPANISH_VALLEY_ROADS;
          const stSeg = sv && sv.spanishTrailSeg && sv.spanishTrailSeg.length >= 2
            ? sv.spanishTrailSeg
            : [[1465, 3360], [1645, 3325]];
          const svP = sv && sv.svDrivePath && sv.svDrivePath.length >= 4
            ? sv.svDrivePath
            : [[1540, 3080], [1600, 3340]];
          const midA = svP[Math.min(svP.length - 1, 1)];
          const midB = svP[Math.min(svP.length - 1, 3)];
          return [
            { x1: stSeg[0][0], y1: stSeg[0][1] - 10, x2: stSeg[1][0], y2: stSeg[1][1] - 10, speed: 12, phase: 0.4, shirt: '#b84222', hat: '#d9b478' },
            { x1: midA[0] + 10, y1: midA[1], x2: midB[0] + 10, y2: midB[1], speed: 13, phase: 2.2, shirt: '#4d8a4b', dog: '#a86b3e' },
          ];
        })(),
        { x1: -816, y1: 2498, x2: -712, y2: 2576, speed: 8, phase: 0.6, shirt: '#2a9d8f', hat: '#f5e2ba', backpack: '#e06a41' },
        { x1: -1140, y1: 1810, x2: -1205, y2: 1732, speed: 9, phase: 1.8, shirt: '#d9483b', hat: '#e9c46a', backpack: '#3b6ea5' },
        { x1: 3810, y1: 5398, x2: 3955, y2: 5372, speed: 10, phase: 0.9, shirt: '#f0b429', hat: '#5c311b', backpack: '#4d8a4b' },
        // Hidden Valley Trail hikers climbing the switchbacks & exploring the hanging canyon!
        { x1: 1915, y1: 3700, x2: 1645, y2: 3560, speed: 9, phase: 0.3, shirt: '#e06a41', hat: '#f5e2ba', backpack: '#2a9d8f' },
        { x1: 1480, y1: 3525, x2: 880, y2: 3160, speed: 11, phase: 1.9, shirt: '#3b6ea5', hat: '#e9c46a', backpack: '#d9483b' },
        // Extra lively downtown strollers along Main St & Center St!
        { x1: 924, y1: 1220, x2: 924, y2: 1840, speed: 15, phase: 0.5, shirt: '#e63946', hat: '#fff4d6' },
        { x1: 994, y1: 1480, x2: 994, y2: 2040, speed: 14, phase: 2.1, shirt: '#2f8f9d', backpack: '#f0b429' },
        { x1: 1012, y1: 1532, x2: 1465, y2: 1532, speed: 13, phase: 1.4, shirt: '#4d8a4b', dog: '#c98842' },
        { x1: 585, y1: 1390, x2: 735, y2: 1390, speed: 8, phase: 0.8, shirt: '#f0b429', hair: '#3b2416' },
      ].map((p) => ({ ...p, x1: p.x1 + OX, x2: p.x2 + OX, y1: p.y1 + OY, y2: p.y2 + OY }));

      // Arches National Park backpackers & hikers along EVERY iconic NPS trail!
      const archesHikers = [
        { x1: 888, y1: 1300, x2: 868, y2: 1226, speed: 10, phase: 0.4, shirt: '#2a9d8f', hat: '#e9c46a', backpack: '#d9483b' },
        { x1: 1166, y1: 794, x2: 1218, y2: 794, speed: 8, phase: 1.5, shirt: '#f4a261', hat: '#fff0c2', backpack: '#264653' },
        { x1: 1595, y1: 560, x2: 1742, y2: 526, speed: 11, phase: 0.2, shirt: '#e06a41', hat: '#f5e2ba', backpack: '#3b6ea5' },
        { x1: 1625, y1: 564, x2: 1722, y2: 522, speed: 9, phase: 2.6, shirt: '#4d8a4b', hat: '#c99b5b', backpack: '#f0b429' },
        { x1: 1452, y1: 932, x2: 1538, y2: 902, speed: 9, phase: 1.1, shirt: '#3b6ea5', hat: '#fff0c2', backpack: '#e06a41' },
        { x1: 1356, y1: 842, x2: 1392, y2: 808, speed: 8, phase: 3.2, shirt: '#d9483b', hat: '#d9b478', backpack: '#2a9d8f' },
        { x1: 1146, y1: 476, x2: 1222, y2: 478, speed: 7, phase: 0.8, shirt: '#b84222', hat: '#f5e2ba', backpack: '#4d8a4b' },
        { x1: 942, y1: 254, x2: 868, y2: 214, speed: 10, phase: 0.9, shirt: '#f0b429', hat: '#5c311b', backpack: '#4d8a4b' },
        { x1: 854, y1: 208, x2: 726, y2: 150, speed: 9, phase: 2.1, shirt: '#6a4c93', hat: '#f2e0c4', backpack: '#e76f51' },
        { x1: 842, y1: 112, x2: 968, y2: 218, speed: 9, phase: 3.7, shirt: '#3b9ab0', hat: '#e9c46a', backpack: '#d9483b' },
        { x1: 1052, y1: 364, x2: 1078, y2: 292, speed: 9, phase: 1.7, shirt: '#e76f51', hat: '#e9c46a', backpack: '#3b9ab0' },
        { x1: 312, y1: 232, x2: 242, y2: 190, speed: 8, phase: 2.4, shirt: '#2f8f9d', hat: '#f5e2ba', backpack: '#e06a41' },
      ].map((p) => ({ ...p, x1: p.x1 + OX, x2: p.x2 + OX }));
      this.people = [...archesHikers, ...moabPeople];

      // Animated 16-Bit Moab Mountain Bikers (Sand Flats -> Slickrock Loop +640px east, Kane Creek -> Amasa Back, UT-128, Spanish Valley & Bar M Trails!)
      this.cyclists = [
        { path: [{ x: 2395, y: 2418 }, { x: 2452, y: 2436 }, { x: 2528, y: 2406 }, { x: 2562, y: 2312 }, { x: 2585, y: 2215 }, { x: 2658, y: 2145 }, { x: 2755, y: 2114 }], speed: 0.068, phase: 0.1, shirt: '#e63946', helmet: '#ffd166', bike: '#f0b429' },
        { path: [{ x: 2835, y: 1970 }, { x: 2925, y: 1855 }, { x: 3055, y: 1740 }, { x: 3158, y: 1555 }, { x: 3185, y: 1335 }, { x: 3112, y: 1195 }, { x: 3008, y: 1415 }, { x: 2915, y: 1655 }, { x: 2835, y: 1970 }], speed: 0.042, phase: 0.25, shirt: '#2a9d8f', helmet: '#fffaf0', bike: '#e76f51' },
        { path: [{ x: 2788, y: 2055 }, { x: 2835, y: 1970 }, { x: 2905, y: 1995 }, { x: 2865, y: 2065 }, { x: 2788, y: 2055 }], speed: 0.075, phase: 0.6, shirt: '#ffd166', helmet: '#264653', bike: '#4cc9f0' },
        { path: [{ x: 1085, y: 2635 }, { x: 760, y: 2475 }, { x: 265, y: 2245 }, { x: -176, y: 2240 }, { x: -630, y: 2270 }, { x: -755, y: 2350 }, { x: -895, y: 2535 }, { x: -995, y: 2750 }, { x: -1058, y: 2908 }, { x: -1108, y: 2982 }], speed: 0.048, phase: 0.25, shirt: '#f4a261', helmet: '#264653', bike: '#4cc9f0' },
        { path: [{ x: 580, y: 236 }, { x: 860, y: 185 }, { x: 1260, y: 152 }, { x: 1850, y: 124 }, { x: 2815, y: 108 }], speed: 0.046, phase: 0.72, shirt: '#3b6ea5', helmet: '#f0b429', bike: '#e63946' },
        {
          path: ((ns.SPANISH_VALLEY_ROADS && ns.SPANISH_VALLEY_ROADS.svDrivePath) || [
            [1540, 2980], [1585, 3175], [1635, 3395], [1685, 3615], [1625, 3795], [1565, 3900],
          ]).map(([x, y]) => ({ x, y })),
          speed: 0.056, phase: 0.4, shirt: '#e06a41', helmet: '#fffaf0', bike: '#2a9d8f',
        },
        // Pipe Dream Trail technical mountain bikers riding along the western Moab Rim cliff base behind SW Moab!
        { path: [{ x: 1931, y: 3708 }, { x: 1560, y: 3410 }, { x: 1380, y: 3260 }, { x: 960, y: 2920 }, { x: 525, y: 2565 }, { x: 265, y: 2268 }], speed: 0.056, phase: 0.15, shirt: '#d93848', helmet: '#ffd166', bike: '#f0b429' },
        { path: [{ x: 265, y: 2268 }, { x: 525, y: 2565 }, { x: 960, y: 2920 }, { x: 1380, y: 3260 }, { x: 1560, y: 3410 }, { x: 1931, y: 3708 }], speed: 0.052, phase: 0.65, shirt: '#2a9d8f', helmet: '#fffaf0', bike: '#4cc9f0' },
      ].map((c) => ({ ...c, path: c.path.map((pt) => ({ x: pt.x + OX, y: pt.y + OY })) }));
      // Bar M / Moab Brands Singletrack Mountain Bikers (cleanly on the east-side loops!)
      this.cyclists.push(
        { path: [{ x: -284 + OX, y: 594 }, { x: -232 + OX, y: 545 }, { x: -165 + OX, y: 492 }, { x: -252 + OX, y: 472 }, { x: -322 + OX, y: 522 }, { x: -284 + OX, y: 594 }], speed: 0.072, phase: 0.2, shirt: '#e63946', helmet: '#fffaf0', bike: '#ffd166' },
        { path: [{ x: -284 + OX, y: 594 }, { x: -188 + OX, y: 614 }, { x: -102 + OX, y: 668 }, { x: -62 + OX, y: 745 }, { x: -145 + OX, y: 742 }, { x: -222 + OX, y: 678 }, { x: -284 + OX, y: 594 }], speed: 0.064, phase: 0.7, shirt: '#3b9ab0', helmet: '#f0b429', bike: '#e76f51' }
      );

      // Tiny 16-bit Moab Jeeps & camper vans cruising Main Street (US-191 — centered in cols 53 & 55 asphalt lanes!)
      this.cruisers = [
        { y: 740 + OY, dir: 1, speed: 34, laneX: 944 + OX, color: '#d9483b' },
        { y: 1640 + OY, dir: -1, speed: 30, laneX: 976 + OX, color: '#f0b429' },
        { y: 2140 + OY, dir: 1, speed: 28, laneX: 944 + OX, color: '#3b9ab0' },
        { y: 1180 + OY, dir: -1, speed: 32, laneX: 976 + OX, color: '#58a346' },
      ];
      // Scenic park tour Jeeps & camper vans gliding along Arches Scenic Drive!
      this.archesScenicPath = [
        { x: 646, y: 1384 }, { x: 718, y: 1372 }, { x: 770, y: 1396 }, { x: 828, y: 1365 },
        { x: 788, y: 1335 }, { x: 890, y: 1314 }, { x: 886, y: 1228 }, { x: 955, y: 1105 },
        { x: 1035, y: 965 }, { x: 1191, y: 794 }, { x: 1288, y: 679 }, { x: 1416, y: 614 },
        { x: 1168, y: 516 }, { x: 1052, y: 368 }, { x: 942, y: 318 }, { x: 946, y: 258 },
      ].map((pt) => ({ x: pt.x + OX, y: pt.y }));
      this.archesTourCars = [
        { speed: 0.022, phase: 0.12, color: '#e63946' },
        { speed: 0.019, phase: 0.65, color: '#f4a261' },
        { speed: 0.021, phase: 1.32, color: '#2a9d8f' },
      ];
      // Friendly local vehicles cruising along real UGRC Spanish Valley Dr!
      this.svDrivePath = ((ns.SPANISH_VALLEY_ROADS && ns.SPANISH_VALLEY_ROADS.svDrivePath) || [
        [1540, 2980], [1585, 3175], [1635, 3395], [1685, 3615], [1625, 3795], [1565, 3900],
      ]).map(([x, y]) => ({ x: x + OX, y: y + OY }));
      this.svDriveCars = [
        { speed: 0.032, phase: 0.15, color: '#3b9ab0' },
        { speed: 0.028, phase: 1.12, color: '#e9c46a' },
      ];
      // Animated 16-Bit 4x4 Moab Jeeps & UTVs crawling across Hell's Revenge & Fins & Things slickrock loops (+640px east!)
      this.hellsRevengePath = [
        { x: 2700, y: 2052 }, { x: 2645, y: 1935 }, { x: 2655, y: 1745 }, { x: 2692, y: 1525 },
        { x: 2728, y: 1295 }, { x: 2765, y: 1075 }, { x: 2815, y: 972 }, { x: 2935, y: 992 },
        { x: 3052, y: 1125 }, { x: 3008, y: 1320 }, { x: 2958, y: 1520 }, { x: 2872, y: 1735 },
        { x: 2785, y: 1925 }, { x: 2700, y: 2052 },
      ].map((pt) => ({ x: pt.x + OX, y: pt.y + OY }));
      this.finsPath = [
        { x: 3015, y: 2092 }, { x: 3065, y: 1975 }, { x: 3185, y: 1905 },
        { x: 3235, y: 2015 }, { x: 3145, y: 2085 }, { x: 3015, y: 2092 },
      ].map((pt) => ({ x: pt.x + OX, y: pt.y + OY }));
      this.hellsRevengeJeeps = [
        { path: this.hellsRevengePath, speed: 0.026, phase: 0.08, color: '#e63946' },
        { path: this.hellsRevengePath, speed: 0.024, phase: 0.56, color: '#f0b429' },
        { path: this.finsPath, speed: 0.036, phase: 0.25, color: '#2a9d8f' },
      ];

      // 2 Loud Neon Side-by-Side UTVs patrolling S Mill Creek Dr -> Sand Flats Rd (+640px east) & Kane Creek Blvd ("110dB!" UTV Noise Controversy!)
      this.loudUtvs = [
        {
          path: [
            { x: 1680 + OX, y: 2395 + OY }, { x: 1845 + OX, y: 2448 + OY },
            { x: 2040 + OX, y: 2446 + OY }, { x: 2245 + OX, y: 2436 + OY },
            { x: 2384 + OX, y: 2384 + OY }, { x: 2528 + OX, y: 2406 + OY },
            { x: 2562 + OX, y: 2312 + OY }, { x: 2585 + OX, y: 2215 + OY },
            { x: 2658 + OX, y: 2145 + OY }, { x: 2755 + OX, y: 2114 + OY },
            { x: 2925 + OX, y: 2116 + OY },
          ],
          speed: 0.036, phase: 0.22, color: '#66ff33',
        },
        {
          path: [
            { x: 1125 + OX, y: 2655 + OY }, { x: 960 + OX, y: 2575 + OY },
            { x: 760 + OX, y: 2475 + OY }, { x: 515 + OX, y: 2340 + OY },
            { x: 265 + OX, y: 2245 + OY }, { x: -176 + OX, y: 2240 + OY },
            { x: -630 + OX, y: 2270 + OY }, { x: -755 + OX, y: 2350 + OY },
            { x: -895 + OX, y: 2535 + OY }, { x: -995 + OX, y: 2750 + OY }, { x: -1058 + OX, y: 2908 + OY },
          ],
          speed: 0.030, phase: 0.72, color: '#ff661a',
        },
      ];

      // Stardew Valley-style fluttering butterflies across parks, gardens, wetlands, Moonflower, Ken's Lake & Arches!
      this.butterflies = [
        { cx: 258 + OX, cy: 635 + OY, rx: 32, ry: 22, color: '#ffd166', phase: 0.2 },
        { cx: 292 + OX, cy: 665 + OY, rx: 28, ry: 18, color: '#ff8fab', phase: 1.8 },
        { cx: 655 + OX, cy: 1365 + OY, rx: 40, ry: 26, color: '#72efdd', phase: 3.1 },
        { cx: -555 + OX, cy: 620 + OY, rx: 32, ry: 24, color: '#ffd166', phase: 0.9 },
        { cx: 1725 + OX, cy: 2580 + OY, rx: 28, ry: 20, color: '#ff9f1c', phase: 2.4 },
        { cx: 1445 + OX, cy: 2545 + OY, rx: 34, ry: 22, color: '#72efdd', phase: 4.0 },
        { cx: 1205 + OX, cy: 3380 + OY, rx: 42, ry: 26, color: '#ffd166', phase: 1.5 },
        { cx: 1455 + OX, cy: 705 + OY, rx: 30, ry: 20, color: '#ff8fab', phase: 3.7 },
        { cx: 635 + OX, cy: 185 + OY, rx: 34, ry: 18, color: '#72efdd', phase: 2.9 },
        { cx: -760 + OX, cy: 2540 + OY, rx: 22, ry: 14, color: '#72efdd', phase: 1.1 },
        { cx: 3780 + OX, cy: 5555 + OY, rx: 44, ry: 24, color: '#ffd166', phase: 2.2 },
        { cx: 1035 + OX, cy: 350, rx: 34, ry: 22, color: '#ffd166', phase: 0.7 },
        { cx: 1555 + OX, cy: 585, rx: 32, ry: 22, color: '#ff9f1c', phase: 2.1 },
      ];

      // Dynamically bind chimney smoke, cafe steam, waving flags, patio string lights & animated pool/waterfalls directly to real spots!
      this.spotById = new Map(this.spots.map((sp) => [sp.id, sp]));
      const steamIds = [
        ['spitfire-smokehouse', 14, -44, 'smoke'],
        ['the-blu-pig', 14, -44, 'smoke'],
        ['desert-smoke-bbq', -42, -18, 'smoke'],
        ['big-dons-pizza', -26, -34, 'smoke'],
        ['broken-oar', 13, -40, 'smoke'],
        ['antica-forma', 12, -38, 'steam'],
        ['moab-coffee-roasters', 10, -34, 'steam'],
        ['eklecticafe', -33, 6, 'steam'], // rising right out of the giant mosaic coffee mug!
        ['wicked-brew', 0, -24, 'steam'],
        ['love-muffin-cafe', 10, -34, 'steam'],
        ['red-rock-bakery', 10, -36, 'steam'],
        ['bonjour-bakery', 10, -34, 'steam'],
      ];
      this.smokeSources = steamIds
        .map(([id, ox, oy, kind]) => {
          const sp = this.spotById.get(id);
          return sp ? { x: sp.x + ox, y: sp.y + oy, kind } : null;
        })
        .filter(Boolean);

      this.flagSources = [
        ['grand-county-courthouse', 48, -32, 'us'],
        ['moab-city-hall', 45, -28, 'jeep'],
        ['moab-museum', 46, -24, 'utah'],
        ['moab-post-office', 45, -22, 'us'],
        ['moab-golf-club', 18, -24, 'golf'],
      ]
        .map(([id, ox, oy, style]) => {
          const sp = this.spotById.get(id);
          return sp ? { x: sp.x + ox, y: sp.y + oy, style } : null;
        })
        .filter(Boolean);

      this.patioLightSpots = [
        'moab-brewery', 'the-spoke-on-center', 'zax-restaurant', 'trailhead-public-house',
        'desert-bistro', 'pasta-jays', 'miguels-baja-grill', 'moab-diner', 'the-blu-pig', 'sunset-grill',
      ]
        .map((id) => this.spotById.get(id))
        .filter(Boolean);
      this.neonLightSpots = [
        { id: 'moab-diner',          cr: 1.00, cg: 0.36, cb: 0.36 },
        { id: 'moab-brewery',        cr: 1.00, cg: 0.78, cb: 0.30 },
        { id: 'zax-restaurant',      cr: 1.00, cg: 0.76, cb: 0.34 },
        { id: 'the-blu-pig',         cr: 0.36, cg: 0.84, cb: 1.00 },
        { id: 'spitfire-smokehouse', cr: 1.00, cg: 0.46, cb: 0.32 },
        { id: 'moab-grill',          cr: 0.32, cg: 0.88, cb: 0.82 },
        { id: 'pasta-jays',          cr: 1.00, cg: 0.80, cb: 0.42 },
      ]
        .map((cfg) => {
          const sp = this.spotById.get(cfg.id);
          return sp ? { ...cfg, spot: sp } : null;
        })
        .filter(Boolean);
      this.campfireCoords = [
        [2878 + OX, 2158 + OY], // Sand Flats Camp Loop A
        [2972 + OX, 2162 + OY], // Sand Flats Camp Loop D
        [3758 + OX, 5366 + OY], // Ken's Lake BLM Campground
        [3175 + OX, 146 + OY],  // Big Bend Riverside Campground
        [1062 + OX, 238],       // Devils Garden Campground (Arches NP!)
        [-318 + OX, 2665 + OY], // Kane Creek Riverside Camp!
      ];
      this.stars = Array.from({ length: 85 }, (_, i) => ({
        x: Math.floor(S.hash2(i, 11) * ns.WORLD.width),
        y: Math.floor(S.hash2(i, 29) * 340),
        phase: S.hash2(i, 47) * Math.PI * 2,
      }));

      this._resize();
      this._bindEvents();
      this.lastFrame = performance.now();
      this._loop = this._loop.bind(this);
      requestAnimationFrame(this._loop);
    }

    _resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.getBoundingClientRect();
      this.viewW = Math.max(300, rect.width);
      this.viewH = Math.max(300, rect.height);
      this.canvas.width = Math.round(this.viewW * dpr);
      this.canvas.height = Math.round(this.viewH * dpr);
      this.dpr = dpr;
    }

    worldToScreen(wx, wy) {
      return {
        x: (wx - this.cam.x) * this.cam.zoom + this.viewW / 2,
        y: (wy - this.cam.y) * this.cam.zoom + this.viewH / 2,
      };
    }

    screenToWorld(sx, sy) {
      return {
        x: (sx - this.viewW / 2) / this.cam.zoom + this.cam.x,
        y: (sy - this.viewH / 2) / this.cam.zoom + this.cam.y,
      };
    }

    clampCamera(c) {
      c.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, c.zoom));
      const halfW = (this.viewW || 1280) / (2 * c.zoom);
      const halfH = (this.viewH || 720) / (2 * c.zoom);
      const padX = Math.min(80, 36 / c.zoom);
      const padY = Math.min(110, 56 / c.zoom);
      if (halfW * 2 >= ns.WORLD.width) {
        c.x = ns.WORLD.width / 2;
      } else {
        c.x = Math.max(halfW - padX, Math.min(ns.WORLD.width - halfW + padX, c.x));
      }
      if (halfH * 2 >= ns.WORLD.height) {
        c.y = ns.WORLD.height / 2;
      } else {
        c.y = Math.max(halfH - padY, Math.min(ns.WORLD.height - halfH + padY, c.y));
      }
    }

    flyTo(x, y, zoom) {
      this.vel.x = 0;
      this.vel.y = 0;
      this.targetCam.x = x;
      this.targetCam.y = y;
      if (typeof zoom === 'number') this.targetCam.zoom = zoom;
      this.clampCamera(this.targetCam);
      this.hoveredSpot = null;
      if (this.callbacks.onHover) this.callbacks.onHover(null, 0, 0);
    }

    zoomBy(factor, anchorSx, anchorSy) {
      this.vel.x = 0;
      this.vel.y = 0;
      const sx = typeof anchorSx === 'number' ? anchorSx : this.viewW / 2;
      const sy = typeof anchorSy === 'number' ? anchorSy : this.viewH / 2;
      const before = this.screenToWorld(sx, sy);
      const nextZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.targetCam.zoom * factor));
      this.targetCam.zoom = nextZoom;
      this.targetCam.x = before.x - (sx - this.viewW / 2) / nextZoom;
      this.targetCam.y = before.y - (sy - this.viewH / 2) / nextZoom;
      this.clampCamera(this.targetCam);
      this.hoveredSpot = null;
      if (this.callbacks.onHover) this.callbacks.onHover(null, 0, 0);
    }

    setFilterState(matchingIds, hasActiveFilter) {
      this.matchingIds = matchingIds;
      this.hasActiveFilter = hasActiveFilter;
    }

    setFavorites(favoriteIds) {
      this.favoriteIds = favoriteIds;
    }

    setTimeOfDay(time) {
      this.timeOfDay = time;
    }

    setHd2dEnabled(enabled) {
      this.hd2dEnabled = Boolean(enabled);
      if (this.hd2d) this.hd2d.enabled = this.hd2dEnabled;
    }

    setWeatherState(weather) {
      if (!weather) return;
      this.weather = { ...this.weather, ...weather };
    }

    setShowGeology(enabled) {
      this.showGeology = Boolean(enabled);
      if (!this.showGeology && this.callbacks.onGeologyHover) {
        this._lastGeoCode = null;
        this.callbacks.onGeologyHover(null, 0, 0);
      }
    }

    setSelectedSpot(id) {
      this.selectedSpotId = id;
    }

    setSelectedBird(id) {
      this.selectedBirdId = id;
    }

    setBirdLayerState(enabled, filteredBirds) {
      this.birdLayerEnabled = Boolean(enabled);
      this.filteredBirds = Array.isArray(filteredBirds) ? filteredBirds : [];
      this.lastBirdClusterBucket = -1;
      if (!this.birdLayerEnabled) {
        this.birdClusters = [];
        this.dynamicFlockBirds = [];
        this.hoveredBirdCluster = null;
        return;
      }
      this._syncBirdClustersAndFlocks(true);
    }

    _getBirdClusterBucket(zoom) {
      if (zoom < 0.65) return 0;
      if (zoom < 1.15) return 1;
      return 2;
    }

    _buildClustersForRadius(birds, radius) {
      const clusters = [];
      for (const b of birds) {
        let best = null;
        let bestDist = radius;
        for (const cl of clusters) {
          const d = Math.hypot(b.x - cl.x, b.y - cl.y);
          if (d <= bestDist) {
            bestDist = d;
            best = cl;
          }
        }
        if (best) {
          best.items.push(b);
          const n = best.items.length;
          best.x = ((best.x * (n - 1)) + b.x) / n;
          best.y = ((best.y * (n - 1)) + b.y) / n;
        } else {
          clusters.push({
            id: `bcl_${b.id}`,
            x: b.x,
            y: b.y,
            items: [b],
            spread: 0,
            dominantGuild: b.guild || 'songbird',
            guildCounts: {},
            zone: b.zone || 'Moab Valley',
          });
        }
      }
      for (const cl of clusters) {
        let maxD = 0;
        const gCounts = {};
        const zCounts = {};
        for (const item of cl.items) {
          const d = Math.hypot(item.x - cl.x, item.y - cl.y);
          if (d > maxD) maxD = d;
          const gk = item.guild || 'songbird';
          gCounts[gk] = (gCounts[gk] || 0) + 1;
          const zk = item.zone || 'Moab Valley';
          zCounts[zk] = (zCounts[zk] || 0) + 1;
        }
        cl.spread = maxD;
        cl.guildCounts = gCounts;
        cl.dominantGuild = Object.entries(gCounts).sort((a, b) => b[1] - a[1])[0][0];
        cl.zone = Object.entries(zCounts).sort((a, b) => b[1] - a[1])[0][0];
      }
      return clusters;
    }

    _syncBirdClustersAndFlocks(rebuildFlocks) {
      const bucket = this._getBirdClusterBucket(this.cam.zoom);
      const radius = bucket === 0 ? 145 : bucket === 1 ? 66 : 26;
      this.lastBirdClusterBucket = bucket;
      this.birdClusters = this._buildClustersForRadius(this.filteredBirds, radius);

      if (!rebuildFlocks) return;

      // Spawn guild-matched animated flying bird flocks over high-density hotspots (count >= 3, max 18 birds)!
      const hotspots = this._buildClustersForRadius(this.filteredBirds, 86)
        .filter((cl) => cl.items.length >= 3)
        .sort((a, b) => b.items.length - a.items.length);

      const flock = [];
      const MAX_FLOCK = 18;
      for (const hs of hotspots) {
        if (flock.length >= MAX_FLOCK) break;
        const want = Math.min(4, Math.max(2, Math.floor(hs.items.length / 4) + 2));
        const guildsPresent = Object.entries(hs.guildCounts)
          .sort((a, b) => b[1] - a[1])
          .map(([k]) => k);
        for (let i = 0; i < want && flock.length < MAX_FLOCK; i++) {
          const g = guildsPresent[i % guildsPresent.length] || hs.dominantGuild;
          const dir = (i % 2 === 0 ? 1 : -1);
          const seed = S.hash2(Math.round(hs.x) + i * 17, Math.round(hs.y) + i * 29);
          const rx = 28 + (i * 11) + seed * 14;
          const ry = 18 + (i * 7) + seed * 10;
          const phase = (i / want) * Math.PI * 2 + seed * 2;
          flock.push({
            guild: g,
            mode: 'circle',
            cx: hs.x,
            cy: hs.y - 16,
            rx,
            ry,
            speed: dir * (0.58 + seed * 0.34),
            phase,
            x: hs.x + Math.cos(phase) * rx,
            y: hs.y - 16 + Math.sin(phase) * ry,
          });
        }
      }
      this.dynamicFlockBirds = flock;
    }

    _hitTestBird(sx, sy, isTouch) {
      if (!this.birdLayerEnabled || !this.birdClusters.length) return null;
      const w = this.screenToWorld(sx, sy);
      const hitRadius = (isTouch ? 30 : 24) + (isTouch ? Math.max(8, 12 / Math.max(0.45, this.cam.zoom)) : 0);
      let best = null;
      let bestDist = hitRadius;
      for (const cl of this.birdClusters) {
        const pts = cl.livePoints && cl.livePoints.length ? cl.livePoints : [{ x: cl.x, y: cl.y }];
        for (const pt of pts) {
          const d = Math.hypot(w.x - pt.x, w.y - pt.y);
          if (d <= bestDist) {
            bestDist = d;
            best = cl;
          }
        }
        // Also allow clicking the small flock count pill directly underneath clusters
        if (cl.items.length > 1) {
          const dc = Math.hypot(w.x - cl.x, w.y - (cl.y + 18));
          if (dc <= hitRadius * 0.85 && dc < bestDist) {
            bestDist = dc;
            best = cl;
          }
        }
      }
      return best;
    }

    _hitTest(sx, sy, isTouch) {
      const w = this.screenToWorld(sx, sy);
      // Generous finger-friendly padding on touch screens (scales cleanly when zoomed out!)
      const touchPad = isTouch ? Math.max(14, 18 / Math.max(0.45, this.cam.zoom)) : 0;
      const sorted = [...this.spots].sort((a, b) => b.y - a.y);
      let bestSpot = null;
      let bestDist = Infinity;
      for (const spot of sorted) {
        const hw = (spot.type === 'food-truck' ? 35 : 40) + touchPad;
        const top = (spot.type === 'food-truck' ? 38 : 48) + touchPad;
        const bottom = 26 + touchPad;
        if (
          w.x >= spot.x - hw &&
          w.x <= spot.x + hw &&
          w.y >= spot.y - top &&
          w.y <= spot.y + bottom
        ) {
          if (!isTouch) return spot;
          const d = Math.hypot(w.x - spot.x, w.y - (spot.y - 8));
          if (d < bestDist) {
            bestDist = d;
            bestSpot = spot;
          }
        }
      }
      return bestSpot;
    }

    _startPinch() {
      const pts = Array.from(this.activePointers.values());
      if (pts.length < 2) return;
      const [p1, p2] = pts;
      const rect = this.canvas.getBoundingClientRect();
      const midSx = (p1.x + p2.x) / 2 - rect.left;
      const midSy = (p1.y + p2.y) / 2 - rect.top;
      this.isPinching = true;
      this.isDragging = false;
      this.dragMoved = true;
      this.vel.x = 0;
      this.vel.y = 0;
      this.pinchStartDist = Math.max(10, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      this.pinchStartZoom = this.cam.zoom;
      this.pinchWorldAnchor = this.screenToWorld(midSx, midSy);
      if (this.callbacks.onHover) this.callbacks.onHover(null, 0, 0);
    }

    _bindEvents() {
      window.addEventListener('resize', () => this._resize());
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', () => this._resize());
      }

      // Prevent Safari native gesture zoom from fighting our canvas pinch-to-zoom
      ['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
        this.canvas.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
      });

      this.canvas.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        this.vel.x = 0;
        this.vel.y = 0;
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {
          // ignore if capture unavailable
        }

        if (this.activePointers.size >= 2) {
          this._startPinch();
          return;
        }

        this.isPinching = false;
        this.isDragging = true;
        this.dragMoved = false;
        this.dragPointerId = e.pointerId;
        this.dragStart = { x: e.clientX, y: e.clientY };
        this.camStart = { x: this.cam.x, y: this.cam.y };
        this.lastMovePos = { x: e.clientX, y: e.clientY };
        this.lastMoveTime = performance.now();
      });

      this.canvas.addEventListener('pointermove', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;

        if (this.activePointers.has(e.pointerId)) {
          this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
        }

        // Two-finger pinch-to-zoom + simultaneous pan anchored cleanly at midpoint!
        if (this.isPinching && this.activePointers.size >= 2) {
          const [p1, p2] = Array.from(this.activePointers.values());
          const dist = Math.max(10, Math.hypot(p2.x - p1.x, p2.y - p1.y));
          const midSx = (p1.x + p2.x) / 2 - rect.left;
          const midSy = (p1.y + p2.y) / 2 - rect.top;
          const nextZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.pinchStartZoom * (dist / this.pinchStartDist)));
          const nextX = this.pinchWorldAnchor.x - (midSx - this.viewW / 2) / nextZoom;
          const nextY = this.pinchWorldAnchor.y - (midSy - this.viewH / 2) / nextZoom;
          this.cam.zoom = nextZoom;
          this.targetCam.zoom = nextZoom;
          this.cam.x = nextX;
          this.cam.y = nextY;
          this.targetCam.x = nextX;
          this.targetCam.y = nextY;
          this.clampCamera(this.cam);
          this.clampCamera(this.targetCam);
          if (this.callbacks.onZoomChange) this.callbacks.onZoomChange(this.cam.zoom);
          return;
        }

        // Single-finger or mouse pan
        if (this.isDragging && e.pointerId === this.dragPointerId) {
          const dx = e.clientX - this.dragStart.x;
          const dy = e.clientY - this.dragStart.y;
          const threshold = e.pointerType === 'touch' ? 12 : 5;
          if (Math.hypot(dx, dy) > threshold) this.dragMoved = true;

          if (this.dragMoved) {
            const now = performance.now();
            const dtMs = Math.max(8, now - this.lastMoveTime);
            const stepDx = e.clientX - this.lastMovePos.x;
            const stepDy = e.clientY - this.lastMovePos.y;
            if (e.pointerType === 'touch') {
              // Track smooth touch flick velocity (world px / sec) for silky Apple/Google-Maps inertia!
              const instVx = (-stepDx / this.cam.zoom) / (dtMs / 1000);
              const instVy = (-stepDy / this.cam.zoom) / (dtMs / 1000);
              this.vel.x = this.vel.x * 0.45 + instVx * 0.55;
              this.vel.y = this.vel.y * 0.45 + instVy * 0.55;
            }
            this.lastMovePos = { x: e.clientX, y: e.clientY };
            this.lastMoveTime = now;

            const nx = this.camStart.x - dx / this.cam.zoom;
            const ny = this.camStart.y - dy / this.cam.zoom;
            this.cam.x = nx;
            this.cam.y = ny;
            this.targetCam.x = nx;
            this.targetCam.y = ny;
            this.clampCamera(this.cam);
            this.clampCamera(this.targetCam);
            if (this.callbacks.onHover) this.callbacks.onHover(null, 0, 0);
          }
          return;
        }

        // Skip hover tooltips for touch pointers (prevents stuck tooltips on phones!)
        if (e.pointerType === 'touch') return;

        // Check Bird Sightings Layer pins/clusters first when enabled
        const birdHit = this._hitTestBird(sx, sy, false);
        if (birdHit) {
          const prevBId = this.hoveredBirdCluster ? this.hoveredBirdCluster.id : null;
          if (birdHit.id !== prevBId && ns.sfx) ns.sfx.playHover();
          this.hoveredBirdCluster = birdHit;
          this.hoveredSpot = null;
          this.canvas.classList.add('pointer');
          if (this.callbacks.onHoverBird) {
            const anchor = (birdHit.livePoints && birdHit.livePoints[0]) || birdHit;
            const pt = this.worldToScreen(anchor.x, anchor.y - 20);
            this.callbacks.onHoverBird(birdHit, pt.x, pt.y);
          }
          return;
        }
        if (this.hoveredBirdCluster) {
          this.hoveredBirdCluster = null;
        }

        const hit = this._hitTest(sx, sy, false);
        const prevId = this.hoveredSpot ? this.hoveredSpot.id : null;
        const nextId = hit ? hit.id : null;
        if (nextId && nextId !== prevId && ns.sfx) {
          ns.sfx.playHover();
        }
        this.hoveredSpot = hit;
        this.canvas.classList.toggle('pointer', Boolean(hit));
        if (this.callbacks.onHover) {
          if (hit) {
            const pt = this.worldToScreen(hit.x, hit.y - (hit.type === 'food-truck' ? 36 : 44));
            this.callbacks.onHover(hit, pt.x, pt.y);
          } else {
            this.callbacks.onHover(null, 0, 0);
          }
        }
        // Live USGS 3DEP Bare-Earth Elevation & Slope Readout + UGRC Rock-Formation Lookup!
        const wpHover = (this.callbacks.onElevationHover || (this.callbacks.onGeologyHover && this.showGeology))
          ? this.screenToWorld(sx, sy)
          : null;
        if (wpHover && this.callbacks.onElevationHover && ns.DemElevation) {
          this.callbacks.onElevationHover(ns.DemElevation.sampleSlope(wpHover.x, wpHover.y, 18));
        }
        if (this.callbacks.onGeologyHover) {
          if (this.showGeology && !hit && ns.UGRC_GEOLOGY && wpHover) {
            const unit = ns.UGRC_GEOLOGY.lookup(wpHover.x, wpHover.y);
            this.callbacks.onGeologyHover(unit, sx, sy);
          } else if (this.showGeology && hit) {
            this.callbacks.onGeologyHover(null, 0, 0);
          }
        }
      });

      const handlePointerEnd = (e, cancelled) => {
        const wasTouch = e.pointerType === 'touch';
        this.activePointers.delete(e.pointerId);
        try {
          if (this.canvas.hasPointerCapture(e.pointerId)) {
            this.canvas.releasePointerCapture(e.pointerId);
          }
        } catch {
          // ignore
        }

        // Smooth transition from 2-finger pinch back to 1-finger pan without jumping!
        if (this.isPinching) {
          if (this.activePointers.size === 1) {
            const [remId, remPt] = this.activePointers.entries().next().value;
            this.isPinching = false;
            this.isDragging = true;
            this.dragMoved = true;
            this.dragPointerId = remId;
            this.dragStart = { x: remPt.x, y: remPt.y };
            this.camStart = { x: this.cam.x, y: this.cam.y };
            this.lastMovePos = { x: remPt.x, y: remPt.y };
            this.lastMoveTime = performance.now();
          } else if (this.activePointers.size === 0) {
            this.isPinching = false;
            this.isDragging = false;
            this.dragPointerId = null;
          }
          return;
        }

        if (!this.isDragging || e.pointerId !== this.dragPointerId) return;
        this.isDragging = false;
        this.dragPointerId = null;

        if (cancelled) {
          this.vel.x = 0;
          this.vel.y = 0;
          return;
        }

        // Clear stale flick velocity if finger paused before lifting
        if (performance.now() - this.lastMoveTime > 90) {
          this.vel.x = 0;
          this.vel.y = 0;
        }

        if (!this.dragMoved) {
          this.vel.x = 0;
          this.vel.y = 0;
          const rect = this.canvas.getBoundingClientRect();
          const sx = e.clientX - rect.left;
          const sy = e.clientY - rect.top;

          // Check Bird Layer pins/clusters first when enabled
          const birdHit = this._hitTestBird(sx, sy, wasTouch);
          if (birdHit) {
            this.hoveredBirdCluster = null;
            if (this.callbacks.onHover) this.callbacks.onHover(null, 0, 0);
            if (birdHit.items.length > 1 && birdHit.spread > 32 && this.cam.zoom < 1.18) {
              // Smoothly fly in to burst apart a spread-out bird cluster!
              const nextZ = Math.min(1.28, Math.max(this.cam.zoom * 1.75, 0.84));
              this.flyTo(birdHit.x, birdHit.y, nextZ);
              if (ns.sfx) ns.sfx.playZoom(true);
            } else if (birdHit.items.length > 1 && this.callbacks.onSelectBirdCluster) {
              this.callbacks.onSelectBirdCluster(birdHit);
            } else if (birdHit.items.length === 1 && this.callbacks.onSelectBird) {
              this.callbacks.onSelectBird(birdHit.items[0]);
            }
            this.lastTapTime = 0;
            return;
          }

          const hit = this._hitTest(sx, sy, wasTouch);
          if (hit && this.callbacks.onSelectSpot) {
            this.hoveredSpot = null;
            if (this.callbacks.onHover) this.callbacks.onHover(null, 0, 0);
            this.callbacks.onSelectSpot(hit);
            this.lastTapTime = 0;
            return;
          }

          // Double-tap empty map area on touch devices to smoothly zoom in!
          if (wasTouch) {
            const now = performance.now();
            if (now - this.lastTapTime < 320 && Math.hypot(sx - this.lastTapPos.x, sy - this.lastTapPos.y) < 38) {
              this.zoomBy(1.45, sx, sy);
              if (ns.sfx) ns.sfx.playZoom(true);
              this.lastTapTime = 0;
            } else {
              this.lastTapTime = now;
              this.lastTapPos = { x: sx, y: sy };
            }
          }
        }
      };

      this.canvas.addEventListener('pointerup', (e) => handlePointerEnd(e, false));
      this.canvas.addEventListener('pointercancel', (e) => handlePointerEnd(e, true));

      this.canvas.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'touch') return;
        this.hoveredSpot = null;
        this.hoveredBirdCluster = null;
        this.canvas.classList.remove('pointer');
        if (this.callbacks.onHover) this.callbacks.onHover(null, 0, 0);
      });

      this.canvas.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          const rect = this.canvas.getBoundingClientRect();
          const sx = e.clientX - rect.left;
          const sy = e.clientY - rect.top;
          const factor = e.deltaY < 0 ? 1.15 : 0.87;
          this.zoomBy(factor, sx, sy);
        },
        { passive: false }
      );
    }

    _loop(now) {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;

      // Apply smooth kinetic inertia after touch flicks
      if (!this.isDragging && !this.isPinching && (Math.abs(this.vel.x) > 8 || Math.abs(this.vel.y) > 8)) {
        this.targetCam.x += this.vel.x * dt;
        this.targetCam.y += this.vel.y * dt;
        this.clampCamera(this.targetCam);
        this.cam.x = this.targetCam.x;
        this.cam.y = this.targetCam.y;
        const decay = Math.exp(-5.5 * dt);
        this.vel.x *= decay;
        this.vel.y *= decay;
      } else if (!this.isDragging && !this.isPinching) {
        this.vel.x = 0;
        this.vel.y = 0;
      }

      // Smooth camera interpolation
      const ease = 1 - Math.exp(-10 * dt);
      const prevZoom = this.cam.zoom;
      this.cam.x += (this.targetCam.x - this.cam.x) * ease;
      this.cam.y += (this.targetCam.y - this.cam.y) * ease;
      this.cam.zoom += (this.targetCam.zoom - this.cam.zoom) * ease;
      if (Math.abs(this.cam.zoom - prevZoom) > 0.002 && this.callbacks.onZoomChange) {
        this.callbacks.onZoomChange(this.cam.zoom);
      }
      if (this.birdLayerEnabled && this._getBirdClusterBucket(this.cam.zoom) !== this.lastBirdClusterBucket) {
        this._syncBirdClustersAndFlocks(false);
      }

      // Advance clouds (subtly modulated by live NWS Moab wind speed!), desert hawks, hotspot bird flocks & Main St Moab Jeeps
      const windMul = Math.max(0.7, Math.min(2.4, (this.weather.windMph || 6) / 8.0));
      for (const cl of this.clouds) {
        cl.x += cl.speed * windMul * dt;
        if (cl.x > ns.WORLD.width + 200) cl.x = -200;
      }
      this._fpsFrames += 1;
      if (now - this._fpsLast >= 500) {
        this.fps = Math.round((this._fpsFrames * 1000) / Math.max(1, now - this._fpsLast));
        this._fpsFrames = 0;
        this._fpsLast = now;
      }
      for (const b of this.birds) {
        if (b.mode === 'circle') {
          b.phase += b.speed * dt;
          b.x = b.cx + Math.cos(b.phase) * b.rx;
          b.y = b.cy + Math.sin(b.phase) * b.ry;
        } else {
          b.x += b.speed * dt;
          b.y += Math.sin(now * 0.0014 + b.phase) * 9 * dt;
          if (b.x > ns.WORLD.width + 80) b.x = -80;
        }
      }
      if (this.birdLayerEnabled) {
        for (const fb of this.dynamicFlockBirds) {
          fb.phase += fb.speed * dt;
          fb.x = fb.cx + Math.cos(fb.phase) * fb.rx;
          fb.y = fb.cy + Math.sin(fb.phase) * fb.ry;
        }
      }
      for (const car of this.cruisers) {
        car.y += car.dir * car.speed * dt;
        if (car.y > 2300 + this.oy) car.y = 580 + this.oy;
        if (car.y < 580 + this.oy) car.y = 2300 + this.oy;
      }

      this._render(now / 1000);
      requestAnimationFrame(this._loop);
    }

    _render(t) {
      const ctx = this.ctx;
      const preset = ns.TIME_PRESETS[this.timeOfDay] || ns.TIME_PRESETS.noon;
      const lightsOn = preset.lightsOn;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      // Outer canyon void background (hue-shifted deep royal plum matching Octopath II / Sea of Stars palette)
      ctx.fillStyle = this.timeOfDay === 'night' ? '#161026' : '#2b162d';
      ctx.fillRect(0, 0, this.viewW, this.viewH);

      // Apply camera transform
      ctx.translate(this.viewW / 2, this.viewH / 2);
      ctx.scale(this.cam.zoom, this.cam.zoom);
      ctx.translate(-this.cam.x, -this.cam.y);

      // 1. Pre-rendered Mobile-Safe 2-Tile Moab Valley + West Moab + Arches + Ken's Lake Pixel Terrain!
      const halfVisW = this.viewW / (2 * this.cam.zoom);
      const halfVisH = this.viewH / (2 * this.cam.zoom);
      const visLeft = this.cam.x - halfVisW - 140;
      const visRight = this.cam.x + halfVisW + 140;
      const visTop = this.cam.y - halfVisH - 140;
      const visBot = this.cam.y + halfVisH + 140;
      for (const tile of this.terrain.tiles) {
        if (tile.y + tile.h >= visTop && tile.y <= visBot) {
          ctx.drawImage(tile.canvas, 0, tile.y);
        }
      }

      // 1a. HD-2D WebGL Real-Time Shader Water Reflections & Caustic Shimmer (cleanly under rafts, sparkles & bridges!)
      const windFactor = Math.max(0.75, Math.min(2.2, (this.weather.windMph || 6) / 8.0));
      if (this.hd2d && this.hd2d.ready && this.hd2dEnabled && !this.showGeology) {
        const waterCanvas = this.hd2d.renderWater(this.cam, this.viewW, this.viewH, t, this.timeOfDay, windFactor);
        if (waterCanvas) {
          ctx.save();
          ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(waterCanvas, 0, 0, this.viewW, this.viewH);
          ctx.restore();
        }
      }

      // 1b. Optional Real UGRC Open SGID Moab Geologic Formations Overlay (Utah Geological Survey!)
      if (this.showGeology && this.geologyReady && this.geologyImg) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.globalAlpha = 0.88;
        ctx.drawImage(this.geologyImg, 0, 0, ns.WORLD.width, ns.WORLD.height);
        ctx.restore();
      }

      // 2. Animated Water Sparkles (Colorado River & Mill Creek — strictly clipped inside world bounds!)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, ns.WORLD.width, ns.WORLD.height);
      ctx.clip();
      this._drawWaterSparkles(ctx, t);
      ctx.restore();

      // 2b. Tiny 16-Bit Moab Jeeps & Camper Vans cruising Main St + Arches Scenic Drive (Pixelorama 4-frame animated sheet!)
      this.cruisers.forEach((car, idx) => {
        if (ns.SpriteSheets && ns.SpriteSheets.isReady('jeepV')) {
          ns.SpriteSheets.drawAnimated(ctx, 'jeepV', idx % 4, t, idx * 0.25, car.laneX, car.y, {
            scale: 0.88,
            flipY: car.dir < 0,
          });
        } else {
          S.drawPixelVehicle(ctx, car.laneX, car.y, car.color, true, car.dir);
        }
      });
      // Empty "Ghost" Moab-Arches Shuttle creeping slowly along Downtown Main St past the Moab Information Center!
      {
        const OX = ns.MOAB_OFFSET_X || 680;
        const OY = ns.MOAB_OFFSET_Y || 1480;
        const yMin = 660 + OY;
        const yMax = 1860 + OY;
        const cycle = ((t * 0.042 + 0.18) % 2 + 2) % 2;
        const goingSouth = cycle < 1;
        const u = goingSouth ? cycle : 2 - cycle;
        const busX = (goingSouth ? 953 : 967) + OX;
        const busY = yMin + (yMax - yMin) * u;
        S.drawArchesShuttleBus(ctx, busX, busY, { mode: 'ghost-crawl', dir: goingSouth ? 1 : -1, phase: 0.9 }, t, lightsOn);
      }
      for (const tc of this.archesTourCars || []) {
        if (tc.progress === undefined) tc.progress = tc.phase;
        const prevRaw = ((tc.progress % 2) + 2) % 2;
        const prevNorth = prevRaw < 1;
        const prevU = prevNorth ? prevRaw : 2 - prevRaw;
        const prevPos = ns.Terrain.sampleSpline(this.archesScenicPath, Math.max(0.01, Math.min(0.99, prevU)));
        let gradeFactor = 1.0;
        if (ns.DemElevation) {
          const sl = ns.DemElevation.sampleSlope(prevPos.x, prevPos.y, 18);
          const dirX = prevNorth ? prevPos.tx : -prevPos.tx;
          const dirY = prevNorth ? prevPos.ty : -prevPos.ty;
          const along = sl.dzdx * dirX + sl.dzdy * dirY;
          gradeFactor = Math.max(0.62, Math.min(1.24, 1.0 - along * 0.09));
        }
        tc.progress += tc.speed * gradeFactor * 0.016;
        const raw = ((tc.progress % 2) + 2) % 2;
        const goingNorth = raw < 1;
        const u = goingNorth ? raw : 2 - raw;
        const pos = ns.Terrain.sampleSpline(this.archesScenicPath, Math.max(0.01, Math.min(0.99, u)));
        const dx = goingNorth ? pos.tx : -pos.tx;
        const dy = goingNorth ? pos.ty : -pos.ty;
        const isVert = Math.abs(dy) >= Math.abs(dx);
        const dir = isVert ? (dy >= 0 ? 1 : -1) : (dx >= 0 ? 1 : -1);
        S.drawPixelVehicle(ctx, pos.x, pos.y, tc.color, isVert, dir);
      }
      for (const sc of this.svDriveCars || []) {
        if (!this.svDrivePath || this.svDrivePath.length < 2) break;
        const raw = ((t * sc.speed + sc.phase) % 2 + 2) % 2;
        const goingSouth = raw < 1;
        const u = goingSouth ? raw : 2 - raw;
        const pos = ns.Terrain.sampleSpline(this.svDrivePath, Math.max(0.01, Math.min(0.99, u)));
        if (pos.x >= visLeft && pos.x <= visRight && pos.y >= visTop && pos.y <= visBot) {
          const dx = goingSouth ? pos.tx : -pos.tx;
          const dy = goingSouth ? pos.ty : -pos.ty;
          const isVert = Math.abs(dy) >= Math.abs(dx);
          const dir = isVert ? (dy >= 0 ? 1 : -1) : (dx >= 0 ? 1 : -1);
          S.drawPixelVehicle(ctx, pos.x, pos.y, sc.color, isVert, dir);
        }
      }
      // Zoom-tiered Spanish Valley neighborhood street labels (smooth fade-in when zoomed in >= 0.72!)
      const svMinorLabels = ns.SPANISH_VALLEY_ROADS && ns.SPANISH_VALLEY_ROADS.minorLabels;
      if (svMinorLabels && svMinorLabels.length && this.cam.zoom >= 0.72) {
        const lblAlpha = Math.min(1, (this.cam.zoom - 0.72) / 0.18);
        const oxL = this.ox;
        const oyL = this.oy;
        ctx.save();
        ctx.globalAlpha = lblAlpha;
        ctx.font = 'bold 9px "Silkscreen", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const lbl of svMinorLabels) {
          const wx = lbl.x + oxL;
          const wy = lbl.y + oyL;
          if (wx < visLeft - 90 || wx > visRight + 90 || wy < visTop - 30 || wy > visBot + 30) continue;
          ctx.save();
          ctx.translate(wx, wy);
          if (lbl.angle) ctx.rotate(lbl.angle);
          const w = ctx.measureText(lbl.text).width + 10;
          ctx.fillStyle = 'rgba(42, 20, 46, 0.80)';
          ctx.fillRect(-w / 2, -7, w, 14);
          ctx.strokeStyle = 'rgba(250, 214, 130, 0.45)';
          ctx.lineWidth = 1;
          ctx.strokeRect(-w / 2, -7, w, 14);
          ctx.fillStyle = '#fff0cb';
          ctx.fillText(lbl.text, 0, 1);
          ctx.restore();
        }
        ctx.restore();
      }
      for (const jeep of this.hellsRevengeJeeps || []) {
        const u = ((t * jeep.speed + jeep.phase) % 1 + 1) % 1;
        const pos = ns.Terrain.sampleSpline(jeep.path, Math.max(0.01, Math.min(0.99, u)));
        const isVert = Math.abs(pos.ty) >= Math.abs(pos.tx);
        const dir = isVert ? (pos.ty >= 0 ? 1 : -1) : (pos.tx >= 0 ? 1 : -1);
        S.drawMoabJeep4x4(ctx, pos.x, pos.y, jeep.color, isVert, dir, t);
      }
      // Loud 110dB! Neon Side-by-Side UTVs buzzing along Sand Flats Rd & Kane Creek Blvd!
      for (const utv of this.loudUtvs || []) {
        const raw = ((t * utv.speed + utv.phase) % 2 + 2) % 2;
        const forward = raw < 1;
        const u = forward ? raw : 2 - raw;
        const pos = ns.Terrain.sampleSpline(utv.path, Math.max(0.01, Math.min(0.99, u)));
        const dx = forward ? pos.tx : -pos.tx;
        const dy = forward ? pos.ty : -pos.ty;
        const isVert = Math.abs(dy) >= Math.abs(dx);
        const dir = isVert ? (dy >= 0 ? 1 : -1) : (dx >= 0 ? 1 : -1);
        S.drawLoudUtvSprite(ctx, pos.x, pos.y, utv.color, isVert, dir, t);
      }

      // 2b2. Living 16-Bit Moab Townsfolk, Park Visitors, Ballplayers & Mountain Bikers!
      for (const p of this.people) {
        const dist = Math.hypot(p.x2 - p.x1, p.y2 - p.y1) || 1;
        const cycle = (t * p.speed) / dist + p.phase;
        const tri = 1 - Math.abs(((cycle % 2) + 2) % 2 - 1); // smooth 0 -> 1 -> 0 ping-pong walk
        const px = p.x1 + (p.x2 - p.x1) * tri;
        const py = p.y1 + (p.y2 - p.y1) * tri;
        S.drawPixelPerson(ctx, px, py, p, t);
      }
      for (const cyc of this.cyclists) {
        const raw = ((t * cyc.speed + cyc.phase) % 2 + 2) % 2;
        const goingForward = raw < 1;
        const u = goingForward ? raw : 2 - raw;
        const pos = ns.Terrain.sampleSpline(cyc.path, Math.max(0.01, Math.min(0.99, u)));
        const dx = goingForward ? pos.tx : -pos.tx;
        S.drawPixelCyclist(ctx, pos.x, pos.y, { ...cyc, dir: dx >= 0 ? 1 : -1 }, t);
      }

      // 2b3. Grand County Courthouse North Park Editorial-Cartoon Satire Diorama (7 Commissioners + Overworked Staff!)
      this._drawCourthouseSatireVignettes(ctx, t, lightsOn);

      // 3. Y-Sorted Buildings, Hero Pixelorama Landmarks, Live Wind-Swaying Cottonwoods & 78 Streetlamps (frustum-culled for 60 FPS!)
      if (!this._sortedLamps && ns.STREETLAMP_POINTS) {
        this._sortedLamps = [...ns.STREETLAMP_POINTS].sort((a, b) => a[1] - b[1]);
      }
      if (!this._sortedCottonwoods && ns.LIVE_COTTONWOODS) {
        this._sortedCottonwoods = [...ns.LIVE_COTTONWOODS].sort((a, b) => a.y - b.y);
      }
      const lamps = this._sortedLamps || [];
      const liveTrees = this._sortedCottonwoods || [];
      let lampIdx = 0;
      let treeIdx = 0;
      const sorted = this.sortedSpots;
      const drawLampIfVis = (lamp) => {
        const [lx, ly, variant] = lamp;
        if (lx >= visLeft && lx <= visRight && ly >= visTop && ly <= visBot) {
          S.drawStreetlamp(ctx, lx, ly, lightsOn, variant);
        }
      };
      const drawTreeIfVis = (tr) => {
        if (tr.x >= visLeft && tr.x <= visRight && tr.y >= visTop && tr.y <= visBot) {
          S.drawAnimatedCottonwood(ctx, tr.x, tr.y, tr.scale, tr.variant, t, windFactor, tr.phase);
        }
      };

      for (const spot of sorted) {
        while (lampIdx < lamps.length && lamps[lampIdx][1] <= spot.y + 18) {
          drawLampIfVis(lamps[lampIdx++]);
        }
        while (treeIdx < liveTrees.length && liveTrees[treeIdx].y <= spot.y + 16) {
          drawTreeIfVis(liveTrees[treeIdx++]);
        }
        if (spot.x < visLeft || spot.x > visRight || spot.y < visTop || spot.y > visBot) continue;

        const isMatch = this.matchingIds.has(spot.id);
        const isHovered = this.hoveredSpot && this.hoveredSpot.id === spot.id;
        const isSelected = this.selectedSpotId === spot.id;
        const isFav = this.favoriteIds.has(spot.id);

        ctx.save();
        if (this.hasActiveFilter && !isMatch) {
          ctx.globalAlpha = 0.28;
        }

        // Hover / selected golden glow ring on ground
        if (isHovered || isSelected) {
          const pulse = 1 + Math.sin(t * 6) * 0.06;
          ctx.save();
          ctx.translate(spot.x, spot.y + 8);
          ctx.scale(pulse, pulse);
          ctx.fillStyle = 'rgba(255, 224, 102, 0.36)';
          ctx.beginPath();
          ctx.ellipse(0, 0, 44, 22, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffd966';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
        }

        const bounceY = isHovered ? Math.sin(t * 8) * 2.5 - 2 : 0;
        const drewHero = S.drawAnimatedHeroSpot && S.drawAnimatedHeroSpot(ctx, spot, t, lightsOn, bounceY);
        if (!drewHero) {
          const sprite = S.getSpotSprite(spot, lightsOn);
          ctx.drawImage(sprite, Math.round(spot.x - 58), Math.round(spot.y - 66 + bounceY));
        }

        // Bouncing golden Stardew indicator arrow if filtered match or hovered
        if ((this.hasActiveFilter && isMatch) || isHovered) {
          const ay = spot.y - (spot.type === 'food-truck' ? 56 : 66) + Math.sin(t * 7 + spot.x) * 3;
          this._drawGoldenArrow(ctx, spot.x, ay);
        }

        // Saved heart badge on top-right of building
        if (isFav) {
          this._drawPixelHeart(ctx, spot.x + 28, spot.y - 36);
        }

        ctx.restore();
      }
      while (lampIdx < lamps.length) drawLampIfVis(lamps[lampIdx++]);
      while (treeIdx < liveTrees.length) drawTreeIfVis(liveTrees[treeIdx++]);

      // 4. Twinkling Food Truck Park String Lights + Living Building Accents + Flickering Pixelorama Neon + Gags!
      this._drawFoodTruckStringLights(ctx, t, lightsOn);
      this._drawLivingBuildingAccents(ctx, t, lightsOn);
      this._drawLibraryCat(ctx, t, lightsOn, visLeft, visRight, visTop, visBot);
      if (lightsOn && S.drawNeonMarquee) {
        for (const n of this.neonLightSpots || []) {
          const sp = n.spot;
          if (sp.x >= visLeft && sp.x <= visRight && sp.y >= visTop && sp.y <= visBot) {
            S.drawNeonMarquee(ctx, sp, t, lightsOn);
          }
        }
      }
      this._drawArchesShuttleGags(ctx, t, lightsOn);
      this._drawMoabControversyVignettes(ctx, t, lightsOn);

      // 5. Chimney Woodsmoke & Cozy Café Steam Wisps
      this._drawChimneySmoke(ctx, t);

      // 6. Layered 16-Bit Pixel Clouds (cool royal-plum ground shadow + warm butter-cream clouds with lavender bellies!)
      for (const cl of this.clouds) {
        const cx = Math.round(cl.x);
        const cy = Math.round(cl.y);
        // Hue-shifted cool violet-plum cloud cast shadow drifting across canyons & town
        ctx.fillStyle = this.timeOfDay === 'night' ? 'rgba(14, 12, 36, 0.16)' : 'rgba(46, 22, 62, 0.10)';
        ctx.fillRect(cx + 14, cy + 26, cl.w, 26);
        ctx.fillRect(cx + 30, cy + 16, cl.w - 32, 12);
        // Fluffy sunlit pixel cloud with warm top & soft lavender-rose belly (*Sea of Stars* / *Eastward* sky!)
        const bellyCol = this.timeOfDay === 'sunset'
          ? 'rgba(176, 86, 124, 0.20)'
          : this.timeOfDay === 'night'
            ? 'rgba(84, 92, 148, 0.10)'
            : 'rgba(182, 162, 206, 0.16)';
        const topCol = this.timeOfDay === 'sunset'
          ? 'rgba(255, 214, 168, 0.24)'
          : this.timeOfDay === 'night'
            ? 'rgba(138, 152, 208, 0.11)'
            : 'rgba(255, 250, 232, 0.26)';
        ctx.fillStyle = bellyCol;
        ctx.fillRect(cx, cy + 14, cl.w, 8);
        ctx.fillStyle = topCol;
        ctx.fillRect(cx, cy, cl.w, 16);
        ctx.fillRect(cx + 16, cy - 12, cl.w - 34, 14);
        ctx.fillRect(cx + 34, cy - 18, cl.w - 72, 8);
      }

      // Multi-species animated Moab & Arches birds + fluttering Stardew butterflies!
      const isNight = this.timeOfDay === 'night';
      if (!isNight && S.drawPixelButterfly) {
        for (const bf of this.butterflies || []) {
          const bx = bf.cx + Math.sin(t * 0.9 + bf.phase) * bf.rx + Math.cos(t * 2.1 + bf.phase) * 8;
          const by = bf.cy + Math.cos(t * 0.7 + bf.phase * 1.3) * bf.ry + Math.sin(t * 2.4 + bf.phase) * 6;
          S.drawPixelButterfly(ctx, bx, by, bf.color, t, bf.phase);
        }
      }
      // Only draw decorative ambient birds when real iNaturalist living birds are toggled OFF
      if (!this.birdLayerEnabled) {
        for (const b of this.birds) {
          S.drawPixelBird(ctx, b.x, b.y, b, t, isNight);
        }
      }

      // 7. Time-of-Day HD-2D WebGL Normal-Mapped Directional Sunlight & Dynamic GPU Point Lights (with Canvas 2D fallback!)
      const useHd2d = Boolean(this.hd2d && this.hd2d.ready && this.hd2dEnabled && !this.showGeology);
      if (useHd2d) {
        const gpuLights = this._collectVisiblePointLights(lamps, lightsOn, visLeft, visRight, visTop, visBot);
        const mulCanvas = this.hd2d.renderLightPass(0, this.cam, this.viewW, this.viewH, t, this.timeOfDay, gpuLights);
        if (mulCanvas) {
          ctx.save();
          ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
          ctx.globalCompositeOperation = 'multiply';
          ctx.drawImage(mulCanvas, 0, 0, this.viewW, this.viewH);
          ctx.restore();
        }
        const bloomCanvas = this.hd2d.renderLightPass(1, this.cam, this.viewW, this.viewH, t, this.timeOfDay, gpuLights);
        if (bloomCanvas) {
          ctx.save();
          ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
          ctx.globalCompositeOperation = 'lighter';
          ctx.drawImage(bloomCanvas, 0, 0, this.viewW, this.viewH);
          ctx.restore();
        }
      } else if (preset.tint !== 'rgba(255, 255, 255, 0)') {
        ctx.save();
        ctx.fillStyle = preset.tint;
        ctx.fillRect(0, 0, ns.WORLD.width, ns.WORLD.height);
        if (preset.warmGlow) {
          ctx.fillStyle = preset.warmGlow;
          ctx.fillRect(0, 0, ns.WORLD.width, ns.WORLD.height);
        }
        ctx.restore();
      }

      if (lightsOn) {
        ctx.save();
        // Stage 0: Warm Golden Glowing Windows & Sidewalk Spill on Visible Downtown Storefronts, Hotels & Cottages!
        const propWins = ns.PROP_NIGHT_WINDOWS || [];
        for (let wi = 0; wi < propWins.length; wi++) {
          const [wx, wy, ww, wh, hasSpill, seed] = propWins[wi];
          if (wx < visLeft || wx > visRight || wy < visTop || wy > visBot) continue;
          if ((seed * 7 + wi) % 9 === 0) continue;
          ctx.fillStyle = '#ffe58a';
          ctx.fillRect(wx + 2, wy + 2, Math.max(2, ww - 4), Math.max(2, wh - 4));
          ctx.fillStyle = '#fff9d6';
          ctx.fillRect(wx + 3, wy + 3, Math.max(1, Math.floor((ww - 5) * 0.55)), Math.max(1, Math.floor((wh - 5) * 0.5)));
          ctx.fillStyle = 'rgba(255, 214, 102, 0.24)';
          ctx.fillRect(wx - 3, wy - 2, ww + 6, wh + 5);
          if (hasSpill) {
            ctx.fillStyle = 'rgba(255, 222, 120, 0.20)';
            ctx.fillRect(wx - 4, wy + wh, ww + 8, 9);
          }
        }
        // Crisp lantern globe pinpoint highlights (wide ground pools already handled by GPU when HD-2D is ON!)
        for (const [lx, ly, variant] of lamps) {
          if (lx < visLeft || lx > visRight || ly < visTop || ly > visBot) continue;
          const glow = 0.86 + 0.14 * Math.sin(t * 3.8 + lx * 0.05 + ly * 0.03);
          const isDouble = variant !== 'single';
          if (!useHd2d) {
            const gFloor = ctx.createRadialGradient(lx, ly + 2, 3, lx, ly + 2, isDouble ? 54 : 40);
            gFloor.addColorStop(0, `rgba(255, 224, 130, ${(0.34 * glow).toFixed(2)})`);
            gFloor.addColorStop(0.5, `rgba(255, 178, 78, ${(0.16 * glow).toFixed(2)})`);
            gFloor.addColorStop(1, 'rgba(255, 146, 52, 0)');
            ctx.fillStyle = gFloor;
            ctx.beginPath();
            ctx.arc(lx, ly + 2, isDouble ? 54 : 40, 0, Math.PI * 2);
            ctx.fill();
          }
          const gTop = ctx.createRadialGradient(lx, ly - 24, 2, lx, ly - 24, isDouble ? 24 : 18);
          gTop.addColorStop(0, `rgba(255, 250, 198, ${(0.58 * glow).toFixed(2)})`);
          gTop.addColorStop(0.5, `rgba(255, 214, 108, ${(0.24 * glow).toFixed(2)})`);
          gTop.addColorStop(1, 'rgba(255, 176, 72, 0)');
          ctx.fillStyle = gTop;
          ctx.beginPath();
          ctx.arc(lx, ly - 24, isDouble ? 24 : 18, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 7b. Animated Pixelorama Campfires (Sand Flats, Devils Garden, Ken's Lake, Big Bend, Kane Creek) + Waterfall Mist!
      this._drawCampfiresAndMist(ctx, t, lightsOn, visLeft, visRight, visTop, visBot);

      // 7c. Subtle Live-Weather Moab Desert Gusts / Rain Streaks (only when NWS reports windy/rainy/snowy conditions!)
      this._drawLiveWeatherParticles(ctx, t);

      // Twinkling Pastel-Gold & Ice-Blue Desert Stars at Night (*Octopath II* starlight!)
      if (preset.stars) {
        for (let si = 0; si < this.stars.length; si++) {
          const st = this.stars[si];
          const alpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + st.phase));
          ctx.fillStyle = si % 3 === 0
            ? `rgba(196, 232, 255, ${alpha.toFixed(2)})`
            : `rgba(255, 246, 192, ${alpha.toFixed(2)})`;
          ctx.fillRect(st.x, st.y, 3, 3);
        }
      }

      // 8. Crisp Spot Nameplates (drawn ABOVE time tint so text always stays ultra-readable!)
      this._drawSpotLabels(ctx, sorted);

      // 8b. Toggleable iNaturalist Bird Sightings Layer (clusters, medallions & density-driven flying flocks!)
      if (this.birdLayerEnabled) {
        this._drawBirdLayer(ctx, t, isNight);
      }

      ctx.restore();

      // 8c. *Octopath Traveler II* / *Eastward* HD-2D Screen-Space Atmospheric Sun-Kiss & Cool-Plum Vignette!
      this._drawHd2dAtmosphere(ctx, preset);

      // 9. Screen-Space 16-Bit RPG Compass Rose (top-left below brand panel)
      this._drawCompassRose(ctx);
    }

    _collectVisiblePointLights(lamps, lightsOn, visLeft, visRight, visTop, visBot) {
      const lights = [];
      const pad = 160;
      const inView = (x, y) => x >= visLeft - pad && x <= visRight + pad && y >= visTop - pad && y <= visBot + pad;
      const isNight = this.timeOfDay === 'night';
      const fireBoost = lightsOn ? (isNight ? 1.25 : 0.85) : 0.35;

      // Priority 1: Always-alive flickering fire sources (Courthouse Money Pit, Burning Arches Shuttle, Campfires!)
      const fireSources = [
        { x: 1354 + this.ox, y: 1384 + this.oy, r: isNight ? 118 : 88, intensity: fireBoost, cr: 1.0, cg: 0.54, cb: 0.22, seed: 3.1 },
        { x: 558 + this.ox,  y: 1418,           r: isNight ? 115 : 85, intensity: fireBoost, cr: 1.0, cg: 0.46, cb: 0.18, seed: 5.7 },
      ];
      for (const f of fireSources) {
        if (inView(f.x, f.y)) lights.push(f);
      }
      for (let i = 0; i < (this.campfireCoords || []).length; i++) {
        const [fx, fy] = this.campfireCoords[i];
        if (inView(fx, fy)) {
          lights.push({
            x: fx, y: fy,
            r: isNight ? 112 : 76,
            intensity: lightsOn ? (isNight ? 1.15 : 0.72) : 0.25,
            cr: 1.0, cg: 0.58, cb: 0.22,
            seed: 1.7 + i * 2.3,
          });
        }
      }
      if (!lightsOn) return lights;

      // Priority 2: Glowing Downtown Moab Neon Marquees at Sunset & Night!
      for (let i = 0; i < (this.neonLightSpots || []).length; i++) {
        const n = this.neonLightSpots[i];
        if (inView(n.spot.x, n.spot.y)) {
          lights.push({
            x: n.spot.x, y: n.spot.y - 16,
            r: isNight ? 128 : 96,
            intensity: isNight ? 0.92 : 0.56,
            cr: n.cr, cg: n.cg, cb: n.cb,
            seed: 2.5 + i * 1.9,
          });
        }
      }

      // Priority 3: Nearest visible ornamental Downtown Moab streetlamps (up to GPU cap of 36 lights!)
      const visLamps = [];
      for (let i = 0; i < lamps.length; i++) {
        const [lx, ly, variant] = lamps[i];
        if (!inView(lx, ly)) continue;
        const d2 = (lx - this.cam.x) ** 2 + (ly - this.cam.y) ** 2;
        visLamps.push({ lx, ly, isDouble: variant !== 'single', d2, idx: i });
      }
      visLamps.sort((a, b) => a.d2 - b.d2);
      for (let i = 0; i < visLamps.length && lights.length < 36; i++) {
        const l = visLamps[i];
        lights.push({
          x: l.lx,
          y: l.ly - 10,
          r: l.isDouble ? (isNight ? 118 : 88) : (isNight ? 92 : 70),
          intensity: isNight ? 0.88 : 0.48,
          cr: 1.0,
          cg: 0.76,
          cb: 0.36,
          seed: 0.4 + l.idx * 0.7,
        });
      }
      return lights;
    }

    _drawLiveWeatherParticles(ctx, t) {
      const w = this.weather;
      if (!w || (!w.isWindy && !w.isRain && !w.isSnow)) return;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const vw = this.viewW;
      const vh = this.viewH;
      if (w.isRain) {
        ctx.strokeStyle = 'rgba(186, 228, 255, 0.38)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let i = 0; i < 42; i++) {
          const rx = ((i * 97 + t * 240) % (vw + 80)) - 40;
          const ry = ((i * 61 + t * 480) % (vh + 60)) - 30;
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 5, ry + 14);
        }
        ctx.stroke();
      } else if (w.isSnow) {
        ctx.fillStyle = 'rgba(245, 250, 255, 0.65)';
        for (let i = 0; i < 36; i++) {
          const sx = ((i * 89 + t * 28 + Math.sin(t * 2 + i) * 18) % vw + vw) % vw;
          const sy = ((i * 73 + t * 52) % vh + vh) % vh;
          ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
        }
      } else if (w.isWindy) {
        ctx.fillStyle = 'rgba(245, 210, 158, 0.24)';
        for (let i = 0; i < 24; i++) {
          const dx = ((i * 113 + t * 185) % (vw + 60)) - 30;
          const dy = ((i * 83 + Math.sin(t * 1.8 + i) * 18) % vh + vh) % vh;
          ctx.fillRect(Math.round(dx), Math.round(dy), 8, 2);
        }
      }
      ctx.restore();
    }

    _drawCampfiresAndMist(ctx, t, lightsOn, visLeft, visRight, visTop, visBot) {
      const ox = this.ox;
      const oy = this.oy;
      // Flickering 6-frame Pixelorama Moab desert campfires (glow warmly at Sunset & Night!)
      const campfires = this.campfireCoords || [
        [2878 + ox, 2158 + oy],
        [2972 + ox, 2162 + oy],
        [3758 + ox, 5366 + oy],
        [3175 + ox, 146 + oy],
        [1062 + ox, 238],
      ];
      for (let i = 0; i < campfires.length; i++) {
        const [fx, fy] = campfires[i];
        if (visLeft != null && (fx < visLeft || fx > visRight || fy < visTop || fy > visBot)) continue;
        if (S.drawAnimatedCampfire) {
          S.drawAnimatedCampfire(ctx, fx, fy, t, i * 0.21, lightsOn);
        }
      }

      // Shimmering animated spray mist at Mill Creek Falls (+640px east!), Faux Falls, Moonflower Canyon & Matrimony Spring!
      const mistSpots = [
        [2672 + ox, 2498 + oy],
        [3975 + ox, 5375 + oy],
        [-697 + ox, 2584 + oy],
        [695 + ox, 276 + oy],
      ];
      for (let m = 0; m < mistSpots.length; m++) {
        const [mx, my] = mistSpots[m];
        if (visLeft != null && (mx < visLeft || mx > visRight || my < visTop || my > visBot)) continue;
        for (let k = 0; k < 3; k++) {
          const phase = (t * 0.9 + m * 0.37 + k * 0.33) % 1;
          const px = mx + (k - 1) * 7 + Math.sin(phase * 6.28 + m) * 2;
          const py = my + 4 - phase * 12;
          const alpha = Math.sin(phase * Math.PI) * 0.55;
          ctx.fillStyle = `rgba(235, 252, 255, ${alpha.toFixed(2)})`;
          ctx.fillRect(Math.round(px), Math.round(py), 3, 2);
        }
      }
    }

    _drawHd2dAtmosphere(ctx, preset) {
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const w = this.viewW;
      const h = this.viewH;

      // Subtle warm directional desert sunlight kiss in upper-left (Morning / Noon / Sunset!)
      if (this.timeOfDay === 'sunset') {
        const sunG = ctx.createRadialGradient(w * 0.14, h * 0.22, 10, w * 0.14, h * 0.22, Math.max(w, h) * 0.72);
        sunG.addColorStop(0, 'rgba(255, 206, 126, 0.20)');
        sunG.addColorStop(0.45, 'rgba(242, 118, 76, 0.09)');
        sunG.addColorStop(1, 'rgba(72, 24, 78, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, w, h);
      } else if (this.timeOfDay === 'morning') {
        const dawnG = ctx.createRadialGradient(w * 0.86, h * 0.18, 10, w * 0.86, h * 0.18, Math.max(w, h) * 0.65);
        dawnG.addColorStop(0, 'rgba(255, 236, 178, 0.18)');
        dawnG.addColorStop(1, 'rgba(255, 224, 168, 0)');
        ctx.fillStyle = dawnG;
        ctx.fillRect(0, 0, w, h);
      } else if (this.timeOfDay === 'noon') {
        const noonG = ctx.createRadialGradient(w * 0.20, h * 0.14, 10, w * 0.20, h * 0.14, Math.max(w, h) * 0.65);
        noonG.addColorStop(0, 'rgba(255, 248, 218, 0.08)');
        noonG.addColorStop(1, 'rgba(255, 248, 218, 0)');
        ctx.fillStyle = noonG;
        ctx.fillRect(0, 0, w, h);
      }

      // Soft HD-2D cool royal-plum corner vignette (frames the world like Octopath Traveler II without dimming the center!)
      if (preset && preset.vignette) {
        const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.36, w * 0.5, h * 0.5, Math.max(w, h) * 0.76);
        vig.addColorStop(0, 'rgba(42, 18, 56, 0)');
        vig.addColorStop(1, preset.vignette);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
    }

    _drawCompassRose(ctx) {
      const cx = 42;
      const cy = this.viewH - 96;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      // Wooden compass medallion
      ctx.fillStyle = 'rgba(43, 22, 12, 0.45)';
      ctx.beginPath();
      ctx.arc(cx + 2, cy + 3, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5c311b';
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2b160c';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#f5e2ba';
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();

      // Cardinal pixel arrows
      // North (crimson)
      ctx.fillStyle = '#c83e2b';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 15);
      ctx.lineTo(cx + 5, cy);
      ctx.lineTo(cx - 5, cy);
      ctx.closePath();
      ctx.fill();
      // South (dark wood)
      ctx.fillStyle = '#6e4326';
      ctx.beginPath();
      ctx.moveTo(cx, cy + 15);
      ctx.lineTo(cx + 5, cy);
      ctx.lineTo(cx - 5, cy);
      ctx.closePath();
      ctx.fill();
      // East / West
      ctx.fillStyle = '#9c6234';
      ctx.beginPath();
      ctx.moveTo(cx + 13, cy);
      ctx.lineTo(cx, cy - 4);
      ctx.lineTo(cx, cy + 4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy);
      ctx.lineTo(cx, cy - 4);
      ctx.lineTo(cx, cy + 4);
      ctx.closePath();
      ctx.fill();
      // Center brass pin
      ctx.fillStyle = '#f0b429';
      ctx.fillRect(cx - 2, cy - 2, 4, 4);

      ctx.font = 'bold 9px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff4d6';
      ctx.fillText('N', cx, cy - 29);
      ctx.restore();
    }

    _drawFlowingCurrent(ctx, pts, t, cfg) {
      if (!pts || pts.length < 2) return;
      const sampler = ns.Terrain.sampleSpline;
      const isOverBridge = (x, y) =>
        (cfg.bridges || []).some(([bx, by, hw, hh]) => Math.abs(x - bx) < hw && Math.abs(y - by) < hh);

      // Select time-of-day shimmer colors (golden sunset reflections / moonlit silver at night!)
      const ribbonCol =
        this.timeOfDay === 'sunset'
          ? 'rgba(255, 206, 140, 0.45)'
          : this.timeOfDay === 'night'
            ? 'rgba(130, 195, 235, 0.34)'
            : 'rgba(135, 224, 240, 0.48)';
      const crestCol =
        this.timeOfDay === 'sunset'
          ? 'rgba(255, 238, 195, 0.80)'
          : this.timeOfDay === 'night'
            ? 'rgba(205, 232, 255, 0.58)'
            : 'rgba(235, 252, 255, 0.84)';

      // 1. Continuous flowing undulating current ribbons following the spline curvature!
      for (let lane = 0; lane < cfg.lanes; lane++) {
        const laneFrac = cfg.lanes === 1 ? 0 : (lane / (cfg.lanes - 1) - 0.5) * 2; // -1..+1
        const laneSpeed = cfg.speed * (1 - Math.abs(laneFrac) * 0.25); // center flows faster than banks!
        const streakCount = cfg.streaks;

        for (let s = 0; s < streakCount; s++) {
          const headU = ((s / streakCount) + lane * 0.31 + t * laneSpeed) % 1;
          const segLen = cfg.streakLen;
          const subSteps = 5;

          ctx.strokeStyle = lane % 2 === 0 ? ribbonCol : crestCol;
          ctx.lineWidth = lane % 2 === 0 ? cfg.lineW : Math.max(1.5, cfg.lineW - 0.8);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          let started = false;

          for (let k = 0; k <= subSteps; k++) {
            const u = headU - (k / subSteps) * segLen;
            if (u < 0.004 || u > 0.996) continue;
            const p = sampler(pts, u);
            if (isOverBridge(p.x, p.y)) {
              started = false;
              continue;
            }
            const wiggle = Math.sin(u * 65 - t * 4.2 + lane * 2.1 + s) * (cfg.spread * 0.24);
            const off = laneFrac * cfg.spread + wiggle;
            const px = p.x + p.nx * off;
            const py = p.y + p.ny * off;
            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else {
              ctx.lineTo(px, py);
            }
          }
          ctx.stroke();
        }
      }

      // 2. Twinkling *Sea of Stars* sun/moon diamond water sparkles riding the current!
      ctx.fillStyle = crestCol;
      for (let i = 0; i < cfg.sparkles; i++) {
        const u = ((i / cfg.sparkles) + t * cfg.speed * 1.15) % 1;
        const p = sampler(pts, u);
        if (isOverBridge(p.x, p.y)) continue;
        const off = Math.sin(i * 4.7 + t * 2) * cfg.spread * 0.85;
        const pulse = 0.5 + 0.5 * Math.sin(t * 6 + i * 2.3);
        if (pulse < 0.35) continue;
        const sx = Math.round((p.x + p.nx * off) / 2) * 2;
        const sy = Math.round((p.y + p.ny * off) / 2) * 2;
        if (pulse > 0.80) {
          // Crisp 4-point *Sea of Stars* pixel sparkle cross!
          ctx.fillRect(sx - 3, sy - 1, 6, 2);
          ctx.fillRect(sx - 1, sy - 3, 2, 6);
        } else {
          ctx.fillRect(sx - 2, sy - 1, 4, 2);
        }
      }
    }

    _drawRiverRaft(ctx, pts, u, color, t) {
      const p = ns.Terrain.sampleSpline(pts, u);
      // Tuck cleanly underneath the US-191 Colorado River bridge deck!
      if (Math.abs(p.x - (485 + this.ox)) < 38 && Math.abs(p.y - (175 + this.oy)) < 44) return;
      const angle = Math.atan2(p.ty, p.tx);
      ctx.save();
      ctx.translate(Math.round(p.x), Math.round(p.y));
      ctx.rotate(angle);
      S.drawRiverRaft(ctx, 0, 0, color, t, u * 20);
      ctx.restore();
    }

    _drawWaterSparkles(ctx, t) {
      const ox = this.ox;
      const oy = this.oy;
      // 1. Colorado River flowing current ribbons + eddies around river boulders + tiny Moab river rafts!
      const rPts = ns.RIVER_POINTS || [];
      const riverBridges = [[485 + ox, 174 + oy, 48, 56]];
      this._drawFlowingCurrent(ctx, rPts, t, {
        lanes: 3,
        streaks: 26,
        streakLen: 0.022,
        speed: 0.014,
        spread: 14,
        lineW: 2.6,
        sparkles: 38,
        bridges: riverBridges,
      });

      const boulders = ns.RIVER_BOULDERS || [];
      ctx.fillStyle = 'rgba(235, 252, 255, 0.78)';
      boulders.forEach((rb, idx) => {
        const pulse = Math.round(Math.sin(t * 5 + idx * 1.9) * 2);
        ctx.fillRect(rb.x - 9 + pulse, rb.y - 5, 4, 2);
        ctx.fillRect(rb.x - 12 - pulse, rb.y + 3, 6, 2);
        ctx.fillRect(rb.x + 6, rb.y - 2 + pulse, 4, 2);
      });

      if (rPts.length > 1) {
        const raft1U = (t * 0.0085 + 0.10) % 0.88 + 0.04;
        const raft2U = (t * 0.0075 + 0.44) % 0.88 + 0.04;
        const raft3U = (t * 0.0080 + 0.76) % 0.88 + 0.04;
        this._drawRiverRaft(ctx, rPts, raft1U, '#ffd166', t);
        this._drawRiverRaft(ctx, rPts, raft2U, '#e63946', t);
        this._drawRiverRaft(ctx, rPts, raft3U, '#38b6ff', t);
      }

      // 2. Mill Creek lively mountain-stream current (masked under ALL 7 Mill Creek bridges!)
      const cPts = ns.CREEK_POINTS || [];
      const creekBridges = [
        [-176 + ox, 1978 + oy, 30, 34],
        [960 + ox, 2010 + oy, 46, 32],
        [1285 + ox, 2208 + oy, 28, 18],
        [1436 + ox, 2336 + oy, 38, 28],
        [1680 + ox, 2425 + oy, 30, 32],
        [1839 + ox, 2471 + oy, 30, 32],
        [2476 + ox, 2472 + oy, 32, 40],
      ];
      this._drawFlowingCurrent(ctx, cPts, t, {
        lanes: 2,
        streaks: 18,
        streakLen: 0.03,
        speed: 0.024,
        spread: 5.5,
        lineW: 2.2,
        sparkles: 22,
        bridges: creekBridges,
      });

      // 3. Pack Creek gentle flowing stream joining Mill Creek (masked under ALL Pack Creek bridges!)
      const pPts = ns.PACK_POINTS || [];
      this._drawFlowingCurrent(ctx, pPts, t, {
        lanes: 1,
        streaks: 24,
        streakLen: 0.018,
        speed: 0.016,
        spread: 2.2,
        lineW: 1.9,
        sparkles: 18,
        bridges: [
          [572 + ox, 2208 + oy, 36, 26],
          [790 + ox, 2492 + oy, 38, 28],
          [1132 + ox, 2658 + oy, 56, 44],
          [1384 + ox, 2792 + oy, 36, 28],
          ...(((ns.SPANISH_VALLEY_ROADS && ns.SPANISH_VALLEY_ROADS.packBridges) || []).map((b) => [
            b.x + ox, b.y + oy, Math.max(28, b.w), Math.max(24, b.h),
          ])),
        ],
      });

      // 4. Real Southern Kane Springs Creek (USGS NHD Perennial) flowing into westward Colorado River bend at King's Bottom!
      const kcPts = ns.KANE_CREEK_POINTS || [];
      if (kcPts.length > 1) {
        this._drawFlowingCurrent(ctx, kcPts, t, {
          lanes: 1,
          streaks: 10,
          streakLen: 0.04,
          speed: 0.022,
          spread: 1.4,
          lineW: 1.6,
          sparkles: 10,
          bridges: [[-1108 + ox, 2982 + oy, 30, 24]],
        });
      }

      // 5. Sparkling *Sea of Stars* Ken's Lake stepped wave ripples, 4-point water glints & 2 drifting kayaks!
      const kl = ns.KENS_LAKE;
      if (kl) {
        const waveCol = this.timeOfDay === 'sunset' ? 'rgba(255, 224, 166, 0.52)' : 'rgba(128, 232, 240, 0.56)';
        const glintCol = this.timeOfDay === 'sunset' ? 'rgba(255, 245, 204, 0.85)' : 'rgba(255, 252, 234, 0.88)';
        for (let i = 0; i < 18; i++) {
          const ang = i * 1.9 + Math.sin(t * 0.65 + i) * 0.22;
          const rFrac = 0.20 + ((i * 37) % 62) / 100;
          const sx = Math.round((kl.cx + Math.cos(ang) * kl.rx * rFrac) / 2) * 2;
          const sy = Math.round((kl.cy + Math.sin(ang) * kl.ry * rFrac) / 2) * 2;
          const pulse = Math.sin(t * 4.2 + i * 2.1);
          if (pulse > 0.72) {
            // Crisp 4-point pixel water star glint!
            ctx.fillStyle = glintCol;
            ctx.fillRect(sx - 3, sy - 1, 6, 2);
            ctx.fillRect(sx - 1, sy - 3, 2, 6);
          } else if (pulse > 0.15) {
            ctx.fillStyle = waveCol;
            ctx.fillRect(sx - 4, sy, 8, 2);
            ctx.fillStyle = glintCol;
            ctx.fillRect(sx - 2, sy, 4, 2);
          }
        }
        // Two peaceful drifting 16-bit kayaks/paddleboards gliding across Ken's Lake!
        [
          { rx: 58, ry: 28, speed: 0.24, phase: 0.4, col: '#f0b429' },
          { rx: 42, ry: 34, speed: -0.20, phase: 3.1, col: '#e63946' },
        ].forEach((ky) => {
          const a = t * ky.speed + ky.phase;
          const kx = Math.round(kl.cx + Math.cos(a) * ky.rx);
          const kyY = Math.round(kl.cy + Math.sin(a) * ky.ry);
          S.outlineRect(ctx, kx - 7, kyY - 3, 14, 6, ky.col, P.outline);
          S.rect(ctx, kx - 2, kyY - 2, 4, 4, '#fff4d6');
          ctx.fillStyle = 'rgba(235, 252, 255, 0.65)';
          ctx.fillRect(kx - 10, kyY, 3, 2);
        });
      }

      const ff = ns.FAUX_FALLS;
      if (ff) {
        // Animated rushing whitewater stripes tumbling down Faux Falls + misty splash bubbles!
        ctx.fillStyle = 'rgba(240, 253, 255, 0.88)';
        for (let s = 0; s < 4; s++) {
          const drop = ((t * 32 + s * 8) % 28);
          ctx.fillRect(Math.round(ff.x - 4 + (s % 2) * 5), Math.round(ff.y - 10 + drop), 3, 5);
        }
        const mistR = 5 + Math.sin(t * 7) * 2;
        ctx.fillStyle = 'rgba(235, 252, 255, 0.72)';
        ctx.fillRect(Math.round(ff.x - mistR), Math.round(ff.y + 18), Math.round(mistR * 2), 4);
      }
    }

    _drawFoodTruckStringLights(ctx, t, lightsOn) {
      const fp = ns.LANDMARKS.foodTruckPark;
      const xL = fp.x + 94 + this.ox;
      const xR = fp.x + 264 + this.ox;
      const yT = fp.y + 100 + this.oy;
      const yB = fp.y + 198 + this.oy;
      const posts = [
        [xL, yT], [xR, yT], [xL, yB], [xR, yB],
      ];
      // Cute wooden light posts at the 4 corners of the picnic lawn
      for (const [px, py] of posts) {
        S.rect(ctx, px - 2, py - 10, 4, 14, '#5c311b');
        S.rect(ctx, px - 3, py - 11, 6, 3, '#dda059');
      }

      const lines = [
        [xL, yT - 8, xR, yT - 8],
        [xL, yB - 8, xR, yB - 8],
        // Cozy Overhead Festoon Bistro String Lights crisscrossing Downtown Moab Brick Pocket Plazas!
        [1032 + this.ox, 1442 + this.oy, 1098 + this.ox, 1466 + this.oy],
        [710 + this.ox, 1720 + this.oy, 774 + this.ox, 1742 + this.oy],
        [1112 + this.ox, 1812 + this.oy, 1180 + this.ox, 1834 + this.oy],
        [604 + this.ox, 1824 + this.oy, 688 + this.ox, 1824 + this.oy],
      ];
      ctx.strokeStyle = lightsOn ? 'rgba(59, 31, 18, 0.7)' : 'rgba(92, 49, 27, 0.45)';
      ctx.lineWidth = 1.5;
      for (const [x1, y1, x2, y2] of lines) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 10, x2, y2);
        ctx.stroke();

        const bulbs = 7;
        for (let b = 1; b < bulbs; b++) {
          const u = b / bulbs;
          const bx = x1 + (x2 - x1) * u;
          const by = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * 6;
          if (lightsOn) {
            const glow = 0.75 + 0.25 * Math.sin(t * 5 + b * 1.4);
            ctx.fillStyle = `rgba(255, 224, 115, ${(0.30 * glow).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(bx, by, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff5b8';
            ctx.fillRect(Math.round(bx - 2), Math.round(by - 2), 4, 4);
          } else {
            ctx.fillStyle = '#fff0c2';
            ctx.fillRect(Math.round(bx - 1.5), Math.round(by - 1.5), 3, 3);
          }
        }
      }
    }

    _drawCourthouseSatireVignettes(ctx, t, lightsOn) {
      const OX = ns.MOAB_OFFSET_X || 1320;
      const OY = ns.MOAB_OFFSET_Y || 1480;

      // VIGNETTE 1: The "$500K / 4-3" Taxpayer Money Pit + 3 Shoveling Commissioners (#1-#3)
      S.drawCourthouseMoneyPit(ctx, 1354 + OX, 1384 + OY, t, lightsOn);
      S.drawCommissionerSprite(ctx, 1326 + OX, 1384 + OY, {
        action: 'shovel', dir: 1, suit: '#2b3d59', tie: '#d93848', hair: '#cfd6de', phase: 0.0,
      }, t);
      S.drawCommissionerSprite(ctx, 1386 + OX, 1378 + OY, {
        action: 'shovel', dir: -1, suit: '#3a3b47', tie: '#f4be37', hair: '#8d99ae', bald: true, phase: 2.1,
      }, t);
      S.drawCommissionerSprite(ctx, 1382 + OX, 1392 + OY, {
        action: 'shovel', dir: -1, suit: '#4f3a2f', tie: '#2a9d8f', hair: '#3b281c', phase: 4.0,
      }, t);

      // VIGNETTE 2 (Option 2): Gold-Plated Traffic Cone on Red Velvet Pedestal + Ribbon-Cutting & Stamping Commissioners (#4-#5)
      S.drawGoldenConeMonument(ctx, 1432 + OX, 1384 + OY, t);
      S.drawCommissionerSprite(ctx, 1412 + OX, 1388 + OY, {
        action: 'scissors', dir: 1, suit: '#4a2f4d', tie: '#e63946', hair: '#f0ece1', phase: 0.7,
      }, t);
      S.drawCommissionerSprite(ctx, 1452 + OX, 1388 + OY, {
        action: 'stamp', dir: -1, suit: '#324b63', tie: '#f4a261', hair: '#6b4226', phase: 1.9,
      }, t);

      // VIGNETTE 3: Hiring Freeze / "0% COLA" Megaphone & Coffee Commissioners (#6-#7) + 2 Overworked County Staffers
      S.drawCommissionerSprite(ctx, 1324 + OX, 1418 + OY, {
        action: 'coffee', suit: '#2d4a3e', tie: '#ffd166', hair: '#b8c0cc', phase: 0.5,
      }, t);
      S.drawOverworkedStaffSprite(ctx, 1341 + OX, 1415 + OY, { role: 'easel' }, t);
      S.drawCommissionerSprite(ctx, 1357 + OX, 1419 + OY, {
        action: 'megaphone', dir: 1, suit: '#3e2938', tie: '#ffd166', hair: '#524b47', bald: true, phase: 1.2,
      }, t);

      // Overworked Staffer #1 scurrying back & forth under a towering, wobbling stack of paperwork folders!
      const rawWalk = ((t * 0.42) % 2 + 2) % 2;
      const goingRight = rawWalk < 1;
      const uWalk = goingRight ? rawWalk : 2 - rawWalk;
      const staffX = 1384 + uWalk * 30 + OX;
      S.drawOverworkedStaffSprite(ctx, staffX, 1421 + OY, {
        role: 'paperwork', dir: goingRight ? 1 : -1, shirt: '#3a8c8f', hair: '#5e3c24', phase: 0.3,
      }, t);

      // Overworked Staffer #2 sweating behind an overflowing red-tape file cart!
      S.drawOverworkedStaffSprite(ctx, 1436 + OX, 1421 + OY, {
        role: 'desk', shirt: '#5279a6', hair: '#3a2b24',
      }, t);
    }

    _drawArchesShuttleGags(ctx, t, lightsOn) {
      const OX = ns.MOAB_OFFSET_X || 1320;
      const OY = ns.MOAB_OFFSET_Y || 1480;

      // Shuttle #1 — Lions Park Transit Hub Pull-Off Bay (dead-center inside turnout bay, cleanly clear of UT-128 & bike path!)
      S.drawArchesShuttleBus(ctx, 752 + OX, 189 + OY, { mode: 'smoking-hood', phase: 0.4 }, t, lightsOn);

      // Shuttle #2 — Arches Visitor Center Roundabout Shoulder (cleanly clear of Arches Scenic Dr!)
      S.drawArchesShuttleBus(ctx, 558 + OX, 1418, { mode: 'on-fire', phase: 1.7 }, t, lightsOn);
    }

    _drawMoabControversyVignettes(ctx, t, lightsOn) {
      const OX = ns.MOAB_OFFSET_X || 1320;
      const OY = ns.MOAB_OFFSET_Y || 1480;

      // 1. EXPANDED RIVERFRONT ECHO CANYON ON KANE CREEK (-640px west!) + 5 Pad-Free Protesters ACROSS paved Kane Creek Blvd!
      S.drawEchoCanyonScene(ctx, -1085 + OX, 2680 + OY, t, lightsOn);
      S.drawEchoCanyonProtesters(ctx, -862 + OX, 2688 + OY, t);

      // 2. MOAB UMTRA 16M-TON URANIUM TAILINGS PILE (Real US-191 & UT-279 NW Riverfront Gateway — cleanly clear of both roads!)
      S.drawUmtraPileScene(ctx, 294 + OX, 70 + OY, t, lightsOn);

      // 3. ORGANIC BUILT LIONSBACK RESORT (SHIFTED +640 PX EAST ONTO SAND FLATS PLATEAU — 834 PX EAST OF 400 E!)
      S.drawLionsbackResortBuilt(ctx, 2514 + OX, 2076 + OY, t, lightsOn);
      S.drawLionsbackDisdainLocals(ctx, 2692 + OX, 2282 + OY, t);

      // 4. SITLA SPANISH VALLEY LAND AUCTION & GIANT AQUIFER STRAW (cleanly centered between US-191 & Spanish Valley Dr, clear of houses & roads!)
      const [sitlaX, sitlaY] = (ns.SPANISH_VALLEY_ROADS && ns.SPANISH_VALLEY_ROADS.anchors && ns.SPANISH_VALLEY_ROADS.anchors.sitla) || [1560, 3720];
      S.drawSitlaAquiferScene(ctx, sitlaX + OX, sitlaY + OY, t);

      // 5. MOAB HOMEOWNER COVERING EARS BY "UTV NOISE! / QUIET ZONE?" SIGN (cleanly clear of S Mill Creek Dr & S 400 E!)
      S.drawNoiseResident(ctx, 1752 + OX, 2384 + OY, t);
    }

    _drawLibraryCat(ctx, t, lightsOn, visLeft, visRight, visTop, visBot) {
      if (!S.drawCosmoPoliceBattle) return;
      const OX = this.ox;
      const OY = this.oy;
      // Giant kaiju Cosmo vs. Moab PD positioned cleanly on the wide-open NE library yard (1780, 1442) — 0px overlap with Public Library!
      const wx = 1780 + OX;
      const wy = 1442 + OY;
      if (wx < visLeft - 110 || wx > visRight + 110 || wy < visTop - 110 || wy > visBot + 110) return;
      S.drawCosmoPoliceBattle(ctx, wx, wy, t, lightsOn);
    }

    _drawLivingBuildingAccents(ctx, t, lightsOn) {
      // 1. Gently Waving Pixel Flags on Civic Buildings & Golf Course!
      for (let i = 0; i < (this.flagSources || []).length; i++) {
        const fl = this.flagSources[i];
        const wave1 = Math.round(Math.sin(t * 5.2 + i * 1.3));
        const wave2 = Math.round(Math.sin(t * 5.2 + i * 1.3 - 1.1));
        const fx = Math.round(fl.x);
        const fy = Math.round(fl.y);
        if (fl.style === 'golf') {
          S.rect(ctx, fx, fy, 4, 4, '#e63946');
          S.rect(ctx, fx + 4, fy + wave1, 4, 3, '#c82838');
        } else if (fl.style === 'jeep') {
          // Animated waving black-and-gold Jeep corporate sponsor flag on Moab City Hall!
          S.rect(ctx, fx, fy, 5, 6, '#1b1a20');
          S.rect(ctx, fx + 5, fy + wave1, 5, 6, '#26242d');
          S.rect(ctx, fx + 1, fy + 1, 3, 1, '#f4be37');
          S.rect(ctx, fx + 5, fy + 1 + wave1, 4, 1, '#f4be37');
          S.rect(ctx, fx + 1, fy + 3, 3, 2, '#f4be37');
          S.rect(ctx, fx + 5, fy + 3 + wave2, 4, 2, '#f4be37');
        } else if (fl.style === 'utah') {
          S.rect(ctx, fx, fy, 4, 5, '#1f4575');
          S.rect(ctx, fx + 4, fy + wave1, 4, 5, '#2b5b96');
          S.rect(ctx, fx + 3, fy + 1 + wave2, 2, 2, '#f0b429');
        } else {
          S.rect(ctx, fx, fy, 4, 3, '#2b4f81');
          S.rect(ctx, fx + 4, fy + wave1, 4, 2, '#d93848');
          S.rect(ctx, fx, fy + 3, 4, 2, '#fff5e6');
          S.rect(ctx, fx + 4, fy + 2 + wave2, 4, 2, '#d93848');
        }
      }

      // 2. Twinkling Evening Patio String Lights & Warm Neon Pulse at Sunset / Night!
      if (lightsOn) {
        for (let i = 0; i < (this.patioLightSpots || []).length; i++) {
          const sp = this.patioLightSpots[i];
          for (let b = 0; b < 5; b++) {
            const bx = Math.round(sp.x - 24 + b * 11);
            const by = Math.round(sp.y - 11 + Math.sin((b / 4) * Math.PI) * 3);
            const pulse = 0.65 + 0.35 * Math.sin(t * 4.5 + i * 1.7 + b * 1.2);
            ctx.fillStyle = `rgba(255, 224, 120, ${(0.36 * pulse).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff5b8';
            ctx.fillRect(bx - 1, by - 1, 2, 2);
          }
        }
      }

      // 3. Sparkling Aquatic Center Pool Ripples, Red Rock Solar Glint & Waterfall Foam Shimmer!
      const aq = this.spotById.get('moab-aquatic-center');
      if (aq) {
        const glintX = Math.round(aq.x - 44 + ((t * 14) % 12));
        S.rect(ctx, glintX, Math.round(aq.y + 15), 4, 2, '#e6fbff');
      }
      const rrb = this.spotById.get('red-rock-bakery');
      if (rrb && !lightsOn) {
        const spIdx = Math.floor(t * 2.2) % 4;
        const sx = Math.round(rrb.x - 28 + spIdx * 13);
        S.rect(ctx, sx, Math.round(rrb.y - 23), 4, 2, '#d9f4ff');
      }
      if (!(ns.SpriteSheets && ns.SpriteSheets.isReady('waterfall'))) {
        ['mill-creek-waterfall', 'faux-falls-waterfall'].forEach((wid, idx) => {
          const wf = this.spotById.get(wid);
          if (!wf) return;
          const drop = Math.round((t * 26 + idx * 7) % 16);
          S.rect(ctx, Math.round(wf.x - 3), Math.round(wf.y - 16 + drop), 3, 4, '#ffffff');
          const foamW = 6 + Math.round(Math.sin(t * 6 + idx) * 2);
          S.rect(ctx, Math.round(wf.x - foamW), Math.round(wf.y + 4), foamW * 2, 2, '#e8fbff');
        });
      }
      // Subtle sparkling glint inside Moonflower Box Canyon's shaded back-canyon emerald spring pool (-640px west!)
      if (Math.sin(t * 4.5) > 0.25) {
        S.rect(ctx, -700 + this.ox, 2583 + this.oy, 4, 2, '#f5feff');
      }
    }

    _drawChimneySmoke(ctx, t) {
      for (let i = 0; i < this.smokeSources.length; i++) {
        const src = this.smokeSources[i];
        const isSteam = src.kind === 'steam';
        for (let p = 0; p < 3; p++) {
          const cycle = (t * (isSteam ? 0.58 : 0.45) + p * 0.33 + i * 0.2) % 1;
          const px = src.x + Math.sin(cycle * 5 + i) * (isSteam ? 3 : 5) + cycle * (isSteam ? 3 : 6);
          const py = src.y - cycle * (isSteam ? 17 : 26);
          const size = isSteam ? (2.5 + cycle * 3.5) : (4 + cycle * 6);
          const alpha = (1 - cycle) * (isSteam ? 0.44 : 0.48);
          ctx.fillStyle = isSteam
            ? `rgba(255, 252, 244, ${alpha.toFixed(2)})`
            : `rgba(246, 236, 222, ${alpha.toFixed(2)})`;
          ctx.fillRect(Math.round(px - size / 2), Math.round(py - size / 2), Math.round(size), Math.round(size));
        }
      }
    }

    _drawGoldenArrow(ctx, x, y) {
      const rx = Math.round(x);
      const ry = Math.round(y);
      S.rect(ctx, rx - 7, ry - 9, 14, 5, P.outline);
      S.rect(ctx, rx - 5, ry - 7, 10, 3, '#ffd94a');
      S.rect(ctx, rx - 5, ry - 4, 10, 4, P.outline);
      S.rect(ctx, rx - 3, ry - 4, 6, 3, '#f0b429');
      S.rect(ctx, rx - 2, ry, 4, 3, P.outline);
    }

    _drawPixelHeart(ctx, x, y) {
      const rx = Math.round(x);
      const ry = Math.round(y);
      S.rect(ctx, rx - 6, ry - 5, 12, 10, P.outline);
      S.rect(ctx, rx - 4, ry - 4, 3, 3, '#e63946');
      S.rect(ctx, rx + 1, ry - 4, 3, 3, '#e63946');
      S.rect(ctx, rx - 4, ry - 1, 8, 3, '#e63946');
      S.rect(ctx, rx - 2, ry + 2, 4, 2, '#e63946');
    }

    _drawSpotLabels(ctx, sorted) {
      const showAllLabels = this.cam.zoom >= 0.72;
      ctx.font = 'bold 9.5px "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (const spot of sorted) {
        const isMatch = this.matchingIds.has(spot.id);
        const isHovered = this.hoveredSpot && this.hoveredSpot.id === spot.id;
        const isSelected = this.selectedSpotId === spot.id;

        if (this.hasActiveFilter && !isMatch && !isHovered) continue;
        if (!showAllLabels && !isHovered && !isSelected && !(this.hasActiveFilter && isMatch)) {
          // Arches NP spots sit wide apart on the plateau so their labels read cleanly at the Arches jump zoom (0.33)!
          const minLabelZoom = spot.region === 'arches' ? 0.31 : 0.6;
          if (this.cam.zoom < minLabelZoom) continue;
        }

        const shortMap = {
          'Arches Visitor Center & Entrance': 'Arches Visitor Ctr',
          'Park Avenue Trail': 'Park Avenue Trail',
          'Courthouse Towers & La Sal Viewpoint': 'Courthouse Towers',
          'Petrified Dunes Viewpoint': 'Petrified Dunes',
          'Balanced Rock Loop Trail': 'Balanced Rock',
          'The Windows & Turret Arch Trail': 'Windows & Turret',
          'Double Arch Trail': 'Double Arch',
          'Panorama Point & Salt Valley': 'Panorama Point',
          'Delicate Arch Trail (Wolfe Ranch)': 'Wolfe Ranch TH',
          'Delicate Arch (Summit Bowl) & Viewpoints': 'Delicate Arch',
          'Fiery Furnace Viewpoint & Labyrinth': 'Fiery Furnace',
          'Sand Dune Arch & Broken Arch Loop': 'Sand Dune & Broken',
          'Skyline Arch Trail': 'Skyline Arch',
          'Devils Garden Campground': 'Devils Garden Camp',
          'Landscape Arch (Devils Garden)': 'Landscape Arch',
          'Devils Garden: Double O Arch & Dark Angel': 'Double O & Dark Angel',
          'Tower Arch Trail (Klondike Bluffs)': 'Tower Arch Trail',
          'Sultan Mediterranean Grill': 'Sultan Grill',
          'Trailhead Public House & Eatery': 'Trailhead Pub',
          'Spitfire Smokehouse + Taps': 'Spitfire BBQ',
          'Red Rock Bakery & Cafe': 'Red Rock Bakery',
          'Red Wok Chinese Express': 'Red Wok',
          'Big Don’s Pizza & Pasta': 'Big Don’s Pizza',
          'Wrap It Up Mediterranean': 'Wrap It Up',
          'Hokulia Shave Ice Moab': 'Hokulia Shave Ice',
          'Little Asian Kitchen': 'Little Asian',
          'Smoked Bowls': 'Smoked Bowls',
          'Proper Brewing & Burger Co.': 'Proper Brewing',
          'The Broken Oar Restaurant': 'The Broken Oar',
          'Sweet Cravings Bakery + Bistro': 'Sweet Cravings',
          'MOYO - Moab Frozen Yogurt': 'MOYO FroYo',
          'Elsie’s Cafe (Old World Delights)': 'Elsie’s Cafe',
          'Dos Más Café & Desert Tropics': 'Dos Más Café',
          'Dewey’s Restaurant & Bar': 'Dewey’s Grill',
          'Bonjour Bakery & Café': 'Bonjour Bakery',
          'World Famous Woody’s Tavern': 'Woody’s Tavern',
          'Cactus Jack’s Moab': 'Cactus Jack’s',
          'Giliberto’s Mexican Taco Shop': 'Giliberto’s',
          'Moab Canyon Pizza Co.': 'Canyon Pizza Co.',
          'Indo Grill Indian Cuisine': 'Indo Grill',
          'Wicked Brew Espresso Drive-Thru': 'Wicked Brew',
          'La Dueña Mexican Kitchen': 'La Dueña',
          'La Preferida (Tacos Y Birria)': 'La Preferida',
          'Tey’s Homemade Mexican Food': 'Tey’s Mexican',
          'El Charro Loco Food Truck': 'El Charro Loco',
          'Josie Wyatt’s Grille': 'Josie Wyatt’s',
          'Moab Coffee Roasters': 'Moab Coffee',
          'Grand County Courthouse': 'Courthouse',
          'Historic Star Hall': 'Star Hall',
          'Center Street Gym': 'Center St Gym',
          'Moab City Hall & Police Dept': 'City Hall',
          'Grand County Public Library': 'Public Library',
          'Moab Post Office (USPS)': 'Post Office',
          'Moab Information Center': 'Info Center',
          'Grand County Sheriff’s Office': 'Sheriff',
          'Moab Valley Fire Department': 'Fire Station 1',
          'Moab Rec & Aquatic Center': 'Aquatic Center',
          'Grand County EMS': 'County EMS',
          'Moab Regional Hospital': 'Moab Hospital',
          'Old Spanish Trail Arena': 'Spanish Trail Arena',
          'Susie’s Branding Iron Restaurant': 'Susie’s Branding Iron',
          'Arches National Park Entrance': 'Arches NP Gate',
          'Lions Park & Riverway Hub': 'Lions Park',
          'Grandstaff Canyon (Morning Glory Arch)': 'Grandstaff Trail',
          'Corona Arch & Potash Rd Petroglyphs': 'Corona Arch Trail',
          'Scott M. Matheson Wetlands Preserve': 'Matheson Wetlands',
          'Swanny City Park & Skatepark': 'Swanny Park',
          'Center Street Ballparks (4-Plex)': 'Center St Ballparks',
          'Slickrock Bike Trail & Sand Flats': 'Slickrock Trail',
          'Mill Creek Waterfall & Swimming Hole': 'Mill Creek Falls',
          'Kane Creek & Amasa Back Trailhead': 'Amasa Back TH',
          'Portal Overlook & Jaycee Park': 'Portal Overlook',
          'Wall Street Rock Climbing': 'Wall Street Crag',
          'Poison Spider Dino Tracks & Rock Art': 'Poison Spider Tracks',
          'Moab Rim Trailhead & Overlook': 'Moab Rim Trail',
          'Moonflower Canyon & Petroglyphs': 'Moonflower Canyon',
          'Birthing Rock Petroglyphs': 'Birthing Rock',
          'Moab Brands (Bar M) & Gemini Bridges': 'Moab Brands MTB',
          'Ken’s Lake Reservoir & Beach': 'Ken’s Lake',
          'Faux Falls (Sheley Tunnel)': 'Faux Falls',
          'Ken’s Lake BLM Campground': 'Ken’s Lake Camp',
          'Moab Golf Club': 'Moab Golf Club',
          'Canyonlands Jeep & Car Rentals': 'Canyonlands Jeep',
          'Poison Spider Bicycles': 'Poison Spider Bikes',
          'Moonflower Community Co-op': 'Moonflower Co-op',
          'Moab Arts & Rec Center (MARC)': 'Moab Arts (MARC)',
          'Downtown Free Parking & EV Hub': 'Free Parking & EV',
          'Moab Adventure Center': 'Adventure Center',
          'City Market Grocery & Pharmacy': 'City Market',
          'Gearheads Outdoor Store': 'Gearheads (Water)',
          'Sun Outdoors Moab Downtown': 'Sun Outdoors RV',
          'Chile Pepper Bike Shop': 'Chile Pepper Bikes',
          'Moab Rim Campark': 'Moab Rim Campark',
        };
        const displayName = shortMap[spot.name] || spot.name;
        const label = displayName.length > 19 ? displayName.slice(0, 17) + '…' : displayName;
        const ly = spot.y + (spot.type === 'food-truck' || spot.type === 'trail' ? 25 : 31);
        const tw = ctx.measureText(label).width;
        const pw = tw + 12;
        const ph = 16;

        ctx.fillStyle = isHovered || isSelected
          ? '#8c341d'
          : spot.type === 'civic'
            ? 'rgba(30, 56, 86, 0.90)'
            : spot.type === 'trail'
              ? 'rgba(34, 74, 40, 0.90)'
              : spot.type === 'essential'
                ? 'rgba(24, 76, 88, 0.90)'
                : spot.type === 'food-truck'
                  ? 'rgba(59, 31, 18, 0.90)'
                  : 'rgba(46, 24, 14, 0.86)';
        ctx.fillRect(Math.round(spot.x - pw / 2), Math.round(ly - ph / 2), Math.round(pw), ph);

        ctx.strokeStyle = isHovered || isSelected
          ? '#ffd966'
          : spot.type === 'civic'
            ? '#7cb5e8'
            : spot.type === 'trail'
              ? '#85d68a'
              : spot.type === 'essential'
                ? '#6fd1e0'
                : spot.type === 'food-truck'
                  ? '#f0b429'
                  : '#c98e54';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(Math.round(spot.x - pw / 2), Math.round(ly - ph / 2), Math.round(pw), ph);

        ctx.fillStyle = isHovered || isSelected ? '#fff7d6' : '#f7ecd0';
        ctx.fillText(label, Math.round(spot.x), Math.round(ly + 0.5));
      }
    }

    _drawBirdLayer(ctx, t, isNight) {
      // 1. Dynamic guild-matched animated flying bird flocks circling dense hotspots!
      for (const fb of this.dynamicFlockBirds) {
        S.drawPixelBird(ctx, fb.x, fb.y, fb, t, isNight);
      }

      // 2. Living clickable 16-bit Stardew birds & mini-flocks right on the terrain (NO circular badges!)
      const sortedClusters = [...this.birdClusters].sort((a, b) => a.y - b.y);
      ctx.font = 'bold 9.5px "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (const cl of sortedClusters) {
        const isHovered = this.hoveredBirdCluster && this.hoveredBirdCluster.id === cl.id;
        if (cl.items.length > 1) {
          cl.livePoints = S.drawBirdClusterPin(ctx, cl.x, cl.y, cl, t, isHovered);
          if (isHovered) {
            const label = `${cl.items.length} Birds · ${cl.zone.split('—')[0].trim()}`;
            const tw = ctx.measureText(label).width;
            const pw = tw + 12;
            const ly = cl.y + 34;
            ctx.fillStyle = '#23593a';
            ctx.fillRect(Math.round(cl.x - pw / 2), Math.round(ly - 8), Math.round(pw), 16);
            ctx.strokeStyle = '#ffd966';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(Math.round(cl.x - pw / 2), Math.round(ly - 8), Math.round(pw), 16);
            ctx.fillStyle = '#fff9e6';
            ctx.fillText(label, Math.round(cl.x), Math.round(ly + 0.5));
          }
        } else {
          const bird = cl.items[0];
          const isSelected = this.selectedBirdId === bird.id;
          const livePt = S.drawBirdSightingPin(ctx, cl.x, cl.y, bird, t, isHovered, isSelected);
          cl.livePoints = [livePt];
          if (isHovered || isSelected || this.cam.zoom >= 1.25) {
            const g = (ns.BIRD_GUILDS && ns.BIRD_GUILDS[bird.guild]) || { rim: '#3a84bd' };
            const rawName = bird.commonName || 'Wild Bird';
            const label = rawName.length > 18 ? rawName.slice(0, 16) + '…' : rawName;
            const tw = ctx.measureText(label).width;
            const pw = tw + 12;
            const ly = livePt.y + 18;
            ctx.fillStyle = isHovered || isSelected ? '#234a36' : 'rgba(28, 36, 46, 0.86)';
            ctx.fillRect(Math.round(livePt.x - pw / 2), Math.round(ly - 8), Math.round(pw), 16);
            ctx.strokeStyle = isHovered || isSelected ? '#ffd966' : g.rim;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(Math.round(livePt.x - pw / 2), Math.round(ly - 8), Math.round(pw), 16);
            ctx.fillStyle = '#fff9e6';
            ctx.fillText(label, Math.round(livePt.x), Math.round(ly + 0.5));
          }
        }
      }
    }
  }

  ns.MoabMapEngine = MoabMapEngine;
})(window.MoabMap);
