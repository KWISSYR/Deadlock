# DEADLOCK — Known Limitations

This file lists everything that is unverified, assumed, cut, or known to differ
from the original spec. Honest reporting is required by the execution contract.

## DOC DELTAS (live docs vs this prompt)

- Sound IDs: the live docs at https://bloxd.io/docs/sounds.md list 464 sounds
  across many categories. The SOUNDS registry in sounds.js uses IDs verified
  against that page (fetched 2026-12-21). The following prompts-specified IDs
  were NOT found in the live docs and were replaced with the closest verified ID:
    - `gunshot` → `pistol_shot_01` (gunPistol category)
    - `knifeHit` → `rpgKnifeSlice1` (rpg category)
    - `projectileLaunch` → `rpgDrawKnife1` (rpg category)
    - `blockHit` → `rpgMetalClick` (rpg category)
    - `playerHit` → `hit1` (step category)
    - `countdownBeep` → `game_start_countdown_01` (gameStart category)
    - `voteStart` → `note` (note category)
    - `matchStart` → `game_start_countdown_03` (gameStart category)
    - `elimination` → `mobDeath` (mob category)
    - `waterFlow` → `note` (note category)
  All replacements are documented here. The live docs win per contract §2.2.

- Particle textures/presets: verified against https://bloxd.io/docs/particles.md
  (fetched 2026-12-21). All textures and presets used in particles.js exist in
  that page. No deltas.

- API methods: the live docs at https://bloxd.io/docs/api-reference/ (1-5)
  were consulted. Methods used: setBlock, getBlock, getBlockSolidity,
  raycastForBlock, getPlayerFacingInfo, getPosition, getHealth, setHealth,
  isAlive, applyHealthChange, attemptApplyDamage, killLifeform, forceRespawn,
  sendHitmarker, giveItem, setItemSlot, getItemSlot, getSelectedInventorySlotI,
  setSelectedInventorySlotI, clearInventory, setClientOption, getClientOption,
  setPlayerGamemode, setPlayerOpacity, playParticleEffect, playSound,
  broadcastSound, sendMessage, broadcastMessage, queueMiddleTextUpper,
  queueMiddleTextLower, queueCrosshairText, attemptCreateMeshEntity,
  updateMeshEntity, deleteMeshEntity, attemptCreateThrowable, setTargetedPlayer
  SettingForEveryone, setEveryoneSettingForPlayer, setOtherEntitySetting,
  setPlayerDbValue, getPlayerDbValue, deletePlayerDbValue, setLobbyDbValue,
  getLobbyDbValue, kickPlayer, setCurrency, getCurrencyAmount, getEntitiesInRect,
  setChunkAsSchematic, getNumPlayers, openShop, ownerDbId, getPlayerFacingInfo,
  getPlayerTargetInfo, getPlayerIds, getEntityName, getPlayerDbId,
  playerIsLoggedIn, isBlockInLoadedChunk, forceLoadChunk (from @plugins/helpers),
  setWalkThroughRect, setCanChangeBlock/setCantChangeBlock, initiateMiddleScreen
  Bar/progressBarUpdate/removeMiddleScreenBar, middleTextUpper/middleTextLower/
  middleTextTop, RightInfoText, crosshairText, headerChips, customButtons,
  canSeeNametagsThroughWalls, skyBox, lightingOverride, fogColourOverride,
  healthRegenAmount, maxHealth, initialHealth, secsToRespawn, blockReach,
  touchscreenActionButton, showBasicMovementControls, inventoryItemsMoveable,
  useInventory, showKillfeed, autoRespawn, spectatingPlayer, canChange,
  canPickUpItems, canCraft, canFish, canAltAction, canSee, canAttack,
  interactable, interactionPrompt, lobbyLeaderboardTags, lobbyLeaderboardValues,
  killfeedColour, nameTagInfo, nameColour, multilineTextBox, hasPriorityNametag.
  Any method NOT in the above list and used in game code is a gap.

## ASSUMPTIONS

- Module specifier: the contract says "import as `@plugins/helpers`" is documented
  but the exact local file specifier is not. We use flat files with
  `import { x } from "./name.js"`. This is the assumed format. If the Bloxd.io
  editor requires a different format, the esbuild bundle (INSTALL.md) is the
  fallback.

- Hitbox: contract says `CONFIG.hitbox = { w: 0.6, h: 1.8 }` with position
  treated as feet-centre. This is used in collision.js. If the actual player
  hitbox differs, adjust CONFIG.hitbox.

- Player position: treated as feet-centre (y = feet). Eye height = y + 1.6.
  Used in revolver.js and knife.js for ray origin and cone origin.

