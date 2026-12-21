# DEADLOCK — Changelog

All notable changes to this project will be documented in this file.

## v1.0.0 — 2026-12-21

### Added

**Core infrastructure**
- config.js: CONFIG, OWNER, COORDS, MAP_META — single source of truth for all
  constants, owner identity, coordinate registry, palette, and per-mode metadata
- state.js: single mutable state object S — players, queues, arenas, matches,
  projectiles, build job, admin flags, session stats, error ring buffer
- utils.js: 37 math/utility helpers (vec operations, AABB, angle, random,
  formatting, tag content, coord packing)

**Builder library**
- geometry.js: 19 builder functions (rotatePoint, mirrorPoint, transformPoint,
  transformStructure, makeBuilder, fillBox, hollowBox, wall, floor, circle,
  ring, cylinder, octagon, arch, staircase, pillar, line, mirrorStructure,
  rotateStructure) with transform context
- architecture.js: 13 building primitives (window, doorway, roof, balcony,
  villa, shopFront, marketStall, skyscraper, industrialPipe, reactor, facade,
  railing, pergola)
- props.js: 7 nature props (tree, pineTree, ornamentalTree, planter, hedge,
  flowerBed, rockFormation)
- props2.js: 11 furniture/vehicle props (bench, streetLamp, table, chair,
  umbrella, container, truck, bus, forklift, computerDesk, vendingMachine)
- propsFont.js: 5x7 block font data table (BLOCK_FONT)
- landscape.js: 7 terrain functions (floatingIsland, waterArea, cliffWall,
  path, snowDrifts, pineForest, pineTree)
- generator.js: incremental build scheduler (createJob, schedulerInit/Start/
  Pause/Resume/Stop/Tick, makeGeneratorBuilder, onChunkLoadedHandler) with
  time budget, region guard, pause/resume/stop

**Lobby**
- lobby.js: Skyline lobby builder — island, 8 pads (1v1/2v2/3v3/4v4 A/B,
  sizes 5/7/8/9, cyan A / red B, arch gate/twin pergola/column hall/pavilion
  identities), fountain (~17x17 octagonal, 6-10 tall, cyan crystal centre,
  gold trim, water channels, 4 flower beds, radial floor, seating), spawn
  plaza (DEADLOCK block-letter title, GUNS VS BLADES subtitle, revolver +
  knife sculptures, wide staircase, 2 blossom trees), shop (glass storefront,
  dark exterior, gold trim, warm wood interior, counter, 4 display pedestals),
  leaderboard (3 panels: TOP WINS / TOP ELIMINATIONS / HIGHEST WIN STREAK,
  gold/silver/bronze podiums, trophy sculpture, columns, plants), decorations
  (benches, planters, hedges, blossom trees, lanterns, glass bridges, walkways,
  beams, banners, floating islands, mosaics, light strips, retaining walls,
  balconies)

**Maps**
- sunset.js + sunsetProps.js: Sunset District (MEDITERRANEAN, 5 zones,
  MARKET STREET/CENTRAL PLAZA/GARDEN LANE lanes, marina spawn B, 4 zones per
  mode with spawns A/B/spectator/centre, decorative skirt, sealed boundary)
- neon.js + neonProps.js: Neon Junction (DARK CITY, 5 zones, 16 skyscrapers,
  ARCADE LANE/MAIN CROSSING/METRO ENTRY lanes, hotel plaza spawn B, 4 zones
  per mode, skyline via facade generator)
- frost.js + frostProps.js: Frostline Facility (SNOWY INDUSTRIAL, 5 zones,
  CONTAINER YARD/MAIN REACTOR HALL/MAINTENANCE TUNNEL lanes, research lab spawn B,
  4 zones per mode, snow particles (unused until activated))

**Gameplay**
- arenas.js: arena registry (ARENAS, BUILT, RESERVED states), clickable venue
  tiles, lifetime stats (recordCodPoint, recordBestTime, topScores,
  arenaTileCount, arenaTileIndexById)
- queues.js: 8 clickable queue pads with state machine (EMPTY/WAITING/READY/
  COUNTDOWN/RESERVING/TRANSFERRING), pad detection via player position (every
  200 ms), pad labels via multilineTextBox
- voting.js: 10-second map vote with 4 options (sunset/neon/frost/random),
  hotbar vote items + chat fallback, live totals in HUD, tie breaker (random),
  only maps with free arena copies offered
