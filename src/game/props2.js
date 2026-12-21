// props2.js — furniture, vehicles, and scene props for DEADLOCK (part 2).
// Block text font data lives in propsFont.js (separate, smaller file).

import { fillBox, floor, pillar } from "./geometry.js";

// --- Bench ---
export function bench(builder, bx, by, bz, axis, palette, opts) {
  const p = palette;
  const ax = axis || 0;
  const woodBlock = p.wood || "White Planks";
  const metalBlock = p.metal || p.trim || "Stone Bricks";
  const len = opts && opts.length ? opts.length : 3;
  for (let i = 0; i < len; i++) {
    const pos = ax === 0 ? bx + i : bx;
    const pos2 = ax === 1 ? bz + i : bz;
    builder.put(pos, by, pos2, woodBlock);
    builder.put(pos, by + 1, pos2, woodBlock);
  }
  for (let i = 0; i <= len; i++) {
    const pos = ax === 0 ? bx + i : bx;
    const pos2 = ax === 1 ? bz + i : bz;
    builder.put(pos, by - 1, pos2, metalBlock);
    builder.put(pos, by - 2, pos2, metalBlock);
  }
  if (ax === 0) {
    for (let hh = 0; hh < 2; hh++)
      for (let i = 0; i < len; i++) builder.put(bx + i, by + 1 + hh, bz - 1, woodBlock);
  } else {
    for (let hh = 0; hh < 2; hh++)
      for (let i = 0; i < len; i++) builder.put(bx - 1, by + 1 + hh, bz + i, woodBlock);
  }
}

// --- Street lamp ---
export function streetLamp(builder, lx, ly, lz, palette, opts) {
  const p = palette;
  const poleBlock = p.metal || p.trim || "Stone Bricks";
  const lampBlock = "Glass";
  const lightBlock = opts && opts.light ? opts.light : "Invisible White Light";
  const height = opts && opts.height ? opts.height : 5;
  fillBox(builder, lx - 1, ly, lz - 1, lx + 1, ly, lz + 1, poleBlock);
  for (let hh = 1; hh <= height; hh++) builder.put(lx, ly + hh, lz, poleBlock);
  builder.put(lx + 2, ly + height - 1, lz, poleBlock);
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++) builder.put(lx + 2 + dx, ly + height, lz + dz, lampBlock);
  builder.put(lx + 2, ly + height, lz, lightBlock);
  builder.put(lx + 2, ly + height - 1, lz, lightBlock);
}

// --- Table ---
export function table(builder, tx, ty, tz, width, depth, palette) {
  const p = palette;
  const w = width || 3,
    d = depth || 2;
  const woodBlock = p.wood || "White Planks";
  const metalBlock = p.metal || p.trim || "Stone Bricks";
  fillBox(builder, tx, ty + 1, tz, tx + w - 1, ty + 1, tz + d - 1, woodBlock);
  for (const [lx, lz] of [[0, 0], [w - 1, 0], [0, d - 1], [w - 1, d - 1]])
    pillar(builder, tx + lx, ty, tz + lz, 1, metalBlock);
  for (let x = 0; x < w; x++) {
    builder.put(tx + x, ty, tz, metalBlock);
    builder.put(tx + x, ty, tz + d - 1, metalBlock);
  }
  for (let z = 0; z < d; z++) {
    builder.put(tx, ty, tz + z, metalBlock);
    builder.put(tx + w - 1, ty, tz + z, metalBlock);
  }
}

// --- Chair ---
export function chair(builder, cx, cy, cz, axis, palette) {
  const p = palette;
  const ax = axis || 0;
  const woodBlock = p.wood || "White Planks";
  const metalBlock = p.metal || p.trim || "Stone Bricks";
  const seatW = 2,
    seatD = 2;
  fillBox(builder, cx, cy + 1, cz, cx + seatW - 1, cy + 1, cz + seatD - 1, woodBlock);
  for (const [lx, lz] of [[0, 0], [seatW - 1, 0], [0, seatD - 1], [seatW - 1, seatD - 1]])
    pillar(builder, cx + lx, cy, cz + lz, 1, metalBlock);
  if (ax === 0) {
    fillBox(builder, cx, cy + 2, cz - 1, cx + seatW - 1, cy + 3, cz - 1, woodBlock);
    for (let x = 0; x < seatW; x++) builder.put(cx + x, cy + 2, cz, woodBlock);
  } else {
    fillBox(builder, cx - 1, cy + 2, cz, cx - 1, cy + 3, cz + seatD - 1, woodBlock);
    for (let z = 0; z < seatD; z++) builder.put(cx, cy + 2, cz + z, woodBlock);
  }
}

