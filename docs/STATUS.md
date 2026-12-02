# Status

Where the lab stands now, and what is still open. Read this first when starting a new session. The direction is in [ROADMAP.md](ROADMAP.md), ideas not yet picked are in [IDEAS.md](IDEAS.md), how we work is in [WORKFLOW.md](WORKFLOW.md), and the map of every document is [README.md](README.md). What each night built and left open, with its numbers, is history in [FINISHED.md](FINISHED.md) (*The nights*); the owner's decisions and their reasons are in [DECISIONS.md](DECISIONS.md). Last updated 30 November 2026, after the nightly build of 29–30 November (eighteen tasks in three waves on three trains, #650, #655 and #657; see *The nights* in FINISHED.md).

## Where it stands

The lab is live at https://opensilicon.cc/ (`index.html`): one world, seen by diving in and out of scale and by moving along a chip's life. What each part is, in short; each part's document has the rest.

**The site and its ways round** (`src/v2/`, [WORLD.md](WORLD.md), [SYSTEM.md](SYSTEM.md)). The island (`#/island`) holds a chip's life round a loop road: the Lab (Open), the studio (Design), the quarry and the factory (Make), the test house (Test), the port (Ship) and the data centre (Use); phones and cars are islands of their own, and What if? sits between them (`#/whatif`). The bar holds *Island*, *Map* and *Stack* as one pill and GitHub's mark; the Map (`#/log`) is the world pulled back, every place and its levels with your trail; *Your log* is a page of its own (`#/you`), reached from the footer at the foot of the Map (`src/v2/foot.js`) with the ways in, the sources, the record of the build, Report a problem, the open port, Contribute and the licence. The address always says where you are, with the focus object and every route declared (`src/engines/focus.js`). Older first pages are kept as views: the blueprint (`#/blueprint`) and the map of stations (`#/stations`).

**One frame, three modes** (`src/v2/frame2.js`, `src/styles/frame.css`). Look: the picture is the stage and its words a caption at the bottom left. Do: a lab's instrument is the stage, its goal as meters across the top and its controls in the side panel (under it on a phone). Read: a column of about 70 characters with its picture pinned beside it. A place's card has one home per mode whatever the way in. The way in (*Go inside*) and the way along (*Next →*) are buttons on the picture; levels are in · out, steps are along (`src/engines/way.js`). On a phone the card is a sheet at three heights.