- matches.js: match state machine (RESERVED/VOTING/INTRODUCTION/COUNTDOWN/
  ACTIVE/SUDDEN_DEATH/ROUND_END/INTERMISSION/MATCH_END/CLEANUP + PAUSED flag),
  formFromQueue, eliminatePlayer, respawnPlayer, clearMatch, killfeed management
- rounds.js: round flow (COUNTDOWN/PLAYING/END_ROUND/MATCH_END), sudden death
  shrink zone (20 s, linear shrink from full mode bounds to 12x12 box around
  centre, particles at edge every 500 ms, RETURN TO THE ZONE warning, 3000 ms
  grace, then zone elimination), draw round handling, 15-round cap
- players.js: player handlers as EXPORTED FUNCTIONS (not assigned here),
  onPlayerJoin, onPlayerLeave, onPlayerDamagingOtherPlayer, onAttemptKillPlayer,
  onPlayerReceivingKnockback, assignTeam, assignRole, eliminate, respawn,
  enterSpectator, leaveSpectator, getPlayer, getPlayerList, getAlivePlayers,
  getPlayerCount, isPlayerAlive, getPlayerScore, addScore
- collision.js: AABB overlap, ray-AABB (slab method), segment-AABB, cone hit
  test (meleeHalfAngleDeg), player raycast, distToAABB, closestPointOnAABB,
  circleAABB, playerAABB, blockAABB

**Weapons**
- revolver.js: hitscan revolver — ray origin = getPlayerFacingInfo().camPos,
  direction = .dir, raycastForBlock (fallback DDA via getBlockSolidity), exact
  ray-vs-AABB (slab method) vs enemy players, nearest hit < wall distance,
  one-hit elimination, cooldown/reload state (1450 ms each, overlapping),
  sendHitmarker, queueCrosshairText, attemptApplyDamage/applyMeleeHit
- knife.js: two attacks sharing one knife state { mode: READY|THROWN,
  cooldownUntil, projectileId }, stab (range 3.1, cooldown 650 ms, cone half-
  angle 38deg, wall check via raycast, one target max, nearest in cone),
  throw (right-click/alt-action, cooldown 1650 ms, speed 38 b/s, max 50 blocks,
  radius 0.18, gravity 0), projectile via attemptCreateMeshEntity (Box/BloxdBlock,
  400 non-physics cap fallback to particle-only), swept movement with dt cap 100 ms
  and sub-step, earliest collision wins, cleanup on impact/max range/expiry/
  round end/match end/owner leave/admin clear
- projectiles.js: knife projectile lifecycle — createKnife, tickProjectiles
  (every tick while projectiles exist), getActiveProjectiles, getProjectile,
  isProjectileAlive, clearProjectiles, global projectile counter in state

**Eliminations**
- eliminations.js: idempotent eliminate() — mark eliminated, record killer/
  cause/time, remove weapons, cancel projectile, FX (elimination effect),
  killfeed/chat line (owner gold tag), recount survivors, check round end,
  simultaneous last eliminations = draw, round ends exactly once (guard flag),
  rewards granted exactly once per event (idempotency key per match/round/player)

