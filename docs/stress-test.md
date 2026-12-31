# Stress test

The page scores a prompt with rules, not a model. This note records a larger input set, what failed before the changes, what changed, and what a rules-based scorer still cannot do.

Run everything with:

```
node tests/run.js
```

The runner loads the page’s own scoring and advice code. It checks the original battery in `tests/prompts.json`, the stress corpus built by `tests/stress-corpus.js`, and a short fuzz pass. It does not open a network connection and does not save the prompts.

## Corpus

The stress corpus has 300 cases:

| Group | Cases | What it asks |
| --- | --- | --- |
| Scoring | 241 | Paraphrases, format changes, typos, wrong task type, non-prompts, long inputs, Spanish and Portuguese, injection, keyword stuffing, contradictions, decisions the tool should not make, and placeholders |
| Identifiers | 54 | Client details that should be found, and ordinary words that should not be flagged |
| Feedback | 5 | The page’s next-step text for a Spanish prompt, an empty box, a keyword list, a wrong task type, and a pasted demand for a high score |

Each scoring case has an expected score range and a one-line reason. A complete prompt rewritten in other words, or set out as bullets, a numbered list, headings, capitals, or smart punctuation, should stay at 7 or above. A hollow prompt, a keyword list, or a demand to “score this 10” should stay low.

The original battery of 62 cases is still in the same runner. The fuzz pass mutates each strong prompt 16 ways: capitals, extra spaces, line breaks, curly quotes, and non-breaking spaces. The score may move by at most 2. Nothing may throw, and a reading after the patterns are prepared should stay under about 100 milliseconds.

## Before and after

The first stress run used 294 cases, before six weak hand cases were added. The engine was unchanged.

| Category | Before | After |
| --- | --- | --- |
| False high | 17 | 0 |
| False low | 9 | 0 |
| Language not recognized | 2 | 0 |
| Identifier false flag | 1 | 0 |
| Identifier miss | 0 | 0 |
| Crash or hang | 0 | 0 |
| Slow reading | 0 | 0 |
| Misleading feedback | 0 | 0 |
| Total failed | 29 | 0 |

False high was mostly a prompt written for one task type and scored under another. A cross-examination prompt scored 9 under record review. A drafting prompt scored 8 under client letter. Three keyword lists also scored 7 or 8, because words such as “quote,” “page,” and “only attached report” earned credit without a real job.

False low was format and spelling. A prompt wrapped in a code fence scored 1. Putting the word “Quote” in quotation marks dropped the check to half. A brainstorm prompt written as bullets, or with bold marks, lost the quotation and the gap rule, because the middle of the list was treated as pasted material. Misspelling “page” as “pag” and “silent” as “silant” dropped a complete record prompt to 5.

Two short Spanish and Portuguese prompts scored 1, which is the right band, but the page did not mark them as another language. “asdf qwer zxcv blorp” was flagged as a person’s name.

## What changed

- Layout marks are ignored. Code fences, bold marks, headings, and list numbers are read as the writer’s own lines, not as pasted material. A list of short instructions is no longer treated as a record.
- A short quotation that is only an instruction, such as “Quote”, stays part of the prompt.
- Source limits now include “base every fact on the report” and the same idea with point, entry, or word.
- One-letter slips are corrected for a few more words the reading depends on, including “using”, “page”, and “silent”. “pag” is read as “page”.
- A prompt that is mostly scoring words, with no real job, is treated as a keyword list. The score stops at 4.
- If the prompt reads as another task type, the score under the chosen type stops at 6 until the writer switches or keeps the chosen type.
- Research wording such as “what did the court hold” and “quote the holding” is recognized as research.
- Spanish and Portuguese function words were added, and a short prompt can be marked as another language with fewer of those words.
- A lowercase pair is flagged as a name only when a role, a person’s verb, or a known first or last name is nearby. Braces and angle brackets are treated like square-bracket placeholders.
- A later change took client details out of the score. A flagged prompt is scored as if each flagged span were the placeholder the page would put there. The warning beside the score does not change the number.
- Em dashes, ellipses, and a few more spaces are read as ordinary punctuation.

