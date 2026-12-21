// cosmetics.js — cosmetic system: owned cosmetics, equipped skin, per-player visual overrides
// Cosmetics are client options (skin, cape, etc.) applied via S.api.setPlayerOption / setSkin.

import { loadCosmetics, hasCosmetic, addCosmetic } from "./storage.js";

// ---- cosmetic catalog ----
const CATALOG = {
  skins: [
    { id: "default", name: "Default", 희귀도: "common" },
    { id: "rockstar", name: "Rockstar", 희귀도: "rare" },
    { id: "cosmic", name: "Cosmic", 희귀도: "epic" },
    { id: "shadow", name: "Shadow", 희귀도: "legendary" },
  ],
  effects: [
    { id: "none", name: "No Effect", 희귀도: "common" },
    { id: "sparkle", name: "Sparkle", 희귀도: "rare" },
    { id: "flame", name: "Flame", 희귀도: "epic" },
    { id: "aurora", name: "Aurora", 희귀도: "legendary" },
  ],
  fullBody: [
    { id: "none", name: "None", 희귀도: "common" },
  ],
};

// ---- per-player equipped cosmetics (in-memory) ----
const EQUIPPED = new Map(); // entityId -> { skin, effect, fullBody }

export function getEquipped(entityId) {
  return EQUIPPED.get(entityId) || { skin: "default", effect: "none", fullBody: "none" };
}

export function setSkin(entityId, skinId) {
  const eq = EQUIPPED.get(entityId) || { skin: "default", effect: "none", fullBody: "none" };
  eq.skin = skinId;
  EQUIPPED.set(entityId, eq);
  applyCosmetic(entityId);
}

export function setEffect(entityId, effectId) {
  const eq = EQUIPPED.get(entityId) || { skin: "default", effect: "none", fullBody: "none" };
  eq.effect = effectId;
  EQUIPPED.set(entityId, eq);
  applyCosmetic(entityId);
}

export function setFullBody(entityId, fullBodyId) {
  const eq = EQUIPPED.get(entityId) || { skin: "default", effect: "none", fullBody: "none" };
  eq.fullBody = fullBodyId;
  EQUIPPED.set(entityId, eq);
  applyCosmetic(entityId);
}

// ---- apply to the real player (via S.api) ----
function applyCosmetic(entityId) {
  const eq = getEquipped(entityId);
  if (typeof S !== "undefined" && S.api) {
    if (typeof S.api.setSkin === "function") {
      S.api.setSkin(entityId, eq.skin);
    }
    if (typeof S.api.setPlayerOption === "function") {
      // effects / full body via client options
      S.api.setPlayerOption(entityId, "skin", eq.skin);
      S.api.setPlayerOption(entityId, "effect", eq.effect);
    }
  }
}

// ---- check if player owns a cosmetic ----
export function owns(entityId, cosmeticId) {
  return hasCosmetic(entityId, cosmeticId);
}

// ---- award a cosmetic (e.g., from match reward, shop purchase) ----
export function award(entityId, cosmeticId) {
  if (addCosmetic(entityId, cosmeticId)) {
    // also equip if not already equipped
    const eq = EQUIPPED.get(entityId);
    if (!eq || eq.skin === "default") {
      setSkin(entityId, cosmeticId);
    }
    return true;
  }
  return false;
}

// ---- load equipped from storage on join ----
export function loadOnJoin(entityId) {
  const ids = loadCosmetics(entityId);
  if (ids && ids.length > 0) {
    // equip the first owned (or the last equipped — stored separately)
    setSkin(entityId, ids[0]);
  } else {
    setSkin(entityId, "default");
  }
}

// ---- catalog reads ----
export function getCatalog() { return CATALOG; }
export function getSkins() { return CATALOG.skins; }
export function getEffects() { return CATALOG.effects; }
export function getFullBody() { return CATALOG.fullBody; }

// ---- rarity colour (for UI) ----
export function rarityColour(등급) {
  switch (등급) {
    case "common": return 0xaaaaaa;
    case "rare": return 0x4488ff;
    case "epic": return 0x9944ff;
    case "legendary": return 0xffaa00;
    default: return 0xffffff;
  }
}
