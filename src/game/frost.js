// frost.js — Frostline Facility map builder for DEADLOCK.
// Snowy industrial research station. Origin COORDS.frost = [1200, 100, 0].
// buildFrost(api) places the full map. MAP_META.frost exports bounds/spawns/spectator.

import { CONFIG, COORDS, MAP_META } from "./config.js";
import { S } from "./state.js";
import {
  makeBuilder, fillBox, floor, ring, cylinder, pillar,
  staircase, arch, line, path, octagon
} from "./geometry.js";
import {
  window as archWindow, doorway as archDoorway, facade as archFacade,
  railing as archRailing
} from "./architecture.js";
import {
  tree as propTree, pineTree as propPine, planter as propPlanter,
  hedge as propHedge, flowerBed as propFlowerBed, bench as propBench,
  streetLamp as propLamp
} from "./props.js";
import {
  bench as propBench2, streetLamp as propLamp2, container as propContainer2,
  chair as propChair2, table as propTable2
} from "./props2.js";
import { frostProps } from "./frostProps.js";
import { BLOCK_FONT } from "./propsFont.js";

// ── Map metadata ───────────────────────────────────────────────────────────────

const FROST_META = {
  id: "frost",
  name: "Frostline Facility",
  origin: [1200, 100, 0],
  bounds: {
    1: { minX: -30, maxX: 30, minZ: -28, maxZ: 28 },
    2: { minX: -34, maxX: 34, minZ: -32, maxZ: 32 },
    3: { minX: -42, maxX: 42, minZ: -36, maxZ: 36 },
    4: { minX: -50, maxX: 50, minZ: -44, maxZ: 44 }
  },
  spawns: {
    1: { A: [-32, 101, -5],  B: [34, 101, 15] },
    2: { A: [-34, 101, -3],  B: [36, 101, 17] },
    3: { A: [-36, 101, -5],  B: [38, 101, 19] },
    4: { A: [-38, 101, -7],  B: [40, 101, 21] }
  },
  spectator: {
    1: [0, 112, 5], 2: [0, 112, 4], 3: [0, 112, 3], 4: [0, 112, 2]
  },
  center: [0, 100, 5]
};

// ── Palette ────────────────────────────────────────────────────────────────────

