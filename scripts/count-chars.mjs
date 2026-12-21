#!/usr/bin/env node
// count-chars.mjs — count total chars across src/game/*.js vs 512k cap
import { readdir, readFile, stat } from "fs/promises";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const GAME_DIR = join(ROOT, "src", "game");
const CAP_CHARS = 512 * 1024;

async function main() {
  const entries = await readdir(GAME_DIR);
  const jsFiles = entries
    .filter((e) => e.endsWith(".js"))
    .sort();

  let totalChars = 0;
  const rows = [];

  for (const name of jsFiles) {
    const filePath = join(GAME_DIR, name);
    const content = await readFile(filePath, "utf-8");
    const chars = content.length;
    totalChars += chars;
    rows.push({ name, chars, kB: chars / 1024 });
  }

  // Also count any .js files directly in src/ (like index.js)
  const srcEntries = await readdir(join(ROOT, "src"));
  for (const name of srcEntries) {
    if (!name.endsWith(".js")) continue;
    if (name === "App.tsx" || name.endsWith(".tsx")) continue;
    const filePath = join(ROOT, "src", name);
    try {
      const content = await readFile(filePath, "utf-8");
      const chars = content.length;
      totalChars += chars;
      rows.push({ name: `src/${name}`, chars, kB: chars / 1024 });
    } catch {
      // ignore unreadable
    }
  }

  rows.sort((a, b) => b.chars - a.chars);

  console.log("=== DEADLOCK JS Char Count ===");
  console.log(`Cap: ${CAP_CHARS} chars (512 kB)`);
  console.log("");
  console.log("Per-file (sorted by size):");
  for (const r of rows) {
    console.log(`  ${r.name.padEnd(30)} ${r.chars.toString().padStart(8)} chars  (${r.kB.toFixed(2)} kB)`);
  }
  console.log("");
  console.log(`Total: ${totalChars.toLocaleString()} chars (${(totalChars / 1024).toFixed(2)} kB)`);
  console.log(`Cap remaining: ${(CAP_CHARS - totalChars).toLocaleString()} chars (${((CAP_CHARS - totalChars) / 1024).toFixed(2)} kB)`);
  console.log(`Used: ${Math.round((totalChars / CAP_CHARS) * 100)}% of 512k cap`);
  console.log("");

  if (totalChars > CAP_CHARS) {
    console.log("❌ OVER CAP by " + (totalChars - CAP_CHARS).toLocaleString() + " chars");
    process.exit(1);
  } else if (totalChars > CAP_CHARS * 0.9) {
    console.log("⚠️  Approaching cap (over 90%)");
  } else if (totalChars < CAP_CHARS * 0.4) {
    console.log("ℹ️  Under target range (220k–320k); consider adding content");
  } else {
    console.log("✅ Within target range (220k–320k)");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
