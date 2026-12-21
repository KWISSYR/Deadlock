// frostProps.js — Frostline Facility-specific props.
// deliveryTruck, snowplow, commsTower, industrialPipe, cargoPallet

import { fillBox, pillar } from "./geometry.js";

// ── Delivery truck (flatbed cargo) ──────────────────────────────────────────────

export function deliveryTruck(builder, dx, dy, dz, palette, opts) {
  const p = palette;
  const body = p.metal || "Stone Bricks";
  const acc = p.accent || "Orange Concrete";
  const light = p.invisibleWhite || "Invisible White Light";
  const bed = p.darkSteel || "Black Concrete";
  // Cab
  fillBox(builder, dx, dy, dz, dx + 2, dy + 2, dz + 2, body);
  // Windshield
  builder.put(dx + 1, dy + 1, dz + 2, "Glass");
  builder.put(dx + 2, dy + 1, dz + 2, "Glass");
  // Flatbed
  fillBox(builder, dx + 2, dy, dz, dx + 7, dy + 1, dz + 2, bed);
  // Bed platform
  fillBox(builder, dx + 2, dy + 1, dz, dx + 7, dy + 1, dz + 2, body);
  // Cargo on bed
  if (opts && opts.load) {
    fillBox(builder, dx + 3, dy + 1, dz + 1, dx + 6, dy + 2, dz + 1, bed);
    for (let x = dx + 3; x <= dx + 6; x++)
      for (let z = dz + 1; z <= dz + 1; z++)
        builder.put(x, dy + 2, z, body);
  }
  // Wheels
  for (const wx of [dx + 1, dx + 4, dx + 6]) {
    for (let wdx = -1; wdx <= 1; wdx++)
      for (let wdz = -1; wdz <= 1; wdz++)
        builder.put(wx + wdx, dy - 1, dz + wdz, acc);
    builder.put(wx, dy - 2, dz, "Black Concrete");
    builder.put(wx, dy - 2, dz + 2, "Black Concrete");
  }
  // Headlights
  builder.put(dx + 2, dy + 1, dz + 2, light);
  builder.put(dx + 2, dy + 2, dz + 2, light);
}

// ── Snowplow (front-mounted blade) ──────────────────────────────────────────────

export function snowplow(builder, sx, sy, sz, palette, opts) {
  const p = palette;
  const body = p.metal || "Stone Bricks";
  const acc = p.accent || "Orange Concrete";
  const snow = p.snow || "White Wool";
  const light = p.invisibleWhite || "Invisible White Light";
  const blade = p.darkSteel || "Black Concrete";
  // Cab
  fillBox(builder, sx, sy, sz, sx + 3, sy + 2, sz + 2, body);
  // Windshield
  builder.put(sx + 1, sy + 1, sz + 2, "Glass");
  builder.put(sx + 2, sy + 1, sz + 2, "Glass");
  // Roof beacon
  pillar(builder, sx + 2, sy + 2, sz + 1, 1, "Yellow Concrete");
  builder.put(sx + 2, sy + 3, sz + 1, light);
  // Snowplow blade (front, angled)
  fillBox(builder, sx - 2, sy - 1, sz + 2, sx, sy + 1, sz + 4, blade);
  // Blade support arms
  builder.put(sx - 1, sy, sz + 2, blade);
  builder.put(sx - 1, sy, sz + 3, blade);
  // Pushed snow pile (decorative)
  if (opts && opts.snowPile) {
    for (let dx = -3; dx <= -1; dx++)
      for (let dz = 2; dz <= 6; dz++)
        if (dx * dx + (dz - 4) * (dz - 4) < 6)
          builder.put(sx + dx, sy - 1, sz + dz, snow);
  }
  // Wheels
  for (const wx of [sx + 1, sx + 2]) {
    for (let wdx = -1; wdx <= 1; wdx++)
      for (let wdz = -1; wdz <= 1; wdz++)
        builder.put(wx + wdx, sy - 1, sz + wdz, acc);
    builder.put(wx, sy - 2, sz, "Black Concrete");
    builder.put(wx, sy - 2, sz + 2, "Black Concrete");
  }
}

// ── Communications tower ──────────────────────────────────────────────────────────

