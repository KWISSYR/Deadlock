// network.js — latency measurement, snapshot queuing, replay viewer, spectate-CTS handoff
// Measures ping, queues snapshots for replay, provides spectate handoff.

// ---- latency ----
let pingHistory = []; // recent ping values (ms)
const PING_SAMPLES = 10;

export function recordPing(ms) {
  pingHistory.push(ms);
  if (pingHistory.length > PING_SAMPLES) pingHistory.shift();
}

export function getPing() {
  if (pingHistory.length === 0) return 0;
  // return median
  const sorted = [...pingHistory].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted[mid];
}

export function getAvgPing() {
  if (pingHistory.length === 0) return 0;
  const sum = pingHistory.reduce((a, b) => a + b, 0);
  return Math.round(sum / pingHistory.length);
}

// ---- snapshot queuing (for replay) ----
const snapshots = []; // { tick: number, state: object, time: number }
const MAX_SNAPSHOTS = 300;

export function queueSnapshot(tick, state) {
  snapshots.push({ tick, state, time: Date.now() });
  if (snapshots.length > MAX_SNAPSHOTS) {
    snapshots.shift();
  }
}

export function getSnapshots() {
  return snapshots.slice();
}

export function clearSnapshots() {
  snapshots.length = 0;
}

// ---- replay viewer ----
export function getReplay(tickStart, tickEnd) {
  return snapshots.filter(s => s.tick >= tickStart && s.tick <= tickEnd);
}

export function playReplay(ticks, onFrame) {
  // In production: step through snapshots and call onFrame for each
  // For now: no-op
  if (typeof S !== "undefined" && S.replay && typeof S.replay.play === "function") {
    S.replay.play(ticks);
  }
}

// ---- spectate-CTS handoff ----
// CTS = "Connect To Server" — when spectating, hand off to the game server
let spectating = false;
let spectateTarget = null; // entityId of player being spectated

export function startSpectating(entityId, targetEntityId) {
  spectating = true;
  spectateTarget = targetEntityId;
  if (typeof S !== "undefined" && S.api && typeof S.api.startSpectating === "function") {
    S.api.startSpectating(entityId, targetEntityId);
  }
}

export function stopSpectating(entityId) {
  spectating = false;
  spectateTarget = null;
  if (typeof S !== "undefined" && S.api && typeof S.api.stopSpectating === "function") {
    S.api.stopSpectating(entityId);
  }
}

export function isSpectating() { return spectating; }
export function getSpectateTarget() { return spectateTarget; }

// ---- CTS handoff (connect to server from spectate) ----
export function ctsHandoff(entityId, serverId) {
  // In production: S.connectToServer(serverId) or similar
  if (typeof S !== "undefined" && S.api && typeof S.api.connectToServer === "function") {
    S.api.connectToServer(entityId, serverId);
  }
}

// ---- tick (latency measurement) ----
export function tickNetwork(dt) {
  // Record ping from heartbeat (connection.js sends heartbeat)
  // This is called from the game loop
  // In production: measure actual round-trip time
}
