// particles.js — visual effects via S.api.playParticleEffect (primary) / S.api.spawnParticle (fallback)
// Uses only verified textures and presetIds from Bloxd.io docs (contract §18, §19.3).
// Colour themes: revolver = gold/yellow/white, knife = crimson/orange/white,
//   lobby = cyan/turquoise/white, victory = gold/white, owner = premium gold.

import { ARENAS } from "./arenas.js";

// ---- verified textures (from particles.md) ----
const TEXTURES = {
  glint: "glint",
  pixelPuff: "pixel_puff_6",
  square: "square_particle",
  bubble: "bubble",
  arrow: "arrow",
  heart: "heart",
  snowflake: "snowflake",
  generic: "generic_2",
  criticalHit: "critical_hit",
  zParticle: "z-particle",
  effect5: "effect_5",
  drift: "drift",
  soul: "soul_0",
  scary: "scary_face",
};

// ---- verified presets (from particles.md) ----
const PRESETS = {
  aura: "aura",
  mobDeath: "mobDeath",
  mobDeathSoul: "mobDeathSoul",
  stomp: "stomp",
  // firecracker presets (verified colours)
  yellowFirecrackerSmall: "yellowFirecrackerSmall",
  yellowFirecrackerLarge: "yellowFirecrackerLarge",
  whiteFirecrackerSmall: "whiteFirecrackerSmall",
  whiteFirecrackerLarge: "whiteFirecrackerLarge",
  redFirecrackerSmall: "redFirecrackerSmall",
  redFirecrackerLarge: "redFirecrackerLarge",
  cyanFirecrackerSmall: "cyanFirecrackerSmall",
  cyanFirecrackerLarge: "cyanFirecrackerLarge",
  // status presets
  damageInner: "damageInner",
  damageOuter: "damageOuter",
  healingPulseInner: "healingPulseInner",
  healingPulseOuter: "healingPulseOuter",
  shieldInner: "shieldInner",
  shieldOuter: "shieldOuter",
  speedInner: "speedInner",
  speedOuter: "speedOuter",
};

// ---- colour palette ----
const COLOURS = {
  revolverGold: 0xffd700,
  revolverYellow: 0xffaa00,
  revolverWhite: 0xffffff,
  knifeCrimson: 0xdc143c,
  knifeOrange: 0xff4500,
  knifeWhite: 0xffffff,
  lobbyCyan: 0x00ffff,
  lobbyTurquoise: 0x40e0d0,
  lobbyWhite: 0xffffff,
  victoryGold: 0xffd700,
  victoryWhite: 0xffffff,
  ownerGold: 0xffea70,
  ownerWhite: 0xffffff,
  impactYellow: 0xffff00,
  trailGrey: 0xcccccc,
};

// ---- playParticleEffect wrapper ----
function playParticleEffect(opts) {
  if (typeof S === "undefined" || !S.api) return;
  if (typeof S.api.playParticleEffect === "function") {
    try {
      S.api.playParticleEffect(opts);
      return true;
    } catch (e) {}
  }
  return false;
}

// ---- spawnParticle fallback (uses verified texture where possible) ----
function spawnParticles(opts, count) {
  if (typeof S === "undefined" || !S.api) return;
  if (typeof S.api.spawnParticle === "function") {
    for (let i = 0; i < count; i++) {
      const p = {
        x: opts.x + (Math.random() - 0.5) * 0.4,
        y: opts.y + (Math.random() - 0.5) * 0.4,
        z: opts.z || 0,
        colour: opts.colour || 0xffffff,
        life: opts.life || 0.3,
        size: opts.size || 0.3,
      };
      try { S.api.spawnParticle(opts.ownerId || null, p); } catch (e) {}
    }
  }
}

// ---- reusable particle effect builders ----
// Each takes (x, y, z, ownerId) and fires a short particle burst.

export function muzzleFlash(x, y, z, ownerId) {
  z = z || 0;
  const effect = {
    presetId: PRESETS.whiteFirecrackerSmall,
    pos1: [x, y, z],
    pos2: [x + 0.3, y + 0.3, z],
    colorGradients: [{
      timeFraction: 0, minColor: [255, 170, 0, 1], maxColor: [255, 255, 255, 1],
    }],
    minLifeTime: 0.08,
    maxLifeTime: 0.15,
    minSize: 0.2,
    maxSize: 0.4,
    manualEmitCount: 6,
    blendMode: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: COLOURS.revolverYellow, life: 0.15, size: 0.3 }, 6);
  }
}

