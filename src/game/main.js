// main.js — top-level init: ties all subsystems together
// Called once when the game mode loads. Imports all modules, initializes them, starts the game loop.

import { init as initPlayers } from "./players.js";
import { init as initProgression } from "./progression.js";
import { init as initStorage } from "./storage.js";
import { init as initCosmetics } from "./cosmetics.js";
import { init as initConnection } from "./connection.js";
import { detectPlatform, clearButtons, clearSticks } from "./platforms.js";
import { resetAim } from "./aiming.js";
import { initWeaponState, setCurrentWeapon, getCurrentWeapon, tickWeapons } from "./combat.js";
import { setDirectionArrow, clearDirectionArrow } from "./movement.js";
import { tickInput, resetInput, getMovementInput, getPlatform as getInputPlatform } from "./input.js";
import { tickRender, clearRender, setupChatHook, placeBlock, removeBlock, placeEntity, setScore, getScore, broadcastEvent, broadcastMuzzleFlash, broadcastTracer, broadcastImpact, broadcastKnifeTrail, broadcastEliminationEffect, isCameraInFrame } from "./render.js";
import { recordPing, networkGetPing, networkGetAvgPing, queueSnapshot, getSnapshots, clearSnapshots, networkStartSpectating, networkStopSpectating, networkIsSpectating, networkGetSpectateTarget, ctsHandoff } from "./network.js";
import { init as initIndex } from "./index.js";
import { setFountainActive, setFountainPositions } from "./scheduler.js";

// ---- init (called once) ----
export function init() {
  if (typeof S === "undefined") {
    console.warn("[main] S (server API) not available");
    return;
  }

  // ---- initialize all subsystems ----
  initIndex();          // game mode entry point (callbacks, game loop)
  initPlayers();        // player registry
  initProgression();    // XP/level system
  initStorage();        // persistent storage
  initCosmetics();      // cosmetic system
  initConnection();     // connection wrapper (S.connect)
  setFountainActive(false);
  setFountainPositions([]);

  // ---- detect platform ----
  const platform = detectPlatform();
  console.log("[main] Platform:", platform);

  // ---- reset input state ----
  resetInput();
  clearButtons();
  clearSticks();
  resetAim();

  console.log("[main] initialized");
}

// ---- game loop tick (called from index.js game loop) ----
export function tick(entityId, dt) {
  if (typeof S === "undefined") return;

  // connection heartbeat
  // (connection.js tickConnection handles latency)

  // input tick (processes mouse/gamepad/keyboard, updates aim, movement, weapons)
  // Note: entityId may not be available if player hasn't joined yet
  if (entityId) {
    // get eye position and look angle from S
    let eyeX = 0, eyeY = 0, lookAngle = 0;
    if (typeof S !== "undefined" && S.getPlayer) {
      const player = S.getPlayer(entityId);
      if (player) {
        eyeX = player.x || 0;
        eyeY = player.y || 0;
        // look angle from player's rotation
        lookAngle = player.lookAngle || 0;
      }
    }
    tickInput(entityId, eyeX, eyeY, lookAngle, dt);
    tickWeapons(entityId, dt);
  }

  // network tick (latency measurement)
  // tickNetwork(dt);

  // render tick (particles, sounds)
  // tickRender(fountainPositions);
}

// ---- cleanup ----
export function destroy() {
  clearRender();
  clearSnapshots();
  clearButtons();
  clearSticks();
  resetInput();
  resetAim();
  console.log("[main] destroyed");
}

// ---- utility reads ----
export function getPing() { return networkGetPing(); }
export function getAvgPing() { return networkGetAvgPing(); }
export function isOnline() { return typeof S !== "undefined" && S.isOnline ? S.isOnline() : false; }
export function getPlatform() { return detectPlatform(); }
export function isSpectating() { return networkIsSpectating(); }
export function getSpectateTarget() { return networkGetSpectateTarget(); }
