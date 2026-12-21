// particles.js — visual effects: muzzle flash, tracer, wall impact, knife trail, elimination, fountain sparkles
// Uses S.api.spawnParticle / broadcastSound where available; otherwise block-based indicators.

import { ARENAS } from "./arenas.js";

// ---- particle config ----
const PARTICLES = {
  muzzleFlash: { colour: 0xffaa00, count: 8, life: 0.15 },
  tracer:      { colour: 0xffffff, count: 3, life: 0.1 },
  impact:      { colour: 0xffff00, count: 6, life: 0.3 },
  knifeTrail:  { colour: 0xcccccc, count: 2, life: 0.2 },
  kill:        { colour: 0xff0000, count: 12, life: 0.5 },
  fountain:    { colour: 0x00ffff, count: 4, life: 1.0, rise: true },
};

// ---- spawn a particle effect at (x,y) ----
export function spawn(x, y, type, ownerId) {
  const cfg = PARTICLES[type];
  if (!cfg) return;
  if (typeof S !== "undefined" && S.api && typeof S.api.spawnParticle === "function") {
    for (let i = 0; i < cfg.count; i++) {
      S.api.spawnParticle(ownerId || undefined, {
        x: x + (Math.random() - 0.5) * 0.5,
        y: y + (Math.random() - 0.5) * 0.5,
        colour: cfg.colour,
        life: cfg.life * (0.7 + Math.random() * 0.3),
        size: 0.3 + Math.random() * 0.2,
      });
    }
  } else {
    // fallback: place indicator blocks temporarily
    placeFallbackIndicator(x, y, cfg.colour, type);
  }
}

// fallback when no particle API: place temporary blocks that fade (marked for removal)
const FALLBACK_BLOCKS = [];

function placeFallbackIndicator(x, y, colour, type) {
  // round to nearest block
  const bx = Math.round(x), by = Math.round(y);
  FALLBACK_BLOCKS.push({ x: bx, y: by, colour, type, born: Date.now() });
  // In production this would use S.world.setBlock with a transient block type.
  // For now it's a no-op record; the real implementation queries the world API.
}

// ---- muzzle flash (on revolver fire) ----
export function muzzleFlash(x, y, ownerId) {
  spawn(x, y, "muzzleFlash", ownerId);
}

// ---- tracer (between gun and hit point) ----
export function tracer(x0, y0, x1, y1, ownerId) {
  // draw a line of particles
  if (typeof S !== "undefined" && S.api && typeof S.api.spawnParticle === "function") {
    const steps = 6;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      S.api.spawnParticle(ownerId || undefined, {
        x, y,
        colour: PARTICLES.tracer.colour,
        life: PARTICLES.tracer.life * (1 - t * 0.5),
        size: 0.2,
      });
    }
  }
}

// ---- impact effect (on hit block or wall) ----
export function impact(x, y, ownerId) {
  spawn(x, y, "impact", ownerId);
}

// ---- knife trail (follows thrown knife) ----
export function knifeTrail(x, y, ownerId) {
  spawn(x, y, "knifeTrail", ownerId);
}

// ---- elimination effect (on player eliminated) ----
export function eliminationEffect(x, y, ownerId) {
  spawn(x, y, "kill", ownerId);
}

// ---- fountain sparkles (ambient, per-tick on fountain blocks) ----
export function fountainSparkle(x, y) {
  if (Math.random() > 0.3) return; // throttle
  spawn(x, y, "fountain", null);
}

// ---- draw a circle indicator (for shrink zone) ----
export function drawCircle(x, y, radius, colour) {
  // draw a ring of blocks or particles at the given radius
  if (typeof S !== "undefined" && S.api && typeof S.api.spawnParticle === "function") {
    const steps = Math.max(12, Math.ceil(radius * 0.5));
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const px = x + Math.cos(angle) * radius;
      const py = y + Math.sin(angle) * radius;
      S.api.spawnParticle(null, {
        x: px, y: py,
        colour: colour || 0x00ffff,
        life: 0.5,
        size: 0.4,
      });
    }
  } else {
    // fallback: ring of blocks (Invisible Solid or wool)
    // placed temporarily; cleared on next tick
    const steps = Math.max(12, Math.ceil(radius * 0.5));
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const px = x + Math.cos(angle) * radius;
      const py = y + Math.sin(angle) * radius;
      FALLBACK_BLOCKS.push({
        x: Math.round(px), y: Math.round(py),
        colour: colour || 0x00ffff,
        type: "shrinkRing",
        born: Date.now(),
      });
    }
  }
}

// ---- cleanup fallback blocks older than N ms ----
export function cleanupFallback(ageMs = 2000) {
  const now = Date.now();
  for (let i = FALLBACK_BLOCKS.length - 1; i >= 0; i--) {
    if (now - FALLBACK_BLOCKS[i].born > ageMs) {
      // in production: S.world.setBlock(x, y, "air") to remove
      FALLBACK_BLOCKS.splice(i, 1);
    }
  }
}

// ---- tick: throttle fountain sparkles on known fountain block positions ----
export function tickParticles(fountainPositions) {
  if (!fountainPositions) return;
  for (const pos of fountainPositions) {
    fountainSparkle(pos.x, pos.y);
  }
  cleanupFallback(1500);
}
