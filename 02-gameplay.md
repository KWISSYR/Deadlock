
## 4. GAME DEFINITION

Competitive round-based arena PvP. Modes 1v1, 2v2, 3v3, 4v4. Revolver users vs throwable-knife users. First team to 5 round wins takes the match. Original identity, original maps.

4.1 TEAM IDENTITY IS FIXED, WEAPON ROLE ALTERNATES. Team A = BLUE/cyan (name colour, HUD, pad colour, scoreboard). Team B = RED/orange. These never change during a match. The weapon role (REVOLVER or KNIFE) alternates every round. Weapon identity is shown by the held item, HUD text and effect colours (revolver = gold/yellow/white, knife = crimson/orange/white), not by changing team colour. Round 1 roles are randomised (which team gets the revolver).
4.2 Rules: 60 s per round, one life per round, no friendly fire, no building/mining, no armor, no healing, no drops, no pay-to-win. Teams stay the same all match. Each match has independent state (id, arena, players, score, round, role map, timers, projectiles).
4.3 Role balance idea: revolver has range and one-shot reload pressure; knife has close pressure, a throw, and +5% movement (CONFIG.knifeMoveBonus 1.05, via speedMultiplier or walkingSpeed/runningSpeed per documentation; skip with a documented note if no option fits).

## 5. CONFIG (config.js, single source; adapt syntax)

```
export const CONFIG = {
  version: "1.0.0", roundDuration: 60, roundsToWin: 5, queueCountdown: 5, roundCountdown: 3,
  intermission: 4, introSeconds: 4, suddenDeathDuration: 20, suddenDeathGraceMs: 3000, voteSeconds: 10,
  revolverCooldownMs: 1450, revolverReloadMs: 1450, revolverRange: 80,
  knifeThrowCooldownMs: 1650, knifeMeleeCooldownMs: 650, knifeSpeed: 38, knifeRange: 50,
  knifeRadius: 0.18, knifeGravity: 0, meleeRange: 3.1, meleeHalfAngleDeg: 38, knifeMoveBonus: 1.05,
  hitbox: { w: 0.6, h: 1.8 }, queuePollMs: 200, roundTimerMs: 200, hudMs: 250, lobbyFxMs: 500,
  maxParticlesPerTick: 24, buildBudgetMs: 6, voidY: 40, arenaCopies: { sunset: 1, neon: 1, frost: 1 }
};
```
Reload and shot cooldown OVERLAP (reload starts at the shot, both 1450 ms, one timer). Timing uses api.now() deltas, never tick counts alone.

## 6. REVOLVER
- Input: primary click (onPlayerClick, non-alt) while the held slot is the revolver item (base it on "One Shot Pistol" if usable, otherwise another verified item with customDisplayName "Revolver"). The native gun/click behaviour must not cause extra damage, extra shots or block interaction.
- Server validation order: player exists -> in an ACTIVE match -> alive -> role is REVOLVER -> round state ACTIVE or SUDDEN_DEATH -> cooldown ready (stored per player in state, survives item switching, dropping, reconnect and re-trigger spam; debounce duplicate click callbacks within the same ~50 ms).
- Hit test (hitscan, no spread, one bullet, one-hit elimination): ray origin = getPlayerFacingInfo().camPos, direction = .dir (normalised). Step 1: find wall distance with api.raycastForBlock (max range CONFIG.revolverRange, clipped to the arena bounds). If the raycast API proves unsuitable (solid-only, no distance), fall back to a DDA voxel traversal using api.getBlockSolidity. Step 2: for each living ENEMY player in the SAME match only, do an exact ray-vs-AABB (slab method) against box {w:0.6, h:1.8} at their position (feet-centre assumption in config). Step 3: pick the nearest hit whose distance < wall distance. No distance-only checks. Teammates, spectators, eliminated players and other matches are never candidates.
- Feedback: golden tracer drawn as a thin line of particles along the ray (max 24 particles, spaced), muzzle flash at camPos + dir*1.2 (yellow-orange), small impact puff on the wall hit, api.sendHitmarker on hit, elimination message/killfeed line, sounds from gunPistol (shot), shotgun_cock (reload-ready), headshot_* or a verified chime (hit confirm), randomExp/other verified (kill confirm). Use the shooter's equipped tracer colour (cosmetics section).
- HUD: "REVOLVER [##########] READY" / "[####------] RELOADING" updated at CONFIG.hudMs, only when the text changes.

