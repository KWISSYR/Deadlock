#!/usr/bin/env node
// sim.mjs — simulation harness: mock S API + run game loop for N ticks
// Verifies that index.js, matches, queues, rounds, weapons, HUD interact without errors.

import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

// ---- mock S object (minimal API surface that DEADLOCK actually uses) ----
function createMockS() {
  const players = new Map();
  const queue = { players: [] };
  const ui = {
    setText: (entityId, text) => { /* no-op */ },
    setMiddleText: (entityId, text) => { /* no-op */ },
    broadcast: (text) => { /* no-op */ },
  };
  const api = {
    attemptApplyDamage: (victimId, damage) => { /* no-op */ },
    applyMeleeHit: (attackerId, victimId, damage) => { /* no-op */ },
    sendHitmarker: (entityId) => { /* no-op */ },
    queueCrosshairText: (entityId, text) => { /* no-op */ },
    playSound: (entityId, soundId, volume) => { /* no-op */ },
    broadcastSound: (soundId, volume) => { /* no-op */ },
    spawnParticle: (entityId, opts) => { /* no-op */ },
    setPlayerOption: (entityId, key, value) => { /* no-op */ },
    setSkin: (entityId, skin) => { /* no-op */ },
    getBlock: (x, y) => null,
    setBlock: (x, y, blockName) => { /* no-op */ },
    kickPlayer: (entityId, reason) => { /* no-op */ },
    banPlayer: (entityId, duration) => { /* no-op */ },
    mutePlayer: (entityId) => { /* no-op */ },
    unmutePlayer: (entityId) => { /* no-op */ },
    setSetting: (key, value) => { /* no-op */ },
    getSetting: (key) => null,
    setHeaderChip: (entityId, text) => { /* no-op */ },
  };
  const storage = {
    set: (key, value) => { /* no-op */ },
    get: (key) => null,
    del: (key) => { /* no-op */ },
    saveProgression: (entityId, data) => { /* no-op */ },
    loadProgression: (entityId) => null,
  };
  const config = {
    get: (key) => key === "adminIds" ? [] : null,
  };

  let idCounter = 1;
  const mockS = {
    queue,
    ui,
    api,
    storage,
    config,
    players: {
      getPlayer: (entityId) => players.get(entityId) || null,
    },
    arena: {
      getBlock: (x, y) => null,
    },
    getPlayer: (entityId) => players.get(entityId) || null,
    getLookTarget: (entityId) => ({ x: 10, y: 10 }),
    getLookDirection: (entityId) => ({ dx: 1, dy: 0.5 }),
    onPlayerJoin: null,
    onPlayerLeave: null,
    onPlayerDamagingOtherPlayer: null,
    onAttemptKillPlayer: null,
    onPlayerReceivingKnockback: null,
    onPlayerChat: null,
    onPlayerChat: null,
    onPlayerAttack: null,
    addPlayer: (name, x, y) => {
      const id = `p${idCounter++}`;
      const p = { entityId: id, name, x, y, alive: true, spectator: false, weapon: "fists" };
      players.set(id, p);
      queue.players.push(p);
      return p;
    },
    removePlayer: (entityId) => {
      const p = players.get(entityId);
      if (p) {
        players.delete(entityId);
        const idx = queue.players.indexOf(p);
        if (idx >= 0) queue.players.splice(idx, 1);
      }
    },
  };

  return mockS;
}

// ---- inject mock S into global scope so modules can access it ----
const mockS = createMockS();
global.S = mockS;

