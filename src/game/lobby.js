// lobby.js — The Skyline lobby builder for DEADLOCK.
// buildLobby(api) places the full lobby: island, paths, 8 pads,
// fountain, spawn plaza, shop, leaderboard terrace, decorations.
// All sub-jobs are also exported individually for !build* commands.

import { CONFIG, OWNER, PALETTE, COORDS, PAD_DATA, MODE_NAMES } from "./config.js";
import { S } from "./state.js";

// Geometry + architecture + props — all helpers.
import {
  makeBuilder, fillBox, floor, wall, circle, ring, cylinder, pillar,
  staircase, arch, path, floatingIsland
} from "./geometry.js";

import {
  window as archWindow, doorway as archDoorway, roof as archRoof,
  balcony as archBalcony, villa as archVilla, shopFront as archShopFront,
  pergola as archPergola, railing as archRailing,
  marketStall as archMarketStall, facade as archFacade,
  reactor as archReactor, industrialPipe as archPipe
} from "./architecture.js";

import {
  tree as propTree, pineTree as propPine, ornamentalTree as propOrnamental,
  planter as propPlanter, hedge as propHedge, flowerBed as propFlowerBed,
  rockFormation as propRock, bench as propBench, streetLamp as propLamp,
  table as propTable, chair as propChair, umbrella as propUmbrella,
  container as propContainer, truck as propTruck, bus as propBus,
  forklift as propForklift, computerDesk as propDesk, vendingMachine as propVending
} from "./props.js";

import { BLOCK_FONT } from "./propsFont.js";

// ── Palette ────────────────────────────────────────────────────────────────────

const LB = PALETTE;

function lobbyPalette() {
  return {
    stone: LB.stone,
    smoothStone: LB.smoothStone,
    stoneBricks: LB.stoneBricks,
    mossyStoneBricks: LB.mossyStoneBricks,
    crackedStoneBricks: LB.crackedStoneBricks,
    smoothSandstone: LB.smoothSandstone,
    sandstone: LB.sandstone,
    goldBlock: LB.goldBlock,
    ironBlock: LB.ironBlock,
    blockOfQuartz: LB.blockOfQuartz,
    chiseledQuartz: LB.chiseledQuartz,
    glass: LB.glass,
    cyanGlass: LB.cyanGlass,
    redGlass: LB.redGlass,
    orangeGlass: LB.orangeGlass,
    blueGlass: LB.blueGlass,
    whiteTorch: LB.whiteTorch,
    cyanTorch: LB.cyanTorch,
    redTorch: LB.redTorch,
    orangeTorch: LB.orangeTorch,
    yellowTorch: LB.yellowTorch,
    invisibleWhiteLight: LB.invisibleWhiteLight,
    invisibleCyanLight: LB.invisibleCyanLight,
    invisibleRedLight: LB.invisibleRedLight,
    invisibleOrangeLight: LB.invisibleOrangeLight,
    invisibleYellowLight: LB.invisibleYellowLight,
    water: LB.water,
    mapleLeaves: LB.mapleLeaves,
    pineLeaves: LB.pineLeaves,
    mapleSapling: LB.mapleSapling,
    pineSapling: LB.pineSapling,
    stoneSlab: LB.stoneSlab,
    smoothStoneSlab: LB.smoothStoneSlab,
    whitePlanks: LB.whitePlanks,
    darkOak: LB.darkOak,
    woolWhite: LB.woolWhite,
    woolCyan: LB.woolCyan,
    woolRed: LB.woolRed,
    woolOrange: LB.woolOrange,
    woolBlue: LB.woolBlue,
    woolYellow: LB.woolYellow,
    whiteConcrete: LB.whiteConcrete,
    cyanConcrete: LB.cyanConcrete,
    redConcrete: LB.redConcrete,
    blueConcrete: LB.blueConcrete,
    orangeConcrete: LB.orangeConcrete,
    yellowConcrete: LB.yellowConcrete,
    blackConcrete: LB.blackConcrete,
    grayConcrete: LB.grayConcrete,
  };
}

// ── Builder factory ────────────────────────────────────────────────────────────

