// collision.js — AABB + ray-AABB + segment-AABB helpers for weapon hit detection
// Used by revolver.js (raycast) and knife.js (stab cone / throw projectile).

// axis-aligned bounding box: { minX, maxX, minY, maxY }
function aabb(x, y, w, h) {
  return { minX: x, maxX: x + w, minY: y, maxY: y + h };
}

// point inside AABB (with small tolerance)
export function pointInAABB(px, py, box, tol = 0.5) {
  return px >= box.minX - tol && px <= box.maxX + tol &&
         py >= box.minY - tol && py <= box.maxY + tol;
}

// two AABBs overlap
export function aabbOverlap(a, b) {
  return a.minX < b.maxX && a.maxX > b.minX &&
         a.minY < b.maxY && a.maxY > b.minY;
}

// ray-AABB intersection (ray from p0 to p1, box); returns { t, point } or null
// t in [0,1] is the fraction along the ray where intersection occurs
export function rayAABB(px, py, dx, dy, box) {
  // ray: p0 + t*(dx,dy), t in [0,1]
  // slab method
  const invDx = dx === 0 ? Infinity : 1 / dx;
  const invDy = dy === 0 ? Infinity : 1 / dy;

  let tMin = 0, tMax = 1;

  // X slabs
  if (invDx !== Infinity) {
    let t1 = (box.minX - px) * invDx;
    let t2 = (box.maxX - px) * invDx;
    if (t1 > t2)[t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  } else {
    if (px < box.minX || px > box.maxX) return null;
  }

  // Y slabs
  if (invDy !== Infinity) {
    let t1 = (box.minY - py) * invDy;
    let t2 = (box.maxY - py) * invDy;
    if (t1 > t2)[t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  } else {
    if (py < box.minY || py > box.maxY) return null;
  }

  // closest hit point
  const t = Math.max(0, Math.min(1, tMin));
  return { t, point: { x: px + t * dx, y: py + t * dy } };
}

// segment-AABB: returns the closest intersection point on the segment p0->p1 with the box, or null
export function segmentAABB(x0, y0, x1, y1, box) {
  const dx = x1 - x0, dy = y1 - y0;
  return rayAABB(x0, y0, dx, dy, box);
}

// distance from point to AABB (closest point on box surface)
export function distToAABB(px, py, box) {
  const cx = Math.max(box.minX, Math.min(px, box.maxX));
  const cy = Math.max(box.minY, Math.min(py, box.maxY));
  const dx = px - cx, dy = py - cy;
  return Math.sqrt(dx * dx + dy * dy);
}

// closest point on AABB surface to a given point
export function closestPointOnAABB(px, py, box) {
  const cx = Math.max(box.minX, Math.min(px, box.maxX));
  const cy = Math.max(box.minY, Math.min(py, box.maxY));
  return { x: cx, y: cy };
}

// circle-AABB collision (circle centre cx,cy, radius r; AABB box)
export function circleAABB(cx, cy, r, box) {
  const closest = closestPointOnAABB(cx, cy, box);
  const dx = cx - closest.x, dy = cy - closest.y;
  return (dx * dx + dy * dy) <= r * r;
}

// build an AABB for a player hitbox (player position + half-width/half-height)
export function playerAABB(player, halfW = 0.4, halfH = 1.8) {
  return aabb(player.x - halfW, player.y - halfH, halfW * 2, halfH * 2);
}

// build AABB for a block at (bx,by) with size 1x1
export function blockAABB(bx, by) {
  return aabb(bx, by, 1, 1);
}

// test if a ray from eye position to target hits any player AABBs (excluding self)
// returns { hit, player, t, point } or { hit: false }
export function raycastPlayers(eyeX, eyeY, targetX, targetY, players, selfId) {
  const dx = targetX - eyeX, dy = targetY - eyeY;
  let best = { hit: false, player: null, t: Infinity, point: null };
  for (const p of players) {
    if (p.entityId === selfId) continue;
    if (!p.alive) continue;
    const box = playerAABB(p, 0.4, 1.8);
    const hit = rayAABB(eyeX, eyeY, dx, dy, box);
    if (hit && hit.t < best.t && hit.t >= 0 && hit.t <= 1) {
      best = { hit: true, player: p, t: hit.t, point: hit.point };
    }
  }
  return best;
}

// test if a cone from weapon position hits a player (for knife stab)
// cone: origin (ox,oy), direction (dx,dy), half-angle in radians, range
export function coneHitPlayer(ox, oy, dx, dy, halfAngle, range, player) {
  const p = player;
  const ex = p.x, ey = p.y - 1.5; // eye height approx
  const toTargetX = ex - ox, toTargetY = ey - oy;
  const dist = Math.sqrt(toTargetX * toTargetX + toTargetY * toTargetY);
  if (dist > range || dist < 0.1) return false;
  const nx = toTargetX / dist, ny = toTargetY / dist;
  const cosAngle = (nx * dx + ny * dy) / Math.sqrt(dx * dx + dy * dy);
  return cosAngle >= Math.cos(halfAngle);
}
