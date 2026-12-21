// utils.js — pure helper functions, no api calls, no state writes.
// Imported by all modules. No cycles.

import { CONFIG } from "./config.js";

// --- Math ---

export function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad) {
  return (rad * 180) / Math.PI;
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function dist(a, b) {
  const dx = a[0] - b[0],
    dy = a[1] - b[1],
    dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function vecLen(v) {
  return Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
}

export function vecNorm(v) {
  const len = vecLen(v);
  if (len === 0) return [0, 0, 0];
  return [v[0] / len, v[1] / len, v[2] / len];
}

export function vecScale(v, s) {
  return [v[0] * s, v[1] * s, v[2] * s];
}

export function vecAdd(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function vecSub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function vecDot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function vecCross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

// --- Geometry ---

// AABB in [minX, minY, minZ, maxX, maxY, maxZ] form (feet-centre position + hitbox).
export function aabbFromPos(pos, hitbox) {
  const hw = hitbox.w / 2,
    hh = hitbox.h / 2;
  return [
    pos[0] - hw, pos[1] - hh, pos[2] - hw,
    pos[0] + hw, pos[1] + hh, pos[2] + hw
  ];
}

// AABB from centre + half-extents.
export function aabbFromCentre(cx, cy, cz, hw, hh, hd) {
  return [cx - hw, cy - hh, cz - hd, cx + hw, cy + hh, cz + hd];
}

// Intersect two AABBs.
export function aabbIntersect(a, b) {
  return (
    a[0] <= b[3] && a[3] >= b[0] &&
    a[1] <= b[4] && a[4] >= b[1] &&
    a[2] <= b[5] && a[5] >= b[2]
  );
}

// Nearest point on AABB to a point.
export function aabbNearestPoint(aabb, p) {
  return [
    clamp(p[0], aabb[0], aabb[3]),
    clamp(p[1], aabb[1], aabb[4]),
    clamp(p[2], aabb[2], aabb[5])
  ];
}

// Distance from point to AABB (nearest-point distance).
export function aabbPointDist(aabb, p) {
  const np = aabbNearestPoint(aabb, p);
  return dist(p, np);
}

// Ray-AABB slab intersection. Returns { t, normal } or null.
// Ray: origin + t * dir, t >= 0. AABB: [min, max].
export function rayAABB(origin, dir, aabb) {
  const tMin = 0;
  let tMax = Infinity;
  const normal = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dir[i]) < 1e-9) {
      if (origin[i] < aabb[i * 2] || origin[i] > aabb[i * 2 + 1]) return null;
    } else {
      const invD = 1 / dir[i];
      let t1 = (aabb[i * 2] - origin[i]) * invD;
      let t2 = (aabb[i * 2 + 1] - origin[i]) * invD;
      if (t1 > t2)[t1, t2] = [t2, t1];
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return null;
    }
  }
  if (tMax < 0) return null;
  // Determine normal from which face was hit.
  const hitT = tMin;
  const hitPoint = [origin[0] + hitT * dir[0], origin[1] + hitT * dir[1], origin[2] + hitT * dir[2]];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(hitPoint[i] - aabb[i * 2]) < 0.01) { normal[i] = -1; break; }
    if (Math.abs(hitPoint[i] - aabb[i * 2 + 1]) < 0.01) { normal[i] = 1; break; }
  }
  return { t: hitT, normal };
}

// Segment-vs-AABB (swept). Returns t in [0,1] of first hit or null.
// Segment: p0 -> p1 over t in [0,1]. Expand AABB by radius.
export function segmentAABB(p0, p1, aabb, radius) {
  const dir = vecSub(p1, p0);
  const len = vecLen(dir);
  if (len < 1e-9) return aabbPointDist(aabb, p0) <= radius ? 0 : null;
  const ndir = vecNorm(dir);
  // Expand AABB by radius
  const expanded = [
    aabb[0] - radius, aabb[1] - radius, aabb[2] - radius,
    aabb[3] + radius, aabb[4] + radius, aabb[5] + radius
  ];
  const hit = rayAABB(p0, ndir, expanded);
  if (!hit) return null;
  const t = hit.t / len;
  if (t < 0 || t > 1) return null;
  return t;
}

