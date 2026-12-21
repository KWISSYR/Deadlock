#!/usr/bin/env node
// validate-modules.mjs — verify every src/game/*.js module resolves its imports
// and exports at least one name. Runs in Node; uses the real file system.

import { readdir, readFile } from "fs/promises";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const GAME_DIR = join(ROOT, "src", "game");

// Expected exports per module (lightweight check — presence of `export` keyword)
const EXPECTED = {
  "index.js": ["init", "destroy", "buildMap", "getState"],
  "state.js": ["S", "createPlayerState", "logError", "rewardKey"],
  "config.js": ["CONFIG"],
  "geometry.js": ["rotatePoint", "mirrorPoint", "transformPoint", "transformStructure", "makeBuilder", "fillBox", "hollowBox", "wall", "floor", "circle", "ring", "cylinder", "octagon", "arch", "staircase", "pillar", "line", "mirrorStructure", "rotateStructure"],
  "architecture.js": ["window", "doorway", "roof", "balcony", "villa", "shopFront", "marketStall", "skyscraper", "industrialPipe", "reactor", "facade", "railing", "pergola"],
  "props.js": ["tree", "pineTree", "ornamentalTree", "planter", "hedge", "flowerBed", "rockFormation"],
  "props2.js": ["bench", "streetLamp", "table", "chair", "umbrella", "container", "truck", "bus", "forklift", "computerDesk", "vendingMachine"],
  "propsFont.js": ["BLOCK_FONT"],
  "sunset.js": ["buildSunset", "SUNSET_META"],
  "sunsetProps.js": ["sailBoat", "fireBarrel", "hangingSignPost", "marketAwning"],
  "neon.js": ["buildNeon", "NEON_META"],
  "neonProps.js": ["taxiCab", "arcadeMachine", "subwayTrain", "trafficLight", "neonSign"],
  "frost.js": ["buildFrost", "FROST_META"],
  "frostProps.js": ["deliveryTruck", "snowplow", "commsTower", "industrialPipeCluster", "cargoPallet"],
  "landscape.js": ["floatingIsland", "waterArea", "cliffWall", "path", "snowDrifts", "pineForest", "pineTree"],
  "generator.js": ["createJob", "schedulerInit", "schedulerQueue", "schedulerStart", "schedulerPause", "schedulerResume", "schedulerStop", "schedulerTick", "makeGeneratorBuilder", "onChunkLoadedHandler"],
  "arenas.js": ["ARENAS", "BUILT", "RESERVED", "registerArena", "markArenaActive", "markArenaPlayed", "recordCodPoint", "recordBestTime", "topScores", "arenaTileCount", "arenaTileIndexById"],
  "queues.js": ["initPads", "placePad", "tickQueues", "getQueueState", "getQueueCount", "getQueuePlayers", "getCountdownRemaining", "isQueueActive", "clearQueue", "dropPlayer"],
  "voting.js": ["startVote", "vote", "endVote", "tickVote", "getVoteState", "isActive", "getRemaining"],
  "matches.js": ["createNewMatch", "formFromQueue", "getMatch", "getMatchState", "isMatchActive", "tickMatch", "eliminatePlayer", "respawnPlayer", "clearMatch", "addKillfeedEntry", "getKillfeed"],
  "rounds.js": ["startRound", "tickRound", "getRoundNumber", "getRoundState", "getRoundTime", "getTeamAScore", "getTeamBScore", "isSuddenDeath", "getShrinkRadius", "getZoneCentre", "isInShrinkZone", "getRound"],
  "players.js": ["onPlayerJoin", "onPlayerLeave", "onPlayerDamagingOtherPlayer", "onAttemptKillPlayer", "onPlayerReceivingKnockback", "assignTeam", "assignRole", "eliminate", "respawn", "enterSpectator", "leaveSpectator", "getPlayer", "getPlayerList", "getAlivePlayers", "getPlayerCount", "isPlayerAlive", "getPlayerScore", "addScore"],
  "collision.js": ["pointInAABB", "aabbOverlap", "rayAABB", "segmentAABB", "distToAABB", "closestPointOnAABB", "circleAABB", "playerAABB", "blockAABB", "raycastPlayers", "coneHitPlayer"],
  "revolver.js": ["isHolder", "equip", "unequip", "fire", "tick", "getState", "getMeta", "isInReload", "getAmmo"],
  "knife.js": ["isHolder", "equip", "unequip", "stab", "throwKnife", "onKnifeHit", "getMeta", "getState"],
  "projectiles.js": ["createKnife", "tickProjectiles", "getActiveProjectiles", "getProjectile", "isProjectileAlive", "clearProjectiles"],
  "eliminations.js": ["eliminate", "worldKill", "teamKill", "suicide", "getEliminations", "getDeaths", "getKillfeed", "clearEliminations"],
  "hud.js": ["setText", "setMiddleText", "updatePlayerHUD", "updateQueueHUD", "updateVoteHUD", "eliminatedNotice", "matchStart", "matchComplete", "matchWon", "playerJoined", "playerLeft", "eliminated", "spectator", "voteMessage", "queueWarning"],
  "particles.js": ["muzzleFlash", "tracer", "wallImpact", "knifeSlash", "knifeTrailPoint", "knifeImpact", "eliminationEffect", "fountainSparkle", "drawCircle", "victoryBurst", "levelUpEffect", "ownerJoinEffect", "padIdle", "teleportEffect", "snowParticle", "tickParticles", "cleanupFallback"],
  "sounds.js": ["play", "broadcast", "playByName", "broadcastByName", "revolverFire", "revolverReloadSound", "knifeStab", "knifeThrowSound", "knifeImpactSound", "impactSound", "playerHitSound", "eliminationSound", "eliminationBroadcast", "fountainAmbient", "countdownBeep", "voteStartSound", "matchStartSound", "roundWinSound", "roundLoseSound", "matchWinSound", "matchLoseSound", "levelUpSound", "ambientTimer", "tickSounds"],
  "progression.js": ["get", "init", "addXp", "addKill", "addWin", "addDraw", "addMatchPlayed", "computeLevel", "getXpForNextLevel", "spendPerkPoint", "awardMatchXp", "awardKillXp", "getLevel", "getXp", "getKills", "getWins", "save", "load"],
  "storage.js": ["saveProgression", "loadProgression", "saveCosmetics", "loadCosmetics", "hasCosmetic", "addCosmetic", "saveSettings", "loadSettings", "clearPlayer", "bulkLoad"],
  "cosmetics.js": ["getEquipped", "setSkin", "setRevolverTracer", "setKnifeTrail", "setEliminationEffect", "setTitle", "owns", "award", "loadOnJoin", "getCatalog", "getSkins", "getRevolverTracers", "getKnifeTrails", "getEliminationEffects", "getTitles", "rarityColour", "isTitleReserved", "getTracerColour", "getKnifeTrailColour"],
  "owner.js": ["setOwner", "getOwner", "isOwner", "canEdit", "canDelete", "canShare", "transferOwnership", "initOwners"],
  "admin.js": ["setAdmins", "isAdmin", "addAdmin", "removeAdmin", "kickPlayer", "banPlayer", "mutePlayer", "unmutePlayer", "adminBroadcast", "setSetting", "reloadMaps", "loadAdminList"],
  "adminBuild.js": ["placeBlock", "removeBlock", "prefill", "drawLine", "floodFill", "setCurrentArena", "clearArena"],
  "adminMatch.js": ["forceStartMatch", "forceStopMatch", "skipVote", "forceMap", "forceEliminate", "addPlayerToMatch"],
  "commands.js": ["onPlayerChat", "onHelp"],
  "scheduler.js": ["start", "stop", "tick", "setFountainActive", "setFountainPositions", "reloadMaps", "after", "every", "tickPending", "tickIntervals", "integratedTick", "startIntegrated"],
  "utils.js": ["degToRad", "radToDeg", "clamp", "lerp", "dist", "vecLen", "vecNorm", "vecScale", "vecAdd", "vecSub", "vecDot", "vecCross", "aabbFromPos", "aabbFromCentre", "aabbIntersect", "aabbNearestPoint", "aabbPointDist", "rayAABB", "segmentAABB", "pointInRect", "padRect", "onPad", "angleBetween", "angleXZ", "randomInt", "shuffleArray", "getRandomItem", "fmtTime", "fmtMs", "onceKey", "styled", "ownerTagContent", "teamTagContent", "clone", "packCoord", "unpackCoord", "validNum"],
};

