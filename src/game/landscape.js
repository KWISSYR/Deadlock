// landscape.js — terrain, islands, water, cliffs, paths for DEADLOCK.
// All functions write through a builder { put(x,y,z,bn), box(x1,y1,z1,x2,y2,z2,bn) }.

import { fillBox, floor, circle } from "./geometry.js";

// --- Floating island (base) ---
export function floatingIsland(builder, ix, iy, iz, radius, palette, opts) {
  const p = palette;
  const r = radius || 15;
  const stoneBlock = p.stone || "Stone";
  const grassBlock = p.grass || "Green Concrete";
  const CliffBlock = p.cliff || "Stone Bricks";
  const decorBlock = p.decor || "Mossy Stone Bricks";
  // Top surface (flat)
  fillBox(builder, ix - r, iy, iz - r, ix + r, iy, iz + r, grassBlock);
  // Underside: tapered layered stone
  for (let layer = 1; layer <= 6; layer++) {
    const shrink = Math.floor(layer * 0.6);
    const ly = iy - layer;
    const lr = r - shrink;
    for (let x = -lr; x <= lr; x++) {
      for (let z = -lr; z <= lr; z++) {
        const dist = Math.sqrt(x * x + z * z);
        if (dist <= lr && dist > lr - 1.5) {
          builder.put(ix + x, ly, iz + z, CliffBlock);
        }
      }
    }
    // Interior fill
    for (let x = -lr + 1; x <= lr - 1; x++)
      for (let z = -lr + 1; z <= lr - 1; z++)
        builder.put(ix + x, ly, iz + z, stoneBlock);
  }
  // Rocky ridges on the underside edge
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const rx = Math.round(Math.cos(angle) * (r - 1));
    const rz = Math.round(Math.sin(angle) * (r - 1));
    for (let h = 1; h <= 3; h++) {
      builder.put(ix + rx, iy - h, iz + rz, CliffBlock);
      if (Math.random() < 0.4) builder.put(ix + rx + 1, iy - h, iz + rz, CliffBlock);
    }
  }
  // Hanging vines/roots from underside
  if (opts && opts.vines) {
    const vineBlock = opts.vineBlock || "Vines";
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const vx = Math.round(ix + Math.cos(angle) * (r - 2));
      const vz = Math.round(iz + Math.sin(angle) * (r - 2));
      const len = Math.floor(Math.random() * 4) + 2;
      for (let h = 1; h <= len; h++) {
        builder.put(vx, iy - h, vz, vineBlock);
      }
    }
  }
  // Edge waterfalls
  if (opts && opts.waterfalls) {
    const waterBlock = "Water";
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const wx = Math.round(ix + Math.cos(angle) * r);
      const wz = Math.round(iz + Math.sin(angle) * r);
      for (let h = 1; h <= 4; h++) {
        builder.put(wx, iy - h, wz, waterBlock);
      }
    }
  }
}

// --- Water area ---
export function waterArea(builder, wx, wy, wz, radius, palette) {
  const p = palette;
  const r = radius || 10;
  const waterBlock = p.water || "Water";
  for (let x = -r; x <= r; x++)
    for (let z = -r; z <= r; z++) {
      const dist = Math.sqrt(x * x + z * z);
      if (dist <= r) {
        builder.put(wx + x, wy, wz + z, waterBlock);
      }
    }
}

