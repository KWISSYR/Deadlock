// config.js — single source of truth for DEADLOCK v1.0.0
// Assumption: relative module imports use "./name.js" form (Bloxd docs confirm
// import/export and flat files; exact local specifier not documented).

export const CONFIG = {
  version: "1.0.0",
  roundDuration: 60,
  roundsToWin: 5,
  queueCountdown: 5,
  roundCountdown: 3,
  intermission: 4,
  introSeconds: 4,
  suddenDeathDuration: 20,
  suddenDeathGraceMs: 3000,
  voteSeconds: 10,
  revolverCooldownMs: 1450,
  revolverReloadMs: 1450,
  revolverRange: 80,
  knifeThrowCooldownMs: 1650,
  knifeMeleeCooldownMs: 650,
  knifeSpeed: 38,
  knifeRange: 50,
  knifeRadius: 0.18,
  knifeGravity: 0,
  meleeRange: 3.1,
  meleeHalfAngleDeg: 38,
  knifeMoveBonus: 1.05,
  hitbox: { w: 0.6, h: 1.8 },
  queuePollMs: 200,
  roundTimerMs: 200,
  hudMs: 250,
  lobbyFxMs: 500,
  maxParticlesPerTick: 24,
  buildBudgetMs: 6,
  voidY: 40,
  arenaCopies: { sunset: 1, neon: 1, frost: 1 },
  charBudget: 512000,
  maxRounds: 15,
  suddenDeathShrinkTo: 12
};

export const OWNER = {
  username: "kwissyr",
  tagStar: "\u2605",
  tag: "[OWNER]",
  colours: {
    star: "#FFEA70",
    bracket: "#FFB300",
    owner: "#FFD700",
    name: "#FFFFFF",
    chat: "#FFF4D6",
    admin: "#70E8FF",
    error: "#FF5555"
  },
  dbIdOverride: null
};

// All arena origins. Copy offset = copyIndex * 320 on z.
export const COORDS = {
  lobby: [0, 100, 0],
  sunset: [400, 100, 0],
  neon: [800, 100, 0],
  frost: [1200, 100, 0],
  // Per-mode spawn / spectator / centre are stored in MAP_META after build.
  // Pad centres are stored in PAD_DATA.
};

// Verified block names (from Bloxd block-names docs).
export const PALETTE = {
  // Lobby / general
  whiteConcrete: "White Concrete",
  cyanConcrete: "Cyan Concrete",
  redConcrete: "Red Concrete",
  blueConcrete: "Blue Concrete",
  orangeConcrete: "Orange Concrete",
  yellowConcrete: "Yellow Concrete",
  blackConcrete: "Black Concrete",
  grayConcrete: "Gray Concrete",
  whitePlanks: "White Planks",
  darkOak: "Dark Oak Wood Planks",
  // stone / foundation
  stone: "Stone",
  smoothStone: "Smooth Stone",
  stoneBricks: "Stone Bricks",
  mossyStoneBricks: "Mossy Stone Bricks",
  crackedStoneBricks: "Cracked Stone Bricks",
  smoothSandstone: "Smooth Sandstone",
  sandstone: "Sandstone",
  // metals / accents
  goldBlock: "Block of Gold",
  ironBlock: "Block of Iron",
  blockOfQuartz: "Block of Quartz",
  chiseledQuartz: "Chiseled Block of Quartz",
  // glass
  glass: "Glass",
  cyanGlass: "Cyan Glass",
  redGlass: "Red Glass",
  orangeGlass: "Orange Glass",
  blueGlass: "Blue Glass",
  clearGlass: "Glass",
  // lights (visible)
  whiteTorch: "White Torch",
  cyanTorch: "Cyan Torch",
  redTorch: "Red Torch",
  orangeTorch: "Orange Torch",
  yellowTorch: "Yellow Torch",
  // invisible lights for accent glow
  invisibleWhiteLight: "Invisible White Light",
  invisibleCyanLight: "Invisible Cyan Light",
  invisibleRedLight: "Invisible Red Light",
  invisibleOrangeLight: "Invisible Orange Light",
  invisibleYellowLight: "Invisible Yellow Light",
  // water
  water: "Water",
  // leaves / decor
  mapleLeaves: "Maple Leaves",
  pineLeaves: "Pine Leaves",
  // saplings
  mapleSapling: "Maple Sapling",
  pineSapling: "Pine Sapling",
  // stairs / slabs (used for detail)
  stoneSlab: "Stone Slab",
  smoothStoneSlab: "Smooth Stone Slab",
  woodPlanksSlab: "White Planks",
  // rope / chain look
  ironBlockAlt: "Block of Iron",
  // paths
  smoothStonePath: "Smooth Stone",
  // decorative
  hayBale: "Hay Bale",
  woolWhite: "White Wool",
  woolCyan: "Cyan Wool",
  woolRed: "Red Wool",
  woolOrange: "Orange Wool",
  woolBlue: "Blue Wool",
  woolYellow: "Yellow Wool",
  // map-specific
  creamConcrete: "White Concrete",
  terracotta: "Orange Baked Clay",
  paleYellow: "Yellow Concrete",
  lightOrange: "Orange Concrete",
  turquoise: "Cyan Concrete",
  olive: "Lime Concrete",
  blue: "Blue Concrete",
  charcoal: "Black Concrete",
  darkGrey: "Gray Concrete",
  neonCyan: "Cyan Concrete",
  deepPurple: "Purple Concrete",
  magenta: "Magenta Concrete",
  electricBlue: "Blue Concrete",
  whiteLight: "White Concrete",
  snowWhite: "White Concrete",
  paleBlue: "Light Blue Concrete",
  metalGrey: "Gray Concrete",
  darkSteel: "Black Concrete",
  rustOrange: "Orange Concrete",
  safetyYellow: "Yellow Concrete",
  mutedCyan: "Cyan Concrete",
  darkWood: "Dark Oak Wood Planks"
};

