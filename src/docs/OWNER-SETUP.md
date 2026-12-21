# DEADLOCK — Owner Setup

## Owner Identity

The world owner is kwissyr. The owner gets:
- [OWNER] tag in name tag and chat (gold/white)
- Owner panel item in lobby
- All cosmetics unlocked
- Owner join announcement
- Owner aura (low particle rate in lobby)

## How Owner Detection Works

isOwner(playerId) checks ALL of:
1. api.playerIsLoggedIn(playerId) (if available)
2. getPlayerDbId(playerId) === (OWNER.dbIdOverride ?? api.ownerDbId)
3. That id is not null
4. getEntityName(playerId) lowercased === "kwissyr"

All four must be true. Not cached — recomputed on every privileged action.

## If api.ownerDbId Matches You

If your Bloxd.io account is kwissyr and api.ownerDbId matches your account,
nothing is needed. The owner system works automatically.

## If api.ownerDbId Does Not Match

If api.ownerDbId returns a different id (or null), you need to set
OWNER.dbIdOverride in config.js.

1. Open config.js in the World Code editor.
2. Find: `dbIdOverride: null`
3. Replace null with your actual dbId (a number).
4. Save.

To find your dbId:
1. Join the world as kwissyr.
2. Use a command or console to print api.getPlayerDbId for your entity.
3. Or ask a trusted admin to run: /owner <arenaId> <yourPlayerId>
   and check the console for the dbId.

## OWNER.dbIdOverride Format

config.js exports:
```
export const OWNER = {
  username: "kwissyr",
  tagStar: "\u2605",
  tag: "[OWNER]",
  colours: { star: "#FFEA70", bracket: "#FFB300", owner: "#FFD700",
             name: "#FFFFFF", chat: "#FFF4D6", admin: "#70E8FF", error: "#FF5555" },
  dbIdOverride: null,  // set to your numeric dbId if api.ownerDbId doesn't match
};
```

Set dbIdOverride to your numeric Bloxd.io player DB id. Example:
`dbIdOverride: 12345678`

## Owner Panel

The owner panel item (golden, customDisplayName "OWNER PANEL") is given to
the owner in the lobby. Using it opens a chat menu:
[1] Player Management  [2] Match Management  [3] World Generation
[4] Economy            [5] Testing Tools     [6] Server Settings
[7] Performance        [8] Cosmetics          [9] Maintenance
[0] Close

Navigation: /1.. /9, /0 (and /confirm for destructive commands).

## Owner Exclusives (Cosmetic Only)

- Golden tracer/trail/elimination/victory particles
- Owner title
- Lobby aura (low particle rate, never blocks vision)
- Spawn effect
- All standard cosmetics unlocked

Aura is disabled inside matches in public queues. Dev advantages are stripped
before the owner joins a public queue.

## !ownerJoin Toggle

By default, owner join shows a gold/white banner + achievement sound + golden
particles. Toggle with /ownerJoin (or the equivalent command when implemented).
