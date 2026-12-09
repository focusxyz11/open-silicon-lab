---
name: frontier-sweep
description: The monthly frontier sweep of Open Silicon Lab. Checks the facts past their nextCheck date, searches the seven areas of the frontier report for new results, and opens one draft pull request of fact updates and proposed innovation entries for the owner to look at. Run by the evening session on or after facts.json's nextCheck (first on 25 December 2026); runs on a lighter model.
---

# The frontier sweep

The chip frontier moves monthly (decided 1 December 2026, #702; the task is #729). `src/data/facts.json` carries `lastCheck` and `nextCheck`. On or after `nextCheck`, the evening session runs this sweep once, as a **draft pull request** the owner looks at. Nothing from it merges without the owner.

Run it on a lighter model (Sonnet; if you are the evening session on another model, give the sweep to one Sonnet helper with this file as its brief) to save tokens, and read `CLAUDE.md` first: its rules bind the sweep (industry figures live in `src/data/facts.json` with a source, a date verified and a kind; a number in a stop's words needs one in `FIGURES`; nothing is deleted unread).

## When
Read `nextCheck` in `src/data/facts.json`. If today is before it, do nothing and say so in one line in the plan. If it is on or after, run the steps below the same evening, after the plan is written and the live-site check is done, and before the small tasks.

## 1. The facts past their date
This is the one place the facts already in the file are re-checked: the monthly AI job that did it (December 2026) was taken out by the owner on 8 December 2026, since a session does it as well at no API cost.
List every fact whose `nextCheck` (a field on a fact itself, as well as the file's own) is on or before today, whatever its `status` (a new fact is dated for a first check this way), and every fact whose `verified` date is more than a month before today and whose `status` is `current`, newest figures first (the ones the lab's engines read: `src/engines/arch.js`, `src/data/inventions.js`, `src/data/hold.js` and `src/data/lattice.js` name them). For each, open its `url` and check it still says what the fact says. For a fact that changed, update `value`, `detail` and `verified`; for one that no longer holds, set `status` as the file's other facts do and keep the old text in `detail`. When a fact with its own `nextCheck` is checked, move that date forward a month with `verified`. Re-read the **kind** each time (`reported`, `peer`, `claim`, `estimate`, `projection`): a maker's own number is a `claim`; a refereed paper is `peer`; a roadmap or simulation is a `projection`. Never raise a kind without a source that earns it.

## 2. New results in the seven areas
The areas are the sections of `docs/reviews/frontier-2026-12.md` (materials and devices; wires and power delivery; memory; packaging, 3D and heat; lithography and manufacturing; new computing physics; design tools and architecture). For each area search for what appeared since `lastCheck`: a product that now ships, a lab result measured and published, a roadmap that moved, a vendor claim. Use the web search tool, a few searches per area; prefer the first source (the paper, the maker's release, a standards body, an independent test) over a news story about it, and note where only a news story exists.

For each real new result, write down: what it is, its source and date, its **evidence label** as the report's four (product, lab, projection, vendor claim) and the fact kind it maps to, and the rung it touches (atom, switch, gate, block, chip, machine, mind). A result that changes a number an engine reads goes to the owner as a *proposed innovation entry* (the shape of `INNOVATIONS` in `src/data/inventions.js`: the rung it enters, the carry numbers it changes with measured and claimed kept apart, its catch, its station and where it shows) in the PR's text, not as code.

## 3. One draft pull request
Branch `claude/sweep-<date>` from `origin/main`. Change only `src/data/facts.json` (updated facts; new facts with an `id`, `topic`, `label`, `value`, `detail`, `kind`, `source`, `status`, `url` and `verified`; and a line in `changes` with the date, a title and a summary) and, if you add a fact a stop's words quote, its `FIGURES` entry. Do not change engines, words or views. `npm test` must pass (the facts tests and the landmarks tests read the file).

Open the PR **as a draft**, titled `Frontier sweep <date>`, with: a table of updated facts (id, old value, new value, kind before and after, source), a list of new facts, the **proposed innovation entries** (one short block each: rung, what changes, measured or claimed, catch, source), what was searched and found nothing, and what could not be checked (a page that would not load). End the body as the other PRs do. Do not label it for the night; do not merge it.

## 4. Afterwards
In the same PR set `lastCheck` to today and `nextCheck` to the same day of the next month (25 December becomes 25 January), so merging the PR is what moves the schedule. Say in the plan and the evening report: the sweep ran, the PR's link, and one line on the biggest change.

## Never
Merge the PR; mark it ready for review; add a fact without a source you opened; copy a number from a search snippet without opening its page; invent a paper's reference; edit `.github/workflows/`.