function makeLBBuilder(api, origin) {
  return makeBuilder(api, origin, {
    minX: -70, maxX: 70, minY: 70, maxY: 145, minZ: -70, maxZ: 70
  }, { angle: 0, mirrorX: false, mirrorZ: false });
}

// ── Block text helper ───────────────────────────────────────────────────────────

// Renders a string in the 5x7 BLOCK_FONT at (bx, by, bz), colour block.
function renderText(builder, text, bx, by, bz, block, spacing) {
  const sp = spacing || 4;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const rows = BLOCK_FONT[ch];
    if (!rows) continue;
    const lx = bx + i * sp;
    for (let row = 0; row < 7; row++) {
      const bits = rows[row];
      for (let col = 0; col < 5; col++) {
        if (bits & (1 << (4 - col))) {
          builder.put(lx + col, by + row, bz, block);
        }
      }
    }
  }
}

// ── Island ──────────────────────────────────────────────────────────────────────

export function* buildIsland(api) {
  const origin = COORDS.lobby;
  const b = makeLBBuilder(api, origin);
  const p = lobbyPalette();

  // Base island ~110x110 at origin [0,100,0]
  floatingIsland(b, 0, 0, 0, 54, p, {
    vines: true,
    waterfalls: true,
    vineBlock: "Vines"
  });

  // Smooth the top surface
  fillBox(b, -42, 1, -42, 42, 1, 42, p.smoothStoneSlab);

  // Main paths (smooth stone slabs)
  // North (to leaderboard)
  path(b, 0, 2, -50, 0, 2, -20, 2, p);
  // South (to spawn)
  path(b, 0, 2, 50, 0, 2, 20, 2, p);
  // West (to A pads)
  path(b, -50, 2, 0, -20, 2, 0, 2, p);
  // East (to B pads)
  path(b, 50, 2, 0, 20, 2, 0, 2, p);

  // Substructure pillars on the underside rim
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const r = 53;
    const px = Math.round(Math.cos(angle) * r);
    const pz = Math.round(Math.sin(angle) * r);
    pillar(b, px, -5, pz, 5, p.stoneBricks);
  }

  // Hanging vines from underside (scattered)
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const r = 51;
    const vx = Math.round(Math.cos(angle) * r);
    const vz = Math.round(Math.sin(angle) * r);
    for (let h = 1; h <= 3; h++) {
      b.put(vx, -h, vz, "Vines");
    }
  }

  yield { type: "blocks", count: 1 };
}

// ── Queue pads ─────────────────────────────────────────────────────────────────

function padPalette(team) {
  return team === 0
    ? {
        floor: LB.cyanConcrete, ring: LB.blueConcrete,
        border: LB.whiteConcrete, accent: LB.cyanGlass,
        light: LB.invisibleCyanLight, pillar: LB.darkOak, gold: LB.goldBlock, stone: LB.stoneBricks
      }
    : {
        floor: LB.redConcrete, ring: LB.orangeConcrete,
        border: LB.whiteConcrete, accent: LB.redGlass,
        light: LB.invisibleRedLight, pillar: LB.darkOak, gold: LB.goldBlock, stone: LB.stoneBricks
      };
}

