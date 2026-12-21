// players.js — player join/leave, team/role, elimination tracking, spectator flow
// Exports handler functions that index.js assigns to S.on* callbacks.
// Does NOT assign any S.on* callbacks itself.

import { getMatch, eliminatePlayer, respawnPlayer } from "./matches.js";
import { dropPlayer as dropFromQueue } from "./queues.js";

// ---- live player registry (populated by onPlayerJoin) ----
const PLAYERS = new Map();

// ---- S.onPlayerJoin handler ----
export function onPlayerJoin(player) {
  const entityId = player.entityId || player.id || "";
  if (!entityId) return;
  const entry = {
    entityId,
    name: player.name || "player",
    team: "none",
    role: "player",
    alive: true,
    eliminatedAt: null,
    spectator: false,
    weapon: "fists",
    health: 100,
    shield: 0,
    score: 0,
  };
  PLAYERS.set(entityId, entry);

  // if a match is active, add to match.players
  const match = getMatch();
  if (match && match.state === "ACTIVE") {
    if (!match.players.find(p => p.entityId === entityId)) {
      match.players.push({
        entityId,
        team: "A",
        name: entry.name,
        alive: true,
        eliminatedAt: null,
        weapon: "fists",
      });
    }
  }

  // load progression + cosmetics
  const prog = (typeof S !== "undefined" && S.storage && typeof S.storage.loadProgression === "function")
    ? S.storage.loadProgression(entityId) : null;
  if (prog) {
    // store in progression module's map (if available)
    if (typeof S !== "undefined" && S.progression && typeof S.progression.PROGRESSION === "object") {
      // progression module may expose its map; handled in progression.js load()
    }
  }

  // cosmetics: load and apply
  if (typeof S !== "undefined" && S.cosmetics && typeof S.cosmetics.loadOnJoin === "function") {
    S.cosmetics.loadOnJoin(entityId);
  }

  // HUD welcome
  if (typeof S !== "undefined" && S.ui && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText(entityId, "Welcome to DEADLOCK!");
  }
}

// ---- S.onPlayerLeave handler ----
export function onPlayerLeave(player) {
  const entityId = player.entityId || player.id || "";
  const entry = PLAYERS.get(entityId);
  if (entry) {
    if (!entry.spectator) {
      const match = getMatch();
      if (match && match.state === "ACTIVE") {
        eliminatePlayer(entityId, "disconnect", "disconnect");
      }
      dropFromQueue(entityId);
    }
    PLAYERS.delete(entityId);
  }
}

// ---- S.onPlayerDamagingOtherPlayer handler (melee-hit gate) ----
export function onPlayerDamagingOtherPlayer(event) {
  // allow melee hits to pass through; actual damage applied in revolver/knife
  return undefined; // no prevention
}

// ---- S.onAttemptKillPlayer handler (prevent-death gate) ----
export function onAttemptKillPlayer(event) {
  return undefined; // allow death
}

// ---- S.onPlayerReceivingKnockback handler ----
export function onPlayerReceivingKnockback(event) {
  return 1.0; // normal knockback
}

// ---- team/role assignment (called by index.js / matches.js) ----
export function assignTeam(entityId, team) {
  const entry = PLAYERS.get(entityId);
  if (entry) entry.team = team;
}

export function assignRole(entityId, role) {
  const entry = PLAYERS.get(entityId);
  if (entry) entry.role = role;
}

// ---- elimination (called by eliminations.js / index.js) ----
export function eliminate(entityId, reason) {
  const entry = PLAYERS.get(entityId);
  if (!entry) return;
  entry.alive = false;
  entry.eliminatedAt = Date.now();
  if (typeof S !== "undefined" && S.ui && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText(entityId, "You have been eliminated");
  }
}

export function respawn(entityId) {
  const entry = PLAYERS.get(entityId);
  if (!entry) return;
  entry.alive = true;
  entry.eliminatedAt = null;
  entry.health = 100;
  entry.shield = 0;
}

// ---- spectator (called by index.js) ----
export function enterSpectator(entityId) {
  const entry = PLAYERS.get(entityId);
  if (!entry) return;
  entry.spectator = true;
  entry.alive = false;
}

export function leaveSpectator(entityId) {
  const entry = PLAYERS.get(entityId);
  if (!entry) return;
  entry.spectator = false;
  entry.alive = true;
}

// ---- reads ----
export function getPlayer(entityId) { return PLAYERS.get(entityId); }
export function getPlayerList() { return Array.from(PLAYERS.values()); }
export function getAlivePlayers() {
  return Array.from(PLAYERS.values()).filter(p => p.alive && !p.spectator);
}
export function getPlayerCount() { return PLAYERS.size; }
export function isPlayerAlive(entityId) {
  const p = PLAYERS.get(entityId);
  return p ? p.alive : false;
}
export function getPlayerScore(entityId) {
  const p = PLAYERS.get(entityId);
  return p ? p.score : 0;
}
export function addScore(entityId, points) {
  const p = PLAYERS.get(entityId);
  if (p) p.score += points;
}
