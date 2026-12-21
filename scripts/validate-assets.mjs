#!/usr/bin/env node
// validate-assets.mjs — verify map builders produce valid meta with zones, spawns, bounds, centre
// Parses SUNSET_META / NEON_META / FROST_META from file text.

import { readFile } from "fs/promises";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

function extractMeta(content, preferred) {
  const prefMatch = content.match(new RegExp(preferred + "\\s*=\\s*\\{", "m"));
  if (prefMatch) {
    const start = prefMatch.index;
    let depth = 0, end = start;
    for (let i = start; i < content.length; i++) {
      if (content[i] === "{") depth++;
      if (content[i] === "}") {
        depth--;
        if (depth === 0) { end = i + 1; break; }
      }
    }
    return content.slice(start, end);
  }
  return null;
}

function extractBounds(metaText) {
  const boundsMatch = metaText.match(/bounds\s*:\s*\{([\s\S]*?)\n\}/);
  if (!boundsMatch) return null;
  const inner = boundsMatch[1];
  const zones = {};
  const zoneRegex = /(\d+)\s*:\s*\{[\s\S]*?\}/g;
  let m;
  while ((m = zoneRegex.exec(inner)) !== null) {
    const num = parseInt(m[1]);
    const block = m[0];
    const minX = block.match(/minX\s*:\s*(-?\d+)/);
    const maxX = block.match(/maxX\s*:\s*(-?\d+)/);
    const minZ = block.match(/minZ\s*:\s*(-?\d+)/);
    const maxZ = block.match(/maxZ\s*:\s*(-?\d+)/);
    if (minX && maxX && minZ && maxZ) {
      zones[num] = {
        minX: parseInt(minX[1]), maxX: parseInt(maxX[1]),
        minZ: parseInt(minZ[1]), maxZ: parseInt(maxZ[1]),
      };
    }
  }
  return zones;
}

function extractSpawns(metaText) {
  // spawns: { 1: { A: [x,y,z], B: [x,y,z] }, 2: { ... } }
  const spawnsMatch = metaText.match(/spawns\s*:\s*\{([\s\S]*?)\n\}/);
  if (!spawnsMatch) return null;
  const inner = spawnsMatch[1];
  const spawns = {};
  const spawnRegex = /(\d+)\s*:\s*\{([\s\S]*?)\}/g;
  let m;
  while ((m = spawnRegex.exec(inner)) !== null) {
    const mode = parseInt(m[1]);
    const block = m[2];
    const aMatch = block.match(/A\s*:\s*\[([^\]]+)\]/);
    const bMatch = block.match(/B\s*:\s*\[([^\]]+)\]/);
    if (aMatch && bMatch) {
      spawns[mode] = {
        A: aMatch[1].split(",").map(s => parseFloat(s.trim())),
        B: bMatch[1].split(",").map(s => parseFloat(s.trim())),
      };
    }
  }
  return spawns;
}

function extractSpectator(metaText) {
  // spectator: { 1: [x,y,z], 2: [x,y,z], ... }
  const specMatch = metaText.match(/spectator\s*:\s*\{([\s\S]*?)\n\}/);
  if (!specMatch) return null;
  const inner = specMatch[1];
  const spec = {};
  const specRegex = /(\d+)\s*:\s*\[([^\]]+)\]/g;
  let m;
  while ((m = specRegex.exec(inner)) !== null) {
    const mode = parseInt(m[1]);
    spec[mode] = m[2].split(",").map(s => parseFloat(s.trim()));
  }
  return spec;
}

function extractField(metaText, field) {
  const re = new RegExp(field + "\\s*:\\s*(\\[[^\\]]*\\]|\\{[^\\}]*\\}|[^,\\n\\{]+)", "m");
  const m = metaText.match(re);
  if (!m) return null;
  let val = m[1].trim();
  if (val.endsWith(",")) val = val.slice(0, -1);
  if (val.startsWith("[")) {
    val = val.slice(1, -1).trim();
    try { return val.split(",").map(s => parseFloat(s.trim())); } catch { return val; }
  }
  if (val.startsWith("'") || val.startsWith('"')) return val.slice(1, -1);
  if (!isNaN(parseFloat(val))) return parseFloat(val);
  return val;
}