export function* buildPad(api, centreX, centreY, centreZ, size, teamIdx) {
  const origin = COORDS.lobby;
  const b = makeLBBuilder(api, origin);
  const p = padPalette(teamIdx);
  const half = size / 2;
  const y = 100;

  // Foundation slab (2-block high, slightly larger)
  fillBox(b, centreX - half - 1, y - 1, centreZ - half - 1,
    centreX + half + 1, y + 1, centreZ + half + 1, p.stone);

  // Outer ring (dark)
  fillBox(b, centreX - half - 0.5, y, centreZ - half - 0.5,
    centreX + half + 0.5, y, centreZ + half + 0.5, p.ring);

  // Inner floor (bright team colour)
  fillBox(b, centreX - half + 1, y + 1, centreZ - half + 1,
    centreX + half - 1, y + 1, centreZ + half - 1, p.floor);

  // Gold trim on top surface edge
  fillBox(b, centreX - half + 1, y + 1, centreZ - half + 1,
    centreX + half - 1, y + 1, centreZ + half - 1, p.gold);

  // Four corner pillars
  for (const [ox, oz] of [
    [-half + 0.5, -half + 0.5],
    [half - 0.5, -half + 0.5],
    [-half + 0.5, half - 0.5],
    [half - 0.5, half - 0.5],
  ]) {
    pillar(b, centreX + ox, y + 2, centreZ + oz, 3, p.pillar);
    b.put(centreX + ox, y + 5, centreZ + oz, p.gold);
  }

  // Overhead pergola posts
  const postH = 4;
  for (const [ox, oz] of [
    [-half + 0.5, -half + 0.5],
    [half - 0.5, -half + 0.5],
    [-half + 0.5, half - 0.5],
    [half - 0.5, half - 0.5],
  ]) {
    pillar(b, centreX + ox, y + 2, centreZ + oz, postH, p.stone);
  }

  // Top beams
  for (let x = -half + 0.5; x <= half - 0.5; x += 1) {
    b.put(centreX + x, y + 2 + postH, centreZ - half + 0.5, p.gold);
    b.put(centreX + x, y + 2 + postH, centreZ + half - 0.5, p.gold);
  }
  for (let z = -half + 0.5; z <= half - 0.5; z += 1) {
    b.put(centreX - half + 0.5, y + 2 + postH, centreZ + z, p.gold);
    b.put(centreX + half - 0.5, y + 2 + postH, centreZ + z, p.gold);
  }

  // Block lettering on the front face (mode + team)
  const labelZ = centreZ - half - 0.5;
  const labelY = y + 3;
  const labelX = centreX;
  const modeName = MODE_NAMES[teamIdx];
  for (let i = 0; i < modeName.length && i < 6; i++) {
    b.put(labelX - 2 + i, labelY, labelZ, p.accent);
    b.put(labelX - 2 + i, labelY + 1, labelZ, p.accent);
  }
  const teamLetter = teamIdx === 0 ? "A" : "B";
  b.put(labelX - 2, labelY, labelZ + 2, p.accent);
  b.put(labelX - 2, labelY + 1, labelZ + 2, p.accent);

  // Idle glow
  b.put(centreX, y + 2, centreZ, p.light);

  // Register queue state in S.queues (index = pad position in PAD_DATA)
  const padIdx = PAD_DATA.findIndex(
    (pd) => pd[2] === centreX && pd[3] === centreY && pd[4] === centreZ
  );
  if (padIdx >= 0 && !S.queues[padIdx]) {
    S.queues[padIdx] = {
      mode: size,
      team: teamIdx,
      state: "EMPTY",
      players: [],
      countdownAt: 0,
      lastPollAt: 0,
      centreX,
      centreZ,
      yBase: y
    };
  }

  yield { type: "blocks", count: 1 };
}

export function* buildAllPads(api) {
  for (const [modeSize, team, cx, cy, cz, size] of PAD_DATA) {
    yield* buildPad(api, cx, cy, cz, size, team);
  }
}

// ── Fountain ────────────────────────────────────────────────────────────────────

