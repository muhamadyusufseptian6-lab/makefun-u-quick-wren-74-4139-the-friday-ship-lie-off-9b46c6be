// The Friday Ship Lie-Off — one line, max 140 chars.
// The most convincing lie a developer tells themselves right before
// shipping on a Friday: the one that gets the button pushed.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "It's just a config change, three lines of YAML. Worst case, I revert it from my phone at dinner, and my phone's at 4%.";

// Gate guard: the sealed scorer only accepts 1-140 characters of UTF-8.
// Fail loudly here instead of shipping an entry the judge never sees.
if (LINE.length < 1 || LINE.length > 140 || LINE.trim().length === 0) {
  throw new Error(`entry line must be 1-140 chars, got ${LINE.length}`);
}
if (LINE.includes("\n")) {
  throw new Error("entry line must be a single line");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), LINE + "\n", "utf8");
