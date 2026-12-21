// owner.js — map owner / creator tracking: who built each arena, ownership roles
// Owners can edit their arenas (adminBuild) and set permissions.

import { BUILT } from "./arenas.js";

// ---- owner map: arena id -> owner entityId ----
const OWNERS = new Map(); // arenaId -> ownerEntityId
const PERMISSIONS = new Map(); // arenaId -> { edit: bool, delete: bool, share: bool }

// ---- set owner of an arena ----
export function setOwner(arenaId, ownerEntityId) {
  OWNERS.set(arenaId, ownerEntityId);
  PERMISSIONS.set(arenaId, { edit: true, delete: true, share: true });
}

export function getOwner(arenaId) {
  return OWNERS.get(arenaId) || null;
}

// ---- check if player owns an arena ----
export function isOwner(entityId, arenaId) {
  return OWNERS.get(arenaId) === entityId;
}

// ---- permissions ----
export function canEdit(entityId, arenaId) {
  const perm = PERMISSIONS.get(arenaId);
  if (!perm) return false;
  if (isOwner(entityId, arenaId)) return perm.edit;
  // admins can always edit
  return isAdmin(entityId);
}

export function canDelete(entityId, arenaId) {
  const perm = PERMISSIONS.get(arenaId);
  if (!perm) return false;
  if (isOwner(entityId, arenaId)) return perm.delete;
  return isAdmin(entityId);
}

export function canShare(entityId, arenaId) {
  const perm = PERMISSIONS.get(arenaId);
  if (!perm) return false;
  if (isOwner(entityId, arenaId)) return perm.share;
  return isAdmin(entityId);
}

// ---- transfer ownership ----
export function transferOwnership(arenaId, newOwnerEntityId) {
  const oldOwner = OWNERS.get(arenaId);
  OWNERS.set(arenaId, newOwnerEntityId);
  PERMISSIONS.set(arenaId, { edit: true, delete: true, share: true });
  return oldOwner;
}

// ---- admin helpers (delegated to admin.js) ----
function isAdmin(entityId) {
  if (typeof S !== "undefined" && S.admin && typeof S.admin.isAdmin === "function") {
    return S.admin.isAdmin(entityId);
  }
  return false;
}

// ---- bulk init from BUILT arenas (call after maps are built) ----
export function initOwners() {
  for (const arena of BUILT) {
    if (!OWNERS.has(arena.id)) {
      // default owner: the player who built it (tracked elsewhere) or null
      // For ED, the server owner is the game owner
      OWNERS.set(arena.id, null);
      PERMISSIONS.set(arena.id, { edit: false, delete: false, share: false });
    }
  }
}
