// architecture.js — reusable building generators for DEADLOCK maps and lobby.
// All functions take (builder, originX, originY, originZ, opts) and produce blocks.

import { fillBox, hollowBox, wall, floor, pillar, arch, staircase, circle, ring, cylinder } from "./geometry.js";

// --- Window ---

export function window(builder, wx, wy, wz, width, height, frameBlock, glassBlock, depth) {
  const d = depth || 1;
  // Glass pane
  for (let h = 0; h < height; h++)
    for (let w = 0; w < width; w++)
      builder.put(wx + w, wy + h + 1, wz, glassBlock);
  // Frame
  for (let h = 0; h <= height; h++) {
    builder.put(wx, wy + h, wz, frameBlock);
    builder.put(wx + width - 1, wy + h, wz, frameBlock);
  }
  for (let w = 0; w < width; w++) {
    builder.put(wx + w, wy, wz, frameBlock);
    builder.put(wx + w, wy + height, wz, frameBlock);
  }
  // Sill
  builder.put(wx - 1, wy, wz, frameBlock);
  builder.put(wx + width, wy, wz, frameBlock);
}

// --- Doorway ---

export function doorway(builder, dx, dy, dz, width, height, frameBlock, doorBlock, trimBlock) {
  // Frame
  for (let h = 0; h <= height; h++) {
    builder.put(dx - 1, dy + h, dz, frameBlock);
    builder.put(dx + width, dy + h, dz, frameBlock);
  }
  // Top lintel
  for (let w = -1; w <= width; w++)
    builder.put(dx + w, dy + height + 1, dz, trimBlock || frameBlock);
  // Door fill (solid to act as door)
  for (let h = 0; h < height; h++)
    for (let w = 0; w < width; w++)
      builder.put(dx + w, dy + h + 1, dz, doorBlock || "Air");
  // Threshold
  builder.put(dx - 1, dy, dz, frameBlock);
  builder.put(dx + width, dy, dz, frameBlock);
}

// --- Roof ---

export function roof(builder, rx, ry, rz, width, depth, pitch, blockName, overhang, trimBand) {
  // Simple gable roof. pitch = rise per half-width.
  const ow = overhang || 1;
  const hw = Math.floor(width / 2) + ow;
  const hd = Math.floor(depth / 2) + ow;
  const peakY = ry + pitch * hw;
  // Ridge
  for (let z = -hd; z <= hd; z++) {
    builder.put(rx, peakY, rz + z, blockName);
  }
  // Slopes
  for (let z = -hd; z <= hd; z++) {
    const maxX = hw - Math.abs(z) * 0.3;
    for (let x = -maxX; x <= maxX; x++) {
      const yOff = Math.abs(x) * pitch;
      builder.put(rx + x, ry + yOff, rz + z, blockName);
    }
  }
  // Trim band at eave
  if (trimBand) {
    for (let z = -hd; z <= hd; z++) {
      const eaveX = hw - Math.abs(z) * 0.3;
      builder.put(rx + eaveX, ry + eaveX * pitch, rz + z, trimBand);
      builder.put(rx - eaveX, ry + eaveX * pitch, rz + z, trimBand);
    }
  }
}

// --- Balcony ---

export function balcony(builder, bx, by, bz, width, depth, height, railingHeight, floorBlock, pillarBlock, balustradeBlock) {
  // Floor
  floor(builder, bx, by, bz, bx + width - 1, by, bz + depth - 1, floorBlock);
  // Pillars at corners
  pillar(builder, bx, by + 1, bz, railingHeight, pillarBlock);
  pillar(builder, bx + width - 1, by + 1, bz, railingHeight, pillarBlock);
  pillar(builder, bx, by + 1, bz + depth - 1, railingHeight, pillarBlock);
  pillar(builder, bx + width - 1, by + 1, bz + depth - 1, railingHeight, pillarBlock);
  // Railing
  for (let w = 0; w < width; w++) {
    for (let h = 1; h <= railingHeight; h++) {
      builder.put(bx + w, by + h, bz, balustradeBlock);
      builder.put(bx + w, by + h, bz + depth - 1, balustradeBlock);
    }
  }
  for (let d = 0; d < depth; d++) {
    for (let h = 1; h <= railingHeight; h++) {
      builder.put(bx, by + h, bz + d, balustradeBlock);
      builder.put(bx + width - 1, by + h, bz + d, balustradeBlock);
    }
  }
  // Top rail
  for (let w = 0; w < width; w++) {
    builder.put(bx + w, by + railingHeight + 1, bz, balustradeBlock);
    builder.put(bx + w, by + railingHeight + 1, bz + depth - 1, balustradeBlock);
  }
  for (let d = 0; d < depth; d++) {
    builder.put(bx, by + railingHeight + 1, bz + d, balustradeBlock);
    builder.put(bx + width - 1, by + railingHeight + 1, bz + d, balustradeBlock);
  }
}