export function* buildFountain(api) {
  const origin = COORDS.lobby;
  const b = makeLBBuilder(api, origin);
  const p = lobbyPalette();
  const cx = 0, cy = 100, cz = 0;
  const r = 8;

  // Base octagonal-ish foundation
  fillBox(b, -r, cy - 1, -r, r, cy - 1, r, p.stoneBricks);
  fillBox(b, -r + 1, cy, -r + 1, r - 1, cy, r - 1, p.smoothStone);

  // Pond (water)
  fillBox(b, -5, cy + 1, -5, 5, cy + 1, 5, p.water);

  // Step rim around pond
  for (let x = -6; x <= 6; x++)
    for (let z = -6; z <= 6; z++) {
      const dist = Math.sqrt(x * x + z * z);
      if (dist > 5 && dist <= 6) b.put(x, cy + 1, z, p.stoneBricks);
    }

  // Outer decorative ring
  ring(b, cx, cy + 1, cz, 6, 7.5, p.goldBlock);

  // Octagonal rim pillars (8-sided)
  for (let a = 0; a < 8; a++) {
    const angle = (a / 8) * Math.PI * 2;
    const px = Math.round(Math.cos(angle) * 7);
    const pz = Math.round(Math.sin(angle) * 7);
    pillar(b, px, cy, pz, 2, p.goldBlock);
  }

  // Central cyan crystal
  cylinder(b, cx, cy + 1, cz, 2, 3, p.cyanGlass, true);
  b.put(cx, cy + 2, cz, p.invisibleCyanLight);
  b.put(cx, cy + 3, cz, p.invisibleCyanLight);

  // Top gold trim
  ring(b, cx, cy + 4, cz, 1.5, 2.5, p.goldBlock);

  // Four flower beds
  for (const [fx, fz] of [
    [5, 5], [-5, 5], [5, -5], [-5, -5]
  ]) {
    propPlanter(b, fx, cy + 1, fz, 2, p);
  }

  // Concentric pavement rings
  for (let rr = 3; rr <= 7; rr += 2) {
    ring(b, cx, cy, cz, rr - 0.5, rr + 0.5, p.smoothStoneSlab);
  }

  // Benches (N/S/E/W of fountain)
  propBench(b, 9, cy + 1, 0, 0, p, { length: 3 });
  propBench(b, -9, cy + 1, 0, 0, p, { length: 3 });
  propBench(b, 0, cy + 1, 9, 1, p, { length: 3 });
  propBench(b, 0, cy + 1, -9, 1, p, { length: 3 });

  // Ambient glow
  b.put(cx, cy, cz, p.invisibleCyanLight);

  yield { type: "blocks", count: 1 };
}

// ── Spawn plaza ────────────────────────────────────────────────────────────────

export function* buildSpawn(api) {
  const origin = COORDS.lobby;
  const b = makeLBBuilder(api, origin);
  const p = lobbyPalette();
  const sx = 0, sy = 100, sz = 20;

  // Plaza floor
  fillBox(b, -16, sy, sz - 5, 16, sy, sz + 15, p.smoothStoneSlab);
  fillBox(b, -16, sy - 1, sz - 5, 16, sy - 1, sz + 15, p.stoneBricks);

  // "DEADLOCK" title in gold block letters
  renderText(b, "DEADLOCK", sx - 8, sy + 2, sz + 5, p.goldBlock, 4);

  // "GUNS VS BLADES" subtitle in cyan
  renderText(b, "GUNS VS BLADES", sx - 10, sy + 10, sz + 5, p.cyanConcrete, 3);

  // Revolver sculpture (south-west)
  const revX = -7, revY = sy + 1, revZ = sz + 2;
  for (let dx = -2; dx <= 2; dx++)
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.sqrt(dx * dx + dz * dz) <= 2)
        b.put(revX + dx, revY + 2, revZ + dz, p.goldBlock);
    }
  fillBox(b, revX + 1, revY + 2, revZ + 2, revX + 4, revY + 3, revZ + 2, p.goldBlock);
  fillBox(b, revX - 2, revY + 1, revZ, revX - 1, revY + 3, revZ, p.darkOak);
  b.put(revX, revY + 1, revZ + 1, p.goldBlock);
  b.put(revX + 2, revY + 3, revZ + 2, p.invisibleYellowLight);

  // Knife sculpture (south-east)
  const knX = 7, knY = sy + 1, knZ = sz + 2;
  for (let i = 0; i < 6; i++)
    b.put(knX + i, knY + 2, knZ + 1, p.redGlass);
  fillBox(b, knX + 5, knY + 1, knZ + 2, knX + 7, knY + 3, knZ + 2, p.darkOak);
  b.put(knX + 7, knY + 2, knZ + 2, p.goldBlock);
  b.put(knX + 3, knY + 2, knZ + 2, p.invisibleRedLight);

  // Staircase
  staircase(b, -6, sy, sz + 8, 8, 4, 1, 1, 0, p.smoothStoneSlab);

  // Two blossom trees flanking the plaza
  propOrnamental(b, -12, sy, sz - 2, p, {});
  propOrnamental(b, 12, sy, sz - 2, p, {});

  yield { type: "blocks", count: 1 };
}