// --- Umbrella ---
export function umbrella(builder, ux, uy, uz, palette, opts) {
  const p = palette;
  const poleBlock = p.metal || p.trim || "Stone Bricks";
  const canopyBlock = p.canopy || p.leaf || "Maple Leaves";
  const h = opts && opts.height ? opts.height : 3;
  for (let hh = 1; hh <= h; hh++) builder.put(ux, uy + hh, uz, poleBlock);
  for (let dx = -2; dx <= 2; dx++)
    for (let dz = -2; dz <= 2; dz++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= 2.5) builder.put(ux + dx, uy + h + 1, uz + dz, canopyBlock);
    }
  builder.put(ux, uy + h + 2, uz, p.accent || p.trim || "Yellow Concrete");
}

// --- Container ---
export function container(builder, cx, cy, cz, width, height, depth, palette, opts) {
  const p = palette;
  const w = width || 3,
    h = height || 4,
    d = depth || 3;
  const metalBlock = p.metal || "Block of Iron";
  const accentBlock = p.accent || p.trim || "Orange Concrete";
  fillBox(builder, cx, cy, cz, cx + w - 1, cy + h - 1, cz + d - 1, metalBlock);
  for (let hh = 0; hh < h; hh++)
    for (let x = 0; x < w; x++)
      if ((x + hh) % 2 === 0) {
        builder.put(cx + x, cy + hh, cz, accentBlock);
        builder.put(cx + x, cy + hh, cz + d - 1, accentBlock);
      }
  for (const [ox, oz] of [[0, 0], [w - 1, 0], [0, d - 1], [w - 1, d - 1]])
    for (let hh = 0; hh < h; hh++) builder.put(cx + ox, cy + hh, cz + oz, accentBlock);
  if (opts && opts.door) {
    const doorW = 2,
      doorH = 3;
    const doorX = cx + Math.floor(w / 2) - 1;
    for (let hh = 0; hh < doorH; hh++)
      for (let dw = 0; dw < doorW; dw++) builder.put(doorX + dw, cy + hh + 1, cz, "Air");
    for (let hh = 0; hh <= doorH; hh++) {
      builder.put(doorX - 1, cy + hh, cz, accentBlock);
      builder.put(doorX + doorW, cy + hh, cz, accentBlock);
    }
  }
  for (let x = 0; x < w; x++) {
    builder.put(cx + x, cy + h - 1, cz, accentBlock);
    builder.put(cx + x, cy + h - 1, cz + d - 1, accentBlock);
  }
  for (let z = 0; z < d; z++) {
    builder.put(cx, cy + h - 1, cz + z, accentBlock);
    builder.put(cx + w - 1, cy + h - 1, cz + z, accentBlock);
  }
}

// --- Truck ---
export function truck(builder, tx, ty, tz, palette) {
  const p = palette;
  const bodyBlock = p.metal || "Stone Bricks";
  const accentBlock = p.accent || "Orange Concrete";
  fillBox(builder, tx, ty, tz, tx + 3, ty + 3, tz + 2, bodyBlock);
  fillBox(builder, tx + 3, ty, tz, tx + 7, ty + 2, tz + 2, bodyBlock);
  fillBox(builder, tx + 1, ty - 1, tz, tx + 6, ty - 1, tz + 2, bodyBlock);
  for (let w = 0; w < 2; w++) {
    const wx = tx + 1 + w * 3;
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++) builder.put(wx + dx, ty - 2, tz + dz, accentBlock);
  }
  builder.put(tx + 3, ty + 2, tz + 2, "Invisible White Light");
  for (let i = 0; i < 3; i++) builder.put(tx + 2, ty + 1 + i, tz + 1, accentBlock);
}