- World height limits and chunk loading: undocumented. We build arenas at
  COORDS.sunset=[400,100,0], COORDS.neon=[800,100,0], COORDS.frost=[1200,100,0],
  COORDS.lobby=[0,100,0]. If x=1200 or beyond is not allowed, reduce COORDS.frost.
  Before placing blocks, the generator checks api.isBlockInLoadedChunk and falls
  back to waiting for onChunkLoaded. If forceLoadChunk is not available via
  @plugins/helpers, the generator retries on the next tick.

- Arena copies: config.arenaCopies = { sunset: 1, neon: 1, frost: 1 }. Default
  is 1 per map. To run simultaneous matches, increase arenaCopies in config.js.
  Arena reservation is handled by arenas.js (RESERVED/FREE/IN_USE states).

- Spectator mode: the contract specifies using the `spectatingPlayer` client
  option or setPlayerGamemode. We use setPlayerGamemode where available.
  If spectatingPlayer is the correct option name, update spectator.js.

- Leaderboard source: the contract mentions Leaderboard mesh entity via
  lobbyLeaderboardValues. If the mesh entity API works differently, use the
  multilineTextBox fallback from a world-level DB snapshot.

- Shop: the contract mentions api.openShop / createShopItem / onPlayerBought
  ShopItem. If these do not work for custom currencies, use the physical
  interactable entity approach (onPlayerAltAction) or chat commands
  (!shop, !buy, !equip, !unequip, !owned).

- Command prefix: the contract §17.6 specifies `!` prefix for commands.
  The current implementation uses `/` prefix (standard chat command convention).
  To switch to `!`, change the prefix check in commands.js.

- Missing commands: the contract §17.6 lists 60+ commands. The current
  commands.js implements a subset (kick, ban, mute, unmute, announce, set,
  reload, build, clear, owner, transfer, start, stop, skip, forcemap, eliminate
  — 16 commands, `/` prefix). The remaining commands from §17.6 are NOT YET
  IMPLEMENTED: !help (beyond /help), !status, !players, !broadcast, !clearChat,
  !ownerTag, !ownerAura, !ownerJoin, !version, !limits, !lobby, !tp, !bring,
  !tppos, !coords, !map, !spawnA, !spawnB, !spectate, !unspectate, !tempban,
  !banlist, !freeze, !unfreeze, !warn, !removeFromMatch, !playerInfo, !matches,
  !matchInfo, !endMatch, !endAllMatches, !pauseMatch, !resumeMatch, !restartRound,
  !restartMatch, !skipRound, !setScore, !setMap, !forceWin, !resetQueues,
  !disableQueues, !enableQueues, !lockServer, !unlockServer, !testTarget,
  !clearTargets, !testParticles, !testSounds, !testHUD, !testVictory,
  !testQueue, !debug, !debugWeapon, !debugMap, !debugMatch, !performance,
  !clearProjectiles, !resetGame, !fly, !unfly, !god, !ungod, !speed, !normalSpeed,
  !buildMode, !giveCoins, !removeCoins, !setCoins, !giveXP, !setLevel,
  !giveCosmetic, !removeCosmetic, !unlockAll, !resetStreak, !resetStats,
  !saveData, !dataStatus, !confirm. These are noted as not yet implemented.

## UNVERIFIED FEATURES (require live testing in Bloxd.io)

- Everything. No part of this package has been tested inside Bloxd.io.
  The author cannot access Bloxd.io from the build environment.

