// cosmetics.js — cosmetic system: owned cosmetics, equipped skin, per-player visual overrides
// Cosmetics are client options applied via S.api.setPlayerOption / setSkin.
// Catalog defined per contract §16. All property names ASCII.

import { loadCosmetics, hasCosmetic, addCosmetic } from "./storage.js";

// ---- cosmetic catalog (contract §16) ----
const CATALOG = {
  skins: [
    { id: "default", name: "Default", rarity: "common" },
    { id: "rockstar", name: "Rockstar", rarity: "rare" },
    { id: "cosmic", name: "Cosmic", rarity: "epic" },
    { id: "shadow", name: "Shadow", rarity: "legendary" },
  ],
  revolverTracers: [
    { id: "classicGold", name: "Classic Gold", rarity: "common", price: 0 },
    { id: "iceBlue", name: "Ice Blue", rarity: "rare", price: 250 },
    { id: "emerald", name: "Emerald", rarity: "epic", price: 500 },
    { id: "crimson", name: "Crimson", rarity: "epic", price: 750 },
    { id: "royalPurple", name: "Royal Purple", rarity: "legendary", price: 1000 },
    { id: "rainbow", name: "Rainbow", rarity: "legendary", price: 2500 },
  ],
  knifeTrails: [
    { id: "classicRed", name: "Classic Red", rarity: "common", price: 0 },
    { id: "frost", name: "Frost", rarity: "rare", price: 250 },
    { id: "toxicGreen", name: "Toxic Green", rarity: "epic", price: 500 },
    { id: "voidPurple", name: "Void Purple", rarity: "epic", price: 750 },
    { id: "solarGold", name: "Solar Gold", rarity: "legendary", price: 1000 },
    { id: "galaxy", name: "Galaxy", rarity: "legendary", price: 2500 },
  ],
  eliminationEffects: [
    { id: "sparkBurst", name: "Spark Burst", rarity: "common", price: 0 },
    { id: "iceShatter", name: "Ice Shatter", rarity: "epic", price: 500 },
    { id: "electricBurst", name: "Electric Burst", rarity: "epic", price: 750 },
    { id: "goldenBurst", name: "Golden Burst", rarity: "legendary", price: 1500 },
    { id: "cosmicCollapse", name: "Cosmic Collapse", rarity: "legendary", price: 3000 },
  ],
  titles: [
    { id: "rookie", name: "Rookie", rarity: "common", requirement: "level 1" },
    { id: "sharpshooter", name: "Sharpshooter", rarity: "rare", requirement: "level 5" },
    { id: "knifeMaster", name: "Knife Master", rarity: "epic", requirement: "level 10" },
    { id: "duelist", name: "Duelist", rarity: "epic", requirement: "level 15" },
    { id: "champion", name: "Champion", rarity: "legendary", requirement: "level 20" },
    { id: "unstoppable", name: "Unstoppable", rarity: "legendary", requirement: "level 25" },
    { id: "legend", name: "Legend", rarity: "legendary", requirement: "level 30" },
  ],
};

// ---- per-player equipped cosmetics (in-memory) ----
const EQUIPPED = new Map(); // entityId -> { skin, revolverTracer, knifeTrail, eliminationEffect, title }

export function getEquipped(entityId) {
  return EQUIPPED.get(entityId) || {
    skin: "default",
    revolverTracer: "classicGold",
    knifeTrail: "classicRed",
    eliminationEffect: "sparkBurst",
    title: "rookie",
  };
}

export function setSkin(entityId, skinId) {
  const eq = getOrCreateEquipped(entityId);
  eq.skin = skinId;
  EQUIPPED.set(entityId, eq);
  applyCosmetic(entityId);
}

export function setRevolverTracer(entityId, tracerId) {
  const eq = getOrCreateEquipped(entityId);
  eq.revolverTracer = tracerId;
  EQUIPPED.set(entityId, eq);
  applyCosmetic(entityId);
}

export function setKnifeTrail(entityId, trailId) {
  const eq = getOrCreateEquipped(entityId);
  eq.knifeTrail = trailId;
  EQUIPPED.set(entityId, eq);
  applyCosmetic(entityId);
}

export function setEliminationEffect(entityId, effectId) {
  const eq = getOrCreateEquipped(entityId);
  eq.eliminationEffect = effectId;
  EQUIPPED.set(entityId, eq);
  applyCosmetic(entityId);
}