// --- Villa ---

export function villa(builder, vx, vy, vz, width, depth, height, palette, opts) {
  // palette: { wall, trim, roof, floor, pillar }
  const p = palette;
  const h = height || 5;
  const w = width || 9;
  const d = depth || 7;
  // Foundation
  fillBox(builder, vx - 1, vy - 1, vz - 1, vx + w, vy - 1, vz + d, p.trim || "Stone Bricks");
  // Floor
  floor(builder, vx, vy, vz, vx + w - 1, vy, vz + d - 1, p.floor || "Smooth Stone Slab");
  // Walls
  for (let ht = 0; ht < h; ht++) {
    // Front wall
    for (let x = 0; x < w; x++) builder.put(vx + x, vy + ht + 1, vz, p.wall);
    // Back wall
    for (let x = 0; x < w; x++) builder.put(vx + x, vy + ht + 1, vz + d - 1, p.wall);
    // Left wall
    for (let z = 0; z < d; z++) builder.put(vx, vy + ht + 1, vz + z, p.wall);
    // Right wall
    for (let z = 0; z < d; z++) builder.put(vx + w - 1, vy + ht + 1, vz + z, p.wall);
  }
  // Trim band at top
  for (let x = 0; x < w; x++) {
    builder.put(vx + x, vy + h, vz, p.trim);
    builder.put(vx + x, vy + h, vz + d - 1, p.trim);
  }
  for (let z = 0; z < d; z++) {
    builder.put(vx, vy + h, vz + z, p.trim);
    builder.put(vx + w - 1, vy + h, vz + z, p.trim);
  }
  // Corner pillars
  pillar(builder, vx, vy + 1, vz, h, p.pillar || p.trim);
  pillar(builder, vx + w - 1, vy + 1, vz, h, p.pillar || p.trim);
  pillar(builder, vx, vy + 1, vz + d - 1, h, p.pillar || p.trim);
  pillar(builder, vx + w - 1, vy + 1, vz + d - 1, h, p.pillar || p.trim);
  // Door (front centre)
  const doorW = 2,
    doorH = 4;
  const doorX = vx + Math.floor(w / 2) - 1;
  for (let hgt = 0; hgt < doorH; hgt++)
    for (let dw = 0; dw < doorW; dw++)
      builder.put(doorX + dw, vy + hgt + 1, vz, "Air");
  // Windows on front
  if (w >= 7) {
    window(builder, doorX - 3, vy + 2, vz, 2, 2, p.trim, "Glass", 1);
    window(builder, doorX + doorW + 1, vy + 2, vz, 2, 2, p.trim, "Glass", 1);
  }
  // Roof
  roof(builder, vx + Math.floor(w / 2), vy + h, vz + Math.floor(d / 2), w + 2, d + 2, 0.6, p.roof || "White Planks", 1, p.trim);
  // Chimney
  if (opts && opts.chimney) {
    const cx = vx + Math.floor(w / 2) + (opts.chimney === "left" ? -3 : 3);
    for (let hh = 0; hh < 3; hh++) builder.put(cx, vy + h + hh + 1, vz + d - 1, p.trim);
    builder.put(cx, vy + h + 4, vz + d - 1, "Glass");
  }
}

// --- Shop front ---

export function shopFront(builder, sx, sy, sz, width, depth, height, palette) {
  const p = palette;
  const w = width || 8;
  const d = depth || 5;
  const h = height || 5;
  // Storefront base
  fillBox(builder, sx, sy, sz, sx + w, sy + h, sz + d, p.wall);
  // Glass front
  for (let hgt = 1; hgt <= 4; hgt++)
    for (let wdt = 0; wdt < w; wdt++)
      builder.put(sx + wdt, sy + hgt, sz, "Glass");
  // Counter
  fillBox(builder, sx, sy + 2, sz + d - 1, sx + w - 1, sy + 2, sz + d - 1, p.trim);
  // Awning
  for (let wdt = 0; wdt < w; wdt++)
    for (let dd = 0; dd < 2; dd++)
      builder.put(sx + wdt, sy + 4, sz - dd - 1, p.trim);
  // Sign
  builder.put(sx + Math.floor(w / 2) - 1, sy + h, sz, p.trim);
  builder.put(sx + Math.floor(w / 2), sy + h, sz, p.trim);
}

// --- Market stall ---

