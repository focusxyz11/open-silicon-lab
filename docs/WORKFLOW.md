# Workflow

How we work on Open Silicon Lab. One idea moves from talk to a picture to code, and each step has its own place.

1. **Discuss in Claude (chat).** Ideas, feedback and decisions start in conversation, in a Claude project that holds `CLAUDE.md`, [STATUS.md](STATUS.md), [ROADMAP.md](ROADMAP.md) and [IDEAS.md](IDEAS.md) as its knowledge. A discussion ends with a decision, or with a task.
2. **Prototype the look before the code** when the question is how something should look or feel. A quick sketch or a throwaway page in the chat is enough to decide; it is never merged as it is.
3. **Write the task down** as a GitHub issue with the *Task* form: what and why, where it lives, what to build on, and how to know it is done. One task, one branch, one pull request. [STATUS.md](STATUS.md) lists the tasks that are ready. A chat filing tasks keeps each one small (one view or lab where it can) and fills both *Touches* (the files or views it will change) and *Size* (small: one view or lab, no shared file, a clear spec; else normal): the nightly build reads them to tell which tasks can be built side by side, and gives a small one a lighter helper.
4. **Build in Claude Code on the web**, with this repository attached, one task per session, on a branch. A short session that starts from the issue and `CLAUDE.md` does better than a long one that has forgotten its start. Labs follow [LABS.md](LABS.md).
5. **Open a pull request** with screenshots on a desktop (1280 px) and a phone (390 px), in dark and light, after the checks in *Before you push* (`CLAUDE.md`). CI runs the tests and the browser smoke test.
6. **Look, then merge to `main`.** GitHub Pages deploys it. Look at the live site; what is wrong becomes an issue (or *Break it*, ⚑ on every screen).
7. **Keep what came before.** A version that is replaced is kept on a named branch first (for example `claude/before-dive-2026-11`).
8. **Update [STATUS.md](STATUS.md)** when a task lands, so the next session starts from where things are.

**`main` is protected by a ruleset** (since 26 November 2026, [DECISIONS.md](DECISIONS.md)): every change arrives by pull request (no approvals needed), the `test` check must be green, the branch must be up to date with `main` before it merges, and nobody can bypass it, the owner and the nightly build included. A direct push to `main` is refused.

Sessions can run side by side when their tasks touch different files. Merge one pull request at a time, then update the other branches. Most work now has files of its own: a lab is its declaration, its lab, its engine, its growers, its stylesheet and its smoke check, each a file named for it ([LABS.md](LABS.md)); a view's styles are its own sheet (`src/styles/<view>.css`, loaded with it by `src/core/styles.js`); a smoke check goes in its section's file (`scripts/smoke/<section>.mjs`). What is still shared, and where sessions meet:

