// players.js — player join/leave, team/role, elimination tracking, spectator flow
// Wired through S.onPlayerJoin / S.onPlayerLeave (real callbacks) in index.js.

import { getMatch, eliminatePlayer, respawnPlayer } from "./matches.js";
import { dropPlayer as dropFromQueue } from "./queues.js";

// ---- live player registry (populated by index.js from onPlayerJoin) ----
const PLAYERS = new Map(); // entityId -> { entityId, name, team, role, alive, eliminatedAt, spectator, weapon, health, shield, score }

// ---- callbacks (assigned in index.js) ----
export function setupPlayerCallbacks() {
  if (typeof S === "undefined") return;
  // onPlayerJoin — new player enters the server
  S.onPlayerJoin((player) => {
    const entry = {
      entityId: player.entityId || player.id || "",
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
    PLAYERS.set(entry.entityId, entry);
    // if a match is active, add to match.players
    const match = getMatch();
    if (match && match.state === "ACTIVE") {
      if (!match.players.find(p => p.entityId === entry.entityId)) {
        match.players.push({
          entityId: entry.entityId,
          team: "A",
          name: entry.name,
          alive: true,
          eliminatedAt: null,
          weapon: "fists",
        });
      }
    }
    // HUD welcome
    if (typeof S !== "undefined" && S.ui && typeof S.ui.playerJoined === "function") {
      S.ui.playerJoined(entry.entityId, entry.name);
    }
  });

  // onPlayerLeave — player disconnects
  S.onPlayerLeave((player) => {
    const entityId = player.entityId || player.id || "";
    const entry = PLAYERS.get(entityId);
    if (entry) {
      if (entry.spectator) {
        // spectator leave — just remove
      } else {
        // eliminate from match if active
        const match = getMatch();
        if (match && match.state === "ACTIVE") {
          eliminatePlayer(entityId, "disconnect", "disconnect");
        }
        dropFromQueue(entityId);
      }
      PLAYERS.delete(entityId);
    }
    if (typeof S !== "undefined" && S.ui && typeof S.ui.playerLeft === "function") {
      S.ui.playerLeft(entityId);
    }
  });

  // onPlayerDamagingOtherPlayer — melee hit gate (real callback)
  S.onPlayerDamagingOtherPlayer((event) => {
    // allow melee hits to pass through; actual damage applied in revolver/knife
    return undefined; // no prevention
  });

  // onAttemptKillPlayer — prevent death gate
  S.onAttemptKillPlayer((event) => {
    return undefined; // allow death
  });

  // onPlayerReceivingKnockback — knockback multiplier
  S.onPlayerReceivingKnockback((event) => {
    return 1.0; // normal knockback
  });
}

// ---- team/role assignment ----
export function assignTeam(entityId, team) {
  const entry = PLAYERS.get(entityId);
  if (entry) entry.team = team;
}

export function assignRole(entityId, role) {
  const entry = PLAYERS.get(entityId);
  if (entry) entry.role = role;
}

// ---- elimination ----
export function eliminate(entityId, reason) {
  const entry = PLAYERS.get(entityId);
  if (!entry) return;
  entry.alive = false;
  entry.eliminatedAt = Date.now();
  if (typeof S !== "undefined" && S.ui && typeof S.ui.eliminated === "function") {
    S.ui.eliminated(entityId, entry.name, reason);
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

// ---- spectator ----
export function enterSpectator(entityId) {
  const entry = PLAYERS.get(entityId);
  if (!entry) return;
  entry.spectator = true;
  entry.alive = false;
  if (typeof S !== "undefined" && S.ui && typeof S.ui.spectator === "function") {
    S.ui.spectator(entityId);
  }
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
