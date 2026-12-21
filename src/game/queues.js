// queues.js — 8 clickable queue pads + queue state machine
// Pads are placed by mode.js at build time; this module tracks occupants + state.

const PADS = []; // 8 entries, populated by initPads
const QUEUE_TICK = 60; // Hz assumed for countdown math

const MIN_PLAYERS = 4;   // 2v2 threshold — mode-dependent in production
const COUNTDOWN_SECONDS = 10;

const State = Object.freeze({
  EMPTY: "EMPTY",
  WAITING: "WAITING",
  READY: "READY",
  COUNTDOWN: "COUNTDOWN",
  RESERVED: "RESERVED",
  TRANSFERRING: "TRANSFERRING",
});

let currentState = State.EMPTY;
let countdownRemaining = 0;   // seconds
let queuedPlayers = [];       // [{playerId, padId, name}]
let padOccupant = [null, null, null, null, null, null, null, null]; // by pad id (1-based index)

// ---- pad lifecycle ----
export function initPads() {
  for (let i = 0; i < 8; i++) {
    PADS[i] = { id: i + 1, corner: null, w: 4, h: 2 };
    padOccupant[i] = null;
  }
}

// called by mode.js after placing a pad entity at (cx,cy)
export function placePad(padId, corner) {
  const idx = padId - 1;
  if (idx < 0 || idx >= 8) return;
  PADS[idx].corner = corner;
}

function padById(id) {
  const idx = id - 1;
  if (idx < 0 || idx >= 8) return null;
  return PADS[idx];
}

function occupantPadIndex(playerId) {
  for (let i = 0; i < 8; i++) {
    if (padOccupant[i] === playerId) return i;
  }
  return -1;
}

// proximity check: player feet inside pad bounding box (with tolerance)
function playerOnPad(player, pad) {
  if (!pad || !pad.corner) return false;
  const [cx, cy] = pad.corner;
  return (
    player.x >= cx - 0.5 &&
    player.x < cx + pad.w + 0.5 &&
    player.y >= cy - 0.5 &&
    player.y < cy + pad.h + 0.5
  );
}

// called per tick from the game loop (index.js)
export function tickQueues() {
  // 1. reassign occupants based on current positions
  reassignOccupants();

  // 2. run state machine
  switch (currentState) {
    case State.EMPTY:
      if (queuedPlayers.length > 0) transition(State.WAITING);
      break;
    case State.WAITING:
      if (queuedPlayers.length >= MIN_PLAYERS) {
        transition(State.READY);
      } else if (queuedPlayers.length === 0) {
        transition(State.EMPTY);
      }
      break;
    case State.READY:
      // brief pause before countdown begins
      transition(State.COUNTDOWN);
      countdownRemaining = COUNTDOWN_SECONDS;
      break;
    case State.COUNTDOWN:
      countdownRemaining -= 1 / QUEUE_TICK;
      if (countdownRemaining <= 0) {
        countdownRemaining = 0;
        transition(State.RESERVED);
        onQueueReserved();
      }
      break;
    case State.RESERVED:
      // match is being handed off; stay until external code clears
      break;
    case State.TRANSFERRING:
      // waiting for match to take ownership; external code transitions back
      break;
  }
}

function reassignOccupants() {
  // clear current assignments
  for (let i = 0; i < 8; i++) padOccupant[i] = null;
  queuedPlayers = [];

  // S.queue.players is the live player list (set in index.js)
  const players = (typeof S !== "undefined" && S.queue && S.queue.players) ? S.queue.players : [];
  for (const p of players) {
    for (let i = 0; i < 8; i++) {
      if (playerOnPad(p, PADS[i])) {
        padOccupant[i] = p.entityId;
        queuedPlayers.push({ playerId: p.entityId, padId: PADS[i].id, name: p.name || "unknown" });
        break;
      }
    }
  }
}

function transition(next) {
  if (next === currentState) return;
  currentState = next;
  countdownRemaining = 0;
}

// called when queue enters RESERVED (countdown finished)
function onQueueReserved() {
  // notify players via HUD — the "1 pad reserved" style warning
  const players = (typeof S !== "undefined" && S.queue && S.queue.players) ? S.queue.players : [];
  for (const p of players) {
    // S.ui.queueWarning(p.entityId, "1 pad reserved");  — hooked by hud.js
    if (typeof S !== "undefined" && S.ui && typeof S.ui.queueWarning === "function") {
      S.ui.queueWarning(p.entityId, "1 pad reserved");
    }
  }
  // hand off to matches.js to form a match
  if (typeof S !== "undefined" && S.matches && typeof S.matches.formFromQueue === "function") {
    S.matches.formFromQueue(queuedPlayers);
  }
}

// ---- public read API ----
export function getQueueState() { return currentState; }
export function getQueueCount() { return queuedPlayers.length; }
export function getQueuePlayers() { return queuedPlayers.slice(); }
export function getCountdownRemaining() { return countdownRemaining; }
export function isQueueActive() {
  return currentState === State.WAITING || currentState === State.READY ||
         currentState === State.COUNTDOWN || currentState === State.RESERVED ||
         currentState === State.TRANSFERRING;
}

// called by matches.js when a match is formed and players leave the queue
export function clearQueue() {
  for (let i = 0; i < 8; i++) padOccupant[i] = null;
  queuedPlayers = [];
  currentState = State.EMPTY;
  countdownRemaining = 0;
}

// called when a player leaves (disconnect, spectate, etc.) to drop them from a pad
export function dropPlayer(playerId) {
  const idx = occupantPadIndex(playerId);
  if (idx >= 0) {
    padOccupant[idx] = null;
    queuedPlayers = queuedPlayers.filter(q => q.playerId !== playerId);
  }
}
