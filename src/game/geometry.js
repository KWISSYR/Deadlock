// geometry.js — voxel geometry helpers for DEADLOCK world building.
// All functions write through a `put` callback (and optional `box` for bulk).
// A transform context shifts/rotates/mirrors every coordinate.

import { degToRad, vecAdd, vecSub, vecScale } from "./utils.js";

// --- Transform helpers ---

export function rotatePoint(x, y, z, angle, cx, cz) {
  // Rotate around (cx, cz) in xz plane by angle (radians). y unchanged.
  const dx = x - cx,
    dz = z - cz;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return [cx + dx * c - dz * s, y, cx + dx * s + dz * c];
}

export function mirrorPoint(x, y, z, mirrorX, mirrorZ, mx, mz) {
  // Mirror around (mx, mz). mirrorX/mirrorZ = true to apply.
  let nx = x,
    nz = z;
  if (mirrorX) nx = mx + (mx - x);
  if (mirrorZ) nz = mz + (mz - z);
  return [nx, y, nz];
}

export function transformPoint(x, y, z, ctx) {
  let [nx, ny, nz] = [x + ctx.origin[0], y + ctx.origin[1], z + ctx.origin[2]];
  if (ctx.angle) {
    const cx = 0,
      cz = 0;
    [nx, ny, nz] = rotatePoint(nx - ctx.origin[0], ny - ctx.origin[1], nz - ctx.origin[2], ctx.angle, 0, 0);
    nx += ctx.origin[0];
    nz += ctx.origin[2];
  }
  if (ctx.mirrorX || ctx.mirrorZ) {
    [nx, ny, nz] = mirrorPoint(nx - ctx.origin[0], ny - ctx.origin[1], nz - ctx.origin[2], ctx.mirrorX, ctx.mirrorZ, 0, 0);
    nx += ctx.origin[0];
    nz += ctx.origin[2];
  }
  return [nx, ny, nz];
}

export function transformStructure(blocks, ctx) {
  // blocks: array of [x,y,z,blockName]. Applies ctx, returns new array.
  return blocks.map(([x, y, z, bn]) => {
    const [tx, ty, tz] = transformPoint(x, y, z, ctx);
    return [tx, ty, tz, bn];
  });
}

// --- Writing layer ---

// put and box are injected by the caller (lobby/map builders).
// They handle the transform internally when a ctx is passed.
export function makeBuilder(api, ctx, region) {
  // region: { minX, maxX, minY, maxY, minZ, maxZ } or null (no guard).
  function checkRegion(x, y, z) {
    if (!region) return true;
    return x >= region.minX && x <= region.maxX &&
      y >= region.minY && y <= region.maxY &&
      z >= region.minZ && z <= region.maxZ;
  }

  function put(x, y, z, blockName) {
    const [tx, ty, tz] = transformPoint(x, y, z, ctx);
    if (!checkRegion(tx, ty, tz)) return;
    if (!api.isBlockInLoadedChunk(tx, ty, tz)) return;
    api.setBlock(tx, ty, tz, blockName);
  }

  function box(x1, y1, z1, x2, y2, z2, blockName) {
    // Transform corners, compute bounding box, fill.
    const corners = [
      transformPoint(x1, y1, z1, ctx),
      transformPoint(x2, y1, z1, ctx),
      transformPoint(x1, y2, z1, ctx),
      transformPoint(x1, y1, z2, ctx),
      transformPoint(x1, y2, z2, ctx),
      transformPoint(x2, y2, z1, ctx),
      transformPoint(x2, y1, z2, ctx),
      transformPoint(x2, y2, z2, ctx)
    ];
    const minX = Math.min(...corners.map(c => c[0]));
    const maxX = Math.max(...corners.map(c => c[0]));
    const minY = Math.min(...corners.map(c => c[1]));
    const maxY = Math.max(...corners.map(c => c[1]));
    const minZ = Math.min(...corners.map(c => c[2]));
    const maxZ = Math.max(...corners.map(c => c[2]));
    if (!checkRegion(minX, minY, minZ) || !checkRegion(maxX, maxY, maxZ)) {
      // Fall back to per-block for partial region.
      for (let x = x1; x <= x2; x++)
        for (let y = y1; y <= y2; y++)
          for (let z = z1; z <= z2; z++)
            put(x, y, z, blockName);
      return;
    }
    if (!api.isBlockInLoadedChunk(minX, minY, minZ) || !api.isBlockInLoadedChunk(maxX, maxY, maxZ)) {
      for (let x = x1; x <= x2; x++)
        for (let y = y1; y <= y2; y++)
          for (let z = z1; z <= z2; z++)
            put(x, y, z, blockName);
      return;
    }
    api.setBlockRect(minX, minY, minZ, maxX, maxY, maxZ, blockName);
  }

  return { put, box, transformPoint, checkRegion };
}

// --- Basic shapes ---