// ── Shop ────────────────────────────────────────────────────────────────────────

export function* buildShop(api) {
  const origin = COORDS.lobby;
  const b = makeLBBuilder(api, origin);
  const p = lobbyPalette();

  // Shop at west side (negative x)
  const sx = -35, sy = 100, sz = 0;

  // Simple building shell
  fillBox(b, sx, sy, sz, sx + 9, sy + 4, sz + 5, p.stoneBricks);
  fillBox(b, sx, sy - 1, sz, sx + 9, sy - 1, sz + 5, p.stone);
  fillBox(b, sx, sy, sz, sx + 9, sy, sz + 5, p.smoothStoneSlab);

  // Glass storefront
  for (let hh = 1; hh <= 3; hh++)
    for (let ww = 1; ww <= 7; ww++)
      b.put(sx + ww, sy + hh, sz + 4, p.glass);

  // Counter
  fillBox(b, sx + 1, sy + 2, sz + 2, sx + 8, sy + 2, sz + 3, p.goldBlock);

  // Awning
  for (let ww = 0; ww <= 9; ww++) {
    b.put(sx + ww, sy + 3, sz + 3, p.goldBlock);
    b.put(sx + ww, sy + 4, sz + 3, p.goldBlock);
  }

  // "SHOP" sign above
  renderText(b, "SHOP", sx + 5, sy + 4, sz + 4, p.goldBlock, 4);

  // 4 display pedestals (inside shop)
  const pedPos = [
    [sx + 2, sz + 1],
    [sx + 5, sz + 1],
    [sx + 2, sz + 3],
    [sx + 5, sz + 3],
  ];
  for (const [px, pz] of pedPos) {
    pillar(b, px, sy + 1, pz, 2, p.smoothStone);
    b.put(px, sy + 3, pz, p.goldBlock);
  }

  // Shop sign outside
  b.put(sx + 4, sy + 4, sz + 5, p.goldBlock);
  b.put(sx + 5, sy + 4, sz + 5, p.goldBlock);

  yield { type: "blocks", count: 1 };
}

// ── Leaderboard terrace ─────────────────────────────────────────────────────────

export function* buildLeaderboard(api) {
  const origin = COORDS.lobby;
  const b = makeLBBuilder(api, origin);
  const p = lobbyPalette();
  const lx = 0, ly = 100, lz = -45;

  // Terrace
  fillBox(b, -20, ly, lz - 5, 20, ly, lz + 5, p.smoothStoneSlab);
  fillBox(b, -20, ly - 1, lz - 5, 20, ly - 1, lz + 5, p.stoneBricks);

  // Three panels
  const panels = [
    { label: "TOP WINS", x: -12 },
    { label: "TOP KILLS", x: 0 },
    { label: "TOP STREAK", x: 12 },
  ];

  for (const panel of panels) {
    const px = panel.x;
    // Frame
    fillBox(b, px - 6, ly + 1, lz - 2, px + 6, ly + 6, lz + 2, p.stoneBricks);
    fillBox(b, px - 5, ly + 2, lz - 1, px + 5, ly + 5, lz + 1, p.smoothStone);
    // Gold border
    fillBox(b, px - 6, ly + 1, lz - 2, px + 6, ly + 1, lz + 2, p.goldBlock);
    fillBox(b, px - 6, ly + 6, lz - 2, px + 6, ly + 6, lz + 2, p.goldBlock);
    fillBox(b, px - 6, ly + 1, lz - 2, px - 6, ly + 6, lz + 2, p.goldBlock);
    fillBox(b, px + 6, ly + 1, lz - 2, px + 6, ly + 6, lz + 2, p.goldBlock);
    // Title
    renderText(b, panel.label, px - 4, ly + 2, lz, p.goldBlock, 3);

    // Podium (gold/silver/bronze colours)
    b.put(px, ly + 1, lz + 3, p.goldBlock);
    b.put(px, ly + 1, lz + 4, p.ironBlock);
    b.put(px, ly + 1, lz + 5, p.orangeConcrete);
  }

  // Trophy (centre)
  pillar(b, 0, ly + 1, lz + 5, 4, p.goldBlock);
  fillBox(b, -2, ly + 5, lz + 3, 2, ly + 5, lz + 7, p.goldBlock);
  b.put(0, ly + 6, lz + 5, p.goldBlock);
  b.put(0, ly + 5, lz + 5, p.invisibleYellowLight);

  // Flanking columns
  for (const cx2 of [-18, 18]) {
    pillar(b, cx2, ly, lz, 6, p.stoneBricks);
    b.put(cx2, ly + 6, lz, p.goldBlock);
  }

  // Plants
  for (const [px, pz] of [[-15, -2], [15, -2], [-15, 4], [15, 4]]) {
    propPlanter(b, px, ly, pz, 2, p);
  }

  yield { type: "blocks", count: 1 };
}