export function marketStall(builder, mx, my, mz, width, depth, palette, opts) {
  const p = palette;
  const w = width || 4;
  const d = depth || 3;
  // Counter base
  fillBox(builder, mx, my, mz, mx + w - 1, my + 2, mz + d - 1, p.wall);
  // Top (display)
  for (let x = 0; x < w; x++)
    for (let z = 0; z < d; z++)
      builder.put(mx + x, my + 2, mz + z, p.trim);
  // Awning
  for (let x = -1; x < w + 1; x++) {
    builder.put(mx + x, my + 2, mz - 1, p.trim);
    builder.put(mx + x, my + 2, mz + d, p.trim);
  }
  // Posts
  pillar(builder, mx, my + 1, mz, 2, p.pillar || p.trim);
  pillar(builder, mx + w - 1, my + 1, mz, 2, p.pillar || p.trim);
  pillar(builder, mx, my + 1, mz + d - 1, 2, p.pillar || p.trim);
  pillar(builder, mx + w - 1, my + 1, mz + d - 1, 2, p.pillar || p.trim);
  // Cart (optional)
  if (opts && opts.cart) {
    const cx = mx + w / 2 - 1;
    fillBox(builder, cx, my - 1, mz + d + 1, cx + 2, my - 1, mz + d + 2, palette.wall);
    builder.put(cx, my, mz + d + 1, "Wheel");
    builder.put(cx + 2, my, mz + d + 1, "Wheel");
    builder.put(cx, my, mz + d + 2, "Wheel");
    builder.put(cx + 2, my, mz + d + 2, "Wheel");
  }
}

// --- Skyscraper facade ---

export function skyscraper(builder, sx, sy, sz, width, height, floors, palette, opts) {
  const p = palette;
  const w = width || 14;
  const flrs = floors || Math.floor(height / 4);
  const floorH = Math.floor(height / flrs);
  // Core walls
  for (let ht = 0; ht < height; ht++) {
    for (let x = 0; x < w; x++) {
      builder.put(sx + x, sy + ht, sz, p.wall);
      builder.put(sx + x, sy + ht, sz + w - 1, p.wall);
    }
  }
  // Window grid per floor
  const winW = 3,
    winH = 2,
    gapX = 2,
    gapY = 1;
  for (let fl = 0; fl < flrs; fl++) {
    const baseY = sy + fl * floorH + 1;
    const winY = baseY + Math.floor((floorH - winH) / 2);
    for (let x = 1; x < w - 1; x += winW + gapX) {
      if (x + winW > w - 1) break;
      for (let h = 0; h < winH; h++) {
        builder.put(sx + x, winY + h, sz, "Glass");
        builder.put(sx + x, winY + h, sz + w - 1, "Glass");
      }
      // Frame
      builder.put(sx + x - 1, winY - 1, sz, p.trim);
      builder.put(sx + x + winW, winY - 1, sz, p.trim);
      builder.put(sx + x - 1, winY + winH, sz, p.trim);
      builder.put(sx + x + winW, winY + winH, sz, p.trim);
    }
  }
  // Ledge bands every 2 floors
  if (opts && opts.ledges) {
    for (let fl = 1; fl < flrs; fl += 2) {
      const ly = sy + fl * floorH;
      for (let x = 0; x < w; x++) builder.put(sx + x, ly, sz, p.trim);
      for (let x = 0; x < w; x++) builder.put(sx + x, ly, sz + w - 1, p.trim);
    }
  }
  // Top crown
  for (let x = -1; x <= w; x++) {
    builder.put(sx + x, sy + height, sz, p.trim);
    builder.put(sx + x, sy + height, sz + w - 1, p.trim);
  }
  // Antenna/spire
  pillar(builder, sx + Math.floor(w / 2), sy + height, sz + Math.floor(w / 2), 4, p.trim);
  // Rooftop gear
  for (let x = 2; x < w - 2; x += 3) {
    builder.put(sx + x, sy + height - 1, sz + Math.floor(w / 2), p.trim);
  }
}

// --- Industrial pipe ---

