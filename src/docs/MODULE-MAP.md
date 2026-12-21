# DEADLOCK — Module Map

Every game module: exports, imports, layer. Layer 1 = no game-module imports.
Layer 2 = imports from L1 only. Layer 3 = imports from L1+L2. Layer 4 = imports
from L1+L2+L3. Layer 5 = index.js (imports from L1+L2+L3+L4).

## Layer 1 — Foundation (no game-module imports)

### config.js
Exports: CONFIG
Imports: (none)
Contents: version, roundDuration, roundsToWin, queueCountdown, roundCountdown,
  intermission, introSeconds, suddenDeathDuration, suddenDeathGraceMs, voteSeconds,
  revolverCooldownMs, revolverReloadMs, revolverRange, knifeThrowCooldownMs,
  knifeMeleeCooldownMs, knifeSpeed, knifeRange, knifeRadius, knifeGravity,
  meleeRange, meleeHalfAngleDeg, knifeMoveBonus, hitbox, queuePollMs,
  roundTimerMs, hudMs, lobbyFxMs, maxParticlesPerTick, buildBudgetMs, voidY,
  arenaCopies

### state.js
Exports: S, createPlayerState, logError, rewardKey
Imports: (none)
Contents: single mutable state object — players map, queues, arenas, matches,
  projectiles, build job, admin flags, session stats, errors ring buffer

### utils.js
Exports: degToRad, radToDeg, clamp, lerp, dist, vecLen, vecNorm, vecScale,
  vecAdd, vecSub, vecDot, vecCross, aabbFromPos, aabbFromCentre, aabbIntersect,
  aabbNearestPoint, aabbPointDist, rayAABB, segmentAABB, pointInRect, padRect,
  onPad, angleBetween, angleXZ, randomInt, shuffleArray, getRandomItem,
  fmtTime, fmtMs, onceKey, styled, ownerTagContent, teamTagContent, clone,
  packCoord, unpackCoord, validNum
Imports: (none)
Contents: 37 math/utility helpers

## Layer 2 — Builder Infrastructure (imports L1 only)

### geometry.js
Exports: rotatePoint, mirrorPoint, transformPoint, transformStructure,
  makeBuilder, fillBox, hollowBox, wall, floor, circle, ring, cylinder,
  octagon, arch, staircase, pillar, line, mirrorStructure, rotateStructure
Imports: utils.js
Contents: voxel builder helpers with transform context (origin, rotation,
  mirror)

### architecture.js
Exports: window, doorway, roof, balcony, villa, shopFront, marketStall,
  skyscraper, industrialPipe, reactor, facade, railing, pergola
Imports: geometry.js, utils.js
Contents: reusable building primitives using geometry helpers

### props.js
Exports: tree, pineTree, ornamentalTree, planter, hedge, flowerBed, rockFormation
Imports: geometry.js, utils.js
Contents: nature props (trees, hedges, planters, rocks)

### props2.js
Exports: bench, streetLamp, table, chair, umbrella, container, truck, bus,
  forklift, computerDesk, vendingMachine
Imports: geometry.js, utils.js
Contents: furniture and vehicle props

### propsFont.js
Exports: BLOCK_FONT
Imports: (none)
Contents: 5x7 pixel font data table (A-Z, 0-9, punctuation)

### landscape.js
Exports: floatingIsland, waterArea, cliffWall, path, snowDrifts, pineForest,
  pineTree
Imports: geometry.js, utils.js
Contents: terrain/islands/water/cliffs/paths/snow/pines

### generator.js
Exports: createJob, schedulerInit, schedulerQueue, schedulerStart,
  schedulerPause, schedulerResume, schedulerStop, schedulerTick,
  makeGeneratorBuilder, onChunkLoadedHandler
Imports: utils.js
Contents: incremental build scheduler (generator functions with yield,
  time budget, pause/resume/stop, region guard)

## Layer 3 — Maps, Lobby, Core Gameplay (imports L1+L2)

### lobby.js
Exports: buildLobby, buildIsland, buildPad, buildAllPads, buildFountain,
  buildSpawn, buildShop, buildLeaderboard, buildDecorations, LOBBY_SUB_JOBS
Imports: geometry.js, architecture.js, props.js, props2.js, propsFont.js,
  landscape.js, generator.js, utils.js
Contents: Skyline lobby builder — island, 8 pads (1v1/2v2/3v3/4v4 A/B),
  fountain, spawn plaza, shop shell, leaderboard, decorations

### sunset.js
Exports: buildSunset, SUNSET_META
Imports: geometry.js, architecture.js, props.js, props2.js, propsFont.js,
  landscape.js, generator.js, config.js, state.js, utils.js