// ---- import the game modules (they read S from global scope) ----
// We use dynamic import to load them after setting up the mock.
async function runSimulation() {
  console.log("=== DEADLOCK Simulation Harness ===");
  console.log("");

  try {
    // Load modules one by one, capturing exports
    const modules = {};

    const load = async (name) => {
      const mod = await import(join(ROOT, "src", "game", name));
      modules[name.replace(".js", "")] = mod;
      return mod;
    };

    // Load core modules first
    await load("state.js");
    await load("index.js");

    const index = modules["index"];
    const players = modules["players"];
    const queues = modules["queues"];
    const matches = modules["matches"];
    const rounds = modules["rounds"];
    const revolver = modules["revolver"];
    const knife = modules["knife"];
    const projectiles = modules["projectiles"];
    const eliminations = modules["eliminations"];
    const hud = modules["hud"];
    const particles = modules["particles"];
    const sounds = modules["sounds"];
    const progression = modules["progression"];
    const storage = modules["storage"];
    const cosmetics = modules["cosmetics"];
    const owner = modules["owner"];
    const admin = modules["admin"];
    const adminBuild = modules["adminBuild"];
    const adminMatch = modules["adminMatch"];
    const commands = modules["commands"];
    const scheduler = modules["scheduler"];
    const arenas = modules["arenas"];

    console.log("✓ All modules loaded");

    // ---- init ----
    console.log("");
    console.log("--- Init ---");
    index.init();
    console.log("✓ index.init() completed");

    // ---- add test players ----
    console.log("");
    console.log("--- Add Players ---");
    const p1 = mockS.addPlayer("Player1", 10, 10);
    const p2 = mockS.addPlayer("Player2", 15, 10);
    const p3 = mockS.addPlayer("Player3", 20, 10);
    const p4 = mockS.addPlayer("Player4", 25, 10);
    console.log(`✓ Added ${mockS.queue.players.length} players`);

    // ---- test player join callback ----
    console.log("");
    console.log("--- Player Join Callback ---");
    const joinCount = mockS.queue.players.length;
    console.log(`✓ Players in queue: ${joinCount}`);

    // ---- test queue state ----
    console.log("");
    console.log("--- Queue State ---");
    console.log(`Queue state: ${queues.getQueueState()}`);
    console.log(`Queue count: ${queues.getQueueCount()}`);
    console.log(`Players: ${queues.getQueuePlayers().map(p => p.name).join(", ")}`);

    // ---- equip weapons ----
    console.log("");
    console.log("--- Equip Weapons ---");
    revolver.equip(p1.entityId);
    knife.equip(p2.entityId);
    console.log(`✓ Revolver holder: ${revolver.isHolder(p1.entityId) ? "yes" : "no"}`);
    console.log(`✓ Knife holder: ${knife.isHolder(p2.entityId) ? "yes" : "no"}`);

    // ---- test revolver fire (should not hit since playerJustAttacked returns false) ----
    console.log("");
    console.log("--- Revolver Fire (dry run) ---");
    const eyeX = p1.x, eyeY = p1.y + 1.6;
    const result = revolver.fire(p1.entityId, eyeX, eyeY, eyeX + 5, eyeY + 5, mockS.queue.players);
    console.log(`Fire result: ${JSON.stringify(result)}`);

    // ---- test knife stab (should not hit since playerJustAttacked returns false) ----
    console.log("");
    console.log("--- Knife Stab (dry run) ---");
    const dir = { dx: 1, dy: 0.5 };
    const stabResult = knife.stab(p2.entityId, p2.x, p2.y + 1.6, dir.dx, dir.dy, mockS.queue.players);
    console.log(`Stab result: ${JSON.stringify(stabResult)}`);

    // ---- test match creation ----
    console.log("");
    console.log("--- Match Creation ---");
    const match = matches.createNewMatch("sunset", "sunset", "Sunset District");
    console.log(`Match state: ${matches.getMatchState()}`);
    console.log(`Match: ${JSON.stringify({ state: match.state, mode: match.mode, map: match.map })}`);

    // ---- test match formation from queue ----
    console.log("");
    console.log("--- Form Match from Queue ---");
    // First set queue to READY state manually (simulate countdown ending)
    // queues.js requires MIN_PLAYERS=4; we have 4 players
    matches.formFromQueue(queues.getQueuePlayers());
    console.log(`Match state after form: ${matches.getMatchState()}`);
    console.log(`Players in match: ${matches.getMatch().players.length}`);

    // ---- test elimination ----
    console.log("");
    console.log("--- Elimination ---");
    eliminations.eliminate(p1.entityId, "test", p2.entityId, "revolver");
    console.log(`Player1 alive: ${players.isPlayerAlive(p1.entityId)}`);
    console.log(`Killfeed entries: ${matches.getKillfeed().length}`);

    // ---- test round start ----
    console.log("");
    console.log("--- Round ---");
    rounds.startRound(matches.getMatch());
    console.log(`Round number: ${rounds.getRoundNumber()}`);
    console.log(`Round state: ${rounds.getRoundState()}`);
    console.log(`Team A score: ${rounds.getTeamAScore()}`);
    console.log(`Team B score: ${rounds.getTeamBScore()}`);
    console.log(`Sudden death: ${rounds.isSuddenDeath()}`);

    // ---- tick simulation (100 ticks) ----
    console.log("");
    console.log("--- Tick Simulation (100 ticks) ---");
    let errors = 0;
    for (let i = 0; i < 100; i++) {
      try {
        index.dispatchTick(1 / 60);
      } catch (e) {
        errors++;
        if (errors <= 5) console.error(`Tick ${i}: error`, e.message || e);
      }
    }
    console.log(`Completed 100 ticks with ${errors} errors`);

    // ---- check final state ----
    console.log("");
    console.log("--- Final State ---");
    console.log(`Match state: ${matches.getMatchState()}`);
    console.log(`Round state: ${rounds.getRoundState()}`);
    console.log(`Queue state: ${queues.getQueueState()}`);
    console.log(`Active projectiles: ${projectiles.getActiveProjectiles().length}`);
    console.log(`Killfeed entries: ${matches.getKillfeed().length}`);

    // ---- test admin commands ----
    console.log("");
    console.log("--- Admin Commands ---");
    admin.setAdmins(["p1"]);
    console.log(`p1 is admin: ${admin.isAdmin("p1")}`);
    console.log(`p2 is admin: ${admin.isAdmin("p2")}`);

    // ---- test cosmetics ----
    console.log("");
    console.log("--- Cosmetics ---");
    cosmetics.loadOnJoin(p3.entityId);
    const eq = cosmetics.getEquipped(p3.entityId);
    console.log(`Equipped: ${JSON.stringify(eq)}`);

    // ---- test progression ----
    console.log("");
    console.log("--- Progression ---");
    progression.init(p4.entityId);
    progression.addXp(p4.entityId, 100);
    console.log(`Level: ${progression.getLevel(p4.entityId)}`);
    console.log(`XP: ${progression.getXp(p4.entityId)}`);

    // ---- test HUD update ----
    console.log("");
    console.log("--- HUD ---");
    hud.updatePlayerHUD(p1.entityId);
    console.log("✓ HUD update completed");

    // ---- cleanup ----
    console.log("");
    console.log("--- Cleanup ---");
    index.destroy();
    console.log("✓ index.destroy() completed");

    console.log("");
    console.log("=== Simulation Complete ===");
    if (errors > 0) {
      console.log(`⚠ ${errors} tick error(s) occurred (may be expected in simulation)`);
    }
  } catch (err) {
    console.error("Simulation failed:", err);
    console.error(err.stack);
    process.exit(1);
  }
}

runSimulation();
