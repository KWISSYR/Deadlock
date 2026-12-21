// index.js — DEADLOCK game mode: main entry point
// ONLY callback-assigning file. Flat ES module imports.
// Init guard, rAF tick scheduler, per-module try/catch dispatch.

import {
  onPlayerJoin, onPlayerLeave, onPlayerDamagingOtherPlayer,
  onAttemptKillPlayer, onPlayerReceivingKnockback,
  getPlayer, getPlayerList, getAlivePlayers, assignTeam,
} from "./players.js";
import {
  initPads, tickQueues, getQueueState, getQueueCount,
  getQueuePlayers, getCountdownRemaining, clearQueue, dropPlayer,
} from "./queues.js";
import {
  startVote, endVote, tickVote,
  isActive as voteActive, getRemaining as voteRemaining,
} from "./voting.js";
import {
  createNewMatch, getMatch, getMatchState, isMatchActive,
  tickMatch, formFromQueue, clearMatch, getKillfeed,
} from "./matches.js";
import {
  startRound, tickRound, getRoundState, getRoundTime,
  getTeamAScore, getTeamBScore, isSuddenDeath,
} from "./rounds.js";
import {
  equip as equipRevolver, unequip as unequipRevolver,
  fire as fireRevolver, tick as tickRevolver,
  isHolder as isRevolverHolder, getAmmo, isInReload,
} from "./revolver.js";
import {
  equip as equipKnife, unequip as unequipKnife,
  stab as stabKnife, throwKnife,
  onKnifeHit, isHolder as isKnifeHolder,
} from "./knife.js";
import {
  createKnife, tickProjectiles, getActiveProjectiles, clearProjectiles,
} from "./projectiles.js";
import {
  eliminate, worldKill, teamKill, suicide,
  getEliminations, getDeaths, clearEliminations,
} from "./eliminations.js";
import {
  setText, updatePlayerHUD, updateQueueHUD,
  eliminatedNotice, matchStart, matchComplete, matchWon,
  playerJoined, playerLeft, eliminated, spectator,
  voteMessage, queueWarning,
} from "./hud.js";
import {
  muzzleFlash, tracer, impact, knifeTrail,
  eliminationEffect, drawCircle, cleanupFallback, tickParticles,
} from "./particles.js";
import {
  play, broadcast, revolverFire, knifeStab, knifeThrowSound,
  impactSound, playerHitSound, tickSounds,
} from "./sounds.js";
import {
  init as initProgression, addXp, addKill, addWin, addDraw,
  awardMatchXp, awardKillXp, getLevel, getKills, getWins,
} from "./progression.js";
import {
  saveProgression, loadProgression,
  saveCosmetics, loadCosmetics, hasCosmetic, addCosmetic,
  clearPlayer, bulkLoad,
} from "./storage.js";
import {
  getEquipped, setSkin, setEffect, setFullBody,
  owns, award: awardCosmetic, loadOnJoin, getCatalog,
} from "./cosmetics.js";
import {
  setOwner, isOwner, canEdit, initOwners, transferOwnership,
} from "./owner.js";
import {
  loadAdminList, isAdmin, adminBroadcast, setSetting,
} from "./admin.js";
import {
  placeBlock, removeBlock, setCurrentArena, clearArena,
} from "./adminBuild.js";
import {
  forceStartMatch, forceStopMatch, skipVote, forceMap,
  forceEliminate, addPlayerToMatch,
} from "./adminMatch.js";
import { onPlayerChat, onHelp } from "./commands.js";
import {
  start, stop, setFountainActive, setFountainPositions,
  tickPending, tickIntervals,
} from "./scheduler.js";
import {
  ARENAS, BUILT, registerArena, markArenaActive,
  markArenaPlayed, recordCodPoint, recordBestTime, topScores,
} from "./arenas.js";
import { MAP_META } from "./config.js";
import { buildSunset, SUNSET_META } from "./sunset.js";
import { buildNeon, NEON_META } from "./neon.js";
import { buildFrost, FROST_META } from "./frost.js";

// ---- init guard ----
let initialized = false;
let gameLoopId = null;

