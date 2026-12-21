# DEADLOCK — Development Status

Generated: 2026-12-21

## Current Version

DEADLOCK v1.0.0 | Bloxd.io World Code | World owner: kwissyr

## What's Built

### Core Infrastructure (complete)
- config.js, state.js, utils.js — foundation, all constants and helpers
- geometry.js, architecture.js, props.js, props2.js, propsFont.js, landscape.js —
  full builder library (19 + 13 + 7 + 11 + 1 + 7 = 58 builder functions)
- generator.js — incremental build scheduler with pause/resume/stop, region guard

### Maps (complete)
- lobby.js — Skyline lobby with 8 pads (1v1/2v2/3v3/4v4 A/B), fountain,
  spawn plaza, shop shell, leaderboard, decorations
- sunset.js + sunsetProps.js — Sunset District (MEDITERRANEAN, 5 zones,
  MARKET STREET/CENTRAL PLAZA/GARDEN LANE, marina spawn B)
- neon.js + neonProps.js — Neon Junction (DARK CITY, 5 zones, 16 skyscrapers,
  arcade lane/main crossing/metro entry, hotel plaza spawn B)
- frost.js + frostProps.js — Frostline Facility (SNOWY INDUSTRIAL, 5 zones,
  container yard/reactor hall/maintenance tunnel, research lab spawn B)

### Gameplay (complete)
- arenas.js — arena registry, clickable venue tiles, lifetime stats
- queues.js — 8 pads with state machine (EMPTY/WAITING/READY/COUNTDOWN/
  RESERVING/TRANSFERRING)
- voting.js — 10-second map vote with 4 options
- matches.js — match state machine (RESERVED through CLEANUP), formFromQueue,
  killfeed
- rounds.js — round flow (COUNTDOWN/PLAYING/END_ROUND/MATCH_END), sudden death
  shrink zone (20s, linear shrink to 12x12)
- players.js — player handlers as exported functions, team/role, elimination,
  spectator, score
- collision.js — AABB, ray-AABB, segment-AABB, cone hit test, player raycast
- revolver.js — hitscan revolver: raycast vs players, instant damage, hitmarker,
  crosshair text, cooldown/reload
- knife.js — melee stab cone + throw projectile, cone hit test, throw creation
- projectiles.js — knife projectile lifecycle (creation, swept movement,
  wall/player hit, cleanup)
- eliminations.js — idempotent eliminate(), killfeed, reward scoring

### HUD + FX + Sounds (complete)
- hud.js — per-player HUD text + indicators, queue HUD, vote HUD, event notices
- particles.js — 17 effects using S.api.playParticleEffect (verified textures/
  presets from docs) with spawnParticle fallback
- sounds.js — 24 sound functions with all IDs verified against docs/sounds.md

### Progression + Storage + Cosmetics (complete)
- progression.js — XP/level system, rewards, level math
- storage.js — persistent per-player storage via playerDbValue (key "dl1")
- cosmetics.js — full catalog (4 skins, 6 revolver tracers, 6 knife trails,
  5 elimination effects, 7 titles), ownership, equip, title reservation check

### Admin + Commands (partial)
- owner.js — owner detection (api.ownerDbId match + entity name), ownership
- admin.js — admin flag detection, kick/ban/mute/broadcast/settings/reload
- adminBuild.js — admin block placement with region guard
- adminMatch.js — admin match control (force start/stop, skip vote, force map,
  force eliminate)
- commands.js — 16 slash commands (/kick, /ban, /mute, /unmute, /announce,
  /set, /reload, /build, /clear, /owner, /transfer, /start, /stop, /skip,
  /forcemap, /eliminate, /help)

### Input + Render + Network + Top-Level (complete)
- aiming.js — raw aim, smoothing, prediction, sensitivity, recoil
- connection.js — S.connect() wrapper, online/offline/reconnect events
- platforms.js — gamepad Button enum (Xbox/PlayStation/Switch), helpers
- input.js — mouse/gamepad/keyboard dispatch to aiming/combat/movement,
  per-frame tickInput driver
- render.js — block/entity placement, Score, event/particle broadcast
- movement.js — input-direction move target + direction arrow API
- combat.js — weapon state machine (revolver/knife IDLE/AIMING/etc.)
- network.js — latency, snapshot queuing, replay viewer, spectate-CTS handoff
- main.js — top-level init tying all subsystems, game loop tick, destroy
- native.js — test-only mock S API

### Entry Point (complete)
- index.js — ONLY callback-assigning file. Assigns onPlayerJoin,
  onPlayerLeave, onPlayerDamagingOtherPlayer, onAttemptKillPlayer,
  onPlayerReceivingKnockback, onPlayerChat. rAF game loop with per-module
  try/catch dispatch. buildMap(name) dispatches to buildSunset/buildNeon/
  buildFrost. startMatchFromQueue() creates match + starts vote.

## Portal (complete)
- src/App.tsx — React + Vite + Tailwind installer portal
- Per-file COPY button (navigator.clipboard.writeText)
- Live char counter vs 512k cap (green <90%, yellow <95%, red >95%)
- Download ZIP button (JSZip, DEFLATE level 9, DEADLOCK-Bloxd-v1.0.0.zip)
- ZIP includes all game files + DEADLOCK-Bloxd-v1.0.0.meta.txt

## Not Yet Built / Not Yet Verified

- Full 60+ command list (only 16 implemented)
- Grenade weapon
- Rifle weapon
- Shop physical interactions (openShop/createShopItem)
- Leaderboard mesh entity / multilineTextBox display
- Cosmetic shop (purchase/equip/unequip via shop or commands)
- Title display in name tags/HUD
- Snow particles on Frostline Facility (snowPositions not set by map builder)
- Fountain particles (fountainPositions not set by map builder)
- Network replay viewer (not wired into game loop)
- 30-minute performance benchmark (scenario 9 of §19.4)
- Full 9-scenario simulation (sim.mjs is basic harness only)
- Live testing in Bloxd.io (NOT POSSIBLE from build environment)

## Validation Status

- Character count: 315,979 chars (60% of 512k cap) — PASS
- Module validation: 51/51 pass, 0 warnings — PASS
- Asset validation: all 3 maps valid — PASS
- Build: dist/index.html 654.91 kB (gzip 183.52 kB) — PASS
- Simulation: basic harness runs (100 ticks, 4 players) — PARTIAL
- Live testing: NONE — REQUIRED before release

## Next Steps

1. Write remaining docs (INSTALL.md, OWNER-SETUP.md, GAMEPLAY-BALANCE.md,
   MAP-LAYOUTS.md, BUILD-GUIDE.md, TROUBLESHOOTING.md, TEST-CHECKLIST.md,
   DEVELOPMENT-STATUS.md, CHARACTER-REPORT.txt)
2. Upgrade sim.mjs to cover all 9 scenarios from §19.4
3. Populate scripts/docs-cache/ with fetched doc pages for validate-assets.mjs
4. Write scripts/bundle.mjs (esbuild fallback) — Tier 3
5. Write scripts/package-check.mjs — Tier 3
6. Live test in Bloxd.io (REQUIRED)
