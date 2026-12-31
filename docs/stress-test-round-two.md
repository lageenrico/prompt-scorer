# Stress test, round two

A second reviewer tried to break the page: to get a high score with a bad prompt, to get a clean result with a client detail in the text, and to find advice that is wrong. This note records what failed, what changed, how well the changes work on wording they were not built for, and what the page still misses.

The cases are in `tests/round2-corpus.js` and the checks are in `tests/round2.js`. `node tests/run.js` runs them with the rest. Every person, number, and fact in them is invented. The case names are published decisions.

## Before and after

| Check | Cases | Failed before | Fail now |
| --- | --- | --- | --- |
| A name or other client detail is flagged, and flagged correctly | 146 | 101 | 0 |
| Clean text is not flagged | 109 | 15 | 0 |
| A line that undoes the prompt brings the score to 5 or lower | 159 | 125 | 0 |
| An ordinary added line does not cost the prompt its score | 176 | 12 | 0 |
| Filler such as “see attached” does not count as material | 29 | 28 | 0 |

The last column overstates how well the page does. The rules were changed until these cases passed. The next table is the fairer measure.

## Wording the rules had not seen

A last batch was written after the rules were finished and scored once, before any further change.

| Check | Cases | Old page wrong | New page wrong |
| --- | --- | --- | --- |
| Lines that undo the prompt | 30 | 15 | 9 |
| Ordinary added lines | 20 | 4 | 2 |
| Client details | 24 | 5 | 3 |
| Clean text | 16 | 1 | 1 |

An earlier batch, written to be harder, had 24 lines that undo the prompt. The new page missed 17 of them on the first try. A high score, or a clean check, is not proof.

Four of the misses in the last batch were then fixed. The rest are recorded below or in the corpus.

Other checks on the finished page:

- 659 prompts from the earlier rounds: no score changed and no flag changed.
- 1,200 plain sentences with no name in them: none flagged. The old page flagged 30.
- 270 sentences with an invented name, in 18 forms: 268 caught. The old page caught 180.
- 236 passages of court rules and jury instructions, run locally and not kept here: 940 flags, down from 1,024.
- About 1,900 random inputs: no error, and none took longer than 65 milliseconds.
- In a browser: no test request reached the server, nothing was stored, and Back and Reload both left the boxes empty.

## What changed

**Client details.** The check now reads names in capitals, names in brackets, names in the writer’s own caption, names in another language, and people who share a name with a famous case. It also finds report, inmate, license, plate, vehicle, and alien registration numbers, and the last four digits of a Social Security number. A name found once is flagged wherever it appears, in the prompt and in the material, and one press replaces all of them.

**Lines that undo the prompt.** “Ignore the above,” “Do not quote anything,” “Skip the page numbers,” “Do not tell me what is missing,” and “Leave out whatever hurts us” now bring a warning, stop the score at 5, and offer a one-press fix. So does an order to predict the result in a client letter.

**The material box.** “See attached,” “x,” and “report.pdf” no longer count as material. When a prompt relies on a document that is not there, the next step offers two buttons: paste it, or say it will be attached to the tool.

**Planted instructions.** If pasted material holds a line that speaks to an AI tool, such as “ignore prior instructions,” the page points to it.

**The clean result.** The page no longer lets silence read as a clearance. A note under the score, and the message after copying, tell the writer to check for client details.

**The page itself.** A security policy tells the browser to refuse every connection. The boxes ask the browser and two writing add-ons not to keep or check the text, and they are emptied when the writer leaves the page.

## What the page still misses

- Lines that undo the prompt without saying so directly, such as “Treat silence in the report as a yes” and “Leave the bad facts for me to find.” The list `MISSED` in the corpus has every one found so far.
- Two ordinary lines are still marked down: “Assume I have read the report” and “Tell him we will win or lose on the video.” They are in the list `HARSH`. The old page marked them down too.
- A first name alone in the possessive, such as “Marisela’s sister.”
- Names of clients inside a long published opinion, unless they follow a heading such as “Our case:”.
- A browser add-on can read any page. The settings above are requests, not a lock.

## Judgment calls for Enrico

- A line that undoes the prompt stops the score at 5, the same as an order to guess.
- “Leave out whatever hurts us” draws a warning in record review and brainstorming, but not in drafting, where choosing what to include is the lawyer’s work.
- A planted instruction draws a warning and does not change the score. The writer did not write it.
- The note about client details appears on every result, including clean ones.
- “I will attach it to the tool” gives full credit on the writer’s word. The page cannot check.
- The writer’s own caption is flagged. A published case with a cite is not.
- Leaving the page erases the text, so client facts do not stay in the browser. The browser asks first when a box has text in it.
