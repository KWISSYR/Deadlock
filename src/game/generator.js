// generator.js — incremental world-build scheduler for DEADLOCK.
// Jobs are generator functions that yield { type: "blocks", blockCount } or
// { type: "sleep" } or { type: "done" }. The scheduler advances one job per tick
// within CONFIG.buildBudgetMs of api.now().
//
// IMPORTANT: generator functions (function*) may not be fully supported in all
// Bloxd QuickJS versions. If they are not, replace each buildX function with a
// step-function form (buildXStep(state)) and store state in the job object.
// This is documented in KNOWN-LIMITATIONS.md and INSTALL.md.
//
// In the Node simulation (scripts/sim.mjs), the mock api provides isBlockInLoadedChunk
// always returning true, so generators run to completion.

import { CONFIG } from "./config.js";
import { logError } from "./state.js";

// --- Build job state ---

export function createJob(name, generatorFn, totalEstimate) {
  return {
    name,
    generatorFn,
    generator: null,
    done: false,
    error: null,
    step: 0,
    totalEstimate: totalEstimate || 100,
    blocksPlaced: 0,
    startedAt: 0,
    finishedAt: 0
  };
}

// --- Scheduler state (lives in S.generator) ---

export function schedulerInit() {
  const g = S.generator;
  g.running = false;
  g.jobs = [];
  g.currentJob = null;
  g.currentStep = 0;
  g.totalSteps = 0;
  g.budgetMs = CONFIG.buildBudgetMs;
  g.lastAdvanceAt = 0;
  g.errors = [];
  g.builtStructures = {};
  g.buildStatus = {};
}

// Queue a job. Returns the job object.
export function schedulerQueue(name, generatorFn, totalEstimate) {
  const job = createJob(name, generatorFn, totalEstimate);
  S.generator.jobs.push(job);
  S.generator.buildStatus[name] = { status: "queued", progress: 0, blocksPlaced: 0 };
  return job;
}

// Start processing the queue. Called once from init.
export function schedulerStart() {
  S.generator.running = true;
  S.generator.lastAdvanceAt = 0;
  // Start first job if none active
  if (!S.generator.currentJob && S.generator.jobs.length > 0) {
    schedulerStartJob(S.generator.jobs[0]);
  }
}

// Pause the scheduler.
export function schedulerPause() {
  S.generator.running = false;
}

// Resume.
export function schedulerResume() {
  S.generator.running = true;
  S.generator.lastAdvanceAt = 0;
}

// Stop and clear.
export function schedulerStop() {
  S.generator.running = false;
  S.generator.jobs = [];
  S.generator.currentJob = null;
  S.generator.buildStatus = {};
}

// Advance the scheduler by one tick. Called from the main tick callback.
export function schedulerTick(now) {
  const g = S.generator;
  if (!g.running || g.budgetMs <= 0) return;
  const budget = g.budgetMs;
  const elapsed = now - g.lastAdvanceAt;
  if (elapsed < budget) return;
  g.lastAdvanceAt = now;

  // If no active job, start next queued one.
  if (!g.currentJob) {
    if (g.jobs.length > 0) {
      schedulerStartJob(g.jobs[0]);
    }
    return;
  }

  const job = g.currentJob;
  if (job.done) {
    // Mark complete, move to next.
    g.builtStructures[job.name] = true;
    g.buildStatus[job.name] = { status: "done", progress: 100, blocksPlaced: job.blocksPlaced };
    g.currentJob = null;
    g.jobs.shift();
    if (g.jobs.length > 0) {
      schedulerStartJob(g.jobs[0]);
    }
    return;
  }

  // Advance the generator for the budget window.
  let stepsThisTick = 0;
  const MAX_STEPS_PER_TICK = 500; // safety cap
  try {
    while (!job.done && stepsThisTick < MAX_STEPS_PER_TICK) {
      if (!job.generator) break;
      const result = job.generator.next();
      stepsThisTick++;
      if (result.done) {
        job.done = true;
        job.finishedAt = now;
        break;
      }
      // Count blocks placed from yielded objects.
      if (result.value && result.value.type === "blocks") {
        job.blocksPlaced += result.value.count || 0;
      }
      job.step++;
      // Check if we've spent enough — yield-based scheduling respects the
      // generator's own pacing (it yields after each unit).
      // With no async, we process the whole job per tick (budget-limited only).
      // The budget limits how many ticks we run; generators pace themselves.
      break; // one unit per tick to allow interleaving with other tick work
    }
  } catch (e) {
    job.error = e;
    logError(e);
    g.errors.push({ job: job.name, error: e && e.message ? e.message : String(e), at: now });
    job.done = true;
  }

  // Update status
  const progress = job.totalEstimate > 0
    ? Math.min(100, Math.round((job.step / job.totalEstimate) * 100))
    : 0;
  g.buildStatus[job.name] = {
    status: job.error ? "error" : (job.done ? "done" : "running"),
    progress,
    blocksPlaced: job.blocksPlaced,
    error: job.error ? (job.error.message || String(job.error)) : null
  };
  g.currentStep = job.step;
}

