// state.js — single mutable state object S, exported as S.
// Every module reads/writes S. No duplicated state anywhere.

export const S = {
  // Players: playerId -> { dbId, name, team, role, matchId, arenaOrigin,
  //   alive, eliminated, eliminatedBy, eliminatedCause, eliminatedTime,
  //   spectator, inLobby, inMatch, queueSlot, queuePad, queueMode,
  //   weapons: { revolver: null|itemName, knife: null|itemName },
  //   knifeState: { mode, cooldownUntil, projectileId },
  //   revolverState: { cooldownUntil, reloadingUntil, lastShotAt },
  //   hud: { revolver: "", knife: "" }, stats, cosmetics, settings }
  players: {},

  // Active match IDs in order
  matchIds: [],

  // Matches: matchId -> {
  //   id, arenaId, arenaOrigin, state, teams: { A: [], B: [] },
  //   scores: { A: 0, B: 0 }, round, roundState, roundTimer,
  //   roleMap: { playerId: "REVOLVER"|"KNIFE" }, projectiles: [],
  //   vote: { options, votes, endsAt }, map, private, leavers: {},
  //   roundEndAt, intermissionAt, introEndAt, suddenDeathStartAt,
  //   startedAt, finishedAt, rewardsGiven: {}, roundDraw: false,
  //   roundEnded: false, paused: false, participants: []
  // }
  matches: {},

  // Arena state: arenaOrigin -> { map, copyIndex, state: "UNBUILT"|"FREE"|"RESERVED"|"IN_USE"|"MAINTENANCE",
  //   built: bool, buildJob: null|generatorState }
  arenas: {},

  // Projectile entities: projectileId -> {
  //   id, ownerId, matchId, type: "KNIFE", pos, dir, speed, radius,
  //   distance, maxRange, alive, entityId, trailTimer
  // }
  projectiles: {},

  // Generator scheduler state
  generator: {
    running: false,
    jobs: [],
    currentJob: null,
    currentStep: 0,
    totalSteps: 0,
    budgetMs: 0,
    lastAdvanceAt: 0,
    errors: [],
    builtStructures: {},
    buildStatus: {}
  },

  // Lobby DB-persisted data (mirrored in memory; persisted under key "dl1w")
  lobbyData: {
    banList: {}, // dbId -> { reason, bannedAt }
    globalTop: { eliminations: [], wins: [], streak: [] },
    buildFlags: {}, // which structures are built
    arenaBuilds: {} // origin -> { map, copyIndex, built: bool }
  },

  // Queue state per pad index: { mode, team, state, players: [], countdownAt, lastPollAt }
  queues: [],

  // Admin
  admin: {
    pendingConfirm: {}, // dbId -> { action, args, at }
    frozenPlayers: {}, // playerId -> true
    mutedPlayers: {}, // playerId -> untilMs
    devMode: false,
    disabledQueues: false,
    lockedServer: false,
    testTargets: [], // { id, pos, box }
    buildMode: false
  },

  // FX budget (reset each tick)
  fxBudget: 0,

  // Errors ring buffer (max 20)
  errors: [],

  // Session stats (not persisted)
  session: {
    playersOnline: 0,
    totalEliminations: 0,
    totalRoundWins: 0
  }
};

// Player state factory — called when a player joins.
export function createPlayerState(dbId, name, playerId) {
  return {
    dbId,
    name,
    playerId,
    team: null,
    role: null,
    matchId: null,
    arenaOrigin: null,
    alive: true,
    eliminated: false,
    eliminatedBy: null,
    eliminatedCause: null,
    eliminatedTime: 0,
    spectator: false,
    inLobby: true,
    inMatch: false,
    queueSlot: null,
    queuePad: null,
    queueMode: null,
    weapons: { revolver: null, knife: null },
    knifeState: { mode: "READY", cooldownUntil: 0, projectileId: null },
    revolverState: { cooldownUntil: 0, reloadingUntil: 0, lastShotAt: 0 },
    hud: { revolver: "", knife: "" },
    stats: {
      eliminations: 0,
      deaths: 0,
      wins: 0,
      losses: 0,
      matches: 0,
      roundsWon: 0,
      revolverKills: 0,
      knifeKills: 0,
      thrownKnifeKills: 0,
      currentStreak: 0,
      bestStreak: 0,
      coins: 0,
      xp: 0,
      level: 1,
      ownedCosmetics: {},
      equippedCosmetics: { tracer: null, trail: null, elimination: null, title: null },
      settings: {}
    },
    cosmetics: { tracer: "Classic Gold", trail: "Classic Red", elimination: "Spark Burst", title: null },
    settings: { movementBonus: false }
  };
}

// Error logging — rate-limited ring buffer.
export function logError(err) {
  const e = S.errors;
  if (e.length >= 20) e.shift();
  e.push({
    at: Date.now ? Date.now() : 0,
    msg: err && err.message ? `${err.name}: ${err.message}` : String(err)
  });
}

// Reward idempotency key
export function rewardKey(matchId, round, playerId, rewardType) {
  return `${matchId}:${round}:${playerId}:${rewardType}`;
}
