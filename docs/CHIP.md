# Your chip: one record

How the design studio, the line and its machines, the simulations and the calculations share one chip. Agreed with
the owner on 27 November 2026 (`docs/DECISIONS.md`); the plan it serves is `docs/PATH.md` ("Three faces"). The
guiding prototype for the studio and the line is `docs/prototypes/studio-fab/` (Claude Fable 5.2).

## The problem it solves

The studio, the factory's stations, their machines, the labs' simulations and the stack's carry each work on their
own today: the studio keeps its design in the bench, the line follows a generic wafer, the carry assumes numbers the
line does not give it. Polished separately, they would look good and disagree. So the lab keeps **one record of your
chip**, which every part reads and writes and none keeps a copy of.

## The rules

1. **One record per chip,** in three parts:
   - **As designed:** the recipe (the four genes of `src/engines/arch.js`), the fine settings, the design (the
     netlist and the placed and routed block of `src/engines/design.js`, `build`), the floorplan, and the masks
     (`maskSet` in `src/engines/rules.js`).
   - **As made:** the chip's state after each step of the line, in the line's order (crystal, deposit, print, etch,
     implant, wires, test, package), each with that step's report.
   - **As used:** the carry, rung by rung (`carry` in `src/engines/path.js`), reading the made part for what the line
     did (the copies' spread, the defects, yield, the cost of a good die) instead of assuming it.
2. **Every machine is a function.** A station takes the chip so far and the line's care, and returns the chip after
   it plus a report: what it added, what went wrong, what it cost and the mark of how true each number is. Print reads
   the masks of the design; Etch reads what Print left; the line is these functions in order. A new machine is a new
   function, checked by its own tests, never a picture with its own numbers.
3. **Calculations live only in engines.** The studio's die, the 3D line and its machines, a station's frame, your
   stack, Hold's last block and the field all draw the record; none computes a number of its own. That is what keeps
   them in agreement.
4. **Every number carries its mark** (`src/data/fidelity.js`: computed, real figures, an idea drawn, a guess). A
   stand-in (the prototype's heat, its placer) shows as one until an engine replaces it.
5. **One id per thing:** the record names rungs, levels, steps and parts by the atlas's ids (`src/data/atlas.js`), so
   any view can find where a thing lives and *along* keeps the level you are at (`alongTo`).
6. **Agents use the same record through the open port** (`src/engines/api.js`, `scripts/mcp.mjs`): an agent proposes
   an arrangement or a placement, the engines score it, the person decides. The lab runs no agent of its own.
7. **The record is pure data,** so a chip can be kept (`osl-chip`), replayed and kept in the ledger as one entry.

## What exists, and what joins it

| Part | In the lab today | Joins the record as |
| --- | --- | --- |
| Recipe and fine settings | `stackOf`, `recipeOf`, `fineOf` (`src/engines/path.js`) | as designed |
| Floorplan and its heat | `floorplanOf`, `heatOf` (`src/engines/floorplan.js`, #507) | as designed |
| Placement, timing on the layout, coverage | `handOf`, `settleFrames`, `timeLayout`, `coverageOf` (`src/engines/placer.js`, #508) | as designed; a late block fails Test |
| Design, placement, routing | `build`, `simulate` (`src/engines/design.js`, `tinychip.js`), `timing.js`, `evolve.js` | as designed |
| Masks | `maskSet` (`src/engines/rules.js`) | as designed, read by Print |
| Crystal | `src/engines/crystal.js` | a station function |
| Deposit, the cleanroom | `depoRun`, `cleanroom`, `isoLimit` (`src/engines/fabline.js`) | a station function |
| Print | `litho`, `euv` (`src/engines/litho.js`) | a station function reading the masks |
| Etch | `etchRun` (`src/engines/etch.js`) | a station function |
| Implant | `implant` (`src/engines/dope.js`) | a station function |
| Wires | `overlay`, `VIA` (`src/engines/fabline.js`) | a station function |
| The bond | `BOND`, `heatAfter` (`src/engines/stations.js`, `fabline.js`, #699, #749) | a station function, only for a chip that passes through it; drawn at `#/fab/bond` (#929) |
| Test, yield, cost | `dieOf`, `defectsOf` (`src/engines/chip.js`) | a station function |
| Package | `links`, `most`, `shedOf` (`src/engines/tiers.js`, #500) | the eighth station: the bonds' pitch and the cooling, read by the carry |
| The line's care | `CARE`, `lineOf` (`src/engines/path.js`, `chip.js`) | an input every station reads |
| The carry | `carry` (`src/engines/path.js`) | as used, reading as made |

**Your switch (#611).** The switch is a fine setting of the record, as designed: the stack's `F.mat`, `F.shape`,
`F.mech` and, for an invented material, `F.own` (its gap, electron and hole mobility and traps), kept in `osl-stack`
with the rest of your stack. Invented at the switch level (*Invent a transistor*, `#/do/transistor`,
`src/v2/labs/switch.js`), *Make it your chip's switch* writes it there in one write (`keepSwitch` in
`src/v2/stack/keep.js`; *Back to silicon* keeps `SW.START`), so the stack's switch rung opens on it and the carry above
(gate, block, chip, machine, mind) takes its lowest clean voltage, energy and speed from the switch engine
(`switchOf` in `src/engines/switch.js`, through `carry`). A known material the line's hottest step after it would melt
(`heatAfter`) cracks its rung (`cracksOf` in `src/v2/stack/model.js`); an invented material climbs as a guess and wins
nothing. The address says it after the recipe in `version` (`far/charge/program/few@ge/gaa/therm`, `versionOf` and
`versionKey` in `src/engines/focus.js`), written only when the switch is not today's silicon fin. The lab's own
`osl-switch-v1` (`src/v2/kept.js`) stays the machines' copy for *Machines* (`plan.sw`).

## Building it

The first task builds the record and turns the existing engines into station functions, with no view changing
(`[Task] The chip's record`, #505). It is built: the record's fields and the line's stations in order are fixed in
`src/data/chiprecord.js`; the stations, every machine a function, are `src/engines/stations.js` (`STATION_FNS`,
`runLine`, `fabOf`: what the line hands up); the record is `src/engines/chiprecord.js` (`recordOf(stack, design,
care)`, `designedOf`, `madeAt(record, step)`, `keepOf` and `fromKept` for `osl-chip`), and the carry reads the made
part (`carryWith(stack, made)` in `src/engines/path.js`; `carry(stack)` runs the same line when there is no record).
Every cell's copy strays by a seed of its id (`hashOf`), the same at every station. Package, the eighth station (#500),
bonds your die to the tiers your shape stacks at the pitch your stack sets and cools them with one of six coolers (a cold
plate, a better plate, two-phase, water on the silicon, coolant in the silicon, immersion; each drawn as it works at
`#/fab/pkg`, #750): the links between tiers and the heat they may shed come up the carry as the machine's pace (`docs/PATH.md`,
"The package"). The studio and the line then draw it (the tasks named *Studio* and *Fab*). They follow
the design guide `docs/prototypes/studio-fab/GUIDE.md`, written by Claude Fable 5.2 as the last design round for the
studio and the fab: no further Fable round is planned.

## How much of the core is built from your designs (30 November 2026, #670)

The RISC-V core (`src/engines/core.js`) is the one place where a higher level is built from real lower-level parts, not
only fed numbers by a lower-level model. `coverageOfCore(slice, regs)` counts it, in transistors, from the designs
themselves (`tests/coverage.test.mjs` keeps the number true):

| Part | Where it comes from | Transistors |
| --- | --- | --- |
| ALU | your slice, copied 32 times and chained carry to carry | 4,736 |
| Registers | your register bit, copied 1,024 times | 49,152 |
| Register select | your select design, used three times as a tree | 156 |
| Decoder, program counter, control | the simulator's own model (a round estimate) | 6,000 |
| Memory (8 KB) | the simulator's own model; not counted, because the budget has no figure for it | none |

**90% of the core's transistors (54,044 of 60,044), without its memory, come from your designs.** In parts, three of six
are built and three are the simulator's. What would raise it: an engine that reads a design for the decoder and the
program counter, and one for the memory cells; the memory would lower the share first, since 8 KB is far more
transistors than anything counted here. Two things to keep honest: `buildCore`'s own `budget.regs` assumes 24
transistors per register bit, while the register bit design synthesizes to 48, so the budget and the coverage disagree
(the coverage reads the design); and the share is only as true as the 6,000 estimate for the rest.

## Lineage: every part has an id (1 December 2026, #665)

Continuity goes further than the camera and the look: the switch you invent is the switch in the gates, the core, the
chip and the machine that follow, and a ledger entry can say so. The floor is `src/engines/lineage.js` (tests in
`tests/lineage.test.mjs`).

**The rule.** Every part has an id, says what it was made from, and is never kept as a copy of what is below it.

- **A part** is plain data, `{ id, kind, of, from, by, made }`. `kind` is one of `switch`, `design` (a block of the
  bench), `slice` (the ALU slice the core copies), `core`, `program` (what the core runs), `machine` or `chip`; `of` is
  what it is, as data; `from` the ids of the parts it was made from; `by` and `made` who made it and how, as a ledger
  entry says it (null for yours).
- **The id is a hash of the content alone** (`kind`, `of` and `from`, written as canonical JSON with sorted keys; never
  `by` or `made`), two FNV-1a passes, 48 bits: `p-` and 12 hex digits (`PART`). So the same part has the same id in
  every view, in every browser and in the ledger, whoever made it, and the bench's ALU is the very slice the core copies.
  An id once written in the ledger names that part for good: the hash never changes (a test holds silicon's fin switch
  at `p-2c4f78070682`). It is not `hashOf` (`src/engines/stations.js`), a noise of about 17 bits made for wavy edges.
- **What exists has its ids** (`partsOf(stack, design)` in `src/engines/chiprecord.js`): your switch (`{ sw }`, the
  switch engine's short word, from the stack's fine settings), your design (`designParts`: the ALU's is the slice; the
  core's is a core made of its slice, with its program beside it), and the chip, made of them, whose own content is
  the recipe, the aim, the fine settings but the switch's, your placement and your clock. A carrier that replaces the
  atom, the switch and the gate (light, spikes, living cells) makes a chip of no switch, so it names none. The record's
  `designed` names them: `from: { switch, design, slice, program }` and `part`, the chip's own id. They are derived,
  never kept: `keepOf` keeps the inputs as before (`osl-chip`, `v` 1), and the same inputs make the same ids.
- **Down and up.** `lineageOf(id)` is every part a part was made from, all the way down, nearest first; `usersOf(id)`
  every part made from it. Parts are computed, never stored, so each page keeps a book of the parts it has made
  (`partOf` adds to it); both take a book of their own as a second argument.
- **One change, every view.** `figuresOf(stack, design)` is every figure the carry hands up with the part it was read
  off (the atom's from the switch; every rung above from the chip) and the ids below it. Change your switch, and every
  figure that moves names the new switch's id and not the old one (`tests/lineage.test.mjs`).
- **The ledger names parts** (`docs/reviews/community.md`, "Lineage in the ledger"): a design's `from` may name any
  part as well as a design; a new field `on` names the entry or the part an entry is evidence about, for reproduce,
  challenge and the checks from outside the lab (#666). The ledger checks a part's id by its form alone.
- **The open port** reads it: `part_lineage` (`docs/MCP.md`).
- **Your stack shows it** (2 December 2026, #751): a rung's card names the part its figures are read off and every
  part below it, each id linking to where that part is made, beside the model that carries its numbers (`docs/PATH.md`,
  "Made from and the model"; `src/v2/stack/source.js`).
- **The studio, the line and the cards show it** (3 December 2026, #828; one renderer, `src/v2/modelcard.js`): the
  studio names your chip as designed by its id with every part below it (switch, design, slice, program), beside the
  design engine's card; a station inside the line (`#/fab/<station>`) shows the card of the engine its figures are
  computed by (Print: `litho`; Deposit and Wires: `fabline`; Test: `chip`; Package: `tiers`); and a mark read on a
  question card's living map names the part its entry is built on (`from`) or is evidence about (`on`), with its
  lineage. The Lab's record of every entry shows it too (3 December 2026, #845): an entry with `from` or `on` naming a part
  gets the same `traceHtml` under its line; one with neither shows nothing new. `src/v2/glue/island.js` loads
  `modelcard.js` by dynamic import only when the record is opened (never on the first page or in the idle preload, which
  would grow by about 220 KB) and draws the record again once it is in.

## The print route, the bond and the cost of a transistor (1 December 2026, #699)

Cost, not resolution, now limits the print station (the frontier research of 30 November 2026, PR #690). Three things join
the line, inside it and with no new page:

- **The print route** (`ROUTES` and `routeOf` in `src/engines/litho.js`): the finest layers printed by one standard
  (Low-NA) exposure, today's line; by standard EUV three times over (multipatterning, about 40 more steps a layer: a
  claim); or by High-NA once (8 nm, a tool about twice the price, half a field: a die over 26 × 16.5 mm is stitched from
  two exposures, more slowly). A route sets the masks, steps and days of the finest layers, the scanner's pace (High-NA at
  its measured 135 wafers an hour, its rated 175 kept beside it), the tool's price and the die-size cap. The plan names
  it (`bareChip({ route })`); Print reads it, and Test prices the good die with its scanner hours and steps. The model
  around the figures is written in `litho.js` as ideas drawn (the route prints 2 of about 20 EUV layers; every step costs
  the same; each further mask adds a twentieth to the spread). With no route, the line is exactly today's.
- **The dose's sweet spot** (`doseDefects`, `SWEET`, `RESISTS`): an independent model's fewest defects near 60 mJ/cm²
  (an estimate), and two helpers that move it lower: dry resist (3–5x the light caught) and directed self-assembly (a
  3–4x lower dose), both claims, read at their cautious end. A resist chosen narrows the copies' spread at the same dose,
  and its dose's defects set the print's share of the specks Test reads (#862, below).
- **The bond** (`BOND` in `src/engines/stations.js`): a named station between the wires and Test, at a 200–300 °C anneal
  that must stay under the 400 °C the wires allow. It runs for a design that passes through it (the plan's `through`:
  innovations whose station is the bond in `src/data/inventions.js`, today backside power). Since #749 (2 December 2026) a
  record passes through it when its plan does (`stationsFor` in `src/data/chiprecord.js`, below); it has no picture yet
  (the studio-fab guide draws it later).
- **The cost of a transistor** (`NODES`, `perTransistor` in `stations.js`): wafer prices (`wafer-price` to 5 nm, then the
  rumoured `line-wafer-price` for N3, N2 and A16, estimates) over densities (`logic-density-n5`, `line-density-n3`,
  `node-n2`, `bspdn-a16-gains`, claims). On the filed prices a transistor at N2 is no cheaper than at N3, nor at A16
  than at N2, as Google's flat curve since 28 nm says (`line-cost-per-transistor`, reported). Test now also says a good
  die in dollars at a 5 nm wafer's price (`usd`) and per billion transistors its area holds (`perBillion`).

The record's plan passing `through`, the bond in a record's stations and the chip rung carrying `perBillion` were built
on 2 December 2026 (#749, below); the tests are `tests/stations.test.mjs` and `tests/chiprecord.test.mjs`.

## Your chip's record passes the bond (2 December 2026, #749)

What #699 left is done, in the record and the carry (`tests/chiprecord.test.mjs`):

- **The plan asks for what your stack chose.** `recordOf` (`src/engines/chiprecord.js`) puts in the line's plan the
  print route and resist (`printOf`, in `src/engines/path.js` since #824: the fine settings `print` and `resist` of
  `CHOICES`, today's `single` and `car` left out, so a record that asks nothing new names none; the stack's `route` is its
  memory tier's, never the print's)
  and `through` (`throughOf`: the innovations whose station is the bond and whose fine setting your stack chose, today
  backside power, `power: 'back'` from Your stack). Each is put in only when it is there.
- **The bond is a station of the record, only for a chip that passes through it.** `stationsFor(through)` in
  `src/data/chiprecord.js` gives the eight `STATIONS` with the bond (`BONDED`, the line's `BOND`) after the wires;
  `stationsOf(record)` and `stepsOf(record)` read it. A chip with backside power has a bond step with its anneal report
  (300 °C against the 400 °C the wires allow); a record without one has none and is the record of before, step for
  step and byte for byte (the tests build both). `STATIONS` and `STEPS` stay the eight, so every view that walks them is
  unchanged; the bond is drawn since #929 (below).
- **What a transistor costs reaches the stack.** The carry's chip keeps the Test station's `perBillion` with its die
  (`rungs.chip.more.die.perBillion`, dollars per billion transistors): read from the record's made report, or with no
  record from the Test station run on the die your stack makes, so the carry and the record agree. It is kept with the
  die, not in the chip's hands, which are the contract the rungs above are made of (`HANDS`) and read no price. The
  stack's chip shows it as made (#770) and as used (#824).

## The bond drawn (6 December 2026, #929)

`#/fab/bond` is the ninth station inside the line, for a chip that passes through it (backside power, `power: 'back'` on
Your stack):

- **The steps along are the record's.** The studio's glue walks `fabStepsOf(record)` (`stationsOf(record)`,
  `src/v2/glue/studio.js`): with backside power the wires lead along to the bond and the bond to Test; without it the
  eight, as before, and `#/fab/bond` falls back to Print as an unknown step does, the address saying so. `FAB_STEPS`
  holds every station an address may name (the nine); the two copies of the eight in the drawings became one, `MADE_STEPS`
  in `src/v2/studio/plan.js`, which is the record's `STEPS`, and `madeIndex(step)` gives the state a die is drawn in
  (the bond's is the wires': seen from above it adds nothing to your die, and Test and Package keep theirs).
  `tests/chiprecord.test.mjs` holds both records' steps and drawings.
- **The picture** (`bonder` in `src/v2/studio/station.js`): the bonder cut open, your wafer turned face down (a dashed
  arc over its end), its wiring against a carrier on the heated stage, the head pressing the two together while the
  heater glows (the one moving part; still with reduced motion). At the left wall a gauge fills to the anneal against a
  dashed line at what the wires bear, named left of the machine where there is room. Your wafer from above lies on its
  carrier, whose rim shows beside it; at the switch the cut carries the carrier bonded on the wiring. The station's one
  marked figure, under the wafer, is the report's (`figures.anneal` against `figures.budget`, marked by
  `fid.anneal`, red where the anneal would pass what the wires bear); no number is written in the drawing. Geometry is
  its mark (`STUDIO_MARKS.bond`). The journey has no stop of its own for the bond: its way up and its path lead to the
  wires' (`#/line/wires`).
- **Checked** by the `studio` smoke section ("studio bond": the wires to the bond to Test with backside power, the
  marked anneal, and the fallback without it).
- **Left:** the flat line's way into a station (`src/v2/glue/flat.js`, `FAB`) still writes the eight out; the journey
  (`src/app/journey.js`) has no bond stop, so the line itself never shows the bond.

## The print route and the resist are choices of your stack (3 December 2026, #824)

Your stack sets them at the gate as made (`docs/PATH.md`, "The print route and the resist"): `print` (one EUV exposure,
three exposures, High-NA) and `resist` (today's, dry resist, directed self-assembly) in `CHOICES`. Chosen, they go into
the record's plan (`route`, `resist`) and Print reports them beside today's figures (built in #699); today's chosen
leaves the plan and the record as before, byte for byte. The carry with no record runs the same Print (`lineOf(care,
fine)`) and prices the die as Test does (`testAt`: the route at the die's area, its pace, its tool's price and its
steps), so High-NA changes the carry's `more.die.perBillion` by exactly what the Test station computes, and dry resist
moves the spread and the sweet spot (`tests/chiprecord.test.mjs`). Its sweet spot is reported at Print (`defects`), an
idea drawn, and since #862 it reaches the die's yield (below).

## The resist's dose changes the die's yield (3 December 2026, #862)

Today's line's specks (`defectsOf`) are its air's and its print's together. A share of them, `PRINT_SHARE` (0.2), is the
print's at today's dose with today's resist: the random holes and bridges too few or too many photons make. Deposit counts
every speck by the air, as before; with a resist chosen, Print keeps the air's part and lays its own share down again,
scaled by the dose's defects with that resist against today's (`printSpecks` in `src/engines/stations.js`, reading
`litho.js` `doseDefects`). Test reads the print's specks (`chip.js` `dieOf`), and so does the stack's carry (`fabOf`
hands them up as the line's `defects`). On a 0.5 cm² die: today's resist at today's care, 0.10 specks a cm² and 95% of
dies whole; dry resist or self-assembly at the same 50 mJ/cm², 0.14 and 93% (the dose is past their sweet spot, 20
mJ/cm² at their cautious end); at the most careful care (80 mJ/cm², cleaner air) today's resist reaches 99.5%, a dry resist only 92%.
At its own sweet spot a dry resist would leave fewer specks than today's line, but no care offered that low a dose: the
care coupled the dose to the air, so a gentle dose came only with dirty air. Since #885 the dose is a dial of its own
(below).

The share is a guess (`LINE_GUESSES` `print-share` in `src/data/fidelity.js`, range 0.05–0.5), and the curve it scales
is an idea drawn around one model's figure (facts.json `litho-dose-sweet`, an estimate); Print's `specks` carry that
mark. Until #885, with today's resist the specks were the air's at every care (the care's dose moved the spread and the
pace only); now the print's share follows the dose at every care (below), and today's care is unchanged.

## A dose of its own (4 December 2026, #885)

The care no longer ties the dose to the air. Your stack holds a fine setting `dose` (`CHOICES.dose`: 20, 30, 50, 60 or 80
mJ/cm², each one the scanner can be set to; none, `EXAMPLE.dose` null, is *the care's*), set at the gate as made under
the resist (`docs/PATH.md`, "The dose"). Set, it goes into the record's plan as `dose` (`printOf`) and Print prints at it
(`doseOf(plan, care)` in `src/engines/stations.js`): its photon noise sets the copies' spread, its wafers an hour the
line's pace, and its defects with the plan's resist the print's share of the specks. The care then sets the air alone.
None leaves the plan, the record and the chip's id as before (`PRINT_TODAY` in `src/engines/chiprecord.js`), and the carry
with no record runs the same line (`lineOf` keys its lines by the dose too).

The print's specks are now laid down at every care and every resist, not only for a resist chosen: Print keeps the air's
part and lays its share down again at the dose it prints (`printSpecks`, written as the air's specks plus the share's
change, so today's dose and resist give today's specks exactly). With today's resist, a hurried care's thin 30 mJ/cm²
and a careful care's heavy 80 now cost specks of their own (on a 0.5 cm² die: 0.95 a cm² and 62% whole at the hurried
care, was 1.0 and 61%; 0.025 and 98.8% at the careful one, was 0.010 and 99.5%), and today's care is today's exactly. A
dry resist dialled to its sweet spot at today's care leaves 0.090 specks a cm² and 95.6% of dies whole, against 0.14 and
93% at the care's 50 and 0.23 and 89% at 80: the yield moves both ways around the sweet spot
(`tests/stations.test.mjs`, `tests/chiprecord.test.mjs`).

## The studio's arrangement is in the address (1 December 2026, #681)
The studio writes `version` (`<recipe>@<switch>`, as the stack does: `docs/PATH.md`, #616, #611) in its address once your arrangement is not today's computer or today's switch: `#/studio/chip?version=far/charge/program/stack`. Arrange, Take it on an agent's proposal and a level change all keep it. A link with a `version` that differs from yours is **drawn, not kept**: the record is made the same way from that recipe and switch (`recNow` in `src/v2/glue/studio.js`, your design and your line's care unchanged), the card says "From a link", and *Keep it as mine* writes it into your stack (`keepGene`, `keepSwitch`); *Back to mine* drops it. Arranging while a link is shown keeps it first, since you are working from it. Only the studio's levels carry it; the stations of the line (`#/fab/...`) do not yet.

## Your design at Exact (4 December 2026, #879)

*Exact* is the level where a real tool agrees (`docs/ONE-WORLD.md` §4): a narrow, visible port to reality that checks what
you invent. The lab is a static site, so it never runs the tool in the page; your design gets there through the ledger
(option 1 of #879, built as the default after its deadline, 4 December 2026; it can be changed):

- **Send it.** Under the studio card's ways, *Exact · a real tool* says in one line where your design stands. Opened, a
  design not yet in the ledger has a plain line (a real tool will check it, and its verdict will be recorded and shown
  here), the signature every entry has (your name, your GitHub account, who made it) and *Make its entry*: the entry of
  your design, the kind `design` (`piece`: the job's piece of the shared computer, `pieceOf`; `code`; `by`, `made` and
  `ai`), checked against the ledger and kept as yours (`keep` in `src/v2/commons.js`). Its slip gives the one link that
  opens it on GitHub as a pull request, as every entry joins (`src/v2/studio/exact.js`).
- **The port checks it** after it is merged: `node scripts/reality.mjs --ledger [--only <entry>] [--write]` runs Yosys on
  every design entry with no verdict yet (`pendingOf`) and writes the first verdict as a `reality` entry
  (`<date>-reality-<job>-<part>.json`, one per pull request). Today a maintainer, an agent or the night runs it; CI can
  run it on a ledger pull request when the owner adds the step (suggested in the pull request of #879, not applied).
- **The studio shows the verdict**, read from the replayed ledger (`exactOf` in `src/engines/reality.js`), never computed
  in the page. On the picture, under your block (`src/v2/studio/draw.js`, read in `view.js`): *Exact: Yosys 0.70+188
  agrees · 15 cells to the lab's 22* with the checked mark (its tap names the tool, its version, the two counts and the
  entry), a disagreement in red, or *in the ledger, waiting for a real tool*; nothing for a design never sent or a job no
  tool checks. In the panel: the same verdict with the tool's cells and the lab's as two bars and their ratio, or the
  design waiting for its verdict, or yours and not merged yet. The lab's own answer shows its verdict when one is recorded
  (the ALU slice's since 1 December 2026) and has nothing to send. A clocked design or the core says that no tool checks it
  from outside yet; a design that is not right says the bench comes first.

**The card draws it** (`src/v2/glue/studio.js`: `exactHtml` after the card's ways in `drawCard`, `exactClick` first in
`V.sui.onclick`), wired by the night of 4 December 2026 once the studio's glue was free.

## Your calls ride in the record (7 December 2026, #852)

Predict, then reveal on Your stack (`src/v2/stack/call.js`, `docs/ONE-WORLD.md` §5): what you said a change would do to
the energy of each rung before the engine showed it, beside what it found, is kept with your stack (`osl-stack`, its
`calls`) and rides in the record as an optional field: `recordOf(stack, design, care, { calls })` keeps them
(`normalCalls` in `src/engines/calls.js`: numbers and ids only, the newest twenty), `keepOf` keeps them and `fromKept`
gives them back. A record without them is the record of before, to the byte, so `v` stays 1; the calls are never part of
an id (lineage reads only what was designed and made) nor of the ledger. Each call is `{ at, change, guess, ratio, most,
yours }`: when, which settings changed (each `[before, after]`, a gene as `g:<gene>`), your call and the engine's ratio
for each energy rung, the rung that moved most and the one you called. Nothing is a score. Not yet read: the studio's
record (`src/v2/studio/now.js`) builds your record without them; passing the kept calls in is one line there.