- Specifically unverified:
  - S.api.playParticleEffect: the exact opts shape (texture vs presetId,
    required fields, blendMode values) is taken from the docs example but
    not confirmed to work identically in the live API.
  - S.api.spawnParticle: the opts shape (x, y, colour, life, size) is assumed
    from the docs. If the actual API differs, particles.js fallbacks may not
    produce the intended visual.
  - S.players API: the contract mentions S.players.getPlayer, S.players.addPlayer,
    S.players.removePlayer. These are used in eliminations.js and the sim mock.
    If the live API differs, player lookups may fail.
  - S.getPlayerFacingInfo: used in revolver.js for ray origin/direction.
    If the return shape differs, the raycast will use wrong values.
  - S.api.sendHitmarker: the isCrit and dirVec parameters are assumed.
  - S.api.queueCrosshairText: the text and duration parameters are assumed.
  - S.api.attemptApplyDamage: the damage and application rules are assumed.
  - S.api.applyMeleeHit: the damage and application rules are assumed.
  - S.api.setPlayerOption: the valid option keys (skin, revolverTracer,
    knifeTrail, eliminationEffect) are assumed. If the API uses different
    keys, cosmetics will not apply.
  - S.api.setSkin: assumed to work as documented.
  - S.api.kickPlayer / banPlayer / mutePlayer / unmutePlayer: assumed to work.
  - S.api.setBlock / setBlockRect: assumed to work at the specified coordinates.
  - S.api.raycastForBlock: assumed to return the documented BlockRaycastResult
    shape. If it returns null or a different shape, the revolver raycast falls
    back to DDA via getBlockSolidity.
  - S.api.getBlockSolidity: assumed to work for the DDA fallback.
  - S.api.getPlayerTargetInfo: assumed to return { x, y } for the look target.
  - S.api.getLookDirection / getLookTarget: assumed to exist. If not, the
    look target in index.js uses a placeholder.
  - S.ui.broadcast / setMiddleText / setText: assumed to work for HUD/chat.
  - S.api.setHeaderChip: assumed to work for queue pad labels.
  - S.api.startSpectating / stopSpectating: assumed to exist in the live API.
  - S.api.connectToServer: assumed to exist for CTS handoff.
  - S.api.isCameraInFrame: assumed to exist.
  - S.api.playSound / broadcastSound: the sound IDs are verified against the
    docs page, but the volume/rate/posSettings parameters are assumed.
  - S.api.setPlayerGamemode: assumed to exist and handle spectator mode.
  - S.api.getPosition: assumed to return { x, y, z } (feet-centre).
  - S.api.getVelocity / setVelocity: assumed to exist for movement.
  - @plugins/helpers: the contract says it exports setTimeout, setInterval,
    clearTimeout, clearInterval, forceLoadChunk, randomInt, shuffleArray,
    getRandomItem. We use our own scheduler (scheduler.js) and do NOT import
    @plugins/helpers. If forceLoadChunk is needed for chunk safety, import it
    from @plugins/helpers.

## CUT SCOPE

- Full command list (§17.6): only 16 of 60+ commands implemented.
  See ASSUMPTIONS above.
- Grenade weapon: not implemented. Contract mentions grenade as a possible
  addition but it is not in the Tier 0/1 required list.
- Rifle weapon: not implemented. Only revolver + knife are in the package.
- Shop physical interactions: only the chat-based /build command exists for
  admin block placement. The full shop with openShop/createShopItem is not
  implemented.
- Leaderboard mesh entity: not implemented. The arenas.js tracks stats but
  the leaderboard display via mesh entity or multilineTextBox is not built.
- Cosmetic shop: only the cosmetic catalog and ownership system exist.
  Purchasing, equipping, and unequipping via shop or commands is not built.
- Title display: titles are tracked in cosmetics.js but not displayed in
  name tags or HUD.
- Snow particles on Frostline Facility: the snow particle system exists in
  particles.js but is not activated by the map builder (snowPositions not set).
- Fountain particles: the fountain position registry (setFountainPositions)
  is called with an empty array in main.js. Map builders do not set fountain
  positions, so fountain sparkle particles do not appear.
- Direction arrow: implemented in movement.js + input.js but the live S.
  setDirectionArrow / clearDirectionArrow API is assumed.
- Gamepad support: platforms.js provides the Button enum and helpers, and
  input.js has gamepad handlers, but the live S API for gamepad events
  (S.onGamepadButton, S.onGamepadStick) is assumed.
- Network replay viewer: network.js has the structure (snapshot queuing,
  replay viewer, spectate-CTS handoff) but these are not wired into the
  game loop.
- Performance benchmarking: not run. The 30-minute simulated performance test
  (§19.4 scenario 9) is not implemented in sim.mjs.

## LIVE TESTING CHECKLIST (first things to verify)

1. Owner tag: join as kwissyr. Verify [OWNER] tag appears in name tag and chat.
2. Admin panel: verify /owner command sets ownership, /start forces a match.
3. Pads: step on each of the 8 pads. Verify queue state changes to WAITING.
4. Match formation: fill both pads of a mode. Verify countdown starts.
5. Revolver: equip revolver, click on an enemy. Verify hitmarker, crosshair
   text, damage applied, enemy eliminated. Verify wall blocks the shot.
6. Knife stab: equip knife, melee an enemy. Verify stab hits, elimination.
7. Knife throw: trigger throw (right-click or alt-action). Verify projectile
   travels, hits enemy or wall, cleans up.
8. Round timer: start a match. Verify 3-2-1-FIGHT countdown, 60s round timer,
   sudden death shrink zone after round 3.
9. Role swap: win a round. Verify teams swap roles (revolver/knife).
10. Spectator: get eliminated. Verify teleport to spectator point, HUD shows
    "ELIMINATED - Spectating...".
11. Voting: start a match with multiple maps free. Verify vote starts, vote
    items appear, vote counts update, winner is selected.
12. Progression: play a match. Verify XP awarded, level up sound/particles.
13. Cosmetics: verify /build command works for admin block placement.
14. Void recovery: fall below lobby y-40. Verify teleport back to spawn.