// ---- current game context ----
let currentArenaId = null;
let currentMode = null;
let currentMap = null;

// ---- S reference (set by the game server; we read it at init) ----
let SRef = typeof S !== "undefined" ? S : null;

// ---- init (called once when the game mode loads) ----
export function init() {
  if (initialized) return;
  if (!SRef) {
    console.warn("[DEADLOCK] S (server API) not available — waiting for server");
    return;
  }
  initialized = true;

  // ---- assign ALL callbacks (index.js is the ONLY callback-assigning file) ----
  SRef.onPlayerJoin = onPlayerJoin;
  SRef.onPlayerLeave = onPlayerLeave;
  SRef.onPlayerDamagingOtherPlayer = onPlayerDamagingOtherPlayer;
  SRef.onAttemptKillPlayer = onAttemptKillPlayer;
  SRef.onPlayerReceivingKnockback = onPlayerReceivingKnockback;
  SRef.onPlayerChat = onPlayerChat;

  // ---- load admin list from config ----
  loadAdminList();

  // ---- init subsystems ----
  initPads();
  initOwners();

  // ---- start the game loop ----
  startGameLoop();

  console.log("[DEADLOCK] initialized");
}

// ---- game loop (requestAnimationFrame, 60fps target) ----
function startGameLoop() {
  if (gameLoopId) return;
  let lastTime = performance.now();

  function loop(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    dispatchTick(dt);
    gameLoopId = requestAnimationFrame(loop);
  }

  gameLoopId = requestAnimationFrame(loop);
}

// ---- tick dispatch: each subsystem in its own try/catch ----
function dispatchTick(dt) {
  try { tickQueues(); } catch (e) { console.error("[DEADLOCK:queues]", e); }

  try { tickMatch(); } catch (e) { console.error("[DEADLOCK:matches]", e); }

  try { tickRound(); } catch (e) { console.error("[DEADLOCK:rounds]", e); }

  try { tickProjectiles(dt); } catch (e) { console.error("[DEADLOCK:projectiles]", e); }

  try { tickSounds(dt, false); } catch (e) { console.error("[DEADLOCK:sounds]", e); }

  try {
    cleanupFallback(1500);
    tickPending();
    tickIntervals();
  } catch (e) { console.error("[DEADLOCK:scheduler]", e); }

  try {
    // HUD per-player
    const players = (SRef && SRef.queue && SRef.queue.players) ? SRef.queue.players : [];
    for (const p of players) {
      updatePlayerHUD(p.entityId);
    }
    updateQueueHUD();
  } catch (e) { console.error("[DEADLOCK:hud]", e); }

  try {
    checkPlayerAttacks();
  } catch (e) { console.error("[DEADLOCK:attacks]", e); }
}

// ---- player attack detection + weapon dispatch ----
function checkPlayerAttacks() {
  if (!SRef || !SRef.queue || !SRef.queue.players) return;
  const players = SRef.queue.players;

  for (const p of players) {
    const eid = p.entityId;
    const attacking = playerJustAttacked(eid);
    if (!attacking) continue;

    // revolver
    if (isRevolverHolder(eid)) {
      handleRevolverAttack(p);
    }

    // knife — stab or throw depending on context
    if (isKnifeHolder(eid)) {
      handleKnifeAttack(p);
    }
  }
}

// ---- placeholder: detect a just-fired attack ----
// Replace with the real API (e.g. S.getPlayer(eid).justAttacked, or S.onPlayerAttack callback).
function playerJustAttacked(entityId) {
  return false;
}

// ---- revolver attack handler ----
function handleRevolverAttack(p) {
  const eyeX = p.x, eyeY = p.y + 1.6;
  const target = getLookTarget(p);
  const result = fireRevolver(p.entityId, eyeX, eyeY, target.x, target.y, SRef.queue.players);
  if (result.hit) {
    muzzleFlash(eyeX, eyeY, p.entityId);
    revolverFire(p.entityId);
    tracer(eyeX, eyeY, result.x || target.x, result.y || target.y, p.entityId);
  }
}

