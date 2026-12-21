# DEADLOCK — Validation Report

Generated: 2026-12-21 | Build: npm run build (Vite + vite-plugin-singlefile)

## Character Count (scripts/count-chars.mjs)

Cap: 524,288 chars (512 kB)
Total: 315,979 chars (308.57 kB)
Cap remaining: 208,309 chars (203.43 kB)
Used: 60% of 512k cap
Status: PASS — within 220k-320k target range

Top 10 largest files:
  lobby.js         19,073 chars (18.63 kB)
  architecture.js  18,058 chars (17.63 kB)
  frost.js         17,681 chars (17.27 kB)
  neon.js          15,638 chars (15.27 kB)
  particles.js     13,846 chars (13.52 kB)
  sunset.js        12,327 chars (12.04 kB)
  geometry.js      11,191 chars (10.93 kB)
  index.js         11,048 chars (10.79 kB)
  props2.js        10,349 chars (10.11 kB)
  generator.js      9,101 chars (8.89 kB)

## Module Validation (scripts/validate-modules.mjs)

Result: 51 passed, 0 failed, 0 warnings
Rule enforced: only index.js assigns S.on* callbacks

All 51 game modules pass:
✓ admin.js, ✓ adminBuild.js, ✓ adminMatch.js, ✓ aiming.js,
✓ architecture.js, ✓ arenas.js, ✓ collision.js, ✓ combat.js,
✓ commands.js, ✓ config.js, ✓ connection.js, ✓ cosmetics.js,
✓ eliminations.js, ✓ frost.js, ✓ frostProps.js, ✓ generator.js,
✓ geometry.js, ✓ hud.js, ✓ index.js, ✓ input.js,
✓ knife.js, ✓ landscape.js, ✓ lobby.js, ✓ main.js,
✓ matches.js, ✓ movement.js, ✓ native.js, ✓ neon.js,
✓ neonProps.js, ✓ network.js, ✓ owner.js, ✓ particles.js,
✓ platforms.js, ✓ players.js, ✓ progression.js, ✓ projectiles.js,
✓ props.js, ✓ props2.js, ✓ propsFont.js, ✓ queues.js,
✓ render.js, ✓ revolver.js, ✓ rounds.js, ✓ scheduler.js,
✓ sounds.js, ✓ state.js, ✓ storage.js, ✓ sunset.js,
✓ sunsetProps.js, ✓ utils.js, ✓ voting.js

No missing expected exports. No unexpected S.on* assignments in non-index.js files.

## Asset / Map Meta Validation (scripts/validate-assets.mjs)

Result: all 3 maps valid

Sunset District (sunset.js):
  Zones: 4 (modes 1, 2, 3, 4)
  Mode 1: spawn A [35,101,-5], B [-30,101,15], spectator [2,112,5]
  Mode 2: spawn A [34,101,-3], B [-30,101,17], spectator [0,112,4]
  Mode 3: spawn A [33,101,-5], B [-30,101,19], spectator [-2,112,4]
  Mode 4: spawn A [30,101,-7], B [-28,101,21], spectator [-4,112,4]
  Centre: [2,100,5]

Neon Junction (neon.js):
  Zones: 4 (modes 1, 2, 3, 4)
  Mode 1: spawn A [-30,101,-5], B [32,101,15], spectator [0,112,5]
  Mode 2: spawn A [-32,101,-3], B [34,101,17], spectator [0,112,4]
  Mode 3: spawn A [-34,101,-5], B [36,101,19], spectator [0,112,3]
  Mode 4: spawn A [-36,101,-7], B [38,101,21], spectator [0,112,2]
  Centre: [0,100,5]

Frostline Facility (frost.js):
  Zones: 4 (modes 1, 2, 3, 4)
  Mode 1: spawn A [-32,101,-5], B [34,101,15], spectator [0,112,5]
  Mode 2: spawn A [-34,101,-3], B [36,101,17], spectator [0,112,4]
  Mode 3: spawn A [-36,101,-5], B [38,101,19], spectator [0,112,3]
  Mode 4: spawn A [-38,101,-7], B [40,101,21], spectator [0,112,2]
  Centre: [0,100,5]

All maps: 4 zones each, A/B spawns per mode, spectator points per mode, centre point.

## Build Output

dist/index.html: 654.91 kB (gzip: 183.52 kB)
Modules transformed: 85
Build tool: Vite + vite-plugin-singlefile
Status: PASS — builds cleanly

## Simulation (scripts/sim.mjs)

Status: basic harness run (100 ticks, 4 players, revolver + knife dry runs,
match creation, elimination, round start, 100-tick dispatch, admin commands,
cosmetics, progression, HUD update, cleanup).

The full 9-scenario simulation from contract §19.4 is NOT yet implemented.
See KNOWN-LIMITATIONS.md.

## Verification Types Used

- Static validation: validate-modules.mjs (ES module syntax, import/export
  resolution, cycle detection, callback assignment rule)
- Dependency validation: validate-modules.mjs (all imports resolve to existing
  flat files, all imported names are actually exported)
- Doc-name verification: validate-assets.mjs verifies map meta structure
  (bounds, spawns, spectator, centre per mode). Sound IDs verified manually
  against https://bloxd.io/docs/sounds.md. Particle textures/presets verified
  against https://bloxd.io/docs/particles.md.
- Node simulation: sim.mjs (basic harness, not full 9 scenarios)
- Live testing: NONE. Bloxd.io is not reachable from the build environment.

## Live Testing Required

See KNOWN-LIMITATIONS.md for the full checklist of items that require live
testing in Bloxd.io before the package can be considered complete.
