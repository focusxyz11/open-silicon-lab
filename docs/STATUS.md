# Status

Where the lab stands now, and what is still open. Read this first when starting a new session. The direction is in [ROADMAP.md](ROADMAP.md), ideas not yet picked are in [IDEAS.md](IDEAS.md), how we work is in [WORKFLOW.md](WORKFLOW.md), and the map of every document is [README.md](README.md). What each night built and left open, with its numbers, is history in [FINISHED.md](FINISHED.md) (*The nights*); the owner's decisions and their reasons are in [DECISIONS.md](DECISIONS.md). Last updated 30 November 2026 (#621), after the nightly build of 28–29 November.

## Where it stands

The lab is live at https://opensilicon.cc/ (`index.html`): one world, seen by diving in and out of scale and by moving along a chip's life. What each part is, in short; each part's document has the rest.

**The site and its ways round** (`src/v2/`, [WORLD.md](WORLD.md), [SYSTEM.md](SYSTEM.md)). The island (`#/island`) holds a chip's life round a loop road: the Lab (Open), the studio (Design), the quarry and the factory (Make), the test house (Test), the port (Ship) and the data centre (Use); phones and cars are islands of their own, and What if? sits between them (`#/whatif`). The bar holds *Island*, *Map* and *Stack* as one pill and GitHub's mark; the Map (`#/log`) is the world pulled back, every place and its levels with your trail; *Your log* is a page of its own (`#/you`), reached from the footer at the foot of the Map (`src/v2/foot.js`) with the ways in, the sources, the record of the build, Report a problem, the open port, Contribute and the licence. The address always says where you are, with the focus object and every route declared (`src/engines/focus.js`). Older first pages are kept as views: the blueprint (`#/blueprint`) and the map of stations (`#/stations`).

**One frame, three modes** (`src/v2/frame2.js`, `src/styles/frame.css`). Look: the picture is the stage and its words a caption at the bottom left. Do: a lab's instrument is the stage, its goal as meters across the top and its controls in the side panel (under it on a phone). Read: a column of about 70 characters with its picture pinned beside it. A place's card has one home per mode whatever the way in. The way in (*Go inside*) and the way along (*Next →*) are buttons on the picture; levels are in · out, steps are along (`src/engines/way.js`). On a phone the card is a sheet at three heights.

**The first page, Hold** (`#/`, `src/v2/hold*.js`, `src/data/hold.js`, [HOLD.md](HOLD.md)). Fifty years of computing under one finger: one square of silicon that splits at every doubling while you hold, four moments to try on the way, then past the wall one chip of twelve blocks, each a wall or a way past it with its challenges as marks, and your stack as the way on. It opens on the whole chip (`#/hold/chip`, decided 28 November); the next landing, one doubling short of the wall, is decided and waits for #632. Translated into Chinese, French and Spanish. It loads only `base.css` and `hold.css` and stays inside its budgets ([ARCHITECTURE.md](ARCHITECTURE.md), "What loads when").

**Your stack, the spine** (`#/stack`, `src/v2/stack/`, [PATH.md](PATH.md), [ONE-WORLD.md](ONE-WORLD.md)). Seven rungs from atom to mind, each made of the one below; every rung's carry hands up what it costs (`src/engines/path.js`, `carry()`). Along turns every plate between as designed, as made and as used (`#/stack/<face>/<rung>`). A lens repaints all seven plates, and two can be held as a chain, a fork or a front (`src/engines/stacklens.js`). The stage is a material, how sure each thing is shows as grain with the model horizon, the mind has a heartbeat, and after every dial the stack says what moved most. *Grow an architecture* is played in its Do; the island's Lab, the lattice and the dive's chip all lead into it.

**The dive, the flights and one chip** (`src/app/`, `src/v2/level3d.js`, [FRAME.md](FRAME.md)). The dive (`#/dive/<level>`) is the one way down through a chip, to the atom; the chip's layers (`#/chip/<row>/build`) are the same levels as made. The data centre, a phone and a car are flown through in 3D, each handing over to the dive's chip where the flight ended. Every level of a flight and a dive has something to look for (`src/data/seek.js`), except the car's flight.

**The studio, the factory and your chip** (`src/v2/studio/`, `src/engines/stations.js`, `src/engines/chiprecord.js`, [CHIP.md](CHIP.md)). `#/studio/<level>` is your chip as designed, die to switch with one camera; `#/fab/<step>` is each station of the line inside, your wafer and one switch as made, with the line's care set where it happens, and `#/fab/pkg` the package (hybrid bonds, coolant in the silicon). The bench is a live design from the job to the masks (`src/v2/bench.js`). One record of your chip carries through all of them.

**The core questions as lenses** (`src/data/frame.js`, `src/engines/frame.js`, `src/engines/lens.js`, [QUESTIONS.md](QUESTIONS.md)). Fifteen since 28 November (Body and world and Emergence the newest), the hidden framework: everything is filed under them, each is met as a mark on the picture, at most six live at a level (`MAX_AT`), and one is shown at a time. Each has a card (`#/q/<id>`); a level with its lens has an address (`#/on/<lens>/<address>`); questions from the field lead where they are at home (`src/data/questions.js`).