export function tracer(x0, y0, z0, x1, y1, z1, ownerId) {
  z0 = z0 || 0; z1 = z1 || 0;
  // fire a short burst at the hit point (playParticleEffect is instantaneous)
  const effect = {
    presetId: PRESETS.cyanFirecrackerSmall,
    pos1: [x1, y1, z1],
    pos2: [x1 + 0.2, y1 + 0.2, z1],
    colorGradients: [{
      timeFraction: 0, minColor: [100, 255, 255, 1], maxColor: [255, 255, 255, 1],
    }],
    minLifeTime: 0.05,
    maxLifeTime: 0.12,
    minSize: 0.15,
    maxSize: 0.3,
    manualEmitCount: 4,
    blendMode: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x: x1, y: y1, z: z1, colour: COLOURS.lobbyCyan, life: 0.1, size: 0.2 }, 4);
  }
}

export function wallImpact(x, y, z, ownerId) {
  z = z || 0;
  const effect = {
    presetId: PRESETS.yellowFirecrackerSmall,
    pos1: [x, y, z],
    pos2: [x + 0.2, y + 0.2, z],
    colorGradients: [{
      timeFraction: 0, minColor: [255, 255, 0, 1], maxColor: [255, 200, 0, 1],
    }],
    minLifeTime: 0.1,
    maxLifeTime: 0.3,
    minSize: 0.25,
    maxSize: 0.4,
    manualEmitCount: 5,
    blendMode: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: COLOURS.impactYellow, life: 0.3, size: 0.35 }, 5);
  }
}

export function knifeSlash(x, y, z, ownerId) {
  z = z || 0;
  const effect = {
    presetId: PRESETS.redFirecrackerSmall,
    pos1: [x, y, z],
    pos2: [x + 0.5, y + 0.5, z],
    colorGradients: [{
      timeFraction: 0, minColor: [220, 20, 60, 1], maxColor: [255, 140, 0, 1],
    }],
    minLifeTime: 0.1,
    maxLifeTime: 0.25,
    minSize: 0.2,
    maxSize: 0.4,
    manualEmitCount: 6,
    blendMode: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: COLOURS.knifeCrimson, life: 0.2, size: 0.3 }, 6);
  }
}

export function knifeTrailPoint(x, y, z, ownerId) {
  z = z || 0;
  const effect = {
    presetId: PRESETS.orangeFirecrackerSmall,
    pos1: [x, y, z],
    pos2: [x + 0.2, y + 0.2, z],
    colorGradients: [{
      timeFraction: 0, minColor: [255, 69, 0, 1], maxColor: [255, 165, 0, 1],
    }],
    minLifeTime: 0.05,
    maxLifeTime: 0.15,
    minSize: 0.15,
    maxSize: 0.25,
    manualEmitCount: 2,
    blendMode: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: COLOURS.knifeOrange, life: 0.1, size: 0.2 }, 2);
  }
}

export function knifeImpact(x, y, z, ownerId) {
  z = z || 0;
  const effect = {
    presetId: PRESETS.redFirecrackerLarge,
    pos1: [x, y, z],
    pos2: [x + 0.3, y + 0.3, z],
    colorGradients: [{
      timeFraction: 0, minColor: [255, 69, 0, 1], maxColor: [255, 255, 255, 1],
    }],
    minLifeTime: 0.1,
    maxLifeTime: 0.3,
    minSize: 0.3,
    maxSize: 0.5,
    manualEmitCount: 5,
    blendMode: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: COLOURS.knifeOrange, life: 0.3, size: 0.4 }, 5);
  }
}

