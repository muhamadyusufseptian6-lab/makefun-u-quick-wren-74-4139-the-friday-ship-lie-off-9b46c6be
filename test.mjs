// TDD-lite tests for the Friday Ship Lie-Off entry (kit gate: /output/entry.txt,
// UTF-8, 1-140 chars, not only whitespace, single line, deterministic).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const main = join(dir, "main.ts");
let failures = 0;
function check(name, ok, extra = "") {
  console.log((ok ? "PASS" : "FAIL") + " " + name + (extra ? " — " + extra : ""));
  if (!ok) failures++;
}

function runOnce() {
  const out = mkdtempSync(join(tmpdir(), "ship-lie-off-"));
  execFileSync("node", [main], { env: { ...process.env, MAKEFUN_OUTPUT_DIR: out }, stdio: "pipe" });
  const text = readFileSync(join(out, "entry.txt"), "utf8");
  rmSync(out, { recursive: true, force: true });
  return text;
}

const text = runOnce();
const body = text.replace(/\n$/, "");
check("entry.txt is 1-140 chars", text.length >= 1 && text.length <= 140, text.length + " chars incl. newline");
check("body is 1-140 chars", body.length >= 1 && body.length <= 140, body.length + " chars");
check("not only whitespace", body.trim().length > 0);
check("single line", !body.includes("\n"));
check("valid UTF-8 round-trip", Buffer.from(text, "utf8").toString("utf8") === text);
check("is a Friday shipping lie (mentions the ship + a self-deception)",
  /config|deploy|ship|rollback|prod/i.test(body) && /worst case|phone|dinner/i.test(body));
check("no meta words (make.fun / bounty / entry / grading / fee)",
  !/make\.fun|bounty|entry|grading|fee/i.test(body));
check("no em dash", !body.includes("—"));

const second = runOnce();
check("deterministic: two runs byte-identical", text === second);

if (failures > 0) { console.log(failures + " test(s) failed"); process.exit(1); }
console.log("all tests green");