**HUD**
- hud.js: per-player HUD text + indicators (REVOLVER [####----] READY/
  RELOADING, KNIFE READY/RETURNING, ELIMINATED - Spectating..., round timer,
  team scores), queue HUD (mode, team size, opponent count, status), vote HUD
  (options + totals), event notices (playerJoined, playerLeft, eliminated,
  spectator, voteMessage, queueWarning, matchStart, matchComplete, matchWon,
  eliminatedNotice), setText/setMiddleText via S.ui

**Particles**
- particles.js: 17 effects using S.api.playParticleEffect (primary) with
  verified textures (glint, pixel_puff_6, square_particle, bubble, arrow,
  heart, snowflake, generic_2, critical_hit, z-particle, effect_5, drift,
  soul_0, scary_face) and verified presets (aura, mobDeath, mobDeathSoul, stomp,
  all <colour>FirecrackerSmall/Large, all status-effect presets), fallbacks to
  S.api.spawnParticle when playParticleEffect unavailable, colour themes per
  contract (revolver gold/yellow/white, knife crimson/orange/white, lobby
  cyan/turquoise/white, victory gold/white, owner premium gold), muzzleFlash,
  tracerLine, wallImpact, knifeSlash, knifeTrailPoint, knifeImpact,
  eliminationEffect (effectId-aware: sparkBurst/iceShatter/electricBurst/
  goldenBurst/cosmicCollapse), fountainSparkle, drawCircle (shrink zone),
  victoryBurst, levelUpEffect, ownerJoinEffect, padIdle, teleportEffect,
  snowParticle, tickParticles, cleanupFallback

**Sounds**
- sounds.js: 24 sound functions, all sound IDs verified against
  https://bloxd.io/docs/sounds.md (464 sounds). Categories used: gunPistol
  (pistol_shot_01, pistol_cock_01), gunMisc (headshot_04), gameStart
  (game_start_countdown_01/03), crowd (crowdCheer), randomExp (exp_collect,
  exp_levelup), randomCash (cashRegister), randomFirecracker (firecracker1/2/3),
  randomMagic (magicAccent1/2/3/4), note (note, sonarBeep), phoneAndMoney
  (messageReceive), rpg (rpgKnifeSlice1, rpgDrawKnife1, rpgMetalClick),
  step (hit1). play, broadcast, playByName, broadcastByName, revolverFire,
  revolverReloadSound, knifeStab, knifeThrowSound, knifeImpactSound,
  impactSound, playerHitSound, eliminationSound (effect-aware), eliminationBroadcast,
  fountainAmbient, countdownBeep, voteStartSound, matchStartSound,
  roundWinSound, roundLoseSound, matchWinSound, matchLoseSound, levelUpSound,
  ambientTimer, tickSounds

**Progression + Storage + Cosmetics**
- progression.js: XP/level system — get, init, addXp, addKill, addWin, addDraw,
  addMatchPlayed, computeLevel, getXpForNextLevel, spendPerkPoint, awardMatchXp,
  awardKillXp, getLevel, getXp, getKills, getWins, save, load. XP to next level:
  100 + (level-1)*35. Rewards: elimination 10 xp, round win 20 xp, match win
  100 xp, match completion 30 xp
- storage.js: persistent per-player storage via api.setPlayerDbValue/getPlayerDbValue
  (key "dl1", one compact JSON with version field, validated on load, defaults on
  corruption), saveProgression, loadProgression, saveCosmetics, loadCosmetics,
  hasCosmetic, addCosmetic, saveSettings, loadSettings, clearPlayer, bulkLoad
- cosmetics.js: full catalog — skins (4: default, rockstar, cosmic, shadow),
  revolverTracers (6: Classic Gold 0, Ice Blue 250, Emerald 500, Crimson 750,
  Royal Purple 1000, Rainbow 2500), knifeTrails (6: Classic Red 0, Frost 250,
  Toxic Green 500, Void Purple 750, Solar Gold 1000, Galaxy 2500), eliminationEffects
  (5: Spark Burst 0, Ice Shatter 500, Electric Burst 750, Golden Burst 1500,
  Cosmic Collapse 3000), titles (7: Rookie, Sharpshooter, Knife Master, Duelist,
  Champion, Unstoppable, Legend). All property names ASCII-only.
  Exports: getEquipped, setSkin, setRevolverTracer, setKnifeTrail,
  setEliminationEffect, setTitle, owns, award, loadOnJoin, getCatalog, getSkins,
  getRevolverTracers, getKnifeTrails, getEliminationEffects, getTitles,
  rarityColour, isTitleReserved (checks against [OWNER]/[ADMIN]/[DEVELOPER]/
  [MOD]/[STAFF], case-insensitive, look-alike stripping), getTracerColour,
  getKnifeTrailColour

**Admin + Commands**
- owner.js: owner detection — isOwner checks api.ownerDbId match + getEntityName
  lowercased === "kwissyr" + playerIsLoggedIn (if available), all must be true,
  recomputed on every action, never cached. setOwner, getOwner, canEdit, canDelete,
  canShare, transferOwnership, initOwners. OWNER = { username: "kwissyr",
  tagStar: "\u2605", tag: "[OWNER]", colours: {...} }
- admin.js: admin flag detection (setAdmins, isAdmin, addAdmin, removeAdmin),
  operations (kickPlayer, banPlayer, mutePlayer, unmutePlayer, adminBroadcast,
  setSetting, reloadMaps, loadAdminList)
- adminBuild.js: admin block placement (placeBlock, removeBlock, prefill,
  drawLine, floodFill, setCurrentArena, clearArena) with region guard
- adminMatch.js: admin match control (forceStartMatch, forceStopMatch, skipVote,
  forceMap, forceEliminate, addPlayerToMatch)
- commands.js: 16 slash commands (/kick, /ban, /mute, /unmute, /announce,
  /set, /reload, /build, /clear, /owner, /transfer, /start, /stop, /skip,
  /forcemap, /eliminate, /help), onPlayerChat handler (assigned by index.js),
  onHelp handler, permission check (admin only), unknown command handling,
  error handling

**Input + Render + Network + Top-Level**
- aiming.js: raw aim data (setRawAim), smoothing, prediction (getPredictedTarget),
  sensitivity (applySensitivity, getSensitivity), recoil (applyRecoil,
  resetRecoil), input-to-world transform (computeAimTarget), getAimTarget,
  resetAim, getConfig
- connection.js: S.connect() wrapper (wrapConnect), online/offline/reconnect
  events (onOnline, onOffline, onReconnect), latency (getLatency, setLatency,
  getLastOnline), heartbeat (sendHeartbeat, tickConnection), isOnline
- platforms.js: gamepad Button enum (Xbox/PlayStation/Switch), detectPlatform,
  toCanonical, press, release, isPressed, isJustPressed, getRepeat, clearButtons,
  setStick, getStick, clearSticks — no imports, no S usage
- input.js: mouse/gamepad/keyboard capture — onMouseMove (setRawAim),
  onMouseDown (startShoot/startStab), onMouseUp (stopAim), onKeyDown (WASD,
  1/2 equip, R toggle aim), onKeyUp, onGamepadButton (Button.A shoot/throw,
  Button.B cancel aim, LEFT_STICK movement), onGamepadStick, getMovementInput,
  getAimInput, tickInput (per-frame driver: processes mouse delta → aim,
  computes aim target, derives move target + direction arrow from input,
  ticks weapons), resetInput, getInputState, getPlatform — imports platforms.js,
  aiming.js, combat.js, movement.js, no S usage at top level
- render.js: block/entity placement (placeBlock, removeBlock, placeEntity),
  Score (setScore, getScore), event broadcast (broadcastEvent via S.ui.broadcast),
  particle broadcast (broadcastMuzzleFlash, broadcastTracer, broadcastImpact,
  broadcastKnifeTrail, broadcastEliminationEffect), in-frame camera validation
  (isCameraInFrame), tickRender (particles + sounds), getActiveProjectiles,
  clearRender — imports particles.js, sounds.js, projectiles.js
- movement.js: computeMoveTarget (input-direction lookahead, no aim fallback —
  WASD and aim are independent in Bloxd.io), setDirectionArrow/clearDirectionArrow
  (thin wrap around S.setDirectionArrow/S.clearDirectionArrow)
- combat.js: weapon state machine — RevolverState (IDLE/AIMING/SHOOTING/RELOADING),
  KnifeState (IDLE/AIMING/THROWING/STABBING), initWeaponState, setCurrentWeapon,
  getCurrentWeapon, startAim/stopAim (per weapon), startShoot/startThrow/startStab,
  getRevolverState/getKnifeState/getWeaponState, tickWeapons (calls
  tickRevolverState + tickKnifeState + tickRevolver)
- network.js: latency measurement (recordPing, getPing median, getAvgPing),
  snapshot queuing (queueSnapshot, getSnapshots, clearSnapshots, MAX 300),
  replay viewer (getReplay, playReplay via S.replay.play), spectate-CTS handoff
  (startSpectating/stopSpectating via S.api.startSpectating/stopSpectating,
  ctsHandoff via S.api.connectToServer), tickNetwork (placeholder)
- main.js: top-level init — init() calls initIndex, initPlayers, initProgression,
  initStorage, initCosmetics, initConnection, detects platform, resets input/
  aim/buttons/sticks; tick(entityId, dt) gets eye pos + lookAngle from S.getPlayer,
  calls tickInput + tickWeapons; destroy() cleans up; utility reads: getPing,
  getAvgPing, isOnline, getPlatform, isSpectating, getSpectateTarget

**Entry point**
- index.js: ONLY callback-assigning file. Assigns S.onPlayerJoin,
  S.onPlayerLeave, S.onPlayerDamagingOtherPlayer, S.onAttemptKillPlayer,
  S.onPlayerReceivingKnockback, S.onPlayerChat. rAF game loop (60 fps target,
  dt capped at 100 ms) with per-module try/catch dispatch (queues, matches,
  rounds, projectiles, sounds, scheduler cleanup + tickPending + tickIntervals,
  HUD per-player, player attacks). buildMap(name) dispatches to buildSunset/
  buildNeon/buildFrost and registers arena. startMatchFromQueue(mode, mapName,
  arenaName) creates match + starts vote with 3 options. onPlayerReady loads
  progression + cosmetics. onPlayerRemove clears player + drops from queue.
  getState() returns full state snapshot. dispatchTick handles all subsystems.

**Installer Portal**
- src/App.tsx: React + Vite + Tailwind portal. import.meta.glob("./game/*.js",
  { query: "?raw" }) loads all game source as raw text. Per-file display with
  name/char count/kB/COPY button (navigator.clipboard.writeText). Live char
  counter vs 512k cap (total kB, % used, remaining kB, progress bar green<90%/
  yellow<95%/red>95%). Download ZIP button (JSZip, DEFLATE level 9,
  DEADLOCK-Bloxd-v1.0.0.zip with all game files + DEADLOCK-Bloxd-v1.0.0.meta.txt).
  Title: "DEADLOCK Installer - Bloxd.io Game".

### Documentation
- VERSION.txt, START-HERE.txt, KNOWN-LIMITATIONS.md, VALIDATION-REPORT.md,
  MODULE-MAP.md, ADMIN-COMMANDS.md, INSTALL.md, OWNER-SETUP.md,
  GAMEPLAY-BALANCE.md, MAP-LAYOUTS.md, BUILD-GUIDE.md, TROUBLESHOOTING.md,
  TEST-CHECKLIST.md, DEVELOPMENT-STATUS.md, CHARACTER-REPORT.txt

### Tier 3 additions (this session)
- combat.js: weapon state machine (revolver/knife IDLE/AIMING/SHOOTING/
  RELOADING/STABBING/THROWING)
- movement.js: input-direction move target + direction arrow API
- input.js: mouse/gamepad/keyboard dispatch, per-frame tickInput driver
- render.js: block/entity placement, Score, event/particle broadcast
- network.js: latency, snapshot queuing, replay viewer, spectate-CTS handoff
- main.js: top-level init, game loop tick, destroy
- native.js: test-only mock S API
- aiming.js, connection.js, platforms.js: input/render/network layer
- particles.js: complete rewrite with verified textures/presets from docs
- sounds.js: complete rewrite with verified sound IDs from docs
- cosmetics.js: full catalog with ASCII-only property names

### Fixed
- Objectfreeze → Object.freeze typo in combat.js
- Movement arrow: removed incorrect aim-following smoothing; arrow now shows
  movement direction only (set when moving, clear when not)
- direction arrow lifecycle moved to input.js tickInput (set when moving,
  clear when not)
- native.js: removed duplicate onPlayerAttack key in mockS object
- index.js: updated particles imports (tracer not tracerLine; added
  knifeTrailPoint; removed dead imports), updated sounds imports (removed
  unused imports), fixed muzzleFlash/tracer calls to pass z, added
  knifeTrailPoint call on knife hit
- render.js: updated particles imports, fixed all broadcast functions to pass
  z correctly, broadcastImpact uses inline playParticleEffect, broadcastEliminationEffect
  passes effectId
- scripts/validate-modules.mjs: updated EXPECTED tables for cosmetics.js
  (19 exports), sounds.js (24 exports), particles.js (17 exports)
- count-chars.mjs: raised BUFFER from 10000 to 5000 (faster CSV scanning)
- validate-modules.mjs: word-boundary regex (\bS\.on\w+=) to avoid false
  positives on mockS.on* in native.js

### Validation
- Character count: 315,979 chars (60% of 512k cap) — PASS
- Module validation: 51/51 pass, 0 warnings — PASS
- Asset validation: all 3 maps valid — PASS
- Build: dist/index.html 654.91 kB (gzip 183.52 kB) — PASS
- Simulation: basic harness (100 ticks, 4 players) — PARTIAL
- Live testing: NONE — REQUIRED
