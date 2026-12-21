// movement.js — input-direction move target computation + direction arrow API
// Computes a lookahead point ahead of the player in the WASD/gamepad input direction.
// Direction arrow is set/cleared via S.setDirectionArrow / S.clearDirectionArrow (real API).

// movement.js: direction arrow API via S.setDirectionArrow / S.clearDirectionArrow.
// Direction arrow is managed entirely in input.js tickInput (set when moving, clear when not).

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

  // No move target when player is not pressing movement keys.
  // In Bloxd.io, WASD movement and mouse aim are independent; the move target
  // is derived solely from input direction, not from where the player aims.
  return null;
}

// ---- set direction arrow (Bloxd.io API) ----
export function setDirectionArrow(entityId, x, y) {
  if (typeof S !== "undefined" && S.setDirectionArrow) {
    S.setDirectionArrow(entityId, x, y);
  }
}

export function clearDirectionArrow(entityId) {
  if (typeof S !== "undefined" && S.clearDirectionArrow) {
    S.clearDirectionArrow(entityId);
  }
}