Contents: buildSunset + SUNSET_META (MEDITERRANEAN, 5 zones, market/street/
  plaza/garden lanes, marina spawn B)

### sunsetProps.js
Exports: sailBoat, fireBarrel, hangingSignPost, marketAwning
Imports: geometry.js, utils.js
Contents: sunset district props

### neon.js
Exports: buildNeon, NEON_META
Imports: geometry.js, architecture.js, props.js, props2.js, propsFont.js,
  landscape.js, generator.js, config.js, state.js, utils.js
Contents: buildNeon + NEON_META (DARK CITY, 5 zones, arcade lane/crossing/
  metro entry, 16 skyscrapers)

### neonProps.js
Exports: taxiCab, arcadeMachine, subwayTrain, trafficLight, neonSign
Imports: geometry.js, utils.js
Contents: neon junction props

### frost.js
Exports: buildFrost, FROST_META
Imports: geometry.js, architecture.js, props.js, props2.js, propsFont.js,
  landscape.js, generator.js, config.js, state.js, utils.js
Contents: buildFrost + FROST_META (SNOWY INDUSTRIAL, 5 zones, container yard/
  reactor hall/maintenance tunnel, research lab spawn B)

### frostProps.js
Exports: deliveryTruck, snowplow, commsTower, industrialPipeCluster, cargoPallet
Imports: geometry.js, utils.js
Contents: frostline facility props

### hud.js
Exports: setText, setMiddleText, updatePlayerHUD, updateQueueHUD,
  updateVoteHUD, eliminatedNotice, matchStart, matchComplete, matchWon,
  playerJoined, playerLeft, eliminated, spectator, voteMessage, queueWarning
Imports: config.js, state.js, utils.js
Contents: per-player HUD text + indicators, queue HUD, vote HUD, event notices

### progression.js
Exports: get, init, addXp, addKill, addWin, addDraw, addMatchPlayed,
  computeLevel, getXpForNextLevel, spendPerkPoint, awardMatchXp, awardKillXp,
  getLevel, getXp, getKills, getWins, save, load
Imports: config.js, state.js, utils.js
Contents: XP/level system, rewards, persistence helpers

### storage.js
Exports: saveProgression, loadProgression, saveCosmetics, loadCosmetics,
  hasCosmetic, addCosmetic, saveSettings, loadSettings, clearPlayer, bulkLoad
Imports: config.js, state.js
Contents: persistent per-player storage via playerDbValue (key "dl1",
  one compact JSON with version field)

### cosmetics.js
Exports: getEquipped, setSkin, setRevolverTracer, setKnifeTrail,
  setEliminationEffect, setTitle, owns, award, loadOnJoin, getCatalog,
  getSkins, getRevolverTracers, getKnifeTrails, getEliminationEffects,
  getTitles, rarityColour, isTitleReserved, getTracerColour, getKnifeTrailColour
Imports: storage.js
Contents: cosmetic catalog (skins, revolver tracers, knife trails,
  elimination effects, titles), equip/award/ownership, title reservation check

### revolver.js
Exports: isHolder, equip, unequip, fire, tick, getState, getMeta, isInReload,
  getAmmo
Imports: config.js, state.js, utils.js, collision.js
Contents: hitscan revolver — raycast vs players, instant damage, hitmarker +
  crosshair text, cooldown/reload state

### knife.js
Exports: isHolder, equip, unequip, stab, throwKnife, onKnifeHit, getMeta,
  getState
Imports: config.js, state.js, utils.js, collision.js, projectiles.js
Contents: melee stab cone + throw projectile, cone hit test, throw creation

### projectiles.js
Exports: createKnife, tickProjectiles, getActiveProjectiles, getProjectile,
  isProjectileAlive, clearProjectiles
Imports: config.js, state.js, utils.js, collision.js
Contents: knife projectile lifecycle — creation, swept movement, wall/player
  hit detection, cleanup

### eliminations.js
Exports: eliminate, worldKill, teamKill, suicide, getEliminations, getDeaths,
  getKillfeed, clearEliminations
Imports: config.js, state.js, players.js, matches.js, utils.js
Contents: idempotent eliminate(), killfeed entry, reward scoring

### arenas.js
Exports: ARENAS, BUILT, RESERVED, registerArena, markArenaActive,
  markArenaPlayed, recordCodPoint, recordBestTime, topScores, arenaTileCount,
  arenaTileIndexById
Imports: config.js, state.js, utils.js
Contents: arena registry, arena tile clickable venues, lifetime stats