**The first page, Hold** (`#/`, `src/v2/hold*.js`, `src/data/hold.js`, [HOLD.md](HOLD.md)). Fifty years of computing under one finger, from one transistor (#739): one square of silicon that splits at every doubling while you hold, the years a story to watch with no puzzles inside, then past the wall one chip of twelve blocks, each a wall or a way past it, and your stack as the way on. Since 2 December the page's challenges are its four walls (#755): each wall's card opens its core question (never answered) and one real challenge played elsewhere in the lab and judged by an engine (the leak: *Invent a transistor*; the distance: the block's Geometry × Efficiency front; the power: energy per answer with the rebound as your guess; the price: *Grow an architecture*), with your best and the field's (`src/v2/holdfronts.js`, after the idle preload), and the bar counts fronts moved, of four (a front moves only when your result beats your own best or the field's). The twelve tricks are retired (their words wait in `waiting-words.json`; old ticks stay in your history; kept on `claude/before-hold12-2026-12`). The leak wall's card has a second side, *Ruled out* (#734, `src/v2/holdruled.js`, loaded on open): by physics (the 60 mV line), by sweep (the switch engine's cases that never turn off cleanly, with the season), and tried and failed (none in the ledger yet). Once the camera lands on a block only its own cards are in view (#634), the wall card shows only at the wall (#635), and on a phone each block's one card opens with its name (#636). Translated into Chinese, French and Spanish (new words since 2 December wait in English: the English-first decision). It loads only `base.css` and `hold.css` and stays inside its budgets ([ARCHITECTURE.md](ARCHITECTURE.md), "What loads when").

**Your stack, the spine** (`#/stack`, `src/v2/stack/`, [PATH.md](PATH.md), [ONE-WORLD.md](ONE-WORLD.md)). Seven rungs from atom to mind, each made of the one below; every rung's carry hands up what it costs (`src/engines/path.js`, `carry()`). Along turns every plate between as designed, as made and as used (`#/stack/<face>/<rung>`). A lens repaints all seven plates, and two can be held as a chain, a fork or a front (`src/engines/stacklens.js`). The stage is a material, how sure each thing is shows as grain with the model horizon, the mind has a heartbeat, and after every dial the stack says what moved most. The lab's ghost run stands beside it: the next link of `THREAD`, computed from your stack (`src/engines/thread.js`), drawn as a dotted dial to take or ignore (#615). Your switch from *Invent a transistor* can be your chip's switch, carried in the address (`version` = `<recipe>@<switch>`) and up the carry (#611). *Grow an architecture* is played in its Do; the island's Lab, the lattice and the dive's chip all lead into it.

**The dive, the flights and one chip** (`src/app/`, `src/v2/level3d.js`, [FRAME.md](FRAME.md)). The dive (`#/dive/<level>`) is the one way down through a chip, to the atom; the chip's layers (`#/chip/<row>/build`) are the same levels as made. The data centre, a phone and a car are flown through in 3D, each handing over to the dive's chip where the flight ended. Every level of a flight and a dive has something to look for (`src/data/seek.js`), except the car's flight. The dive's levels wear grain (how sure) and the rail draws the model horizon (#618).

**The studio, the factory and your chip** (`src/v2/studio/`, `src/engines/stations.js`, `src/engines/chiprecord.js`, [CHIP.md](CHIP.md)). `#/studio/<level>` is your chip as designed, die to switch with one camera; `#/fab/<step>` is each station of the line inside, your wafer and one switch as made, with the line's care set where it happens, and `#/fab/pkg` the package (hybrid bonds, and each of the six coolers drawn as it works, #750; on a phone its strip stands below the drawing). A chip with backside power passes the bond in its record (#749). The bench is a live design from the job to the masks (`src/v2/bench.js`). One record of your chip carries through all of them.

**The core questions as lenses** (`src/data/frame.js`, `src/engines/frame.js`, `src/engines/lens.js`, [QUESTIONS.md](QUESTIONS.md)). Sixteen since 30 November (the question on time the newest, #625 to #627; Body and world and Emergence on 28 November), the hidden framework: everything is filed under them, each is met as a mark on the picture, at most six live at a level (`MAX_AT`), and one is shown at a time. Each has a card (`#/q/<id>`); a level with its lens has an address (`#/on/<lens>/<address>`); questions from the field lead where they are at home (`src/data/questions.js`).

**Labs and challenges** (`src/data/labs/`, `src/v2/labs/`, [LABS.md](LABS.md)). Every challenge is played in Do where it lives; `CHALLENGES` in `src/v2/game.js` gathers each lab's from its declaration. They run round the loop: design in the studio and at the Lab (Run your core on your own slice, Change your core), the factory line one lab per step, test, ship, use, and down the dive to Invent a transistor at the switch.

**The next architecture** (the owner's first priority, labelled `priority`; [MACHINES.md](MACHINES.md), ROADMAP "First"). Machines from shared blocks (`#/machines`): a machine for one need, each block software, a circuit or new matter, an agent assembling and the person deciding. New ways to compute each have a lab (`src/engines/paradigms.js`: compute in memory, spikes, light, reversible logic, dataflow, p-bits, quantum search). Grow an architecture that does not exist yet (`src/engines/arch.js`), with stepping stones, a family tree and an open genome; the field of every attempt is read from the ledger, in season 2 since 28 November (`src/data/field.js`). Invent a transistor (`#/do/transistor`, `src/engines/switch.js`) makes your switch your chip's switch (#611); everyone's switch attempts are ledger `try` entries drawn as points on the 60 mV front, and the open port can try one (`try_switch`, #612). The stack's race draws this season's ledger attempts at your recipe as other runs, and the port's answers equal the lab's (#613). The lattice of matter and layers (`#/log/lattice`) shows what exists in each cell, what you made there and how many attempts the ledger holds, with your stack's path (#614). One spec, many architectures (`src/data/specs/`, `src/engines/spec.js`, [SPECS.md](SPECS.md), #667): event detection run on a RISC-V core and on spiking neurons, scored with NeuroBench's measures. Rival models (`src/data/models.js`, `src/engines/sensitivity.js`, #669): model cards, computed sensitivity, and the Efficiency lens drawing one person at a time beside a served batch.

**Innovation across every layer** (plan #691, built 1 December with its default: an innovation is a change to a rung's contract; [PATH.md](PATH.md), [MACHINES.md](MACHINES.md)). Every innovation has one home, `src/data/inventions.js` (`INNOVATIONS`: new matter, then `ENTRIES` on other rungs and the line), saying the rung it enters, the carry numbers it changes with measured and claimed kept apart, its catch, its station and where it shows (an orphan fails a test, #693). The carry now holds tiers of their own matter, built in place under 400 °C or bonded (#692), heat as average and hotspot with a ladder of six coolers (#695), wire metal and backside power (#696), memory devices and a placement curve (#697), the bond route, link ladder and substrate notes (#698), and number formats at the mind (part of #700); the line has print routes, a bond station and cost per transistor (#699). Your stack shows the ripple: a memory tier is a dial on the block, and what moved most names what it moved, with its evidence by kind (#694). The verdict engine says whether a lever moved the limit and what it cost (`src/engines/verdict.js`, #668).

**Puzzles, the ledger and the open port** (`community/ledger/`, `src/engines/ledger.js`, `src/engines/api.js`, [MCP.md](MCP.md)). Two puzzles run through every level: where the energy of one AI answer goes (`src/engines/budget.js`, *Follow the joule*) and how a chip is right when its parts are not (`src/engines/errors.js`, *Catch the silent errors*). Attempts, choices, genes and purposes are ledger entries, one file each, replayed, and guarded in CI (`scripts/ledger-guard.mjs`); agents join through the open port (`npm run mcp`). Every part has an id from its content and what it was made from (`src/engines/lineage.js`, the ledger's `on` field, the port's `part_lineage`, #665), and the Reality Port checks a design with Yosys from outside the lab and brings the difference back as a `reality` entry (`npm run reality`, #666). The core-question cards share one six-part card language (#686), and sixteen discussions are drafted as the inbox in `docs/discuss/` (#663).

**How true it is** ([SYSTEM.md](SYSTEM.md) §4b). Every lab, picture, lens measure and machine claim carries one mark, from an idea drawn to checked against real chips (`src/data/fidelity.js`, `tests/fidelity.test.mjs`); every industry figure has a source in `src/data/facts.json`; the block and Machines had a truth audit (`docs/reviews/truth/block-and-machines.md`); the block is walked against the bar in [FINISHED.md](FINISHED.md).

**Listen** (`src/v2/sound.js`, `src/engines/listen.js`). At the block one second of sound is one nanosecond of the chip, with the ear test *Listen and tell*; on for everyone, off until tapped.

**The phone** ([PHONE.md](PHONE.md)): a simpler design on purpose, written down per view; every row of the global pass of 28–29 November now says *Yes* (the last ones built on 29–30 November: your stack, the blueprint, What if?, the studio, every lab, the first page).

## Decisions to keep

- The core questions are lenses, one at a time on the picture; they may be shown together elsewhere (discussions, an index) since 30 November 2026, and are never answered directly (`docs/QUESTIONS.md`).
- No linear path.
- Visuals over words.
- Nothing cartoonish.
- Feedback goes through GitHub only (issues, *Break it*).
- People's feedback is outside the loop: anyone may break the lab at any time, for any reason. It is never a planned stage, a roadmap item or a task.
- Desktop first where it is richer; the phone gets a simpler design or less content, never the other way round.
- One home for every thing (the atlas); words only in `src/i18n/en/<area>.json`; figures only in `facts.json`.
- Not decided yet: whether the site has a menu (`?menu=1` shows one, to compare).

## Open

Everything still open, checked against the code and the open issues on 2 December 2026, grouped by part. An item an issue covers cites it; the issue is labelled `task`, and its pull request says `Closes #<number>`. The nightly plan of 1 December is #743, closed with the night's report (the night of 2 December closed 11 task issues on two trains, #769 and #785, after the owner's session and the evening's train #762 had closed 5 more). The complete review of 2 December (`docs/reviews/complete-2026-12-02.md`, #754) filed #774 to #783: the next evening's queue.

### For the owner

- **The Reality Port in CI:** Yosys agrees on function with the half adder, the full adder and the ALU slice (#666, closed 1 December; the ALU is 15 cells to the lab's 22, a ratio of 0.68, expected since the cell libraries differ). Running the port in CI needs `@yowasp/yosys` installed in a workflow (yours); locally it is `npm run reality <job>`.
- **#755, the first page's four fronts:** built 2 December with the table's default challenges; judge it on the screenshots of PR #767 (`pr-shots/task-hold/`). The power wall still has its drag-your-guess dial for 2030's electricity, which now counts nothing: keep or change it.
- **Two prototypes to look at** (the engines merged, the drawings wait on branches): the world's model, *can a new kind of computer survive long enough to get good?* (#731, `claude/proto-731`, `#/do/world`; note and shots in `docs/prototypes/731/`: the lottery's shape is found, but rarely), and the wanted poster on the 60 mV front (#732, `claude/proto-732`; `docs/prototypes/732/`: the switch moves an answer's energy by under 1%, because memory takes the rest, and the architecture engine's traits never read the switch).
- **Decide:** #771 (where the distance wall's front opens: `eff` is not in `MARKS.block`, which holds six lenses already) and #783 (the hold test wants every first-page key in zh, fr and es, so new words are copied in English, against the English-first decision). Look in a day session: #757 (the living question map's build, after #684's prototype) and #782 (the package station's drawing is small in its frame at 1280).
- **#668's prototype, how a verdict is drawn:** `claude/proto-668`, `?verdict=wall` (the limit as a wall on its rung) or `?verdict=cost` (each worse figure in red on its rung); screenshots in PR #710. The engine (`src/engines/verdict.js`) is merged; pick a drawing.
- **#660's question wording:** the first moment is built with the default, "How many atoms does it take to make a switch?" (`hd.first.a.q`); the other two wordings are on #660. Read the new block cards' sentences and their fr/es/zh translations too (#637, PR #714).
- **#663, the drafted discussions:** sixteen threads in `docs/discuss/` (the inbox, not the community's place); read `docs/discuss/emerge.md` rendered on GitHub before posting.
- **#631, the studio's smoke section on CI:** fixed in the view (the cause was the web fonts, not the renderer). Adding `studio` back to CI is yours: take it out of `NOT_IN_CI` in `scripts/smoke/owners.mjs` and add it to the `stack and cards` line of `.github/workflows/ci.yml` in one change.
- **#626's field questions:** built with the default (Gray and Putzolu's five-minute rule, Bennett's logical reversibility); RAIDR and Wirth's lean software are proposed in #646, not built.
- **The question on time** only joins levels that already hold six lenses (`MAX_AT`); at the chip it would push out Perfect fails, and its repaint at the block cannot be opened in the dive until a lens there makes room.

### The next architecture (`priority`)

- Machines' challenges (`GOALS` in `src/data/blocks.js`) are not in the game's `CHALLENGES`, so a win grows nothing on the island.
- A question asked at mind is refused by the ledger, which checks `DEPTHS` (`src/engines/ledger.js`), and the open port does not list it.
- Engines with no view yet: the cluster's network (`clusterNetwork` in `src/engines/aiserve.js`), the pipeline and its stalls (`schedule` in `src/engines/clockpower.js`), (the junction has its lab since #683, *One way through*). Light is one interferometer, not a mesh; the blueprint's spikes station still leads to Machines (`src/data/blueprint.js`), not to the spikes lab.
- The ledger's architecture attempts are all of the closed season 1, so the race's other runs and the lattice's attempt counts show nothing until someone keeps an attempt this season.
- **#700, evidence on every carrier**, part done (number formats at the mind, `format`, built 1 December): measured against claimed on every carrier, and the p-bit and superconducting carriers, change `EFFECT`/`CARRY` in `src/engines/arch.js`, which the season fingerprint covers, so they open a new season of the field's scores (the owner's call); the figures to file are in `docs/MACHINES.md`. No view shows the formats yet (the mind row of `src/v2/stack/view.js` shows `bits` only).
- Innovation entries not yet a dial or drawn: the record's plan passes `through` and a bond (#749), but a print route and a resist are not yet choices of your stack, so it passes today's route; the bond has no picture; the cost per billion transistors shows on the chip as made (#770), not on the as-used face (`src/v2/stack/model.js`); the guesses `WRITES`, `HBM_W` and `R_TWO` are not in `GUESSES` (`src/data/fidelity.js` accepts only carry parameters in `GUESSES`; the poster's and the world's guesses stand in `POSTER_GUESSES` and `WORLD_GUESSES` beside it).
- The model cards and a part's lineage show on Your stack's rung cards since #751 (*Made from*, *The model*); not yet in the studio, the line, the ledger's pages or the question cards. `src/engines/spec.js` keeps its own copy of the converter's figure of merit because `src/engines/analog.js` belongs to the labs' views in `scripts/smoke/owners.mjs`.
- Grow an architecture on the open port with agents proposing forks (ROADMAP "First", after #613): not filed.

### The main thread and one world (`priority`)

- The 90-second test with three real newcomers is still to do (`docs/ONE-WORLD.md` §7 has the walk of 30 November).
- The engines' guesses (`heat-limit`, `bond-rate`) have no dial drawn in a view yet; the port's `carryOut` (`src/engines/api.js`) gives pace and `by` but not `linked`, and `docs/MCP.md`'s `what_if` row does not list `bond-rate`.
- A carry from the first page's last block moves the camera to the gate with the question's lens open; whether it should stay on the chip is the owner's call.

### The first page

- On a phone the landing leaves an empty strip between the square and the count, where Moore's law will rise; the source mark after the landing line can wrap alone in Spanish and French.
- On a phone the way back to the chip is the small chip in the bar, which a newcomer may not find; the phone's block buttons say "the leak" where the desktop says "The leak".
- The moments in the fifty years play by themselves since #755 (nothing to tap or drag). On touch, nothing lights when a block card's sentence is tapped (left as built in #637).
- From the review of 2 December: on a phone the end of a wall's card stays under *The whole chip* (#776, priority); the power wall's "J an answer" and its lens's figure disagree (#779). `base.css` + `hold.css` are at about 57.3 of 60 KB.

### The core questions

- The three `home.js` files are renamed for what they hold (#679): `src/data/stationmap.js`, `src/engines/stationmap.js`, `src/v2/blueprint.js`. Still named for the old home: the words `home.q.*` (the core questions themselves), `createHome`, `tests/home.test.mjs`; and the `frame.js`/`frame2.js` pair (items 3 to 6 of #642's list, not filed).
- The question on time is not yet on the stack's repaint (`src/engines/stacklens.js`) and has no `RISES` row.

### The ledger, the port, facts and words

- The engines `timing`, `rules`, `verilog` and `bits` are not in the open port (`src/engines/api.js`, `scripts/mcp.mjs`).
- Your stack's words are English only (no `stack.json` under `src/i18n/<lang>/`; the ghost run's `sk.ghost.*` too).
- Energy per token is played in the island's place card, not at the rack in the flight (`doHome` in `src/engines/way.js` knows only the bench, the dive and the line).

### Checks and tools

- Local smoke runs use fallback fonts (Google Fonts is blocked in the cloud sandbox) and miss overflows that CI's real web fonts show; serve the fonts from npm's `@fontsource` packages to reproduce CI.
- `explore-phone` now opens every lab (#606) and takes about 370 s on CI instead of 69 s.
- `ways`' studio steps (`#/bench/check`) and `flights`' hand-back failed once each on a slow CI runner tonight and passed on a rerun.

### For the owner: models to decide

- The bar ([FINISHED.md](FINISHED.md)) waits for the owner's look at the live block before it is used on another level.
- `cleanOne` in `src/engines/lens.js` draws noise far larger than a real chip's (the words say so); it drives the Digital meets physical chain, Listen's *too hot* and the ear test, and a real fix redesigns them.
- The Efficiency lens starts from one person at a time (about 10,000 J per AI answer); a served prompt is measured nearer 860 J (`ai-prompt-energy`). Whether it starts from a served batch is the owner's choice; since #669 the lens draws both, side by side, with the assumption that differs put as a question.
- Listen's levels and timing are guesses (`SOUND` in `src/engines/listen.js`).

### Ideas still to bring over

- From the first site (the branch `before`): the economics of a chip, the memory wall at Use, die photos at the dives' own chips, the energy floor; the words already brought over wait in `src/data/waiting-words.json`. From the idea bank ([IDEAS.md](IDEAS.md)): Attack your own chip, Read a real open chip, Root cause across the stack, Number sense, This month, playable.

## Know before you start

- **The first page's budgets:** under 420 KB of JavaScript before its idle preload, which has only about 1 KB left (#637 freed about 0.65 KB by moving the block cards' data into the lazy `holdcard.js`; measure with the `home` smoke section), and `base.css` + `hold.css` under 60 KB, 58,355 B since #637, so about 3 KB left. Anything new on the first page loads after it has drawn, as `src/v2/holdisle.js` and `src/v2/holdnotes.js` do, or takes something out first.
- The smoke test plays every lab to its win (`playLab` in `scripts/smoke/labs.mjs`, each lab's own moves in `scripts/smoke/labs/<lab>.mjs`): it polls with `evaluate`, because `waitForFunction` does not wait for an async predicate, and it reads the challenge's own card (`.player[data-ch="<id>"]`).
- Run `npm test` before every push. CI also runs the browser smoke test (`npm run test:browser`) on desktop and phone with a software renderer. It is slow (on CI it runs as five groups side by side, about 4 to 9 minutes each; one run alone takes far longer on a small machine), so its checks poll instead of waiting fixed times.
- Locally, install Playwright with `npm install --no-save playwright` (never commit `node_modules`). `localStorage['osl-quality']` set to `'flat'` skips 3D for speed; `'keep'` forces it.
- Several sessions in parallel work when their tasks touch different files. Since #312 most work has files of its own; where sessions still meet (the labs' list `src/data/labs/index.js`, `src/data/frame.js`, the word files and `AREAS`, the shared sheets) is in [WORKFLOW.md](WORKFLOW.md). Merge one pull request at a time and update the others' branches.
