# Scoring calibration

The page scores a prompt from 1 to 10. This note records the test battery, the first run, the mismatches, and the change made to the scoring.

Run the battery with:

```
node tests/run.js
```

The runner reads `index.html`, loads the page’s own scoring code, and checks each case in `tests/prompts.json`. It also runs the stress corpus and the fuzz pass described in `docs/stress-test.md`. It does not open a network connection and does not save the prompts.

## What the battery asks

Each task type has weak prompts, middle prompts, and strong prompts. The middle cases include a long prompt that is still complete, a short prompt that is still complete, a polished prompt that never supplies the facts or the output format, and a prompt that asks the tool to decide a legal question without supplying the law.

Expected bands:

| Band | Scores | Meaning on the page |
| --- | --- | --- |
| Starting point | 1 to 3 | Too little to use |
| Getting there | 4 to 6 | The task is clear; the answer would still be hard to trust or slow to check |
| Solid | 7 or 8 | The task is clear, there is a source, and the answer can be checked |
| Strong | 9 or 10 | All of that, plus the item that matters most for that kind of work |

Each case in `tests/prompts.json` has a one-line reason.

## First run

26 of 28 scoring cases fell inside the expected band. Two did not.

| Case | Score | Expected | Why it missed |
| --- | --- | --- | --- |
| `research-below-without-opinion` | 9 | 4 to 6 | “Using only the opinion below” earned full source credit even though no opinion was pasted and the material box was empty. |
| `drafting-law-only` | 2 | 3 to 5 | The first expected band was too high. A motion that supplies cases and no facts of the stop is a starting point. The score of 2 was left as it was. The expected band was corrected to 1 to 3. |

The same first run also showed the same missing-source problem on prompts that were not yet in the battery: “Use only my notes,” “Use only the police report,” and “Using only the report below” scored 6 to 8 with nothing supplied.

## Change

A limit such as “use only the report” now counts as a full source only when the report, notes, or other material is actually present: pasted in the prompt, placed in the material box, or stated as facts in the prompt. If the writer asks for a link the writer can open, that still counts, because the check is the link.

If the document is named and limited but not supplied, the source counts for half, and the score stops at 6 until the material is there. That matches the page’s existing rule for an unfilled paste blank.

The change is meant to be explainable in the room: telling the tool to use only a report does not give the tool the report.

## Cases added after the first run

- `record-below-without-report`
- `drafting-report-named-not-pasted`
- `client-notes-named-not-pasted`

Strong cases that say a document is supplied now put that document in the material field, which is the box the page already checks.

## Second run

After the change, and after the law-only band was corrected, all 31 scoring cases passed.

## Left as it is

- A research prompt that asks for a link and a quotation, both sides, and a statement when nothing is found scored 8. It never says to drop a point the tool cannot quote, so Solid is the right band.
- A client letter that says “simple language” without notes or a named reading level scored 4. “Plain language” alone is only half credit for reading level, and the notes are missing.
- Length alone does not raise or lower the score. The long complete record prompt scored 9. The polished discovery prompt with no source and no check scored 3.
- Asking the tool whether the court will grant a motion, or which strategy to use, stays at the bottom. Those are decisions for the lawyer or the court.

## Identifier cases

The same runner checks the identifier cases in `tests/prompts.json`. After the identifier changes, all 31 scoring cases and all 31 identifier cases passed.

The checker now also flags a Social Security number written with periods, nine digits after an SSN label, and initials used with a role such as client or witness. A bare event date, a published case name, a statute cite, and names inside a pasted published opinion stay unflagged. A date counts as a date of birth only when the prompt says it is one. That keeps hearing dates from being flagged, and it means an unlabeled birth date can still be missed.

A later change separated the check from the score. Finding a possible client detail does not cap, lower, or otherwise change the score. The runner now scores each flagged prompt again with the flagged spans replaced by placeholders, and the two scores must match. When the check finds something, the page shows a warning beside the score. The warning does not treat a clean check as proof that the prompt is safe to use.

## Judgment calls for Enrico

- Half credit, and a cap of 6, for a named document that is not yet pasted. A stricter rule would score those prompts as if no source were named at all. Half credit matches how the page already treats a named document.
- The law-only motion stays at 2. The page already caps a draft that has law and no facts at 5; the rest of that short prompt earns little else.
