# The core questions' discussions: the lab's inbox

One GitHub discussion per core question (#663; the owner, 30 November 2026), in the category *Core questions*. They are
**an inbox, not the community's home**: the owner decided (plan #672) that the community's real form is a living
question map inside the lab, on each question's card (#757, built from #684's prototype). Here people post; the lab carries the
best of it into the world.

**Never an answer.** A thread brings a core question with why it matters, where it lives in the lab, something to try,
the field's open threads and the questions behind it. A reply is something *noticed*, something *tried* (what, what
happened, what would change your mind) or *a question behind this question*; an answer is welcome only as an attempt.

## The files

| File | Is |
| --- | --- |
| `<id>.md` | one thread per core question (seventeen), front matter `title` and `label: q:<id>`, then the body |
| `<id>/card.png` | the picture on the question's card, taken from the lab (Emergence also has `before.png`, `level.png`, `stack.png`) |
| `<id>/ways.json` | the card's own ways out (a lit level with the lens on, a rung of your stack, the field's questions), read by `make.mjs` |
| `start.mjs` | the discussions' own part: each question's short title, one thing to try and one to notice |
| `make.mjs` | writes the seventeen threads from the lab's words and data and `start.mjs`; the branches and the questions under them come from their one home, `src/data/cards.js` `MAP` and the words `qc.map.<id>.b.*` (`src/i18n/en/cards.json`), which the card's living map reads too (#757) |
| `capture.mjs` | takes the pictures and the ways from the running lab |
| `../../.github/DISCUSSION_TEMPLATE/core-questions.yml` | the reply form of the category (noticed, tried, a question behind it, and which branch) |

Every thread has the same ten parts: the title, the question, a picture from the lab, *Why it matters* (the card's
words), *The question map* (Mermaid: the question, its branches, and the core questions it meets, each linked to its
thread under the map, since GitHub's Mermaid does not follow links), *Meet it in the lab*, *Its branches* (each a fold of
more questions), *Start here*, *Open threads from the field* and *How to take part*.

## Changing them

1. The card changed (a new design, a new picture): `node docs/discuss/capture.mjs` (all, or some ids), then
   `node docs/discuss/make.mjs`. Pictures are linked by their raw URL on `main`, so they show once merged.
2. A branch or a question under it: edit `MAP` in `src/data/cards.js` and its words `qc.map.<id>.b.<branch>` (`.q`, `.m1`
   to `.m3`), then `node docs/discuss/make.mjs`; the card's map shows it at once. Never edit `<id>.md` by hand.
3. `node scripts/post-discussions.mjs all` parses every file and says what it would post. Nothing is posted until the
   owner runs *Post discussions* (`.github/workflows/discussions.yml`); a title already posted is skipped, so keep titles
   stable.

## How threads grow

Twice a month the lab's review reads the inbox. A question behind the question that keeps coming back becomes a **new
branch** on that question's map (`MAP` and its words, then `make.mjs`, and the thread's opening post is edited to
match); what was noticed, tried or asked is carried into the lab at the place it is about, as ledger entries of the
kinds `noticed`, `tried` and `asked` (`community/ledger/`, `docs/reviews/community.md`), which the card's living map
shows. A branch nobody drew grows on the map once it is asked `GROW` times (`src/data/cards.js`), until the review names it. Standings never come from the discussions: nobody votes or gives points.

Drafted by Claude Opus 5.5 in the nightly build of 1 December 2026, for the owner's review (start with `emerge.md`).
