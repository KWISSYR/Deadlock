// sunset.js — Sunset District map builder for DEADLOCK.
// Mediterranean coastal town, golden hour. Origin COORDS.sunset = [400, 100, 0].
// buildSunset(api) places the full map. MAP_META.sunset exports bounds/spawns/spectator.

import { CONFIG, COORDS, MAP_META } from "./config.js";
import { S } from "./state.js";
import {
  makeBuilder, fillBox, floor, wall, circle, ring, cylinder, pillar,
  staircase, arch, line, path, octagon
} from "./geometry.js";
import {
  window as archWindow, doorway as archDoorway, roof as archRoof,
  balcony as archBalcony, villa as archVilla, pergola as archPergola,
  railing as archRailing, facade as archFacade, marketStall as archStall
} from "./architecture.js";
import {
  tree as propTree, pineTree as propPine, planter as propPlanter,
  hedge as propHedge, flowerBed as propFlowerBed, bench as propBench,
  streetLamp as propLamp, container as propContainer
} from "./props.js";
import {
  bench as propBench2, streetLamp as propLamp2, container as propContainer2,
  chair as propChair2, table as propTable2, umbrella as propUmbrella2
} from "./props2.js";
import { BLOCK_FONT } from "./propsFont.js";

// ── Map metadata ───────────────────────────────────────────────────────────────

const SUNSET_META = {
  id: "sunset",
  name: "Sunset District",
  origin: [400, 100, 0],
  bounds: {
    1: { minX: -30, maxX: 30, minZ: -28, maxZ: 28 },
    2: { minX: -34, maxX: 34, minZ: -32, maxZ: 32 },
    3: { minX: -42, maxX: 42, minZ: -36, maxZ: 36 },
    4: { minX: -50, maxX: 50, minZ: -44, maxZ: 44 }
  },
  spawns: {
    1: { A: [35, 101, -5],  B: [-30, 101, 15] },
    2: { A: [34, 101, -3],  B: [-30, 101, 17] },
    3: { A: [33, 101, -5],  B: [-30, 101, 19] },
    4: { A: [30, 101, -7],  B: [-28, 101, 21] }
  },
  spectator: {
    1: [2,  112, 5],
    2: [0,  112, 4],
    3: [-2, 112, 4],
    4: [-4, 112, 4]
  },
  center: [2, 100, 5]
};

// ── Palette ────────────────────────────────────────────────────────────────────

