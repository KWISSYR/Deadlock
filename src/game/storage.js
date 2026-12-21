// storage.js — persistent per-player storage: progression, cosmetics, settings
// Backed by S.storage / localStorage-ish API; stubs when no persistence available.

// ---- keys ----
const KEY_PROGRESSION = "deadlock_progression";
const KEY_COSMETICS = "deadlock_cosmetics";
const KEY_SETTINGS = "deadlock_settings";

// ---- in-memory caches (populated on load) ----
const PROGRESS_CACHE = new Map();
const COSMETICS_CACHE = new Map();
const SETTINGS_CACHE = new Map();

// ---- progression ----
export function saveProgression(entityId, data) {
  PROGRESS_CACHE.set(entityId, data);
  persist(KEY_PROGRESSION, entityId, data);
}

export function loadProgression(entityId) {
  if (PROGRESS_CACHE.has(entityId)) return PROGRESS_CACHE.get(entityId);
  const data = load(KEY_PROGRESSION, entityId);
  if (data) PROGRESS_CACHE.set(entityId, data);
  return data;
}

// ---- cosmetics (owned cosmetic ids) ----
export function saveCosmetics(entityId, cosmeticIds) {
  COSMETICS_CACHE.set(entityId, cosmeticIds);
  persist(KEY_COSMETICS, entityId, cosmeticIds);
}

export function loadCosmetics(entityId) {
  if (COSMETICS_CACHE.has(entityId)) return COSMETICS_CACHE.get(entityId);
  const ids = load(KEY_COSMETICS, entityId);
  if (ids) COSMETICS_CACHE.set(entityId, ids);
  return ids || [];
}

export function hasCosmetic(entityId, cosmeticId) {
  const ids = loadCosmetics(entityId);
  return ids.includes(cosmeticId);
}

export function addCosmetic(entityId, cosmeticId) {
  const ids = loadCosmetics(entityId);
  if (!ids.includes(cosmeticId)) {
    ids.push(cosmeticId);
    saveCosmetics(entityId, ids);
    return true;
  }
  return false;
}

// ---- settings (client options overrides) ----
export function saveSettings(entityId, settings) {
  SETTINGS_CACHE.set(entityId, settings);
  persist(KEY_SETTINGS, entityId, settings);
}

export function loadSettings(entityId) {
  if (SETTINGS_CACHE.has(entityId)) return SETTINGS_CACHE.get(entityId);
  const s = load(KEY_SETTINGS, entityId);
  if (s) SETTINGS_CACHE.set(entityId, s);
  return s || {};
}

// ---- raw persist / load (delegated to S.storage or localStorage) ----
function persist(key, entityId, data) {
  if (typeof S !== "undefined" && S.storage && typeof S.storage.set === "function") {
    S.storage.set(key + "_" + entityId, data);
    return;
  }
  try {
    const all = JSON.parse(localStorage.getItem(key) || "{}");
    all[entityId] = data;
    localStorage.setItem(key, JSON.stringify(all));
  } catch (e) { /* no localStorage */ }
}

function load(key, entityId) {
  if (typeof S !== "undefined" && S.storage && typeof S.storage.get === "function") {
    return S.storage.get(key + "_" + entityId);
  }
  try {
    const all = JSON.parse(localStorage.getItem(key) || "{}");
    return all[entityId];
  } catch (e) { return null; }
}

// ---- clear on disconnect / reset ----
export function clearPlayer(entityId) {
  PROGRESS_CACHE.delete(entityId);
  COSMETICS_CACHE.delete(entityId);
  SETTINGS_CACHE.delete(entityId);
  // also remove from persistent store
  if (typeof S !== "undefined" && S.storage && typeof S.storage.del === "function") {
    S.storage.del(KEY_PROGRESSION + "_" + entityId);
    S.storage.del(KEY_COSMETICS + "_" + entityId);
    S.storage.del(KEY_SETTINGS + "_" + entityId);
  }
}

// ---- bulk load (called on server start for reconnecting players) ----
export function bulkLoad(entityIds) {
  for (const id of entityIds) {
    loadProgression(id);
    loadCosmetics(id);
    loadSettings(id);
  }
}