function schedulerStartJob(job) {
  job.generator = job.generatorFn();
  job.startedAt = S.generator.lastAdvanceAt || Date.now ? Date.now() : 0;
  job.done = false;
  job.error = null;
  S.generator.currentJob = job;
  S.generator.buildStatus[job.name] = { status: "running", progress: 0, blocksPlaced: 0 };
}

// --- Builder wrapper for generators ---

// makeGeneratorBuilder(api, origin, region, opts) returns a builder object
// that generators use to place blocks. The builder counts blocks for progress.
export function makeGeneratorBuilder(api, origin, region, ctx) {
  const blocks = [];
  let count = 0;
  let lastYieldAt = 0;

  function checkRegion(x, y, z) {
    if (!region) return true;
    return x >= region.minX && x <= region.maxX &&
      y >= region.minY && y <= region.maxY &&
      z >= region.minZ && z <= region.maxZ;
  }

  function put(x, y, z, blockName) {
    const tx = origin ? x + origin[0] : x;
    const ty = origin ? y + origin[1] : y;
    const tz = origin ? z + origin[2] : z;
    if (!checkRegion(tx, ty, tz)) return;
    if (!api.isBlockInLoadedChunk(tx, ty, tz)) return;
    api.setBlock(tx, ty, tz, blockName);
    count++;
  }

  function box(x1, y1, z1, x2, y2, z2, blockName) {
    const rx1 = origin ? x1 + origin[0] : x1;
    const ry1 = origin ? y1 + origin[1] : y1;
    const rz1 = origin ? z1 + origin[2] : z1;
    const rx2 = origin ? x2 + origin[0] : x2;
    const ry2 = origin ? y2 + origin[1] : y2;
    const rz2 = origin ? z2 + origin[2] : z2;
    if (!checkRegion(rx1, ry1, rz1) || !checkRegion(rx2, ry2, rz2)) {
      // Fall back to per-block
      const [sx1, sx2] = rx1 < rx2 ? [rx1, rx2] : [rx2, rx1];
      const [sy1, sy2] = ry1 < ry2 ? [ry1, ry2] : [ry2, ry1];
      const [sz1, sz2] = rz1 < rz2 ? [rz1, rz2] : [rz2, rz1];
      for (let x = sx1; x <= sx2; x++)
        for (let y = sy1; y <= sy2; y++)
          for (let z = sz1; z <= sz2; z++) put(x - (origin ? origin[0] : 0), y - (origin ? origin[1] : 0), z - (origin ? origin[2] : 0), blockName);
      return;
    }
    if (!api.isBlockInLoadedChunk(rx1, ry1, rz1) || !api.isBlockInLoadedChunk(rx2, ry2, rz2)) {
      const [sx1, sx2] = rx1 < rx2 ? [rx1, rx2] : [rx2, rx1];
      const [sy1, sy2] = ry1 < ry2 ? [ry1, ry2] : [ry2, ry1];
      const [sz1, sz2] = rz1 < rz2 ? [rz1, rz2] : [rz2, rz1];
      for (let x = sx1; x <= sx2; x++)
        for (let y = sy1; y <= sy2; y++)
          for (let z = sz1; z <= sz2; z++) put(x - (origin ? origin[0] : 0), y - (origin ? origin[1] : 0), z - (origin ? origin[2] : 0), blockName);
      return;
    }
    api.setBlockRect(rx1, ry1, rz1, rx2, ry2, rz2, blockName);
    const vol = Math.abs((rx2 - rx1 + 1) * (ry2 - ry1 + 1) * (rz2 - rz1 + 1));
    count += vol;
  }

  // Yield helper: generators call this to yield control back to the scheduler.
  // In Bloxd, the generator's .next() is called once per tick, so yielding
  // doesn't add real async — it just marks the boundary for progress tracking.
  function yieldBlocks(blockCount) {
    count += blockCount || 0;
    return { type: "blocks", count: blockCount || 0 };
  }

  // Transform helper for mirrored builds.
  function transformCoords(x, y, z) {
    let nx = x,
      ny = y,
      nz = z;
    if (ctx) {
      if (ctx.angle) {
        const rad = ctx.angle * Math.PI / 180;
        const c = Math.cos(rad),
          s = Math.sin(rad);
        const dx = x - (ctx.originX || 0);
        const dz = z - (ctx.originZ || 0);
        nx = (ctx.originX || 0) + dx * c - dz * s;
        nz = (ctx.originZ || 0) + dx * s + dz * c;
      }
      if (ctx.mirrorX) nx = (ctx.mirrorOriginX || 0) + ((ctx.mirrorOriginX || 0) - nx);
      if (ctx.mirrorZ) nz = (ctx.mirrorOriginZ || 0) + ((ctx.mirrorOriginZ || 0) - nz);
    }
    return [nx, ny, nz];
  }

  return { put, box, count: () => count, yieldBlocks, transformCoords, blocks };
}

// --- Utility: wait for chunks ---

// In the real game, this is handled by checking isBlockInLoadedChunk before each put.
// The onChunkLoaded callback triggers a rebuild attempt. This is set up in index.js.
export function onChunkLoadedHandler(chunkId, chunk, wasPersisted) {
  // Attempt to resume a paused build if chunks are now loaded.
  if (S.generator && !S.generator.running && S.generator.jobs.length > 0) {
    // Don't auto-resume; admin controls that.
  }
}
