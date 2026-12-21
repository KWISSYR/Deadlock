// props.js — decorative props for DEADLOCK world building (part 1).
// All functions place blocks relative to an origin via a builder { put(x,y,z,bn) }.

import { fillBox, floor, pillar, circle } from "./geometry.js";

// --- Tree ---
export function tree(builder, tx, ty, tz, palette, opts) {
  const p = palette;
  const size = opts && opts.size ? opts.size : 4;
  const trunkBlock = p.trunk || "Dark Oak Wood Planks";
  const leafBlock = p.leaf || p.leaves || "Maple Leaves";
  pillar(builder, tx, ty, tz, size, trunkBlock);
  for (let dx = -size; dx <= size; dx++) {
    for (let dz = -size; dz <= size; dz++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist > size * 0.7) continue;
      const dyMax = Math.floor(size * 0.6 * (1 - dist / (size * 0.7)));
      for (let dy = 0; dy <= dyMax; dy++) {
        if ((dx + dz + dy) % 2 === 0) {
          builder.put(tx + dx, ty + size + dy, tz + dz, leafBlock);
        }
      }
    }
  }
}

// --- Pine tree ---
export function pineTree(builder, tx, ty, tz, palette, opts) {
  const p = palette;
  const size = opts && opts.size ? opts.size : 5;
  const trunkBlock = p.trunk || "Dark Oak Wood Planks";
  const foliageBlock = p.leaf || p.leaves || "Pine Leaves";
  const snowBlock = p.snow || "White Wool";
  for (let h = 0; h < Math.floor(size * 0.4); h++) {
    for (let t = -1; t <= 1; t++) builder.put(tx + t, ty + h, tz, trunkBlock);
  }
  for (let layer = 0; layer < size; layer++) {
    const layerSize = size - layer;
    const baseY = ty + Math.floor(size * 0.4) + layer;
    for (let dx = -layerSize; dx <= layerSize; dx++) {
      for (let dz = -layerSize; dz <= layerSize; dz++) {
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist <= layerSize + 0.5) {
          const block = (layer === size - 1 && opts && opts.snow) ? snowBlock : foliageBlock;
          if ((dx + dz + layer) % 2 === 0 || dist < layerSize * 0.3) {
            builder.put(tx + dx, baseY, tz + dz, block);
          }
        }
      }
    }
  }
}

// --- Ornamental tree ---
export function ornamentalTree(builder, tx, ty, tz, palette, opts) {
  const p = palette;
  const trunkH = 3;
  const trunkBlock = p.trunk || "White Planks";
  const leafBlock = p.leaf || "Maple Leaves";
  const blossomBlock = p.blossom || p.accent || "Pink Wool";
  pillar(builder, tx, ty, tz, trunkH, trunkBlock);
  const canopyR = 3;
  for (let dx = -canopyR; dx <= canopyR; dx++) {
    for (let dz = -canopyR; dz <= canopyR; dz++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= canopyR) builder.put(tx + dx, ty + trunkH + 1, tz + dz, leafBlock);
    }
  }
  for (let dx = -canopyR; dx <= canopyR; dx++) {
    for (let dz = -canopyR; dz <= canopyR; dz++) {
      if (Math.random() < 0.25) builder.put(tx + dx, ty + trunkH + 2, tz + dz, blossomBlock);
    }
  }
}

// --- Planter ---
export function planter(builder, px, py, pz, size, palette) {
  const p = palette;
  const s = size || 2;
  const baseBlock = p.planter || "Dark Oak Wood Planks";
  const soilBlock = p.soil || "Tilled Soil";
  const flowerBlock = p.flower || "Daisy";
  fillBox(builder, px, py, pz, px + s - 1, py + 1, pz + s - 1, baseBlock);
  for (let x = 0; x < s; x++)
    for (let z = 0; z < s; z++) builder.put(px + x, py + 1, pz + z, soilBlock);
  for (let x = 0; x < s; x++)
    for (let z = 0; z < s; z++)
      if (Math.random() < 0.4) builder.put(px + x, py + 2, pz + z, flowerBlock);
  for (let x = -1; x <= s; x++) {
    builder.put(px + x, py, pz - 1, baseBlock);
    builder.put(px + x, py, pz + s, baseBlock);
  }
  for (let z = -1; z <= s; z++) {
    builder.put(px - 1, py, pz + z, baseBlock);
    builder.put(px + s, py, pz + z, baseBlock);
  }
}

// --- Hedge ---
export function hedge(builder, hx, hy, hz, length, axis, palette, opts) {
  const p = palette;
  const len = length || 6;
  const ax = axis || 0;
  const hedgeBlock = p.hedge || p.leaf || "Maple Leaves";
  const h = opts && opts.height ? opts.height : 2;
  for (let i = 0; i <= len; i++) {
    const pos = ax === 0 ? hx + i : hx;
    const pos2 = ax === 1 ? hz + i : hz;
    for (let hh = 1; hh <= h; hh++)
      for (let t = -1; t <= 1; t++) builder.put(pos + t, hy + hh, pos2 + t, hedgeBlock);
  }
}

// --- Flower bed ---
export function flowerBed(builder, fx, fy, fz, width, depth, palette, opts) {
  const p = palette;
  const w = width || 4,
    d = depth || 3;
  const bedBlock = p.bed || "Tilled Soil";
  fillBox(builder, fx, fy, fz, fx + w - 1, fy, fz + d - 1, bedBlock);
  const flowers = [p.flower1 || "Daisy", p.flower2 || "Poppy", p.flower3 || "Red Tulip"];
  for (let x = 0; x < w; x++)
    for (let z = 0; z < d; z++)
      if (Math.random() < 0.5) {
        const fb = flowers[Math.floor(Math.random() * flowers.length)];
        builder.put(fx + x, fy + 1, fz + z, fb);
      }
  for (let x = -1; x <= w; x++) {
    builder.put(fx + x, fy, fz - 1, p.border || "Stone Bricks");
    builder.put(fx + x, fy, fz + d, p.border || "Stone Bricks");
  }
  for (let z = -1; z <= d; z++) {
    builder.put(fx - 1, fy, fz + z, p.border || "Stone Bricks");
    builder.put(fx + w, fy, fz + z, p.border || "Stone Bricks");
  }
}

// --- Rock formation ---
export function rockFormation(builder, rx, ry, rz, size, palette) {
  const p = palette;
  const s = size || 3;
  const rockBlock = p.rock || p.metal || "Stone";
  const mossBlock = p.moss || "Mossy Stone Bricks";
  for (let i = 0; i < s * s * 2; i++) {
    const x = rx + Math.floor(Math.random() * s * 2) - s;
    const y = ry + Math.floor(Math.random() * s * 1.5);
    const z = rz + Math.floor(Math.random() * s * 2) - s;
    const dist = Math.sqrt((x - rx) ** 2 + (z - rz) ** 2);
    if (dist < s) {
      const block = (y <= ry + 1 && Math.random() < 0.3) ? mossBlock : rockBlock;
      builder.put(x, y, z, block);
    }
  }
}
