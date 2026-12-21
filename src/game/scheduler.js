// scheduler.js — background task scheduler for ambient ticks + map reload scheduling
// Runs ambient loops (fountain sounds, particle cleanup) on a low-frequency timer.

import { tickSounds, ambientTimer } from "./sounds.js";
import { tickParticles } from "./particles.js";

const FPS = 60;
const AMBIENT_INTERVAL = 1; // seconds between ambient ticks

let running = false;
let lastTime = 0;
let ambientAccum = 0;
let fountainActive = false;
let fountainPositions = []; // set by modes.js when building fountains

// ---- start the scheduler (called from index.js) ----
export function start() {
  if (running) return;
  running = true;
  lastTime = performance.now();
  tick();
}

// ---- stop ----
export function stop() {
  running = false;
}

// ---- main tick loop (called via requestAnimationFrame or setInterval) ----
export function tick() {
  if (!running) return;
  const now = performance.now();
  const dt = Math.min(0.1, (now - lastTime) / 1000); // cap dt to avoid spiral
  lastTime = now;

  // ambient tick
  ambientAccum += dt;
  if (ambientAccum >= AMBIENT_INTERVAL) {
    ambientAccum = 0;
    tickSounds(dt, fountainActive);
    tickParticles(fountainPositions);
  }

  // schedule next frame
  requestAnimationFrame(tick);
}

// ---- set fountain active state (called by modes.js when a fountain is built) ----
export function setFountainActive(active) {
  fountainActive = active;
}

export function setFountainPositions(positions) {
  fountainPositions = positions;
}

// ---- reload maps (admin trigger) ----
export function reloadMaps() {
  // signal to modes.js / manager to rebuild
  if (typeof S !== "undefined" && S.modes && typeof S.modes.reload === "function") {
    S.modes.reload();
  }
}

// ---- schedule a one-shot task after N ms ----
const PENDING = [];
export function after(ms, fn) {
  const id = Date.now() + Math.random();
  PENDING.push({ id, ms, fn, start: Date.now() });
  return id;
}

export function tickPending() {
  for (let i = PENDING.length - 1; i >= 0; i--) {
    const p = PENDING[i];
    if (Date.now() - p.start >= p.ms) {
      p.fn();
      PENDING.splice(i, 1);
    }
  }
}

// ---- interval (repeated task) ----
const INTERVALS = [];
export function every(ms, fn) {
  const id = Date.now() + Math.random();
  INTERVALS.push({ id, ms, fn, last: Date.now() });
  return id;
}

export function tickIntervals() {
  for (const iv of INTERVALS) {
    if (Date.now() - iv.last >= iv.ms) {
      iv.fn();
      iv.last = Date.now();
    }
  }
}

// ---- integrate pending + intervals into main tick ----
export function integratedTick() {
  tickPending();
  tickIntervals();
}

// ---- override the main tick to also run integrated tasks ----
export function startIntegrated() {
  const orig = tick;
  // We patch the tick function to also run integrated tasks
  // (In production, this is done by wrapping the rAF callback)
  running = true;
  lastTime = performance.now();
  integratedLoop();
}

function integratedLoop() {
  if (!running) return;
  const now = performance.now();
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  ambientAccum += dt;
  if (ambientAccum >= AMBIENT_INTERVAL) {
    ambientAccum = 0;
    tickSounds(dt, fountainActive);
    tickParticles(fountainPositions);
  }
  tickPending();
  tickIntervals();

  requestAnimationFrame(integratedLoop);
}