const PAL = {
  cream:        "White Concrete",
  plaster:      "White Concrete",
  sandstone:    "Sandstone",
  smoothSand:   "Smooth Sandstone",
  stoneBricks:  "Stone Bricks",
  mossyStone:   "Mossy Stone Bricks",
  terracotta:   "Orange Baked Clay",
  paleYellow:   "Yellow Concrete",
  lightOrange:  "Orange Concrete",
  darkOak:      "Dark Oak Wood Planks",
  whitePlanks:  "White Planks",
  goldBlock:    "Block of Gold",
  ironBlock:    "Block of Iron",
  glass:        "Glass",
  cyanGlass:    "Cyan Glass",
  blueGlass:    "Blue Glass",
  water:        "Water",
  mapleLeaves:  "Maple Leaves",
  pineLeaves:   "Pine Leaves",
  mapleSapling: "Maple Sapling",
  stoneSlab:    "Smooth Stone Slab",
  smoothStone:  "Smooth Stone",
  stone:        "Stone",
  carpetCyan:   "Cyan Wool",
  carpetRed:    "Red Wool",
  carpetOrange: "Orange Wool",
  carpetYellow: "Yellow Wool",
  ladder:       "Iron Ladder",
  invisibleYellow: "Invisible Yellow Light",
  invisibleCyan:   "Invisible Cyan Light",
  invisibleWhite:  "Invisible White Light",
  invisibleRed:    "Invisible Red Light",
  orangeConcrete: "Orange Concrete",
  whiteConcrete:  "White Concrete"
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

function* buildSunset(api) {
  const origin = COORDS.sunset;
  const b = makeBuilder(api, origin, {
    minX: -62, maxX: 62, minY: 72, maxY: 130, minZ: -56, maxZ: 56
  }, { angle: 0 });
  const P = PAL;

  // ── Base ground + sea ────────────────────────────────────────────────────────
  fillBox(b, -50, 100, -44, 50, 100, 44, P.sandstone);
  fillBox(b, -50, 101, -44, 50, 101, 44, P.plaster);
  // Sea south (+z)
  fillBox(b, -54, 100, 20, 54, 100, 60, P.water);
  // Sea north (-z) partial — peninsula
  fillBox(b, -54, 100, -56, -20, 100, -44, P.water);
  // Shoreline
  fillBox(b, -50, 100, -44, 50, 100, 44, P.sandstone);
  fillBox(b, -50, 101, -44, 50, 101, 44, P.smoothSand);
  // Sea edge retaining
  for (let x = -50; x <= 50; x++) {
    b.put(x, 100, 44, P.stoneBricks);
    b.put(x, 99, 44, P.stoneBricks);
  }

  // ── Roads ─────────────────────────────────────────────────────────────────────
  // Market Street (E-W, west of plaza)
  fillBox(b, -5, 102, -22, 35, 102, -18, P.stoneSlab);
  // Plaza access road (E-W, east of plaza)
  fillBox(b, -5, 102, 18, 35, 102, 22, P.stoneSlab);
  // Spawn A road (N of villa court)
  fillBox(b, 20, 102, -22, 28, 102, -10, P.stoneSlab);
  // Spawn B road (N of marina court)
  fillBox(b, -20, 102, 10, -12, 102, 22, P.stoneSlab);
  // Central N-S lane
  fillBox(b, 8, 102, -10, 8, 102, 22, P.stoneSlab);

  // ── Perimeter ────────────────────────────────────────────────────────────────
  fillBox(b, -48, 102, -44, 48, 102, -43, P.stoneBricks);
  // East decorative skirt
  fillBox(b, 50, 100, -44, 62, 100, 44, P.sandstone);
  fillBox(b, 50, 101, -44, 62, 101, 44, P.smoothSand);
  // Decorative villas outside east edge
  archVilla(b, 54, 100, -30, 8, 7, 4, P, { chimney: "right" });
  archVilla(b, 54, 100, 10,  8, 7, 4, P, { chimney: "left"  });
  archVilla(b, 54, 100, 30,  8, 7, 4, P, { chimney: "right" });

  // ── SPAWN A: Villa Court (x=18..34, z=-22..-10) ────────────────────────────
  fillBox(b, 18, 102, -22, 34, 102, -10, P.plaster);
  archVilla(b, 19, 100, -19, 9, 7, 5, P, { chimney: "left"  });
  archVilla(b, 27, 100, -16, 8, 6, 5, P, { chimney: "right" });
  fillBox(b, 22, 102, -19, 25, 102, -16, P.stoneSlab);
  // Small fountain in court
  ring(b, 23, 102, -17, 1.5, 2.5, P.goldBlock);
  b.put(23, 103, -17, P.invisibleYellow);
  // Bench
  propBench2(b, 18, 102, -14, 0, P, { length: 2 });

  // ── MARKET STREET (x=8..18, z=-24..-18) ────────────────────────────────────
  fillBox(b, 8, 102, -24, 18, 102, -18, P.stoneSlab);
  // Stalls north side
  archStall(b, 8,  100, -21, 4, 3, P, { awning: true });
  archStall(b, 8,  100, -17, 4, 3, P, { awning: true });
  archStall(b, 8,  100, -23, 5, 3, P, { awning: true });
  // Stalls south side
  archStall(b, 18, 100, -21, 4, 3, P, { awning: true });
  archStall(b, 18, 100, -17, 4, 3, P, { awning: true });
  // Produce crates
  for (let i = 0; i < 4; i++)
    propContainer2(b, 9 + i * 2, 101, -19, 2, 2, 2, P, {});
  // Awning banners over street
  for (let x = 8; x <= 18; x++) {
    b.put(x, 103, -24, P.paleYellow);
    b.put(x, 103, -18, P.lightOrange);
    b.put(x, 104, -24, P.paleYellow);
    b.put(x, 104, -18, P.lightOrange);
  }
  // Street lamps
  propLamp2(b, 8,  102, -24, P, { light: P.invisibleYellow, height: 5 });
  propLamp2(b, 13, 102, -24, P, { light: P.invisibleYellow, height: 5 });
  propLamp2(b, 18, 102, -24, P, { light: P.invisibleYellow, height: 5 });
  // "MARKET" sign
  renderText(b, "MARKET", 12, 105, -21, P.lightOrange, 3);

  // ── CENTRAL PLAZA (x=8..28, z=-10..18) ─────────────────────────────────────
  fillBox(b, 8, 102, -10, 28, 102, 18, P.smoothSand);
  // Octagonal fountain (landmark)
  const fcx = 16, fcz = 4;
  octagon(b, fcx, 102, fcz, 5, P.smoothStone);
  fillBox(b, fcx - 5, 102, fcz - 5, fcx + 5, 103, fcz + 5, P.smoothStone);
  fillBox(b, fcx - 4, 103, fcz - 4, fcx + 4, 104, fcz + 4, P.water);
  pillar(b, fcx, 103, fcz, 3, P.goldBlock);
  b.put(fcx, 105, fcz, P.cyanGlass);
  b.put(fcx, 105, fcz, P.invisibleCyan);
  ring(b, fcx, 102, fcz, 4.5, 5.5, P.goldBlock);
  // Cafe terrace (south side)
  archFacade(b, 9, 100, 12, 4, 4, 4, P, { awning: true });
  for (let t = 0; t < 2; t++) {
    propTable2(b, 10 + t * 4, 102, 14, 2, 2, P);
    propChair2(b, 9 + t * 4, 102, 14, 0, P);
  }
  propPlanter(b,  9, 102, 12, 2, P);
  propPlanter(b, 13, 102, 12, 2, P);
  // Plaza borders
  fillBox(b, 7, 102, -11, 29, 102, -11, P.stoneBricks);
  fillBox(b, 7, 102,  19, 29, 102,  19, P.stoneBricks);
  // Radial gold pillars around fountain
  for (let r = 0; r < 8; r++) {
    const ang = (r / 8) * Math.PI * 2;
    const px = Math.round(fcx + Math.cos(ang) * 7);
    const pz = Math.round(fcz + Math.sin(ang) * 7);
    pillar(b, px, 102, pz, 1, P.goldBlock);
  }
  // Bench + lamp at plaza edge
  propBench2(b, 24, 102, 0, 0, P, { length: 3 });
  propLamp2(b, 24, 102, 0, P, { light: P.invisibleYellow, height: 5 });
  // "PLAZA" text
  renderText(b, "PLAZA", 16, 105, -11, P.goldBlock, 3);

  // ── GARDEN LANE (x=28..36, z=-22..18) ──────────────────────────────────────
  fillBox(b, 28, 102, -22, 36, 102, 18, P.stoneSlab);
  // Hedges (N+S sides)
  propHedge2(b, 29, 102, -22, 6, 0, P, { height: 2 });
  propHedge2(b, 29, 102,  18, 6, 0, P, { height: 2 });
  // Stone archways
  arch(b, 30, 103, -20, 2, 3, 1, P.stoneBricks);
  arch(b, 34, 103,  16, 2, 3, 1, P.stoneBricks);
  // Pergola with vines (central feature of lane)
  archPergola(b, 29, 100, -8, 6, 5, 4, P, { slats: true });
  for (let v = 0; v < 8; v++)
    b.put(29 + v, 102 + (v % 3), -8 + Math.floor(v / 3), P.mapleLeaves);
  // Venue villa at end
  archVilla(b, 37, 100, -5, 9, 7, 5, P, { chimney: "left" });
  // Balcony
  archBalcony(b, 37, 103, -8, 5, 3, 4, 2, P.stoneBricks, P.goldBlock, P.goldBlock);
  // Flower beds
  propFlowerBed(b, 31, 102, -10, 4, 2, P);
  propFlowerBed(b, 31, 102, 8, 4, 2, P);
  // Trees
  propTree(b, 33, 100,  0, P, { size: 3 });
  propTree(b, 35, 100, 12, P, { size: 3 });
  // Bench under pergola
  propBench2(b, 31, 102, -5, 0, P, { length: 2 });
  propPlanter(b, 30, 102, -2, 2, P);
  propPlanter(b, 30, 102, 14, 2, P);

  // ── SPAWN B: Marina Court (x=-38..-22, z=10..22) ───────────────────────────
  fillBox(b, -38, 102, 10, -22, 102, 22, P.plaster);
  // Marina retaining wall
  fillBox(b, -38, 100, 10, -22, 100, 22, P.sandstone);
  // Dock into sea
  fillBox(b, -25, 101, 24, -20, 101, 30, P.darkOak);
  for (let pz = 24; pz <= 30; pz += 2) {
    pillar(b, -25, 100, pz, 2, P.stoneBricks);
    pillar(b, -20, 100, pz, 2, P.stoneBricks);
  }
  // Main boat
  fillBox(b, -24, 102, 26, -21, 102, 28, P.darkOak);
  fillBox(b, -24, 103, 26, -21, 103, 28, P.whitePlanks);
  pillar(b, -22, 103, 27, 4, P.darkOak);
  for (let h = 0; h < 2; h++) b.put(-22, 104 + h, 27, P.whitePlanks);
  for (let w = -1; w <= 1; w++) b.put(-22 + w, 104, 27, P.whitePlanks);
  // Dock lantern
  propLamp2(b, -22, 102, 24, P, { light: P.invisibleWhite, height: 4 });
  // Two small boats
  fillBox(b, -32, 102, 26, -30, 102, 28, P.darkOak);
  pillar(b, -31, 103, 27, 3, P.darkOak);
  fillBox(b, -35, 102, 24, -33, 102, 26, P.darkOak);
  pillar(b, -34, 103, 25, 3, P.darkOak);
  // Steps to plaza
  staircase(b, -30, 102, 18, 5, 4, 1, 1, 0, P.stoneSlab);
  propBench2(b, -34, 102, 14, 0, P, { length: 2 });
  // "MARINA" text
  renderText(b, "MARINA", -28, 105, 12, P.cyanGlass, 3);

  // ── Connecting archways ──────────────────────────────────────────────────────
  arch(b, 17, 103, -10, 2, 4, 1, P.stoneBricks);
  arch(b, 28, 103,  4,  2, 4, 1, P.stoneBricks);

  // ── Decorative skirt ─────────────────────────────────────────────────────────
  archVilla(b, -40, 100, -42, 8, 6, 4, P, { chimney: "right" });
  archVilla(b, -24, 100, -42, 8, 6, 4, P, { chimney: "left"  });
  archVilla(b,  8, 100, -42, 8, 6, 4, P, { chimney: "right" });
  for (let t = 0; t < 8; t++)
    propPine(b, -45 + t * 12, 100, -42, P, { size: 4, snow: false });
  propFlowerBed(b,  5, 102, -20, 3, 2, P);
  propFlowerBed(b,  5, 102,  20, 3, 2, P);
  propFlowerBed(b, 32, 102, -10, 3, 2, P);

  // ── Map title ────────────────────────────────────────────────────────────────
  renderText(b, "SUNSET DISTRICT", 12, 107, -22, P.goldBlock, 3);

  // ── Register in state ────────────────────────────────────────────────────────
  MAP_META.sunset.bounds    = SUNSET_META.bounds;
  MAP_META.sunset.spawns    = SUNSET_META.spawns;
  MAP_META.sunset.spectator = SUNSET_META.spectator;
  MAP_META.sunset.center    = SUNSET_META.center;
  S.arenas[JSON.stringify(origin)] = {
    map: "sunset", origin, state: "UNBUILT", built: false
  };

  yield { type: "done" };
}

export { buildSunset, SUNSET_META };
