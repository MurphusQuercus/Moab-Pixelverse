window.MoabMap = window.MoabMap || {};

(function (ns) {
  const OX = 680;
  const OY = 1480;
  ns.MOAB_OFFSET_X = OX;
  ns.MOAB_OFFSET_Y = OY;

  ns.WORLD = {
    width: 2640 + OX,
    height: 4540 + OY,
  };

  ns.QUICK_JUMPS = {
    overview: { x: 1020 + OX, y: 1780 + OY, zoom: 0.26, label: 'Full Valley' },
    arches: { x: 820 + OX, y: 740, zoom: 0.48, label: 'Arches Nat\'l Park' },
    'west-moab': { x: 185 + OX, y: 1960 + OY, zoom: 0.56, label: 'West Moab & Potash' },
    'food-truck-park': { x: 660 + OX, y: 1365 + OY, zoom: 1.02, label: 'Moab Food Truck Park' },
    downtown: { x: 930 + OX, y: 1580 + OY, zoom: 0.78, label: 'Downtown Main & Center' },
    north: { x: 760 + OX, y: 340 + OY, zoom: 0.72, label: 'North Moab & Cliffs' },
    'hells-revenge': { x: 2295 + OX, y: 1680 + OY, zoom: 0.82, label: 'Hell’s Revenge & Sand Flats' },
    south: { x: 1180 + OX, y: 2480 + OY, zoom: 0.72, label: 'Mill Creek & South Main' },
    'spanish-valley': { x: 1460 + OX, y: 3340 + OY, zoom: 0.68, label: 'Spanish Valley' },
    'kens-lake': { x: 1565 + OX, y: 4285 + OY, zoom: 0.72, label: 'Ken’s Lake & Faux Falls' },
  };

  ns.CATEGORIES = [
    'All',
    'Arches National Park',
    'Trails & Parks',
    'Gear & Essentials',
    'Food Trucks',
    'Government & Civic',
    'Mexican & Southwestern',
    'Burgers & Diner',
    'Pizza & Italian',
    'Cafes & Breakfast',
    'Asian & Sushi',
    'BBQ & Smokehouse',
    'Brewery & Pub',
    'Fine Dining & Grill',
    'Indian',
    'Mediterranean',
    'Sweets & Treats',
  ];

  // Google-Maps-verified Moab street network, parks, and landmarks (roomy 1960x2980 grid for 65 spots)
  ns.LANDMARKS = {
    foodTruckPark: {
      x: 478,
      y: 1222,
      w: 356,
      h: 294,
      name: 'MOAB FOOD TRUCK PARK',
      address: '39 W 100 N',
    },
    swannyPark: {
      x: 185,
      y: 580,
      w: 165,
      h: 130,
      name: 'SWANNY CITY PARK',
    },
    ballparks: {
      x: 1490,
      y: 1653,
      w: 172,
      h: 172,
      name: 'CENTER ST BALLPARKS',
    },
    lionsPark: {
      x: 566,
      y: 156,
      w: 162,
      h: 64,
      name: 'LIONS PARK',
    },
    roads: {
      west500X: 145,
      west100X: 375,
      mainX: 960,
      east100X: 1295,
      east200X: 1475,
      east300X: 1585,
      east400X: 1675,

      north400Y: 560,
      parkDrY: 726,
      north200Y: 855,
      north100Y: 1195,
      centerY: 1565,
      south100Y: 1915,
      south200Y: 2205,
      south300Y: 2335,
      millcreekY: 2395,
    },
    // US-191 / Main Street true polyline (NW diagonal -> straight N-S downtown -> SE diagonal)
    us191Points: [
      { x: 430, y: 80 },    // North toward Arches NP
      { x: 485, y: 175 },   // Colorado River Bridge
      { x: 520, y: 230 },   // UT-128 River Rd junction
      { x: 960, y: 560 },   // Bend into straight Main St at W 400 N
      { x: 960, y: 2335 },  // Straight N-S through downtown down to 300 S
      { x: 1265, y: 2960 }, // SE diagonal past Kane Creek Blvd, Brewery, Blu Pig, Wicked Brew
    ],
    streetLabels: [
      { text: 'UT-279 (POTASH RD)', x: 245, y: 166, angle: -0.46 },
      { text: 'US-191 (N MAIN)', x: 695, y: 360, angle: 0.64 },
      { text: 'UT-128 (RIVER RD)', x: 1200, y: 158, angle: -0.11 },
      { text: 'UT-128 (RIVER RD)', x: 2405, y: 98, angle: -0.05 },
      { text: 'MAIN STREET', x: 960, y: 1380, angle: -Math.PI / 2 },
      { text: 'SOUTH MAIN (US-191)', x: 1138, y: 2700, angle: 1.11 },
      { text: 'W 400 NORTH', x: 540, y: 560, angle: 0 },
      { text: 'E 200 NORTH', x: 1365, y: 855, angle: 0 },
      { text: 'W 100 NORTH', x: 430, y: 1195, angle: 0 },
      { text: 'E 100 NORTH', x: 1365, y: 1195, angle: 0 },
      { text: 'WILLIAMS WAY', x: 262, y: 1366, angle: 0.06 },
      { text: 'CARE CAMPUS DR', x: 228, y: 1246, angle: 0 },
      { text: 'E CENTER STREET', x: 1375, y: 1565, angle: 0 },
      { text: 'E 100 SOUTH', x: 1375, y: 1915, angle: 0 },
      { text: 'W 200 SOUTH', x: 455, y: 2205, angle: 0 },
      { text: 'E 200 SOUTH', x: 1475, y: 2205, angle: 0 },
      { text: 'E 300 SOUTH', x: 1375, y: 2335, angle: 0 },
      { text: 'URANIUM AVE', x: 1195, y: 2588, angle: 0 },
      { text: 'N 100 WEST', x: 375, y: 1380, angle: -Math.PI / 2 },
      { text: 'N 500 WEST', x: 145, y: 1250, angle: -Math.PI / 2 },
      { text: 'N 100 EAST', x: 1305, y: 1025, angle: -Math.PI / 2 },
      { text: 'FOURTH E ST (400 E)', x: 1675, y: 1750, angle: -Math.PI / 2 },
      { text: 'KANE CREEK BLVD', x: 685, y: 2430, angle: 0.44 },
      { text: 'S MILL CREEK DR', x: 1765, y: 2422, angle: 0.30 },
      { text: 'POWERHOUSE DAM RD', x: 1872, y: 2570, angle: -0.08 },
      { text: 'SAND FLATS RD', x: 2205, y: 2116, angle: 0 },
      { text: 'HELL’S REVENGE 4×4 TRAIL', x: 2205, y: 1185, angle: 0 },
      { text: 'SLICKROCK BIKE TRAIL (10.5 MI)', x: 2445, y: 1625, angle: -0.68 },
      { text: 'FINS & THINGS 4×4', x: 2505, y: 2215, angle: 0 },
      { text: 'GRANDSTAFF CANYON TRAIL', x: 2278, y: 365, angle: 1.05 },
      { text: 'UT-279 (POTASH RD)', x: -165, y: 895, angle: -1.16 },
      { text: 'POTASH RD SCENIC BYWAY', x: -455, y: 1645, angle: -1.12 },
      { text: 'KANE CREEK BLVD', x: -305, y: 2642, angle: -1.14 },
      { text: 'KANE SPRINGS RD (DIRT)', x: -501, y: 3395, angle: -1.16 },
      { text: 'US-191 (SPANISH VALLEY)', x: 1365, y: 3175, angle: 1.24 },
      { text: 'US-191 SOUTH', x: 1380, y: 4125, angle: -1.30 },
      { text: 'SPANISH VALLEY DR', x: 1695, y: 3530, angle: 1.38 },
      { text: 'OLD AIRPORT RD', x: 1500, y: 3960, angle: 0 },
      { text: 'KEN’S LAKE RD', x: 1538, y: 4215, angle: -1.28 },
      { text: 'KEN’S LAKE CUTOFF', x: 1414, y: 4364, angle: -0.34 },
      { text: 'LA SAL LOOP RD', x: 1682, y: 4418, angle: 0.22 },
      { text: 'MURPHY LN', x: 1785, y: 3060, angle: 1.46 },
      { text: 'SPANISH TRAIL RD', x: 1595, y: 3395, angle: 0.02 },
      { text: 'ANGEL ROCK RD', x: 1265, y: 3446, angle: 0.02 },
      { text: 'PIPE DREAM TRAIL (4.7 MI)', x: 842, y: 2815, angle: 1.05 },
      { text: 'HIDDEN VALLEY TRAIL', x: 565, y: 3015, angle: 0.78 },
    ],
    signposts: [
      { text: '↑ ARCHES NAT\'L PARK (5 MI)', x: 156, y: 100 },
      { text: 'COLORADO RIVER', x: 1110, y: 92 },
      { text: 'THE MOAB PORTAL', x: -82, y: 1995 },
      { text: 'WALL STREET CLIMBING', x: -396, y: 1030 },
      { text: 'AMASA BACK PENINSULA', x: -576, y: 3088 },
      { text: 'BEHIND THE ROCKS', x: 355, y: 3745 },
      { text: 'HIDDEN VALLEY', x: 525, y: 2875 },
      { text: 'MATHESON WETLANDS', x: 245, y: 488 },
      { text: 'KANE CREEK CANYON ←', x: 245, y: 2322 },
      { text: 'SLICKROCK BIKE TRAIL', x: 2152, y: 1922 },
      { text: 'SAND FLATS REC AREA', x: 2282, y: 2218 },
      { text: 'MORNING GLORY BRIDGE', x: 2368, y: 604 },
      { text: 'LA SAL FOOTHILLS →', x: 2425, y: 3480 },
      { text: 'MILL CREEK', x: 1510, y: 2395 },
      { text: 'MOAB GOLF CLUB', x: 1716, y: 3092 },
      { text: 'SPANISH VALLEY', x: 1165, y: 3290 },
      { text: 'KEN’S LAKE RESERVOIR', x: 1665, y: 4332 },
      { text: '↓ MONTICELLO / NEEDLES', x: 1168, y: 4495 },
    ],
  };
})(window.MoabMap);