### queues.js
Exports: initPads, placePad, tickQueues, getQueueState, getQueueCount,
  getQueuePlayers, getCountdownRemaining, isQueueActive, clearQueue, dropPlayer
Imports: config.js, state.js, utils.js, geometry.js
Contents: 8 clickable queue pads (1v1/2v2/3v3/4v4 A/B), state machine,
  queue detection via player position

### voting.js
Exports: startVote, vote, endVote, tickVote, getVoteState, isActive, getRemaining
Imports: config.js, state.js, utils.js
Contents: 10-second map vote with 4 options (sunset/neon/frost/random)

### matches.js
Exports: createNewMatch, formFromQueue, getMatch, getMatchState, isMatchActive,
  tickMatch, eliminatePlayer, respawnPlayer, clearMatch, addKillfeedEntry,
  getKillfeed
Imports: config.js, state.js, players.js, queues.js, rounds.js, eliminations.js,
  utils.js
Contents: match state machine (RESERVED/VOTING/INTRODUCTION/COUNTDOWN/ACTIVE/
  SUDDEN_DEATH/ROUND_END/INTERMISSION/MATCH_END/CLEANUP), formFromQueue,
  killfeed management

### rounds.js
Exports: startRound, tickRound, getRoundNumber, getRoundState, getRoundTime,
  getTeamAScore, getTeamBScore, isSuddenDeath, getShrinkRadius, getZoneCentre,
  isInShrinkZone, getRound
Imports: config.js, state.js, matches.js, utils.js, particles.js
Contents: round flow (COUNTDOWN/PLAYING/END_ROUND/MATCH_END), sudden death
  shrink zone (20s, linear shrink to 12x12 box)

### players.js
Exports: onPlayerJoin, onPlayerLeave, onPlayerDamagingOtherPlayer,
  onAttemptKillPlayer, onPlayerReceivingKnockback, assignTeam, assignRole,
  eliminate, respawn, enterSpectator, leaveSpectator, getPlayer, getPlayerList,
  getAlivePlayers, getPlayerCount, isPlayerAlive, getPlayerScore, addScore
Imports: config.js, state.js, utils.js, eliminations.js
Contents: player handlers as EXPORTED FUNCTIONS (not assigned here), team/role,
  elimination, spectator, score

### collision.js
Exports: pointInAABB, aabbOverlap, rayAABB, segmentAABB, distToAABB,
  closestPointOnAABB, circleAABB, playerAABB, blockAABB, raycastPlayers,
  coneHitPlayer
Imports: config.js, utils.js
Contents: AABB overlap, ray-AABB, segment-AABB, cone hit test, player-vs-player
  raycast

## Layer 4 — Admin, Commands, Scheduler (imports L1+L2+L3)

### owner.js
Exports: setOwner, getOwner, isOwner, canEdit, canDelete, canShare,
  transferOwnership, initOwners
Imports: config.js, state.js, utils.js
Contents: map ownership — isOwner checks api.ownerDbId match + entity name

### admin.js
Exports: setAdmins, isAdmin, addAdmin, removeAdmin, kickPlayer, banPlayer,
  mutePlayer, unmutePlayer, adminBroadcast, setSetting, reloadMaps,
  loadAdminList
Imports: config.js, state.js, utils.js
Contents: admin flag detection + operations (kick, ban, mute, broadcast,
  settings, reload)

### adminBuild.js
Exports: placeBlock, removeBlock, prefill, drawLine, floodFill,
  setCurrentArena, clearArena
Imports: config.js, state.js, geometry.js, utils.js
Contents: admin block placement + region guard

### adminMatch.js
Exports: forceStartMatch, forceStopMatch, skipVote, forceMap, forceEliminate,
  addPlayerToMatch
Imports: config.js, state.js, matches.js, queues.js, utils.js
Contents: admin match control (force start/stop, skip vote, force map,
  force eliminate)

### commands.js
Exports: onPlayerChat, onHelp
Imports: admin.js, adminMatch.js, adminBuild.js, owner.js
Contents: slash command parsing + execution (16 commands, `/` prefix),
  onPlayerChat handler (assigned by index.js), onHelp handler

### scheduler.js
Exports: start, stop, tick, setFountainActive, setFountainPositions,
  reloadMaps, after, every, tickPending, tickIntervals, integratedTick,
  startIntegrated
Imports: utils.js, sounds.js, particles.js
Contents: background task scheduler (ambient ticks, fountain positions,
  one-shot tasks, intervals)

### aiming.js
Exports: setRawAim, applySensitivity, getSensitivity, computeAimTarget,
  applyRecoil, resetRecoil, getAimTarget, getPredictedTarget, resetAim, getConfig
