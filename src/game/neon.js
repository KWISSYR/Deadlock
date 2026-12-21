// neon.js — Neon Junction map builder for DEADLOCK.
// Futuristic downtown at night. Origin COORDS.neon = [800, 100, 0].
// buildNeon(api) places the full map. MAP_META.neon exports bounds/spawns/spectator.

import { CONFIG, COORDS, MAP_META } from "./config.js";
import { S } from "./state.js";
import {
  makeBuilder, fillBox, floor, ring, cylinder, pillar,
  staircase, arch, line, path, octagon
} from "./geometry.js";
import {
  facade as archFacade, marketStall as archStall,
  skyscraper as archSkyscraper, railing as archRailing
} from "./architecture.js";
import {
  tree as propTree, planter as propPlanter, bench as propBench,
  streetLamp as propLamp, container as propContainer, hedge as propHedge
} from "./props.js";
import {
  bench as propBench2, streetLamp as propLamp2, chair as propChair2,
  table as propTable2, container as propContainer2
} from "./props2.js";
import { neonProps } from "./neonProps.js";
import { BLOCK_FONT } from "./propsFont.js";

// ── Map metadata ───────────────────────────────────────────────────────────────

const NEON_META = {
  id: "neon",
  name: "Neon Junction",
  origin: [800, 100, 0],
  bounds: {
    1: { minX: -30, maxX: 30, minZ: -28, maxZ: 28 },
    2: { minX: -34, maxX: 34, minZ: -32, maxZ: 32 },
    3: { minX: -42, maxX: 42, minZ: -36, maxZ: 36 },
    4: { minX: -50, maxX: 50, minZ: -44, maxZ: 44 }
  },
  spawns: {
    1: { A: [-30, 101, -5], B: [32, 101, 15]  },
    2: { A: [-32, 101, -3], B: [34, 101, 17]  },
    3: { A: [-34, 101, -5], B: [36, 101, 19]  },
    4: { A: [-36, 101, -7], B: [38, 101, 21]  }
  },
  spectator: {
    1: [0, 112, 5],  2: [0, 112, 4],  3: [0, 112, 3],  4: [0, 112, 2]
  },
  center: [0, 100, 5]
};

// ── Palette ────────────────────────────────────────────────────────────────────

const PAL = {
  black:          "Black Concrete",
  charcoal:       "Black Concrete",
  darkGrey:       "Gray Concrete",
  neonCyan:       "Cyan Concrete",
  deepPurple:     "Purple Concrete",
  magenta:        "Magenta Concrete",
  electricBlue:   "Blue Concrete",
  whiteLight:     "White Concrete",
  yellowRoad:     "Yellow Concrete",
  whitePlanks:    "White Planks",
  glass:          "Glass",
  cyanGlass:      "Cyan Glass",
  magentaGlass:   "Magenta Glass",
  blueGlass:      "Blue Glass",
  goldBlock:      "Block of Gold",
  ironBlock:      "Block of Iron",
  stoneBricks:    "Stone Bricks",
  darkStone:      "Dark Oak Wood Planks",
  smoothStone:    "Smooth Stone",
  stoneSlab:      "Smooth Stone Slab",
  water:          "Water",
  invisibleCyan:  "Invisible Cyan Light",
  invisibleWhite: "Invisible White Light",
  invisibleMagenta:"Invisible Magenta Light",
  invisibleBlue:  "Invisible Blue Light",
  whiteConcrete:  "White Concrete",
  grayConcrete:   "Gray Concrete",
  redConcrete:    "Red Concrete"
};

// ── Text helper ────────────────────────────────────────────────────────────────

function renderText(b, text, x, y, z, block, sp) {
  sp = sp || 4;
  for (let i = 0; i < text.length; i++) {
    const rows = BLOCK_FONT[text[i]];
    if (!rows) continue;
    const lx = x + i * sp;
    for (let r = 0; r < 7; r++) {
      const bits = rows[r];
      for (let c = 0; c < 5; c++) {
        if (bits & (1 << (4 - c))) b.put(lx + c, y + r, z, block);
      }
    }
  }
}

// ── Main builder ───────────────────────────────────────────────────────────────