// ── Decorations ────────────────────────────────────────────────────────────────

export function* buildDecorations(api) {
  const origin = COORDS.lobby;
  const b = makeLBBuilder(api, origin);
  const p = lobbyPalette();

  // Benches around the perimeter
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const r = 42;
    const bx = Math.round(Math.cos(angle) * r);
    const bz = Math.round(Math.sin(angle) * r);
    const axis = Math.abs(Math.cos(angle)) > Math.abs(Math.sin(angle)) ? 0 : 1;
    propBench(b, bx, 100, bz, axis, p, { length: 2 });
  }

  // Suspended lanterns
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const r = 35;
    const lx = Math.round(Math.cos(angle) * r);
    const lz = Math.round(Math.sin(angle) * r);
    b.put(lx, 115, lz, p.invisibleWhiteLight);
    b.put(lx, 112, lz, p.goldBlock);
  }

  // Glass walkway (south)
  fillBox(b, -3, 101, 15, 3, 101, 23, p.glass);

  // Small decorative floating islands
  for (const [ix, iz] of [[-50, -50], [50, 50], [-50, 50]]) {
    floatingIsland(b, ix, 88, iz, 5, p, { vines: true, waterfalls: false });
  }

  // Planters along the path edges
  for (let i = 0; i < 8; i++) {
    const pos = i < 4 ? -30 + i * 10 : 30 - (i - 4) * 10;
    propPlanter(b, pos, 100, -35, 2, p);
    propPlanter(b, pos, 100, 35, 2, p);
  }

  // Hedges
  for (let i = 0; i < 4; i++) {
    const pos = -25 + i * 16;
    propHedge(b, pos, 101, -32, 4, 0, p, { height: 2 });
    propHedge(b, pos, 101, 32, 4, 0, p, { height: 2 });
  }

  yield { type: "blocks", count: 1 };
}

// ── Full lobby build ────────────────────────────────────────────────────────────

export function* buildLobby(api) {
  yield* buildIsland(api);
  yield* buildAllPads(api);
  yield* buildFountain(api);
  yield* buildSpawn(api);
  yield* buildShop(api);
  yield* buildLeaderboard(api);
  yield* buildDecorations(api);

  S.lobbyData.buildFlags.lobby = true;
  S.lobbyData.buildFlags.pads = true;
  S.lobbyData.buildFlags.fountain = true;
  S.lobbyData.buildFlags.spawn = true;
  S.lobbyData.buildFlags.shop = true;
  S.lobbyData.buildFlags.leaderboard = true;
  S.lobbyData.buildFlags.decorations = true;

  yield { type: "done" };
}

// ── Sub-job registry for !build* commands ─────────────────────────────────────

export const LOBBY_SUB_JOBS = {
  island: buildIsland,
  pads: buildAllPads,
  fountain: buildFountain,
  spawn: buildSpawn,
  shop: buildShop,
  leaderboard: buildLeaderboard,
  decorations: buildDecorations,
};

// ── Default spawn / spectator points ──────────────────────────────────────────

export const DEFAULT_SPAWN = {
  lobby: [0, 101, 0],
  sunset: [400, 101, -22],
  neon: [800, 101, -22],
  frost: [1200, 101, -22],
};

export const DEFAULT_SPECTATOR = {
  sunset: [400, 112, 0],
  neon: [800, 112, 0],
  frost: [1200, 112, 0],
};