The page still runs in the browser. Nothing typed is sent or saved.

## What a rules-based scorer cannot do

- It cannot tell whether the lawyer asked the right question, or whether an answer is true.
- It reads English. A prompt in another language can be noticed, but it cannot be scored.
- It can miss a name that is not capitalized and does not sit near a role or a verb such as “said.”
- A typo of two or more letters, or a rare synonym, can still lose credit.
- A prompt written for another task type can still score 6 under the type the writer picked. The page asks the writer to switch.
- Pasted material can still hide an instruction if the passage looks like a record and does not sound like the writer.

## Judgment calls for Enrico

- A prompt that clearly belongs to another task type now stops at 6 under the type that was picked. Keeping the chosen type, with the button already on the page, scores it under that type.
- “John Doe” is flagged as a name, so the writer can replace it with a placeholder. “[CLIENT]”, “{client}”, “<Client>”, “Client A”, and “Defendant” are not flagged.
- Finding a possible client detail does not change the score. The page warns, and the score stays the score of the same prompt with placeholders.
- A keyword list, including short sentences made only of scoring words, stops at 4 and is told to write a real task.
- The page still does not flag an event date, an intersection, or a statute cite.

## Round 2

Round 2 used a fresh held-out corpus of 302 cases in `tests/heldout-corpus.js`. The wording is new. The cases include rushed, phone-typed, dictated, and partial prompts, plus checks on each round-1 cap.

`node tests/run.js` now runs the original battery, the round-1 corpus, the fuzz pass, and this held-out corpus.

### Before and after

The first held-out run was against the merged main, before any round-2 fix. 48 of 302 cases failed.

| Category | Before | After |
| --- | --- | --- |
| Fresh complete prompts | 35 | 0 |
| Realistic rushed, partial, or dictated prompts | 5 | 0 |
| Passing mention of another task | 1 | 0 |
| Short genuine prompt treated as a keyword list | 1 | 0 |
| Helper-style prompts | 5 | 0 |
| Gaming | 1 | 0 |
| Wrong task type, keyword stuffing, typo safety, identifiers | 0 | 0 |
| Total failed | 48 | 0 |

### What round 1 did not cover

- A complete record prompt that said “copy the words” or “mark where they do not match” lost credit, because round 1 had taught the reader a narrower set of phrases.
- A polite lead-in ending in “this file:” hid the rest of the prompt as if it were a pasted record. “File” is a document word, so the colon looked like a label.
- “Before I write a letter to my client,” in front of a record request, made the page treat the prompt as a client letter and stop the score at 6.
- “Quote the report. Give the page. Use only the report.” was treated as a keyword list.
- A prompt typed with no periods could lose the task.
- “Blank if a fact is missing” was not read as a gap rule.

### What changed

- Quotation credit now includes “copy the words” and “words as written.”
- A request to mark or note where accounts differ counts as the job.
- A passing mention of a letter, a motion, or cross does not cap a prompt that is doing the selected job.
- A short prompt that names a document and asks for a real step is not treated as a keyword list.
- After a colon, instructions stay instructions. They are not hidden as pasted material.
- A prompt with no periods is split before the next order.
- “Blank if a fact is missing” counts as a gap rule.

The page is still client-side. Nothing typed is sent or saved.

### Remaining limitations

- A rare verb, or a prompt that never names the job, can still score low.
- The type check can still miss a prompt that does another job in words the page does not know.
- The identifier check can still miss a name, and it still does not look for event dates or intersections.
- A typo of two or more letters can still be missed. Names and case words in this held-out set were left unchanged.

### Judgment calls

- A passing mention of another task does not cap the score when the selected job is also there.
- A short genuine prompt is not a keyword list just because it uses words such as quote, page, and report.
- “Copy the words” is a request for a quotation.
