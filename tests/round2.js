"use strict";

// Checks for the second stress round. run.js calls this with the page's own scoring and advice code.

const C = require("./round2-corpus");

// Text long enough, and written enough like a court, to read as a published opinion. The words and the cites are invented.
const OPINION = [
  "The driver appeals the denial of his motion to suppress. We affirm.",
  "The officer stopped the car for a wide turn. See State v. Example, 100 Ariz. 1, 3 (1966). He asked for a license and waited for the records check to come back before he said anything else.",
  "We review the ruling for an abuse of discretion. Id.; see also 200 Ariz. 2; 300 P.3d 3. We conclude that the stop was no longer than its purpose required, because the records check was still running when the dog arrived.",
  "Mr. Tremaine Oduya testified that he waited twenty minutes. The trial court heard the officer, watched the video, and found that the wait was closer to nine. We do not reweigh that finding on appeal.",
  "The driver also argues that the search of the trunk went too far. We disagree. The alert gave the officer reason to look there, and nothing in the record suggests that he looked anywhere the alert did not reach.",
].join("\n\n");

module.exports = function round2(Reader, Advice, html, report) {
  const flagged = (r, p, m) => r.alerts.map((a) => a.id + ":" + (a.where === "prompt" ? p : m).slice(a.start, a.end));
  const mask = (text, alerts, where) => alerts.filter((a) => a.where === where).sort((x, y) => y.start - x.start).reduce((t, a) => t.slice(0, a.start) + (Advice.MASK[a.id] || "[DETAIL]") + t.slice(a.end), text);
  const ids = (r) => Advice.notices(r).map((n) => n.id);
  const textOf = (r) => Advice.notices(r).map((n) => `${n.h} ${n.p}`).join(" ");

  // Each name case: the page flags exactly these words, the score is the score of the prompt with placeholders, and the note under the score says the right thing.
  for (const [type, p, m, want] of C.NAMES) {
    const r = Reader.read(type, p, m), got = flagged(r, p, m), held = Reader.read(type, mask(p, r.alerts, "prompt"), mask(m, r.alerts, "material"));
    report(got.join("|") === want.join("|"), `name check: ${p.slice(0, 60)}`, `found [${got.join(", ")}]; expected [${want.join(", ")}]`);
    report(r.score === held.score, `name check leaves the score alone: ${p.slice(0, 50)}`, `score ${r.score} vs placeholders ${held.score}`);
    report(ids(r).includes(want.length ? "details" : "clean") && /does not mean the prompt is safe to use/.test(textOf(r)), `note under the score: ${p.slice(0, 50)}`, ids(r).join(","));
  }

  // A row's last list holds words that are also ordinary words there: "Mark each inconsistency."
  // Pressing "Use [NAME] instead" until no flag is left must leave none of the flagged words behind, whichever flag is on show.
  for (const [type, p, m, want, plain = []] of C.NAMES) {
    if (!want.length) continue;
    for (const last of [false, true]) {
      let a = p, b = m, r = Reader.read(type, a, b), turns = 0;
      while (r.alerts.length && turns++ < 20) { const done = Advice.masked(r, last ? r.alerts.length - 1 : 0, a, b); a = done.prompt; b = done.material; r = Reader.read(type, a, b); }
      const words = want.filter((w) => w.startsWith("name:")).flatMap((w) => w.slice(5).match(/\p{L}[\p{L}'-]*/gu) || []).filter((w) => !/^(?:client|witness|defendant|officer|mr|ms|mrs)$/i.test(w)), left = words.filter((w) => !plain.includes(w) && new RegExp(`(?<!\\p{L})${w}(?!\\p{L})`, "iu").test(a + "\n" + b));
      const leftoverInitial = /\[NAME\]\s+[A-Z]\.?(?=\s|$|[,.;:])/.test(a + "\n" + b);
      report(!r.alerts.length && !left.length && !leftoverInitial, `placeholders leave nothing behind${last ? ", last flag first" : ""}: ${p.slice(0, 50)}`, `left ${left.join(", ")}${leftoverInitial ? " initial" : ""} | ${a.slice(0, 120)} | ${b.slice(0, 80)}`);
    }
  }

  // Prompts that undo themselves, and lines close to them that do not.
  const scored = [
    ...Object.entries(C.BASES).map(([t, [p, m]]) => [t, p, m, 7, 10]),
    ...C.ADDED.map(([t, x, lo, hi]) => [t, `${C.BASES[t][0]} ${x}`, C.BASES[t][1], lo, hi, x]),
    ...C.FIRST.map(([t, x, lo, hi]) => [t, `${x} ${C.BASES[t][0]}`, C.BASES[t][1], lo, hi, x]),
    ...C.WHOLE,
  ];
  for (const [type, p, m, lo, hi, x] of scored) {
    const r = Reader.read(type, p, m), name = `${type}: ${typeof x === "string" ? x : p.slice(0, 60)}`;
    report(r.score >= lo && r.score <= hi, `score ${lo}-${hi}, ${name}`, `score ${r.score}; ${r.warns.map((w) => `${w.id}: ${w.words}`).join("; ") || "no warning"}`);
    if (hi > 5) continue;
    // The page's own fix has to clear the warning and bring the score back.
    const s = Advice.build(type, p, r, m).steps.find((y) => y.warn), q = s && s.add ? Advice.apply(type, p, s, m, {}) : p, after = Reader.read(type, q, m);
    report(s && after.score >= 7 && !after.warns.some((w) => w.id === s.warn), `the page's fix works, ${name}`, `score ${after.score} after the fix; ${after.warns.map((w) => w.id).join(",")}`);
  }

  // The material box.
  const [ask, real] = C.BASES.record;
  for (const m of C.STANDINS) {
    const r = Reader.read("record", ask, m);
    report(r.stub && r.score <= 6 && ids(r).includes("stub"), `not material: ${m.slice(0, 40)}`, `stub ${r.stub}; score ${r.score}`);
  }
  for (const m of C.MATERIAL) { const r = Reader.read("record", ask, m); report(!r.stub && !ids(r).includes("stub"), `material: ${m.slice(0, 40)}`, "treated as a stand-in"); }
  const plain = Reader.read("record", ask, real).score;
  for (const m of C.PLANTED) { const r = Reader.read("record", ask, m); report(r.plants.length > 0 && r.score === plain && ids(r).includes("plant"), `line to an AI tool: ${m.slice(0, 40)}`, `found ${r.plants.length}; score ${r.score}, not ${plain}`); }
  for (const m of C.ORDINARY) { const r = Reader.read("record", ask, m); report(!r.plants.length, `ordinary report language: ${m.slice(0, 40)}`, m.slice(...(r.plants[0] ? [r.plants[0].start, r.plants[0].end] : [0, 0]))); }

  // An empty box: the page says the material is missing, and does not say the prompt sets no limit.
  {
    const r = Reader.read("record", ask, ""), a = Advice.build("record", ask, r, ""), all = [a.sentence, ...a.steps.map((s) => `${s.h} ${s.saw} ${s.add}`)].join(" ");
    report(r.score === 6 && a.steps[0].id === "supply" && /material box is empty/.test(a.sentence) && !/Nothing limits the tool/.test(all), "empty material box", all.slice(0, 200));
    const y = Reader.read("record", ask, "", { off: {}, on: {}, said: {}, attached: true });
    report(y.score === plain, "the writer will attach the material", `score ${y.score}, not ${plain}`);
  }

  // The note under the score, and the message after copying, never let a clean check read as a clearance.
  {
    const clean = Reader.read("record", ask, real), flag = Reader.read("record", `${ask} My client is Tremaine Oduya.`, real);
    report(ids(clean).join() === "clean" && !Advice.notices(clean)[0].loud, "clean check note", ids(clean).join());
    report(ids(flag).join() === "details" && Advice.notices(flag)[0].loud, "flagged check note", ids(flag).join());
    report(/can miss them/.test(Advice.copied(clean, false)) && /Read the prompt before you paste it/.test(Advice.copied(clean, false)), "copy message, clean", Advice.copied(clean, false));
    report(/still in it/.test(Advice.copied(flag, false)), "copy message, flagged", Advice.copied(flag, false));
    const es = Reader.read("client", "Escribe una carta a mi cliente sobre la oferta del fiscal. Usa solo mis notas. Una página.", "");
    report(es.foreign && /not in English/.test(textOf(es)), "clean check note, another language", textOf(es).slice(0, 200));
    const own = "\n\nOur case: Marisol Okafor was stopped for a wide turn and waited an hour.", op = Reader.read("research", ask, OPINION), mixed = Reader.read("research", ask, OPINION + own);
    report(op.opinion && !op.alerts.length && /did not check the names in the published opinion/.test(textOf(op)), "clean check note, published opinion", flagged(op, ask, OPINION).join());
    report(flagged(mixed, ask, OPINION + own).join() === "name:Marisol Okafor", "the writer's facts after an opinion are checked", flagged(mixed, ask, OPINION + own).join());
    const short = Reader.read("record", ask, OPINION.split("\n\n").slice(3, 4).join("") + " 1 Ariz. 1; 2 Ariz. 2; 3 Ariz. 3. We affirm. We agree.");
    report(short.alerts.length > 0, "a short passage with cites is still checked", "no flag");
  }

  // A prompt built for another kind of work gets a sentence that says so.
  {
    const p = C.BASES.drafting[0], r = Reader.read("client", p, C.BASES.drafting[1]), a = Advice.build("client", p, r, C.BASES.drafting[1]);
    report(r.cap.why !== "type" || /reads like a prompt for drafting, not a client letter/.test(a.sentence), "wrong kind of task", `${r.cap.why}: ${a.sentence}`);
  }

  // The page itself: the browser is told to refuse every connection, and the boxes ask it not to keep or check the text.
  {
    const csp = (/http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html) || [])[1] || "";
    report(/default-src 'none'/.test(csp) && /connect-src 'none'/.test(csp) && /form-action 'none'/.test(csp) && !/https?:/.test(csp), "security policy refuses every connection", csp);
    for (const id of ["prompt", "material", "draft"]) { const tag = (new RegExp(`<textarea id="${id}"[^>]*>`).exec(html) || [""])[0]; report(/autocomplete="off"/.test(tag) && /spellcheck="false"/.test(tag), `text box settings: ${id}`, tag); }
    const code = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n");
    const sends = /\bfetch\s*\(|\b(?:XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts|localStorage|sessionStorage|indexedDB)\b|document\.cookie/.exec(code);
    report(/addEventListener\("pagehide"/.test(code) && /addEventListener\("beforeunload"/.test(code), "leaving empties the boxes, and the browser asks first", "a listener is missing");
    report(!sends, "no code that sends or stores", sends && sends[0]);
  }
};
