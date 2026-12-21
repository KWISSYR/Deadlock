// revolver.js — hitscan revolver: raycast vs players, instant damage, hitmarker + crosshair text
// Equipped via client option; fire triggered by attack input in the game loop.

import { raycastPlayers } from "./collision.js";

const META = {
  name: "revolver",
  displayName: "Revolver",
  cooldown: 0.5,     // seconds between shots
  damage: 25,
  range: 40,          // blocks
  maxAmmo: 6,
  reloadTime: 2.0,    // seconds
  eyeHeight: 1.6,     // eye above feet
};

const holders = new Map(); // entityId -> { ammo, inReload, reloadTimer, lastShot }

export function isHolder(entityId) { return holders.has(entityId); }

export function equip(entityId) {
  holders.set(entityId, {
    ammo: META.maxAmmo,
    inReload: false,
    reloadTimer: 0,
    lastShot: 0,
  });
}

export function unequip(entityId) {
  holders.delete(entityId);
}

// fire called by game loop when holder attacks (click)
// eyeX/eyeY = eye position; targetX/targetY = crosshair aim point
export function fire(entityId, eyeX, eyeY, targetX, targetY, players) {
  const state = holders.get(entityId);
  if (!state) return { hit: false, reason: "not holding" };
  const now = performance.now() / 1000;
  if (state.inReload) return { hit: false, reason: "reloading" };
  if (now - state.lastShot < META.cooldown) return { hit: false, reason: "cooldown" };
  if (state.ammo <= 0) { startReload(entityId); return { hit: false, reason: "empty" }; }

  state.lastShot = now;
  state.ammo -= 1;

  const result = raycastPlayers(eyeX, eyeY, targetX, targetY, players, entityId);
  if (result.hit) {
    const victimId = result.player.entityId;
    applyDamage(entityId, victimId, META.damage);
    sendHitmarker(entityId);
    queueCrosshairText(entityId, "hit");
    return { hit: true, victim: victimId, damage: META.damage };
  }
  return { hit: false };
}

function startReload(entityId) {
  const state = holders.get(entityId);
  if (!state) return;
  state.inReload = true;
  state.reloadTimer = META.reloadTime;
}

export function tick(entityId, dt) {
  const state = holders.get(entityId);
  if (!state) return;
  if (state.inReload) {
    state.reloadTimer -= dt;
    if (state.reloadTimer <= 0) {
      state.inReload = false;
      state.ammo = META.maxAmmo;
    }
  }
}

export function getState(entityId) {
  return holders.get(entityId) || null;
}

export function getMeta() { return META; }

export function isInReload(entityId) {
  const s = holders.get(entityId);
  return s ? s.inReload : false;
}

export function getAmmo(entityId) {
  const s = holders.get(entityId);
  return s ? s.ammo : 0;
}

// ---- API delegation (real Bloxd.io API methods) ----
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
