// admin.js — admin flag detection + admin-only operations
// Admins are players with the admin client option / permission flag.

// ---- admin list (in-memory; loaded from config) ----
const ADMINS = new Set(); // entityIds

// ---- config: admin entity ids (set from config.js or environment) ----
export function setAdmins(ids) {
  ADMINS.clear();
  for (const id of ids) ADMINS.add(id);
}

export function isAdmin(entityId) {
  return ADMINS.has(entityId);
}

export function addAdmin(entityId) {
  ADMINS.add(entityId);
}

export function removeAdmin(entityId) {
  ADMINS.delete(entityId);
}

// ---- admin operations ----
export function kickPlayer(entityId, reason) {
  if (typeof S !== "undefined" && S.api && typeof S.api.kickPlayer === "function") {
    S.api.kickPlayer(entityId, reason || "Kicked by admin");
  }
}

export function banPlayer(entityId, durationMinutes) {
  if (typeof S !== "undefined" && S.api && typeof S.api.banPlayer === "function") {
    S.api.banPlayer(entityId, durationMinutes || 0);
  }
}

export function mutePlayer(entityId) {
  if (typeof S !== "undefined" && S.api && typeof S.api.mutePlayer === "function") {
    S.api.mutePlayer(entityId);
  }
}

export function unmutePlayer(entityId) {
  if (typeof S !== "undefined" && S.api && typeof S.api.unmutePlayer === "function") {
    S.api.unmutePlayer(entityId);
  }
}

// ---- broadcast to all (admin announcement) ----
export function adminBroadcast(message) {
  if (typeof S !== "undefined" && S.ui && typeof S.ui.broadcast === "function") {
    S.ui.broadcast("[ADMIN] " + message);
  }
}

// ---- set server setting (e.g., game mode, round time) ----
export function setSetting(key, value) {
  if (typeof S !== "undefined" && S.api && typeof S.api.setSetting === "function") {
    S.api.setSetting(key, value);
  }
}

// ---- reload maps (admin trigger) ----
export function reloadMaps() {
  if (typeof S !== "undefined" && S.scheduler && typeof S.scheduler.reloadMaps === "function") {
    S.scheduler.reloadMaps();
  }
}

// ---- load admin list from config ----
export function loadAdminList() {
  if (typeof S !== "undefined" && S.config && typeof S.config.get === "function") {
    const ids = S.config.get("adminIds") || [];
    setAdmins(Array.isArray(ids) ? ids : []);
  }
}
