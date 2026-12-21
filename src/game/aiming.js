// aiming.js — raw aim data, smoothing, prediction, sensitivity, recoil, input-to-world transform
// Processes raw input (mouse/gamepad) into a world-space aim target.

const config = {
  sensitivity: 1.0,
  smoothing: 0.2,      // exponential smoothing factor (0 = no smoothing, 1 = max)
  prediction: 0.05,    // prediction lookahead in seconds
  recoil: 0.0,         // recoil per shot (degrees)
  minSensitivity: 0.1,
  maxSensitivity: 10.0,
};

// raw aim state
const raw = {
  dx: 0,           // mouse delta X (pixels or stick units)
  dy: 0,           // mouse delta Y
  worldX: 0,       // world-space aim X (blocks)
  worldY: 0,       // world-space aim Y (blocks)
  smoothingX: 0,   // smoothed delta X
  smoothingY: 0,   // smoothed delta Y
  predictionX: 0,  // predicted aim X
  predictionY: 0,  // predicted aim Y
};

// ---- set raw aim delta (from mouse or gamepad) ----
export function setRawAim(dx, dy) {
  raw.dx = dx;
  raw.dy = dy;
}

// ---- apply sensitivity ----
export function applySensitivity(sensitivity) {
  config.sensitivity = Math.max(config.minSensitivity, Math.min(config.maxSensitivity, sensitivity));
}

export function getSensitivity() { return config.sensitivity; }

// ---- compute world-space aim target ----
// dx/dy are in input units (pixels or stick). Convert to world units based on sensitivity + FOV.
export function computeAimTarget(eyeX, eyeY, lookAngle, dx, dy, fov = 70) {
  // Convert input delta to angle delta (degrees)
  const sensitivity = config.sensitivity;
  const angleDx = dx * sensitivity * 0.05;  // tune this to match Bloxd.io's mouse sensitivity
  const angleDy = dy * sensitivity * 0.05;

  // Apply smoothing
  raw.smoothingX = raw.smoothingX * (1 - config.smoothing) + angleDx * config.smoothing;
  raw.smoothingY = raw.smoothingY * (1 - config.smoothing) + angleDy * config.smoothing;

  // Apply smoothing values
  const smoothedDx = raw.smoothingX;
  const smoothedDy = raw.smoothingY;

  // Compute new look angle
  const newAngle = lookAngle + smoothedDx;

  // Convert angle to world-space aim point (forward direction)
  const rad = newAngle * Math.PI / 180;
  const range = 40; // blocks — max aim range
  const aimX = eyeX + Math.cos(rad) * range;
  const aimY = eyeY + Math.sin(rad) * range * 0.5; // flatten Y a bit

  raw.worldX = aimX;
  raw.worldY = aimY;

  // Prediction: look ahead based on velocity
  const predX = aimX + smoothedDx * config.prediction * 10;
  const predY = aimY + smoothedDy * config.prediction * 10;
  raw.predictionX = predX;
  raw.predictionY = predY;

  return { x: aimX, y: aimY, angle: newAngle };
}

// ---- apply recoil (after shooting) ----
export function applyRecoil() {
  // Add recoil to the aim (push up slightly)
  raw.smoothingY -= config.recoil;
}

export function resetRecoil() {
  config.recoil = 0;
}

// ---- get current aim target ----
export function getAimTarget() {
  return { x: raw.worldX, y: raw.worldY };
}

export function getPredictedTarget() {
  return { x: raw.predictionX, y: raw.predictionY };
}

// ---- reset ----
export function resetAim() {
  raw.dx = 0;
  raw.dy = 0;
  raw.smoothingX = 0;
  raw.smoothingY = 0;
  raw.worldX = 0;
  raw.worldY = 0;
  raw.predictionX = 0;
  raw.predictionY = 0;
}

// ---- config reads ----
export function getConfig() { return { ...config }; }
