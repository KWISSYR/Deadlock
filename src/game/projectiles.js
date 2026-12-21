// projectiles.js — knife projectile lifecycle: create, move, swept collision, cleanup
// Knife projectiles are thrown via knife.js; this module manages their physics + collision.

import { segmentAABB, blockAABB, playerAABB, circleAABB } from "./collision.js";

const PROJECTILES = []; // active knife projectiles: { id, x, y, dx, dy, speed, damage, lifetime, owner, alive, players }

let nextId = 1;

// ---- create ----
export function createKnife(opts) {
  const id = nextId++;
  const p = {
    id,
    x: opts.originX,
    y: opts.originY,
    dx: opts.dx,
    dy: opts.dy,
    speed: opts.speed || 25,
    damage: opts.damage || 18,
    lifetime: opts.lifetime || 3.0,
    age: 0,
    owner: opts.owner,
    players: opts.players || [],
    alive: true,
    hit: false,
  };
  PROJECTILES.push(p);
  return p;
}

// ---- tick (called each frame from game loop) ----
export function tickProjectiles(dt) {
  for (const p of PROJECTILES) {
    if (!p.alive) continue;
    p.age += dt;
    // move
    p.x += p.dx * p.speed * dt;
    p.y += p.dy * p.speed * dt;
    // lifetime check
    if (p.age >= p.lifetime) {
      p.alive = false;
      continue;
    }
    // out-of-bounds check (optional — depends on map bounds)
    // swept collision: check segment from previous pos to current pos against players + blocks
    // (we approximate by checking current position against players; for proper swept we'd store prev pos)
    if (!p.hit) {
      const hit = checkCollisions(p);
      if (hit) {
        p.hit = true;
        p.alive = false;
        onProjectileHit(p, hit.entityId);
      }
    }
  }
  // cleanup dead projectiles
  for (let i = PROJECTILES.length - 1; i >= 0; i--) {
    if (!PROJECTILES[i].alive) {
      PROJECTILES.splice(i, 1);
    }
  }
}

function checkCollisions(p) {
  // player collisions
  for (const player of p.players) {
    if (player.entityId === p.owner) continue;
    if (!player.alive) continue;
    const box = playerAABB(player, 0.4, 1.8);
    if (circleAABB(p.x, p.y, 0.3, box)) {
      return { entityId: player.entityId, type: "player" };
    }
  }
  // block collisions (approximate — check if projectile is inside any solid block)
  // In production, this queries the world for blocks at the projectile position.
  // For now, we check against a set of "solid" block positions passed in.
  if (typeof S !== "undefined" && S.world && typeof S.world.getBlock === "function") {
    const bx = Math.floor(p.x), by = Math.floor(p.y);
    try {
      const block = S.world.getBlock(bx, by);
      if (block && block.solid) {
        return { entityId: null, type: "block", x: bx, y: by };
      }
    } catch (e) {
      // getBlock may throw for out-of-bounds; ignore
    }
  }
  return null;
}

function onProjectileHit(p, victimId) {
  // notify knife.js for damage application
  if (typeof S !== "undefined" && S.knife && typeof S.knife.onKnifeHit === "function") {
    S.knife.onKnifeHit(p.id, victimId, p.owner);
  }
  // particles: impact effect
  if (typeof S !== "undefined" && S.particles && typeof S.particles.impact === "function") {
    S.particles.impact(p.x, p.y, p.owner);
  }
}

// ---- reads ----
export function getActiveProjectiles() { return PROJECTILES.filter(p => p.alive); }
export function getProjectile(id) { return PROJECTILES.find(p => p.id === id); }
export function isProjectileAlive(id) {
  const p = PROJECTILES.find(p => p.id === id);
  return p ? p.alive : false;
}

// clear all (called on match end / map change)
export function clearProjectiles() {
  PROJECTULES.length = 0;
}
