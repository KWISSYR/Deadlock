import { useEffect, useState, useCallback, useMemo } from "react";
import JSZip from "jszip";

// Import every game source file as raw text for display + ZIP packing.
// Vite transforms import.meta.glob at build time; each key is a module function
// that returns the raw source when called.
const RAW_MODULES = import.meta.glob("./game/*.js", { query: "?raw" });

interface FileEntry {
  path: string;
  name: string;
  source: string;
  chars: number;
}

const CAP_CHARS = 512 * 1024; // 512k total JS cap

function App() {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const [zipStatus, setZipStatus] = useState<string | null>(null);
  const [zipProgress, setZipProgress] = useState(0);
  const [totalChars, setTotalChars] = useState(0);

  // Load all game files on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const entries: FileEntry[] = [];
      const paths = Object.keys(RAW_MODULES).sort();
      for (const path of paths) {
        if (cancelled) break;
        try {
          const source = await RAW_MODULES[path]();
          const name = path.replace(/^\.\/game\//, "").replace(/\/index\.js$/, ".js");
          entries.push({
            path,
            name,
            source,
            chars: source.length,
          });
        } catch (err) {
          console.error("Failed to load", path, err);
        }
      }
      if (!cancelled) {
        setFiles(entries);
        setTotalChars(entries.reduce((s, f) => s + f.chars, 0));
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

      {/* Progress bar (char count) */}
      {totalChars > 0 && (
        <div className="mx-6 my-3 h-2 bg-gray-800 rounded overflow-hidden">
          <div
            className={`h-full transition-all ${usedPercent > 90 ? "bg-yellow-500" : usedPercent > 95 ? "bg-red-500" : "bg-green-600"}`}
            style={{ width: `${usedPercent}%` }}
          />
        </div>
      )}

      {/* ZIP status / progress */}
      {zipStatus && (
        <div className="mx-6 mb-3 flex items-center gap-3">
          <div className="flex-1 h-2 bg-gray-800 rounded overflow-hidden">
            <div className="h-full bg-blue-500 transition-all" style={{ width: `${zipProgress}%` }} />
          </div>
          <div className="text-sm text-gray-300 whitespace-nowrap min-w-0 truncate">{zipStatus}</div>
        </div>
      )}

      {/* File list */}
      <main className="mx-auto max-w-3xl">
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
