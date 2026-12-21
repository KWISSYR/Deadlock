// sounds.js — sound playback via S.api.playSound / broadcastSound
// Every sound ID is drawn from the Bloxd.io docs sound list (contract §18, §19.3).
// Unknown IDs are listed in KNOWN-LIMITATIONS.md and flagged by validate-assets.mjs.

// ---- sound registry (event name -> verified sound ID) ----
const SOUNDS = {
  // ---- queue / lobby (randomExp, randomCash, note, randomFirecracker) ----
  queueJoin: "exp_collect",
  queueLeave: "exp_collect",
  queueTick: "note",
  matchFound: "game_start_countdown_01",
  mapPicked: "cashRegister",
  queueFull: "firecracker1",

  // ---- round flow (gameStart, crowd, randomMagic, note) ----
  roundCountdown: "game_start_countdown_01",
  roundStart: "game_start_countdown_03",
  roundWin: "crowdCheer",
  roundLose: "crowdCheer",
  suddenDeathStart: "magicAccent1",
  suddenDeathWarning: "sonarBeep",

  // ---- weapons (gunPistol, rpg, randomFirecracker) ----
  revolverShot: "pistol_shot_01",
  revolverReload: "pistol_cock_01",
  weaponReady: "note",
  knifeSlash: "rpgKnifeSlice1",
  knifeThrow: "rpgDrawKnife1",
  knifeImpact: "firecracker2",

  // ---- eliminations (mobDeath, randomExp, randomMagic, randomFirecracker, randomCash) ----
  elimination: "mobDeath",
  eliminationSpark: "exp_collect",
  eliminationIce: "magicAccent2",
  eliminationElectric: "firecracker3",
  eliminationGolden: "cashRegister",
  eliminationCosmic: "magicAccent4",
  killConfirm: "headshot_04",

  // ---- match end (crowd, randomExp, note) ----
  matchWin: "crowdCheer",
  matchLose: "exp_collect",
  matchDraw: "note",

  // ---- shop / economy (phoneAndMoney, randomCash, randomExp) ----
  shopOpen: "messageReceive",
  purchase: "cashRegister",
  levelUp: "exp_levelup",

  // ---- owner (randomCash, randomMagic) ----
  ownerJoin: "cashRegister",
  ownerAura: "magicAccent3",

  // ---- impacts (rpg, step) ----
  wallHit: "rpgMetalClick",
  playerHit: "hit1",
  gunshot: "pistol_shot_01",
};

// ---- play a sound to a specific player ----
export function play(entityId, soundId) {
  if (typeof S === "undefined") return;
  if (typeof S.api === "object" && typeof S.api.playSound === "function") {
    try { S.api.playSound(entityId, soundId); } catch (e) {}
  }
}

// ---- broadcast a sound to all players ----
export function broadcast(soundId, volume) {
  volume = volume || 1;
  if (typeof S === "undefined") return;
  if (typeof S.api === "object" && typeof S.api.broadcastSound === "function") {
    try { S.api.broadcastSound(soundId, volume); } catch (e) {}
  }
}

// ---- play from a sound name (resolves via SOUNDS registry) ----
export function playByName(entityId, name) {
  const id = SOUNDS[name];
  if (id) play(entityId, id);
}

export function broadcastByName(name, volume) {
  volume = volume || 1;
  const id = SOUNDS[name];
  if (id) broadcast(id, volume);
}

// ---- weapon sounds ----
export function revolverFire(entityId) {
  play(entityId, SOUNDS.revolverShot);
  broadcast(SOUNDS.gunshot, 0.3);
}

export function revolverReloadSound(entityId) {
  play(entityId, SOUNDS.revolverReload);
}

export function knifeStab(entityId) {
  play(entityId, SOUNDS.knifeSlash);
}

export function knifeThrowSound(entityId) {
  play(entityId, SOUNDS.knifeThrow);
}

export function knifeImpactSound(entityId) {
  play(entityId, SOUNDS.knifeImpact);
}

export function impactSound(entityId) {
  play(entityId, SOUNDS.wallHit);
}

export function playerHitSound(entityId) {
  play(entityId, SOUNDS.playerHit);
}

// ---- elimination sounds by effect ----
export function eliminationSound(effectId) {
  switch (effectId) {
    case "sparkBurst": playByName(null, "eliminationSpark"); break;
    case "iceShatter": playByName(null, "eliminationIce"); break;
    case "electricBurst": playByName(null, "eliminationElectric"); break;
    case "goldenBurst": playByName(null, "eliminationGolden"); break;
    case "cosmicCollapse": playByName(null, "eliminationCosmic"); break;
    default: playByName(null, "elimination"); break;
  }
}

// ---- ambient / UI sounds ----
export function fountainAmbient() {
  broadcast(SOUNDS.queueTick, 0.15);
}

export function countdownBeep() {
  broadcast(SOUNDS.roundCountdown, 0.5);
}

export function voteStartSound() {
  broadcast(SOUNDS.queueTick, 0.3);
}

export function matchStartSound() {
  broadcast(SOUNDS.roundStart, 0.5);
}

export function eliminationBroadcast() {
  broadcast(SOUNDS.elimination, 0.4);
}

// ---- round / match end sounds ----
export function roundWinSound() {
  broadcast(SOUNDS.roundWin, 0.5);
}

export function roundLoseSound() {
  broadcast(SOUNDS.roundLose, 0.4);
}

export function matchWinSound() {
  broadcast(SOUNDS.matchWin, 0.6);
}

export function matchLoseSound() {
  broadcast(SOUNDS.matchLose, 0.4);
}

export function levelUpSound(entityId) {
  play(entityId, SOUNDS.levelUp);
  broadcast(SOUNDS.levelUp, 0.3);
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