const PAL = {
  snowWhite:      "White Concrete",
  paleBlue:       "Light Blue Concrete",
  metalGrey:      "Gray Concrete",
  darkSteel:      "Black Concrete",
  rustOrange:     "Orange Concrete",
  safetyYellow:   "Yellow Concrete",
  mutedCyan:      "Cyan Concrete",
  darkWood:       "Dark Oak Wood Planks",
  whitePlanks:    "White Planks",
  stoneBricks:    "Stone Bricks",
  mossyStone:     "Mossy Stone Bricks",
  smoothStone:    "Smooth Stone",
  smoothSand:     "Smooth Stone Slab",
  ironBlock:      "Block of Iron",
  goldBlock:      "Block of Gold",
  glass:          "Glass",
  cyanGlass:      "Cyan Glass",
  paleBlueGlass:  "Light Blue Glass",
  water:          "Water",
  ice:            "Ice",
  ladder:         "Iron Ladder",
  invisibleCyan:  "Invisible Cyan Light",
  invisibleWhite: "Invisible White Light",
  invisibleBlue:  "Invisible Blue Light",
  invisibleOrange:"Invisible Orange Light",
  invisibleYellow:"Invisible Yellow Light",
  snow:           "White Wool",
  whiteConcrete:  "White Concrete",
  grayConcrete:   "Gray Concrete",
  blackConcrete:  "Black Concrete",
  orangeConcrete: "Orange Concrete",
  yellowConcrete: "Yellow Concrete",
  cyanConcrete:   "Cyan Concrete"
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

function* buildFrost(api) {
  const origin = COORDS.frost;
  const b = makeBuilder(api, origin, {
    minX: -62, maxX: 62, minY: 66, maxY: 130, minZ: -56, maxZ: 56
  }, { angle: 0 });
  const P = PAL;

  // ── Base ground + snow ────────────────────────────────────────────────────────
  fillBox(b, -50, 100, -44, 50, 100, 44, P.snowWhite);
  fillBox(b, -50, 101, -44, 50, 101, 44, P.paleBlue);
  // Sea surrounding (frozen water at edges)
  fillBox(b, -54, 100, 20, 54, 100, 60, P.water);
  fillBox(b, -54, 100, -56, -20, 100, -44, P.water);
  // Snow drifts on top
  for (let i = 0; i < 30; i++) {
    const dx = Math.floor(Math.random() * 90) - 45;
    const dz = Math.floor(Math.random() * 80) - 40;
    if (dx > -50 && dx < 50 && dz > -44 && dz < 44) {
      for (let h = 0; h < 1 + (i % 3); h++)
        b.put(dx, 101 + h, dz, P.snow);
    }
  }
  // Edge retaining
  fillBox(b, -50, 100, -44, 50, 100, -43, P.stoneBricks);
  fillBox(b, -50, 100,  44, 50, 100,  43, P.stoneBricks);
  for (let x = -50; x <= 50; x++) {
    b.put(x, 100, -44, P.stoneBricks);
    b.put(x, 100,  44, P.stoneBricks);
  }

  // ── Roads ─────────────────────────────────────────────────────────────────────
  fillBox(b, -5, 102, -22, 35, 102, 22, P.smoothStone);
  fillBox(b, -5, 102, -22, -5, 102, 22, P.smoothStone);
  // Road markings (yellow safety)
  for (let x = -4; x <= 34; x += 4)
    for (let z = -1; z <= 1; z++)
      b.put(x, 102, z, P.safetyYellow);
  // Central N-S lane
  fillBox(b, 8, 102, -10, 8, 102, 22, P.smoothStone);

  // ── HELPER: industrial building ───────────────────────────────────────────────
  function building(fx, fy, fz, w, d, h, extra) {
    const pb = { ...P, ...extra };
    archFacade(b, fx, fy, fz, w, d, h, pb, { awning: true });
    // Roof snow
    fillBox(b, fx, fy + h + 1, fz, fx + w, fy + h + 1, fz + d, P.snow);
    // Roof metallic trim
    for (let x = fx; x <= fx + w; x++) {
      b.put(x, fy + h, fz, P.metalGrey);
      b.put(x, fy + h, fz + d, P.metalGrey);
    }
  }

  // ── SPAWN A: Loading Bay (NW: x=-38..-20, z=-18..-8) ───────────────────────
  fillBox(b, -38, 100, -18, -20, 100, -8, P.metalGrey);
  fillBox(b, -37, 101, -17, -21, 103, -9, P.darkSteel);
  // Loading bay doors (3 large open doorways)
  for (let d = 0; d < 3; d++) {
    const dx = -35 + d * 4;
    for (let h = 0; h < 4; h++)
      for (let w = 0; w < 2; w++)
        b.put(dx + w, 101 + h, -17, "Air");
    // Door frame
    for (let h = 0; h <= 4; h++) {
      b.put(dx - 1, 101 + h, -17, P.ironBlock);
      b.put(dx + 2, 101 + h, -17, P.ironBlock);
    }
    // Hazard stripes above door
    for (let h = 0; h < 4; h += 2) {
      b.put(dx - 1, 101 + h, -16, P.safetyYellow);
      b.put(dx + 2, 101 + h, -16, P.blackConcrete);
    }
    // Bay illumination
    b.put(dx, 103, -16, P.invisibleOrange);
  }
  // Loading dock platform (raised)
  fillBox(b, -37, 102, -17, -21, 102, -9, P.smoothStone);
  // Forklift in bay
  frostProps.forklift(b, -33, 102, -12, P, { load: true });
  // Delivery truck
  frostProps.deliveryTruck(b, -26, 102, -12, P);
  // Sign: "LOADING BAY"
  renderText(b, "LOADING BAY", -29, 106, -13, P.safetyYellow, 3);

  // ── CONTAINER YARD (W: x=-38..-20, z=10..22) ───────────────────────────────
  fillBox(b, -38, 101, 10, -20, 101, 22, P.smoothStone);
  // Containers (8 total, in 2 rows of 4)
  const containerColors = [
    P.rustOrange, P.whiteConcrete, P.orangeConcrete, P.whiteConcrete,
    P.mutedCyan,   P.whiteConcrete, P.cyanConcrete,  P.whiteConcrete
  ];
  for (let i = 0; i < 8; i++) {
    const row = Math.floor(i / 4);
    const col = i % 4;
    const cx = -36 + col * 4;
    const cz = 12 + row * 5;
    const cw = 3,
      cd = 3,
      ch = 3;
    // Container body
    fillBox(b, cx, 101, cz, cx + cw - 1, 101 + ch - 1, cz + cd - 1, containerColors[i]);
    // Corrugated detail (stripes)
    for (let hh = 0; hh < ch; hh++)
      for (let x = 0; x < cw; x++)
        if ((x + hh) % 2 === 0)
          b.put(cx + x, 101 + hh, cz, P.safetyYellow);
    // Corner reinforcements
    for (const [ox, oz] of [[0, 0], [cw - 1, 0], [0, cd - 1], [cw - 1, cd - 1]])
      for (let hh = 0; hh < ch; hh++)
        b.put(cx + ox, 101 + hh, cz + oz, P.darkSteel);
    // Door (front face, optional open)
    if (i % 2 === 0) {
      for (let hh = 0; hh < 2; hh++)
        for (let dw = 0; dw < 2; dw++)
          b.put(cx + 1 + dw, 101 + 1 + hh, cz + cd - 1, "Air");
    }
    // Top rim
    for (let x = 0; x < cw; x++) {
      b.put(cx + x, 101 + ch - 1, cz, P.darkSteel);
      b.put(cx + x, 101 + ch - 1, cz + cd - 1, P.darkSteel);
    }
    // Glow stripe (per container color accent)
    b.put(cx + 1, 102, cz + 1, P.invisibleOrange);
  }
  // Forklift in yard
  frostProps.forklift(b, -30, 101, 16, P, { load: true });
  // Forklift load (pallet)
  fillBox(b, -30, 103, 19, -28, 104, 20, P.darkSteel);
  for (let x = -29; x <= -28; x++)
    for (let z = 19; z <= 20; z++)
      b.put(x, 104, z, P.darkSteel);
  // Snow on containers
  for (let i = 0; i < 8; i++) {
    const row = Math.floor(i / 4);
    const col = i % 4;
    b.put(-36 + col * 4 + 1, 104, 12 + row * 5 + 1, P.snow);
  }
  // Snowbanks around yard
  for (let i = 0; i < 6; i++) {
    const sx = -36 + Math.floor(Math.random() * 16);
    const sz = 12 + Math.floor(Math.random() * 10);
    for (let h = 0; h < 2; h++)
      b.put(sx, 101 + h, sz, P.snow);
  }
  // Sign: "CONTAINERS"
  renderText(b, "CONTAINERS", -30, 106, 10, P.safetyYellow, 3);

  // ── MAIN REACTOR HALL (centre: x=-2..18, z=-18..18) ────────────────────────
  // Floor
  fillBox(b, -2, 102, -18, 18, 102, 18, P.smoothStone);
  // Reactor (centre landmark)
  const rcx = 8, rcz = 0, rcy = 101;
  const radius = 5;
  // Circular foundation
  ring(b, rcx, rcy, rcz, radius - 1, radius + 1, P.darkSteel);
  // Outer shell (cylinder)
  for (let h = 0; h <= 10; h++) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist <= radius) {
          const block = (dist > radius - 1) ? P.darkSteel :
                        (dist < radius - 3) ? P.metalGrey :
                        (h === 0 || h === 10) ? P.darkSteel : P.metalGrey;
          b.put(rcx + dx, rcy + h, rcz + dz, block);
        }
      }
    }
  }
  // Horizontal ring bands (structural)
  for (let hh = 2; hh <= 10; hh += 3) {
    ring(b, rcx, rcy + hh, rcz, radius - 1, radius + 1, P.mutedCyan);
  }
  // Inner energy core (cyan glass cylinder)
  cylinder(b, rcx, rcy + 2, rcz, 2, 8, P.cyanGlass, true);
  // Core glow
  b.put(rcx, rcy + 6, rcz, P.invisibleCyan);
  b.put(rcx, rcy + 5, rcz, P.invisibleCyan);
  b.put(rcx, rcy + 7, rcz, P.invisibleCyan);
  // Beams (4 structural supports around reactor)
  for (let a = 0; a < 4; a++) {
    const ang = (a / 4) * Math.PI * 2;
    const bx2 = rcx + Math.round(Math.cos(ang) * (radius + 1));
    const bz2 = rcz + Math.round(Math.sin(ang) * (radius + 1));
    pillar(b, bx2, rcy, bz2, 10, P.darkSteel);
  }
  // Catwalk (raised ring around reactor at mid-height)
  ring(b, rcx, rcy + 7, rcz, radius + 1, radius + 2, P.metalGrey);
  // Catwalk stairs (2 access points)
  staircase(b, rcx - radius - 2, rcy + 7, rcz, 5, 2, 1, 1, 0, P.stoneBricks);
  staircase(b, rcx + radius - 3, rcy + 7, rcz, 5, 2, 1, 1, 0, P.stoneBricks);
  // Overhead machinery (decorative)
  for (let x = rcx - 7; x <= rcx + 7; x += 3) {
    b.put(x, rcy + 11, rcz, P.metalGrey);
    b.put(x, rcy + 11, rcz + 1, P.metalGrey);
  }
  // Hazard stripes around base
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    const hx = rcx + Math.round(Math.cos(ang) * (radius + 0.5));
    const hz = rcz + Math.round(Math.sin(ang) * (radius + 0.5));
    b.put(hx, rcy + 1, hz, P.safetyYellow);
    b.put(hx, rcy + 2, hz, P.darkSteel);
    b.put(hx, rcy + 4, hz, P.safetyYellow);
    b.put(hx, rcy + 5, hz, P.darkSteel);
  }
  // Control panels (outside reactor)
  for (const [px, pz] of [[rcx + radius + 2, rcz - 3], [rcx + radius + 2, rcz + 3]]) {
    fillBox(b, px, rcy + 1, pz, px + 4, rcy + 4, pz + 2, P.darkSteel);
    for (let yy = 0; yy < 3; yy++)
      for (let xx = 0; xx < 2; xx++)
        b.put(px + 1 + xx, rcy + 2 + yy, pz + 1, P.cyanGlass);
    b.put(px + 2, rcy + 2, pz + 1, P.invisibleCyan);
    b.put(px + 3, rcy + 2, pz + 1, P.invisibleCyan);
  }
  // Pipes (horizontal, connecting to control panels)
  for (let x = rcx + radius + 2; x <= rcx + radius + 6; x++) {
    b.put(x, rcy + 3, rcz - 3, P.metalGrey);
    b.put(x, rcy + 3, rcz + 3, P.metalGrey);
  }
  // Catwalk railing
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    const px2 = rcx + Math.round(Math.cos(ang) * (radius + 1.5));
    const pz2 = rcz + Math.round(Math.sin(ang) * (radius + 1.5));
    b.put(px2, rcy + 8, pz2, P.darkSteel);
  }
  // Surrounding floor markings (safety)
  fillBox(b, -2, 103, -18, 18, 103, 18, P.snow);
  // Beacon light on top of reactor
  b.put(rcx, rcy + 11, rcz, P.invisibleOrange);
  b.put(rcx, rcy + 11, rcz, P.invisibleWhite);
  // Sign: "REACTOR"
  renderText(b, "REACTOR", rcx - 8, 113, rcz - 6, P.mutedCyan, 3);

  // ── MAINTENANCE TUNNEL (E: x=18..28, z=-18..18) ────────────────────────────
  // Tunnel roof (arch)
  fillBox(b, 18, 102, -18, 28, 102, 18, P.smoothStone);
  // Tunnel top (raised)
  for (let z = -16; z <= 16; z += 2) {
    const height = 2 + Math.floor(Math.abs(z) / 8);
    b.put(23, 103 + height, z, P.darkSteel);
    b.put(23, 104 + height, z, P.darkSteel);
  }
  // Tunnel floor detail (grated)
  for (let z = -16; z <= 16; z++)
    for (let x = 19; x <= 27; x += 2)
      b.put(x, 101, z, P.darkSteel);
  // Control room (side branch)
  building(20, 100, -14, 4, 4, 3, { metalGrey: P.metalGrey });
  // Service door to control room
  for (let h = 0; h < 3; h++)
    for (let w = 0; w < 2; w++)
      b.put(20, 101 + h, -14, "Air");
  // Utility boxes along tunnel
  for (let z = -10; z <= 10; z += 6) {
    fillBox(b, 19, 102, z - 1, 20, 103, z + 1, P.metalGrey);
    b.put(20, 103, z, P.invisibleWhite);
  }
  // Hazard stripes on tunnel walls
  for (let z = -16; z <= 16; z += 2) {
    b.put(18, 102, z, P.safetyYellow);
    b.put(28, 102, z, P.safetyYellow);
    if (z % 4 === 0) {
      b.put(18, 103, z, P.blackConcrete);
      b.put(28, 103, z, P.blackConcrete);
    }
  }
  // Sign: "MAINTENANCE"
  renderText(b, "MAINTENANCE", 22, 107, -18, P.safetyYellow, 3);

  // ── RESEARCH LAB SPAWN B (NE: x=28..38, z=-18..18) ─────────────────────────
  fillBox(b, 28, 102, -18, 38, 102, 18, P.smoothStone);
  // Lab building
  building(30, 100, -16, 6, 7, 5, { metalGrey: P.metalGrey });
  // Observation windows (large glass front)
  for (let h = 0; h < 3; h++)
    for (let w = 0; w < 4; w++) {
      b.put(31 + w, 101 + h, -16, P.paleBlueGlass);
      b.put(31 + w, 101 + h, -10, P.paleBlueGlass);
    }
  // Lab interior lighting
  for (let y = 101; y <= 104; y++)
    for (let z = -15; z <= -11; z++)
      b.put(31, y, z, P.invisibleWhite);
  // Lab desks (2)
  propTable2(b, 32, 102, -14, 2, 2, P);
  propTable2(b, 34, 102, -14, 2, 2, P);
  // Chairs
  propChair2(b, 33, 102, -14, 0, P);
  propChair2(b, 35, 102, -14, 0, P);
  // Computer stations (decorative)
  for (let x = 32; x <= 36; x += 2) {
    fillBox(b, x, 102, -13, x + 1, 103, -13, P.darkSteel);
    b.put(x, 103, -13, P.cyanGlass);
    b.put(x + 1, 103, -13, P.cyanGlass);
  }
  // Reception desk (front)
  fillBox(b, 34, 101, -16, 36, 102, -16, P.metalGrey);
  b.put(35, 102, -16, P.safetyYellow);
  // Lab sign
  renderText(b, "RESEARCH LAB", 32, 107, -10, P.mutedCyan, 3);
  // Bench outside
  propBench2(b, 38, 102, -14, 0, P, { length: 2 });
  propBench2(b, 38, 102, 14, 0, P, { length: 2 });
  // Planters (snow-covered)
  propPlanter2(b, 30, 102, -14, 2, P);
  propPlanter2(b, 30, 102, 14, 2, P);
  // Snow on planters
  b.put(30, 104, -14, P.snow);
  b.put(30, 104, 14, P.snow);

  // ── Connecting archways ───────────────────────────────────────────────────────
  arch(b, 17, 103, 0, 2, 4, 1, P.stoneBricks);
  arch(b, 28, 103, 0, 2, 4, 1, P.stoneBricks);

  // ── Decorative skirt ──────────────────────────────────────────────────────────
  // Snowy pine trees around perimeter
  for (let t = 0; t < 12; t++) {
    const tx = -46 + t * 8;
    const tz = -42 + (t % 3) * 20;
    if (tx > -50 && tx < 50 && tz > -44 && tz < 44)
      propPine(b, tx, 100, tz, P, { size: 5, snow: true });
  }
  // Snow mountains (distant, low-detail pillars)
  for (let i = 0; i < 6; i++) {
    const mx = -48 + i * 16;
    const mh = 5 + (i % 3) * 2;
    for (let h = 0; h < mh; h++)
      b.put(mx, 100 + h, -44, P.snow);
    for (let h = 0; h < mh; h++)
      b.put(mx, 100 + h, 44, P.snow);
  }
  // Frozen waterfall (decorative, from spawning area)
  for (let x = -42; x <= -38; x++)
    for (let h = 0; h < 5; h++)
      b.put(x, 100 + h, -44, P.ice);
  // Distant comms towers
  for (const [cx2, cz2] of [[-44, -40], [44, 40]]) {
    pillar(b, cx2, 100, cz2, 7, P.darkSteel);
    b.put(cx2, 107, cz2, P.invisibleWhite);
    b.put(cx2, 106, cz2, P.darkSteel);
    b.put(cx2, 105, cz2, P.darkSteel);
  }
  // Snow on buildings
  for (let x = -48; x <= 48; x += 4) {
    for (const z of [-44, 44]) {
      b.put(x, 102, z, P.snow);
    }
  }
  // Frozen water around edges
  for (let x = -50; x <= 50; x++) {
    if (x % 3 === 0) {
      b.put(x, 100, 45, P.ice);
      b.put(x, 100, -45, P.ice);
    }
  }

  // ── Map title ────────────────────────────────────────────────────────────────
  renderText(b, "FROSTLINE", -30, 113, -44, P.mutedCyan, 3);
  renderText(b, "FACILITY", -24, 113, -44, P.mutedCyan, 3);

  // ── Register in state ────────────────────────────────────────────────────────
  MAP_META.frost.bounds    = FROST_META.bounds;
  MAP_META.frost.spawns    = FROST_META.spawns;
  MAP_META.frost.spectator = FROST_META.spectator;
  MAP_META.frost.center    = FROST_META.center;
  S.arenas[JSON.stringify(origin)] = {
    map: "frost", origin, state: "UNBUILT", built: false
  };

  yield { type: "done" };
}

export { buildFrost, FROST_META };