export function setTitle(entityId, titleId) {
  const eq = getOrCreateEquipped(entityId);
  eq.title = titleId;
  EQUIPPED.set(entityId, eq);
  applyCosmetic(entityId);
}

function getOrCreateEquipped(entityId) {
  let eq = EQUIPPED.get(entityId);
  if (!eq) {
    eq = {
      skin: "default",
      revolverTracer: "classicGold",
      knifeTrail: "classicRed",
      eliminationEffect: "sparkBurst",
      title: "rookie",
    };
  }
  return eq;
}

// ---- apply to the real player (via S.api) ----
function applyCosmetic(entityId) {
  const eq = getEquipped(entityId);
  if (typeof S === "undefined" || !S.api) return;
  if (typeof S.api.setSkin === "function") {
    S.api.setSkin(entityId, eq.skin);
  }
  if (typeof S.api.setPlayerOption === "function") {
    S.api.setPlayerOption(entityId, "skin", eq.skin);
    S.api.setPlayerOption(entityId, "revolverTracer", eq.revolverTracer);
    S.api.setPlayerOption(entityId, "knifeTrail", eq.knifeTrail);
    S.api.setPlayerOption(entityId, "eliminationEffect", eq.eliminationEffect);
  }
}

// ---- check if player owns a cosmetic ----
export function owns(entityId, cosmeticId) {
  return hasCosmetic(entityId, cosmeticId);
}

// ---- award a cosmetic (match reward, shop purchase) ----
export function award(entityId, cosmeticId) {
  if (addCosmetic(entityId, cosmeticId)) {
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
    setSkin(entityId, ids[0]);
  } else {
    setSkin(entityId, "default");
  }
}

// ---- catalog reads ----
export function getCatalog() { return CATALOG; }
export function getSkins() { return CATALOG.skins; }
export function getRevolverTracers() { return CATALOG.revolverTracers; }
export function getKnifeTrails() { return CATALOG.knifeTrails; }
export function getEliminationEffects() { return CATALOG.eliminationEffects; }
export function getTitles() { return CATALOG.titles; }

// ---- rarity colour (for UI) ----
export function rarityColour(rarity) {
  switch (rarity) {
    case "common": return 0xaaaaaa;
    case "rare": return 0x4488ff;
    case "epic": return 0x9944ff;
    case "legendary": return 0xffaa00;
    default: return 0xffffff;
  }
}

// ---- check title is not a reserved admin tag (contract §17.6) ----
const RESERVED_TAGS = ["[owner]", "[admin]", "[developer]", "[mod]", "[staff]"];

export function isTitleReserved(titleId) {
  const entry = CATALOG.titles.find(t => t.id === titleId);
  if (!entry) return false;
  const lower = entry.name.toLowerCase();
  for (const reserved of RESERVED_TAGS) {
    if (lower.includes(reserved)) return true;
    // strip look-alike characters
    const stripped = lower.replace(/[l1!i]/g, "").replace(/[0o]/g, "").replace(/[3e]/g, "");
    if (stripped.includes(reserved.replace(/[\[\]]/g, ""))) return true;
  }
  return false;
}

// ---- get tracer colour hex for HUD/particles ----
export function getTracerColour(tracerId) {
  const t = CATALOG.revolverTracers.find(t => t.id === tracerId);
  if (!t) return 0xffd700; // default gold
  switch (t.id) {
    case "classicGold": return 0xffd700;
    case "iceBlue": return 0x88ddff;
    case "emerald": return 0x50c878;
    case "crimson": return 0xdc143c;
    case "royalPurple": return 0x6a0dad;
    case "rainbow": return 0xffffff;
    default: return 0xffd700;
  }
}

// ---- get knife trail colour ----
export function getKnifeTrailColour(trailId) {
  const t = CATALOG.knifeTrails.find(t => t.id === trailId);
  if (!t) return 0xff4500; // default crimson
  switch (t.id) {
    case "classicRed": return 0xff4500;
    case "frost": return 0x88ccff;
    case "toxicGreen": return 0x39ff14;
    case "voidPurple": return 0x4b0082;
    case "solarGold": return 0xffa500;
    case "galaxy": return 0x9b59b6;
    default: return 0xff4500;
  }
}
