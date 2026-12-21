// adminMatch.js — admin match control: start/stop matches, skip vote, force map, force elimination
// Accessed via commands.js (/start, /stop, /skip, /forcemap, /eliminate).

import { getMatch, createNewMatch, clearMatch } from "./matches.js";
import { endVote, startVote } from "./voting.js";

// ---- start a match manually (admin override) ----
export function forceStartMatch(mode, map, arenaName) {
  if (typeof S === "undefined") return;
  const match = createNewMatch(mode, map, arenaName);
  match.state = "COUNTDOWN";
  match.countdownRemaining = 3;
  if (typeof S !== "undefined" && S.ui && typeof S.ui.matchStart === "function") {
    S.ui.matchStart(mode, map);
  }
  return match;
}

// ---- stop the current match (admin override) ----
export function forceStopMatch(reason) {
  const match = getMatch();
  if (!match) return;
  match.state = "COMPLETED";
  match.reason = reason || "admin stop";
  if (typeof S !== "undefined" && S.ui && typeof S.ui.matchComplete === "function") {
    S.ui.matchComplete(null, reason || "admin stop");
  }
  clearMatch();
}

// ---- skip the current map vote and pick a map ----
export function skipVote(mapId) {
  if (typeof S === "undefined") return;
  // end the current vote early and set the map
  endVote();
  if (typeof S !== "undefined" && S.voting) {
    S.voting.selectedMap = mapId;
  }
  const match = getMatch();
  if (match && match.state === "VOTING") {
    match.state = "INTRODUCTION";
    match.map = mapId;
  }
}

// ---- force a specific map for the next match ----
export function forceMap(mapId) {
  if (typeof S === "undefined") return;
  if (typeof S.voting === "object") {
    S.voting.selectedMap = mapId;
  }
}

// ---- force eliminate a player (admin discipline) ----
export function forceEliminate(entityId, reason) {
  if (typeof S === "undefined") return;
  const match = getMatch();
  if (!match) return;
  const player = match.players.find(p => p.entityId === entityId);
  if (!player) return;
  player.alive = false;
  player.eliminatedAt = Date.now();
  match.eliminated.push(entityId);
  match.killfeed.push({
    killer: "admin",
    victim: entityId,
    weapon: "admin",
    time: Date.now(),
  });
  if (typeof S !== "undefined" && S.ui && typeof S.ui.eliminated === "function") {
    S.ui.eliminated(entityId, player.name, reason || "admin eliminated");
  }
}

// ---- add a player to the current match (admin invite) ----
export function addPlayerToMatch(entityId, team) {
  if (typeof S === "undefined") return;
  const match = getMatch();
  if (!match || match.state !== "ACTIVE") return;
  if (match.players.find(p => p.entityId === entityId)) return;
  match.players.push({
    entityId,
    team: team || "A",
    name: (typeof S !== "undefined" && S.players) ? (S.players.getPlayer(entityId) || {}).name || "player" : "player",
    alive: true,
    eliminatedAt: null,
    weapon: "fists",
  });
}