async function main() {
  console.log("=== Asset / Map Meta Validation ===\n");

  const maps = [
    { file: "src/game/sunset.js", name: "Sunset District", metaName: "SUNSET_META", expectedModes: 4 },
    { file: "src/game/neon.js", name: "Neon Junction", metaName: "NEON_META", expectedModes: 4 },
    { file: "src/game/frost.js", name: "Frostline Facility", metaName: "FROST_META", expectedModes: 4 },
  ];

  let allOk = true;

  for (const map of maps) {
    const content = await readFile(join(ROOT, map.file), "utf-8");
    const metaText = extractMeta(content, map.metaName);

    console.log(`--- ${map.name} (${map.file}) ---`);

    if (!metaText) {
      console.log(`   ❌ ${map.metaName} not found`);
      allOk = false;
      continue;
    }

    const bounds = extractBounds(metaText);
    const spawns = extractSpawns(metaText);
    const spectator = extractSpectator(metaText);
    const center = extractField(metaText, "center");
    const id = extractField(metaText, "id");
    const name = extractField(metaText, "name");

    const issues = [];

    // Bounds / zones
    if (!bounds || Object.keys(bounds).length === 0) {
      issues.push("missing or empty bounds");
    } else {
      const nums = Object.keys(bounds).map(n => parseInt(n)).sort((a, b) => a - b);
      for (const n of nums) {
        const b = bounds[n];
        const w = b.maxX - b.minX, h = b.maxZ - b.minZ;
        if (w < 20 || h < 15) issues.push(`mode ${n} bounds too small: ${w}×${h}`);
        if (w > 200 || h > 200) issues.push(`mode ${n} bounds too large: ${w}×${h}`);
      }
      if (nums.length < 1) issues.push("no bound modes");
    }

    // Spawns
    if (!spawns || Object.keys(spawns).length === 0) {
      issues.push("missing spawns");
    } else {
      for (const mode of Object.keys(spawns)) {
        const s = spawns[mode];
        if (!s.A || s.A.length < 3) issues.push(`mode ${mode} spawn A invalid: ${JSON.stringify(s.A)}`);
        if (!s.B || s.B.length < 3) issues.push(`mode ${mode} spawn B invalid: ${JSON.stringify(s.B)}`);
      }
    }

    // Spectator
    if (!spectator || Object.keys(spectator).length === 0) {
      issues.push("missing spectator points");
    } else {
      for (const mode of Object.keys(spectator)) {
        const pt = spectator[mode];
        if (!Array.isArray(pt) || pt.length < 3) issues.push(`mode ${mode} spectator invalid: ${JSON.stringify(pt)}`);
      }
    }

    // Centre
    if (!center || !Array.isArray(center) || center.length < 3) {
      issues.push(`centre invalid: ${JSON.stringify(center)}`);
    }

    // Consistency: number of bound modes should match spawns + spectator modes
    const boundModes = bounds ? Object.keys(bounds).length : 0;
    const spawnModes = spawns ? Object.keys(spawns).length : 0;
    const specModes = spectator ? Object.keys(spectator).length : 0;
    if (boundModes !== spawnModes || boundModes !== specModes) {
      issues.push(`mode count mismatch: bounds=${boundModes}, spawns=${spawnModes}, spectator=${specModes}`);
    }

    if (issues.length > 0) {
      console.log(`   ❌ Issues:`);
      for (const issue of issues) console.log(`      - ${issue}`);
      allOk = false;
    } else {
      console.log(`   ✅ Valid`);
    }

    // Summary
    const zoneCount = bounds ? Object.keys(bounds).length : 0;
    console.log(`   ✓ Name: ${name || "N/A"}`);
    console.log(`   ✓ ID: ${id || "N/A"}`);
    console.log(`   ✓ Zones: ${zoneCount} (modes ${bounds ? Object.keys(bounds).map(n => n).join(", ") : "N/A"})`);
    if (spawns) {
      for (const mode of Object.keys(spawns).sort((a, b) => a - b)) {
        const s = spawns[mode];
        console.log(`   ✓ Mode ${mode} spawn A: [${s.A.join(", ")}], B: [${s.B.join(", ")}]`);
      }
    }
    if (spectator) {
      for (const mode of Object.keys(spectator).sort((a, b) => a - b)) {
        console.log(`   ✓ Mode ${mode} spectator: [${spectator[mode].join(", ")}]`);
      }
    }
    if (center) console.log(`   ✓ Centre: [${center.join(", ")}]`);
    console.log("");
  }

  console.log(allOk ? "✅ All map assets validate" : "❌ Some map assets have issues");
  if (!allOk) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
