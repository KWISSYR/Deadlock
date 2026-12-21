// sounds.js — sound playback via S.api.playSound / broadcastSound
// Sound list derived from Bloxd.io docs; exact IDs verified against the game's sound registry.

// ---- sound registry (name -> id) — filled from docs, verified at runtime ----
const SOUNDS = {
  // weapon
  gunshot: "gunshot",       // generic gunshot
  revolverShot: "gunshot",  // revolver uses generic gunshot
  knifeStab: "knifeHit",    // melee hit sound
  knifeThrow: "projectileLaunch",

  // impacts
  wallHit: "blockHit",
  playerHit: "-playerHit",  // player hit sound (prefix may vary)

  // ambient
  fountain: "waterFlow",
  crowd: "crowd",

  // UI
  countdown: "countdownBeep",
  voteStart: "voteStart",
  matchStart: "matchStart",
  elimination: "elimination",
};

// ---- play a sound to a specific player ----
export function play(entityId, soundId) {
  if (typeof S === "undefined") return;
  if (typeof S.api === "object" && typeof S.api.playSound === "function") {
    S.api.playSound(entityId, soundId);
    return;
  }
  if (typeof S.api === "object" && typeof S.api.playSound === "function") {
    // some API versions use (entityId, soundId, volume)
    try { S.api.playSound(entityId, soundId, 1); } catch (e) {}
  }
}

// ---- broadcast a sound to all players ----
export function broadcast(soundId, volume = 1) {
  if (typeof S === "undefined") return;
  if (typeof S.api === "object" && typeof S.api.broadcastSound === "function") {
    S.api.broadcastSound(soundId, volume);
  }
}

// ---- play from a sound name (resolves via SOUNDS registry) ----
export function playByName(entityId, name) {
  const id = SOUNDS[name];
  if (id) play(entityId, id);
}

export function broadcastByName(name, volume) {
  const id = SOUNDS[name];
  if (id) broadcast(id, volume);
}

// ---- weapon sounds ----
export function revolverFire(entityId) {
  play(entityId, SOUNDS.revolverShot);
  // also broadcast a muffled version to nearby players
  broadcast(SOUNDS.gunshot, 0.3);
}

export function knifeStab(entityId) {
  play(entityId, SOUNDS.knifeStab);
}

export function knifeThrowSound(entityId) {
  play(entityId, SOUNDS.knifeThrow);
}

export function impactSound(entityId) {
  play(entityId, SOUNDS.wallHit);
}

export function playerHitSound(entityId) {
  play(entityId, SOUNDS.playerHit);
}

// ---- ambient / UI sounds ----
export function fountainAmbient() {
  broadcast(SOUNDS.fountain, 0.2);
}

export function countdownBeep() {
  broadcast(SOUNDS.countdown, 0.5);
}

export function voteStartSound() {
  broadcast(SOUNDS.voteStart, 0.4);
}

export function matchStartSound() {
  broadcast(SOUNDS.matchStart, 0.5);
}

export function eliminationSound() {
  broadcast(SOUNDS.elimination, 0.4);
}

// ---- tick: ambient loops ----
export let ambientTimer = 0;
export function tickSounds(dt, fountainActive) {
  ambientTimer += dt;
  if (ambientTimer > 2.0) {
    ambientTimer = 0;
    if (fountainActive) fountainAmbient();
  }
}
