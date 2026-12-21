// input.js — input capture → platform → aiming/combat/movement dispatch
// Central input handler: captures mouse/gamepad/keyboard, dispatches to subsystems.

import { detectPlatform, toCanonical, press, release, isPressed, isJustPressed, getRepeat, setStick, getStick, clearButtons, clearSticks, Button } from "./platforms.js";
import { setRawAim, computeAimTarget, resetAim } from "./aiming.js";
import { tickWeapons, startAim, stopAim, startShoot, startThrow, startStab, setCurrentWeapon, getCurrentWeapon, initWeaponState } from "./combat.js";
import { setDirectionArrow, clearDirectionArrow } from "./movement.js";

// ---- input state ----
const input = {
  mouseX: 0,
  mouseY: 0,
  mouseDeltaX: 0,
  mouseDeltaY: 0,
  keys: {},
  buttons: {},
  leftStick: { x: 0, y: 0 },
  rightStick: { x: 0, y: 0 },
  isMoving: false,
};

const platform = detectPlatform();
let currentWeapon = null;

// ---- mouse input (Bloxd.io provides mouse events via S) ----
export function onMouseMove(entityId, dx, dy) {
  input.mouseDeltaX = dx;
  input.mouseDeltaY = dy;
  input.mouseX += dx;
  input.mouseY += dy;

  // pass to aiming
  setRawAim(dx, dy);
}

export function onMouseDown(entityId, button) {
  // Bloxd.io mouse buttons: 0=left, 1=middle, 2=right
  if (button === 0) {
    // left click = shoot (if revolver aimed) or stab (if knife aimed)
    const weapon = getCurrentWeapon(entityId);
    if (weapon === "revolver") {
      startShoot(entityId);
    } else if (weapon === "knife") {
      startStab(entityId);
    }
  }
}

export function onMouseUp(entityId, button) {
  if (button === 0) {
    // release shoot
    const weapon = getCurrentWeapon(entityId);
    if (weapon === "revolver") {
      stopAim(entityId, "revolver");
    }
  }
}

// ---- keyboard input ----
export function onKeyDown(entityId, key) {
  input.keys[key] = true;
  // movement keys
  if (key === "w" || key === "W") input.isMoving = true;
  if (key === "a" || key === "A") input.isMoving = true;
  if (key === "s" || key === "S") input.isMoving = true;
  if (key === "d" || key === "D") input.isMoving = true;

  // weapon equip (1=revolver, 2=knife)
  if (key === "1") {
    currentWeapon = "revolver";
    setCurrentWeapon(entityId, "revolver");
    initWeaponState(entityId);
    equipRevolver(entityId);
    equipKnife(entityId); // keep both equipped
  }
  if (key === "2") {
    currentWeapon = "knife";
    setCurrentWeapon(entityId, "knife");
    initWeaponState(entityId);
    equipRevolver(entityId);
    equipKnife(entityId);
  }

  // aim (right mouse or RMB)
  if (key === "r" || key === "R") {
    // toggle aim
    const weapon = getCurrentWeapon(entityId);
    if (weapon) {
      startAim(entityId, weapon);
    }
  }
}

export function onKeyUp(entityId, key) {
  input.keys[key] = false;
  if (key === "w" || key === "W" || key === "a" || key === "A" ||
      key === "s" || key === "S" || key === "d" || key === "D") {
    input.isMoving = false;
    for (const k of Object.keys(input.keys)) {
      if (k === "w" || k === "W" || k === "a" || k === "A" ||
          k === "s" || k === "S" || k === "d" || k === "D") {
        if (input.keys[k]) { input.isMoving = true; return; }
      }
    }
    input.isMoving = false;
  }
}

// ---- gamepad input ----
export function onGamepadButton(entityId, btnCode, pressed) {
  const canonical = toCanonical(btnCode, platform);
  if (pressed) {
    press(canonical);
  } else {
    release(canonical);
  }

  // map gamepad buttons to actions
  if (canonical === Button.A) {
    // A button = shoot (revolver) or throw (knife)
    const weapon = getCurrentWeapon(entityId);
    if (weapon === "revolver") {
      startShoot(entityId);
    } else if (weapon === "knife") {
      startThrow(entityId);
    }
  }

  if (canonical === Button.B) {
    // B button = cancel aim
    const weapon = getCurrentWeapon(entityId);
    if (weapon) {
      stopAim(entityId, weapon);
    }
  }

  if (canonical === Button.LEFT_STICK) {
    // left stick = movement
    const stick = getStick("leftStick");
    input.isMoving = (Math.abs(stick.x) > 0.2 || Math.abs(stick.y) > 0.2);
    // also pass to movement
  }
}

export function onGamepadStick(entityId, stick, x, y) {
  setStick(stick, x, y);
  input[leftStickKey(stick)] = { x, y };
}

function leftStickKey(stick) {
  return stick === "leftStick" ? "leftStick" : "rightStick";
}

// ---- get input for movement ----
export function getMovementInput() {
  // from keyboard
  let mx = 0, my = 0;
  if (input.keys["w"] || input.keys["W"]) my -= 1;
  if (input.keys["s"] || input.keys["S"]) my += 1;
  if (input.keys["a"] || input.keys["A"]) mx -= 1;
  if (input.keys["d"] || input.keys["D"]) mx += 1;
  // from gamepad left stick
  const stick = getStick("leftStick");
  mx += stick.x;
  my += stick.y;
  return { x: mx, y: my, isMoving: input.isMoving };
}

// ---- get aim input ----
export function getAimInput() {
  return { dx: input.mouseDeltaX, dy: input.mouseDeltaY };
}

// ---- tick (called per-frame) ----
export function tickInput(entityId, eyeX, eyeY, lookAngle, dt) {
  // process mouse delta into aim
  const aimInput = getAimInput();
  if (aimInput.dx !== 0 || aimInput.dy !== 0) {
    setRawAim(aimInput.dx, aimInput.dy);
  }

  // compute aim target
  computeAimTarget(eyeX, eyeY, lookAngle, aimInput.dx, aimInput.dy);

  // compute move target and direction arrow from input direction
  const moveInput = getMovementInput();
  if (moveInput.isMoving) {
    // normalize input direction and place arrow ahead of player
    const len = Math.sqrt(moveInput.x * moveInput.x + moveInput.y * moveInput.y);
    if (len > 0) {
      const nx = moveInput.x / len;
      const ny = moveInput.y / len;
      // arrow target is a short distance ahead of the player in input direction
      const range = 3;
      setDirectionArrow(entityId, eyeX + nx * range, eyeY + ny * range * 0.5);
    } else {
      clearDirectionArrow(entityId);
    }
  } else {
    clearDirectionArrow(entityId);
  }

  // tick weapons
  tickWeapons(entityId, dt);

  // clear deltas for next frame
  input.mouseDeltaX = 0;
  input.mouseDeltaY = 0;
}

// ---- reset ----
export function resetInput() {
  input.mouseX = 0;
  input.mouseY = 0;
  input.mouseDeltaX = 0;
  input.mouseDeltaY = 0;
  input.keys = {};
  input.isMoving = false;
  clearButtons();
  clearSticks();
  resetAim();
}

// ---- reads ----
export function getInputState() { return { ...input }; }
export function getPlatform() { return platform; }
