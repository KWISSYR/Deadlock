// arenas.js — clickable venue tiles + manager
import { MAP_META } from "./config.js";

const ARENAS = {
  get total() { return this._total; },
  set total(n) { this._total = n; },
  get active() { return this._active; },
  set active(n) { this._active = n; },
  get played() { return this._played; },
  set played(n) { this._played = n; },
  get drawn() { return this._drawn; },
  set drawn(n) { this._drawn = n; },
  get codPoints() { return this._codPoints; },
  set codPoints(n) { this._codPoints = n; },
  get bestTime() { return this._bestTime; },
  set bestTime(n) { this._bestTime = n; },
};
Object.assign(ARENAS, {
  _total: 0, _active: 0, _played: 0, _drawn: 0,
  _codPoints: 0, _bestTime: 0,
});

const BUILT = [];        // [{name, mode, corner, w, h, spawns, spectator, centre}]
const RESERVED = null;   // {name, mode} while a vote+reserve is in flight

// ---- venue tile helpers (used from modes.js when placing modes) ----
function arenaTileCount() { return BUILT.length; }
function arenaTileIndexById(id) { return BUILT.findIndex(a => a.id === id); }

function registerArena(name, meta) {
  const entry = {
    id: BUILT.length + 1,
    name,
    mode: meta.mode,
    corner: meta.corner,
    w: meta.w,
    h: meta.h,
    spawns: meta.spawns,
    spectator: meta.spectator,
    centre: meta.centre,
    seed: meta.seed || 0,
    builtAt: Date.now(),
  };
  BUILT.push(entry);
  ARENAS.total += 1;
  ARENAS.drawn += 1;
  return entry;
}

function markArenaActive(name) {
  ARENAS.active += 1;
}

function markArenaPlayed(name) {
  ARENAS.played += 1;
}

function recordCodPoint(value) { ARENAS.codPoints += value; }
function recordBestTime(seconds) {
  if (!AREAS.bestTime || seconds < ARENAS.bestTime) ARENAS.bestTime = seconds;
}

function topScores(limit = 5) {
  // placeholder — real leaderboard reads storage/leaderboard.json
  return BUILT.slice(-limit).map(a => ({
    name: a.name,
    mode: a.mode,
    played: ARENAS.played,
    codPoints: ARENAS.codPoints,
  }));
}

export {
  ARENAS,
  BUILT,
  RESERVED,
  registerArena,
  markArenaActive,
  markArenaPlayed,
  recordCodPoint,
  recordBestTime,
  topScores,
  arenaTileCount,
  arenaTileIndexById,
};