Imports: config.js, utils.js
Contents: raw aim data, smoothing, prediction, sensitivity, recoil,
  input-to-world transform

### connection.js
Exports: wrapConnect, isOnline, getLatency, setLatency, getLastOnline,
  onOnline, onOffline, onReconnect, sendHeartbeat, tickConnection
Imports: config.js, utils.js
Contents: S.connect() wrapper + offline→online transition events

### platforms.js
Exports: Button, detectPlatform, toCanonical, press, release, isPressed,
  isJustPressed, getRepeat, clearButtons, setStick, getStick, clearSticks
Imports: (none)
Contents: gamepad Button enum (Xbox/PlayStation/Switch), platform detection,
  canonical button mapping, press/release/repeat/stick helpers

### movement.js
Exports: computeMoveTarget, setDirectionArrow, clearDirectionArrow
Imports: (none)
Contents: input-direction move target computation + direction arrow API
  (S.setDirectionArrow / S.clearDirectionArrow)

### combat.js
Exports: initWeaponState, setCurrentWeapon, getCurrentWeapon, startAim,
  stopAim, startShoot, startThrow, startStab, getRevolverState, getKnifeState,
  getWeaponState, tickWeapons
Imports: revolver.js, knife.js
Contents: weapon state machine (revolver: IDLE/AIMING/SHOOTING/RELOADING,
  knife: IDLE/AIMING/THROWING/STABBING), transitions driven by input.js

### input.js
Exports: onMouseMove, onMouseDown, onMouseUp, onKeyDown, onKeyUp,
  onGamepadButton, onGamepadStick, getMovementInput, getAimInput,
  tickInput, resetInput, getInputState, getPlatform
Imports: platforms.js, aiming.js, combat.js, movement.js
Contents: mouse/gamepad/keyboard capture → platform canonicalization →
  aiming/combat/movement dispatch, per-frame tickInput driver

### render.js
Exports: placeBlock, removeBlock, placeEntity, setScore, getScore,
  broadcastEvent, broadcastMuzzleFlash, broadcastTracer, broadcastImpact,
  broadcastKnifeTrail, broadcastEliminationEffect, isCameraInFrame,
  setupChatHook, tickRender, getActiveProjectiles, clearRender
Imports: particles.js, sounds.js, projectiles.js
Contents: block/entity placement, Score, event/particle broadcast,
  in-frame camera validation, fountain tick

### network.js
Exports: recordPing, getPing, getAvgPing, queueSnapshot, getSnapshots,
  clearSnapshots, getReplay, playReplay, startSpectating, stopSpectating,
  isSpectating, getSpectateTarget, ctsHandoff, tickNetwork
Imports: (none)
Contents: latency measurement, snapshot queuing, replay viewer,
  spectate-CTS handoff

### main.js
Exports: init, tick, destroy, getPing, getAvgPing, isOnline, getPlatform,
  isSpectating, getSpectateTarget
Imports: players.js, progression.js, storage.js, cosmetics.js, connection.js,
  platforms.js, aiming.js, combat.js, movement.js, input.js, render.js,
  network.js, index.js, scheduler.js
Contents: top-level init tying all subsystems, game loop tick, destroy

### native.js
Exports: mockS, resetMock
Imports: (none)
Contents: test-only mock S API for unit testing (full mockS object with
  callbacks, player management, UI, API, world, storage, config, queue,
  connect/disconnect, replay)

## Layer 5 — Entry Point

### index.js
Exports: init, destroy, buildMap, startMatchFromQueue, onPlayerReady,
  onPlayerRemove, getState, getS, setCurrentArena, getCurrentArenaId,
  setCurrentMode, getCurrentMode
Imports: players.js, queues.js, voting.js, matches.js, rounds.js,
  revolver.js, knife.js, projectiles.js, eliminations.js, hud.js,
  particles.js, sounds.js, progression.js, storage.js, cosmetics.js,
  owner.js, admin.js, adminBuild.js, adminMatch.js, commands.js,
  scheduler.js, arenas.js, config.js, sunset.js, neon.js, frost.js
Contents: ONLY callback-assigning file. Assigns onPlayerJoin, onPlayerLeave,
  onPlayerDamagingOtherPlayer, onAttemptKillPlayer, onPlayerReceivingKnockback,
  onPlayerChat. rAF game loop with per-module try/catch dispatch.
  buildMap(name) dispatches to buildSunset/buildNeon/buildFrost.
  startMatchFromQueue(mode, mapName, arenaName) creates match + starts vote.