export function fillBox(builder, x1, y1, z1, x2, y2, z2, blockName) {
  const [sx1, sx2] = x1 < x2 ? [x1, x2] : [x2, x1];
  const [sy1, sy2] = y1 < y2 ? [y1, y2] : [y2, y1];
  const [sz1, sz2] = z1 < z2 ? [z1, z2] : [z2, z1];
  for (let x = sx1; x <= sx2; x++)
    for (let y = sy1; y <= sy2; y++)
      for (let z = sz1; z <= sz2; z++)
        builder.put(x, y, z, blockName);
}

export function hollowBox(builder, x1, y1, z1, x2, y2, z2, wallThick, blockName, insideBlock) {
  const [sx1, sx2] = x1 < x2 ? [x1, x2] : [x2, x1];
  const [sy1, sy2] = y1 < y2 ? [y1, y2] : [y2, y1];
  const [sz1, sz2] = z1 < z2 ? [z1, z2] : [z2, z1];
  // Walls
  for (let x = sx1; x <= sx2; x++)
    for (let y = sy1; y <= sy2; y++)
      for (let z = sz1; z <= sz2; z++) {
        const onWall = (
          (x - sx1 < wallThick || x - sx1 > (sx2 - sx1 - wallThick)) ||
          (y - sy1 < wallThick || y - sy1 > (sy2 - sy1 - wallThick)) ||
          (z - sz1 < wallThick || z - sz1 > (sz2 - sz1 - wallThick))
        );
        builder.put(x, y, z, onWall ? blockName : (insideBlock || "Air"));
      }
}

export function wall(builder, px, py, pz, length, height, axis, blockName, optionalCone) {
  // axis: 0 = along X, 1 = along Z
  const step = axis === 0 ? 1 : 0;
  const other = axis === 0 ? 0 : 1;
  for (let i = 0; i <= length; i++) {
    const a = i * step + (axis === 0 ? 0 : 0);
    let bx = px + (axis === 0 ? i : 0);
    let bz = pz + (axis === 1 ? i : 0);
    if (optionalCone && i > 0 && i < length) {
      // tapered wall: thin toward middle (for arches)
    }
    for (let h = 0; h <= height; h++) {
      builder.put(bx, py + h, bz, blockName);
    }
  }
}

export function floor(builder, x1, y, z1, x2, z2, blockName) {
  const [mx1, mx2] = x1 < x2 ? [x1, x2] : [x2, x1];
  const [mz1, mz2] = z1 < z2 ? [z1, z2] : [z2, z1];
  for (let x = mx1; x <= mx2; x++)
    for (let z = mz1; z <= mz2; z++)
      builder.put(x, y, z, blockName);
}

export function circle(builder, cx, cy, cz, radius, blockName, hollow) {
  const r = Math.ceil(radius);
  for (let x = -r; x <= r; x++) {
    for (let z = -r; z <= r; z++) {
      const d = Math.sqrt(x * x + z * z);
      if (d <= radius && (!hollow || d >= radius - 1)) {
        builder.put(cx + x, cy, cz + z, blockName);
      }
    }
  }
}

export function ring(builder, cx, cy, cz, innerR, outerR, blockName) {
  const r = Math.ceil(outerR);
  for (let x = -r; x <= r; x++) {
    for (let z = -r; z <= r; z++) {
      const d = Math.sqrt(x * x + z * z);
      if (d >= innerR && d <= outerR) {
        builder.put(cx + x, cy, cz + z, blockName);
      }
    }
  }
}

export function cylinder(builder, cx, cy, cz, radius, height, blockName, hollow) {
  for (let h = 0; h <= height; h++) {
    circle(builder, cx, cy + h, cz, radius, blockName, hollow || h === height);
  }
  // Cap top
  circle(builder, cx, cy + height, cz, radius, blockName, false);
}

export function octagon(builder, cx, cy, cz, radius, blockName) {
  // Approximate octagon with circle at 8-sided resolution.
  const sides = 8;
  for (let a = 0; a < sides; a++) {
    const angle1 = (a / sides) * Math.PI * 2;
    const angle2 = ((a + 1) / sides) * Math.PI * 2;
    const r1 = radius;
    const r2 = radius;
    const x1 = cx + Math.cos(angle1) * r1;
    const z1 = cz + Math.sin(angle1) * r1;
    const x2 = cx + Math.cos(angle2) * r2;
    const z2 = cz + Math.sin(angle2) * r2;
    // Fill triangle from centre to two adjacent perimeter points.
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(z2 - z1));
    for (let t = 0; t <= steps; t++) {
      const f = t / steps;
      const px = lerp(x1, x2, f);
      const pz = lerp(z1, z2, f);
      const dx = px - cx,
        dz = pz - cz;
      const innerR = Math.min(radius, 2);
      if (Math.sqrt(dx * dx + dz * dz) <= radius) {
        builder.put(Math.round(px), cy, Math.round(pz), blockName);
      }
    }
  }
  // Fill interior
  for (let x = -radius; x <= radius; x++) {
    for (let z = -radius; z <= radius; z++) {
      const d = Math.sqrt(x * x + z * z);
      if (d <= radius) {
        builder.put(cx + x, cy, cz + z, blockName);
      }
    }
  }
}