// ---- knife attack handler (stab vs throw) ----
function handleKnifeAttack(p) {
  const eyeX = p.x, eyeY = p.y + 1.6;
  const dir = getLookDirection(p);

  // TODO: distinguish stab (click) vs throw (use key) using real API
  // For now: always stab.
  const result = stabKnife(p.entityId, eyeX, eyeY, dir.dx, dir.dy, SRef.queue.players);
  if (result.hit) {
    knifeStab(p.entityId);
  }
}

// ---- look target (where the player is aiming) — placeholder ----
function getLookTarget(p) {
  return { x: p.x + 2, y: p.y + 2 };
}

// ---- look direction (normalized) — placeholder ----
function getLookDirection(p) {
  const dx = 1, dy = 0.5;
  const len = Math.sqrt(dx * dx + dy * dy);
  return { dx: dx / len, dy: dy / len };
}

// ---- cleanup on game mode unload ----
export function destroy() {
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId);
    gameLoopId = null;
  }
  clearProjectiles();
  initialized = false;
  console.log("[DEADLOCK] destroyed");
}

// ---- build a map (called by installer / admin / map selector) ----
export function buildMap(name) {
  if (!initialized) return;
  try {
    let meta = null;
    switch (name) {
      case "sunset":
        buildSunset();
        meta = SUNSET_META;
        break;
      case "neon":
        buildNeon();
        meta = NEON_META;
        break;
      case "frost":
        buildFrost();
        meta = FROST_META;
        break;
      default:
        console.warn("[DEADLOCK] Unknown map:", name);
        return;
    }
    registerArena(meta.mode === "sunset" ? "Sunset District"
      : meta.mode === "neon" ? "Neon Junction"
      : "Frostline Facility", meta);
    currentMap = name;
    setCurrentArena(BUILT[BUILT.length - 1] ? BUILT[BUILT.length - 1].id : null);
  } catch (e) {
    console.error("[DEADLOCK:buildMap]", e);
  }
}

// ---- start a match from the queue (called when queue enters RESERVED) ----
export function startMatchFromQueue(mode, mapName, arenaName) {
  if (!initialized) return;
  try {
    // register the arena if not already
    const existing = BUILT.find(a => a.name === arenaName);
    if (!existing) {
      // map should have been built already; if not, build it now
      buildMap(mapName);
    }
    createNewMatch(mode, mapName, arenaName);
    // start map vote
    const options = [
      { id: "sunset", name: "Sunset District" },
      { id: "neon", name: "Neon Junction" },
      { id: "frost", name: "Frostline Facility" },
    ];
    startVote(options, (selected) => {
      const match = getMatch();
      if (match) {
        match.map = selected;
        match.state = "INTRODUCTION";
        match.introTimer = 5;
      }
    });
  } catch (e) {
    console.error("[DEADLOCK:startMatch]", e);
  }
}

// ---- player join flow (called after onPlayerJoin assigns registry entry) ----
export function onPlayerReady(entityId) {
  if (!initialized) return;
  try {
    // load progression + cosmetics
    loadProgression(entityId);
    loadOnJoin(entityId);
    // init progression if not loaded
    initProgression(entityId);
  } catch (e) {
    console.error("[DEADLOCK:onPlayerReady]", e);
  }
}

// ---- player leave flow ----
export function onPlayerRemove(entityId) {
  if (!initialized) return;
  try {
    clearPlayer(entityId);
    dropPlayer(entityId);
  } catch (e) {
    console.error("[DEADLOCK:onPlayerRemove]", e);
  }
}

// ---- public reads (for installer portal / debugging) ----
export function getState() {
  return {
    initialized,
    match: getMatchState(),
    queue: getQueueState(),
    round: getRoundState(),
    currentMap,
    currentMode,
    currentArenaId,
    playerCount: getPlayerList().length,
    killfeed: getKillfeed(),
    mapsBuilt: BUILT.length,
  };
}

// ---- expose S reference for modules that need it at runtime ----
export function getS() { return SRef; }

// ---- arena context helpers ----
export function setCurrentArena(id) { currentArenaId = id; }
export function getCurrentArenaId() { return currentArenaId; }
export function setCurrentMode(mode) { currentMode = mode; }
export function getCurrentMode() { return currentMode; }
