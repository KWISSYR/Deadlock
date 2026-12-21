// adminBuild.js — admin can place/remove blocks in arenas (creative mode for map editors)
// Provides block placement + removal + prefill tools for map creators.

import { canEdit } from "./owner.js";

// ---- block placement (admin only) ----
export function placeBlock(entityId, x, y, blockName) {
  if (!canEdit(entityId, currentArenaId())) return false;
  if (typeof S !== "undefined" && S.api && typeof S.api.setBlock === "function") {
    S.api.setBlock(x, y, blockName);
    return true;
  }
  return false;
}

// ---- block removal ----
export function removeBlock(entityId, x, y) {
  if (!canEdit(entityId, currentArenaId())) return false;
  if (typeof S !== "undefined" && S.api && typeof S.api.setBlock === "function") {
    S.api.setBlock(x, y, "air");
    return true;
  }
  return false;
}

// ---- prefill: place a rectangular region with a block ----
export function prefill(entityId, x0, y0, x1, y1, blockName) {
  if (!canEdit(entityId, currentArenaId())) return false;
  const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
  const minY = Math.min(y0, y1), maxY = Math.max(y0, y1);
  for (let x = minX; x <= maxX; x++) {
    for (let y = minY; y <= maxY; y++) {
      placeBlock(entityId, x, y, blockName);
    }
  }
  return true;
}

// ---- line draw (for roads, walls, etc.) ----
export function drawLine(entityId, x0, y0, x1, y1, blockName) {
  if (!canEdit(entityId, currentArenaId())) return false;
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let cx = x0, cy = y0;
  while (true) {
    placeBlock(entityId, cx, cy, blockName);
    if (cx === x1 && cy === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; cx += sx; }
    if (e2 < dx) { err += dx; cy += sy; }
  }
  return true;
}

// ---- fill (flood fill from a point) ----
export function floodFill(entityId, x, y, blockName, replaceBlockName) {
  if (!canEdit(entityId, currentArenaId())) return false;
  const target = replaceBlockName || "air";
  const visited = new Set();
  const stack = [[x, y]];
  while (stack.length > 0) {
    const [cx, cy] = stack.pop();
    const key = cx + "," + cy;
    if (visited.has(key)) continue;
    visited.add(key);
    // check if this block matches target
    if (typeof S !== "undefined" && S.api && typeof S.api.getBlock === "function") {
      try {
        const existing = S.api.getBlock(cx, cy);
        if (existing !== target) continue;
      } catch (e) { continue; }
    }
    placeBlock(entityId, cx, cy, blockName);
    stack.push([cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]);
  }
  return true;
}

// ---- current arena id (for permission check) — set by game loop ----
let currentArena = null;
export function setCurrentArena(arenaId) { currentArena = arenaId; }
function currentArenaId() { return currentArena; }

// ---- bulk operations ----
export function clearArena(entityId) {
  if (!canEdit(entityId, currentArenaId())) return false;
  // remove all blocks in the arena bounds (bounds from arenas.js BUILT)
  const arena = (typeof S !== "undefined" && S.arenas) ? S.arenas.BUILT.find(a => a.id === currentArenaId()) : null;
  if (!arena) return false;
  for (let x = arena.corner[0]; x < arena.corner[0] + arena.w; x++) {
    for (let y = arena.corner[1]; y < arena.corner[1] + arena.h; y++) {
      removeBlock(entityId, x, y);
    }
  }
  return true;
}
