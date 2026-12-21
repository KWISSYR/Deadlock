# DEADLOCK — Admin Commands Reference

All commands use `/` prefix (chat input). Admin commands require admin status
(see admin.js). Non-admins attempting admin commands see:
"You do not have permission to use admin commands."

## Implemented Commands

### /kick <player> [reason]
Kick a player from the world.
Example: /kick BuilderBob spamming

### /ban <player> [minutes]
Ban a player (0 = permanent).
Example: /ban Spammer 60

### /mute <player>
Mute a player (they cannot chat).
Example: /mute Troll

### /unmute <player>
Unmute a previously muted player.
Example: /unmute MutedPlayer

### /announce <message>
Broadcast a message to all players.
Example: /announce Welcome to DEADLOCK!

### /set <key> <value>
Set a server setting.
Example: /set voteSeconds 15

### /reload
Reload all maps (calls scheduler.reloadMaps).
Example: /reload

### /build <x> <y> <blockName>
Place a block at the given coordinates (admin build).
Example: /build 100 100 stone

### /clear
Clear the current arena (remove all placed blocks).
Example: /clear

### /owner <arenaId> <playerId>
Set the owner of an arena.
Example: /owner 1 42

### /transfer <arenaId> <playerId>
Transfer arena ownership to another player.
Example: /transfer 1 42

### /start <mode> <map> <arenaName>
Force start a match with the given mode, map, and arena.
Example: /start 1v1 sunset Sunset District

### /stop <reason>
Stop the current match.
Example: /stop Maintenance

### /skip <mapId>
Skip the current map vote.
Example: /skip sunset

### /forcemap <mapId>
Force a map for the next match (skips vote).
Example: /forcemap neon

### /eliminate <playerId> [reason]
Force eliminate a player.
Example: /eliminate p5 cheating

### /help
Show the full command list (available to all players).
Example: /help

## Not Yet Implemented

The following commands from the contract (§17.6) are NOT yet implemented.
They are listed here for completeness. Do not use them — they will return
"Unknown command".

General: /status, /players, /broadcast, /clearChat, /ownerTag, /ownerAura,
  /ownerJoin, /version, /limits

Teleport: /lobby, /tp, /bring, /tppos, /coords, /map, /spawnA, /spawnB,
  /spectate, /unspectate

Moderation (extended): /tempban, /banlist, /freeze, /unfreeze, /warn,
  /removeFromMatch, /playerInfo

Match: /matches, /matchInfo, /endMatch, /endAllMatches, /pauseMatch,
  /resumeMatch, /restartRound, /restartMatch, /skipRound, /setScore,
  /setMap, /forceWin, /resetQueues, /disableQueues, /enableQueues,
  /lockServer, /unlockServer

Testing: /testTarget, /clearTargets, /testParticles, /testSounds, /testHUD,
  /testVictory, /testQueue, /debug, /debugWeapon, /debugMap, /debugMatch,
  /performance, /clearProjectiles, /resetGame, /fly, /unfly, /god, /ungod,
  /speed, /normalSpeed, /buildMode

Economy: /giveCoins, /removeCoins, /setCoins, /giveXP, /setLevel,
  /giveCosmetic, /removeCosmetic, /unlockAll, /resetStreak, /resetStats,
  /saveData, /dataStatus

Destructive commands (from contract): these require !confirm within 30s
from the same authenticated owner. Not implemented.

## Command Entry

Type `/command args` in chat. Admin commands require admin status.
Non-admins see a permission denied message.

To see all commands: /help

## Permission Model

- Admin status is set via admin.setAdmins([entityId, ...]) or loaded from
  config (config.adminIds).
- isAdmin(entityId) checks if the entityId is in the admin list.
- Owner (kwissyr) is detected via api.ownerDbId match + entity name check
  in owner.isOwner(). The owner automatically has admin privileges.
- Non-admins cannot use any command except /help.
