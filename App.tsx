import { useMemo, useState } from "react";

const parts = import.meta.glob("./prompt/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const FULL = Object.keys(parts)
  .sort()
  .map((k) => parts[k].replace(/^\s+|\s+$/g, ""))
  .join("\n\n");

type Section = { id: string; title: string; body: string };

const SECTIONS: Section[] = FULL.split(/\n(?=## )/).map((chunk, i) => {
  const first = chunk.split("\n")[0];
  const isTitle = first.startsWith("# ") && !first.startsWith("## ");
  const title = isTitle ? "Title" : first.replace(/^##\s*/, "");
  return { id: `s${i}`, title, body: chunk };
});

const CHANGES: { title: string; was: string; now: string }[] = [
  {
    title: "Single run instead of 10 phases",
    was: "\"Begin Phase 1 now ... type CONTINUE\" and ZIP checkpoints after every phase.",
    now: "Agent mode is one autonomous run with a ~75-step tool budget and nobody to answer. All phases run in one go, with a tier system so a cut-short run still leaves a coherent game.",
  },
  {
    title: "ZIP delivered through the served website",
    was: "\"Provide a downloadable ZIP link\" and \"ask me to upload docs\".",
    now: "Only dist/index.html is served. The agent builds an Installer Portal that globs every game file, shows copy buttons, a live character counter and builds the ZIP in the browser with JSZip.",
  },
  {
    title: "Real, current Bloxd facts (your GitHub links are stale)",
    was: "GitHub search URLs on Bloxdy/code-api, which is now deprecated. Assumed no setTimeout, Moonstone Chests for storage, no floating text API.",
    now: "Docs moved to bloxd.io/docs (Markdown + llms.txt). Prompt embeds verified facts: index.js must hold callbacks, flat .js files with import/export, @plugins/helpers, setPlayerDbValue, raycastForBlock, nameTagInfo, multilineTextBox, customButtons, api.ownerDbId, One Shot Pistol item, 400/100 mesh-entity caps. It also tells the agent to curl the docs and grep them instead of burning context.",
  },
  {
    title: "Anti-hallucination gate is automated",
    was: "\"Do not invent APIs\" (an instruction a weaker model will ignore).",
    now: "validate-assets.mjs fails the run if any api.* call, callback, client option, block, sound, particle or item name is not in the downloaded docs.",
  },
  {
    title: "Fake live testing replaced with a real simulation",
    was: "A long checklist the agent could only tick by claiming it tested.",
    now: "A Node mock of the Bloxd API drives the real game files: queues, matches, weapons, admin, world generation. It also checks every map on a voxel grid: spawn safety, no spawn-to-spawn line of sight, BFS connectivity over 2+ routes, no holes.",
  },
  {
    title: "Realistic size target",
    was: "475,000-character target (about 130k tokens of code in one run).",
    now: "Hard cap stays 512,000. Target 220k-320k, with a per-module budget and 'never pad' rule. Quality over bulk.",
  },
  {
    title: "Contradictions and gaps resolved",
    was: "Pads cyan/red but roles blue/red; sudden-death 'penalty' undefined; ban/unban with no ban API; owner check by name; Phase gating.",
    now: "Team colour is fixed, weapon role shown by item/FX. Sudden death is a shrinking zone with a 3 s grace then elimination. Bans live in the lobby DB and are enforced on join with kickPlayer. Owner = logged-in AND dbId matches api.ownerDbId AND name is kwissyr. Draw rules, round cap, rewards idempotency and mode scaling are explicit.",
  },
  {
    title: "Never use sessionBasedGame",
    was: "Not mentioned.",
    now: "The official plugin runs a single game at a time and cannot do physical pads or concurrent matches, so the prompt forbids it and requires custom matchmaking.",
  },
];

const REALITY: string[] = [
  "I cannot control arena.ai's model routing. What I can do is remove the things that make an agent run fail or fall back: questions to the user, multi-turn phases, impossible deliverables (a chat ZIP link), and a size target it cannot physically write.",
  "Nothing here can be tested inside Bloxd from a sandbox. The prompt forces honest reporting: static checks + Node simulation only, 'REQUIRES LIVE TEST' column in the checklist.",
  "Even with this prompt, a full 3-map + lobby + admin game in one run is at the edge of what any model can output. The tier system makes the failure mode graceful (core gameplay first, decoration last).",
  "Expect to need one or two follow-up runs for live-test bugs. Upload the generated ZIP or portal source and use the Console errors Bloxd shows (it lists file and line).",
  "Facts snapshot taken from the live docs. If Bloxd changes its docs, the prompt tells the agent that live docs win and to log every doc delta.",
];

function copy(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
  return Promise.resolve();
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function CopyBtn({ text, label = "Copy", className = "" }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={() => {
        copy(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
        done ? "bg-emerald-500 text-white" : "bg-amber-400 text-zinc-900 hover:bg-amber-300"
      } ${className}`}
    >
      {done ? "Copied!" : label}
    </button>
  );
}

const TABS = ["Prompt", "What I changed", "Reality check", "How to use"] as const;

export default function App() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Prompt");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const stats = useMemo(
    () => ({
      chars: FULL.length,
      words: FULL.split(/\s+/).length,
      tokens: Math.round(FULL.length / 3.8),
    }),
    []
  );

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return SECTIONS;
    return SECTIONS.filter((x) => x.body.toLowerCase().includes(s));
  }, [q]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200">
      <header className="border-b border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-950">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">Arena agent-mode prompt</p>
              <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">
                DEADLOCK <span className="text-cyan-400">/</span> <span className="text-rose-400">Guns vs Blades</span>
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-zinc-400">
                Hardened, single-run version of your Bloxd.io game prompt, grounded in the current official docs.
                Copy it straight into arena.ai agent mode.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <CopyBtn text={FULL} label="Copy full prompt" className="px-4 py-2 text-base" />
              <button
                onClick={() => download("DEADLOCK-arena-agent-prompt.txt", FULL)}
                className="rounded-lg border border-zinc-700 px-4 py-2 text-base font-medium text-zinc-200 hover:bg-zinc-800"
              >
                Download .txt
              </button>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Characters", stats.chars.toLocaleString()],
              ["Words", stats.words.toLocaleString()],
              ["~Tokens", stats.tokens.toLocaleString()],
              ["Sections", String(SECTIONS.length - 1)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
                <div className="text-xs uppercase tracking-wide text-zinc-500">{k}</div>
                <div className="text-xl font-semibold text-white">{v}</div>
              </div>
            ))}
          </div>
          <nav className="mt-6 flex flex-wrap gap-1">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  tab === t ? "bg-zinc-100 text-zinc-900" : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                {t}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {tab === "Prompt" && (
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <aside className="lg:sticky lg:top-4 lg:max-h-[85vh] lg:self-start lg:overflow-auto">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search the prompt..."
                className="mb-3 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-400"
              />
              <ul className="space-y-0.5 text-sm">
                {filtered.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      onClick={() => setOpen((o) => ({ ...o, [s.id]: true }))}
                      className="block truncate rounded px-2 py-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                    >
                      {s.title}
                    </a>
                  </li>
                ))}
                {filtered.length === 0 && <li className="px-2 py-1 text-zinc-500">No matches</li>}
              </ul>
            </aside>
            <div className="space-y-4">
              {filtered.map((s, i) => {
                const isOpen = open[s.id] ?? (i < 2 || q.length > 0);
                return (
                  <section key={s.id} id={s.id} className="scroll-mt-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
                    <div className="flex items-center justify-between gap-3 px-4 py-3">
                      <button
                        onClick={() => setOpen((o) => ({ ...o, [s.id]: !isOpen }))}
                        className="flex-1 text-left text-base font-semibold text-white"
                      >
                        <span className="mr-2 text-amber-400">{isOpen ? "-" : "+"}</span>
                        {s.title}
                        <span className="ml-3 text-xs font-normal text-zinc-500">{s.body.length.toLocaleString()} chars</span>
                      </button>
                      <CopyBtn text={s.body} label="Copy section" />
                    </div>
                    {isOpen && (
                      <pre className="overflow-x-auto whitespace-pre-wrap border-t border-zinc-800 px-4 py-4 font-mono text-[13px] leading-relaxed text-zinc-300">
                        {s.body}
                      </pre>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        )}

        {tab === "What I changed" && (
          <div className="space-y-4">
            {CHANGES.map((c) => (
              <div key={c.title} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
                <h3 className="text-lg font-semibold text-white">{c.title}</h3>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div className="rounded-lg border border-rose-900/60 bg-rose-950/30 p-3">
                    <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-rose-400">Original</div>
                    <p className="text-sm text-zinc-300">{c.was}</p>
                  </div>
                  <div className="rounded-lg border border-emerald-900/60 bg-emerald-950/30 p-3">
                    <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-emerald-400">Now</div>
                    <p className="text-sm text-zinc-300">{c.now}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "Reality check" && (
          <div className="space-y-3">
            {REALITY.map((r, i) => (
              <div key={i} className="flex gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400 text-sm font-bold text-zinc-900">
                  {i + 1}
                </span>
                <p className="text-sm leading-relaxed text-zinc-300">{r}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "How to use" && (
          <ol className="list-decimal space-y-3 pl-6 text-sm leading-relaxed text-zinc-300">
            <li>Press <b>Copy full prompt</b> (top right) and paste it as the single message in arena.ai agent mode. Do not paste it in pieces.</li>
            <li>Do not add extra instructions that ask the agent to confirm or wait. The prompt is written for one uninterrupted run.</li>
            <li>When the run ends, open the served site. The Download tab builds <code className="text-amber-300">DEADLOCK-Bloxd-v1.0.0.zip</code>; the Files tab has a copy button per file.</li>
            <li>In Bloxd: open your world, press F8 for World Code, create the flat files with the exact names, paste each file, keep <code className="text-amber-300">index.js</code> as the entry, then read the Console for errors.</li>
            <li>Run <code className="text-amber-300">!buildLobby</code>, <code className="text-amber-300">!buildSunset</code>, <code className="text-amber-300">!buildNeon</code>, <code className="text-amber-300">!buildFrost</code> and watch <code className="text-amber-300">!buildStatus</code>.</li>
            <li>If something breaks live, send the next agent run the exact Console error (it includes file and line) plus the ZIP contents, and ask for a targeted fix only.</li>
          </ol>
        )}
      </main>
    </div>
  );
}
