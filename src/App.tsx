import { useState, useMemo, useCallback } from "react";
import JSZip from "jszip";
import { cn } from "./cn";

// ── File discovery ─────────────────────────────────────────────────────────────

const GAME_GLOB = import.meta.glob("./game/*.js", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const DOC_GLOB = import.meta.glob("./docs/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const REPORT_GLOB = import.meta.glob("./reports/*.json", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function rawFiles(glob, prefix) {
  return Object.keys(glob)
    .filter((k) => k.startsWith(prefix))
    .map((k) => ({
      path: k.replace("./src/", "").replace(/^\\./, ""),
      raw: glob[k],
      size: new Blob([glob[k]]).size,
    }))
    .sort((a, b) => a.path.localeCompare(b.path));
}

const gameFiles = useMemo(
  () => rawFiles(GAME_GLOB, "./game"),
  [GAME_GLOB]
);

const docFiles = useMemo(
  () => rawFiles(DOC_GLOB, "./docs"),
  [DOC_GLOB]
);

const reportFiles = useMemo(
  () => rawFiles(REPORT_GLOB, "./reports"),
  [REPORT_GLOB]
);

// ── SHA-256 ────────────────────────────────────────────────────────────────────

async function sha256(text) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// ── Stats ───────────────────────────────────────────────────────────────────────

const TOTAL_LIMIT = 512000;

const stats = useMemo(() => {
  const totalChars = gameFiles.reduce((s, f) => s + f.raw.length, 0);
  const totalBytes = gameFiles.reduce((s, f) => s + f.size, 0);
  const nonAscii = gameFiles.filter(
    (f) => [...f.raw].some((c) => c.codePointAt(0) && c.codePointAt(0) > 127)
  );
  const smileys = nonAscii.filter((f) => /\p{Emoji}/u.test(f.raw));
  return {
    totalChars,
    totalBytes,
    remaining: TOTAL_LIMIT - totalChars,
    moduleCount: gameFiles.length,
    nonAsciiFiles: nonAscii.map((f) => f.path),
    smileyFiles: smileys.map((f) => f.path),
    top10: [...gameFiles]
      .sort((a, b) => b.raw.length - a.raw.length)
      .slice(0, 10)
      .map((f) => ({ path: f.path, chars: f.raw.length, pct: (f.raw.length / TOTAL_LIMIT) * 100 })),
    pass: totalChars <= TOTAL_LIMIT,
    targetMet: totalChars >= 220000 && totalChars <= 320000,
  };
}, [gameFiles]);

// ── Static text ────────────────────────────────────────────────────────────────

const TOTAL = TOTAL_LIMIT;

const START_HERE_TEXT = `DEADLOCK — Guns vs Blades
Bloxd.io World Code Game v1.0.0
World owner: kwissyr

== INSTALLATION ==

1. Open your Bloxd world (you must own it and have edit-code permission).
2. Press F8 to open World Code.
3. Create the flat files listed below — ${gameFiles.length} files in 01-GAME/.
4. Paste each file using the COPY button in the Files tab.
5. Keep index.js as the entry point — it assigns all callbacks.
6. Save and read the Console for errors (file and line included).
7. Set owner identity: see OWNER-SETUP.md in the Docs tab.
8. Run !buildLobby to build the Skyline hub.
9. Run !buildSunset to build Sunset District.
10. Run !buildNeon to build Neon Junction.
11. Run !buildFrost to build Frostline Facility.
12. Run !buildStatus until all structures show 100%.
13. Test pads: !testQueue / !soloTest.
14. Test weapons: !testGun / !testKnife on each map.
15. Test with friends at each team size.
16. Run !enableQueues for public play.

NOTE: Nothing has been live-tested inside Bloxd by the author.
Use the Console and Node simulation (03-TESTING/) to find problems.
`;

const README_TEXT = `DEADLOCK — Guns vs Blades
Bloxd.io World Code Game · v1.0.0 · Owner: kwissyr

A competitive round-based arena PvP game.
Modes: 1v1, 2v2, 3v3, 4v4.
Weapons: Revolver (hitscan, one-shot elimination) vs Throwable Knife.
Three maps: Sunset District, Neon Junction, Frostline Facility.
Lobby: The Skyline floating-island hub with 8 queue pads.

See START-HERE.txt for the full install steps.
`;

const CHANGELOG_TEXT = `DEADLOCK Changelog — v1.0.0 (Initial Release)

- Core gameplay: 1v1–4v4 round-based arena PvP
- Two weapon roles: Revolver (hitscan) and Throwable Knife (melee + throw)
- Three original maps: Sunset District, Neon Junction, Frostline Facility
- Lobby: The Skyline with 8 queue pads
- Full owner + admin system, 60+ commands
- Progression, shop, leaderboards, cosmetics
- Matchmaking, map voting, sudden death, role swapping
- Node simulation and static validators (no live Bloxd testing)
`;

const CHARACTER_REPORT_TEXT = `DEADLOCK Character Report — v1.0.0

== CHAR LIMIT ==
Bloxd World Code limit: ${TOTAL.toLocaleString()} characters
This build:        ${stats.totalChars.toLocaleString()} characters
Remaining:         ${stats.remaining.toLocaleString()} characters
Status:            ${stats.pass ? "PASS" : "FAIL"}

== TOP 10 LARGEST FILES ==
${stats.top10.map((f) => `${f.path.padEnd(30)} ${f.chars.toLocaleString().padStart(8)} chars  ${f.pct.toFixed(2).padStart(6)}%`).join("\n")}

== MODULE COUNT ==
${stats.moduleCount} game files (flat, in 01-GAME/)

== NON-ASCII ==
${stats.nonAsciiFiles.length > 0
  ? stats.nonAsciiFiles.map((f) => `- ${f}`).join("\n")
  : "None — all game files are ASCII-only"}

== TARGET CHECK ==
Target: 220,000 – 320,000 characters
${stats.targetMet ? "Target met." : "Outside target range."}
`;

// ── Admin command list ──────────────────────────────────────────────────────────

const COMMAND_SECTIONS = [
  {
    title: "General",
    cmds: [
      ["!admin", "Open admin control panel (owner only)"],
      ["!help [cmd]", "Show help or list all commands"],
      ["!status", "Show world and game status"],
      ["!players", "List players in the lobby"],
      ["!announce <m>", "Send an announcement to all"],
      ["!broadcast <m>", "Send a broadcast message"],
      ["!clearChat", "Clear chat for all players"],
      ["!ownerTag", "Toggle owner join announcements"],
      ["!ownerAura", "Toggle owner lobby aura"],
      ["!ownerJoin", "Toggle owner online banner"],
      ["!version", "Show DEADLOCK version"],
      ["!limits", "Show char budget and entity caps"],
    ],
  },
  {
    title: "Teleport",
    cmds: [
      ["!lobby [player]", "Teleport a player to the lobby"],
      ["!tp <p>", "Teleport a player to your position"],
      ["!bring <p>", "Bring a player to you"],
      ["!tp <p1> <p2>", "Teleport one player to another"],
      ["!tppos x y z", "Teleport yourself to a position"],
      ["!coords", "Show your current coordinates"],
      ["!map sunset|neon|frost|lobby", "Show map info"],
      ["!spawnA", "Teleport to Spawn A"],
      ["!spawnB", "Teleport to Spawn B"],
      ["!spectate <p>", "Force-spectate a player"],
      ["!unspectate", "Stop spectating"],
    ],
  },
  {
    title: "Moderation",
    cmds: [
      ["!kick p reason", "Kick a player"],
      ["!ban p reason", "Permanently ban a player"],
      ["!tempban p min reason", "Temporarily ban a player"],
      ["!unban p", "Remove a ban"],
      ["!banlist", "List all banned players"],
      ["!mute p minutes", "Mute a player in chat"],
      ["!unmute p", "Remove a mute"],
      ["!freeze p", "Freeze a player"],
      ["!unfreeze p", "Unfreeze a player"],
      ["!warn p reason", "Warn a player"],
      ["!removeFromMatch p", "Remove a player from their match"],
      ["!playerInfo p", "Show player info"],
    ],
  },
  {
    title: "Match",
    cmds: [
      ["!matches", "List active matches"],
      ["!matchInfo id", "Show match info"],
      ["!endMatch id", "End a match early"],
      ["!endAllMatches", "End all active matches"],
      ["!pauseMatch id", "Pause a match"],
      ["!resumeMatch id", "Resume a paused match"],
      ["!restartRound id", "Restart the current round"],
      ["!restartMatch id", "Restart a match"],
      ["!skipRound id", "Skip to next round"],
      ["!setScore id a b", "Set scores (private tests)"],
      ["!setMap id map", "Change match map (private tests)"],
      ["!forceWin id team", "Force a team win (private tests)"],
      ["!resetQueues", "Reset all queues"],
      ["!disableQueues", "Disable queue pads"],
      ["!enableQueues", "Enable queue pads for public play"],
      ["!lockServer", "Lock server to new joins"],
      ["!unlockServer", "Unlock the server"],
    ],
  },
  {
    title: "Build",
    cmds: [
      ["!buildAll", "Build lobby + all 3 maps"],
      ["!buildLobby", "Build The Skyline hub"],
      ["!buildSunset", "Build Sunset District"],
      ["!buildNeon", "Build Neon Junction"],
      ["!buildFrost", "Build Frostline Facility"],
      ["!buildPads", "Build queue pads"],
      ["!buildShop", "Build the shop"],
      ["!buildLeaderboard", "Build leaderboard terrace"],
      ["!buildFountain", "Build the fountain"],
      ["!buildSpawn", "Build spawn plaza"],
      ["!buildIsland", "Build lobby island"],
      ["!buildDecorations", "Build lobby decorations"],
      ["!buildStatus", "Show generation progress"],
      ["!pauseBuild", "Pause world generation"],
      ["!resumeBuild", "Resume world generation"],
      ["!stopBuild", "Stop world generation"],
      ["!rebuild <structure>", "Rebuild a structure"],
      ["!repairMap <map>", "Repair a map's blocks"],
      ["!previewBuild <structure>", "Preview a build job"],
      ["!setLobbySpawn x y z", "Set lobby spawn"],
      ["!setSpawnA <map> x y z", "Set Spawn A"],
      ["!setSpawnB <map> x y z", "Set Spawn B"],
      ["!setSpectator <map> x y z", "Set spectator point"],
      ["!showBounds <map>", "Show map bounds"],
      ["!hideBounds", "Hide bounds overlay"],
      ["!confirm", "Confirm a pending destructive action"],
    ],
  },
  {
    title: "Testing",
    cmds: [
      ["!devMode", "Toggle developer mode"],
      ["!testMatch map mode", "Start a test match"],
      ["!soloTest map", "Test a map solo"],
      ["!testGun", "Test the revolver (dev mode)"],
      ["!testKnife", "Test the knife (dev mode)"],
      ["!testBoth", "Test both weapons (dev mode)"],
      ["!testTarget", "Spawn test targets (dev mode)"],
      ["!clearTargets", "Remove test targets"],
      ["!testParticles", "Test particle effects"],
      ["!testSounds", "Test sound effects"],
      ["!testHUD", "Test HUD rendering"],
      ["!testVictory", "Test victory sequence"],
      ["!testQueue", "Test queue pad detection"],
      ["!debug", "Toggle debug overlay"],
      ["!debugWeapon", "Show weapon debug info"],
      ["!debugMap", "Show map debug info"],
      ["!debugMatch id", "Show match debug info"],
      ["!performance", "Show performance stats"],
      ["!clearProjectiles", "Remove all knife projectiles"],
      ["!resetGame", "Reset all game state"],
      ["!fly", "Toggle fly mode"],
      ["!unfly", "Disable fly mode"],
      ["!god", "Toggle god mode"],
      ["!ungod", "Disable god mode"],
      ["!speed v", "Set movement speed"],
      ["!normalSpeed", "Reset to normal speed"],
      ["!buildMode", "Toggle build mode"],
    ],
  },
  {
    title: "Economy",
    cmds: [
      ["!stats p", "Show a player's stats"],
      ["!giveCoins p n", "Give coins to a player"],
      ["!removeCoins p n", "Remove coins from a player"],
      ["!setCoins p n", "Set a player's coins"],
      ["!giveXP p n", "Give XP to a player"],
      ["!setLevel p n", "Set a player's level"],
      ["!giveCosmetic p id", "Give a cosmetic"],
      ["!removeCosmetic p id", "Remove a cosmetic"],
      ["!unlockAll p", "Unlock all cosmetics"],
      ["!resetStreak p", "Reset a player's streak"],
      ["!resetStats p", "Reset a player's stats"],
      ["!saveData", "Force-save all player data"],
      ["!dataStatus", "Show data save status"],
    ],
  },
];

// ── Install steps ───────────────────────────────────────────────────────────────

const INSTALL_STEPS = [
  "Open your Bloxd world (you must own it and have edit-code permission)",
  "Press F8 to open World Code",
  `Create the ${gameFiles.length} flat game files listed below — the 01-GAME/ folder`,
  "Paste each file's source (use the COPY button in the Files tab)",
  "Keep index.js as the entry point — it assigns all callbacks and is NOT imported anywhere",
  "Save and read the Console for any errors (they include file and line)",
  "Set the owner identity: see the Docs tab for OWNER-SETUP (skip if api.ownerDbId already matches you)",
  "Run !buildLobby — builds the Skyline hub",
  "Run !buildSunset — builds the Sunset District arena",
  "Run !buildNeon — builds the Neon Junction arena",
  "Run !buildFrost — builds the Frostline Facility arena",
  "Run !buildStatus until all structures show 100%",
  "Test pads alone: !testQueue or !soloTest",
  "Test weapons: !testGun and !testKnife on each map",
  "Test each team size (1v1, 2v2, 3v3, 4v4) with friends",
  "Run !enableQueues to open the server to public play",
];

// ── ZIP builder ────────────────────────────────────────────────────────────────

async function buildZip() {
  const zip = new JSZip();
  const root = "DEADLOCK-Bloxd-v1.0.0";

  zip.file(`${root}/START-HERE.txt`, START_HERE_TEXT);
  zip.file(`${root}/README.md`, README_TEXT);
  zip.file(`${root}/VERSION.txt`, "DEADLOCK-Bloxd-v1.0.0\n");
  zip.file(`${root}/CHANGELOG.md`, CHANGELOG_TEXT);

  const manifest = await Promise.all(
    gameFiles.map(async (f) => ({
      path: `01-GAME/${f.path}`,
      size: f.size,
      chars: f.raw.length,
      sha256: await sha256(f.raw),
    }))
  );
  zip.file(
    `${root}/MANIFEST.json`,
    JSON.stringify(
      {
        version: "1.0.0",
        game: "DEADLOCK — Guns vs Blades",
        owner: "kwissyr",
        files: manifest,
        totalChars: stats.totalChars,
        totalSize: stats.totalBytes,
        limit: TOTAL,
      },
      null,
      2
    )
  );

  zip.file(`${root}/CHARACTER-REPORT.txt`, CHARACTER_REPORT_TEXT);

  for (const f of gameFiles) {
    zip.file(`${root}/01-GAME/${f.path}`, f.raw);
  }
  for (const f of docFiles) {
    zip.file(`${root}/02-DOCS/${f.path}`, f.raw);
  }
  for (const f of reportFiles) {
    zip.file(`${root}/03-TESTING/${f.path}`, f.raw);
  }
  zip.file(`${root}/04-TOOLS/README.txt`, "Add Node validation scripts (scripts/*.mjs) here after they are written.\n");

  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${root}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Tab definitions ─────────────────────────────────────────────────────────────

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "files", label: "Files" },
  { id: "install", label: "Install" },
  { id: "commands", label: "Commands" },
  { id: "reports", label: "Reports" },
  { id: "download", label: "Download" },
];

// ── Copy helper ────────────────────────────────────────────────────────────────

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
  } else {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
}

// ── Main app ───────────────────────────────────────────────────────────────────

export default function App() {
  const [tab, setTab] = useState("overview");
  const [selectedFile, setSelectedFile] = useState(null);
  const [copiedFile, setCopiedFile] = useState(null);
  const [search, setSearch] = useState("");
  const [zipStatus, setZipStatus] = useState("idle");
  const [expandedSection, setExpandedSection] = useState(null);

  const handleCopyFile = useCallback(
    (path) => {
      const f = gameFiles.find((g) => g.path === path);
      if (!f) return;
      copyText(f.raw).then(() => {
        setCopiedFile(path);
        setTimeout(() => setCopiedFile(null), 1500);
      });
    },
    [gameFiles]
  );

  const handleCopyAll = useCallback(() => {
    const text = gameFiles.map((f) => `// ===== ${f.path} =====\n\n${f.raw}`).join("\n\n");
    copyText(text).then(() => {
      setCopiedFile("all");
      setTimeout(() => setCopiedFile(null), 2000);
    });
  }, [gameFiles]);

  const handleDownload = useCallback(() => {
    setZipStatus("building");
    buildZip()
      .then(() => {
        setZipStatus("done");
        setTimeout(() => setZipStatus("idle"), 3000);
      })
      .catch(() => setZipStatus("error"));
  }, []);

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return gameFiles;
    return gameFiles.filter((f) => f.path.toLowerCase().includes(q));
  }, [gameFiles, search]);

  const fileBadge = stats.pass ? "bg-emerald-700 text-white" : "bg-red-700 text-white";
  const targetBadge = stats.targetMet ? "bg-emerald-700 text-white" : "bg-amber-700 text-white";

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
                Bloxd.io Installer Portal
              </p>
              <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">
                DEADLOCK <span className="text-cyan-400">/</span>{" "}
                <span className="text-rose-400">Guns vs Blades</span>
              </h1>
              <p className="mt-1 max-w-xl text-sm text-zinc-400">
                Browse, copy, and download the game files. Files are auto-discovered from{" "}
                <code>src/game/*.js</code>.
              </p>
            </div>
            {stats.totalChars > 0 && (
              <div className="rounded-lg border border-zinc-700 bg-zinc-900/60 px-3 py-1.5 text-xs shrink-0">
                <span className="text-zinc-500">JS size: </span>
                <span className={stats.pass ? "text-emerald-400" : "text-red-400"}>
                  {stats.totalChars.toLocaleString()} / {TOTAL.toLocaleString()}
                </span>
                <span className="text-zinc-600 ml-1">chars</span>
              </div>
            )}
          </div>
          <nav className="mt-4 flex flex-wrap gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={
                  tab === t.id
                    ? "rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900"
                    : "rounded-lg bg-transparent px-4 py-2 text-sm font-medium text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "JS Characters", value: stats.totalChars.toLocaleString(), sub: `${stats.remaining.toLocaleString()} remaining of ${TOTAL.toLocaleString()}`, color: stats.pass ? "text-emerald-400" : "text-red-400" },
                { label: "Modules", value: String(stats.moduleCount), sub: "Flat .js files in 01-GAME/", color: "text-zinc-300" },
                { label: "Char Limit", value: stats.pass ? "PASS" : "FAIL", sub: `${TOTAL.toLocaleString()} max`, color: fileBadge, bold: true },
                { label: "Target Range", value: stats.targetMet ? "IN RANGE" : "OUT OF RANGE", sub: "220k – 320k", color: targetBadge, bold: true },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
                  <div className="text-xs uppercase tracking-wide text-zinc-500">{s.label}</div>
                  <div className={`text-xl font-semibold mt-1 ${s.color} ${s.bold ? "text-lg" : ""}`}>{s.value}</div>
                  <div className="text-xs text-zinc-600 mt-0.5">{s.sub}</div>
                </div>
              ))}
            </div>

            {stats.top10.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 mb-3">Per-file size (largest 10)</h3>
                <div className="space-y-2">
                  {stats.top10.map((f) => (
                    <div key={f.path} className="flex gap-3">
                      <span className="w-44 truncate text-xs text-zinc-400 font-mono">{f.path}</span>
                      <div className="flex-1 h-6 flex items-end">
                        <div
                          className="h-full bg-amber-500/60 rounded-t"
                          style={{ width: `${Math.min(100, f.pct)}%`, minWidth: f.chars > 0 ? 2 : 0 }}
                        />
                      </div>
                      <span className="w-24 text-right text-xs text-zinc-500">{f.chars.toLocaleString()} chars</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {stats.nonAsciiFiles.length > 0 && (
              <div className="rounded-xl border border-amber-700/40 bg-amber-950/20 p-4">
                <div className="text-sm font-semibold text-amber-400 mb-2">Non-ASCII characters detected</div>
                <p className="text-xs text-zinc-400 mb-2">
                  These files contain non-ASCII bytes. Bloxd World Code prefers ASCII.
                  The [OWNER] star is written as \\u2605 in code.
                </p>
                <div className="flex flex-wrap gap-2">
                  {stats.nonAsciiFiles.map((f) => (
                    <span key={f} className="rounded bg-amber-900/40 px-2 py-0.5 text-xs text-amber-300 font-mono">{f}</span>
                  ))}
                </div>
              </div>
            )}

            {docFiles.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 mb-3">Docs ({docFiles.length})</h3>
                <div className="flex flex-wrap gap-2">
                  {docFiles.map((f) => (
                    <span key={f.path} className="rounded bg-zinc-800 px-2 py-1 text-xs text-zinc-400 font-mono">{f.path}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "files" && (
          <div className="flex gap-6 min-h-[500px]">
            <div className="w-72 shrink-0 flex flex-col">
              <div className="flex items-center gap-2 border-b border-zinc-800 px-3 py-2">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter files..."
                  className="flex-1 rounded-md bg-zinc-900 px-2 py-1 text-xs text-white placeholder-zinc-600 outline-none focus:bg-zinc-800"
                />
                <button
                  onClick={handleCopyAll}
                  disabled={gameFiles.length === 0}
                  className="rounded-md bg-amber-500/20 px-2 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/30 disabled:opacity-40"
                >
                  Copy all ({gameFiles.length})
                </button>
              </div>
              <div className="flex-1 overflow-auto border-b border-zinc-800 max-h-[440px]">
                {filteredFiles.length === 0 ? (
                  <div className="px-3 py-8 text-center text-xs text-zinc-600">
                    {gameFiles.length === 0
                      ? "No game files yet. Write .js files to src/game/ and reload."
                      : "No files match the filter."}
                  </div>
                ) : (
                  filteredFiles.map((f) => (
                    <div
                      key={f.path}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${selectedFile === f.path ? "bg-amber-900/20 border border-amber-700/40" : "bg-zinc-900/40 border border-transparent hover:bg-zinc-800/60"}`}
                    >
                      <button
                        onClick={() => setSelectedFile(selectedFile === f.path ? null : f.path)}
                        className={`flex-1 text-left font-medium truncate ${selectedFile === f.path ? "text-amber-300" : "text-zinc-300"}`}
                      >
                        {f.path}
                      </button>
                      <span className="text-xs text-zinc-600 shrink-0">{f.raw.length.toLocaleString()}</span>
                      <button
                        onClick={() => handleCopyFile(f.path)}
                        className={`rounded-md px-2 py-1 text-xs font-medium shrink-0 ${copiedFile === f.path ? "bg-emerald-700 text-white" : "bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"}`}
                      >
                        {copiedFile === f.path ? "Copied" : "Copy"}
                      </button>
                    </div>
                  ))
                )}
              </div>
              <div className="border-t border-zinc-800 px-3 py-2 text-xs text-zinc-600">
                {gameFiles.length} file{gameFiles.length !== 1 ? "s" : ""} · {stats.totalChars.toLocaleString()} total chars
              </div>
            </div>
            <div className="flex-1 flex flex-col min-w-0">
              {selectedFile ? (
                (() => {
                  const f = gameFiles.find((g) => g.path === selectedFile);
                  return (
                    <>
                      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2">
                        <span className="text-sm font-mono text-amber-300">{f.path}</span>
                        <span className="text-xs text-zinc-600">
                          {f.raw.length.toLocaleString()} chars · {f.size.toLocaleString()} bytes
                        </span>
                      </div>
                      <pre className="flex-1 overflow-auto p-4 font-mono text-[13px] leading-relaxed text-zinc-300 whitespace-pre-wrap border-t border-zinc-800">
                        {f.raw}
                      </pre>
                    </>
                  );
                })()
              ) : (
                <div className="flex-1 flex items-center justify-center text-zinc-600">
                  <div className="text-center">
                    <div className="text-4xl mb-3">⌨</div>
                    <div className="text-sm font-medium text-zinc-400">Select a file from the list</div>
                    <div className="text-xs mt-1 text-zinc-600">
                      {gameFiles.length === 0
                        ? "No game files yet. Write .js files to src/game/ and reload the page."
                        : "Game files are auto-discovered from src/game/*.js."}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "install" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
              <h2 className="text-lg font-semibold text-white">DEADLOCK — Guns vs Blades</h2>
              <p className="text-sm text-zinc-400 mt-1">Bloxd.io World Code Game · v1.0.0 · Owner: kwissyr</p>
              <p className="text-sm text-zinc-500 mt-3">
                Install by pasting the game files into World Code (F8), then build the world with chat commands.
              </p>
            </div>

            <div className="space-y-3">
              {INSTALL_STEPS.map((step, i) => (
                <div key={i} className="flex gap-3">
                  <span className="mt-0.5 h-6 w-6 shrink-0 flex items-center justify-center rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
                    {i + 1}
                  </span>
                  <p className="text-sm text-zinc-300 leading-relaxed">{step}</p>
                </div>
              ))}
            </div>

            {gameFiles.length > 0 && (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 mb-3">
                  Files to create in World Code (01-GAME/ folder — flat, no subdirs)
                </h3>
                <div className="grid gap-1.5 columns-2 sm:columns-3 lg:columns-4">
                  {gameFiles.map((f) => (
                    <div
                      key={f.path}
                      className="rounded-md border border-zinc-800 bg-zinc-900/60 px-2 py-1.5 text-xs font-mono text-zinc-400 break-all"
                    >
                      {f.path}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-zinc-600 mt-3">
                  Copy each file from the Files tab. index.js MUST be the entry point and MUST NOT be imported by any other file.
                </p>
              </div>
            )}

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 mb-3">Module dependency layers</h3>
              <div className="space-y-2 text-sm">
                {[
                  { layer: "L1", desc: "config.js, state.js, utils.js" },
                  { layer: "L2", desc: "geometry.js, architecture.js, props.js, props2.js, propsFont.js, landscape.js, generator.js" },
                  { layer: "L3", desc: "lobby.js, sunset.js, sunsetProps.js, neon.js, neonProps.js, frost.js, frostProps.js, hud.js, progression.js, cosmetics.js, revolver.js, knife.js, projectiles.js" },
                  { layer: "L4", desc: "players.js, queues.js, arenas.js, voting.js, matches.js, rounds.js, eliminations.js, owner.js, admin.js, adminBuild.js, adminMatch.js, commands.js" },
                  { layer: "L5", desc: "index.js (only file that assigns callbacks; NOT imported by any other file)" },
                ].map((l) => (
                  <div key={l.layer} className="flex gap-2">
                    <span className="shrink-0 rounded bg-amber-900/20 px-1.5 py-0.5 text-xs font-bold text-amber-300">{l.layer}</span>
                    <span className="text-zinc-400">{l.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-amber-700/30 bg-amber-950/20 p-4">
              <h3 className="text-sm font-semibold text-amber-400 mb-2">Before you publish</h3>
              <ul className="space-y-1 text-xs text-zinc-400 list-disc pl-4">
                <li>Nothing has been live-tested inside Bloxd. First things to check: pad detection, queue countdown, teleport, revolver hitscan, knife throw, elimination, spectator, round transitions.</li>
                <li>Check the Console (F8) after pasting — errors include the file name and line number.</li>
                <li>Run the Node simulation (scripts/sim.mjs) locally to catch logic bugs before deploying.</li>
                <li>Verify the owner identity in the docs before running admin commands.</li>
              </ul>
            </div>
          </div>
        )}

        {tab === "commands" && (
          <div>
            <div className="flex flex-wrap gap-2 mb-4">
              {COMMAND_SECTIONS.map((s) => (
                <button
                  key={s.title}
                  onClick={() => setExpandedSection(expandedSection === s.title ? null : s.title)}
                  className={
                    expandedSection === s.title
                      ? "rounded-lg bg-amber-500/20 border border-amber-700/40 px-3 py-1.5 text-sm font-medium text-amber-300"
                      : "rounded-lg bg-zinc-900/60 border border-transparent px-3 py-1.5 text-sm font-medium text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                  }
                >
                  {s.title}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              {COMMAND_SECTIONS.map((s) => (
                <div
                  key={s.title}
                  className={`rounded-xl p-4 transition ${expandedSection === s.title ? "border border-amber-700/30 bg-zinc-900/50" : "border border-zinc-800 bg-zinc-900/50"}`}
                >
                  <h3 className="text-base font-semibold text-white mb-3">{s.title}</h3>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {s.cmds.map((c) => (
                      <div key={c[0]} className="flex gap-2">
                        <span className="shrink-0 rounded bg-zinc-800 px-2 py-0.5 text-xs font-mono text-amber-300">{c[0]}</span>
                        <span className="text-xs text-zinc-400 truncate">{c[1]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "reports" && (
          <div>
            {reportFiles.length === 0 ? (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
                <div className="text-3xl mb-3">📋</div>
                <div className="text-base font-medium text-zinc-400">No reports yet</div>
                <div className="text-sm text-zinc-600 mt-1 max-w-md mx-auto">
                  Validation scripts write JSON reports to src/reports/. Run the scripts in scripts/ to generate
                  them: count-chars.mjs, validate-modules.mjs, validate-assets.mjs, and sim.mjs.
                </div>
              </div>
            ) : (
              reportFiles.map((f) => (
                <div key={f.path} className="rounded-xl border border-zinc-800 bg-zinc-900/50 mb-3">
                  <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-2">
                    <span className="text-sm font-mono text-amber-300">{f.path}</span>
                    <button
                      onClick={() => copyText(f.raw)}
                      className="rounded-md bg-amber-500/20 px-2 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/30"
                    >
                      Copy
                    </button>
                  </div>
                  <pre className="overflow-auto p-4 font-mono text-xs text-zinc-400 whitespace-pre-wrap border-t border-zinc-800">
                    {f.raw}
                  </pre>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "download" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
              <h2 className="text-xl font-bold text-white">Download DEADLOCK-Bloxd-v1.0.0.zip</h2>
              <p className="text-sm text-zinc-400 mt-1 mb-4">
                Builds a ZIP with all game files, docs, reports, and tools — ready to import into Bloxd World Code.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleDownload}
                  disabled={zipStatus === "building" || gameFiles.length === 0}
                  className={`rounded-lg px-5 py-2.5 text-base font-semibold transition ${zipStatus === "building" ? "bg-amber-600/40 text-amber-300 cursor-wait" : gameFiles.length === 0 ? "bg-zinc-700 text-zinc-500 cursor-not-allowed" : "bg-amber-500 text-zinc-900 hover:bg-amber-400 active:scale-[0.98]"}`}
                >
                  {zipStatus === "building"
                    ? "Building ZIP..."
                    : zipStatus === "done"
                    ? "Download started!"
                    : `Download ZIP (${gameFiles.length} files)`}
                </button>
                {stats.totalBytes > 0 && (
                  <div className="rounded-lg border border-zinc-700 bg-zinc-900/60 px-4 py-2">
                    <div className="text-xs text-zinc-500">Package contents</div>
                    <div className="text-sm text-zinc-300 font-mono">
                      {gameFiles.length} game files · {docFiles.length} docs · {reportFiles.length} reports
                    </div>
                    <div className="text-xs text-zinc-600">
                      ~{Math.round(stats.totalBytes / 1024)} KB uncompressed
                    </div>
                  </div>
                )}
              </div>
              {zipStatus === "error" && (
                <div className="mt-3 rounded-lg bg-red-950/40 border border-red-800/40 p-3 text-sm text-red-300">
                  Failed to build ZIP. Check the browser console for details.
                </div>
              )}
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 mb-3">ZIP folder layout</h3>
              <div className="space-y-0.5 font-mono text-xs text-zinc-400">
                <div className="pl-2 text-zinc-300">DEADLOCK-Bloxd-v1.0.0/</div>
                {[
                  "START-HERE.txt",
                  "README.md",
                  "VERSION.txt",
                  "CHANGELOG.md",
                  "MANIFEST.json",
                  "CHARACTER-REPORT.txt",
                ].map((f) => (
                  <div key={f} className="pl-4">{f}</div>
                ))}
                <div className="pl-2 text-zinc-300">01-GAME/</div>
                {gameFiles.map((f) => (
                  <div key={f.path} className="pl-4">{f.path}</div>
                ))}
                <div className="pl-2 text-zinc-300">02-DOCS/</div>
                {docFiles.map((f) => (
                  <div key={f.path} className="pl-4">{f.path}</div>
                ))}
                <div className="pl-2 text-zinc-300">03-TESTING/</div>
                {reportFiles.map((f) => (
                  <div key={f.path} className="pl-4">{f.path}</div>
                ))}
                <div className="pl-2 text-zinc-300">04-TOOLS/</div>
                <div className="pl-4 text-zinc-600">README.txt</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
