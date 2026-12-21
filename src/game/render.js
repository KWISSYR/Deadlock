// render.js — block-entity placement, Score, event/particle broadcast, in-frame camera validation, OnPlayerChat hook
// Thin wrapper around the Bloxd.io world API (S.world / S.api).

import { muzzleFlash, tracer, knifeTrailPoint, eliminationEffect, fountainSparkle, drawCircle, tickParticles } from "./particles.js";
import { revolverFire, knifeStab, knifeThrowSound, impactSound, playerHitSound, fountainAmbient, tickSounds } from "./sounds.js";
import { getActiveProjectiles as projGetActiveProjectiles } from "./projectiles.js";

// ---- block placement (called by map builders / admin build) ----
export function placeBlock(x, y, z, blockName) {
  if (typeof S !== "undefined" && S.world && typeof S.world.setBlock === "function") {
    S.world.setBlock(x, y, z, blockName);
  } else if (typeof S !== "undefined" && S.api && typeof S.api.setBlock === "function") {
    S.api.setBlock(x, y, blockName);
  }
}

export function removeBlock(x, y, z) {
  if (typeof S !== "undefined" && S.world && typeof S.world.setBlock === "function") {
    S.world.setBlock(x, y, z, "air");
  } else if (typeof S !== "undefined" && S.api && typeof S.api.setBlock === "function") {
    S.api.setBlock(x, y, "air");
  }
}

// ---- entity placement (players, projectiles, etc.) ----
export function placeEntity(entityId, x, y, z, type) {
  if (typeof S !== "undefined" && S.world && typeof S.world.setEntity === "function") {
    S.world.setEntity(entityId, x, y, z, type);
  }
}

// ---- Score (in-world scoreboard) ----
export function setScore(entityId, score) {
  if (typeof S !== "undefined" && S.api && typeof S.api.setScore === "function") {
    S.api.setScore(entityId, score);
  }
}

export function getScore(entityId) {
  if (typeof S !== "undefined" && S.api && typeof S.api.getScore === "function") {
    return S.api.getScore(entityId);
  }
  return 0;
}

// ---- event broadcast (killfeed, announcements) ----
export function broadcastEvent(message) {
  if (typeof S !== "undefined" && S.ui && typeof S.ui.broadcast === "function") {
    S.ui.broadcast(message);
  }
}

// ---- particle broadcast (uses particles.js) ----
export function broadcastMuzzleFlash(x, y, z, entityId) {
  muzzleFlash(x, y, z, entityId);
}

export function broadcastTracer(x0, y0, z0, x1, y1, z1, entityId) {
  tracer(x0, y0, z0, x1, y1, z1, entityId);
}

export function broadcastImpact(x, y, z, entityId) {
  // yellow impact burst at the hit point (playParticleEffect with verified preset)
  const effect = {
    presetId: "yellowFirecrackerSmall",
    pos1: [x, y, z],
    pos2: [x + 0.2, y + 0.2, z],
    colorGradients: [{ timeFraction: 0, minColor: [255, 255, 0, 1], maxColor: [255, 200, 0, 1] }],
    minLifeTime: 0.1, maxLifeTime: 0.3, minSize: 0.25, maxSize: 0.4,
    manualEmitCount: 5, blendMode: 1,
  };
  if (typeof S !== "undefined" && S.api && typeof S.api.playParticleEffect === "function") {
    try { S.api.playParticleEffect(effect); } catch (e) {}
  }
}

export function broadcastKnifeTrail(x, y, z, entityId) {
  knifeTrailPoint(x, y, z, entityId);
}

export function broadcastEliminationEffect(x, y, z, entityId) {
  // default elimination effect; in production use player's equipped effect from cosmetics
  eliminationEffect(x, y, z, "sparkBurst", entityId);
}

// ---- in-frame camera validation ----
export function isCameraInFrame(entityId) {
  if (typeof S !== "undefined" && S.api && typeof S.api.isCameraInFrame === "function") {
    return S.api.isCameraInFrame(entityId);
  }
  return true; // assume in frame if API not available
}

// ---- OnPlayerChat hook (real callback) ----
export function setupChatHook() {
  if (typeof S !== "undefined" && S.onPlayerChat) {
    // S.onPlayerChat is assigned by index.js (commands.js handler)
    // This is a placeholder for any render-specific chat handling
  }
}

// ---- fountain ambient (tick) ----
export function tickRender(fountainPositions) {
  tickParticles(fountainPositions);
  tickSounds(1 / 60, fountainPositions.length > 0);
}

// ---- get active projectiles (for rendering) ----
export function getActiveProjectiles() {
  return projGetActiveProjectiles();
}

// ---- clear all (on map change / match end) ----
export function clearRender() {
  // clear particles, projectiles, etc.
  // (particles.js and projectiles.js handle their own cleanup)
}