// ---- elimination effect ----
export function eliminationEffect(x, y, z, effectId, ownerId) {
  z = z || 0;
  let preset, colours;
  switch (effectId) {
    case "sparkBurst":
      preset = PRESETS.whiteFirecrackerLarge;
      colours = [255, 255, 255, 1];
      break;
    case "iceShatter":
      preset = PRESETS.cyanFirecrackerLarge;
      colours = [0, 255, 255, 1];
      break;
    case "electricBurst":
      preset = PRESETS.yellowFirecrackerLarge;
      colours = [255, 255, 0, 1];
      break;
    case "goldenBurst":
      preset = PRESETS.yellowFirecrackerLarge;
      colours = [255, 215, 0, 1];
      break;
    case "cosmicCollapse":
      preset = PRESETS.purpleFirecrackerLarge;
      colours = [106, 13, 218, 1];
      break;
    default:
      preset = PRESETS.mobDeath;
      colours = [255, 0, 0, 1];
  }
  const effect = {
    presetId: preset,
    pos1: [x, y, z],
    pos2: [x + 0.4, y + 0.4, z],
    colorGradients: [{
      timeFraction: 0, minColor: colours, maxColor: [255, 255, 255, 1],
    }],
    minLifeTime: 0.2,
    maxLifeTime: 0.5,
    minSize: 0.3,
    maxSize: 0.6,
    manualEmitCount: 10,
    blendMode: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: COLOURS.knifeCrimson, life: 0.5, size: 0.5 }, 10);
  }
}

// ---- fountain sparkle (lobby ambient) ----
export function fountainSparkle(x, y, z) {
  z = z || 0;
  if (Math.random() > 0.35) return; // throttle
  const effect = {
    texture: TEXTURES.bubble,
    pos1: [x, y, z],
    pos2: [x + 0.15, y + 0.15, z],
    minLifeTime: 0.3,
    maxLifeTime: 0.8,
    minEmitPower: 0.5,
    maxEmitPower: 1.0,
    minSize: 0.15,
    maxSize: 0.3,
    colorGradients: [{
      timeFraction: 0, minColor: [0, 255, 255, 1], maxColor: [200, 255, 255, 1],
    }],
    velocityGradients: [{
      timeFraction: 0, factor: 0.5, factor2: 0.5,
    }],
    blendMode: 1,
    manualEmitCount: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: COLOURS.lobbyCyan, life: 0.8, size: 0.25 }, 1);
  }
}

// ---- draw circle (shrink zone boundary) ----
export function drawCircle(x, y, z, radius, colour) {
  z = z || 0;
  colour = colour || COLOURS.lobbyCyan;
  const steps = Math.max(16, Math.ceil(radius * 0.6));
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    const effect = {
      presetId: PRESETS.cyanFirecrackerSmall,
      pos1: [px, py, z],
      pos2: [px + 0.1, py + 0.1, z],
      colorGradients: [{
        timeFraction: 0, minColor: [0, 255, 255, 1], maxColor: [255, 255, 255, 1],
      }],
      minLifeTime: 0.3,
      maxLifeTime: 0.6,
      minSize: 0.2,
      maxSize: 0.4,
      manualEmitCount: 1,
      blendMode: 1,
    };
    if (!playParticleEffect(effect)) {
      spawnParticles({ x: px, y: py, z, colour, life: 0.5, size: 0.35 }, 1);
    }
  }
}

// ---- victory burst ----
export function victoryBurst(x, y, z, ownerId) {
  z = z || 0;
  const effect = {
    presetId: PRESETS.yellowFirecrackerLarge,
    pos1: [x, y, z],
    pos2: [x + 0.5, y + 0.5, z],
    colorGradients: [{
      timeFraction: 0, minColor: [255, 215, 0, 1], maxColor: [255, 255, 255, 1],
    }],
    minLifeTime: 0.3,
    maxLifeTime: 0.8,
    minSize: 0.3,
    maxSize: 0.7,
    manualEmitCount: 15,
    blendMode: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: COLOURS.victoryGold, life: 0.8, size: 0.5 }, 15);
  }
}

// ---- level-up celebration ----
export function levelUpEffect(x, y, z, ownerId) {
  z = z || 0;
  const effect = {
    presetId: PRESETS.glint !== undefined ? "aura" : PRESETS.whiteFirecrackerSmall,
    pos1: [x, y, z],
    pos2: [x + 0.3, y + 0.6, z],
    colorGradients: [{
      timeFraction: 0, minColor: [255, 215, 0, 1], maxColor: [255, 255, 255, 1],
    }],
    minLifeTime: 0.3,
    maxLifeTime: 0.7,
    minSize: 0.25,
    maxSize: 0.5,
    manualEmitCount: 8,
    blendMode: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: COLOURS.revolverGold, life: 0.7, size: 0.4 }, 8);
  }
}

