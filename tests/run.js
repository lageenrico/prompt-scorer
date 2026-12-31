#!/usr/bin/env node
"use strict";

// Loads the page's scoring and identifier checks without a browser.
// Nothing here sends or stores the prompts.

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const reader = html.match(/<script id="reader">([\s\S]*?)<\/script>/);
if (!reader) {
  console.error("index.html has no reader script.");
  process.exit(2);
}

const sandbox = { console };
const fn = new Function("globalThis", reader[1] + "\nreturn Reader;");
const Reader = fn(sandbox);

const battery = JSON.parse(fs.readFileSync(path.join(__dirname, "prompts.json"), "utf8"));
let failed = 0;
let ran = 0;

function fail(msg) {
  failed++;
  console.error("FAIL  " + msg);
}

for (const c of battery.scoring || []) {
  ran++;
  const r = Reader.read(c.type, c.prompt, c.material || "");
  const ok = r.score >= c.min && r.score <= c.max;
  const line = `${c.id}: score ${r.score} (expected ${c.min}-${c.max}) ${c.reason}`;
  if (ok) console.log("ok    " + line);
  else fail(line + ` | band ${r.band}; cap ${r.cap && r.cap.why}; warns ${(r.warns || []).map((w) => w.id).join(",") || "none"}`);
}

for (const c of battery.identifiers || []) {
  ran++;
  const r = Reader.read(c.type || "record", c.prompt, c.material || "");
  const ids = [...new Set((r.alerts || []).map((a) => a.id))].sort();
  const want = [...(c.expect || [])].sort();
  const forbid = c.forbid || [];
  const missing = want.filter((id) => !ids.includes(id));
  const extra = forbid.filter((id) => ids.includes(id));
  const unexpected = c.exact ? ids.filter((id) => !want.includes(id)) : [];
  const ok = !missing.length && !extra.length && !unexpected.length;
  const line = `${c.id}: found [${ids.join(", ") || "none"}]`;
  if (ok) console.log("ok    " + line);
  else fail(`${c.id}: found [${ids.join(", ") || "none"}]; expected [${want.join(", ") || "none"}]${forbid.length ? `; must not flag [${forbid.join(", ")}]` : ""}. ${c.reason || ""}`);
}

console.log(`\n${ran - failed} passed, ${failed} failed, ${ran} run`);
process.exit(failed ? 1 : 0);
