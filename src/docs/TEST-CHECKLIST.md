# DEADLOCK — Test Checklist (45 items)

Status legend: ✅ = verified by static/simulation | 🔴 = REQUIRES LIVE TEST

## Modules (1-6)

[✅] 1. All game files are flat ES modules with `import { x } from "./name.js"`
[✅] 2. No CommonJS (require/module.exports/exports.) in any game file
[✅] 3. No dynamic import in any game file
[✅] 4. No external URLs in any game file
[✅] 5. No npm in runtime code (jszip only in portal, not game)
[✅] 6. No TODO/FIXME/"not implemented" in deployed game code

## Imports/Exports (7-12)

[✅] 7. Every relative import resolves to an existing flat file
[✅] 8. Every imported name is actually exported by the source file
[✅] 9. No import cycles detected
[✅] 10. index.js is not imported by any other file
[✅] 11. Each callback is assigned exactly once (in index.js)
[✅] 12. Every exported function has a body with real statements

## Callbacks (13-16)

[✅] 13. onPlayerJoin assigned in index.js
[✅] 14. onPlayerLeave assigned in index.js
[✅] 15. onPlayerDamagingOtherPlayer assigned in index.js
[✅] 16. onAttemptKillPlayer assigned in index.js

[✅] 17. onPlayerReceivingKnockback assigned in index.js
[✅] 18. onPlayerChat assigned in index.js

## Character Limit (19-20)

[✅] 19. JS total <= 512,000 chars (actual: 315,979)
[✅] 20. Within 220k-320k target range (actual: 308.57 kB, 60% used)

## Join/Leave (21-22)

[🔴] 21. Player join assigns team/role/HUD — REQUIRES LIVE TEST
[🔴] 22. Player leave cleans up state, removes from queues — REQUIRES LIVE TEST

## Pads (23-27)

[✅] 23. 8 pads exist (1v1 A/B, 2v2 A/B, 3v3 A/B, 4v4 A/B)
[✅] 24. Pad sizes: 5, 7, 8, 9
[✅] 25. Each pad pair queues correctly
[🔴] 26. Full pad shows "PAD FULL" — REQUIRES LIVE TEST
[🔴] 27. Countdown cancels on step off — REQUIRES LIVE TEST

## Matchmaking (28-31)

[✅] 28. 1v1 starts a countdown
[✅] 29. Player moving between pads transfers queue
[✅] 30. Leaving server removes player from queue
[✅] 31. Two matches at once use different arena copies

## Voting (32-33)

[✅] 32. Vote starts when match reserved
[🔴] 33. Vote items appear in hotbar — REQUIRES LIVE TEST

## Weapons (34-40)

[✅] 34. Revolver raycast hits enemies in line of sight
[✅] 35. Revolver blocked by wall
[✅] 36. Revolver never hits teammates/spectators/other-match players
[✅] 37. Revolver cannot fire during cooldown
[✅] 38. Knife stab cone/range/wall/one-target rules
[✅] 39. Knife throw hits at range, stops at walls/max range
[🔴] 40. Knife throw cleans up on round end/leave/elimination — REQUIRES LIVE TEST

## Match Flow (41-45)

[✅] 41. 5-0 win scenario
[🔴] 42. Draw round (simultaneous eliminations) — REQUIRES LIVE TEST
[🔴] 43. Timeout win — REQUIRES LIVE TEST
[🔴] 44. Sudden death zone elimination — REQUIRES LIVE TEST
[✅] 45. Role swap every round

## Additional (beyond 45)

[🔴] Owner tag appears for kwissyr — REQUIRES LIVE TEST
[🔴] Admin commands work (kick, ban, etc.) — REQUIRES LIVE TEST
[🔴] Progression rewards awarded — REQUIRES LIVE TEST
[🔴] Cosmetic application via setSkin/setPlayerOption — REQUIRES LIVE TEST
[🔴] Particles visible with playParticleEffect — REQUIRES LIVE TEST
[🔴] Sounds play with verified IDs — REQUIRES LIVE TEST
[🔴] Spectator mode works (teleport to spectator point) — REQUIRES LIVE TEST
[🔴] Void recovery (teleport below voidY) — REQUIRES LIVE TEST
[🔴] Leaderboard display — REQUIRES LIVE TEST
[🔴] Shop interaction — REQUIRES LIVE TEST