**Labs and challenges** (`src/data/labs/`, `src/v2/labs/`, [LABS.md](LABS.md)). Every challenge is played in Do where it lives; `CHALLENGES` in `src/v2/game.js` gathers each lab's from its declaration. They run round the loop: design in the studio and at the Lab (Run your core on your own slice, Change your core), the factory line one lab per step, test, ship, use, and down the dive to Invent a transistor at the switch.

**The next architecture** (the owner's first priority, labelled `priority`; [MACHINES.md](MACHINES.md), ROADMAP "First"). Machines from shared blocks (`#/machines`): a machine for one need, each block software, a circuit or new matter, an agent assembling and the person deciding. New ways to compute each have a lab (`src/engines/paradigms.js`: compute in memory, spikes, light, reversible logic, dataflow, p-bits, quantum search). Grow an architecture that does not exist yet (`src/engines/arch.js`), with stepping stones, a family tree and an open genome; the field of every attempt is read from the ledger, in season 2 since 28 November (`src/data/field.js`). Invent a transistor (`#/do/transistor`, `src/engines/switch.js`) keeps your switch as matter for Machines. The lattice of matter and layers (`#/log/lattice`) shows what exists in each cell.

**Puzzles, the ledger and the open port** (`community/ledger/`, `src/engines/ledger.js`, `src/engines/api.js`, [MCP.md](MCP.md)). Two puzzles run through every level: where the energy of one AI answer goes (`src/engines/budget.js`, *Follow the joule*) and how a chip is right when its parts are not (`src/engines/errors.js`, *Catch the silent errors*). Attempts, choices, genes and purposes are ledger entries, one file each, replayed, and guarded in CI (`scripts/ledger-guard.mjs`); agents join through the open port (`npm run mcp`).

**How true it is** ([SYSTEM.md](SYSTEM.md) §4b). Every lab, picture, lens measure and machine claim carries one mark, from an idea drawn to checked against real chips (`src/data/fidelity.js`, `tests/fidelity.test.mjs`); every industry figure has a source in `src/data/facts.json`; the block and Machines had a truth audit (`docs/reviews/truth/block-and-machines.md`); the block is walked against the bar in [FINISHED.md](FINISHED.md).

**Listen** (`src/v2/sound.js`, `src/engines/listen.js`). At the block one second of sound is one nanosecond of the chip, with the ear test *Listen and tell*; on for everyone, off until tapped.

**The phone** ([PHONE.md](PHONE.md)): a simpler design on purpose, written down per view; the global pass of 28–29 November filed what is left as tasks (below).

## Decisions to keep

- Never list the core questions together; they are lenses, one shown at a time (`docs/QUESTIONS.md`).
- No linear path.
- Visuals over words.
- Nothing cartoonish.
- Feedback goes through GitHub only (issues, *Break it*).
- People's feedback is outside the loop: anyone may break the lab at any time, for any reason. It is never a planned stage, a roadmap item or a task.
- Desktop first where it is richer; the phone gets a simpler design or less content, never the other way round.
- One home for every thing (the atlas); words only in `src/i18n/en/<area>.json`; figures only in `facts.json`.
- Not decided yet: whether the site has a menu (`?menu=1` shows one, to compare).

## Open

Everything still open, checked against the code and the open issues on 30 November 2026, grouped by part. An item an issue covers cites it; the issue is labelled `task`, and its pull request says `Closes #<number>`. The nightly plan of 29 November is #638.

### The next architecture (`priority`)

- Your switch is not yet your chip's switch and does not climb your stack: *Invent a transistor* keeps it only as matter for Machines (`plan.sw`, `src/v2/labs/switch.js`). #611.
- Switch attempts are not ledger entries: a `try` has no switch field (`src/engines/ledger.js`). #612.
- Grow an architecture: its attempts as runs on the race, and port tools to try a recipe and read the attempts. #613.
- The lattice does not yet show what you made and what was grown in each cell (`src/v2/lattice.js`). #614.
- Machines' challenges (`GOALS` in `src/data/blocks.js`) are not in the game's `CHALLENGES`, so a win grows nothing on the island.
- A question asked at mind is refused by the ledger, which checks `DEPTHS` (`src/engines/ledger.js`), and the open port does not list it.
- Engines with no view yet: the cluster's network (`clusterNetwork` in `src/engines/aiserve.js`), the pipeline and its stalls (`schedule` in `src/engines/clockpower.js`), the junction (`junction` in `src/engines/dope.js`). Light is one interferometer, not a mesh; the blueprint's spikes station still leads to Machines (`src/data/blueprint.js`), not to the spikes lab.

### The main thread and one world (`priority`)

- The lab's ghost run beside your stack (`THREAD` in `src/data/thread.js` is data, not yet drawn). #615.
- What the One World night left in the address and the carry: typed addresses and plain links log as undeclared routes, no view writes `version`, ↑ at a view's top does not pull back into the Map, a lens picked by hand stays out of the address, the Map lights no stage, holding carries your chip but not a question. #616.
- The first sixty seconds, and the 90-second test on the live site. #617 (waits for #616 and #632).
- Engine gaps: nothing rises at 1 V (no `RISES` row for heat over the limit); `bond-rate` is still a guess, not a parameter (`src/data/fidelity.js`); the dive's levels wear no grain (`grainOf` and `horizonAt` in `src/v2/fid.js` are not used by `src/v2/glue/flat.js`). #618.

### The first page

- The first view lands one doubling short of the wall (decided 29 November). #632.
- After the wall: only a block's own cards in view (#634); the wall card only at the wall, clear of the hold button (#635); every block names itself on a phone (#636); one card per block, no numbered badges (#637, held for the owner in #638).
- The styles are nearly spent: `base.css` + `hold.css` are 61,296 of 61,440 bytes. #619.

### The studio, the factory and the line

- `#/line/pkg` still leads to its dive: `FAB` in `src/v2/glue/flat.js` lacks `pkg`. #619.
- On a phone the studio should frame its die and memory together, and its chooser fit. #602.
- The studio's smoke section does not run on CI (the masks beside the die are not found on the software renderer). #631.

### The core questions

- A sixteenth, the question on time: in the frame with its marks (#625), its field questions and meetings (#626), its card and repaint (#627).
- Some code files' names no longer say what they hold (`src/data/home.js` and `src/engines/home.js` serve the map of stations, `src/v2/home.js` the blueprint): the renames are listed in #622's pull request, for a night when no build runs in parallel.

### The phone

- Your stack as full-width plates (#603); the blueprint's wheel readable, its stations as a list (#604); What if? folds its sheet while a lever moves (#605); every lab and challenge walked at 390 px (#606).

### The ledger, the port, facts and words

- The engines `timing`, `rules`, `verilog` and `bits` are not in the open port (`src/engines/api.js`, `scripts/mcp.mjs`).
- The purpose form (`.github/ISSUE_TEMPLATE/purpose.yml`) does not ask for a season.
- No fact in `src/data/facts.json` is of kind `peer` yet, so no landmark draws as peer-reviewed; `hala-point` is kinded `reported` though its source is Intel.
- Your stack's words are English only (no `stack.json` under `src/i18n/<lang>/`).
- Energy per token is played in the island's place card, not at the rack in the flight (`doHome` in `src/engines/way.js` knows only the bench, the dive and the line).

### Checks and tools

- `src/v2/material.js` has no entry in `scripts/smoke/owners.mjs`, so CI treats a change to it as core; some smoke checks are unsteady on CI (`flights`, `home`, `frame`). #619.

### For the owner: models to decide

- The bar ([FINISHED.md](FINISHED.md)) waits for the owner's look at the live block before it is used on another level.
- `cleanOne` in `src/engines/lens.js` draws noise far larger than a real chip's (the words say so); it drives the Digital meets physical chain, Listen's *too hot* and the ear test, and a real fix redesigns them.
- The Efficiency lens starts from one person at a time (about 10,000 J per AI answer); a served prompt is measured nearer 860 J (`ai-prompt-energy`). Whether it starts from a served batch is the owner's choice.
- Listen's levels and timing are guesses (`SOUND` in `src/engines/listen.js`).

### Ideas still to bring over

- From the first site (the branch `before`): the economics of a chip, the memory wall at Use, die photos at the dives' own chips, the energy floor; the words already brought over wait in `src/data/waiting-words.json`. From the idea bank ([IDEAS.md](IDEAS.md)): Attack your own chip, Read a real open chip, Root cause across the stack, Number sense, This month, playable.

## Know before you start

- **The first page's budgets:** under 420 KB of JavaScript before its idle preload, and `base.css` + `hold.css` under 60 KB, which has about 150 bytes left. Anything new on the first page loads after it has drawn, as `src/v2/holdisle.js` and `src/v2/holdnotes.js` do, or takes something out first.
- The smoke test plays every lab to its win (`playLab` in `scripts/smoke/labs.mjs`, each lab's own moves in `scripts/smoke/labs/<lab>.mjs`): it polls with `evaluate`, because `waitForFunction` does not wait for an async predicate, and it reads the challenge's own card (`.player[data-ch="<id>"]`).
- Run `npm test` before every push. CI also runs the browser smoke test (`npm run test:browser`) on desktop and phone with a software renderer. It is slow (on CI it runs as five groups side by side, about 4 to 9 minutes each; one run alone takes far longer on a small machine), so its checks poll instead of waiting fixed times.
- Locally, install Playwright with `npm install --no-save playwright` (never commit `node_modules`). `localStorage['osl-quality']` set to `'flat'` skips 3D for speed; `'keep'` forces it.
- Several sessions in parallel work when their tasks touch different files. Since #312 most work has files of its own; where sessions still meet (the labs' list `src/data/labs/index.js`, `src/data/frame.js`, the word files and `AREAS`, the shared sheets) is in [WORKFLOW.md](WORKFLOW.md). Merge one pull request at a time and update the others' branches.
