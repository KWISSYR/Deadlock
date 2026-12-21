import { useEffect, useState, useCallback, useMemo } from "react";
import JSZip from "jszip";

// Import every game source file as raw text for display + ZIP packing.
const RAW_MODULES = import.meta.glob("./game/*.js", { query: "?raw" });

// Import docs (src/docs/*.md) and reports (src/reports/*.json) for the portal tabs.
const DOC_MODULES = import.meta.glob("./docs/*.md", { query: "?raw" });
const REPORT_MODULES = import.meta.glob("./reports/*.json", { query: "?raw" });

interface FileEntry {
  path: string;
  name: string;
  source: string;
  chars: number;
}

interface DocEntry {
  path: string;
  name: string;
  content: string;
}

interface ReportEntry {
  path: string;
  name: string;
  content: string;
}

const CAP_CHARS = 512 * 1024; // 512k total JS cap

type TabId = "overview" | "files" | "install" | "commands" | "reports" | "download";

function App() {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [docs, setDocs] = useState<DocEntry[]>([]);
  const [reports, setReports] = useState<ReportEntry[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>("files");
  const [copied, setCopied] = useState<string | null>(null);
  const [zipStatus, setZipStatus] = useState<string | null>(null);
  const [zipProgress, setZipProgress] = useState(0);
  const [totalChars, setTotalChars] = useState(0);

  // Load all game files + docs + reports on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const fileEntries: FileEntry[] = [];
      const docEntries: DocEntry[] = [];
      const reportEntries: ReportEntry[] = [];

      // Load game source files
      const gamePaths = Object.keys(RAW_MODULES).sort();
      for (const path of gamePaths) {
        if (cancelled) break;
        try {
          const source = await RAW_MODULES[path]();
          const name = path.replace(/^\.\/game\//, "").replace(/\/index\.js$/, ".js");
          fileEntries.push({ path, name, source, chars: source.length });
        } catch (err) {
          console.error("Failed to load", path, err);
        }
      }

      // Load docs
      const docPaths = Object.keys(DOC_MODULES).sort();
      for (const path of docPaths) {
        if (cancelled) break;
        try {
          const content = await DOC_MODULES[path]();
          const name = path.replace(/^\.\/docs\//, "");
          docEntries.push({ path, name, content });
        } catch (err) {
          console.error("Failed to load doc", path, err);
        }
      }

      // Load reports
      const reportPaths = Object.keys(REPORT_MODULES).sort();
      for (const path of reportPaths) {
        if (cancelled) break;
        try {
          const content = await REPORT_MODULES[path]();
          const name = path.replace(/^\.\/reports\//, "");
          reportEntries.push({ path, name, content });
        } catch (err) {
          console.error("Failed to load report", path, err);
        }
      }

      if (!cancelled) {
        setFiles(fileEntries);
        setDocs(docEntries);
        setReports(reportEntries);
        setTotalChars(fileEntries.reduce((s, f) => s + f.chars, 0));
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Copy one file to clipboard
  const copyFile = useCallback(async (entry: FileEntry) => {
    try {
      await navigator.clipboard.writeText(entry.source);
      setCopied(entry.name);
      setTimeout(() => setCopied(null), 2000);
    } catch (err) {
      setZipStatus("Copy failed: " + (err && (err as any).message ? (err as any).message : "unknown"));
      setTimeout(() => setZipStatus(null), 3000);
    }
  }, []);

  // Copy all game files to clipboard
  const copyAll = useCallback(async () => {
    const allSource = files.map(f => `// ===== ${f.name} =====\n${f.source}`).join("\n\n");
    try {
      await navigator.clipboard.writeText(allSource);
      setCopied("all files");
      setTimeout(() => setCopied(null), 3000);
    } catch (err) {
      setZipStatus("Copy all failed: " + (err && (err as any).message ? (err as any).message : "unknown"));
      setTimeout(() => setZipStatus(null), 3000);
    }
  }, [files]);

  // Build + download DEADLOCK-Bloxd-v1.0.0.zip
  const downloadZip = useCallback(async () => {
    if (files.length === 0) {
      setZipStatus("No files to package.");
      setTimeout(() => setZipStatus(null), 3000);
      return;
    }
    setZipStatus("Building DEADLOCK-Bloxd-v1.0.0.zip …");
    setZipProgress(0);
    try {
      const zip = new JSZip();
      const total = files.length;
      for (let i = 0; i < total; i++) {
        const entry = files[i];
        zip.file(entry.name, entry.source);
        setZipProgress(Math.round(((i + 1) / total) * 100));
      }
      // Metadata file
      zip.file("DEADLOCK-Bloxd-v1.0.0.meta.txt", [
        "DEADLOCK — Bloxd.io Game Mode",
        "Version: 1.0.0",
        `Files: ${files.length}`,
        `Total chars: ${totalChars}`,
        `Cap: ${CAP_CHARS} chars (512k)`,
        `Used: ${Math.round(totalChars / CAP_CHARS * 100)}%`,
        "",
        "Install: upload this ZIP to your Bloxd.io world code editor.",
      ].join("\n"));

      const blob = await zip.generateAsync(
        { type: "blob", compression: "DEFLATE", compressionOptions: { level: 9 } },
        (meta) => setZipProgress(Math.round(meta.percent))
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "DEADLOCK-Bloxd-v1.0.0.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setZipStatus("Download started: DEADLOCK-Bloxd-v1.0.0.zip");
      setTimeout(() => setZipStatus(null), 4000);
    } catch (err) {
      setZipStatus("ZIP build failed: " + (err && (err as any).message ? (err as any).message : "unknown"));
      setTimeout(() => setZipStatus(null), 4000);
    }
  }, [files, totalChars]);

  const usedPercent = useMemo(() => {
    if (totalChars === 0) return 0;
    return Math.min(100, Math.round((totalChars / CAP_CHARS) * 100));
  }, [totalChars]);

  const capRemaining = CAP_CHARS - totalChars;

  const sortedFiles = useMemo(() => [...files].sort((a, b) => b.chars - a.chars), [files]);

  // Parse commands from ADMIN-COMMANDS.md for the Commands tab
  const commandLines = useMemo(() => {
    const cmdDoc = docs.find(d => d.name === "ADMIN-COMMANDS.md");
    if (!cmdDoc) return [];
    const lines = cmdDoc.content.split("\n");
    const commands: { section: string; cmd: string; desc: string }[] = [];
    let currentSection = "";
    for (const line of lines) {
      if (line.startsWith("# ")) {
        currentSection = line.slice(2);
        continue;
      }
      const match = line.match(/^###\s+(\S+)\s+(.*)$/);
      if (match) {
        commands.push({ section: currentSection, cmd: match[1], desc: match[2] });
      }
    }
    return commands;
  }, [docs]);

  // Parse install steps from START-HERE.txt
  const installSteps = useMemo(() => {
    const startDoc = docs.find(d => d.name === "START-HERE.txt");
    if (!startDoc) return [];
    const lines = startDoc.content.split("\n");
    const steps: { title: string; lines: string[] }[] = [];
    let current: { title: string; lines: string[] } | null = null;
    for (const line of lines) {
      const stepMatch = line.match(/^(\d+)\.\s+(.*)$/);
      if (stepMatch) {
        if (current) steps.push(current);
        current = { title: stepMatch[2], lines: [line] };
      } else if (current && line.trim()) {
        current.lines.push(line);
      }
    }
    if (current) steps.push(current);
    return steps.filter(s => s.title.length > 0);
  }, [docs]);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-mono">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">DEADLOCK Installer</h1>
          <p className="text-sm text-gray-400">Bloxd.io Game Mode · World Code v1.0.0</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-sm text-gray-400">Total JS</div>
            <div className="text-2xl font-bold tabular-nums">
              {(totalChars / 1024).toFixed(1)} / {(CAP_CHARS / 1024).toFixed(0)} <span className="text-sm font-normal text-gray-500">kB</span>
            </div>
            <div className="text-xs text-gray-500">
              {usedPercent}% of 512k cap · {capRemaining > 0 ? `${Math.round(capRemaining/1024)} kB remaining` : "OVER CAP"}
            </div>
          </div>
          <button
            onClick={downloadZip}
            disabled={files.length === 0}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded text-sm font-medium transition"
          >
            {files.length === 0 ? "Loading…" : "Download ZIP"}
          </button>
        </div>
      </header>

      {/* Progress bar */}
      {totalChars > 0 && (
        <div className="mx-6 my-3 h-2 bg-gray-800 rounded overflow-hidden">
          <div
            className={`h-full transition-all ${usedPercent > 95 ? "bg-red-500" : usedPercent > 90 ? "bg-yellow-500" : "bg-green-600"}`}
            style={{ width: `${usedPercent}%` }}
          />
        </div>
      )}

      {/* ZIP status */}
      {zipStatus && (
        <div className="mx-6 mb-3 flex items-center gap-3">
          <div className="flex-1 h-2 bg-gray-800 rounded overflow-hidden">
            <div className="h-full bg-blue-500 transition-all" style={{ width: `${zipProgress}%` }} />
          </div>
          <div className="text-sm text-gray-300 whitespace-nowrap min-w-0 truncate">{zipStatus}</div>
        </div>
      )}

      {/* Tab navigation */}
      <nav className="mx-6 mb-4 flex gap-1 border-b border-gray-800">
        {(["overview", "files", "install", "commands", "reports", "download"] as TabId[]).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-2 text-xs font-medium uppercase border-b-2 transition ${
              activeTab === tab
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      {/* Tab content */}
      <main className="mx-auto max-w-4xl">
        {activeTab === "overview" && (
          <div className="py-6 px-4 space-y-4">
            <h2 className="text-lg font-semibold">Overview</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-900 border border-gray-800 rounded p-4">
                <div className="text-sm text-gray-400">Game Modules</div>
                <div className="text-2xl font-bold">{files.length}</div>
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded p-4">
                <div className="text-sm text-gray-400">Total Characters</div>
                <div className="text-2xl font-bold">{(totalChars / 1000).toFixed(1)}k</div>
                <div className="text-xs text-gray-500">{usedPercent}% of 512k cap</div>
              </div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded p-4">
              <div className="text-sm text-gray-400 mb-2">Per-file size (largest 10)</div>
              <div className="space-y-1">
                {sortedFiles.slice(0, 10).map(f => (
                  <div key={f.name} className="flex justify-between text-xs">
                    <span className="truncate mr-2">{f.name}</span>
                    <span className="text-gray-400 tabular-nums">{(f.chars / 1024).toFixed(1)} kB</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded p-4">
              <div className="text-sm text-gray-400">Documentation</div>
              <div className="text-xs text-gray-500 mt-1">{docs.length} docs loaded from src/docs/</div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded p-4">
              <div className="text-sm text-gray-400">Reports</div>
              <div className="text-xs text-gray-500 mt-1">{reports.length} reports loaded from src/reports/</div>
            </div>
          </div>
        )}

        {activeTab === "files" && (
          <div className="py-6 px-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Game Files</h2>
              <button
                onClick={copyAll}
                className="text-xs px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-gray-200 transition"
              >
                COPY ALL ({files.length} files)
              </button>
            </div>
            {files.length === 0 ? (
              <div className="py-12 text-center text-gray-500">Loading game files…</div>
            ) : (
              <div className="space-y-2">
                {files.map((entry) => (
                  <div
                    key={entry.path}
                    className="flex items-center gap-3 px-4 py-2.5 bg-gray-900 border border-gray-800 rounded hover:border-gray-600 transition"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{entry.name}</div>
                      <div className="text-xs text-gray-500 tabular-nums">
                        {entry.chars.toLocaleString()} chars
                      </div>
                    </div>
                    <span className="text-xs text-gray-600 tabular-nums w-16 text-right">
                      {(entry.chars / 1024).toFixed(1)} kB
                    </span>
                    <button
                      onClick={() => copyFile(entry)}
                      className={`px-3 py-1 rounded text-xs font-medium transition ${
                        copied === entry.name
                          ? "bg-green-700 text-green-200"
                          : "bg-gray-700 hover:bg-gray-600 text-gray-200"
                      }`}
                    >
                      {copied === entry.name ? "Copied!" : "COPY"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "install" && (
          <div className="py-6 px-4">
            <h2 className="text-lg font-semibold mb-4">Installation Steps</h2>
            <div className="space-y-4">
              {installSteps.map((step, i) => (
                <div key={i} className="bg-gray-900 border border-gray-800 rounded p-4">
                  <div className="font-medium text-blue-400 mb-1">{step.title}</div>
                  <div className="text-sm text-gray-300 whitespace-pre-wrap">
                    {step.lines.slice(1).join("\n").trim()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "commands" && (
          <div className="py-6 px-4">
            <h2 className="text-lg font-semibold mb-4">Admin Commands</h2>
            <p className="text-sm text-gray-400 mb-4">Commands use <code className="text-xs bg-gray-800 px-1 rounded">/</code> prefix. Admin commands require admin status.</p>
            <div className="space-y-3">
              {(() => {
                let lastSection = "";
                return commandLines.map((cmd, i) => {
                  const showSection = cmd.section !== lastSection;
                  lastSection = cmd.section;
                  return (
                    <div key={i} className="bg-gray-900 border border-gray-800 rounded p-3">
                      {showSection && (
                        <div className="text-xs text-gray-500 mb-1 uppercase">{cmd.section}</div>
                      )}
                      <div className="text-sm font-medium text-blue-400 mb-1">{cmd.cmd}</div>
                      <div className="text-sm text-gray-300">{cmd.desc}</div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}

        {activeTab === "reports" && (
          <div className="py-6 px-4">
            <h2 className="text-lg font-semibold mb-4">Reports</h2>
            {reports.length === 0 ? (
              <div className="py-8 text-center text-gray-500">No reports loaded. Run the Node validation scripts to generate reports.</div>
            ) : (
              <div className="space-y-3">
                {reports.map((report) => (
                  <div key={report.path} className="bg-gray-900 border border-gray-800 rounded p-3">
                    <div className="flex justify-between items-center mb-2">
                      <div className="text-sm font-medium text-blue-400 truncate">{report.name}</div>
                      <span className="text-xs text-gray-500">{(new Blob([report.content]).size / 1024).toFixed(1)} kB</span>
                    </div>
                    <pre className="text-xs text-gray-300 whitespace-pre-wrap max-h-64 overflow-auto bg-gray-950 p-2 rounded">{report.content}</pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "download" && (
          <div className="py-12 px-4 text-center">
            <h2 className="text-lg font-semibold mb-2">Download</h2>
            <p className="text-sm text-gray-400 mb-6">Get the complete DEADLOCK game package as a ZIP file.</p>
            <button
              onClick={downloadZip}
              disabled={files.length === 0}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded text-sm font-medium transition"
            >
              {files.length === 0 ? "Loading…" : `Download DEADLOCK-Bloxd-v1.0.0.zip`}
            </button>
            <div className="mt-4 text-xs text-gray-500">
              Contains {files.length} game files + metadata. Upload to your Bloxd.io world code editor.
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-8 border-t border-gray-800 px-6 py-4 text-xs text-gray-600 flex flex-wrap justify-between gap-2">
        <span>DEADLOCK v1.0.0 · {files.length} modules</span>
        <span>Each file COPY-ready · ZIP bundles all source for Bloxd.io upload</span>
      </footer>
    </div>
  );
}

export default App;
