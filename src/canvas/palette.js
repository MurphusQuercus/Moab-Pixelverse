window.MoabMap = window.MoabMap || {};

(function (ns) {
  // Unified Hue-Shifted 16-Bit Moab Palette inspired by Octopath Traveler II, Sea of Stars & Eastward!
  // Warm sunlit highlights shift toward golden butter-cream; deep shadows shift toward cool royal plum & twilight indigo!
  ns.PALETTE = {
    // Sun-Baked Moab Desert Sand (warm golden-cream lights -> dusty rose-sienna shade)
    sandBase: '#e8c48e',
    sandLight: '#f5dcab',
    sandWarm: '#deb078',
    sandMid: '#d19e72',
    sandDark: '#ba8264',
    redDirt: '#cf7c56',
    redDirtDark: '#ab594b',

    // Hue-Shifted Navajo / Wingate Sandstone Cliffs (matches our UGRC DEM renderer 100%!)
    mesaRim: '#ffe6ae',       // luminous sunlit butter-cream rim bevel
    mesaTop: '#e37a4b',       // warm Moab terracotta caprock
    mesaHighlight: '#f5b072', // sunlit golden apricot highlight
    mesaStrataA: '#c44e42',   // warm vermilion strata shelf
    mesaFace: '#9e3a4e',      // rose-sienna shaded rock plane
    mesaShadow: '#6b2848',    // cool plum-burgundy rock shadow
    mesaDeep: '#361733',      // deep royal-plum crevice & overhang

    // La Sal Mountains (Octopath-style alpine twilight lavender-indigo peaks & warm cream snow!)
    mtnBase: '#5d5b87',
    mtnShade: '#3d3961',
    mtnSnow: '#fff7e8',
    mtnSnowShade: '#c6d1eb',

    // Sea of Stars Oasis Greens (chartreuse-gold sunlit leaves -> emerald mid -> cool deep pine-teal shadows!)
    grassBase: '#5da64f',
    grassLight: '#88cf59',
    grassBright: '#b5e86b',
    grassMid: '#3d7d4d',
    grassDark: '#214d47',
    treeBright: '#b8eb6c',
    treeLight: '#76c253',
    treeMid: '#3d854b',
    treeDark: '#1c4545',
    treeTrunk: '#6b3b34',
    treeTrunkLight: '#945a44',

    // Sea of Stars Crystal Turquoise-Indigo Water (deep cerulean-indigo -> luminous aqua -> mint seafoam!)
    waterBank: '#c28c64',
    waterDeep: '#1d4f78',
    waterMid: '#2a82a6',
    waterLight: '#56c4d9',
    waterFoam: '#b8f5ee',
    waterSparkle: '#fffbe8',

    // Eastward Cool Slate-Plum Roads & Warm Cream Sandstone Sidewalks
    roadBase: '#4d4558',
    roadGrainA: '#5b5268',
    roadGrainB: '#40384b',
    roadEdge: '#2e2538',
    roadLine: '#fad673',
    sidewalk: '#e8d2b0',
    sidewalkBrick: '#d9be98',
    sidewalkLight: '#f7e9cc',
    sidewalkBorder: '#7d555c',
    plazaGravel: '#e6c696',
    plazaTile: '#d6ae80',
    plazaTileLight: '#f5dfb6',

    // Selective Royal-Plum Outlines, Warm Timber, Cool Stone & Jewel Windows
    outline: '#2d172b',
    stoneLight: '#b8a9b0',
    stoneMid: '#8a7a88',
    stoneDark: '#594b5e',
    woodLight: '#d99456',
    woodMid: '#9c583a',
    woodDark: '#592d2f',
    windowDay: '#529ec4',
    windowDayDark: '#2b587d',
    windowGlow: '#ffdc6b',
    windowGlowHot: '#fffbe0',
  };

  ns.TIME_PRESETS = {
    morning: {
      tint: 'rgba(255, 224, 178, 0.13)',
      warmGlow: 'rgba(255, 244, 212, 0.06)',
      vignette: 'rgba(54, 28, 66, 0.14)',
      lightsOn: false,
      stars: false,
      skyLabel: 'Morning',
    },
    noon: {
      tint: 'rgba(255, 255, 255, 0)',
      vignette: 'rgba(46, 20, 56, 0.10)',
      lightsOn: false,
      stars: false,
      skyLabel: 'High Noon',
    },
    sunset: {
      tint: 'rgba(204, 68, 54, 0.22)',
      warmGlow: 'rgba(255, 174, 92, 0.15)',
      vignette: 'rgba(58, 18, 66, 0.28)',
      lightsOn: true,
      stars: false,
      skyLabel: 'Moab Sunset',
    },
    night: {
      tint: 'rgba(20, 18, 56, 0.56)',
      vignette: 'rgba(10, 8, 30, 0.36)',
      lightsOn: true,
      stars: true,
      skyLabel: 'Starry Night',
    },
  };
})(window.MoabMap);