function lerp(a, b, t) { return a + (b - a) * t; }

export function arch(builder, px, py, pz, width, height, thickness, blockName, keystone) {
  // Simple arch: twopillars + curved top using blocks.
  const half = Math.floor(width / 2);
  // Left pillar
  for (let h = 0; h <= height; h++)
    for (let t = 0; t < thickness; t++)
      builder.put(px - half + t, py + h, pz, blockName);
  // Right pillar
  for (let h = 0; h <= height; h++)
    for (let t = 0; t < thickness; t++)
      builder.put(px + half - thickness + t, py + h, pz, blockName);
  // Arch top: semicircle
  for (let x = -half + thickness; x <= half - thickness; x++) {
    const h = Math.round(Math.sqrt(Math.max(0, half * half - x * x)));
    for (let dy = 0; dy <= h && dy <= height; dy++) {
      builder.put(px + x, py + height - dy, pz, blockName);
      if (keystone && x === 0 && dy === 0) builder.put(px + x, py + height - dy, pz, keystone);
    }
  }
}

export function staircase(builder, px, py, pz, steps, width, heightPerStep, depthPerStep, axis, blockName, supports) {
  // axis: 0 = going +x, 1 = going +z
  for (let s = 0; s < steps; s++) {
    const sy = py + s * heightPerStep;
    const sx = px + (axis === 0 ? s * depthPerStep : 0);
    const sz = pz + (axis === 1 ? s * depthPerStep : 0);
    // Tread
    for (let w = 0; w < width; w++) {
      const wx = axis === 0 ? sx : sx + w;
      const wz = axis === 1 ? sz : sz + w;
      builder.put(wx, sy, wz, blockName);
    }
    // Riser
    if (s < steps - 1) {
      for (let w = 0; w < width; w++) {
        const wx = axis === 0 ? sx : sx + w;
        const wz = axis === 1 ? sz : sz + w;
        builder.put(wx, sy + heightPerStep, wz, blockName);
      }
    }
  }
}

export function pillar(builder, px, py, pz, height, blockName, capBlock, baseBlock) {
  for (let h = 0; h <= height; h++) {
    const b = h === height && capBlock ? capBlock : (h === 0 && baseBlock ? baseBlock : blockName);
    builder.put(px, py + h, pz, b);
  }
}

export function line(builder, x1, y, z1, x2, y2, z2, blockName, inclusive) {
  const ix1 = Math.round(x1),
    ix2 = Math.round(x2);
  const iy1 = Math.round(y),
    iy2 = Math.round(y2);
  const iz1 = Math.round(z1),
    iz2 = Math.round(z2);
  const len = Math.max(Math.abs(ix2 - ix1), Math.abs(iz2 - iz1));
  if (len === 0) { builder.put(ix1, iy1, iz1, blockName); return; }
  for (let t = 0; t <= len; t++) {
    const f = t / len;
    const px = Math.round(lerp(ix1, ix2, f));
    const py = Math.round(lerp(iy1, iy2, f));
    const pz = Math.round(lerp(iz1, iz2, f));
    builder.put(px, py, pz, blockName);
  }
}

export function mirrorStructure(blocks, mirrorX, mirrorZ, mx, mz) {
  return blocks.map(([x, y, z, bn]) => {
    let nx = x,
      nz = z;
    if (mirrorX) nx = mx + (mx - x);
    if (mirrorZ) nz = mz + (mz - z);
    return [nx, y, nz, bn];
  });
}

export function rotateStructure(blocks, angleDeg, cx, cz) {
  const rad = degToRad(angleDeg);
  const c = Math.cos(rad),
    s = Math.sin(rad);
  return blocks.map(([x, y, z, bn]) => {
    const dx = x - cx,
      dz = z - cz;
    return [cx + dx * c - dz * s, y, cz + dx * s + dz * c, bn];
  });
}

export function transformStructure(blocks, origin, angleDeg, mirrorX, mirrorZ) {
  const rad = angleDeg ? degToRad(angleDeg) : 0;
  const c = Math.cos(rad),
    s = Math.sin(rad);
  return blocks.map(([x, y, z, bn]) => {
    let nx = x,
      ny = y,
      nz = z;
    // Rotate around origin
    const dx = nx - origin[0],
      dz = nz - origin[2];
    nx = origin[0] + dx * c - dz * s;
    nz = origin[2] + dx * s + dz * c;
    // Mirror
    if (mirrorX) nx = origin[0] + (origin[0] - nx);
    if (mirrorZ) nz = origin[2] + (origin[2] - nz);
    return [nx, ny, nz, bn];
  });
}