function* buildNeon(api) {
  const origin = COORDS.neon;
  const b = makeBuilder(api, origin, {
    minX: -62, maxX: 62, minY: 68, maxY: 135, minZ: -56, maxZ: 56
  }, { angle: 0 });
  const P = PAL;

  // ── Base ground + sea ─────────────────────────────────────────────────────────
  // Dark city ground
  fillBox(b, -50, 100, -44, 50, 100, 44, P.black);
  fillBox(b, -50, 101, -44, 50, 101, 44, P.charcoal);
  // Sea south and north
  fillBox(b, -54, 100, 20, 54, 100, 60, P.water);
  fillBox(b, -54, 100, -56, -20, 100, -44, P.water);
  // Edge retaining walls
  fillBox(b, -50, 100, -44, 50, 100, -43, P.stoneBricks);
  fillBox(b, -50, 100,  44, 50, 100,  43, P.stoneBricks);
  for (let x = -50; x <= 50; x++) {
    b.put(x, 100, -44, P.stoneBricks);
    b.put(x, 100,  44, P.stoneBricks);
  }

  // ── Roads ─────────────────────────────────────────────────────────────────────
  // Main E-W road (3 lanes each direction implied)
  fillBox(b, -5, 102, -22, 35, 102, 22, P.darkGrey);
  // Centre divider (double yellow)
  fillBox(b, -5, 103, 0, 35, 103, 0, P.yellowRoad);
  fillBox(b, -5, 103, 1, 35, 103, 1, P.yellowRoad);
  // Lane markings (dashed centre)
  for (let x = -4; x <= 34; x += 4) {
    b.put(x, 103, 0, P.yellowRoad);
    b.put(x, 103, 1, P.yellowRoad);
  }
  // Sidewalks
  fillBox(b, -5, 102, -22, -5, 102, -18, P.smoothStone);
  fillBox(b, 35, 102, -18, 35, 102, 22, P.smoothStone);
  // N-S lane (through plaza)
  fillBox(b, 8, 102, -10, 8, 102, 22, P.darkGrey);

  // ── HELPER: building ──────────────────────────────────────────────────────────
  function building(fx, fy, fz, w, d, h, paletteExtra) {
    const pb = { ...P, ...paletteExtra };
    archFacade(b, fx, fy, fz, w, d, h, pb, { awning: true });
    // Roof detail: neon strip
    for (let x = fx; x <= fx + w; x++)
      b.put(x, fy + h, fz + d, P.neonCyan);
    for (let x = fx; x <= fx + w; x++)
      b.put(x, fy + h, fz, P.neonCyan);
    // Windows on roof (glowing)
    for (let x = fx + 1; x < fx + w - 1; x += 2)
      for (let z = fz + 1; z < fz + d - 1; z += 2) {
        if ((x + z) % 3 === 0) b.put(x, fy + h - 1, z, P.cyanGlass);
      }
  }

  // ── SPAWN A: Parking Garage (NW: x=-38..-20, z=-18..-8) ────────────────────
  // Base
  fillBox(b, -38, 100, -18, -20, 100, -8, P.darkGrey);
  // 3-level concrete structure
  for (let level = 0; level < 3; level++) {
    const yBase = 101 + level;
    // Floor slab
    fillBox(b, -37, yBase, -17, -21, yBase, -9, P.smoothStone);
    // Pillars (alternating sides per level)
    if (level % 2 === 0) {
      for (let x = -36; x <= -22; x += 4)
        pillar(b, x, yBase, -17, 3, P.charcoal);
      for (let z = -16; z <= -10; z += 3)
        pillar(b, -36, yBase, z, 3, P.charcoal);
    } else {
      for (let x = -36; x <= -22; x += 4)
        pillar(b, x, yBase, -9, 3, P.charcoal);
      for (let z = -16; z <= -10; z += 3)
        pillar(b, -22, yBase, z, 3, P.charcoal);
    }
    // Neon strip on edge
    for (let x = -37; x <= -21; x++)
      b.put(x, yBase + 1, -17, P.neonCyan);
  }
  // Entrance ramp
  for (let x = -35; x <= -25; x++) {
    b.put(x, 101 + Math.floor((x + 25) / 3), -17, P.smoothStone);
    b.put(x, 101 + Math.floor((x + 25) / 3), -9, P.smoothStone);
  }
  // Exit lane markings
  fillBox(b, -25, 102, -17, -21, 102, -9, P.darkGrey);
  // "PARK" sign
  renderText(b, "PARK", -29, 105, -13, P.neonCyan, 3);

  // ── ARCADE LANE (x=-22..-2, z=-20..-8) ─────────────────────────────────────
  // Road/pavement
  fillBox(b, -22, 102, -20, -2, 102, -8, P.smoothStone);
  // Back alley (z=-20 side)
  fillBox(b, -22, 102, -22, -2, 102, -20, P.charcoal);
  // Arcade building (main)
  archFacade(b, -20, 100, -18, 10, 7, 6, P, { awning: true });
  // Neon strip facade
  for (let x = -20; x <= -10; x++) {
    b.put(x, 105, -18, P.neonCyan);
    b.put(x, 105, -11, P.neonCyan);
  }
  // Arcade machines inside (front row)
  for (let i = 0; i < 3; i++) {
    fillBox(b, -19 + i * 3, 101, -17, -18 + i * 3, 103, -14, P.charcoal);
    b.put(-19 + i * 3, 102, -16, P.cyanGlass);
    b.put(-18 + i * 3, 102, -16, P.magentaGlass);
    b.put(-17 + i * 3, 102, -16, P.blueGlass);
  }
  // Food stall in arcade
  archStall(b, -13, 100, -12, 4, 3, P, { awning: true });
  // Vending machine
  neonProps.vendingMachine(b, -11, 100, -16, P);
  // Neon sign above arcade
  renderText(b, "ARCADE", -14, 107, -14, P.magentaGlass, 3);
  // Neon strip on roof
  for (let x = -20; x <= -10; x++)
    b.put(x, 106, -18, P.magentaGlass);
  // Elevated walkway (back of arcade)
  fillBox(b, -20, 104, -22, -10, 104, -22, P.glass);
  fillBox(b, -20, 103, -22, -10, 103, -22, P.glass);
  // Back alley machines (side street)
  for (let i = 0; i < 2; i++) {
    archStall(b, -16 - i * 4, 100, -20, 3, 3, P, { awning: false });
  }
  // Street lamps (arcade front)
  propLamp2(b, -19, 102, -18, P, { light: P.invisibleCyan, height: 5 });
  propLamp2(b, -14, 102, -18, P, { light: P.invisibleCyan, height: 5 });
  propLamp2(b, -9,  102, -18, P, { light: P.invisibleCyan, height: 5 });
  // Hanging flag with neon glow
  b.put(-14, 107, -14, P.invisibleMagenta);

  // ── MAIN CROSSING (x=-2..20, z=-18..18) ────────────────────────────────────
  // Roads already placed globally; here add central island
  // Central island (traffic island in middle of road)
  fillBox(b, -2, 102, -4, 4, 102, 4, P.smoothStone);
  ring(b, 1, 102, 0, 1, 3, P.neonCyan);
  // Zebra crossings (N-S road at x=8)
  for (let z = -8; z <= 8; z += 2) {
    for (let x = 6; x <= 10; x++)
      b.put(x, 102, z, P.whiteLight);
  }
  // Zebra crossings (E-W road at z=0)
  for (let x = -4; x <= 4; x += 2) {
    for (let z = -2; z <= 2; z++)
      b.put(x, 102, z, P.whiteLight);
  }
  // Traffic lights (4 corners)
  for (const [tx, tz] of [[-5, -18], [-5, 18], [35, -18], [35, 18]]) {
    pillar(b, tx, 102, tz, 3, P.darkStone);
    b.put(tx, 104, tz, P.redConcrete);
    b.put(tx, 105, tz, P.yellowRoad);
    b.put(tx, 106, tz, P.neonCyan);
  }
  // City bus landmark (center, E-W road)
  neonProps.cityBus(b, 10, 101, -2, P);
  // Taxi rank (east side of bus)
  for (let i = 0; i < 2; i++)
    neonProps.taxiCab(b, 16 + i * 5, 101, -2, P);
  // Street lamps along crossing
  for (let x = -2; x <= 18; x += 4)
    propLamp2(b, x, 102, -18, P, { light: P.invisibleBlue, height: 5 });
  for (let x = -2; x <= 18; x += 4)
    propLamp2(b, x, 102,  18, P, { light: P.invisibleBlue, height: 5 });
  // Overhead neon sign: "NEON JUNCTION"
  renderText(b, "NEON JUNCTION", 6, 108, 0, P.magentaGlass, 3);
  // Neon strip on buildings flanking crossing
  for (let x = -2; x <= 4; x++)
    b.put(x, 105, 18, P.neonCyan);
  for (let x = 14; x <= 20; x++)
    b.put(x, 105, -18, P.neonCyan);

  // ── METRO ENTRY (x=20..32, z=-18..18, sunken) ──────────────────────────────
  // Metro wall (separates from Hotel Plaza)
  fillBox(b, 20, 100, -18, 32, 100, 18, P.charcoal);
  // Sunken underpass (V-shaped cut)
  for (let z = -16; z <= 16; z += 2) {
    const depth = Math.floor(Math.abs(z) / 2);
    for (let x = 21; x <= 31; x++) {
      b.put(x, 100 - depth, z, P.smoothStone);
      b.put(x, 100 - depth - 1, z, P.smoothStone);
    }
  }
  // Tiled walls (striped pattern)
  for (let z = -16; z <= 16; z += 2) {
    for (let h = 0; h < 3; h++) {
      const stripe = (z + h) % 2 === 0 ? P.magentaGlass : P.neonCyan;
      b.put(20, 100 - h, z, stripe);
      b.put(32, 100 - h, z, stripe);
    }
  }
  // Pillars along underpass
  for (let z = -14; z <= 14; z += 4) {
    pillar(b, 22, 100, z, 3, P.darkStone);
    pillar(b, 30, 100, z, 3, P.darkStone);
  }
  // Ceiling lights (glowing)
  for (let z = -12; z <= 12; z += 4)
    b.put(26, 96, z, P.cyanGlass);
  for (let z = -12; z <= 12; z += 4)
    b.put(26, 96, z, P.invisibleCyan);
  // Subway entrance stairs (two entrances + central)
  for (const [ex, ez] of [[22, -14], [22, 14], [26, 0]]) {
    for (let s = 0; s < 4; s++) {
      const dy = Math.floor(s / 1.5);
      fillBox(b, ex - 1, 100 - s - dy, ez - 1, ex + 1, 100 - s - dy, ez + 1, P.smoothStone);
    }
  }
  // Metro entrance doors (glass)
  for (const [ex, ez] of [[22, -14], [22, 14], [26, 0]]) {
    b.put(ex, 100, ez, P.cyanGlass);
    b.put(ex, 101, ez, P.cyanGlass);
    b.put(ex, 102, ez, P.cyanGlass);
  }
  // Warning stripes (yellow/black) along underpass
  for (let z = -14; z <= 14; z += 2) {
    for (let s = 0; s < 3; s++) {
      if ((Math.floor(z) + s) % 2 === 0)
        b.put(20, 100 - s, z, P.yellowRoad);
      else
        b.put(20, 100 - s, z, P.black);
      if ((Math.floor(z) + s) % 2 === 0)
        b.put(32, 100 - s, z, P.yellowRoad);
      else
        b.put(32, 100 - s, z, P.black);
    }
  }
  // "METRO" sign
  renderText(b, "METRO", 26, 106, 0, P.neonCyan, 3);
  // Subway train (static, decorative) inside underpass
  neonProps.subwayTrain(b, 26, 96, 0, P);
  // Metro station pillars (glowing)
  for (let z = -10; z <= 10; z += 5) {
    pillar(b, 26, 97, z, 2, P.darkStone);
    b.put(26, 97, z, P.invisibleCyan);
  }

  // ── HOTEL PLAZA SPAWN B (NE: x=32..38, z=-18..18) ──────────────────────────
  // Plaza floor
  fillBox(b, 32, 102, -18, 38, 102, 18, P.smoothStone);
  // Hotel facade (large)
  archFacade(b, 33, 100, -16, 6, 7, 5, P, { awning: true });
  // Hotel sign
  renderText(b, "HOTEL", 35, 106, -14, P.neonCyan, 3);
  // Neon strip on hotel
  for (let x = 33; x <= 39; x++)
    b.put(x, 105, -16, P.neonCyan);
  for (let x = 33; x <= 39; x++)
    b.put(x, 105, -9, P.neonCyan);
  // Lobby entrance
  for (let h = 0; h < 4; h++)
    for (let w = 0; w < 2; w++)
      b.put(35 + w, 101 + h, -9, P.glass);
  // Lobby interior (light)
  fillBox(b, 35, 101, -7, 37, 103, -7, P.whiteLight);
  // Benches outside hotel
  propBench2(b, 32, 102, -14, 0, P, { length: 2 });
  propBench2(b, 32, 102, 14, 0, P, { length: 2 });
  // Planters
  propPlanter(b, 33, 102, -14, 2, P);
  propPlanter(b, 33, 102, 14, 2, P);
  // "SPAWN B" indicator
  renderText(b, "HOTEL PLAZA", 34, 107, -10, P.whiteLight, 3);

  // ── Skyline (perimeter skyscrapers) ──────────────────────────────────────────
  const footprints = [
    [-48, -44, 8, 6, 12],
    [-48, -28, 7, 5,  9],
    [-48, -10, 9, 7, 14],
    [-48,   8, 8, 6, 10],
    [-48,  22, 7, 5, 11],
    [-48,  38, 8, 6, 13],
    [-36,  48, 6, 4,  9],
    [ 36,  48, 7, 5, 10],
    [ 48,  38, 8, 6, 12],
    [ 48,  22, 7, 5,  9],
    [ 48,  10, 9, 7, 15],
    [ 48, -10, 8, 6, 11],
    [ 48, -28, 7, 5, 10],
    [ 48, -44, 8, 6, 13],
    [-42, -44, 6, 5, 8],
    [ 42, -44, 6, 5, 8],
  ];
  for (const [fx, fz, w, d, h] of footprints) {
    archSkyscraper(b, fx, 100, fz, w, h, Math.floor(h / 3) + 1, P, { ledges: true });
    // Rooftop neon strip
    for (let x = fx; x <= fx + w; x++)
      b.put(x, 100 + h, fz + d, P.neonCyan);
    for (let x = fx; x <= fx + w; x++)
      b.put(x, 100 + h, fz, P.neonCyan);
    // Antennas
    pillar(b, fx + Math.floor(w / 2), 100 + h, fz + d, 3, P.darkStone);
    pillar(b, fx + Math.floor(w / 2), 100 + h, fz, 3, P.darkStone);
    b.put(fx + Math.floor(w / 2), 100 + h + 2, fz + d, P.invisibleWhite);
  }
  // Ground-level neon strips along entire skyline
  for (let x = -48; x <= 48; x++)
    for (const z of [-44, 48]) {
      if (x % 3 === 0) b.put(x, 102, z, P.neonCyan);
    }

  // ── Street decorations ───────────────────────────────────────────────────────
  for (let i = 0; i < 8; i++) {
    const x = -40 + i * 10;
    propBench2(b, x, 102, -20, 0, P, { length: 2 });
    propPlanter(b, x, 102, 20, 2, P);
  }
  // Hanging neon strip lights (between buildings)
  for (let z = -40; z <= 40; z += 20) {
    for (let x = -45; x <= 45; x += 15) {
      b.put(x, 108, z, P.cyanGlass);
      b.put(x, 108, z, P.invisibleWhite);
    }
  }

  // ── Map title ────────────────────────────────────────────────────────────────
  renderText(b, "NEON JUNCTION", 4, 108, -44, P.magentaGlass, 3);

  // ── Register in state ────────────────────────────────────────────────────────
  MAP_META.neon.bounds    = NEON_META.bounds;
  MAP_META.neon.spawns    = NEON_META.spawns;
  MAP_META.neon.spectator = NEON_META.spectator;
  MAP_META.neon.center    = NEON_META.center;
  S.arenas[JSON.stringify(origin)] = {
    map: "neon", origin, state: "UNBUILT", built: false
  };

  yield { type: "done" };
}

export { buildNeon, NEON_META };