export function industrialPipe(builder, px, py, pz, length, diameter, palette, axis, elbows) {
  const p = palette;
  const len = length || 10;
  const dia = diameter || 2;
  const ax = axis || 0; // 0 = x, 1 = z
  const diaName = p.metal || "Stone Bricks";
  const ringBlock = p.trim || p.metal || "Stone Bricks";
  // Straight pipe
  for (let i = 0; i <= len; i++) {
    const cx = ax === 0 ? px + i : px;
    const cz = ax === 1 ? pz + i : pz;
    for (let dx = -dia; dx <= dia; dx++) {
      for (let dz = -dia; dz <= dia; dz++) {
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist <= dia + 0.5) {
          builder.put(cx, py, cz, diaName);
        }
      }
    }
    // Rings every 3 blocks
    if (i % 3 === 0) {
      for (let dx = -dia - 1; dx <= dia + 1; dx++) {
        for (let dz = -dia - 1; dz <= dia + 1; dz++) {
          const dist = Math.sqrt(dx * dx + dz * dz);
          if (dist >= dia - 0.5 && dist <= dia + 1.5) {
            builder.put(cx, py, cz, ringBlock);
          }
        }
      }
    }
  }
  // Elbows
  if (elbows) {
    for (const e of elbows) {
      // e: { dir: "left"|"right"|"up", at: offset }
      const ex = ax === 0 ? px + e.at : px;
      const ez = ax === 1 ? pz + e.at : pz;
      // Simple 90-degree elbow approximation
      for (let r = 0; r <= dia + 1; r++) {
        for (let a = 0; a < 4; a++) {
          const angle = (a / 4) * Math.PI * 2;
          const rx = Math.round(Math.cos(angle) * r);
          const rz = Math.round(Math.sin(angle) * r);
          builder.put(ex + rx, py + r, ez, ringBlock);
        }
      }
    }
  }
}

// --- Reactor (cylindrical) ---

export function reactor(builder, rx, ry, rz, radius, height, palette, opts) {
  const p = palette;
  const r = radius || 5;
  const h = height || 12;
  const coreR = 2;
  // Outer shell
  cylinder(builder, rx, ry, rz, r, h, p.metal || p.wall, false);
  // Rings
  for (let hh = 2; hh <= h; hh += 3) {
    ring(builder, rx, ry + hh, rz, r - 1, r + 1, p.trim || "Cyan Concrete");
  }
  // Inner rings (structural)
  for (let hh = 1; hh < h; hh += 2) {
    ring(builder, rx, ry + hh, rz, r - 2, r - 1, p.metal || p.wall);
  }
  // Energy core (inner cylinder)
  cylinder(builder, rx, ry + 2, rz, coreR, h - 4, p.energy || "Cyan Glass", true);
  // Core glow (invisible light inside)
  builder.put(rx, ry + h / 2, rz, p.coreLight || "Invisible Cyan Light");
  // Beams
  const beamBlock = p.beam || p.trim || "Stone Bricks";
  for (let a = 0; a < 4; a++) {
    const angle = (a / 4) * Math.PI * 2;
    const bx = rx + Math.cos(angle) * (r + 1);
    const bz = rz + Math.sin(angle) * (r + 1);
    pillar(builder, bx, ry, bz, h, beamBlock);
  }
  // Catwalk
  if (opts && opts.catwalk) {
    const cwY = ry + Math.floor(h * 0.6);
    ring(builder, rx, cwY, rz, r + 1, r + 2, p.metal || p.wall);
    // Catwalk rung
    for (let a = 0; a < 8; a++) {
      const angle = (a / 8) * Math.PI * 2;
      const px2 = rx + Math.cos(angle) * (r + 1.5);
      const pz2 = rz + Math.sin(angle) * (r + 1.5);
      builder.put(px2, cwY + 1, pz2, p.metal || p.wall);
    }
  }
  // Top cap
  circle(builder, rx, ry + h, rz, r, p.trim || "Stone Bricks");
  // Control panel (front)
  if (opts && opts.controlPanel) {
    const cpX = rx + r + 2,
      cpZ = rz;
    fillBox(builder, cpX, ry + 2, cpZ - 1, cpX + 3, ry + 5, cpZ + 1, p.metal || p.wall);
    for (let yy = 0; yy < 3; yy++)
      for (let xx = 0; xx < 2; xx++)
        builder.put(cpX + 1 + xx, ry + 3 + yy, cpZ, "Glass");
  }
  // Hazard stripes
  if (opts && opts.hazards) {
    const hazBlock = p.hazard || "Orange Concrete";
    for (let a = 0; a < 8; a++) {
      const angle = (a / 8) * Math.PI * 2;
      const hx = rx + Math.cos(angle) * (r + 0.5);
      const hz = rz + Math.sin(angle) * (r + 0.5);
      builder.put(Math.round(hx), ry + 1, Math.round(hz), hazBlock);
      builder.put(Math.round(hx), ry + 4, Math.round(hz), hazBlock);
    }
  }
}

// --- Facade (building front wall with windows) ---