export function commsTower(builder, cx, cy, cz, palette, opts) {
  const p = palette;
  const towerBlock = p.metal || "Stone Bricks";
  const dishBlock = p.darkSteel || "Black Concrete";
  const light = p.invisibleWhite || "Invisible White Light";
  const height = opts && opts.height ? opts.height : 8;
  // Base
  fillBox(builder, cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, towerBlock);
  // Tower shaft
  for (let h = 1; h <= height; h++) {
    const w = Math.max(1, 3 - Math.floor(h / 3));
    for (let dx = -Math.floor(w / 2); dx <= Math.floor(w / 2); dx++)
      for (let dz = -Math.floor(w / 2); dz <= Math.floor(w / 2); dz++)
        builder.put(cx + dx, cy + h, cz + dz, towerBlock);
    // Cross-bracing
    if (h % 2 === 0) {
      builder.put(cx - Math.floor(w / 2), cy + h, cz + Math.floor(w / 2), towerBlock);
      builder.put(cx + Math.floor(w / 2), cy + h, cz - Math.floor(w / 2), towerBlock);
    }
  }
  // Top platform
  fillBox(builder, cx - 2, cy + height, cz - 2, cx + 2, cy + height, cz + 2, towerBlock);
  // Dish antenna (rotating)
  const dishAngle = opts && opts.angle ? opts.angle : 0;
  const dx2 = Math.cos(dishAngle) * 3;
  const dz2 = Math.sin(dishAngle) * 3;
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(ang) * 2);
    const pz = Math.round(cz + Math.sin(ang) * 2);
    builder.put(px, cy + height + 1, pz, dishBlock);
  }
  builder.put(cx + Math.round(dx2), cy + height + 1, cz + Math.round(dz2), dishBlock);
  // Dish arm
  builder.put(cx, cy + height + 1, cz, dishBlock);
  builder.put(cx + Math.round(dx2), cy + height + 1, cz + Math.round(dz2), dishBlock);
  // Beacon light on top
  builder.put(cx, cy + height + 2, cz, light);
  // Antenna wire (decorative line)
  for (let h = 0; h < 3; h++)
    builder.put(cx + 2, cy + height - h, cz + 2, towerBlock);
}

// ── Industrial pipe cluster ─────────────────────────────────────────────────────

export function industrialPipeCluster(builder, px, py, pz, palette, opts) {
  const p = palette;
  const pipeBlock = p.metal || "Stone Bricks";
  const acc = p.accent || "Orange Concrete";
  const count = opts && opts.count ? opts.count : 5;
  // Vertical pipes of varying heights
  for (let i = 0; i < count; i++) {
    const h = 3 + (i % 4);
    const offset = i * 2;
    pillar(builder, px + offset, py, pz, h, pipeBlock);
    // Cross-bracing rings
    for (let h2 = 1; h2 < h; h2 += 2) {
      builder.put(px + offset - 1, py + h2, pz, acc);
      builder.put(px + offset + 1, py + h2, pz, acc);
    }
    // Top valve (decorative)
    builder.put(px + offset, py + h, pz, acc);
    builder.put(px + offset, py + h, pz + 1, acc);
    // Glow on top
    builder.put(px + offset, py + h, pz, p.invisibleMutedCyan || "Invisible Cyan Light");
  }
  // Connecting pipe (horizontal, bottom)
  fillBox(builder, px, py + 1, pz, px + (count - 1) * 2 + 1, py + 1, pz, pipeBlock);
  // Base platform
  fillBox(builder, px - 1, py - 1, pz - 1, px + (count - 1) * 2 + 2, py, pz + 1, p.darkSteel || "Black Concrete");
}

// ── Cargo pallet ────────────────────────────────────────────────────────────────

export function cargoPallet(builder, cx, cy, cz, palette, opts) {
  const p = palette;
  const palletBlock = p.darkSteel || "Black Concrete";
  const cargoBlock = opts && opts.cargo ? opts.cargo : "Orange Concrete";
  const w = opts && opts.w ? opts.w : 3;
  const d = opts && opts.d ? opts.d : 2;
  const h = opts && opts.h ? opts.h : 2;
  // Pallet base
  fillBox(builder, cx, cy, cz, cx + w - 1, cy, cz + d - 1, palletBlock);
  // Cargo on top
  fillBox(builder, cx, cy + 1, cz, cx + w - 1, cy + h, cz + d - 1, cargoBlock);
  // Strap marks
  for (let x = cx; x <= cx + w - 1; x++)
    builder.put(x, cy + h, cz, palletBlock);
  for (let z = cz; z <= cz + d - 1; z++)
    builder.put(cx, cy + h, z, palletBlock);
}
