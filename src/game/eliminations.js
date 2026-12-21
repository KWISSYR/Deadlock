// eliminations.js — player elimination: idempotent eliminate(), killfeed entry, reward scoring
// Called from revolver.js, knife.js, projectiles.js, and players.js (disconnect).

import { addKillfeedEntry, eliminatePlayer, getMatch } from "./matches.js";
import { addScore } from "./players.js";

// ---- eliminate a player (idempotent: no-op if already eliminated) ----
export function eliminate(entityId, reason, killerId, weapon) {
  const match = getMatch();
  if (!match) return;

  const player = match.players.find(p => p.entityId === entityId);
  if (!player) return;
  if (!player.alive) return; // already eliminated — idempotent

  // mark eliminated in match
  eliminatePlayer(entityId, killerId, weapon, {
    killer: killerId || "world",
    victim: entityId,
    weapon: weapon || "unknown",
    time: Date.now(),
  });

  // mark in player registry
  const pReg = (typeof S !== "undefined" && S.players) ? S.players.getPlayer(entityId) : null;
  if (pReg) {
    pReg.alive = false;
    pReg.eliminatedAt = Date.now();
  }

  // score: killer gets points
  if (killerId) {
    addScore(killerId, 10);
    // killfeed entry already added via eliminatePlayer
  }

  // check if match should end (one team eliminated)
  // (matches.js checkElimination handles this on next tick)
}

// ---- world kill (fall damage, environment, etc.) — no killer ----
export function worldKill(entityId, reason) {
  eliminate(entityId, reason, null, "world");
}

// ---- team kill (friendly fire) — penalty ----
export function teamKill(entityId, killerId, team) {
  eliminate(entityId, "teammate", killerId, "friendly");
  // penalty: killer loses points
  addScore(killerId, -5);
}

// ---- suicide ----
export function suicide(entityId) {
  eliminate(entityId, "suicide", null, "suicide");
}

// ---- get elimination stats for a player ----
export function getEliminations(entityId) {
  const match = getMatch();
  if (!match) return 0;
  return match.killfeed.filter(k => k.killer === entityId).length;
}

export function getDeaths(entityId) {
  const match = getMatch();
  if (!match) return 0;
  return match.killfeed.filter(k => k.victim === entityId).length;
}

// ---- killfeed retrieval (for HUD) ----
export function getKillfeed() {
  const match = getMatch();
  if (!match) return [];
  return match.killfeed.slice();
}

// ---- clear on match end ----
export function clearEliminations() {
  const match = getMatch();
  if (match) {
    match.killfeed = [];
    match.eliminated = [];
  }
}