export function facade(builder, fx, fy, fz, width, height, palette, opts) {
  const p = palette;
  const w = width || 10;
  const h = height || 6;
  // Wall
  wall(builder, fx, fy, fz, w - 1, h - 1, 0, p.wall);
  // Windows in a grid
  const cols = Math.floor(w / 2.5);
  const rows = Math.floor(h / 2.5);
  const winW = 2,
    winH = 2;
  const spacingX = w / (cols + 1);
  const spacingY = h / (rows + 1);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = fx + Math.round(spacingX * (c + 1) - winW / 2);
      const wy = fy + Math.round(spacingY * (r + 1) - winH / 2);
      if (wx + winW <= fx + w && wy + winH <= fy + h) {
        for (let hh = 0; hh < winH; hh++)
          for (let ww = 0; ww < winW; ww++)
            builder.put(wx + ww, wy + hh, fz, "Glass");
        // Frame
        builder.put(wx - 1, wy - 1, fz, p.trim);
        builder.put(wx + winW, wy - 1, fz, p.trim);
        builder.put(wx - 1, wy + winH, fz, p.trim);
        builder.put(wx + winW, wy + winH, fz, p.trim);
      }
    }
  }
  // Ground floor entrance
  const doorW = 2,
    doorH = 4;
  const doorX = fx + Math.floor(w / 2) - 1;
  for (let hh = 0; hh < doorH; hh++)
    for (let dw = 0; dw < doorW; dw++)
      builder.put(doorX + dw, fy + hh + 1, fz, "Air");
  // Awning
  if (opts && opts.awning) {
    for (let x = -1; x < w + 1; x++)
      builder.put(fx + x, fy + 3, fz - 1, p.trim);
    for (let x = -1; x < w + 1; x++)
      builder.put(fx + x, fy + 3, fz - 2, p.trim);
  }
  // Sign
  builder.put(fx + Math.floor(w / 2) - 1, fy + h - 1, fz, p.trim);
  builder.put(fx + Math.floor(w / 2), fy + h - 1, fz, p.trim);
}

// --- Railing ---

export function railing(builder, rx, ry, rz, length, axis, height, palette) {
  const p = palette;
  const len = length || 6;
  const h = height || 3;
  const ax = axis || 0;
  const postBlock = p.pillar || p.trim || p.wall;
  const railBlock = p.trim || p.wall;
  // Top and mid rails
  for (let i = 0; i <= len; i++) {
    const pos = ax === 0 ? rx + i : rx;
    const pos2 = ax === 1 ? rz + i : rz;
    builder.put(pos, ry + h, pos2, railBlock);
    builder.put(pos, ry + Math.floor(h / 2), pos2, railBlock);
  }
  // Posts every 2 blocks
  for (let i = 0; i <= len; i += 2) {
    const pos = ax === 0 ? rx + i : rx;
    const pos2 = ax === 1 ? rz + i : rz;
    pillar(builder, pos, ry, pos2, h, postBlock);
  }
}

// --- Pergola ---

export function pergola(builder, px, py, pz, width, depth, height, palette, opts) {
  const p = palette;
  const w = width || 6;
  const d = depth || 5;
  const h = height || 4;
  const postBlock = p.pillar || p.trim || p.wall;
  const beamBlock = p.trim || p.wall;
  // Posts at 4 corners
  pillar(builder, px, py, pz, h, postBlock);
  pillar(builder, px + w, py, pz, h, postBlock);
  pillar(builder, px, py, pz + d, h, postBlock);
  pillar(builder, px + w, py, pz + d, h, postBlock);
  // Top beams (perimeter)
  for (let i = 0; i <= w; i++) {
    builder.put(px + i, py + h, pz, beamBlock);
    builder.put(px + i, py + h, pz + d, beamBlock);
  }
  for (let i = 0; i <= d; i++) {
    builder.put(px, py + h, pz + i, beamBlock);
    builder.put(px + w, py + h, pz + i, beamBlock);
  }
  // Cross beams (slats)
  if (opts && opts.slats) {
    for (let x = 1; x < w; x += 2) {
      for (let z = 0; z <= d; z++) {
        builder.put(px + x, py + h - 1, pz + z, beamBlock);
      }
    }
    for (let z = 1; z < d; z += 2) {
      for (let x = 0; x <= w; x++) {
        builder.put(px + x, py + h - 1, pz + z, beamBlock);
      }
    }
  }
  // Vines (if opts)
  if (opts && opts.vines) {
    const vineBlock = opts.vineBlock || "Vines";
    for (let i = 0; i < 8; i++) {
      const vx = px + 1 + (i % 3) * 2;
      const vz = pz + (i % 2) * d;
      for (let hh = 1; hh <= h - 1; hh++) {
        if (Math.random() > 0.3) builder.put(vx, py + hh, vz, vineBlock);
      }
    }
  }
}
