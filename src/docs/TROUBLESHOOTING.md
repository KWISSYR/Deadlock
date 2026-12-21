# DEADLOCK — Troubleshooting

## Console Errors

If the Console shows errors after pasting files:
1. Check that all files have the exact names listed in START-HERE.txt.
2. Check that index.js is the entry point and is not imported by any other file.
3. Check that all imports use `import { x } from "./name.js"` format.
4. Check that all files are saved (Ctrl+S or Cmd+S).
5. Check for syntax errors: missing closing brace, missing comma, etc.
6. Run `node --check src/game/index.js` locally if possible.

## Build Errors

If /buildLobby or /buildSunset etc. show errors:
1. Check that the map builder function is exported correctly.
2. Check that MAP_META is exported and has the correct fields.
3. Check that the build function is called from index.js's buildMap().
4. Check that the build budget is not exceeded (buildBudgetMs in config.js).
5. Check that the arena is not occupied (IN_USE state).

## Queue Not Working

If pads don't detect players:
1. Check that initPads() is called from index.js's init().
2. Check that tickQueues() is called from the game loop.
3. Check that player positions are updated (api.getPosition).
4. Check that pad rectangles are correct (size 5/7/8/9).
5. Check that players are not in a match or transferring.

## Match Not Starting

If queues fill but match doesn't start:
1. Check that formFromQueue() is called when both pads are full.
2. Check that createNewMatch() is called with correct mode/map/arena.
3. Check that an arena copy is available (FREE state).
4. Check that the map vote starts (/vote).
5. Check that players are teleported after vote.

## Revolver Not Firing

If revolver doesn't fire:
1. Check that the player has the revolver item in their hotbar.
2. Check that isRevolverHolder(entityId) returns true.
3. Check that the player is in an ACTIVE match.
4. Check that the player is alive.
5. Check that the role is REVOLVER.
6. Check that the round is ACTIVE or SUDDEN_DEATH.
7. Check that the cooldown is ready.
8. Check that playerJustAttacked() returns true (this is a placeholder;
   replace with the real API check).

## Knife Not Working

If knife doesn't stab or throw:
1. Check that the player has the knife item.
2. Check that isKnifeHolder(entityId) returns true.
3. Check that the stab cooldown is ready.
4. Check that the throw cooldown is ready (for throw).
5. Check that the target is in the cone (for stab).
6. Check that there's no wall between player and target (for stab).

## Sound Not Playing

If sounds don't play:
1. Check that the sound IDs in sounds.js are correct (verified against
   https://bloxd.io/docs/sounds.md).
2. Check that S.api.playSound / S.api.broadcastSound are available.
3. Check that the volume parameter is in range (0-1).

## Particle Effect Not Showing

If particles don't show:
1. Check that S.api.playParticleEffect / S.api.spawnParticle are available.
2. Check that the texture/presetId is valid (verified against
   https://bloxd.io/docs/particles.md).
3. Check that the fallback (spawnParticle) is being used if playParticleEffect
   is not available.

## Owner Tag Not Showing

If the [OWNER] tag doesn't appear:
1. Check that api.ownerDbId matches your account.
2. If not, set OWNER.dbIdOverride in config.js (see OWNER-SETUP.md).
3. Check that getEntityName(playerId) returns "kwissyr" (lowercase).
4. Check that isOwner() returns true.
5. Check that refreshTags() is called on join/respawn/teleport.

## Cosmetics Not Applying

If cosmetics don't apply:
1. Check that S.api.setSkin / S.api.setPlayerOption are available.
2. Check that the cosmetic IDs in cosmetics.js are valid.
3. Check that loadOnJoin() is called on player join.
4. Check that the cosmetic is in the player's owned list.

## Recovery

If something is broken:
1. Clear the arena: /clear
2. Rebuild: /buildLobby, /buildSunset, /buildNeon, /buildFrost
3. Reset match: /stop
4. Reset queues: /resetQueues
5. Check console for errors.
6. Re-paste files if needed.
