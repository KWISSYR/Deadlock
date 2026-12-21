// hud.js — per-player HUD text + indicators: weapon status, queue state, killfeed, match info
// Hooked into S.ui (the Bloxd.io UI API) for setting player HUD text.

import { getMatch, getKillfeed } from "./matches.js";
import { getQueueState, getQueueCount, getCountdownRemaining } from "./queues.js";
import { getState as getRevolverState, isInReload, getAmmo, getMeta as getRevolverMeta } from "./revolver.js";
import { getRound, getRoundState, getRoundTime, getTeamAScore, getTeamBScore, isSuddenDeath } from "./rounds.js";
import { getEliminations, getDeaths } from "./eliminations.js";
import { getPlayer } from "./players.js";

// ---- set a player's HUD text (delegated to S.ui.setText or S.api) ----
export function setText(entityId, text) {
  if (typeof S === "undefined") return;
  if (typeof S.ui === "object" && typeof S.ui.setText === "function") {
    S.ui.setText(entityId, text);
    return;
  }
  if (typeof S.api === "object" && typeof S.api.setHeaderChip === "function") {
    S.api.setHeaderChip(entityId, text);
  }
}

// ---- set middle-screen text (top/lower) ----
export function setMiddleText(entityId, text, position = "middleTextLower") {
  if (typeof S === "undefined") return;
  if (typeof S.ui === "object" && typeof S.ui.middleText === "function") {
    S.ui.middleText(entityId, text, position);
  }
}

// ---- update a player's full HUD each frame ----
export function updatePlayerHUD(entityId) {
  const player = getPlayer(entityId);
  if (!player) return;

  const lines = [];

  // weapon status
  const revState = getRevolverState(entityId);
  if (revState) {
    const meta = getRevolverMeta();
    let status = `${meta.displayName}: ${revState.ammo}/${meta.maxAmmo}`;
    if (isInReload(entityId)) status += " [RELOADING]";
    lines.push(status);
  }

  // match info
  const match = getMatch();
  if (match && match.state === "ACTIVE") {
    const round = getRound();
    lines.push(`Round ${round.number} · ${getTeamAScore()}–${getTeamBScore()}`);
    if (isSuddenDeath()) lines.push("⚠ SUDDEN DEATH");
    lines.push(`${Math.ceil(getRoundTime())}s`);
  } else if (match && match.state === "COUNTDOWN") {
      lines.push(`COUNTDOWN ${Math.ceil(match.countdownRemaining)}s`);
    } else if (match && match.state === "INTRODUCTION") {
      lines.push("GET READY");
    }

  // elimination stats
  const elim = getEliminations(entityId);
  const deaths = getDeaths(entityId);
  if (elim > 0 || deaths > 0) {
    lines.push(`K/D: ${elim}/${deaths}`);
  }

  // team
  if (player.team && player.team !== "none") {
    lines.push(`Team ${player.team}`);
  }

  setText(entityId, lines.join(" | "));
}

// ---- queue HUD: show queue state to all players in queue ----
export function updateQueueHUD() {
  const state = getQueueState();
  const count = getQueueCount();
  const cd = getCountdownRemaining();

  // show to queued players via S.ui (per-player)
  // In production, iterate over queued players and set their HUD.
  // For now, broadcast to all if queue is active.
  if (count > 0 && state !== "EMPTY") {
    const msg = queueMessage(state, count, cd);
    // broadcast to all players in server
    if (typeof S !== "undefined" && S.ui && typeof S.ui.broadcast === "function") {
      S.ui.broadcast(msg);
    }
  }
}

function queueMessage(state, count, cd) {
  switch (state) {
    case "WAITING": return `${count} players queued (${8 - count} spots left)`;
    case "READY": return `${count} queued · ready to start`;
    case "COUNTDOWN": return `Match starting in ${Math.ceil(cd)}s`;
    case "RESERVED": return "1 pad reserved";
    case "TRANSFERRING": return "Joining match...";
    default: return "";
  }
}

// ---- vote HUD ----
export function updateVoteHUD() {
  if (typeof S === "undefined") return;
  // delegated to voting.js notification; here we just ensure the HUD is updated
  // voting.js calls S.ui.voteMessage via notifyPlayers
}

// ---- eliminated notice (show when a team is eliminated) ----
export function eliminatedNotice(team) {
  if (typeof S === "undefined") return;
  if (typeof S.ui === "object" && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText(team, `Team ${team} eliminated!`);
  }
}

// ---- match start notice ----
export function matchStart(mode, map) {
  if (typeof S === "undefined") return;
  if (typeof S.ui === "object" && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText("all", `${mode} · ${map}`);
  }
}

// ---- match complete notice ----
export function matchComplete(winningTeam, reason) {
  if (typeof S === "undefined") return;
  if (typeof S.ui === "object" && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText("all", `Match complete · ${winningTeam || "draw"} · ${reason || "elimination"}`);
  }
}

// ---- match won notice (round-based) ----
export function matchWon(team) {
  if (typeof S === "undefined") return;
  if (typeof S.ui === "object" && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText("all", `Team ${team} wins the match!`);
  }
}

// ---- player joined/leave notices ----
export function playerJoined(entityId, name) {
  if (typeof S === "undefined") return;
  if (typeof S.ui === "object" && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText("all", `${name} joined`);
  }
}

export function playerLeft(entityId) {
  if (typeof S === "undefined") return;
  if (typeof S.ui === "object" && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText("all", `A player left`);
  }
}

export function eliminated(entityId, name, reason) {
  if (typeof S === "undefined") return;
  if (typeof S.ui === "object" && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText("all", `${name} eliminated · ${reason}`);
  }
}

export function spectator(entityId) {
  if (typeof S === "undefined") return;
  if (typeof S.ui === "object" && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText(entityId, "You are spectating");
  }
}

// ---- vote message (called from voting.js notifyPlayers) ----
export function voteMessage(message, remaining) {
  if (typeof S === "undefined") return;
  if (typeof S.ui === "object" && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText("all", message + (remaining > 0 ? ` (${Math.ceil(remaining)}s)` : ""));
  }
}

// ---- queue warning (called from queues.js onQueueReserved) ----
export function queueWarning(entityId, message) {
  if (typeof S === "undefined") return;
  if (typeof S.ui === "object" && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText(entityId, message);
  }
}