// --- Cliff / retaining wall ---
export function cliffWall(builder, cx, cy, cz, length, height, axis, palette, opts) {
  const p = palette;
  const len = length || 10;
  const h = height || 6;
  const ax = axis || 0; // 0 = along x, 1 = along z
  const cliffBlock = p.cliff || "Stone Bricks";
  const topBlock = p.top || "Grass Block" || "Green Concrete";
  // Main face
  for (let i = 0; i <= len; i++) {
    const pos = ax === 0 ? cx + i : cx;
    const pos2 = ax === 1 ? cz + i : cz;
    for (let hh = 0; hh <= h; hh++) {
      builder.put(pos, cy + hh, pos2, cliffBlock);
    }
  }
  // Top surface
  const topY = cy + h;
  if (ax === 0) {
    for (let i = 0; i <= len; i++)
      builder.put(cx + i, topY, cz + 1, topBlock);
  } else {
    for (let i = 0; i <= len; i++)
      builder.put(cx + 1, topY, cz + i, topBlock);
  }
  // Irregular detail
  if (opts && opts.irregular) {
    for (let i = 0; i <= len; i++) {
      const pos = ax === 0 ? cx + i : cx;
      const pos2 = ax === 1 ? cz + i : cz;
      if (Math.random() < 0.3) {
        builder.put(pos, cy + h + 1, pos2, cliffBlock);
      }
      if (Math.random() < 0.2) {
        builder.put(pos, cy + Math.floor(Math.random() * h), pos2, p.rock || "Stone");
      }
    }
  }
}

// --- Path ---
export function path(builder, px, py, pz, dx, dz, width, palette) {
  const p = palette;
  const w = width || 1;
  const pathBlock = p.path || "Smooth Stone";
  const [sx, ex] = dx < 0 ? [dx, 0] : [0, dx];
  const [sz, ez] = dz < 0 ? [dz, 0] : [0, dz];
  const steps = Math.max(Math.abs(ex - sx), Math.abs(ez - sz));
  if (steps === 0) {
    for (let xx = -w; xx <= w; xx++)
      for (let zz = -w; zz <= w; zz++)
        builder.put(px + xx, py, pz + zz, pathBlock);
    return;
  }
  for (let t = 0; t <= steps; t++) {
    const f = t / steps;
    const cx2 = px + sx + (ex - sx) * f;
    const cz2 = pz + sz + (ez - sz) * f;
    for (let xx = -w; xx <= w; xx++)
      for (let zz = -w; zz <= w; zz++)
        builder.put(Math.round(cx2) + xx, py, Math.round(cz2) + zz, pathBlock);
  }
}

// --- Snow drifts ---
export function snowDrifts(builder, sx, sy, sz, radius, palette, opts) {
  const p = palette;
  const r = radius || 5;
  const driftBlock = p.snow || "White Concrete";
  const count = opts && opts.count ? opts.count : 6;
  for (let i = 0; i < count; i++) {
    const dx = Math.floor(Math.random() * r * 2) - r;
    const dz = Math.floor(Math.random() * r * 2) - r;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < r) {
      const h = Math.floor(Math.random() * 2) + 1;
      for (let hh = 0; hh < h; hh++)
        builder.put(sx + dx, sy + hh, sz + dz, driftBlock);
      builder.put(sx + dx, sy + h, sz + dz, driftBlock);
    }
  }
}

// --- Snowy pine forest (scattered) ---
export function pineForest(builder, fx, fy, fz, count, radius, palette, opts) {
  const p = palette;
  const n = count || 8;
  const r = radius || 20;
  for (let i = 0; i < n; i++) {
    const dx = Math.floor(Math.random() * r * 2) - r;
    const dz = Math.floor(Math.random() * r * 2) - r;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < r) {
      pineTree(builder, fx + dx, fy, fz + dz, palette, { size: Math.floor(Math.random() * 2) + 4, snow: true });
    }
  }
}

// Re-export pineTree so landscape can use it without circular deps.
// We inline a minimal version here.
export function pineTree(builder, tx, ty, tz, palette, opts) {
  const p = palette;
  const size = opts && opts.size ? opts.size : 5;
  const trunkBlock = p.trunk || "Dark Oak Wood Planks";
  const foliageBlock = p.leaf || p.leaves || "Pine Leaves";
  const snowBlock = p.snow || "White Wool";
  for (let h = 0; h < Math.floor(size * 0.4); h++)
    for (let t = -1; t <= 1; t++) builder.put(tx + t, ty + h, tz, trunkBlock);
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