// --- Bus ---
export function bus(builder, bx, by, bz, palette) {
  const p = palette;
  const bodyBlock = p.metal || "Stone Bricks";
  const accentBlock = p.accent || "Orange Concrete";
  const yellowBlock = "Yellow Concrete";
  fillBox(builder, bx, by, bz, bx + 12, by + 4, bz + 2, bodyBlock);
  for (let x = 0; x < 12; x++) builder.put(bx + x, by + 4, bz, yellowBlock);
  for (let w = 0; w < 4; w++)
    for (let hh = 0; hh < 2; hh++)
      for (let ww = 0; ww < 2; ww++) builder.put(bx + 1 + w * 3 + ww, by + 1 + hh, bz + 2, "Glass");
  for (let hh = 0; hh < 3; hh++) builder.put(bx + 12, by + 1 + hh, bz + 2, "Glass");
  for (const wx of [bx + 1, bx + 5, bx + 8, bx + 11]) {
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++) builder.put(wx + dx, by - 1, bz + dz, accentBlock);
    builder.put(wx, by - 2, bz, "Black Concrete");
    builder.put(wx, by - 2, bz + 2, "Black Concrete");
  }
  builder.put(bx + 12, by + 1, bz + 2, "Invisible White Light");
  builder.put(bx + 12, by + 2, bz + 2, "Invisible White Light");
  builder.put(bx, by + 2, bz + 2, "Red Glass");
}

// --- Forklift ---
export function forklift(builder, fx, fy, fz, palette, opts) {
  const p = palette;
  const bodyBlock = p.metal || "Stone Bricks";
  const accentBlock = p.accent || "Orange Concrete";
  fillBox(builder, fx, fy, fz, fx + 3, fy + 2, fz + 2, bodyBlock);
  fillBox(builder, fx + 2, fy + 1, fz, fx + 3, fy + 2, fz + 2, "Yellow Concrete");
  for (const off of [0, 1]) {
    for (let len = 0; len < 3; len++) {
      builder.put(fx + off, fy, fz + 2 + len, accentBlock);
      builder.put(fx + off + 1, fy, fz + 2 + len, accentBlock);
    }
    builder.put(fx + off, fy - 1, fz + 2, accentBlock);
    builder.put(fx + off + 1, fy - 1, fz + 2, accentBlock);
  }
  for (let hh = 0; hh < 3; hh++) {
    builder.put(fx, fy + hh, fz + 2, accentBlock);
    builder.put(fx + 3, fy + hh, fz + 2, accentBlock);
  }
  for (const wx of [fx + 1, fx + 2]) {
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++) builder.put(wx + dx, fy - 1, fz + dz, accentBlock);
    builder.put(wx, fy - 2, fz, "Black Concrete");
    builder.put(wx, fy - 2, fz + 2, "Black Concrete");
  }
  if (opts && opts.load) {
    fillBox(builder, fx, fy + 1, fz + 5, fx + 3, fy + 2, fz + 6, "White Planks");
  }
}

// --- Computer desk ---
export function computerDesk(builder, dx, dy, dz, palette) {
  const p = palette;
  const woodBlock = p.wood || "White Planks";
  const metalBlock = p.metal || p.trim || "Stone Bricks";
  const screenBlock = "Glass";
  const accentBlock = p.accent || "Gray Concrete";
  fillBox(builder, dx, dy + 1, dz, dx + 4, dy + 1, dz + 2, woodBlock);
  for (const [lx, lz] of [[0, 0], [4, 0], [0, 2], [4, 2]])
    pillar(builder, dx + lx, dy, dz + lz, 1, metalBlock);
  fillBox(builder, dx + 1, dy + 2, dz + 1, dx + 2, dy + 3, dz + 1, metalBlock);
  builder.put(dx + 1, dy + 3, dz + 1, screenBlock);
  builder.put(dx + 2, dy + 3, dz + 1, screenBlock);
  for (let x = 0; x < 3; x++)
    for (let z = 0; z < 2; z++) builder.put(dx + 1 + x, dy + 1, dz + 1 + z, accentBlock);
  chair(builder, dx + 6, dy, dz + 3, 0, palette);
}

// --- Vending machine ---
export function vendingMachine(builder, vx, vy, vz, palette) {
  const p = palette;
  const metalBlock = p.metal || "Stone Bricks";
  const accentBlock = p.accent || "Cyan Concrete";
  const w = 2,
    h = 5,
    d = 2;
  fillBox(builder, vx, vy, vz, vx + w - 1, vy + h - 1, vz + d - 1, metalBlock);
  for (let hh = 1; hh <= 3; hh++)
    for (let ww = 0; ww < w; ww++) builder.put(vx + ww, vy + hh, vz, "Glass");
  for (let col = 0; col < 2; col++)
    for (let row = 0; row < 3; row++) builder.put(vx + col, vy + 1 + row, vz + 1, accentBlock);
  builder.put(vx + 1, vy + 4, vz, "Gold Block");
  builder.put(vx + 1, vy + h - 1, vz, accentBlock);
  fillBox(builder, vx - 1, vy - 1, vz - 1, vx + w, vy, vz + d, metalBlock);
}
