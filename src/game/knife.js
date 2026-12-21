// knife.js — melee knife: stab cone + throw projectile
// Stab: instant cone check vs nearby players (uses collision.js coneHitPlayer).
// Throw: creates a knife projectile via projectiles.js; projectile does swept collision.

import { coneHitPlayer } from "./collision.js";

const META = {
  name: "knife",
  displayName: "Combat Knife",
  stabRange: 5,          // blocks — cone reach
  stabHalfAngle: 0.4,    // radians — cone width
  stabDamage: 20,
  stabCooldown: 0.4,     // seconds between stabs
  throwDamage: 18,
  throwRange: 30,
  throwCooldown: 1.0,
  throwSpeed: 25,        // blocks/sec
  knifeLifetime: 3.0,    // seconds before projectile cleans up
};

const holders = new Map(); // entityId -> { lastStab, lastThrow, throwing }

export function isHolder(entityId) { return holders.has(entityId); }

export function equip(entityId) {
  holders.set(entityId, { lastStab: 0, lastThrow: 0, throwing: false });
}

export function unequip(entityId) {
  holders.delete(entityId);
}

// stab — called by game loop when holder attacks in melee range
// eyeX/eyeY = eye pos; dx/dy = look direction (normalized); players = list
export function stab(entityId, eyeX, eyeY, dx, dy, players) {
  const state = holders.get(entityId);
  if (!state) return { hit: false, reason: "not holding" };
  const now = performance.now() / 1000;
  if (now - state.lastStab < META.stabCooldown) return { hit: false, reason: "cooldown" };

  state.lastStab = now;
  for (const p of players) {
    if (p.entityId === entityId) continue;
    if (!p.alive) continue;
    if (coneHitPlayer(eyeX, eyeY, dx, dy, META.stabHalfAngle, META.stabRange, p)) {
      applyDamage(entityId, p.entityId, META.stabDamage);
      sendHitmarker(entityId);
      queueCrosshairText(entityId, "stab");
      return { hit: true, victim: p.entityId, damage: META.stabDamage };
    }
  }
  return { hit: false };
}

// throw — creates a knife projectile; caller should pass a valid throw point + direction
export function throwKnife(entityId, originX, originY, dx, dy, players) {
  const state = holders.get(entityId);
  if (!state) return { created: false, reason: "not holding" };
  const now = performance.now() / 1000;
  if (now - state.lastThrow < META.throwCooldown) return { created: false, reason: "cooldown" };

  state.lastThrow = now;
  state.throwing = true;

  // delegate to projectiles.js
  if (typeof S !== "undefined" && S.projectiles && typeof S.projectiles.createKnife === "function") {
    const knife = S.projectiles.createKnife({
      originX, originY,
      dx, dy,
      speed: META.throwSpeed,
      damage: META.throwDamage,
      lifetime: META.knifeLifetime,
      owner: entityId,
      players,
    });
    return { created: true, knife };
  }
  return { created: false, reason: "projectiles not ready" };
}

// called when a thrown knife hits something (land, player, block)
export function onKnifeHit(knifeId, victimId, killerId) {
  if (typeof S !== "undefined" && S.api && typeof S.api.attemptApplyDamage === "function") {
    S.api.attemptApplyDamage(victimId, META.throwDamage);
  }
  if (typeof S !== "undefined" && S.api && typeof S.api.sendHitmarker === "function") {
    S.api.sendHitmarker(killerId);
  }
  if (typeof S !== "undefined" && S.api && typeof S.api.queueCrosshairText === "function") {
    S.api.queueCrosshairText(killerId, "throw");
  }
}

export function getMeta() { return META; }
export function getState(entityId) { return holders.get(entityId) || null; }

// ---- API delegation ----
function applyDamage(holderId, victimId, damage) {
  if (typeof S !== "undefined" && S.api) {
    if (typeof S.api.attemptApplyDamage === "function") {
      S.api.attemptApplyDamage(victimId, damage);
      return;
    }
    if (typeof S.api.applyMeleeHit === "function") {
      S.api.applyMeleeHit(holderId, victimId, damage);
      return;
    }
  }
}

function sendHitmarker(entityId) {
  if (typeof S !== "undefined" && S.api && typeof S.api.sendHitmarker === "function") {
    S.api.sendHitmarker(entityId);
  }
}

function queueCrosshairText(entityId, text) {
  if (typeof S !== "undefined" && S.api && typeof S.api.queueCrosshairText === "function") {
    S.api.queueCrosshairText(entityId, text);
  }
}
