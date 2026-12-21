# DEADLOCK — Gameplay Balance Reference

## Rules

Competitive round-based arena PvP. Modes 1v1, 2v2, 3v3, 4v4.
Revolver users vs throwable-knife users. First team to 5 round wins takes
the match.

### Team Identity

- Team A = BLUE/cyan (name colour, HUD, pad colour, scoreboard)
- Team B = RED/orange
- These never change during a match.
- Weapon role (REVOLVER or KNIFE) alternates every round.
- Round 1 roles are randomised (which team gets the revolver).

### Rules

- 60 s per round
- One life per round
- No friendly fire
- No building/mining
- No armor
- No healing
- No drops
- No pay-to-win
- Teams stay the same all match
- Each match has independent state

### Weapon Balance

Revolver:
- Range: CONFIG.revolverRange (80 blocks)
- Cooldown: CONFIG.revolverCooldownMs (1450 ms)
- Reload: CONFIG.revolverReloadMs (1450 ms, overlaps with cooldown)
- One-shot elimination (hitscan, no spread)
- Hitscan ray from camPos in look direction

Knife:
- Stab: range 3.1 blocks, cooldown 650 ms, cone half-angle 38deg
- Throw: cooldown 1650 ms, speed 38 b/s, max range 50 blocks, radius 0.18
- Move bonus: CONFIG.knifeMoveBonus 1.05 (via speedMultiplier)
- Throw is alt-action / right-click / hotbar slot 2

### Round Flow

1. Teleport to mode-specific spawns
2. Freeze (walkingSpeed/runningSpeed/jumpAmount = 0)
3. 3, 2, 1, FIGHT!
4. ACTIVE (60 s timer)
5. A team has no survivors OR 60 s → winner banner
6. 4 s intermission
7. Swap roles
8. Reset positions
9. Next round

### Match End

- First team to 5 round wins
- Timeout: team with more survivors wins
- Equal survivors → SUDDEN DEATH
- SUDDEN DEATH: 20 s shrink zone, 12x12 box around centre
- Draw rounds count toward round number but award no points
- Cap total rounds at 15 (safety); after cap, leader wins, tie = replay
- Leave: 1v1 leaver = forfeit loss; team modes continue while both teams
  have connected players; whole team gone ends match; empty matches cleaned
  within 2 s
- Void falls and unexpected deaths → eliminate()
- Players outside arena bounds (check every 250 ms) → teleported back or eliminated

### Rewards (Once Each)

- Elimination: 5 coins / 10 xp
- Round win: 10 coins / 20 xp
- Match win: 50 coins / 100 xp
- Match completion: 15 coins / 30 xp
- XP to next level: 100 + (level - 1) * 35
- Level-up: particles + sound + message
- Private/dev/admin-modified matches: no rewards, no leaderboard counts

### Configuration Values (config.js)

```
version: "1.0.0"
roundDuration: 60
roundsToWin: 5
queueCountdown: 5
roundCountdown: 3
intermission: 4
introSeconds: 4
suddenDeathDuration: 20
suddenDeathGraceMs: 3000
voteSeconds: 10
revolverCooldownMs: 1450
revolverReloadMs: 1450
revolverRange: 80
knifeThrowCooldownMs: 1650
knifeMeleeCooldownMs: 650
knifeSpeed: 38
knifeRange: 50
knifeRadius: 0.18
knifeGravity: 0
meleeRange: 3.1
meleeHalfAngleDeg: 38
knifeMoveBonus: 1.05
hitbox: { w: 0.6, h: 1.8 }
queuePollMs: 200
roundTimerMs: 200
hudMs: 250
lobbyFxMs: 500
maxParticlesPerTick: 24
buildBudgetMs: 6
voidY: 40
arenaCopies: { sunset: 1, neon: 1, frost: 1 }
```

### Telemetry (Session-Only)

- Win% by role/map/mode
- Avg round time
- Time to first kill
Stored separately, labelled SESSION. Not persisted beyond the session.

### Contact Time Target

5-12 seconds. Smaller modes close routes with in-world architecture
(barricades, shutters, fences, parked vehicles, locked doors via setMode).
Always at least two routes open.

### Spawn Spacing

- 1.5-2 blocks apart in a short arc facing the center
- On solid floor with 2 free air blocks above
- Enemy spawns never have line of sight to each other

### Map Quality Bar

- 3 primary lanes + at least 2 connecting routes
- 2 spawn zones with NO mutual line of sight
- >=4 landmarks, >=6 cover pieces
- >=2 elevated positions each reachable by two routes or counterable from ground
- Mixed distances: close 2-6, medium 7-18, long 19-30 max
- No dead-end camp spots with single entrance
- Doors 3 wide x 4 tall, main paths 5-9 wide
- Low cover 1 block, full cover 3 blocks
- Lanes slightly bent/offset to break sightlines
- Spectator point per map and per mode
- Floor never has holes
- All decoration in playable area is walkable-safe
- Outside playable area: decorative skirt ~25% larger + sealed invisible boundary
