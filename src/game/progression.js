// progression.js — XP, level, unlock tracking per player
// XP gained from eliminations, wins, draws. Levels unlock cosmetics / perks.

const LEVEL_XP = [
  0, 100, 250, 500, 900, 1400, 2000, 2800, 3700, 4800,
  6000, 7500, 9200, 11200, 13500, 16200, 19300, 22900, 27000, 31800,
  37500, 44200, 52000, 61000, 71500, 83500, 97000, 112500, 130000, 150000,
];

const PERK_POINTS_PER_LEVEL = 3; // per-level perk slots

// ---- per-player progression (in-memory; persisted to storage.js on change) ----
const PROGRESSION = new Map(); // entityId -> { xp, level, perkPoints, kills, wins, draws, matchesPlayed }

export function get(entityId) {
  return PROGRESSION.get(entityId) || null;
}

export function init(entityId) {
  if (PROGRESSION.has(entityId)) return;
  PROGRESSION.set(entityId, {
    xp: 0,
    level: 1,
    perkPoints: 0,
    kills: 0,
    wins: 0,
    draws: 0,
    matchesPlayed: 0,
  });
}

export function addXp(entityId, amount) {
  const p = PROGRESSION.get(entityId);
  if (!p) return;
  p.xp += amount;
  const newLevel = computeLevel(p.xp);
  if (newLevel > p.level) {
    p.level = newLevel;
    p.perkPoints += PERK_POINTS_PER_LEVEL;
    onLevelUp(entityId, p.level);
  }
}

export function addKill(entityId) {
  const p = PROGRESSION.get(entityId);
  if (p) p.kills += 1;
}

export function addWin(entityId) {
  const p = PROGRESSION.get(entityId);
  if (p) { p.wins += 1; p.matchesPlayed += 1; }
}

export function addDraw(entityId) {
  const p = PROGRESSION.get(entityId);
  if (p) { p.draws += 1; p.matchesPlayed += 1; }
}

export function addMatchPlayed(entityId) {
  const p = PROGRESSION.get(entityId);
  if (p) p.matchesPlayed += 1;
}

export function computeLevel(xp) {
  let level = 1;
  for (let i = LEVEL_XP.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_XP[i]) { level = i + 1; break; }
  }
  return level;
}

export function getXpForNextLevel(entityId) {
  const p = PROGRESSION.get(entityId);
  if (!p) return 0;
  const next = p.level; // 1-based index into LEVEL_XP
  if (next >= LEVEL_XP.length) return Infinity;
  return LEVEL_XP[next] - p.xp;
}

export function spendPerkPoint(entityId) {
  const p = PROGRESSION.get(entityId);
  if (!p || p.perkPoints <= 0) return false;
  p.perkPoints -= 1;
  return true;
}

// ---- called when a player levels up (HUD notification) ----
function onLevelUp(entityId, level) {
  if (typeof S !== "undefined" && S.ui && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText(entityId, `Level ${level} reached!`);
  }
}

// ---- match-end progression: award XP based on result ----
export function awardMatchXp(entityId, won, draws) {
  init(entityId);
  if (won) {
    addXp(entityId, 150);
    addWin(entityId);
  } else if (draws) {
    addXp(entityId, 75);
    addDraw(entityId);
  } else {
    addXp(entityId, 30);
    addMatchPlayed(entityId);
  }
}

// ---- elimination XP (small, per kill) ----
export function awardKillXp(entityId) {
  init(entityId);
  addXp(entityId, 25);
  add킬(entityId);
}

// ---- reads for HUD ----
export function getLevel(entityId) {
  const p = PROGRESSION.get(entityId);
  return p ? p.level : 1;
}

export function getXp(entityId) {
  const p = PROGRESSION.get(entityId);
  return p ? p.xp : 0;
}

export function getKills(entityId) {
  const p = PROGRESSION.get(entityId);
  return p ? p.kills : 0;
}

export function getWins(entityId) {
  const p = PROGRESSION.get(entityId);
  return p ? p.wins : 0;
}

// ---- persist / load (delegated to storage.js) ----
export function save(entityId) {
  if (typeof S !== "undefined" && S.storage && typeof S.storage.saveProgression === "function") {
    const p = PROGRESSION.get(entityId);
    if (p) S.storage.saveProgression(entityId, p);
  }
}

export function load(entityId) {
  if (typeof S !== "undefined" && S.storage && typeof S.storage.loadProgression === "function") {
    const data = S.storage.loadProgression(entityId);
    if (data) {
      PROGRESSION.set(entityId, data);
    }
  }
}
