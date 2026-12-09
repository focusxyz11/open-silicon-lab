# Machines from shared blocks

**What would you build if machines were assembled from shared blocks, for one person and one need?**

The question behind it: *when AI can assemble a machine for every need, what should people share, and what should
they decide?*

This replaces the idea of one standard computer that the community builds. It grows out of the build
(`src/data/build.js`, "a small open computer on a shared chip, around a RISC-V core"): its pieces become the first
blocks, and the RISC-V core becomes one block family. The name is a working name. On the site, "commons" already
means the community's record (the ledger), so it is not used here.

## Why it is open

- **Diverse against shared.** A machine built for one need fits it far better than a standard one, but people only
  build on each other's work when they share something. The grammar has to be small enough to share and rich enough
  to allow almost anything.
- **Flexible against efficient.** A block as software can change at any time. As a circuit it runs far cheaper, but it
  is fixed. Where the line between them falls has no fixed answer, and now an AI can redraw it for every need.
- **AI assembles against people decide.** An AI can try more combinations than any person. Only people know what a
  need is really for, and someone has to check what the AI built.

## What it is

- **Blocks**: the parts anyone can add (a sensor input, a learner, an adder, a memory, a counter, a voter, a parity
  check, a RISC-V core). Each can take several forms: software, a circuit, or new matter.
