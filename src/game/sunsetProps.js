// sunsetProps.js — Sunset District-specific props (not in shared props files).
// Boat, fire barrel, hanging sign, market stall enhancement.

import { fillBox, pillar } from "./geometry.js";

// ── Sail boat ───────────────────────────────────────────────────────────────────

export function sailBoat(builder, bx, by, bz, palette, opts) {
  const p = palette;
  const hullBlock  = p.hull   || "Dark Oak Wood Planks";
  const deckBlock  = p.deck   || "White Planks";
  const mastBlock  = p.mast   || "Dark Oak Wood Planks";
  const sailBlock  = p.sail   || "White Planks";
  const size       = opts && opts.size ? opts.size : 1;
  const scale      = 2 + size;
  // Hull
  fillBox(builder, bx,          by,          bz,          bx + scale, by + 1, bz + scale, hullBlock);
  // Deck
  fillBox(builder, bx + 0.5,   by + 1,      bz + 0.5,    bx + scale - 0.5, by + 1, bz + scale - 0.5, deckBlock);
  // Cabin (small)
  fillBox(builder, bx + 1,     by + 1,      bz + 1,      bx + scale - 1, by + 2, bz + scale - 1, deckBlock);
  // Mast
  pillar(builder, bx + Math.floor(scale / 2), by + 1, bz + Math.floor(scale / 2), 4 * scale, mastBlock);
  // Sail
  for (let h = 0; h < 3 * scale; h++)
    for (let w = -1; w <= 1; w++) {
      if (h + Math.abs(w) < 3 * scale)
        builder.put(bx + Math.floor(scale / 2) + w, by + 1 + h + 1, bz + Math.floor(scale / 2), sailBlock);
    }
  // Bow spike
  builder.put(bx + scale, by + 1, bz + Math.floor(scale / 2), mastBlock);
}

// ── Fire barrel ──────────────────────────────────────────────────────────────────

export function fireBarrel(builder, fx, fy, fz, palette, opts) {
  const p = palette;
  const barrelBlock = p.barrel || "Iron Block";
  const fireBlock   = p.fire   || "Fire";
  const radius      = opts && opts.radius ? opts.radius : 4;
  // Barrel
  fillBox(builder, fx - 1, fy,     fz - 1, fx + 1, fy + 2, fz + 1, barrelBlock);
  // Fire on top
  fillBox(builder, fx - 1, fy + 2, fz - 1, fx + 1, fy + 3, fz + 1, fireBlock);
  // Ambient glow
  builder.put(fx, fy + 2, fz, p.invisibleYellow || "Invisible Yellow Light");
  builder.put(fx, fy + 3, fz, p.invisibleYellow || "Invisible Yellow Light");
  // Light radius indicator (decorative ring)
  for (let dx = -radius; dx <= radius; dx++)
    for (let dz = -radius; dz <= radius; dz++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= radius && dist > radius - 1)
        builder.put(fx + dx, fy + 1, fz + dz, p.goldBlock || "Block of Gold");
    }
}

// ── Hanging sign post ────────────────────────────────────────────────────────────

export function hangingSignPost(builder, hx, hy, hz, palette, opts) {
  const p = palette;
  const postBlock = p.post || "Stone Bricks";
  const signBlock = p.sign || "Gold Block";
  const height    = opts && opts.height ? opts.height : 4;
  // Post
  pillar(builder, hx, hy, hz, height, postBlock);
  // Horizontal beam
  builder.put(hx + 2, hy + height - 1, hz, postBlock);
  builder.put(hx + 3, hy + height - 1, hz, postBlock);
  // Sign board
  fillBox(builder, hx + 2, hy + height, hz - 1, hx + 5, hy + height + 2, hz + 1, signBlock);
  // Rope from beam to sign (decorative string)
  for (let i = 0; i < 3; i++)
    builder.put(hx + 2 + i, hy + height - 1, hz, postBlock);
}

// ── Market awning (striped cloth over street) ───────────────────────────────────

export function marketAwning(builder, ax, ay, az, width, depth, palette, opts) {
  const p = palette;
  const poleBlock  = p.pole || "Stone Bricks";
  const clothBlock = p.cloth || "Orange Concrete";
  const stripeBlock = p.stripe || "Yellow Concrete";
  const w = width || 5;
  const d = depth || 2;
  const h = opts && opts.height ? opts.height : 3;
  // Support posts (4 corners)
  pillar(builder, ax,     ay,     az,     h, poleBlock);
  pillar(builder, ax + w, ay,     az,     h, poleBlock);
  pillar(builder, ax,     ay,     az + d, h, poleBlock);
  pillar(builder, ax + w, ay,     az + d, h, poleBlock);
  // Top frame
  for (let x = 0; x <= w; x++) {
    builder.put(ax + x, ay + h, az,     poleBlock);
    builder.put(ax + x, ay + h, az + d, poleBlock);
  }
  for (let z = 0; z <= d; z++) {
    builder.put(ax, ay + h, az + z, poleBlock);
    builder.put(ax + w, ay + h, az + z, poleBlock);
  }
  // Cloth (striped)
  for (let x = 0; x < w; x++)
    for (let z = 0; z < d; z++)
      for (let row = 0; row < h; row++) {
        const cloth = ((x + row) % 2 === 0) ? clothBlock : stripeBlock;
        builder.put(ax + x, ay + 1 + row, az + z, cloth);
      }
}
