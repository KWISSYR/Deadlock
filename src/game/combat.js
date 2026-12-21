// combat.js — weapon state machine: revolver (idle/aiming/shooting/reloading) + knife (idle/aiming/throwing)
// Builds on revolver.js + knife.js. Driven by input.js.

import { isHolder as isRevolverHolder, equip as equipRevolver, unequip as unequipRevolver, fire as fireRevolver, tick as tickRevolver, isInReload, getAmmo, getMeta as getRevolverMeta, getState as getRevolverApiState } from "./revolver.js";
import { isHolder as isKnifeHolder, equip as equipKnife, unequip as unequipKnife, stab as stabKnife, throwKnife, getMeta as getKnifeMeta, getState as getKnifeApiState } from "./knife.js";

const RevolverState = Object.freeze({
  IDLE: "IDLE",
  AIMING: "AIMING",
  SHOOTING: "SHOOTING",
  RELOADING: "RELOADING",
});

const KnifeState = Object.freeze({
  IDLE: "IDLE",
  AIMING: "AIMING",
  THROWING: "THROWING",
  STABBING: "STABBING",
});

// per-player weapon state
const weaponState = new Map(); // entityId -> { revolver: RevolverState, knife: KnifeState, currentWeapon: "revolver"|"knife"|null }

export function initWeaponState(entityId) {
  weaponState.set(entityId, {
    revolver: RevolverState.IDLE,
    knife: KnifeState.IDLE,
    currentWeapon: null,
  });
}

export function setCurrentWeapon(entityId, weapon) {
  const state = weaponState.get(entityId);
  if (!state) return;
  state.currentWeapon = weapon;
}

export function getCurrentWeapon(entityId) {
  const state = weaponState.get(entityId);
  return state ? state.currentWeapon : null;
}

// ---- revolver state machine ----
export function tickRevolverState(entityId, dt) {
  const state = weaponState.get(entityId);
  if (!state) return;
  const revState = getRevolverApiState(entityId);
  if (!revState) {
    state.revolver = RevolverState.IDLE;
    return;
  }

  switch (state.revolver) {
    case RevolverState.IDLE:
      // stay idle until player aims
      break;
    case RevolverState.AIMING:
      // stay aiming until player shoots or cancels
      break;
    case RevolverState.SHOOTING:
      // brief shooting state; transition back to AIMING or IDLE
      // shooting is triggered by input.js; this tracks the cooldown
      break;
    case RevolverState.RELOADING:
      // reloading is handled by revolver.js tick; transition to AIMING when done
      if (!isInReload(entityId)) {
        state.revolver = RevolverState.AIMING;
      }
      break;
  }
}

// ---- knife state machine ----
export function tickKnifeState(entityId, dt) {
  const state = weaponState.get(entityId);
  if (!state) return;
  const knifeState = getKnifeApiState(entityId);
  if (!knifeState) {
    state.knife = KnifeState.IDLE;
    return;
  }

  switch (state.knife) {
    case KnifeState.IDLE:
      break;
    case KnifeState.AIMING:
      break;
    case KnifeState.THROWING:
      // throw is triggered by input.js; this tracks the throw cooldown
      break;
    case KnifeState.STABBING:
      // stab is triggered by input.js; this tracks the stab cooldown
      break;
  }
}

// ---- state transitions (called by input.js) ----
export function startAim(entityId, weapon) {
  const state = weaponState.get(entityId);
  if (!state) return;
  if (weapon === "revolver") {
    if (state.revolver === RevolverState.IDLE) {
      state.revolver = RevolverState.AIMING;
    }
  } else if (weapon === "knife") {
    if (state.knife === KnifeState.IDLE) {
      state.knife = KnifeState.AIMING;
    }
  }
}

export function stopAim(entityId, weapon) {
  const state = weaponState.get(entityId);
  if (!state) return;
  if (weapon === "revolver") {
    state.revolver = RevolverState.IDLE;
  } else if (weapon === "knife") {
    state.knife = KnifeState.IDLE;
  }
}

export function startShoot(entityId) {
  const state = weaponState.get(entityId);
  if (!state) return;
  if (state.revolver === RevolverState.AIMING) {
    state.revolver = RevolverState.SHOOTING;
  }
}

export function startThrow(entityId) {
  const state = weaponState.get(entityId);
  if (!state) return;
  if (state.knife === KnifeState.AIMING) {
    state.knife = KnifeState.THROWING;
  }
}

export function startStab(entityId) {
  const state = weaponState.get(entityId);
  if (!state) return;
  if (state.knife === KnifeState.AIMING) {
    state.knife = KnifeState.STABBING;
  }
}

// ---- reads ----
export function getRevolverState(entityId) {
  const state = weaponState.get(entityId);
  return state ? state.revolver : RevolverState.IDLE;
}

export function getKnifeState(entityId) {
  const state = weaponState.get(entityId);
  return state ? state.knife : KnifeState.IDLE;
}

export function getWeaponState(entityId) {
  return weaponState.get(entityId) || null;
}

// ---- tick (called per-frame from input.js or game loop) ----
export function tickWeapons(entityId, dt) {
  tickRevolverState(entityId, dt);
  tickKnifeState(entityId, dt);
  tickRevolver(entityId, dt);
}
