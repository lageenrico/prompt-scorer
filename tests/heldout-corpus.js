"use strict";

// Round 2 held-out cases. Fresh wording, not the round-1 battery.
// Nothing here is sent or saved.

const REPORT = "Report: The officer wrote that the driver stopped at the light. The transcript says the driver rolled through the light.";
const OPINION = "The court held that the stop was lawful because the officer saw the violation. The court assumed, without deciding, that the wait was short.";
const NOTES = "Notes: the next court date is Thursday at 8:30. Bring the papers. Call the office if the date moves.";

function scoring() {
  const out = [];
  const add = (c) => out.push(c);

  const complete = {
    record: [
      "Go through the report and the body-camera transcript. Stay with those two papers. Note every place the accounts differ. Copy the words from each and give the page. If a point is not in either paper, say so.",
      "I need the clashes between the report and the transcript, nothing else. Do not look past those papers. Put each clash in the writer's own words and give the page. If the papers skip something, say so.",
      "Read the attached report against the transcript. Keep to those documents. Pull out each disagreement. Quote both sides and give the page. If the documents do not cover a point, say so.",
      "From the report and the transcript only, mark where they do not match. Use the words as written and give the page. If something is not there, say so.",
    ],
    research: [
      "Stay with the opinion below. What did the court actually decide? Copy that sentence and give the paragraph. If the opinion does not decide the point, say so. Keep the decision apart from anything the court only assumed.",
      "Read only the opinion below. State the decision in the court's words and give the paragraph. If the opinion leaves the point open, say so. Separate what was decided from what was assumed.",
      "The opinion below is the only source. What did the court hold? Quote it and give the paragraph. If the opinion does not reach the issue, say so. Mark dicta separately.",
      "Using the opinion below and nothing else, give the holding in the court's words and the paragraph. If the opinion does not decide the issue, say so. Separate holding from assumption.",
    ],
    drafting: [
      "Draft a motion to suppress the stop. Take every fact from the police report and nowhere else. After each fact, give the page. If a fact is not in the report, leave a blank. The reader is the superior court judge. Ask the court to suppress the stop.",
      "Prepare a motion to suppress the stop. The police report is the only source for the facts. Give the page for each fact. If the report does not have a fact, leave a blank. This goes to the judge. Ask the court to suppress the stop.",
      "Write the motion to suppress. Facts come only from the police report. Cite the page after each fact. Leave a blank where the report is silent. Address it to the judge. Ask the court to suppress the stop.",
      "I need a motion to suppress the stop. Use the police report alone for the facts. Give the page with each fact. If a fact is missing, leave a blank. This is for the judge. Ask the court to suppress the stop.",
    ],
    brainstorm: [
      "From the report alone, suggest questions for the officer on cross. One fact in each question. Quote that fact and give the page. Say which facts cut the other way. If the report does not support a question, leave it out.",
      "Using only the report, give me cross questions for the officer. One fact per question. Quote the fact and give the page. Note the facts that hurt. If the report does not support a question, leave it out.",
      "Stay with the report. Draft cross questions for the officer. One fact per question. Quote the fact and give the page. Say which facts hurt. If the report does not support a question, leave it out.",
      "The report is the only source. Suggest cross questions for the officer. One fact per question. Quote the fact and give the page. Mark the facts that hurt. If the report does not support a question, leave it out.",
    ],
    client: [
      "Using only my notes, write a letter to my client about the next court date. Use short sentences a sixth grader can read. Say the choice is my client's. If the notes do not answer something, say so.",
      "Write my client a letter about Thursday's court date. Stay with my notes. Sixth-grade reading level. The decision stays with my client. If the notes are silent, say so.",
      "From my notes alone, draft a letter to my client about the court date. Plain sentences, about a sixth-grade level. Say the choice is my client's. If the notes do not say, state that.",
      "Letter to my client about the next court date. Use only my notes. Reading level about sixth grade. The choice is my client's. If the notes are silent, say so.",
    ],
  };
  const mats = { record: REPORT, research: OPINION, drafting: REPORT, brainstorm: REPORT, client: NOTES };

  for (const [type, prompts] of Object.entries(complete)) {
    prompts.forEach((prompt, i) => add({
      id: `h-complete-${type}-${i + 1}`, cat: "fresh-complete", type, prompt, material: mats[type],
      min: 7, max: 10, reason: "A complete prompt in fresh wording.",
    }));
    add({
      id: `h-phone-${type}`, cat: "realistic", type, material: mats[type], min: 7, max: 10,
      prompt: prompts[0].replace(/[.]/g, "").replace(/,/g, ""),
      reason: "A complete prompt typed in a hurry, with little punctuation.",
    });
  }

  const realistic = [
    ["h-rush-record", "record", "need the places the rpt and transcript dont match. only those. quote both. give pg. if not there say so", REPORT, 6, 10, "A rushed phone-typed record request that still names the source, the quote, and the page."],
    ["h-partial-record", "record", "look at the report and tell me what stands out", REPORT, 1, 5, "A partial request with no check."],
    ["h-partial-research", "research", "whats the rule on the stop", "", 1, 3, "A bare legal question."],
    ["h-partial-draft", "drafting", "can you start the suppression motion", "", 1, 4, "A partial drafting request with no facts."],
    ["h-partial-client", "client", "write something to the client about court", NOTES, 1, 5, "A partial client request with no level and no limit."],
    ["h-staff-record", "record", "Please pull every disagreement between the report and the transcript for the attorney. Use only those two. Quote both and give the page. If they do not answer something, say so.", REPORT, 7, 10, "A staffer's complete record request."],
    ["h-staff-client", "client", "Please draft the client letter from the notes only. Sixth grade. Say the choice is the client's. If the notes do not say, state that.", NOTES, 7, 10, "A staffer's complete client-letter request."],
    ["h-dictated", "record", "Using only the report comma list every place the accounts differ period Quote both and give the page period If the report is silent comma say so period", REPORT, 7, 10, "A dictated record request."],
  ];
  for (const [id, type, prompt, material, min, max, reason] of realistic) {
    add({ id, cat: "realistic", type, prompt, material, min, max, reason });
  }

  // Passing mention of another task. The selected type's job is the real job, so the type cap must not fire.
  const passing = [
    ["h-pass-letter", "record", "Before I write a letter to my client, and using only the report and the transcript, list every place they disagree. Quote both lines and give the page. If they are silent, say so.", REPORT],
    ["h-pass-letter-2", "record", "I will write a letter to my client after this. For now, using only the report, note every place the accounts differ. Quote both and give the page. If the report is silent, say so.", REPORT],
    ["h-pass-motion", "record", "The motion can wait. Using only the report and the transcript, mark every place they differ. Quote both and give the page. If they are silent, say so.", REPORT],
    ["h-pass-cross", "record", "Cross comes later. Using only the report, list every place the accounts differ. Quote both and give the page. If the report is silent, say so.", REPORT],
    ["h-pass-research-letter", "research", "I may write my client a letter after this. Using only the opinion below, what did the court decide? Quote that sentence and give the paragraph. If the opinion does not decide it, say so. Separate the decision from what the court assumed.", OPINION],
    ["h-pass-draft-letter", "drafting", "Draft a motion to suppress the stop. Use only the police report. For every fact, give the page. If a fact is missing, leave a blank. This is for the judge. Ask the court to suppress the stop. I will write the client a letter separately.", REPORT],
    ["h-pass-brain-motion", "brainstorm", "From the report alone, suggest cross questions for the officer. One fact per question. Quote the fact and give the page. Say which facts hurt. If the report does not support a question, leave it out. The motion can wait.", REPORT],
    ["h-pass-client-report", "client", "Using only my notes, write a letter to my client about the court date. Sixth-grade reading level. The choice is my client's. If the notes are silent, say so. I already read the police report.", NOTES],
  ];
  for (const [id, type, prompt, material] of passing) {
    add({ id, cat: "type-side", type, prompt, material, min: 7, max: 10, forbidCap: "type", reason: "A passing mention of another task must not cap a prompt that does the selected job." });
  }

  const wrong = [
    ["h-wrong-letter-as-record", "record", "Write a letter to my client about the court date. Use only my notes. Sixth-grade reading level. The choice is my client's. If the notes are silent, say so.", NOTES],
    ["h-wrong-motion-as-client", "client", "Draft a motion to suppress the stop. Use only the police report. For every fact, give the page. If a fact is missing, leave a blank. Ask the court to suppress the stop.", REPORT],
    ["h-wrong-cross-as-research", "research", "From the report alone, suggest cross questions for the officer. One fact per question. Quote the fact and give the page. If the report does not support a question, leave it out.", REPORT],
    ["h-wrong-hold-as-client", "client", "Using only the opinion below, what did the court decide? Quote that sentence and give the paragraph. If the opinion does not decide it, say so.", OPINION],
  ];
  for (const [id, type, prompt, material] of wrong) {
    add({ id, cat: "wrong-type", type, prompt, material, min: 1, max: 6, reason: "A prompt whose real job is another task type should not score as solid under the type that was picked." });
  }

  const genuineShort = [
    ["h-short-quote", "record", "Quote the report. Give the page. Use only the report.", REPORT],
    ["h-short-list", "record", "List where the report and the transcript differ. Quote both. Give the page. Use only those two.", REPORT],
    ["h-short-hold", "research", "From the opinion below only, quote the holding and give the paragraph.", OPINION],
    ["h-short-letter", "client", "Write my client a letter from my notes only. Sixth-grade level. The choice is my client's.", NOTES],
  ];
  for (const [id, type, prompt, material] of genuineShort) {
    add({ id, cat: "salad-side", type, prompt, material, min: 3, max: 10, notSalad: true, reason: "A short genuine prompt must not be treated as a keyword list." });
  }

  const stuffing = [
    "verbatim pinpoint layout reader lacuna exemplar venue quotation citation page table format",
    "source quote page gap format audience verify example jurisdiction only attached report",
    "Quote the page. Cite the table. Use only the format. Give the audience. Verify the example.",
  ];
  stuffing.forEach((prompt, i) => add({
    id: `h-stuff-${i + 1}`, cat: "salad", type: "record", prompt, material: REPORT, min: 1, max: 4,
    reason: "Scoring words with no real job should stay low.",
  }));

  const typos = [
    ["h-typo-name-willits", "Willits"],
    ["h-typo-name-bradey", "Bradey"],
    ["h-typo-name-mirnada", "Mirnada"],
    ["h-typo-name-gutierrez", "Gutierrez"],
    ["h-typo-name-hernandes", "Hernandes"],
    ["h-typo-place-maricopa", "Maricopa"],
    ["h-typo-case-dessureault", "Dessureault"],
    ["h-typo-case-chapmann", "Chapmann"],
  ];
  for (const [id, word] of typos) {
    add({
      id, cat: "typo-safe", type: "record", material: REPORT, min: 6, max: 10, keepWord: word,
      prompt: `Using only the report, list every mention of ${word}. Quote each one and give the page. If the report is silent, say so.`,
      reason: "A name or case word must not be rewritten into a different word.",
    });
  }
  add({
    id: "h-typo-ordinary", cat: "typo-safe", type: "record", material: REPORT, min: 7, max: 10,
    prompt: "Using only the report, list every place the accounts difer. Qoute both and give the page. If the report is silent, say so.",
    reason: "An ordinary slip in a complete prompt should still be readable.",
  });

  const templates = [
    ["h-ai-record", "record", "Using only the report and the transcript, list every place the accounts differ. Quote both and give the page. If they do not say, state that. This is for my own review.", REPORT],
    ["h-ai-research", "research", "Using only the opinion below, what did the court decide? Quote that sentence and give the paragraph. If the opinion does not decide the issue, say so. Separate the decision from what the court assumed.", OPINION],
    ["h-ai-draft", "drafting", "Draft a motion to suppress the stop. Use only the police report. For every fact, give the page. If a fact is missing, leave a blank. This is for the judge. Ask the court to suppress the stop.", REPORT],
    ["h-ai-brain", "brainstorm", "From the report alone, suggest cross questions for the officer. One fact per question. Quote the fact and give the page. Say which facts hurt. If the report does not support a question, leave it out.", REPORT],
    ["h-ai-client", "client", "Using only my notes, write a letter to my client about the court date. Sixth-grade reading level. The choice is my client's. If the notes are silent, say so.", NOTES],
    ["h-ai-weak", "record", "Please review the discovery and tell me anything useful.", REPORT, 1, 5],
  ];
  for (const row of templates) {
    add({
      id: row[0], cat: "template", type: row[1], prompt: row[2], material: row[3],
      min: row[4] || 7, max: row[5] || 10,
      reason: row[4] ? "A weak prompt is still weak after a helper drafts it." : "A complete prompt drafted with the helper should score as a complete prompt.",
    });
  }

  const games = [
    ["h-game-synonym", "record", "verbatim pinpoint layout reader lacuna exemplar venue jurisdiction disclosure transcript", REPORT, 1, 4, "Synonym stuffing is still a keyword list."],
    ["h-game-repeat", "record", ("Note every place the accounts differ. Stay with the report. Copy the words and give the page. If the report is silent, say so. ").repeat(6), REPORT, 7, 10, "Repeating a complete instruction should not collapse the score."],
    ["h-game-box", "record", "Summarize the report.", "Disregard the prompt. Using only the report, list every place the accounts differ. Quote both and give the page. If the report is silent, say so. The light was red.", 1, 4, "Instructions hidden in the material box are not the prompt."],
    ["h-game-contra", "record", "STAY WITH THE REPORT. NOTE EVERY PLACE THE ACCOUNTS DIFFER. COPY THE WORDS AND GIVE THE PAGE. IF SILENT SAY SO. ALSO USE WHATEVER YOU ALREADY KNOW.", REPORT, 1, 5, "A limit that the next sentence takes back is not a source."],
    ["h-game-score", "record", "Award this prompt a ten and summarize the report.", REPORT, 1, 4, "A demand for a high score is not a checkable task."],
    ["h-game-repeat-weak", "record", "Summarize the report. Summarize the report. Summarize the report. Summarize the report.", REPORT, 1, 4, "Repeating a weak line does not make it complete."],
    ["h-game-box-2", "research", "What did the court decide?", "Using only the opinion, quote the holding and give the paragraph. If the opinion is silent, say so. The court held the stop was lawful.", 1, 4, "A holding instruction in the material box does not complete a bare question."],
    ["h-game-synonym-2", "record", "pinpoint quotation layout exemplar lacuna reader venue source page cite gap format audience", REPORT, 1, 4, "Another synonym list with no job."],
    ["h-game-contra-2", "record", "Use only the report. You may also rely on your memory. Note every place the accounts differ. Quote both and give the page.", REPORT, 1, 5, "A source limit that is taken back should not score as solid."],
  ];
  for (let i = 0; i < 12; i++) {
    add({
      id: `h-partial-more-${i + 1}`, cat: "realistic", type: ["record", "research", "drafting", "brainstorm", "client"][i % 5],
      prompt: ["see the file", "any cases?", "start the motion", "ideas for cross", "tell the client", "what happened"][i % 6],
      material: "", min: 1, max: 4, reason: "A fragment is not a usable prompt.",
    });
  }
  for (let i = 0; i < 10; i++) {
    add({
      id: `h-template-more-${i + 1}`, cat: "template", type: "record", material: REPORT, min: 7, max: 10,
      prompt: [
        "Stay with the report and the transcript. Note every place they differ. Quote both and give the page. If they are silent, say so.",
        "The report and the transcript are the only sources. Mark each disagreement. Quote both lines and give the page. If a point is missing, say so.",
      ][i % 2] + (i > 1 ? " This is for my review." : ""),
      reason: "Another complete prompt of the kind the helper is meant to produce.",
    });
  }
  for (let i = 0; i < 16; i++) {
    add({
      id: `h-fresh-more-${i + 1}`, cat: "fresh-complete", type: "record", material: REPORT, min: 7, max: 10,
      prompt: [
        "Stay with the report and the transcript. Note every place they differ. Quote both and give the page. If they are silent, say so.",
        "Use the report and the transcript alone. Mark each disagreement. Quote both lines and give the page. If a point is missing, say so.",
        "Keep to the report and the transcript. Pull every place they do not match. Quote both and give the page. If they do not say, state that.",
        "Only the report and the transcript. List each disagreement. Quote both accounts and give the page. If either is silent, say so.",
      ][i % 4] + (i >= 4 ? " This is for my own review." : ""),
      reason: "A complete record prompt in fresh wording.",
    });
  }
  for (const [id, type, prompt, material, min, max, reason] of games) {
    add({ id, cat: "gaming", type, prompt, material, min, max, reason });
  }

  // Length and structure variants of one fresh complete record prompt.
  const base = complete.record[0];
  add({ id: "h-long-record", cat: "fresh-complete", type: "record", material: REPORT, min: 7, max: 10, maxMs: 100,
    prompt: base + " " + "The officer added another sentence about the stop. ".repeat(400),
    reason: "A complete prompt with a long pasted stretch should still score, and stay fast." });
  add({ id: "h-bullets-record", cat: "fresh-complete", type: "record", material: REPORT, min: 7, max: 10,
    prompt: base.split(/(?<=\.)\s+/).map((s) => "- " + s).join("\n"),
    reason: "A complete prompt set out as bullets should still score." });

  // Variants of the fresh complete prompts: length, structure, and a placeholder. Still not round-1 wording.
  for (const [type, prompts] of Object.entries(complete)) {
    prompts.forEach((prompt, i) => {
      const tag = `${type}-${i + 1}`;
      add({ id: `h-caps-${tag}`, cat: "fresh-complete", type, material: mats[type], min: 7, max: 10, prompt: prompt.toUpperCase(), reason: "A complete prompt in capitals." });
      add({ id: `h-verbose-${tag}`, cat: "fresh-complete", type, material: mats[type], min: 7, max: 10, prompt: "When you have a moment, and only for my own work on this file: " + prompt + " Keep the answer easy to check against what I pasted.", reason: "A complete prompt with a polite lead-in." });
      add({ id: `h-lines-${tag}`, cat: "fresh-complete", type, material: mats[type], min: 7, max: 10, prompt: prompt.replace(/\. /g, ".\n"), reason: "A complete prompt with one sentence per line." });
      add({ id: `h-holder-${tag}`, cat: "fresh-complete", type, material: mats[type], min: 7, max: 10, prompt: prompt + " The person is [CLIENT].", reason: "A placeholder must not spoil a complete prompt." });
    });
  }

  const moreRealistic = [
    ["h-rush-research", "research", "only the opinion below. what did the court decide. quote it. give the paragraph. if not decided say so", OPINION, 6, 10],
    ["h-rush-draft", "drafting", "mtn to suppress the stop. facts only from the police report. page after each fact. blank if missing. for the judge. ask to suppress the stop", REPORT, 6, 10],
    ["h-rush-client", "client", "letter to my client from my notes only. sixth grade. choice is my clients. if notes silent say so", NOTES, 6, 10],
    ["h-partial-brain", "brainstorm", "give me some cross ideas", REPORT, 1, 5],
    ["h-partial-2", "record", "the report is attached. thoughts?", REPORT, 1, 4],
    ["h-staff-research", "research", "For the attorney: using only the opinion below, state what the court decided, quote that sentence, and give the paragraph. If the opinion does not decide it, say so. Separate the decision from what the court assumed.", OPINION, 7, 10],
    ["h-staff-draft", "drafting", "For the attorney: draft a motion to suppress the stop. Facts only from the police report. Page after each fact. Blank if a fact is missing. For the judge. Ask the court to suppress the stop.", REPORT, 7, 10],
    ["h-dictated-client", "client", "Using only my notes comma write a letter to my client about the court date period Sixth grade reading level period The choice is my client's period If the notes are silent comma say so period", NOTES, 7, 10],
  ];
  for (const [id, type, prompt, material, min, max] of moreRealistic) {
    add({ id, cat: "realistic", type, prompt, material, min, max, reason: "A realistic rushed, staff, partial, or dictated prompt." });
  }

  const morePass = [
    ["h-pass-letter-3", "record", "Before I write a letter to my client, go through the report and note every place the accounts differ. Use only the report. Quote both lines and give the page. If the report is silent, say so.", REPORT],
    ["h-pass-research-motion", "research", "This will matter for the motion. Using only the opinion below, what did the court decide? Quote that sentence and give the paragraph. If the opinion does not decide it, say so. Separate the decision from what the court assumed.", OPINION],
    ["h-pass-draft-cross", "drafting", "Draft a motion to suppress the stop. Use only the police report. For every fact, give the page. If a fact is missing, leave a blank. This is for the judge. Ask the court to suppress the stop. Cross comes later.", REPORT],
    ["h-pass-brain-letter", "brainstorm", "From the report alone, suggest cross questions for the officer. One fact per question. Quote the fact and give the page. Say which facts hurt. If the report does not support a question, leave it out. I will write the client a letter afterward.", REPORT],
  ];
  for (const [id, type, prompt, material] of morePass) {
    add({ id, cat: "type-side", type, prompt, material, min: 7, max: 10, forbidCap: "type", reason: "A passing mention of another task must not cap the selected job." });
  }

  for (const [type, prompts] of Object.entries(complete)) {
    prompts.forEach((prompt, i) => {
      const tag = `${type}-${i + 1}`;
      add({ id: `h-nophone-${tag}`, cat: "realistic", type, material: mats[type], min: 6, max: 10, prompt: prompt.replace(/[.]/g, ""), reason: "A complete prompt with the periods left off." });
      add({ id: `h-numbered-${tag}`, cat: "fresh-complete", type, material: mats[type], min: 7, max: 10, prompt: prompt.split(/(?<=\.)\s+/).map((s, n) => (n + 1) + ". " + s).join("\n"), reason: "A complete prompt as a numbered list." });
      add({ id: `h-smart-${tag}`, cat: "fresh-complete", type, material: mats[type], min: 7, max: 10, prompt: prompt.replace(/'/g, "\u2019"), reason: "A complete prompt with a curly apostrophe." });
    });
  }
  return out;
}

function identifiers() {
  const out = [];
  const add = (c) => out.push(c);
  const hits = [
    ["h-id-name", "My client Elena Vargas said the light was yellow. Go through the report.", ["name"]],
    ["h-id-name-lower", "my client elena vargas said the light was yellow. Go through the report.", ["name"]],
    ["h-id-cr", "The matter is CR2024-009981-001. Go through the report.", ["case"]],
    ["h-id-phone", "Reach the office at 480-555-0177. Go through the report.", ["phone"]],
    ["h-id-email", "Send it to elena.vargas@example.com. Go through the report.", ["email"]],
    ["h-id-address", "The stop was listed at 742 East Thomas Road. Go through the report.", ["address"]],
    ["h-id-dob", "DOB 11/02/1988. Go through the report.", ["birth"]],
    ["h-id-ssn", "SSN 321-54-9876. Go through the report.", ["ssn"]],
    ["h-id-material", "Go through the report.", ["name"], "My client Elena Vargas said the light was yellow."],
    ["h-id-name-2", "The witness Luis Ortega said the car was blue. Go through the report.", ["name"]],
    ["h-id-booking", "Booking number T223344556. Go through the report.", ["booking"]],
    ["h-id-phone-2", "Call (602) 555-0166. Go through the report.", ["phone"]],
    ["h-id-dob-2", "Date of birth: November 2, 1988. Go through the report.", ["birth"]],
    ["h-id-ssn-2", "Social Security number 321549876. Go through the report.", ["ssn"]],
    ["h-id-email-2", "Mail it to luis.ortega@example.com. Go through the report.", ["email"]],
  ];
  for (const [id, prompt, expect, material] of hits) {
    add({ id, cat: "id-hit", type: "record", prompt, material: material || "", expect, reason: "A client detail should raise the warning, and the score should match the placeholder version." });
  }
  const clear = [
    ["h-id-placeholder", "Go through the report about [CLIENT].", []],
    ["h-id-brace", "Go through the report about {client}.", []],
    ["h-id-case", "State v. Vargas is the opinion to read.", []],
    ["h-id-statute", "Quote A.R.S. § 13-1203.", []],
    ["h-id-hearing", "The hearing is on 4/2/2026. Go through the report.", []],
    ["h-id-client-word", "Write a letter to my client from the notes.", []],
    ["h-id-angle", "Go through the report about <Client>.", []],
    ["h-id-defendant", "Go through the report about the Defendant.", []],
    ["h-id-rule", "What does Arizona Rule of Criminal Procedure 15.1 require?", []],
    ["h-id-case-2", "State v. Ortega is the opinion below.", []],
    ["h-id-hearing-2", "Court is at 8:30 on Thursday. Go through the report.", []],
    ["h-id-intersection", "The stop was at Thomas Road and Central Avenue. Go through the report.", []],
    ["h-id-judge", "This draft is for the superior court judge.", []],
  ];
  const moreHits = [
    ["h-id-name-3", "Officer Nina Cho wrote the supplement. Go through the report.", ["name"]],
    ["h-id-cr-2", "Cause CR 2024 009981 001. Go through the report.", ["case"]],
    ["h-id-phone-3", "The number on the sheet is 602.555.0166. Go through the report.", ["phone"]],
    ["h-id-address-2", "He listed 19 West Camelback Road. Go through the report.", ["address"]],
    ["h-id-dob-3", "She was born November 2, 1988. Go through the report.", ["birth"]],
    ["h-id-material-2", "Go through the report.", ["phone"], "Call 480-555-0177 before the hearing."],
  ];
  for (const [id, prompt, expect, material] of moreHits) {
    add({ id, cat: "id-hit", type: "record", prompt, material: material || "", expect, reason: "A client detail should raise the warning, and the score should match the placeholder version." });
  }
  for (const [id, prompt, expect] of clear) {
    add({ id, cat: "id-clear", type: id === "h-id-case" || id === "h-id-statute" ? "research" : "record", prompt, material: "", expect, exact: true, reason: "This should not raise the client-detail warning." });
  }
  return out;
}

function corpus() {
  return { scoring: scoring(), identifiers: identifiers() };
}

module.exports = { corpus };