// Point in rect (axis-aligned, y-inclusive).
export function pointInRect(x, y, z, rx1, ry1, rz1, rx2, ry2, rz2) {
  const minX = Math.min(rx1, rx2),
    maxX = Math.max(rx1, rx2);
  const minY = Math.min(ry1, ry2),
    maxY = Math.max(ry1, ry2);
  const minZ = Math.min(rz1, rz2),
    maxZ = Math.max(rz1, rz2);
  return x >= minX && x <= maxX && y >= minY && y <= maxY && z >= minZ && z <= maxZ;
}

// Pad rectangle from centre + size (square, on xz plane, y at given height).
export function padRect(centreX, centreY, centreZ, size, yBase) {
  const half = size / 2;
  return {
    minX: centreX - half,
    maxX: centreX + half,
    minZ: centreZ - half,
    maxZ: centreZ + half,
    yBase
  };
}

// Check if position is on a pad (y tolerance 2 blocks).
export function onPad(pos, pad) {
  return (
    pos[0] >= pad.minX && pos[0] <= pad.maxX &&
    pos[2] >= pad.minZ && pos[2] <= pad.maxZ &&
    pos[1] >= pad.yBase - 1 && pos[1] <= pad.yBase + 2
  );
}

// Angle between two vectors in degrees.
export function angleBetween(a, b) {
  const dot = vecDot(a, b);
  const la = vecLen(a),
    lb = vecLen(b);
  if (la === 0 || lb === 0) return 0;
  const cos = clamp(dot / (la * lb), -1, 1);
  return radToDeg(Math.acos(cos));
}

// Angle of vector in xz plane (radians from +z axis, CCW).
export function angleXZ(v) {
  return Math.atan2(v[0], v[2]);
}

// Random integer in [min, max].
export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Shuffle array in place (Fisher-Yates). Returns it.
export function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

// Pick random item from array.
export function getRandomItem(arr) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

// Format time as M:SS.
export function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// Format ms as SS.s.
export function fmtMs(ms) {
  const s = ms / 1000;
  return s.toFixed(1);
}

// Idempotency guard — call once per key.
export function onceKey(keys, key) {
  if (keys.has(key)) return false;
  keys.add(key);
  return true;
}

// Colour parsing helpers for styled text.
export function styled(str, colour) {
  return { str, style: { color: colour } };
}

export function ownerTagContent() {
  // Returns content array for nameTagInfo: star + [OWNER] + name
  const O = CONFIG.owner ?? null;
  return [
    { str: "\u2605", style: { color: "#FFEA70" } },
    { str: " [OWNER]", style: { color: "#FFB300" } },
    { str: " kwissyr", style: { color: "#FFD700" } }
  ];
}

export function teamTagContent(team) {
  // team 0 = cyan/blue, team 1 = red/orange
  const colour = team === 0 ? "#4DD0E1" : "#FF7043";
  return [
    { str: "TEAM ", style: { color: "#888888" } },
    { str: team === 0 ? "A" : "B", style: { color: colour } }
  ];
}

// Deep clone plain object.
export function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// Pack xyz to string key for maps.
export function packCoord(x, y, z) {
  return `${x},${y},${z}`;
}

// Unpack.
export function unpackCoord(key) {
  const parts = key.split(",");
  return [parseInt(parts[0]), parseInt(parts[1]), parseInt(parts[2])];
}

// Check if a number is finite and reasonable.
export function validNum(v, max = 1e7) {
  return typeof v === "number" && isFinite(v) && Math.abs(v) <= max && !isNaN(v);
}