- **The shared grammar**: what everyone shares instead of a standard machine. How blocks connect (their ports, and
  what flows through them: a signal, a number, a bit) and how each is checked (a piece of the community's plan, or a
  lab's engine). A block run as software needs a core, made as a circuit, to run on.
- **A machine**: blocks assembled for one need, each in the form that need calls for.
- **AI-native**: a person brings the need; agents assemble (pick blocks and forms); engines check and the puzzles
  score; the person judges, picks the trade-off, or breaks it. Every machine leaves its blocks, forms and scores
  behind for the next need.

## What is built (first slice)

| | Where |
| --- | --- |
| The blocks, the grammar's port kinds, three needs (a hearing aid, a wildfire sensor, a Mars rover) | `src/data/blocks.js` |
| The engine: the grammar's check, a need's rules, the score, the agent | `src/engines/machine.js`, `tests/machine.test.mjs` |
| The place: the machine as a live block diagram, its layers, the agent's front, a challenge per need | `src/v2/machines.js`, `#/machines/<need>`, `#/machines/<need>/do`, `#/machines/<need>/<layer>` |
| The front, one drawing shared with two lenses meeting (#315) | `src/v2/front.js` |
| The challenges: two goals per need | `GOALS` in `src/data/blocks.js`; `play`, `bestFor`, `goalMisses`, `goalVerdict` in `src/engines/machine.js` |
| The ways in | the Lab's card on the island; the blueprint's stations (`src/data/blueprint.js`) and the map of stations (`src/data/stationmap.js`) |
| The browser check | `scripts/smoke.mjs`, section `machines` |

**How it is scored.** For the same work, software costs about 500 times a circuit made for it (a general-purpose chip
against a custom one, for video; `facts.json` `asic-vs-cpu`). A learner computing in memory costs what the energy
puzzle says it does where the need lives (#985, below). Each part's share of the work is a choice of the model, so the
energy is always a machine against itself (all as circuits), never in joules. Software and new matter can still change
after the machine is made; new matter is not exact.

**The energy and errors puzzles score machines (#985).** Each need names its place among the errors engine's
environments (`env`: a phone, a car, a data centre, a satellite), and each place carries the energy puzzle's job and
run for it (`ENVIRONMENTS` in `src/engines/errors.js`). Two of a machine's figures now come from those two engines,
never from a second model:

- **Computing in memory** costs the energy puzzle's own answer for the place with its arrays against the same answer
  without them (`cimCost(env)` in `src/engines/machine.js`: `budget(job, { ...run, cim: true }).total /
  budget(job, run).total`, `src/engines/budget.js`). The place decides: in a phone, whose numbers stream in from its
  memory chips, the arrays save about a quarter of a percent of the answer (0.998×); in a car or a satellite, whose
  numbers sit on the chip, they leave about 0.8% of it (0.008×); in a data centre, 0.98×. It replaced one fixed figure,
  the crossbar against a digital array alone (0.0032×), which counted the sums and never what feeds them.
- **The silent wrong answers** per billion are the errors puzzle's (`silentOf(need)`: `errors(env, plan).perBillion.silent`)
  for the place, with the protection the machine's own parts give (`protectionOf`, `PROTECTS`): a voter votes (the
  errors engine's three copies, `logic: 'tmr'`) and a parity check finds a flipped bit in what is stored (`memory:
  'parity'`). That mapping is a choice of the model; every form a voter or a parity check can take is exact, so the
  form does not change it. The hearing aid and the radio (a phone, no protection) let about 400 in a billion through;
  the wildfire sensor (a car, parity) about 0.28; the rover (a satellite, a voter) about 22,000, since in orbit most
  wrong answers come from flipped memory, which three copies of the logic never see.

The silent answers are shown (beside the score, with the way into *Catch the silent errors*), never weighed: they are not
in `beats`, `FIGURES`, the agent's front or the ledger's standings, so no standing moved with them. An agent sees them
as a person does: the open port's `machine_plan` returns them with every score (#1010, `scoreOut` in
`src/engines/api.js`: `silentPerBillion`, and `pace` as `{ low, high }`, `docs/MCP.md`). What moved is the
energy of every plan with a learner in memory:

| Need (place) | Learner in memory, before → now | The least energy (goal 1), before → now |
| --- | --- | --- |
| Hearing aid (a phone) | 0.19× → 1.00× (0.998) | 0.19× → 1.00×, the same plan |
| Wildfire sensor (a car) | 0.21× → 0.22× | 0.198× → 0.202×, the same plan |
| Mars rover (a satellite) | 0.20× → 0.21× | 0.191× → 0.195×, the same plan |
| Radio (a phone) | 0.45× → 1.00× | 11.8×, unchanged (its learner must reshape in 100 ns) |

Every need stays winnable with the same winning plans; the agent's fronts keep their size; counting guesses nothing
moved (living neurons and light lead there). The ledger's four hearing-aid attempts keep their standings (memory that
computes is still the cheapest on the front, now at 0.998×).

**The agent** tries every plan, keeps those that follow the grammar and meet the need, and offers the ones no other
beats on energy, change and exactness at once. It decides nothing.

## The place (#320)

The machine is the picture. On the stage (at the left on a desktop, pinned while the words scroll; first on a phone,
running top to bottom) the need's machine is drawn as a block diagram: each block's shape says its form (a circuit a
solid die with pins, software dashed lines of code with a dotted line to the core it runs on, a liquid fabric a soft
lattice of switches, new matter a hexagon with its kind's pattern), a glyph at its heart says what the block is, and
what flows along each wire (a signal, a number, a bit) moves along it. The need's rules sit on the blocks as small
marks (must still change, must be exact), red while broken. Changing a form changes the block on the picture with a
short motion. How sure the claim behind a form is (in products, shown in a lab, a guess) is one mark, on the block and
in every list of claims.

Nothing the page said before is lost: each section is a **layer opened from the machine** (the row under the
picture), and each repaints it: *What flows*; *Made in* (each block says where it is made, bought or configured, and
the stage says the days a try; the places to make it beside); *Reshaping* (each block says how fast it can change,
green or red against a job that changes every so often; the liquid map and the fabrics' claims beside); *How sure*
(the marks large; the claims of new matter beside); *Attempts* (the lab's curve and *Keep this attempt*); *Shared
blocks* (each block's ports; every shared block beside).

**The front.** The agent's offers stand on a chart of today's best compromises: energy across (less to the left),
parts that can still change up, filled when every part is exact; the line through them, the corner up and to the left
where nobody has a machine yet shaded, your machine the warm dot (a dashed ring while it does not work). A tap on one
of the four offers uses it. It is the same drawing as two lenses meeting at the block (`src/v2/front.js`).

**Do.** Each need has a challenge, played on the picture: its goal across the top of the stage (energy now, the least
it can be, the rules, the days a try), the parts and the places to make them beside, a hint, and why the winning
machine wins. The first goal is always to keep the need's rules with the least energy; the second is harder (the
hearing aid, the wildfire sensor, the radio and the outbreak test: a try within a week; the rover: its guide exact too). The engine
checks it (`play`): the least energy is worked out over every plan in every place, as the agent tries them, counting
only what is shown, so the scoring is unchanged. Goals won are kept in this browser only.

Each need's challenge is played at turn `niche` of the main thread (`turn: 'niche'` on `NEED_CHALLENGES`, #853). It is
judged by this engine, not `src/engines/spec.js`, which compares implementations of one spec and holds no need. In Do the
verdict is drawn both ways (#796, `goalVerdict`): what holds the machine stands as a wall, one at a time (a grammar rule,
a rule of the need, the goal's own rule, or energy above the least), in the panel, on the part it holds or on its meter;
each figure (energy, parts that can change, parts exact, days a try) is set against today's machine (`startPlan`): red
when more than 5% worse (`WORSE`, the stack's), green when better. A win is never hidden: the wall goes, the win shows,
and what it paid stays red. The Map's turn mark opens the first need not yet won (#906).

**A need won is a challenge won (#674).** Each need's challenge is one of the game's challenges, declared beside the
goals (`NEED_CHALLENGES` in `src/data/blocks.js`: its id, `machine-<need>`, the need, the question it opens and the
experiment it puts a target on) and gathered into `CHALLENGES` the way each lab's declaration is (`src/v2/loop.js`). It
stands at the Lab, where Machines is entered, and is won when every goal of its need is won, which only the engine says
(`play`: the least energy over every plan, never the position of a dial; `needWon`). The win is recorded like any other
(the machine's view tells the shell, which keeps it, counts it on the Map's "challenges done" and its dot, and says what
grew), and its address everywhere is the machine itself (`#/machines/<need>/do`). It grows the need's own machine as a
model at the Lab (`src/v2/growers/machines.js`): one block per part of the need, taller the more of the work it does,
the learner lit, the wires between them, and what the machine is for at one end (an ear's curve, a lookout mast, six
wheels, a radio's mast, a test strip on its stand). The first four stand south of the computer's floors and the outbreak
test's north-east of them, each on a spot no other growth at the Lab takes (`tests/needs.test.mjs`).

## Beyond today's chip (Invent)

The core idea *Invent* (simulate machines and kinds of matter that don't exist yet, and see where they break) starts
here, at the middle of three scales: a new switch, a new block, a new machine. A part's third form, new matter, is now
a choice of kinds (`src/data/inventions.js`):

| Kind | Can be made into | Changes | Exact | Rests on |
| --- | --- | --- | --- | --- |
| In memory | a learner | yes | no | the compute-in-memory engine (shown in a lab) |
| Light | a learner | yes | no | processors in use (in products), phase noise (engine), two guesses |
| Spikes | a learner | yes | no | spiking systems built (shown in a lab), cost with activity, one guess |
| Reversible | adder, counter, voter, parity | no | yes | a test chip's recovered energy (shown in a lab), one guess |
| Living | a learner | yes | no | a living-neuron computer on sale (in products), two guesses |
| Your switch | a learner, adder, counter, voter, parity | no | yes | the switch you invented at the switch level (the switch engine): its energy per switch against today's silicon fin, in products, shown in a lab or a guess |

Light's lab has a second challenge (#827): beyond one interferometer steering one weight, *A table of weights in
one pass of light* (`#/do/light-mesh`, `src/engines/mesh.js`) sets a rectangular mesh of them to a whole 4×4 table and
shows why a bigger mesh needs a quieter phase: each interferometer's phase error adds up along the light's path (the
most noise a table bears falls from 5° for 2 inputs to 2.5° for 4 and 1.5° for 8). The kind of matter still leads into
the first challenge (`#/do/light`); the claims about light do not read the mesh's engine yet.

**The honesty rule.** Every claim says how sure it is: in products, shown in a lab, or a guess, with its source (an
entry of `facts.json`) or the engine that computes it. A claim is a gain, a catch or a note. The energy is a range: if
the guesses hold (every gain, only the shown catches) and if they fail (only the shown gains, every catch). No claim
goes below the floor: erasing a bit costs at least kT ln 2 (`src/engines/floor.js`); reversible logic counts only its
answer's bits. The agent counts only what is shown unless the person tells it to count guesses, and the page shows why
that matters: counting guesses, a hearing aid's filter becomes living neurons at 0.18× to 82× the energy.

**The switch (#329).** *Invent a transistor* (`#/do/transistor`, at the switch level; `src/engines/switch.js`,
`src/v2/labs/switch.js`): choose a material (silicon, germanium, indium gallium arsenide, gallium nitride, molybdenum
disulfide, carbon nanotubes, graphene, or one you invent within the band the known materials make), a shape (flat, fin,
gate all around, a one-atom-thin sheet) and a way to switch (over a barrier, tunnelling, negative capacitance), and see
its switching curve against today's silicon fin and the 60 mV line. *Build machines from this switch* keeps it in this
browser; a machine's block can then be new matter of the kind *Your switch*. The plan carries the switch as a short word
(`plan.sw`, `specKey`), so the score, the agent, the goals' least energy and an attempt kept in the ledger all count the
same switch: a circuit of silicon with its gate all around spends about 84% of a fin's energy per switch, and the
machine's energy falls with it. A switch that never turns off, or a known material the line melts (germanium in the
1,050 °C anneal) or that has no holes for a pair, cannot be made: the fab's rule breaks. An invented material is a guess
to a machine, whatever its band: its gain counts only if the guesses hold.
*Make it your chip's switch* (#611) also makes it the switch your stack is built from: its switch rung and every rung
above take their voltage, energy and speed from it (`keepSwitch` in `src/v2/stack/keep.js`, `docs/CHIP.md`). Below the
curve, *The 60 mV front* (#612) shows every switch attempt the ledger keeps as a point by its swing and its energy
against silicon, its size its speed: a `try` entry with `sw` (the same short word), checked by the switch engine, a guess
drawn dotted and beating nothing (`switchAttemptsAt` in `src/engines/ledger.js`). The front weighs four counts since
9 December 2026 (#1194, `FRONT_AXES` in `src/engines/switch.js`): a steeper swing, less energy, more speed, and how sure
it is to be made (`READY`: in products, shown in a lab, a material of your own nobody has made). A switch is on it while
no other is as good on all four and better on one. Before, it weighed swing and energy alone, and an AI with only the
port beat it by switching silicon's gate-all-around switch to tunnelling, at under 1% of silicon's speed: now that switch
joins the front beside the ferroelectric one and pushes nothing off. No switch the engine knows wins on all four, so
which point to build on is a person's judgment; the lab says where yours would stand (behind, beside or ahead) before
you keep it. The attempts kept before replay with the states they had (`tests/switchledger.test.mjs`).
*Keep this switch on the front* adds yours, signed; agents try and keep switches through the open port (`try_switch`).

**The architecture (the third scale).** *Grow an architecture that does not exist yet* (`#/do/archniche`, then
`#/do/archspread`, at the Lab; `src/engines/arch.js`, `src/v2/labs/arch.js`; reached from Machines by *One scale up*). Today's
computer is one recipe of four genes out of 560 (400 until season 3): where it computes (memory far, near, in the memory, values flowing
through a mesh), what carries a value (charge, light, spikes, reversible charge, living cells, p-bits, superconducting logic), how it is told what to do (a
program, a graph laid out once, events, learning, one job) and its shape (a few big cores, a grid, stacked layers, a swarm).
Ten recipes have been built (each resting on an entry of `facts.json`: the graphics chip, a custom chip, a tensor chip, a
wafer-scale chip, a photonic processor, a neuromorphic system, a compute-in-memory chip, a living-neuron computer, a
reversible test chip); the map in the lab shows them among the hundreds nobody has tried. The lesson is a shape, so the lab is
marked an idea drawn: a new recipe starts far behind (its directions of improvement start low where its genes differ from
today's), and grows only with attempts, each doubling multiplying a direction by the same factor (Wright's law's shape,
`facts.json wright-law`); attempts come from people, people come from investing in them and from winning (others join a
winner); today's computer keeps improving a little each year. Six needs judge it (Machines' four, any program, a large
model), each weighing five traits the genes change. The engine suggests where this year's attempts would help most;
agents propose forks after your first year (think first), each one gene changed and scored by the engine, and a fork loses
what was learned in the directions that gene leads; the person decides. Goals: a recipe nobody has built, at least two genes
from today's, beats today's computer at one need within 25 years, then at three at once within 40.

An attempt is kept in the ledger (#410): *Keep this attempt* writes a `try` entry with `arch`, its history (the recipe it
started from, the focus of each year, the forks and stepping stones between years in order) and the needs its recipe wins
at the end. `src/engines/ledger.js` grows it again with the same engine (`replay` in `src/engines/arch.js`) and refuses a
claimed win the replay does not reach. The map shows the recipes the ledger holds, people's and agents' apart; the first
attempt to win with a recipe rings its square, and the first to win a need with a recipe nobody has built holds that niche
(first in an empty niche counts most), from the entries alone. Agents join through the open port (`grow_architecture`,
`architecture_forks`, `submit_architecture`, `docs/MCP.md`); the lab runs none.
On your stack's race (the curve of your best need against the attempts so far, `curveHtml` in `src/v2/stack/grow.js`),
the ledger's attempts at the same recipe this season are drawn as other runs (#613): faint lines behind yours,
people's solid and agents' dashed, an attempt you kept marked, never ranked (`ghosts`, from `ledgerAttempts` in
`src/engines/population.js`, which grows each again with the engine). The port answers exactly as the lab does for the
same history: `grow_architecture` scores it with the same `scoreOf`, `winsOf` and `goalOf` the stack shows, and
`submit_architecture` writes the entry *Keep this attempt* writes (`histClaim` with the engine's season); reading the
attempts is `architecture_field` and `list_ledger` (tested in `tests/archport.test.mjs`).

**The graveyard of machines (#1159, #1162).** Machines that were built and lost (the Lisp machine, the Manchester and MIT
dataflow machines, the Connection Machine, Itanium, Cell) are recipes of the same space (`GRAVES` in `src/engines/arch.js`,
each with its death year and its cause: sourced in `facts.json`, or a marked guess drawn dotted). In Your stack's Do, under
the two goals of Grow an architecture (`src/v2/stack/graves.js`, wired from `growHtml` in `src/v2/stack/grow.js`), a dial of
three calendar years (1990, 2008, 2026, one in each era the engine knows) judges every grave again with `graveAt`: the era's
bar is today's computer's yearly growth then (Hennessy and Patterson's 52%, 23% and 3%, `facts.json perf-growth-eras`) over
the three years a special machine took to build, and the era's work is the model's guess (no large model before 2026). The
graves are hollow marks on a small front, each one's best need against today's computer, solid where the engine says it
climbs (in 2026 the dataflow machine at the wildfire watch and the Connection Machine at the rover); the Lisp machine and
Itanium make today's four choices, so they sit level with it and what killed them lies outside the four genes. A grave
opened says what it was, the engine's verdict in that year and what killed it, with its source. The challenge comes first:
*Back from the graveyard* (`archgrave`, `#/do/archgrave`, a door like the other two) asks you to carry a lost machine's
recipe into your stack (*Carry it into your stack* sets its genes through the view's own routes and starts it from its
first year), change at most one gene to something new (never back to today's choice), and grow it until it beats today's
computer at one need within 25 years, nobody having built it and two genes from today's. The goal is archniche's
(`goalOf`) plus *from a lost machine* (`nearGrave` in `graves.js`): no new table, so no season moves. Which grave, which
gene and where to spend the years are yours; the engine judges. Met in your stack it is won there at once, like the other
two (`goals()` in `src/v2/stack/view.js` reads `graves.js goalOf`, #1235), and at its door as before; *Claim it* stays only
for a stack kept in this browser that met it before and has not grown since. The attempt is kept in the ledger like any
other and credited there when it beats your best or the field's. On the field's own canvas (#1235) each grave is a
headstone standing on its recipe's plot, in the need it comes closest at in the dial's year (`fieldMarks` and `drawMark`
in `graves.js`, drawn by `drawGround` in `view.js`): hollow below today's computer, solid where `graveAt` says it climbs,
its outline dotted where the cause is a guess, a bar across where its four choices are today's. On today's computer's band
and on your own plot the graves stand beside the plot, not on it (the Lisp machine and Itanium share today's plot). The
plot's line under the pointer, and the keyboard's mirror, say each grave's verdict that year.

Agents propose forks on the open port (#823): a fork is an attempt too, a `try` entry with `arch` and `forkOf` naming a kept
attempt of the season. Its history is the parent's up to a year (the same start and stones, every year's focus before it,
every change the parent made up to it), then exactly one gene changed at that year, then grown on as its proposer likes.
The ledger checks it with the engine (`forkWhy` in `src/engines/ledger.js`) besides the attempt's own rules (the season,
`DAY_CAP`, *same*, a claimed win reached), and refuses each wrong one with its reason (`forkOf`, `forkSeason`, `forkPast`,
`forkGenes`); its facts name the fork (`fork: { of, at, gene, option, from }`, `from` the recipe the parent stood at then),
and the ledger keeps the forks on each attempt, people's and agents' apart (`forksOn`). The port writes one
(`propose_fork`, `proposeFork` in `src/engines/api.js`), `architecture_forks` lists the ledger's forks made at the recipe a
history stands at beside the engine's own, and `frontier` lists the kept attempts no fork has tried (kind `fork`). On Your
stack, *Ask the agents* shows the engine's forks and then the ledger's forks made at the recipe your attempt stands at, each
naming who proposed it and how AI was used (`ledgerForks` in `src/v2/stack/grow.js`); *Take it* is the same fork as an
engine's (`forkOf`), so the port's history and the stack's are one (`tests/archfork.test.mjs`). Nothing is ranked or voted:
agents propose, you decide. Every attempt the ledger holds today is from a closed season, so the list is empty until
someone keeps one this season.

**Every architecture on one map (#866).** The framework's paths are families of routes on one map, not new sections:
**from logic to RISC-V to a next-generation intelligent computer** (all seven rungs, structure set by people: today's
computer and the chips beside it), **from matter to intelligent things** and **from molecules to living logic** (the
matter learns without gates and passes rungs by), **from physics directly to compute** (a carrier whose physics does the
sum, passing the rungs it does not need), and the next big question (core question #863), **from AI-native to
physics-native and self-evolving**: the move up and to the right. Every recipe and every attempt stands on it by two
coordinates, derived in `src/engines/arch.js`, never typed per recipe, and never read by the scores (they are not in
`tables()`, so no season moves with them):

- **`route`, the rungs it keeps** (`routeOf`; `passedOf` the ones it goes past): all seven for today's computer, fewer
  where the carrier's matter goes past a layer without building it, the lattice's cells marked *past*
  (`passedBy` in `src/data/lattice.js`; rungs and layers are one ladder, `LAYER` in `src/data/path.js`). A matter
  passes a layer for one of two reasons (`PAST`, #888), and a cell says which: it **learns without gates** (`'past'`:
  living neurons keep atom, machine, mind; DNA passes the switch), or its **physics does the layer's work directly**
  (`{ past: [facts] }`, marked only with a fact whose source shows it, measured or refereed, never a claim or a guess).
  Light is the first: it passes the switch and the gate (atom, block, chip, machine, mind kept): the switch by passive
  printed layers that recognise digits by diffraction alone, with nothing that switches (`past-light-diffractive`, Lin
  et al., Science 2018), the gate by a mesh of interferometers on a chip that multiplies by interfering
  (`past-light-interference`, Shen et al., Nature Photonics 2017; its nonlinear step was still electronic). Superconducting logic builds its gates (Josephson junctions in single-flux-quantum
  logic), so no fact marks its logic or sums past and they stay open. **P-bits have a column of their own** (#910,
  *P-bits*, beside silicon): they are made in silicon (`CARRY`'s matter, unchanged) but their cells are read in their
  own column (`COLUMN`, `columnOf` in `arch.js`), so a cell past for them is not past for every silicon design. Each
  cell is real by a refereed fact or open: the physics, a magnet that flips by room-temperature heat on a transistor
  whose gate tunes it (`pbits-core-2024`, Daniel et al., Nature Communications 2024); the switch and the sums, eight
  p-bits from MRAM junctions that factored integers up to 945 (`pbits-factor-2019`, Borders et al., Nature 2019); the
  machine, 80 junctions that found a near-best 70-city route (`pbits-tsp-2024`, Si et al., Nature Communications 2024).
  **None is past yet:** a p-bit's thermal flip replaces the random-number gates a CMOS p-bit needs, but every network so
  far sums its bits' votes in a microcontroller or other CMOS beside them, so the gates between the bits are still
  there, and logic stays open with that question. The first step toward passing it is a pair of p-bits coupled by
  analog circuits with no microprocessor between them (Gibeault et al., Physical Review Applied 2024,
  arXiv:2312.13171); a network doing a layer's work that way, refereed, would mark the cell. So p-bits keep all seven
  rungs, set by `people` (or `search`, or `use` if told by learning) like any recipe. The carry contract's `skips` are the rungs passed by
  learning, the ones Your stack builds that way (`src/engines/path.js`), and the tests hold them to the lattice; a rung
  passed directly is on the lattice and the map only, and the stack still builds light's switch and gate until a new
  season adopts the shorter route into `CARRY` (a change of the scores' tables, so of the print).
  **Decided by the owner, 4 December 2026 (#912): option 1.** Light's shorter route stays map-only until the next season starts; that season's `CARRY` gives light its `skips`, and the tests then assert again that `skips` equal every past cell. Nothing changes now: the season's fingerprint and scores stand.
- **`set`, when and by whom its structure is set** (`setOf`, `SETS`): `people`, once, by design; `search`, found by an
  AI or a search program (a ledger entry made `ai` or `program`, an agent's attempt or fork, #823); `use`, it changes
  while it runs (told by learning, its weights learned in its own cells as in `mortal.js` or settled as in `settle.js`,
  or made of a matter that learns without gates; a matter that computes directly is set once, like a gate, so light
  is `people` or `search` unless it learns). The last to set it counts: a recipe that learns in use is `use`
  whoever found it. A built recipe has no entry, so it is `people` unless it learns in use (today the compute-in-memory
  learner and the living-neuron computer).

The field (`src/engines/population.js`) gives every point both, and `mapOf` lays them out: across, the rungs kept (seven
at the left, fewer to the right); up, when the structure is set (people, search, use), each cell with how many of the
560 recipes stand there and how many built recipes and attempts. The open port's `architecture_field` returns both for
every attempt and built recipe, and the map. Since #888 it has three columns: seven rungs, five (light, 80 recipes and
the photonic landmark, set by people) and three (living cells). **Its top right, physics-native and self-evolving, is
mostly empty:** 96 recipes (living cells, which learn in use, and light told by learning), one built point (the
living-neuron computer), no attempt yet. It is counted,
never filled. The map is drawn on Your stack's field since #867 (`src/v2/stack/map.js`).

**Next in Invent:** the machine (a new machine and its code invented together, against the hardware lottery). Anyone can raise a claim with a source or lower it with a break; machine attempts are kept in the ledger now
(see Moore's law for ideas), claims are next.

**Can a new machine survive long enough to get good?** The world's model (#731, `src/engines/world.js`, a prototype: `docs/prototypes/731/`, its picture on the branch `claude/proto-731`) says what learning curves and lock-in do to a newcomer if its guesses hold, and checks itself against the hardware lottery's shape.

## Liquid hardware

Hardware is fixed and only software changes: that is the line this part of the lab melts. A block can now be a
**liquid fabric** (`src/data/liquid.js`), rewired after it is made: exact like a circuit, changeable like software.
It is bought ready-made and configured, so it never waits on a fab: a try is a new configuration, a day.

| Fabric | Energy against a circuit | Rewires in | Rests on |
| --- | --- | --- | --- |
| Rewired by bits (FPGA) | about 14× (in products) | 324 µs – 209 ms (in products) | Kuon and Rose 2007; a measured partial rewiring |
| Rewired by words (coarse-grained array) | 3× (a guess) | every clock tick, 1 ns (shown in a lab) | the HyCUBE test chip |
| Rewired on the fly | 1.5× (a guess) | 50 ns (a guess) | DARPA PROWESS's goal |

A guessed fabric that fails is no better than an FPGA. The engine adds a need rule, **keep**: a need whose job
changes every so often (`every`, in seconds) needs its changing parts to reshape that fast (software switches
programs in about a microsecond, changeable new matter rewrites in about a millisecond: choices of the model). A new
need, **a radio that listens everywhere**, changes every 100 ns: software and FPGAs miss it, an array rewired every
tick keeps up (shown in a lab), the goal keeps up only if the guesses hold. The page draws a map of how fast each
part can reshape against what it costs, with the empty corner (fast to reshape, costs like a circuit) and the line
the need draws; and it links to the Evolve lab, after Thompson's 1996 circuit evolved on an FPGA that nobody could
fully explain. Because a fabric is exact, changeable and a try a day, it now beats plain software on energy wherever
speed of switching is not asked: on the hearing aid the agent offers an FPGA beside memory that computes.

**Rewiring is spent (#984).** A part that reshapes does no work while it rewires. Where a need's job changes every so
often (`every`), each part that must change rewires that often and loses its reshaping time over `every` of its time
(`reshapeOf`: low if the guesses hold, high if they fail; at most all of it); the machine loses each such part's share
of the work times that (`rewiring(need, plan)` in `src/engines/machine.js`; the share of the work is the model's
choice, as for the energy). What is left is the machine's **pace** (`score.pace`, with `paceLow` and `paceHigh`), shown
on the Reshaping layer, where a fabric is chosen: under each fabric in use the share of its parts' time spent
rewiring, and on the ribbon the share the machine works. A part fixed once made never rewires (it misses the need's
rule instead), so a machine with nothing reshaping, or a need whose job never changes, keeps its whole pace in every
fab: only the radio has a changing job, and no rate is invented for the others. On the radio, arrays rewired every
tick lose 1 ns of every 100 ns, 0.8% of the machine's time; the guessed 50 ns fabric keeps up only if the guesses
hold, and then spends half its parts' time rewiring (the machine works 58% of its time). The pace is shown, never
weighed: it is not in `beats`, `FIGURES`, the agent's front or the ledger's standings.

## Fab on a desk

A try that runs as software can change the same day. Anything else has to be made first, and *where* it is made sets
how many tries fit in a year. A machine's plan now names a place to make its parts (`src/data/fabs.js`):

| Place | Makes | Days a try | A line costs, against a giant fab | Rests on |
| --- | --- | --- | --- | --- |
| A giant fab | every form but living matter | 150–176 (computed) | 1, the yardstick | the factory row's turnaround (`fab.js turnaround`), inside Pragmatic's 18–26 weeks |
| A small fab | circuits | 3–14 (a guess) | 1/1,000–1/100 (in products) | Minimal Fab (AIST, Yokogawa) |
| A flexible line | circuits | 2–7 (in products) | 1/100 (the maker's claim) | Pragmatic FlexLogic: under 48 hours a run |
| A fab on a desk | circuits | 1–7 (a guess) | 1/10,000 (a guess) | a garage chip of 1,200 transistors; Fab2's "fab fab" |

Parts anyone can buy (a sensor, a memory, a core: `stock` in `src/data/blocks.js`) are bought, not made; living matter
is grown, and its days are not known, so they count as never. The giant fab's days are the factory row's own turnaround (#1209, 9 December
2026): the masks, today's line run 85% full for a 7 nm-class and a 5 nm-class chip, and assembly and test, one model for
both (`GIANT_DAYS` in `src/data/fabs.js`, `turnaround` in `src/engines/fab.js`); the days to make the masks in it are a
guess (`fab-mask-days`, 10 to 35 days, in `FAB_WAY_GUESSES`). The engine adds a rule, **fab** (a place makes only
what it makes), a range of days a try (if a guessed number fails, the days are not known) and tries a year. The agent
now weighs four things at once: energy, change, exactness and days.

**A part's energy depends on where it is made (#928).** A switching step costs about C V², and the charge a gate holds
grows with the line's feature (with the field held constant, the gate's area goes as the feature squared and its
insulator's thickness as the feature, so C as the feature). So a made part spends its line's factor against the giant
fab's, (feature / 45 nm) × (supply / 0.9 V)², computed in `src/engines/machine.js` (`lineFactor`), never fitted; the
giant fab is the yardstick (the 45 nm table at 0.9 V every energy here is counted on), exactly 1. Software, bought,
grown and configured parts keep their energy.

| Place | Its line | A step, against a giant fab | Rests on |
| --- | --- | --- | --- |
| A giant fab | 45 nm, 0.9 V | 1, the yardstick | Horowitz, ISSCC 2014 (the 45 nm table) |
| A small fab | 1 µm gate, 1.7–3 V | about 250 (at 3 V, the dearer end) | Khumpuang and Hara, IEEE TSM 2015; Yokogawa's case study with JAXA |
| A flexible line | 0.6 µm, 3 V | about 150, at least: its one kind of transistor also burns power standing still | Flex-RV (Nature, 2024) |
| A fab on a desk | 10 µm, 3–15 V (a guess, 5 V) | about 2,500–62,000, about 6,900 at 5 V | a garage chip; its supply is `FAB_GUESSES` in `src/data/fidelity.js` |

A guessed supply widens a machine's range (the cheap end if the guesses hold, the dear end if they fail). What it shows:
on today's lines a fast line buys tries with energy, and a fabric bought and configured in a day (an FPGA, about 14 times
a circuit) beats every part made on one, so the agent's front holds the giant fab's cheapest beside a try a day, and no
fast line, guesses or not (`tests/machine.test.mjs`), wherever a fabric can stand in for every made part. Two challenges'
second goals moved with it: the wildfire sensor and the radio within a week are now won with fabrics, where a flexible
line won before. The ledger's attempts were all made in a giant fab, so no standing changed.

**A need where a fast line's tries matter more than its energy (#983).** The point of the place is that tries are
scarce: *can a new kind of computer survive long enough to get good?* So one need's goal is a deadline in tries, not a
ceiling in energy: **a test for a new outbreak** (`outbreak` in `src/data/blocks.js`; a phone's place, read now and then).
Its sensing part is a new block, a **probe**: a sensing circuit made for one target, its electrodes and the circuit that
reads them on one piece. Nobody sells one for a marker that is new, so it is not `stock`, and no fabric or new matter
can sense, so a circuit is its only form (in no `mattersFor` or liquid `ON` list). Its reader (a learner) must learn
again as the outbreak changes. Every plan makes the probe, so every plan waits on a fab, and none takes a day. Its challenge
opens the clean room's stop (`make.clean`) and puts a target on *Through the factory in time* (`make-months`: how long a
wafer waits), filed under the question on time.

| Counting | On the agent's front | |
| --- | --- | --- |
| What is shown (the default) | the giant fab's cheapest (the reader as spiking neurons, about 0.44×, 126–182 days); a fabric reader in the giant fab (about 8.8×, every part exact); the **flexible line** (the probe made there, the reader an FPGA bought and configured: about 38×, 2–7 days) | the small fab's and the desk's days are guesses, so never |
| Guesses too | the same, and a **fab on a desk** (a day a try, if its guess holds; about 490× at its cheap end) | the small fab never: the flexible line beats it for the same plan on days (2 against 3) and energy (about 150 against 250 a step) |

Its two goals: the least energy (won in a giant fab), then the same within a week, which only the flexible line meets,
at about 88 times the energy of the least: the week is paid for in energy, red against today's machine, and won. The
need's numbers (the parts' shares of the work, its place, how often it is read) are choices of the model, like every
need's; no factor is fitted, and the line's factor is the one above. Read the issue's "a giant-fab and a small-fab plan"
as a plan made on a fast line: with sourced figures the flexible line beats the small fab on both days and energy, so a
fab on a desk stands only under marked guesses.

A need added to Machines no longer changes the architecture engine's season print: `tables()` in `src/engines/arch.js`
lists the activity of the machine needs that engine scores (its own `NEEDS`) only, so season 3's print is unchanged
(`tests/arch.test.mjs`). Whether the outbreak test joins the architecture engine's needs is a new season, the owner's call.

## Moore's law for ideas

Moore's law counts years, and keeping its pace now takes more than 18 times the researchers of the early 1970s (Bloom
et al., 2020). Wright's law counts things made, and it forecast 62 technologies best (Nagy et al., 2013). The lab's
curve counts **attempts**.

- An attempt at a machine is a `try` entry in the ledger with `machine` (the need) and `plan` (a form for each part,
  and a place to make them). `src/engines/ledger.js` checks it with the machine engine: it must follow the grammar,
  meet its need and be new (a plan with nothing to make is the same in every place). Its facts are the engine's score,
  counting only what is shown.
- Standings come from the scores alone: an attempt is on the frontier while no other beats it on energy, change,
  exactness and days; the best is the cheapest there.
- `labCurve(W, need)`: every attempt in order, its energy and the best so far; the law is a straight line through the
  best so far against the attempts so far, both on log scales (the share the best falls by each time the attempts
  double). It needs three attempts and a best that has moved.
- The page draws the curve, where your machine would land, and how long doubling the attempts would take at your
  machine's pace. *Keep this attempt* keeps it as a draft with its slip into the ledger, like every entry. Four
  example attempts at the hearing aid start the curve.
- This is where the two ideas meet: faster tries (a fab on a desk) mean more attempts a year, and more attempts move
  the curve.

## Innovations on every rung (#693)

The kinds of new matter above are one sort of innovation. Since 1 December 2026 the same file,
`src/data/inventions.js`, is the **one home for every innovation**, on any rung of Your stack or on the line: a wire
metal, a memory device, a cooler or a print route is an entry like a kind of matter is (plan #691, option 1: an
innovation is a change to a rung's contract). `INNOVATIONS` is the kinds of matter (`MATTERS`, the machine rung, their
claims changing a part's energy) followed by the other entries (`ENTRIES`). Each entry says:

- **rung**: the rung it enters (`src/data/path.js` `RUNGS`), or `line:<station>`;
- **changes**: which carry numbers it moves (`rung.field`, the contract of `HANDS`) and by what factor, or that an engine
  computes it (`engine`, with the facts it rests on), or a guess the carry takes as a parameter (`assume:<id>`, the
  carry's what-ifs: data the engine can already read);
- **evidence**, per change and kept apart: `measured` (a fact of kind reported) and `claimed` (claim, estimate or
  projection) are **two numbers**, never one correcting the other; a `guess` is written down and counts only when
  guesses do; a range is read at its cautious end;
- **catch**: what it costs elsewhere, as a change of kind `catch` (heat, wafer cost, the station's time);
- **station**: what it forces on the line;
- **shows**: where it shows, its rung and face, its lattice cells, the dive's stop that names what people are trying,
  its station and its core questions (`innovationsAt(place)` lists what a place points to).

**The filter** (`problemsOf` in `src/engines/machine.js`, `tests/innovations.test.mjs`): every change names the number it
moves and its evidence, and an entry that moves no carry number must be `kind: 'note'`, so the lab stays a lab and not a
catalogue. **Connect, don't add:** every entry must be reachable from a place the lab already has (a rung's face, a
lattice cell, a stop, a station or a core question); an entry nothing points to fails the test.

**The engine** (`src/engines/machine.js`): `innovate(rung, hands, entry, { side, way, guesses })` applies an entry's
changes to one rung's contract on one side of its evidence (measured or claimed), one way at a time where its makers
offer one or the other (TSMC's "faster *or* less power"); `assumeOf(entry, side, guessNow)` turns its changes on the
carry's guesses into a what-if `carry(stack, { assume })` runs as it is.

**The worked example, backside power at the chip** (`bspdn`): the A16 claims (8–10% faster or 15–20% less power, 7–10%
denser: `bspdn-a16-gains`, claim) beside Intel's measured test chip (more than 5% faster: `bspdn-powervia-test`,
reported); its heat catch (hotspots up to 14 °C hotter, an imec model: `bspdn-heat`, estimate) as a lower heat limit for
the same cooler, run by the carry's `heat-limit` what-if without a line of its own in `src/engines/path.js`; a wafer
that costs more, held as a guess (no source gives it); and the bond station it forces on the line (`docs/CHIP.md`).
Built since: the carry takes it as a choice of your stack, the toggle *How the chip is fed* at the chip rung (#748,
`src/v2/stack/view.js`), and reads its hotspot through `hotOf` in `src/engines/path.js`; its stop (`fail.board`) now
names it among what people are trying (#1169). The entry's changes still run through `innovate` on the carry's
contract and through the carry's what-if.

**The package's innovations and the mind's number formats** (#698, #700, 1 December 2026). The package gains entries in
the same home: bonds at 1 µm die-to-wafer and 0.2 µm wafer-to-wafer (`hybrid-d2w`, `hybrid-w2w`, each a choice of the
machine's `pitch`, their links computed by the tiers model, the route's compounding yield a note), the link ladder's
UCIe 3.0, fan-out bridge and co-packaged optics (`ucie-3`, `fo-bridge`, `cpo`: notes holding their `link`, read by
`src/engines/tiers.js` `linkOf`) and the substrates (`glass-core`, `panel`: notes). The mind's weights take a **number
format** (`format`, a fine setting of the mind; `src/data/path.js` `FORMATS`): plain integers at `bits` as today, or
MXINT8, MXFP6, MXFP4 or NVFP4, each with its shared scale fetched and its accuracy rule as measured (MXINT8 about FP32;
MXFP6 about FP32 once finetuned; MXFP4 cast directly collapses the lab's small network to a guess, and the mind says so,
`more.collapsed`; NVFP4 about FP8 with its recipe: `fmt-mx`, `fmt-nvfp4`), and every answer's energy is given at
Google's two boundaries, the chips' and the whole system's 2.4 times (`more.boundary`, `fmt-google-answer`, a claim).
The stack view's mind row draws the formats (#700, part 2): a choice of format beside the bits (the bits only for plain
integers, since a format sets its own width), its measured rule said under it, a direct cast to MXFP4 said as a warning
with how often the network is still right, one answer's energy at the two boundaries, and the plate names the format.

**Measured against claimed on every carrier; season 3** (#700, the owner's decision of 1 December 2026). Every carrier's
energy factor, and computing in the memory's, carries two numbers in the one home for innovations
(`src/data/inventions.js` `CARRIERS`): measured (a fact of kind reported) and claimed (a claim, a road map or a
simulation), never one correcting the other. The scores and the carry run on measured at its cautious end
(`carrierEnergy`, read by `EFFECT` in `src/engines/arch.js`); where nothing is measured they run on the model's guess, and a
claim is only shown beside it: changing a claim changes no score and no season's print.

| Option | Measured (the scores run on it) | Claimed (shown beside) | Seasons 1–2 |
| --- | --- | --- | --- |
| Computing in the memory (`where: in`) | IBM Hermes 9.76 TOPS/W against GPUs' 3.1–6: ×1.63 | Mythic 120 TOPS/W: ×20–39 | ×3, a guess |
| Light | Lightmatter about 0.8 TOPS/W: ×0.13, not yet better than today's chips | Q.ANT 30× CMOS | ×2, a guess |
| Reversible charge | Vaire's test chip recovered 1.41–1.77: ×1.41 | Vaire's road map, 4,000× in 10–15 years | ×1.8, a guess |
| Spikes | nothing yet (guess ×1.5, and its idle gain) | Innatera 600 µW against 10–100 mW: ×17–167 | the same |
| P-bits (new) | nothing yet (guess ×2) | Extropic about 10,000× a sample, simulated | — |
| Superconducting logic (new) | nothing yet (guess ×2, its coolers counted) | imec about 100×, its cryocoolers left out | — |
| Living cells | nothing yet (guess ×8) | — | the same |

The two new carriers: **p-bits** (bits that flip at random by thermal noise, steered toward likely answers; made in silicon,
Extropic's Z1 in plain CMOS; good at sampling, never exact, so no need that must be exact takes them; since #910 the
lattice's column *P-bits*, beside silicon) and
**superconducting logic** (Josephson junctions in niobium at a few kelvin: exact and fast, but it bears faults and harsh
places badly; the lattice's new column, *Cold metals* (superconductors), with imec's measured switch and its claim). The stack shows
both numbers on the carrier's own row (the gene's choice on the atom, switch and gate, and where it computes on the block):
measured solid and marked as the one the stack runs on, claimed dashed beside it, the model's guess dotted where nothing
is measured, each with its source, and how many times apart the two are. The machines' verdict follows the same rule
(`costOf` in `src/engines/machine.js`): a gain measured with a maker's claim beside it counts the claim only if the
guesses hold, so the agent, which counts only what is shown, runs on what was measured.

Because the scores read these tables, the change opened **season 3** of the field: season 2's standings were written into
`src/data/field.js` `PAST` first (`scripts/season.mjs`), never edited after. Measured, the hardest goal (three needs within
40 years) is no longer reached on the engine's suggestions alone, as it was by light and computing in the memory on their
guesses: it now takes the stepping stones won in the labs too (`tests/arch.test.mjs`).
Since #926 both are kinds of new matter in Machines too (`MATTERS` in `src/data/inventions.js`, each with its pattern in
`src/v2/machines.js`): p-bits on the learner (they sample, so they can change and are never exact), superconducting logic
on the exact blocks (fixed once made). Each one's energy is the architecture engine's own guess (half a circuit's;
`tests/machine.test.mjs` keeps the two equal), and the makers' figures (Extropic's 10,000, a simulation; imec's 100,
without its coolers) stand beside it, never counted, so the agent never offers either on what is shown. Both are made in
the giant fab: p-bits in plain chips (Extropic's Z1, taped out), superconducting logic as a guess, since no source for
its line is filed. Since #931 the field's landmark cards repeat the carrier's two numbers (`landEv` in
`src/v2/stack/field.js`, drawn by `evSpans`, the one renderer Your stack's row shares): a light or memory-computing point
shows both and which one the scores run on, a phone the measured one only, and a fork with only the model's guess (a
charge point's where) shows none.

## Not yet

- A win at a need grows the island and is recorded with every other challenge (`DECLARED` in `src/v2/loop.js`, #674); the per-goal wins stay in this browser (`osl-machines-v1`), like all state.
- The agent chooses forms only; choosing the blocks themselves, and the wires, comes next.
- Whether the silent answers or the pace should weigh on the front, the goals or the ledger's standings (they would
  move the hearing aid's attempts): the owner's call.
- The outbreak test in the architecture engine's needs (`NEEDS`, `WANT`, `NEED_DIRS` in `src/engines/arch.js`): a new
  season, the owner's call (#983).
- New blocks and needs from the community, through the forms on GitHub.

## Open decisions

- The name.
- What goes into the grammar first: which ports, what flows through them, and how a block says which forms it has.
- How far the "new matter" form goes: a learner only for now.
- What a person must decide, and what an agent may decide alone.
- When the first block goes to a real shared run.