## 7. KNIFE
Two attacks sharing ONE authoritative knife state per player { mode: READY | THROWN, cooldownUntil, projectileId }.
- STAB: left click (primary) or hotbar slot 1. Range 3.1, cooldown 650 ms. Directional cone test: target must be in front within meleeHalfAngleDeg (use the target's AABB centre and nearest-point distance), wall check via raycast between camPos and the target point, one target max (nearest in cone), enemy-only, alive-only. Slash particle arc + sound. Unavailable while the knife is THROWN.
- THROW: right click (onPlayerAttemptAltAction/onPlayerAltAction, return "preventAction" where documented), hotbar slot 2, or a customButtons entry (e.g. key "KeyF") for mobile/desktop fallback; touchscreen users get slot items + customButtons. Cooldown 1650 ms, one knife in flight per player, speed 38 b/s, max 50 blocks, radius 0.18, gravity configurable (0 default).
- Projectile = a mesh entity (api.attemptCreateMeshEntity, small Box or BloxdBlock, count against the 400 non-physics cap) moved with api.setPosition each tick with dt from elapsed time. If creation fails (cap reached) fall back to a particle-only projectile. Movement is SWEPT: segment prev->next each tick; test (a) walls via raycastForBlock over the segment length and (b) segment-vs-AABB (expanded by radius) for every living enemy in that match; take the EARLIEST collision. No tunnelling under lag (cap dt at 100 ms and sub-step).
- Cleanup on: impact, max range, expiry, round end, match end, owner leave, owner eliminated/invalid, admin !clearProjectiles. Always deleteMeshEntity. Global cap on projectiles with a counter in state.
- Trail: red-orange particles every tick (<=3 per tick per knife). Impact burst short.
- HUD: "KNIFE READY" / "KNIFE RETURNING [######----]".

## 8. ELIMINATIONS AND SPECTATING
eliminate(match, victim, killer, cause) is the ONLY elimination path and is idempotent: mark eliminated, record killer/cause/time, remove weapons, cancel their projectile, FX (clean non-graphic burst, victim's equipped elimination effect), killfeed/chat line (owner shows with the gold tag), recount survivors, check round end. Spectator: teleport to the arena's spectator point (protected balcony or open view), use the documented spectate option (`spectatingPlayer` client option / setPlayerGamemode) following a living teammate when supported, never able to deal/receive damage, collect, block projectiles or leave the spectator zone (position clamp each 250 ms). Show "ELIMINATED - Spectating... Next round begins soon."
Simultaneous last eliminations (same tick) = draw, no point. A round ends exactly once (guard flag). Rewards are granted exactly once per event (idempotency key per match/round/player).

## 9. MATCHMAKING

9.1 Exactly EIGHT physical pads: 1v1 A/B, 2v2 A/B, 3v3 A/B, 4v4 A/B. Size 5x5, 7x7, 8x8, 9x9. Players on the same pad are teammates, opposing pads are opponents. Pad A cyan/blue, pad B red/orange. Capacity = mode size per pad.
9.2 Detection: every CONFIG.queuePollMs (200 ms) read api.getPosition for LOBBY players only, test against pad rectangles (cached AABBs, y tolerance), at most one queue per player, transfers between pads are atomic, leaving removes, disconnects remove (onPlayerLeave), players in a match or transfer cannot queue, queues can be disabled by admin. Full pad gives "PAD FULL" feedback to the extra player (no entry, small knock to the pad edge or message).
9.3 Queue states per queue (mode): EMPTY, WAITING, READY, COUNTDOWN, RESERVING, TRANSFERRING. Transitions are explicit functions; cancelation is handled in every state (stepping off in COUNTDOWN returns to WAITING/READY and cancels countdown with a message; stepping off in RESERVING/TRANSFERRING before lock cancels; after LOCK participants are committed and a leaver is treated as a match leaver).
9.4 When both pads are full: 5-4-3-2-1 countdown (middle text + note sounds + pad particles), then "MATCH FOUND!". Then: lock participant list -> verify all connected and correct capacities -> reserve a free arena copy (atomically; no arena double-claim) -> run map vote (section 10) -> release pads -> teleport -> assign teams -> assign roles -> equip -> intro countdown -> start. If no arena is free: display "WAITING FOR AVAILABLE ARENA", keep the queue READY, retry every second, never overwrite an active match.
9.5 Pad live labels: use multilineTextBox entity setting on small invisible/tiny mesh entities above each pad if verified (lines: "2V2", "TEAM A", "1/2", "WAITING"/"READY"); also keep physical block lettering of the mode name and team on the pad frame. Update labels only when text changes. Fallback if the setting cannot be verified: block lettering + per-player HUD text (queueCrosshairText / middle text).
9.6 Lobby HUD per player: Level, Coins, Wins, Streak, Players Online, "STEP ON A PAD TO PLAY". Queue HUD: "2V2 QUEUE / Your Team 2/2 / Opponents 1/2 / Waiting for players...".

## 10. MAP SELECTION
10-second vote with 4 options (Sunset District, Neon Junction, Frostline Facility, Random). Implement through hotbar vote items (named wool-or-similar items with customDisplayName) set in slots 1-4 for the vote only, plus the chat fallback "!vote 1-4". One vote each, changeable, live totals in the HUD, ties broken randomly, only maps with a free arena copy are offered, Random excludes the previous map when possible, the winning arena copy is reserved before teleport, items removed after the vote. If a vote cannot start (all but one map busy) skip it.

## 11. ROUNDS AND MATCH STATES

Match states: RESERVED, VOTING, INTRODUCTION, COUNTDOWN, ACTIVE, SUDDEN_DEATH, ROUND_END, INTERMISSION, MATCH_END, CLEANUP (plus PAUSED flag for admin). Round flow: teleport to mode-specific spawns -> freeze (walkingSpeed/runningSpeed/jumpAmount 0, restore on FIGHT!) -> 3,2,1,FIGHT! -> ACTIVE -> a team has no survivors OR 60 s -> winner banner -> 4 s intermission -> swap roles -> reset positions -> next round. Match ends at 5 round wins: winner banner, rewards (once), 6 s, return everyone to the lobby with lobby protections, release the arena copy, clean projectiles/effects/state.
- Timeout: team with more survivors wins the round. Equal survivors -> SUDDEN DEATH.
- SUDDEN DEATH (20 s): playable box shrinks linearly from the full mode bounds to a 12x12 box around the arena's central landmark; show the boundary with particles at the edge each 500 ms; players outside get "RETURN TO THE ZONE!" and 3000 ms grace, then are eliminated (cause "zone"). If both teams still have equal survivors at 0 s, the round is a draw (no point).
- Draw rounds count toward the round number but award no points. Cap total rounds at 15 (safety); after the cap the leader wins, tie = replay one deciding round without roles swap.
- Leaves: 1v1 leaver = forfeit loss; team modes continue while both teams have connected players; whole team gone ends the match; empty matches are cleaned and arenas freed within 2 s. Reconnect during a match does not rejoin (they go to the lobby).
- Void falls and unexpected deaths route to eliminate(). Players in a match who leave the arena bounds (position check every 250 ms) are teleported back or eliminated per rule.
- No competitive rewards in private/dev matches (flag match.private = true).

## 12. MODE SCALING (do not just crop the map)
Each map defines per-mode `bounds`, `spawnsA`, `spawnsB`, `spectator`, `center` for modes 1,2,3,4. Playable size targets: 1v1 ~40x40, 2v2 ~54x52, 3v3 ~66x62, 4v4 full arena. Smaller modes close routes with in-world architecture (barricades, shutters, fences, parked vehicles, locked doors built as part of the map and placed/removed by `setMode(origin, mode)` using solid blocks), always leaving at least two routes open. Contact time target 5-12 s. Spawns for 2-4 players are spaced (1.5-2 blocks) in a short arc facing the center, always on solid floor with 2 free air blocks above. Enemy spawns never have line of sight to each other (validated in section 19).
