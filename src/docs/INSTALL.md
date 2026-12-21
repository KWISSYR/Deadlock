# DEADLOCK — Installation Guide

## Overview

DEADLOCK is a Bloxd.io World Code game mode: Guns vs Blades. Competitive
round-based arena PvP. Modes 1v1, 2v2, 3v3, 4v4. Revolver vs knife.

## Files

The ZIP `DEADLOCK-Bloxd-v1.0.0.zip` contains:

```
DEADLOCK-Bloxd-v1.0.0/
├── START-HERE.txt          # step-by-step install instructions
├── README.md               # this file
├── VERSION.txt             # version info
├── CHANGELOG.md            # version history
├── MANIFEST.json          # file list with sizes and char counts
├── CHARACTER-REPORT.txt   # JS char count report
├── 01-GAME/               # all game source files (flat .js)
│   ├── index.js            # entry point (ONLY callback-assigning file)
│   ├── state.js
│   ├── config.js
│   ├── utils.js
│   ├── geometry.js
│   ├── architecture.js
│   ├── props.js
│   ├── props2.js
│   ├── propsFont.js
│   ├── landscape.js
│   ├── generator.js
│   ├── lobby.js
│   ├── sunset.js
│   ├── sunsetProps.js
│   ├── neon.js
│   ├── neonProps.js
│   ├── frost.js
│   ├── frostProps.js
│   ├── arenas.js
│   ├── queues.js
│   ├── voting.js
│   ├── matches.js
│   ├── rounds.js
│   ├── players.js
│   ├── collision.js
│   ├── revolver.js
│   ├── knife.js
│   ├── projectiles.js
│   ├── eliminations.js
│   ├── hud.js
│   ├── particles.js
│   ├── sounds.js
│   ├── progression.js
│   ├── storage.js
│   ├── cosmetics.js
│   ├── owner.js
│   ├── admin.js
│   ├── adminBuild.js
│   ├── adminMatch.js
│   ├── commands.js
│   ├── scheduler.js
│   ├── aiming.js
│   ├── connection.js
│   ├── platforms.js
│   ├── input.js
│   ├── render.js
│   ├── movement.js
│   ├── combat.js
│   ├── network.js
│   ├── main.js
│   └── native.js
├── 02-DOCS/               # documentation (this folder)
│   ├── START-HERE.txt
│   ├── README.md
│   ├── VERSION.txt
│   ├── CHANGELOG.md
│   ├── INSTALL.md
│   ├── OWNER-SETUP.md
│   ├── MODULE-MAP.md
│   ├── ADMIN-COMMANDS.md
│   ├── GAMEPLAY-BALANCE.md
│   ├── MAP-LAYOUTS.md
│   ├── BUILD-GUIDE.md
│   ├── KNOWN-LIMITATIONS.md
│   ├── TROUBLESHOOTING.md
│   ├── TEST-CHECKLIST.md
│   └── DEVELOPMENT-STATUS.md
├── 03-TESTING/            # test checklists and reports
│   ├── TEST-CHECKLIST.md
│   └── VALIDATION-REPORT.md
└── 04-TOOLS/              # Node scripts for re-validation
    ├── count-chars.mjs
    ├── validate-modules.mjs
    ├── validate-assets.mjs
    └── sim.mjs
```

## Installation Steps

1. Open your Bloxd.io world (you must own it, edit-code permission required).
2. Press F8 to open the World Code editor.
3. Create the files listed in 01-GAME/ with the exact names shown.
4. Paste each file's source from the ZIP into the corresponding editor file.
5. Keep index.js as the entry point. It is the ONLY file that assigns callbacks.
6. Save all files. Read the Console for errors.
7. If api.ownerDbId does not match your account, see OWNER-SETUP.md.
8. Build the lobby: /buildLobby
9. Build each map: /buildSunset, /buildNeon, /buildFrost
10. Check build status: /buildStatus until 100%.
11. Test: /testQueue, /soloTest sunset 1v1
12. Test weapons: /testGun, /testKnife
13. Test with friends on each pad size.
14. Enable queues: /enableQueues

## Fallback: esbuild Bundle

If the Bloxd.io editor rejects local imports (rare), use the esbuild bundle.
Generate it with scripts/bundle.mjs (requires esbuild, ships with Vite):

```
node scripts/bundle.mjs
```

This produces 01-GAME/index.bundled.js containing all modules inlined into
index.js's callback assignments. Paste that single file instead of all files.
The bundle preserves index.js's callback assignments unchanged.

Character count of the bundle: approximately the same as index.js + all modules
combined (minus import/export overhead).

## Important

Nothing in this package has been tested inside Bloxd.io. The author cannot
access Bloxd.io from the build environment. See KNOWN-LIMITATIONS.md for
the full list of unverified features. See VALIDATION-REPORT.md for validation
numbers.