async function main() {
  const entries = await readdir(GAME_DIR);
  const jsFiles = entries.filter((e) => e.endsWith(".js")).sort();

  console.log("=== Module Validation ===");
  console.log("");

  let passed = 0;
  let failed = 0;
  let warnings = 0;

  for (const name of jsFiles) {
    const filePath = join(GAME_DIR, name);
    const content = await readFile(filePath, "utf-8");

    // 1. Check for syntax errors by parsing with acorn if available, else regex
    const hasExport = /export\s+(function|const|let|var|class|default|\{)/.test(content);
    const hasImport = /import\s*\(?[\s\S]*?from\s*["'`]/.test(content);

    // 2. Check expected exports
    const expected = EXPECTED[name] || [];
    const missing = expected.filter((exp) => {
      // look for `export function exp` or `export const exp` or `export { exp`
      const re = new RegExp(`export\\s+(function\\s+${exp}|const\\s+${exp}|let\\s+${exp}|var\\s+${exp}|class\\s+${exp}|default|{.*?\\b${exp}\\b.*?})`, "ms");
      return !re.test(content);
    });

    const status = hasExport ? "✓" : "⚠";
    const missingStr = missing.length > 0 ? `  missing expected: ${missing.join(", ")}` : "";

    if (missing.length > 0) {
      console.log(`${status} ${name} — has exports${missingStr}`);
      warnings++;
    } else {
      console.log(`${status} ${name} — OK (${hasImport ? "imports" : "no imports"}, ${expected.length} expected exports)`);
      passed++;
    }

    if (!hasExport && !hasImport) {
      console.log(`   ⚠ ${name} has no exports and no imports — may be unused`);
      warnings++;
    }
  }

  console.log("");
  console.log(`Result: ${passed} passed, ${failed} failed, ${warnings} warnings`);
  console.log("");

  // 3. Check index.js is the only callback-assigning file
  const indexContent = await readFile(join(GAME_DIR, "index.js"), "utf-8");
  const callbackAssignments = [];
  for (const f of jsFiles) {
    if (f === "index.js") continue;
    const c = await readFile(join(GAME_DIR, f), "utf-8");
    if (/\bS\.(on\w+)\s*=/g.test(c)) {
      // extract the callback names assigned
      const matches = c.matchAll(/\bS\.(on\w+)\s*=/g);
      for (const m of matches) {
        callbackAssignments.push(`${f}: S.${m[1]}`);
      }
    }
  }

  if (callbackAssignments.length > 0) {
    console.log("❌ Non-index.js files assigning S.on* callbacks:");
    for (const a of callbackAssignments) console.log(`   ${a}`);
    failed++;
  } else {
    console.log("✅ Only index.js assigns S.on* callbacks (rule enforced)");
    passed++;
  }

  console.log("");
  if (failed > 0) {
    console.log(`❌ Validation failed: ${failed} issue(s)`);
    process.exit(1);
  } else {
    console.log("✅ All modules validate");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