// Sound map: event name -> { name, volume, rate }
export const SOUNDS = {
  queueJoin: { name: "coin", volume: 0.5, rate: 1 },
  queueLeave: { name: "doorClose", volume: 0.4, rate: 1 },
  queueTick: { name: "sonarBeep", volume: 0.3, rate: 1 },
  matchFound: { name: "crowdCheer", volume: 0.6, rate: 1 },
  mapPicked: { name: "uiClick", volume: 0.4, rate: 1 },
  roundCountdown: { name: "game_start_countdown_01", volume: 0.5, rate: 1 },
  roundStart: { name: "game_start_countdown_final", volume: 0.7, rate: 1 },
  revolverShot: { name: "pistol_shot_01", volume: 0.8, rate: 1 },
  revolverReload: { name: "pistol_cock_01", volume: 0.6, rate: 1 },
  weaponReady: { name: "pistol_magazine_load_01", volume: 0.4, rate: 1 },
  knifeSlash: { name: "swordSwing", volume: 0.5, rate: 1 },
  knifeThrow: { name: "pistol_shot_02", volume: 0.5, rate: 1 },
  knifeImpact: { name: "headshot_04", volume: 0.6, rate: 1 },
  elimination: { name: "exp_levelup", volume: 0.7, rate: 1 },
  roundWin: { name: "exp_levelup", volume: 0.7, rate: 1 },
  roundLose: { name: "lowDrum1", volume: 0.5, rate: 1 },
  matchWin: { name: "crowdCheer", volume: 0.8, rate: 1 },
  matchLose: { name: "lowDrum2", volume: 0.5, rate: 1 },
  shopOpen: { name: "chestOpen", volume: 0.4, rate: 1 },
  purchase: { name: "coinsDrop", volume: 0.5, rate: 1 },
  levelUp: { name: "exp_levelup", volume: 0.7, rate: 1 },
  ownerJoin: { name: "trumpetFlare", volume: 0.7, rate: 1 },
  countdown3: { name: "game_start_countdown_03", volume: 0.5, rate: 1 },
  countdown2: { name: "game_start_countdown_02", volume: 0.5, rate: 1 },
  countdown1: { name: "game_start_countdown_01", volume: 0.5, rate: 1 },
  fight: { name: "game_start_countdown_final", volume: 0.8, rate: 1 },
  suddenDeath: { name: "bassattack", volume: 0.6, rate: 1 }
};

// Map metadata — built by world modules, declared here for type reference.
export const MAP_META = {
  sunset: {
    id: "sunset",
    name: "Sunset District",
    origin: [400, 100, 0],
    palette: "sunset",
    copies: 1
  },
  neon: {
    id: "neon",
    name: "Neon Junction",
    origin: [800, 100, 0],
    palette: "neon",
    copies: 1
  },
  frost: {
    id: "frost",
    name: "Frostline Facility",
    origin: [1200, 100, 0],
    palette: "frost",
    copies: 1
  }
};

// Queue pad data: [modeSize, team, centreX, centreY, centreZ, size]
// Team A = 0 (cyan), Team B = 1 (red). Placed by lobby.js.
export const PAD_DATA = [
  // 1v1 pair
  [1, 0, -22, 100, -35, 5],
  [1, 1, -22, 100, 35, 5],
  // 2v2 pair
  [2, 0, -8, 100, -35, 7],
  [2, 1, -8, 100, 35, 7],
  // 3v3 pair
  [3, 0, 8, 100, -35, 8],
  [3, 1, 8, 100, 35, 8],
  // 4v4 pair
  [4, 0, 22, 100, -35, 9],
  [4, 1, 22, 100, 35, 9]
];

export const MODE_NAMES = ["1V1", "2V2", "3V3", "4V4"];
