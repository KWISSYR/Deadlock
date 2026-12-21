// movement.js — target-point computation (server-authoritative) + direction arrow
// Computes where the player is moving towards based on aim + input.
// Uses S.setDirectionArrow / S.clearDirectionArrow (real API).

import { getPredictedTarget, getAimTarget } from "./aiming.js";

// direction arrow state
let directionArrowActive = false;
let directionArrowTarget = null; // { x, y }

// ---- compute move target (where player wants to go) ----
export function computeMoveTarget(entityId, eyeX, eyeY, lookAngle, inputX, inputY, isMoving) {
  // If player is moving (WASD), use input direction
  if (isMoving && (inputX !== 0 || inputY !== 0)) {
    // normalize input
    const len = Math.sqrt(inputX * inputX + inputY * inputY);
    const nx = inputX / len, ny = inputY / len;
    // move target is in front of player in input direction
    const range = 5; // blocks ahead of player
    return { x: eyeX + nx * range, y: eyeY + ny * range * 0.5 };
  }

  // If player is aiming, use aim target
  const aim = getAimTarget();
  if (aim && (aim.x !== 0 || aim.y !== 0)) {
    return aim;
  }

  // Default: no move target
  return null;
}

// ---- set direction arrow (Bloxd.io API) ----
export function setDirectionArrow(entityId, x, y) {
  directionArrowActive = true;
  directionArrowTarget = { x, y };
  if (typeof S !== "undefined" && S.setDirectionArrow) {
    S.setDirectionArrow(entityId, x, y);
  }
}

export function clearDirectionArrow(entityId) {
  directionArrowActive = false;
  directionArrowTarget = null;
  if (typeof S !== "undefined" && S.clearDirectionArrow) {
    S.clearDirectionArrow(entityId);
  }
}

// ---- reads ----
export function isDirectionArrowActive() { return directionArrowActive; }
export function getDirectionArrowTarget() { return directionArrowTarget; }

// ---- tick (update direction arrow to follow aim) ----
export function tickMovement(entityId, eyeX, eyeY, dt) {
  if (directionArrowActive && directionArrowTarget) {
    // update arrow to follow aim target (smooth follow)
    const aim = getAimTarget();
    if (aim) {
      directionArrowTarget.x += (aim.x - directionArrowTarget.x) * 0.1;
      directionArrowTarget.y += (aim.y - directionArrowTarget.y) * 0.1;
      // update the arrow in the world
      if (typeof S !== "undefined" && S.setDirectionArrow) {
        S.setDirectionArrow(entityId, directionArrowTarget.x, directionArrowTarget.y);
      }
    }
  }
}