// ---- owner join aura ----
export function ownerJoinEffect(x, y, z, ownerId) {
  z = z || 0;
  const effect = {
    presetId: PRESETS.aura,
    pos1: [x, y, z],
    pos2: [x + 0.5, y + 0.5, z],
    colorGradients: [{
      timeFraction: 0, minColor: [255, 234, 112, 1], maxColor: [255, 255, 255, 1],
    }],
    minLifeTime: 0.4,
    maxLifeTime: 0.9,
    minSize: 0.3,
    maxSize: 0.6,
    manualEmitCount: 5,
    blendMode: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: COLOURS.ownerGold, life: 0.9, size: 0.45 }, 5);
  }
}

// ---- pad idle (subtle cyan pulse at queue pads) ----
export function padIdle(x, y, z, teamColour) {
  z = z || 0;
  const effect = {
    presetId: PRESETS.cyanFirecrackerSmall,
    pos1: [x, y, z],
    pos2: [x + 0.15, y + 0.15, z],
    colorGradients: [{
      timeFraction: 0, minColor: [0, 255, 255, 1], maxColor: [200, 255, 255, 1],
    }],
    minLifeTime: 0.2,
    maxLifeTime: 0.4,
    minSize: 0.15,
    maxSize: 0.3,
    manualEmitCount: 1,
    blendMode: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: COLOURS.lobbyCyan, life: 0.4, size: 0.2 }, 1);
  }
}

// ---- teleport effect ----
export function teleportEffect(x, y, z, ownerId) {
  z = z || 0;
  const effect = {
    presetId: PRESETS.whiteFirecrackerLarge,
    pos1: [x, y, z],
    pos2: [x + 0.4, y + 0.4, z],
    colorGradients: [{
      timeFraction: 0, minColor: [255, 255, 255, 1], maxColor: [200, 255, 255, 1],
    }],
    minLifeTime: 0.2,
    maxLifeTime: 0.5,
    minSize: 0.3,
    maxSize: 0.6,
    manualEmitCount: 8,
    blendMode: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: COLOURS.lobbyWhite, life: 0.5, size: 0.45 }, 8);
  }
}

// ---- snow particle (frost map ambient) ----
export function snowParticle(x, y, z) {
  z = z || 0;
  if (Math.random() > 0.4) return;
  const effect = {
    texture: TEXTURES.snowflake,
    pos1: [x, y, z],
    pos2: [x + 0.1, y + 0.1, z],
    minLifeTime: 0.5,
    maxLifeTime: 1.2,
    minEmitPower: 0.2,
    maxEmitPower: 0.5,
    minSize: 0.1,
    maxSize: 0.2,
    colorGradients: [{
      timeFraction: 0, minColor: [255, 255, 255, 1], maxColor: [200, 220, 255, 1],
    }],
    velocityGradients: [{
      timeFraction: 0, factor: 0.3, factor2: 0.3,
    }],
    blendMode: 1,
    manualEmitCount: 1,
  };
  if (!playParticleEffect(effect)) {
    spawnParticles({ x, y, z, colour: 0xffffff, life: 1.0, size: 0.15 }, 1);
  }
}

// ---- tick: throttle fountain sparkles on known fountain block positions ----
export function tickParticles(fountainPositions, snowPositions) {
  if (!fountainPositions) return;
  for (const pos of fountainPositions) {
    fountainSparkle(pos.x, pos.y, pos.z || 0);
  }
  if (snowPositions) {
    for (const pos of snowPositions) {
      snowParticle(pos.x, pos.y, pos.z || 0);
    }
  }
}

// ---- cleanup (placeholder; particles are instantaneous, no cleanup needed) ----
export function cleanupFallback(ageMs) {
  // particle effects are instantaneous; no persistent fallback blocks to cleanup.
  // This function exists for API parity with the old spawnParticle-based code.
}
