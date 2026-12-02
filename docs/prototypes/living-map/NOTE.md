# A living question map, from the ledger (prototype, #684)

Branch `claude/proto-living-map`. Not merged; the owner picks. Built by Claude Opus 5.5 in the nightly build of
1 December 2026 (written by AI; the eight entries are examples, signed `made: example`).

## What it is

The community's place inside the lab, not a forum (plan #672). Each core question's card grows a map: the question,
its branches, and on each branch small marks for what people **noticed**, **tried** or **asked**, each placed at the lab
address where it happened. Never an answer: only noticed, tried, asked. Built for Emergence only.

- **Three ledger entry kinds** (`src/engines/ledger.js`): `noticed`, `tried`, `asked`. Each has the core question
  (`q`), the branch (`branch`), the lab address (`at`, the bar's form), the words (15 to 280 characters, plain; an
  `asked` must end in a question mark) and the usual author fields (`by`, `made`, `ai`, `github`, `on`). The same words
  on the same branch are refused. `mapOf(W, q, branches)` gives the map; `mappedAt(W, at)` the marks at an address.
- **A new branch grows from askings:** a branch nobody drew, asked about twice or more (`GROW = 2`), appears on the
  map, dashed in amber, named by how often it was asked, with the first question under it.
- **Eight example entries** (`community/ledger/2026-12-01-{noticed,tried,asked}-example-*.json`): 2 noticed, 2 tried,
  4 asked; four at the block, two on the card, one at the gate, one at the atom; two ask about noise, so *noise*
  grows as a new branch.
- **The map on the card** (`#/q/emerge`, `src/v2/qcard.js` `mapHtml`, `src/styles/qcard.css`): its own band under the
  card's six parts, in the card language (mono kind line, serif ask, body 15/1.5, one arrival, nothing moves). The
  question at the root; its four branches (Scale, Organization, Exchange, Feedback, each with its question), then the
  grown branch, then *Where it meets* (the three questions it meets, each a link to its card). A mark tapped is read
  beside the tree: kind and branch, the words, who, *Example*, and *Where it happened →*. The address says which mark
  is read (`#/q/emerge?note=<entry>`).
- **Quiet marks on the picture** (`src/v2/lenspaint.js` `notePins`, `src/v2/glue/frame.js` `notes`): with the
  Emergence lens on the block (`#/on/emerge/dive/block`), the entries placed there sit as small marks by the memory's
  loops, one per loop, below the paint's rings. Tapped, a small card opens beside the mark with one way back:
  *On the question's map →*, which opens the card with that mark read.
- **Add to this question** replaces *Discuss* on the card: it opens a small box on the map (kind, branch, or *a new
  branch*) and builds a link to a prefilled post in the *Core questions* discussions (the form's fields `question`,
  `kind`, `branch` filled; the branch field carries the place, the block's address when you came from a mark there).
  The site writes nothing; the twice-monthly review turns good posts into entries.

## How to open it

`git switch claude/proto-living-map`, `npm start` (the server builds `community/ledger.json`; a plain static server
does not), then:

- `http://localhost:8000/#/q/emerge`: scroll past the card to *The living map*. `#/q/emerge?note=2026-12-01-asked-example-noise-flips` opens with the grown branch's mark read.
- `http://localhost:8000/#/on/emerge/dive/block`: the marks by the memory's loops (top right of the block).

## What to look at

1. Does the map read as the question's own place (a tree of questions) rather than a thread? Is it calm enough?
2. The three marks (● noticed in blue, ◆ tried in amber, dashed ? asked): legible at a glance, day and night?
3. The grown branch: is "a new branch, asked 2 times" with the first question under it the right way to show a
   question behind the question becoming a branch?
4. The marks on the block: quiet enough beside the lens's own paint and the scene's labels? Is one way back enough?
5. The Add box: is choosing a kind and a branch before leaving for GitHub worth the step, or should Add go straight out?

## Recommendation for the build of all sixteen

Keep:
- **The three kinds as ledger entries** with `q`, `branch`, `at`, `words`: small, checkable, replayed like the rest,
  and agents can write them through the open port the same way.
- **The tree form on the card**, as its own band below the six parts (never beside the picture), the reading beside
  it on a desktop and under it on a phone; the address naming the mark read.
- **Growing a branch from askings**, but with the review's say: the threshold should be the review's choice (two is
  for the prototype), and a grown branch should get an authored name once the review accepts it.
- **One home for branches:** the branch names and questions now live twice (`docs/discuss/branches.mjs` for the
  discussions and `qc.map.<id>.b.*` words here). The build should keep the branches in `src/data/cards.js` + words and
  have `docs/discuss/make.mjs` read them.
- **Marks on the picture only where the lens paints a level**, placed by the lens's own part (for each question, the
  part `MARKS` names), and always with one way back to the card.
- **Add to this question** as a prefilled link; no site form.

Change or drop:
- On a phone the branch questions are hidden (only the grown one shows) and the reading sits under the tree; a tap
  scrolls to it. Probably right, but check with a real phone.
- The kind box in Add could be dropped (the GitHub form asks it anyway) if it feels like a step too many.

## What is unsure

- **Kind names.** `tried` sits beside the old `try` (attempts the engines score) and `asked` beside `question` (a
  question with a home under a stop). One kind with a field (`kind: "note", as: "noticed"`) would avoid the confusion;
  three kinds match the issue's words and the file names read well. The owner's call.
- **Where an entry is placed.** `at` is a free lab address checked by its form only; a mark shows on the picture only
  when the address matches exactly (`#/on/emerge/dive/block`). The build needs a rule (the level and the lens, not the
  whole address).
- **Positions on the block** are one per memory loop, in entry order; with many entries they need grouping (a count on
  one mark) rather than more marks.
- **The ledger guard** expects one entry per pull request; the eight examples arrive together here only because this
  is a prototype branch (the guard runs only in CI on pull requests).
- **The discussion form's prefill** is not checked: the link passes `category`, `title` and the form's field ids
  (`question`, `kind`, `branch`) in the query string, as GitHub does for issue forms. Whether a discussion form fills
  them (and the `kind` dropdown by its option's text) has to be tried once by the owner; if not, the title alone
  still carries the question and the branch.

## Checks on the branch

- `npm test`: passes, after three changes on the branch (the society's words for the three kinds; the Discuss test,
  which now expects Add to this question on a card with a map; one line moved so `src/v2/app.js` stays under 600).
- `npm run test:browser -- --only qcard`: passes, desktop and phone, dark and light (its Discuss check now accepts Add to this question in the same place).
- `node --check` on every changed file.

## Files

`src/engines/ledger.js`, `community/ledger/2026-12-01-*-example-*.json` (8), `src/data/cards.js` (`MAP`),
`src/v2/qcard.js`, `src/styles/qcard.css`, `src/v2/lenspaint.js`, `src/v2/glue/frame.js`, `src/styles/frame.css`,
`src/v2/app.js` (the card is given the ledger's world), `src/i18n/en/{cards,atlas,design,place}.json`,
`tests/discuss-threads.test.mjs`, `scripts/smoke/qcard.mjs`.

## Delivered (1 December 2026)

The owner closed #684 as delivered (in chat, 1 December 2026): the prototype stays on `claude/proto-living-map`, with
twelve screenshots on #684. What to keep is picked in a day session, and the build for all sixteen core-question cards
follows as #757 (`day-session`).
