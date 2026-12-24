window.MoabMap = window.MoabMap || {};

(function (ns) {
  ns.PALETTE = {
    // Moab Red Rock & Warm 16-Bit Desert Sand
    sandBase: '#e4be84',
    sandLight: '#efd29f',
    sandWarm: '#dba96c',
    sandMid: '#cfa068',
    sandDark: '#ba834e',
    redDirt: '#cc7b4e',
    redDirtDark: '#ab5d38',

    // 5-Tone Navajo Sandstone Strata & Canyon Cliffs
    mesaRim: '#f09c69',
    mesaTop: '#db6c3f',
    mesaHighlight: '#ec8c5c',
    mesaStrataA: '#c4522e',
    mesaFace: '#a83d22',
    mesaShadow: '#782618',
    mesaDeep: '#4d1610',

    // La Sal Mountains (far eastern horizon snow-dusted peaks!)
    mtnBase: '#6b728e',
    mtnShade: '#4f546b',
    mtnSnow: '#f2f0e6',
    mtnSnowShade: '#cfd6e0',

    // Lush Stardew Valley Oasis Greens (Parks, Wetlands & Mill Creek)
    grassBase: '#6ca64b',
    grassLight: '#87c25d',
    grassBright: '#a2d674',
    grassMid: '#558c3c',
    grassDark: '#3b662b',
    treeBright: '#9bd46a',
    treeLight: '#6db34f',
    treeMid: '#488539',
    treeDark: '#2c5926',
    treeTrunk: '#6b3f22',
    treeTrunkLight: '#8c5632',

    // 16-Bit Turquoise Desert Water (Colorado River & Mill Creek)
    waterBank: '#b88556',
    waterDeep: '#226c82',
    waterMid: '#318ea6',
    waterLight: '#59bdd1',
    waterFoam: '#c4eff5',
    waterSparkle: '#f0fcff',

    // Detailed Roads, Brick Sidewalks & Plazas
    roadBase: '#685d54',
    roadGrainA: '#73675d',
    roadGrainB: '#5c524a',
    roadEdge: '#473e37',
    roadLine: '#ebd078',
    sidewalk: '#dcc8a6',
    sidewalkBrick: '#ceb58c',
    sidewalkLight: '#ead9bc',
    sidewalkBorder: '#967c58',
    plazaGravel: '#dfbe8e',
    plazaTile: '#d1ac77',
    plazaTileLight: '#ebd0a4',

    // Cozy Wood, Stone & Outlines
    outline: '#2b160c',
    stoneLight: '#a6988a',
    stoneMid: '#85776b',
    stoneDark: '#5e5249',
    woodLight: '#cf8c4e',
    woodMid: '#96592d',
    woodDark: '#5c3218',
    windowDay: '#6cb0cc',
    windowDayDark: '#48829e',
    windowGlow: '#ffe073',
    windowGlowHot: '#fff9cc',
  };

  ns.TIME_PRESETS = {
    morning: {
      tint: 'rgba(255, 222, 173, 0.14)',
      warmGlow: 'rgba(255, 240, 200, 0.06)',
      lightsOn: false,
      stars: false,
      skyLabel: 'Morning',
    },
    noon: {
      tint: 'rgba(255, 255, 255, 0)',
      lightsOn: false,
      stars: false,
      skyLabel: 'High Noon',
    },
    sunset: {
      tint: 'rgba(209, 76, 36, 0.24)',
      warmGlow: 'rgba(255, 166, 77, 0.16)',
      lightsOn: true,
      stars: false,
      skyLabel: 'Moab Sunset',
    },
    night: {
      tint: 'rgba(18, 22, 54, 0.56)',
      lightsOn: true,
      stars: true,
      skyLabel: 'Starry Night',
    },
  };
})(window.MoabMap);