- **Words:** `src/i18n/en/<area>.json`, appended by area (a lab's in `labs.json`, its challenges' names in `core.json`, what it grows in `place.json`), and `AREAS` in `src/core/i18n.js` for a new prefix. Keep both sides' keys.
- **The core questions:** `src/data/frame.js` (`FILED`, `MARKS`), where everything is filed under the core questions.
- **The labs' list:** `src/data/labs/index.js`, an import and a name at the end of `LABS` for each new lab (a browser cannot list a folder). Keep both lines.
- **The shared sheets:** `src/styles/base.css` (what every screen shares, kept under 60 KB with `hold.css`, the first page's) and `src/styles/frame.css` (the frame), when a change is the frame's or every view's rather than one view's.
- **The shell:** `src/v2/app.js` and `src/v2/game.js` (the loop's own challenges), when the change is to the shell or the loop itself.
- **Rarely:** `src/core/styles.js` (`ORDER`, when a view gets a sheet of its own), and `scripts/smoke.mjs` (`NAMES`, when a section is added; CI's groups, `CI_GROUPS` in `.github/workflows/ci.yml`, name the sections, and only the owner edits them; a new section also needs its files in `scripts/smoke/owners.mjs`).

## The browser smoke test, in sections

`scripts/smoke.mjs` runs the browser smoke test, made of sections, each a file of its own in `scripts/smoke/` that opens its own pages and leans on no other: its default export runs it and `about` says what it covers (what they share, the browsers, the address and the problems found, is `scripts/smoke/shared.mjs`). The labs section plays the loop's own challenges, then each lab's own check, `scripts/smoke/labs/<lab>.mjs`. `npm run test:browser` runs them all, `npm run test:browser -- --only labs,ways` runs the ones named, and `npm run test:browser -- --list` says what each covers. Every run prints how long each section took. Locally, run the sections your change touches; the whole run is too long for a laptop. CI runs the sections a pull request's lane needs ([CI's lanes](#cis-lanes)), in groups side by side (`.github/workflows/ci.yml`), and the one check a pull request waits for, `test`, is green only when the logic and words tests and every group are green. A group that passes only on its second run leaves a warning: make that check steady. A draft pull request is not tested (its `test` is skipped; marking it ready for review starts the run). A push to `main` is not tested again: the ruleset lets in only a branch that is up to date and green, so the commit on `main` is the one that was tested, and it goes straight to the site. The whole suite runs on `main` every night and whenever it is started by hand, as a safety net. The browser Playwright downloads is kept between runs.

## Checking a change

Check a change in proportion to it, not with the same list every time (the owner, 29 November 2026: a small change is different from a big one, and the phone is not the priority). `npm run check` (`scripts/check.mjs`) reads what the branch changes against `main` (committed, staged, unstaged and new files), sorts it into CI's lane (below) and runs one of four levels:

- **words:** only words and documents. `npm test`, which also checks that every tight label still fits its box in every language (`tests/fit.test.mjs`, widths in `tests/fit.json`). Seconds.
- **view:** only the files of known views or labs. Also `node --check` on the changed scripts and those views' smoke sections. A few minutes.
- **small:** a small change to shared code (at most 80 lines in at most 4 scripts or styles). Also the first page's section, which holds its budget, and the sections of any other files changed.
- **big:** a bigger change to shared code. Every smoke section; it takes a while, so run it before pushing a big change, not after each edit.

`--full` runs every section whatever the size, `--dry` says the plan and runs nothing, `--base <ref>` compares with another branch. The phone's own section (`explore-phone`) is left to CI unless `--phone` is given; every other section still opens its pages on a phone too, and CI runs the whole lane.

Where Google Fonts cannot be reached (a cloud sandbox), the smoke test answers the pages' font requests from npm's `@fontsource` packages (devDependencies, so `npm install` once), so a local run draws with CI's faces and sees the same overflows (`scripts/smoke/fonts.mjs`, #962); `OSL_LOCAL_FONTS=1` uses them always, `OSL_LOCAL_FONTS=0` never. The site never loads them from npm, and on CI nothing changes.

The word files merge key by key (`scripts/merge-words.mjs`, named in `.gitattributes`; `npm run check` installs the driver in the clone the first time). New words added on two branches, which used to conflict at the end of every word file, merge by themselves; only a key changed differently on both sides is left for a person. GitHub's own conflict editor does not use the driver: merge `main` into the branch locally (or let an agent do it) instead.

## CI's lanes

A pull request is tested by its lane, so a small change waits minutes, not the whole suite. CI's first job, `plan` (`scripts/ci-plan.mjs`), reads the files the pull request changes (its merge into `main`) and sorts them with `scripts/smoke/owners.mjs`:

- **Words:** only `*.md`, `docs/`, `content/`, `community/`, `src/i18n/` or `tests/` changed. The logic and words tests run, and no browser. The AI jobs' workflow files and scripts (`.github/workflows/ai-*.yml`, `scripts/ai/`, `discussions.yml`) and repository templates count as words too, since they touch no page (owner, 6 December 2026); CI's own `ci.yml` and any other workflow run everything.
- **View:** every file changed belongs to a known view or lab (`OWNERS` in `scripts/smoke/owners.mjs`). The logic and words tests run, and only the smoke sections those files belong to, in the groups that hold them. A lab is its section, `labs`, plus the sections that also play it (`LAB_ALSO`).
- **Core (the default):** anything else: the shell and what every page shares (`src/core/`, `src/v2/app.js`, `src/v2/game.js`, `src/styles/base.css`, `src/styles/frame.css`, …), the smoke test's own `shared.mjs`, `smoke.mjs` and `owners.mjs`, `package.json`, `.github/`, or any file the list does not know. Everything runs. When in doubt, core.

The label `ci:full` puts a pull request in the core lane (adding it starts the run again). `test` stays the one required check: it always reports, and it is green when every part the plan chose passed and every part it left out was skipped. The workflow is never filtered by paths, since a required check that never starts would block the pull request for good. Every run also checks that each script parses (`node --check`). `tests/owners.test.mjs` keeps the list honest: every section is owned and in exactly one of CI's groups, no file given to a view is loaded by the shell on every page, a file imported by another view's file belongs to that view too, and a lab played in another section names it in `LAB_ALSO`.

## The nightly build

Each night open task issues (label `task`) are built in groups, in parallel, each pull request tested by its lane while it is built ([CI's lanes](#cis-lanes)). Then the green pull requests ride one **train** into `main`, leaving it green; the issues are read again and what that train made ready is built as the next wave, on its own train, up to four waves a night.

**Side by side only where the work is independent.** Before grouping, the nightly build lists the files each ready task will change (its *Touches*, else what *Where it lives* names, else the code it names). Two groups run side by side when they share no file except additions to a list (a new lab's import and name, a new smoke section or new checks at the end of one, new words, a new fact). Tasks that change a shared file (the words' `AREAS`, `src/data/frame.js`, the labs' list, `base.css`, `frame.css`, `app.js`, `game.js`, `src/core/`, `scripts/smoke.mjs`) beyond such additions go into one `core` group, built one after another by one helper. When every group of the first wave is independent, it holds up to 8 groups (5 when in doubt); each later wave up to 5. Helpers test light (`npm test`, `node --check`, and at most the one smoke section of the view they changed) and leave the rest to CI's lane. A group of tasks labelled `size:small` is built by a helper on Sonnet; the rest, and the train, on Opus. The night's report starts with the decisions open (each `to-decide` task and how many wait behind it, then the `to-discuss` ideas), then each wave and its train, then the night's numbers.

**The train.** Merging one by one made every other pull request re-test after each merge (the ruleset wants a branch up to date), so a night of five waited for some fifteen full runs in a row. Instead, the nightly build makes `claude/train-<date>` from `main`, merges the night's green pull requests into it in order of lowest issue number (resolving conflicts hunk by hunk), and opens one pull request, `Train <date>`, listing each pull request it carries and every `Closes #<n>`, labelled `ci:full`. The whole suite runs once; when `test` is green the train is squash-merged and the pull requests it carried are closed with a link to it. If the train fails, it is halved, and each half tested as a train of its own, until the one pull request that breaks it is found; that one becomes a draft with a comment saying what fails, and every train that passes is merged.

**Dependencies are written, not labelled.** A task that needs another one merged first says so in a line of its own: `Waits for: #299, #302` (the Task form has a field for it). The nightly build reads it and starts the task as soon as every issue named is closed, with no one to unblock it. Tasks that follow each other in the same files go in one group (`group:<name>`), built in order on one branch. The label `priority` puts a task ahead of lower-numbered ones (the owner's highest priority: the next generation of computer architecture). Two labels hold a decision, named for its state, not for a person (the owner, 30 November 2026: one person won't always have the information or make the right choice). **`to-decide`**: a prepared choice. It carries numbered options, the evidence for each, a recommendation and a **Default if no answer** that can be undone; the night takes the default when no answer has come. **`to-discuss`**: still being thought through (an idea, a direction). Nothing is built from it and no default is taken; when it is ready it becomes `to-decide` issues or tasks. "Not sure yet" is a valid answer to a `to-decide` question: the next evening gathers evidence or prototypes the options so they can be compared by looking, then asks again, while the night keeps the default. Write a task when what it builds on is merged or due that night; later parts stay as a list in their plan. The procedure is the repository skill `.claude/skills/nightly/SKILL.md` (`/nightly` in Claude Code).

## The three shifts

Set by the owner on 2 December 2026: work is shared by kind of task, so each shift does what it does best.

- **Day sessions:** the owner is present. Concept and standards (`to-discuss`), and the prototypes the owner starts.
- **Evening:** the tasks sized `size:small` and `size:medium`, built in parallel; settling details with the recommended option; unblockers; also the evening's own work (decisions prepared, the frontier sweep).
- **Night:** `size:large`, the `priority` work and the core group, and whatever is unfinished.

**What waits for the owner.** Only concept and standards (`to-discuss`). A detail never waits: the evening settles it with the recommended option and says so on the issue. A prototype is never a gate: the real thing is built from the recommended option. The label `day-session` means *the owner may like to see it*: settle the detail, build it, show the screenshots under *Built with defaults or settled* in `docs/STATUS.md`, and take the label off.

**Sizes.** *Small*: words, documents, one data file and its test, or a fix inside one view or lab, under about 100 lines. *Medium*: one view, one lab, or one engine with its view and tests. *Large*: shared files beyond additions, several views, or a new system.

**Order.** A task labelled `unblocks` (other work waits on it) is built first. **Hot files** (files that two or more open tasks touch) are avoided in isolated work: such tasks wait for the night's `core` group. A **split** cuts a large task that has an isolated enabling part (an engine and its test) into the part built in the evening and the part left to the night, with `Waits for`.

**Routing.** Every open issue has exactly one route:

| Issue | Route |
| --- | --- |
| `to-discuss` | the owner, in a day session |
| `to-decide` | its default, built when the next night starts |
| `size:small`, `size:medium` | the evening |
| `size:large`, `priority`, the core group | the night |
| `Waits for` an open issue | the shift of the issue it waits for, after it |

**Queue check and refill.** Before the night starts, the evening checks that about 10 ready night tasks are waiting that have not run yet, at least 5 of them `priority`; if fewer, it files more (splits first). When the night's queue runs out, the night refills it itself from the open list and goes on.

**Decisions.** A **`to-decide`** is a prepared choice: numbered options, the evidence, a recommendation, a line `Default if no answer by <weekday, date, time> New York time: option <n>`, and a deadline. The deadline is 1:30 AM after the plan; the default is built when the next night starts, and the two-night rule is retired. The line is written once and never moved. A **`to-discuss`** is an idea still being thought through: nothing is built, and there is no default. When a deadline passes with no answer, the default is built and the issue gets the label `default-built` (*built with its default after no answer: the owner can still change it*); a later answer from the owner becomes a new task. Only editing `.github/workflows/` and changing a direction the owner already decided are left waiting.

## The AI jobs and the shifts

Small jobs run on GitHub Actions beside the three shifts (owner, 6 December 2026, #996, #1000; reshaped 8 December 2026, #998, so that each does something the shifts cannot, *Which work goes where*, below). Each is a file in `.github/workflows/`:
- **On the live site, after each deploy:** **check after deploy** (`ai-after-deploy.yml`: settled screenshots judged by a vision model; the shifts cannot reach the live site) and **speed on a slow phone** (`live-speed.yml`: the first page over slow 4G with a slowed processor, against the lab's budgets; no AI).
- **Fresh eyes:** the **playtest** (`ai-playtest.yml`, weekly: a different kind of visitor each week, from a newcomer to a researcher, on the live site), the **open port test** (`ai-port-test.yml`, monthly: an outside AI that only has the port) and the **AI-alone test** (`ai-alone.yml`, weekly: an AI with only the port tries one judged edge of the frontier with no person; won easily, it is a trick and becomes a task; not won, its best is the bar a person must beat).
- **Checking work they did not build:** the **standards check** (`ai-standards.yml`, on pull requests) and **review each batch** (`ai-review-batch.yml`, after a train merges).
- **Real tools (the Exact level):** **real tool verdicts** (`exact-verdict.yml`: whenever the ledger changes and daily, Yosys checks the first design waiting and its verdict comes as one ledger entry in a pull request; no AI).
- **Outside events:** **comments and issues** (`ai-triage.yml`, the front desk: labels and answers visitors) and the **ledger verdict** (`ai-ledger-run.yml`, `ai-ledger-explain.yml`: the Reality Port's result explained on a pull request that adds a ledger entry).

A session that reads only the shifts' files must know how they meet:

- **Who they are.** They act as `claude[bot]` or `github-actions[bot]`, never as the owner, and never merge. A shift never edits `.github/workflows/` or changes an AI job. One that misbehaves goes in the report under *For the owner*.
- **Pull requests the jobs open** are only the real tool verdicts (`claude/exact-*`): one ledger entry each, written by `scripts/reality.mjs`. The job starts its CI itself (the whole suite, started by hand, since GitHub's own token starts no workflow by pushing); if `test` is missing, a shift starts it (`gh workflow run ci.yml --ref <branch>`), and puts a green one on a train like any helper's pull request.
- **Issues the jobs open.** A "[Task] …" from the batch review or the deploy check is an ordinary task, and so is a visitor's issue the front desk labelled `task` and `size:small` with a suggested tiny fix. So are an AI-alone test's "[Task] AI alone: …" (a challenge an AI won with no person: give it a real trade-off) and a live speed issue. A report (the playtest, the open port test, the month's AI-alone report; label `to-discuss`) is for the owner: nothing is built from it, unless it carries out something the owner already decided.
- **The standards check is advisory.** Before merging a train, a shift reads the check's FAIL findings on the pull requests it carries, and fixes the real ones or says why not.
- **A broken AI job is fixed once.** Whoever first sees an AI job fail (a red run, a wrong issue, noise) opens one issue "[Task] AI job: <job>: <what>" before fixing it, and anyone else who sees the same failure fixes it there instead of starting again (on 8 December 2026 a shift and a day session fixed the same crash in two pull requests, #1151 and #1155).

### Which work goes where: the shifts or the AI jobs

Asked for by the owner, 8 December 2026, after the jobs' first two days (#998). Put work where it is strong, and never in both places.

| | The shifts (Claude Code sessions) | The AI jobs (GitHub Actions, API credit) |
|---|---|---|
| **Strong at** | Building: many files, a browser to try it in, CI to watch and fix, until it is green. Judgement across the whole queue: routing, settling details, grouping, merging trains. | Being there at a moment no shift is: on an event (a merge, a deploy, a comment, a pull request) or a schedule. A second pair of eyes that did not build the change. |
| **Shape of the work** | Long and open-ended; the next step depends on the last result. | Short and fixed: the script chooses the input and does every exact step (pick, apply, test, file); the model only judges, in one call or a few. |
| **Cost** | The subscription; no API money. | API credit by the token: most runs cost $0.001–0.15. A run over about $0.50 is a sign the work belongs in a shift or needs redesigning. |
| **Output** | Merged pull requests, the plan and the report. | A comment, a label, an issue, a check, or one small pull request; never a merge. The shifts take it into the line. |

How to decide a new piece of work, in order:
1. **It changes the site** (code, words, data, a view): a shift builds it. A job may open one small pull request only when the change is tiny and checked by a test (a typo, a fact's date), and a shift still merges it.
2. **It must happen at a moment** (as a merge or deploy lands, as someone comments, between the shifts) and **ends in one or a few calls**: an AI job.
3. **It is a check on the shifts' own work** (standards, a review, how the live site looks): an AI job, so the checker is not the builder.
4. **It needs judgement across many issues, or merges anything**: a shift.
5. **It is a long step-by-step search** (reading many files, many web pages): a shift, or a job redesigned so the script feeds the model one small item per request through the Batch API (half price). A job loop on the API once cost $9.06 for what now costs $0.10 (the facts check, #1053).

What every job must do (learned from the first runs):
- **Exact steps in the script, not the model.** The script picks the input, writes the files, runs the tests and files the issue; the model gives a verdict in JSON.
- **A picture is taken only when the page has settled** (a fresh browser, the tests' quality flag, a wait), or the job files false breaks (seven on 7 December, #1054).
- **An unreadable answer is never a red check.** Ask once more, then say "could not check" (`askJson`, `askJsonOr` in `scripts/ai/lib.mjs`).
- **No duplicates.** A job files one issue per thing (a key in the title, open or recently closed), and one kind of work has one owner.
- **Its cost is in its log** ("Estimated API cost of this run"); the owner weighs each job's cost against what it found from the Actions summary (the monthly compare job was taken out on 8 December).

**Taken out of the jobs by this rule (8 December 2026; the earlier versions are on `claude/before-ai-trim-2026-12`):**
- **Sweep red checks** (fixed red pull requests between the shifts): fixing until green is building, and it needs the browser suite a job cannot run. A red pull request waits a few hours for the next shift, which fixes its own.
- **Translate a stable page:** a translation changes the site (many words in three languages) and costs the shifts nothing. The owner still asks with the label `stable` on an issue naming the page; the evening builds it as a task.
- **The front desk's tiny fixes** as pull requests: the desk still labels and answers, and now files a tiny fix as a `task`, `size:small` for the evening, changing no file.
- **Check facts and sources, brainstorm new ideas, this week in the lab, compare Actions with sessions** (the owner, 8 December 2026): none needs the live site, fresh eyes, an outside event or a check of someone else's work, and a session does each as well at no API cost. The facts already in `facts.json` are re-checked by the evening's frontier sweep again; ideas come from the owner's day sessions (below).

**Added for what only a job can do (8 December 2026):** the AI-alone test, the weekly playtest by a different visitor each time, real tool verdicts for the ledger, and the live speed check (all above).

### Ideas: how the bank keeps evolving

`docs/IDEAS.md` is curated (its first lines). Someone proposes; the owner picks; the bank records each outcome, so it grows without repeating itself:
1. **Proposed:** in a day session with the owner, in an issue, or from a report (a playtest, the AI-alone test), each checked against what the lab already has (its labs, challenges and machines). A proposal is never merged as it is.
2. **Picked:** an idea the owner wants becomes an entry under *The ideas* marked *(picked)*, a row in *Picked* naming its task, and a task issue in the night's format (`task`, `priority` when it moves the next architecture). The day session or the next shift that reads the owner's answer does this.
3. **Not picked:** one line under *Removed, and where each went*: deepens an existing lab or challenge (named), already exists (named), or not taken (why). Whoever proposes next reads these lines and does not propose them again.
4. A proposal's issue or pull request is then closed with a note naming the commit that recorded it.

## The frontier sweep

Once a month the evening session runs a **frontier sweep** (decided 1 December 2026, #702; `.claude/skills/frontier-sweep/SKILL.md`): on or after the date in `src/data/facts.json`'s `nextCheck` (first on 25 December 2026) it re-checks the facts past their date, searches the seven areas of `docs/reviews/frontier-2026-12.md` and opens **one draft pull request** of fact updates, new facts and proposed innovation entries, on a lighter model (Sonnet). It also re-checks the facts past their date (the monthly AI job that did this for December was taken out on 8 December 2026, #998). Nothing from it merges without the owner's look; merging it moves `lastCheck` and `nextCheck` on by a month. The evening scheduled task's prompt needs one line for this ("on or after `facts.json` `nextCheck`, run `/frontier-sweep`"), which only the owner can add.

## Conventions

- **One world, no lists.** Questions are met where they belong; the core questions are never shown together.
- **Questions, not answers.** A stop gives a question, something true to notice, and what people are trying, never the answer.
- **Every number has a source and a date.** Industry figures go in `src/data/facts.json`.
- **Desktop first where it is richer;** the phone gets a simpler design or less content. No sideways scrolling.

## Named branches

When a version is replaced, keep it on a named branch first (the AI jobs before sweep and translate were taken out: `claude/before-ai-trim-2026-12`; the earlier site: `claude/before-dive-2026-11`; the front page before the chip world: `claude/before-world-2026-11`; the earlier site before it was retired: `claude/before-retire-2026-11`; the shell with a menu, a tracker and the Turn: `claude/before-structure-2026-11`; the island as the front page, before the map: `claude/before-map-2026-11`; Ask as a list of questions, before the lenses: `claude/before-lenses-2026-11`; the frame with one card at the right of every view and documents as windows over the island, before one frame, three modes: `claude/before-frame2-2026-11`; the map of stations as the first page, before the blueprint: `claude/before-blueprint-2026-11`; the blueprint as the first page, before Hold: `claude/before-hold-2026-11`; Hold with a guide line under the bar and the curve after the wall, before the rail and scrolling as time: `claude/before-hold3-2026-11`; Hold with a rail of chapters, scenes beside the square, the checks and wires, before one story on one chip: `claude/before-hold4-2026-11`; Hold on its own paper, ink and type, ending on a diagram of the loop, before one world with the island: `claude/before-hold5-2026-11`; Hold held all the way to the island, with the sources in the bar and the Map as a table of lists, before the steps, the board of the twelve and the cross-section: `claude/before-hold6-2026-11`; Hold ending on the island's plan with a landing, the twelve on a board in a window, the logo as a square split again and again, before your stack as the ending, the challenges on the chip and the open square: `claude/before-hold7-2026-11`; the Map as a cut through the ground, before it became the world pulled back: `claude/before-map2-2026-11`; Hold opening on the one transistor, its last block a plain link into the stack, before the carry and the landing on the whole chip: `claude/before-hold8-2026-11`; Hold landing on the whole chip, before it landed one doubling short of the wall: `claude/before-hold9-2026-11`; Hold with three panels around each block after the wall (a title card, *The question behind it*, *Try it*) and numbered badges, before one card per block and the question earned by a try: `claude/before-hold10-2026-11`; Hold opening on the drag down through scale and landing one doubling short of the wall, with the small chip, the chapter and the ring of twelve in the bar and the open square as the logo, before the landing from the whole chip into the one transistor, one count in the bar and the open lid: `claude/before-hold11-2026-12`; the first page with its twelve challenges (tap, drag, guess or pick), before the four walls led to real challenges and the bar counted fronts moved (#755): `claude/before-hold12-2026-12`). Also kept, found by the complete review of 2 December 2026 (#781): the site before the chip game (12 November): `claude/before-chip-game-2026-11`; the site before the frame (6 November): `claude/before-frame-2026-11`; the site before the side panel (12 November): `claude/before-panel-2026-11`; the site before the commons' second stage (14 November, `docs/reviews/community.md`): `claude/before-commons-2026-11`; the worlds' index before it changed (22 November): `claude/before-worlds-index-2026-11`; the old studio room before each station of the line was drawn inside (27 November): `claude/before-studio2-2026-11`; the line before the island's camera flew it (27 November, #471): `claude/before-fab2-2026-11`; *Grow an architecture*'s old race and map before it was played in Your stack (28 November): `claude/before-stack-2026-11`; the Lab's grid before it was drawn as the ladder (28 November): `claude/before-ladder-2026-11`; the top bar with the six chip-life steps (Open → Use), before they left it (#806): `claude/before-bar-2026-12`; the drawn noise driving the clean-1 chain and Listen, before results came from a real wire (#878, default built 4 December): `claude/before-leak-2026-12`; Your stack with every rung's digits and *Fifty years of polish* under the instrument, before ratios to today and the growth panel on *Every attempt* (#896, default built 4 December): `claude/before-stack-readouts-2026-12`; the line (`#/line/<step>`, a lit 3D bay) and its stations (`#/fab/<step>`) as the factory's only views, before the factory at five levels (#895, 7 December): `claude/before-line-2026-12`.

Prototypes kept for the owner's pick (`claude/proto-<issue>`; when one is picked or dropped, note it here): `claude/proto-637` (the leak as one card, #637, built), `claude/proto-cards` (one card language, #661), `claude/proto-landing-a`, `-b`, `-c` (three first moments for the first page, #660; one built with the default), `claude/proto-668` (how a verdict is drawn on Your stack, `?verdict=wall|cost`), `claude/proto-living-map` (the living question map on Emergence, #684; built for all sixteen in #757), `claude/proto-731` (the world's lab, `#/do/world`; `docs/prototypes/731/`), `claude/proto-732` (the wanted poster on the 60 mV front; `docs/prototypes/732/`), `claude/proto-802` (gates that vote, the `vote` lab's second challenge; `docs/prototypes/802/`; picked, built 3 December), `claude/proto-803` (spins that remember, the `settle` lab; `docs/prototypes/803/`; picked, built 3 December).

Moved here from `CLAUDE.md` on 29 November 2026 (#620): add a new one here.
