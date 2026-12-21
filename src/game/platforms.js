// platforms.js — gamepad button sets for Xbox/PlayStation/Switch + press/release/repeat helpers
// Maps platform-specific button codes to a canonical button ID.

// Canonical button IDs
export const Button = Object.freeze({
  A: "a",
  B: "b",
  X: "x",
  Y: "y",
  LB: "lb",
  RB: "rb",
  LT: "lt",
  RT: "rt",
  LEFT_STICK: "leftStick",
  RIGHT_STICK: "rightStick",
  DPAD_UP: "dpadUp",
  DPAD_DOWN: "dpadDown",
  DPAD_LEFT: "dpadLeft",
  DPAD_RIGHT: "dpadRight",
  START: "start",
  BACK: "back",
  GUIDE: "guide",
});

// Platform → canonical button mapping
const PLATFORM_MAPS = {
  xbox: {
    A: "a", B: "b", X: "x", Y: "y",
    LB: "lb", RB: "rb", LT: "lt", RT: "rt",
    LEFT_STICK: "leftStick", RIGHT_STICK: "rightStick",
    DPAD_UP: "dpadUp", DPAD_DOWN: "dpadDown", DPAD_LEFT: "dpadLeft", DPAD_RIGHT: "dpadRight",
    START: "start", BACK: "back", GUIDE: "guide",
  },
  playstation: {
    A: "cross", B: "circle", X: "square", Y: "triangle",
    LB: "l1", RB: "r1", LT: "l2", RT: "r2",
    LEFT_STICK: "leftStick", RIGHT_STICK: "rightStick",
    DPAD_UP: "dpadUp", DPAD_DOWN: "dpadDown", DPAD_LEFT: "dpadLeft", DPAD_RIGHT: "dpadRight",
    START: "options", BACK: "share", GUIDE: "ps",
  },
  switch: {
    A: "b", B: "a", X: "y", Y: "x",
    LB: "l", RB: "r", LT: "lz", RT: "rz",
    LEFT_STICK: "leftStick", RIGHT_STICK: "rightStick",
    DPAD_UP: "dpadUp", DPAD_DOWN: "dpadDown", DPAD_LEFT: "dpadLeft", DPAD_RIGHT: "dpadRight",
    START: "plus", BACK: "minus", GUIDE: "home",
  },
};

// ---- detect platform from user agent or S.platform ----
export function detectPlatform() {
  if (typeof S !== "undefined" && S.platform) return S.platform;
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  if (/Xbox/i.test(ua)) return "xbox";
  if (/PlayStation/i.test(ua)) return "playstation";
  if (/Nintendo Switch/i.test(ua)) return "switch";
  return "xbox"; // default
}

// ---- get canonical button for platform-specific code ----
export function toCanonical(platformBtn, platform) {
  const map = PLATFORM_MAPS[platform || detectPlatform()];
  if (!map) return platformBtn;
  // reverse lookup: find canonical btn that maps to platformBtn
  for (const [canonical, btn] of Object.entries(map)) {
    if (btn === platformBtn) return canonical;
  }
  return platformBtn;
}

// ---- press/release/repeat state ----
const buttonState = new Map(); // canonicalBtn -> { pressed: bool, pressTime: number, repeatCount: number }

export function press(btn) {
  const state = buttonState.get(btn) || { pressed: false, pressTime: 0, repeatCount: 0 };
  if (!state.pressed) {
    state.pressed = true;
    state.pressTime = Date.now();
    state.repeatCount = 0;
    buttonState.set(btn, state);
    return true; // just pressed
  }
  return false;
}

export function release(btn) {
  const state = buttonState.get(btn);
  if (state) {
    state.pressed = false;
    buttonState.set(btn, state);
    return true; // just released
  }
  return false;
}

export function isPressed(btn) {
  const state = buttonState.get(btn);
  return state ? state.pressed : false;
}

export function isJustPressed(btn) {
  const state = buttonState.get(btn);
  if (!state) return false;
  // just pressed if pressed and pressTime < 200ms ago
  return state.pressed && (Date.now() - state.pressTime < 200);
}

export function getRepeat(btn, intervalMs = 500) {
  const state = buttonState.get(btn);
  if (!state || !state.pressed) return 0;
  const elapsed = Date.now() - state.pressTime;
  const repeats = Math.floor(elapsed / intervalMs);
  if (repeats > state.repeatCount) {
    state.repeatCount = repeats;
    buttonState.set(btn, state);
  }
  return repeats;
}

export function clearButtons() {
  buttonState.clear();
}

// ---- stick values (normalized -1..1) ----
const stickValues = new Map(); // "leftStick" | "rightStick" -> { x, y }

export function setStick(stick, x, y) {
  stickValues.set(stick, { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) });
}

export function getStick(stick) {
  return stickValues.get(stick) || { x: 0, y: 0 };
}

export function clearSticks() {
  stickValues.clear();
}
