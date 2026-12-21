# DEADLOCK — Build Guide

## Build Order

1. config.js, state.js, utils.js (foundation)
2. geometry.js, architecture.js, props.js, props2.js, propsFont.js, landscape.js
   (builder library)
3. generator.js (incremental scheduler)
4. lobby.js (Skyline lobby — all 8 pads, fountain, spawn, shop, leaderboard,
   decorations)
5. sunset.js + sunsetProps.js (Sunset District)
6. neon.js + neonProps.js (Neon Junction)
7. frost.js + frostProps.js (Frostline Facility)
8. arenas.js, queues.js, voting.js (arena registry + queues + voting)
9. matches.js, rounds.js, players.js, collision.js (match/round/player/collision)
10. revolver.js, knife.js, projectiles.js, eliminations.js (weapons + eliminations)
11. hud.js, particles.js, sounds.js (HUD + FX + sounds)
12. progression.js, storage.js, cosmetics.js (progression + storage + cosmetics)
13. owner.js, admin.js, adminBuild.js, adminMatch.js, commands.js (admin + commands)
14. scheduler.js, aiming.js, connection.js, platforms.js, input.js, render.js,
    movement.js, combat.js, network.js, main.js, native.js (infra + input + top-level)

## ETA

Build time depends on map size and buildBudgetMs. Each map has a large number of
blocks. With buildBudgetMs = 6 per tick at 20 tick/s, that's 120 blocks/s.
A map with ~5000 blocks takes ~42 seconds of build time.

The generator yields after each unit of work. The scheduler advances from tick
with a time budget. Pause/resume/stop are supported.

## Region Guard

The generator has an allowed-region guard that rejects writes outside configured
regions and into occupied arenas. Before writing, check api.isBlockInLoadedChunk.
If not loaded, wait for onChunkLoaded or call forceLoadChunk (from @plugins/helpers).
Never generate at import time, on join, or between rounds.

## Rebuild / Repair

- !buildLobby, !buildSunset, !buildNeon, !buildFrost — rebuild specific structures
- !buildPads, !buildShop, !buildLeaderboard, !buildFountain, !buildSpawn,
  !buildIsland, !buildDecorations — rebuild sub-jobs
- !buildStatus — show build progress (%
- !pauseBuild, !resumeBuild, !stopBuild — control the build scheduler
- !rebuild <structure> — rebuild a specific structure
- !repairMap <map> — repair a map (rebuild if not occupied)

## !buildStatus Output

Shows: structure name, progress %, current job, estimated time remaining,
block count placed, block count total.

## Region Guard Rejection

If a build writes outside the allowed region or into an occupied arena, the
write is rejected and logged. The build continues with the next job. No blocks
are placed outside the region.

## Occupied Arena Rebuild Refusal

If an arena is IN_USE, it cannot be rebuilt or repaired. Attempting to rebuild
an occupied arena logs a warning and skips the rebuild.

## Build Budget

config.buildBudgetMs = 6 (ms per tick). At 20 tick/s, that's 120 ms/s of build
work. The generator yields after each unit of work. The scheduler advances from
tick with a time budget.

## Chunk Safety

Before writing blocks, check api.isBlockInLoadedChunk. If not loaded, the
generator waits for onChunkLoaded or calls forceLoadChunk (from @plugins/helpers).
If forceLoadChunk is not available, the generator retries on the next tick.
Never generate at import time, on join, or between rounds.
