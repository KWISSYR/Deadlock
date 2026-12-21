// matches.js — match state machine + formation from queue
// State flow: REGISTERED → VOTING → INTRODUCTION → COUNTDOWN → ACTIVE → ELIMINATED → COMPLETED

import { ARENAS } from "./arenas.js";
import { getQueuePlayers } from "./queues.js";
import { MAP_META } from "./config.js";

const State = Object.freeze({
  REGISTERED: "REGISTERED",
  VOTING: "VOTING",
  INTRODUCTION: "INTRODUCTION",
  COUNTDOWN: "COUNTDOWN",
  ACTIVE: "ACTIVE",
  ELIMINATED: "ELIMINATED",
  COMPLETED: "COMPLETED",
});

let current = null;  // match object or null

const MATCH_COUNTDOWN = 10;   // seconds
const INTRO_DURATION = 5;     // seconds

// ---- match object shape ----
function createMatch() {
  return {
    state: State.REGISTERED,
    id: Date.now() + Math.random(),
    mode: null,
    map: null,
    arenaName: null,
    teams: { A: [], B: [] },
    players: [],            // {entityId, team, name, alive, eliminatedAt, weapon}
    eliminated: [],         // playerIds eliminated this match
    killfeed: [],           // {killer, victim, weapon, time}
    countdownRemaining: 0,
    introTimer: 0,
    matchStartTime: 0,
    matchEndTime: 0,
    winningTeam: null,
    reason: "",             // "survivors", "timer", "elimination", etc.
  };
}

// ---- public API ----
export function createNewMatch(mode, map, arenaName) {
  current = createMatch();
  current.mode = mode;
  current.map = map;
  current.arenaName = arenaName;
  current.state = State.REGISTERED;
  return current;
}

// form a match from the current queue (called when queue enters RESERVED)
export function formFromQueue(queuePlayers) {
  if (!current || current.state !== State.RESERVED) {
    // auto-create if none exists
    if (!current) {
      current = createMatch();
      current.state = State.REGISTERED;
    }
  }
  // assign players to teams (alternating)
  const players = queuePlayers.map(q => q.playerId);
  for (let i = 0; i < players.length; i++) {
    const team = i % 2 === 0 ? "A" : "B";
    current.teams[team].push(players[i]);
    current.players.push({
      entityId: players[i],
      team,
      name: queuePlayers[i].name || "player",
      alive: true,
      eliminatedAt: null,
      weapon: "fists",
    });
  }
  // transition to VOTING (map vote) or directly to INTRODUCTION if no vote needed
  current.state = State.VOTING;
  // start a map vote if there are options
  // (voting.js handles this; here we just set state)
  return current;
}

export function getMatch() { return current; }
export function getMatchState() { return current ? current.state : null; }
export function isMatchActive() {
  return current && (current.state === State.ACTIVE || current.state === State.ELIMINATED);
}

// ---- state machine tick ----
export function tickMatch() {
  if (!current) return;
  switch (current.state) {
    case State.REGISTERED:
      // wait for external transition (formFromQueue or manual)
      break;
    case State.VOTING:
      // map vote; when vote ends, move to INTRODUCTION
      // voting.js handles the vote; here we poll
      if (typeof S !== "undefined" && S.voting && S.voting.selectedMap) {
        current.map = S.voting.selectedMap;
        current.state = State.INTRODUCTION;
        current.introTimer = INTRO_DURATION;
      }
      break;
    case State.INTRODUCTION:
      current.introTimer -= 1 / 60;
      if (current.introTimer <= 0) {
        current.state = State.COUNTDOWN;
        current.countdownRemaining = MATCH_COUNTDOWN;
        current.matchStartTime = Date.now();
      }
      break;
    case State.COUNTDOWN:
      current.countdownRemaining -= 1 / 60;
      if (current.countdownRemaining <= 0) {
        current.countdownRemaining = 0;
        current.state = State.ACTIVE;
        onMatchStart();
      }
      break;
    case State.ACTIVE:
      // gameplay happens in game loop (index.js); this is just state tracking
      // check elimination conditions
      checkElimination();
      break;
    case State.ELIMINATED:
      // wait for match end (short delay then COMPLETED)
      if (!current.matchEndTime) {
        current.matchEndTime = Date.now();
      }
      if (Date.now() - current.matchEndTime > 3000) {
        current.state = State.COMPLETED;
        onMatchComplete();
      }
      break;
    case State.COMPLETED:
      // results shown; external code clears match
      break;
  }
}

function checkElimination() {
  // if one team is fully eliminated, the other team wins
  const teamAAlive = current.players.filter(p => p.team === "A" && p.alive);
  const teamBAlive = current.players.filter(p => p.team === "B" && p.alive);
  if (teamAAlive.length === 0 && teamBAlive.length > 0) {
    current.winningTeam = "B";
    current.reason = "elimination";
    current.state = State.ELIMINATED;
    onTeamEliminated("A");
  } else if (teamBAlive.length === 0 && teamAAlive.length > 0) {
    current.winningTeam = "A";
    current.reason = "elimination";
    current.state = State.ELIMINATED;
    onTeamEliminated("B");
  } else if (teamAAlive.length === 0 && teamBAlive.length === 0) {
    current.reason = "draw";
    current.state = State.ELIMINATED;
  }
}

function onTeamEliminated(team) {
  // show elimination notice
  if (typeof S !== "undefined" && S.ui && typeof S.ui.eliminatedNotice === "function") {
    S.ui.eliminatedNotice(team);
  }
}

function onMatchStart() {
  if (typeof S !== "undefined" && S.ui && typeof S.ui.matchStart === "function") {
    S.ui.matchStart(current.mode, current.map);
  }
  // mark arena as active
  if (current.arenaName) {
    ARENAS.markArenaActive(current.arenaName);
  }
}

function onMatchComplete() {
  if (typeof S !== "undefined" && S.ui && typeof S.ui.matchComplete === "function") {
    S.ui.matchComplete(current.winningTeam, current.reason);
  }
  // record stats
  ARENAS.markArenaPlayed(current.arenaName || "unknown");
  ARENAS.recordCodPoint(current.players.filter(p => p.alive).length * 10);
}

// ---- player elimination (called from eliminations.js) ----
export function eliminatePlayer(entityId, killerId, weapon, killfeedEntry) {
  if (!current) return;
  const player = current.players.find(p => p.entityId === entityId);
  if (!player || !player.alive) return;
  player.alive = false;
  player.eliminatedAt = Date.now();
  player.weapon = weapon || player.weapon;
  current.eliminated.push(entityId);
  if (killfeedEntry) {
    current.killfeed.push(killfeedEntry);
  }
}

export function respawnPlayer(entityId) {
  if (!current) return;
  const player = current.players.find(p => p.entityId === entityId);
  if (!player) return;
  player.alive = true;
  player.eliminatedAt = null;
}

export function clearMatch() {
  current = null;
}

// ---- killfeed ----
export function addKillfeedEntry(entry) {
  if (!current) return;
  current.killfeed.push(entry);
  // cap at 20 entries
  if (current.killfeed.length > 20) {
    current.killfeed.shift();
  }
}

export function getKillfeed() {
  return current ? current.killfeed.slice() : [];
}
