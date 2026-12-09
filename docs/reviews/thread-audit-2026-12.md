# The structure checked against the main thread (3 December 2026)

Done in chat with the owner, 3 December 2026, after a discussion of what made Nand to Tetris work and what still holds
for an AI-native lab. The principles that came out of it are in `docs/CONCEPT.md` §10 and `CLAUDE.md`; the thread's
seven turns are in `docs/ONE-WORLD.md` §5. This note sorts every part of the lab by one test, **the kernel test**: does
it change or show your machine on the thread? The owner approved the sorting and the phases; each part's own fate
(especially *off the thread*) stays the owner's call, and nothing is deleted unread.

## What Nand to Tetris teaches, and what changes

Nand to Tetris works because of five moves, not one: one primitive and one goal; you use what you built; a clear
contract at every layer, with built-in chips so a learner can skip a layer and still have a machine; tests as the
teacher; and honesty about what it leaves out (each module ends with a *Perspective*). It calls itself
*self-contained*: closed, everything needed inside.

The lab already has the counterparts: the carry is "you use what you built", the engines are the test scripts, the
model horizon is the Perspective, today's silicon at every rung is the built-in chip. What changes in the AI era: an AI
can pass every Nand to Tetris test in minutes, so implementing to a spec cannot be the person's core act. The person
predicts, chooses and judges. And simplicity no longer comes for free: a semester and two authors kept Nand to Tetris
small; AI removed the cost of adding. So the lab keeps a **closed kernel** (the stack, the carry, the engines, a working
default at every rung) inside an **open frontier** where the community self-organizes (forks, new carriers, questions,
the ledger).

## The sorting

| Kernel: the thread runs here | Cameras: keep, they must show your machine | Fold in: good pieces, wrong place | Off the thread: perspectives |
| --- | --- | --- | --- |
| Your stack and the carry: the spine | The dive and the flights: should light your recipe | 42 labs, 79 challenges: each names its turn, rung or lens (#851) | The island and its loop road: a chip's life as a place, reached by *along* |
| Hold: turns `shrink` and `walls` | The studio and the line: already faces | Machines: turn `niche` (#853) | The chip-life steps on the bar: leave it (#806) |
| The four fronts: turns `moving`, `fork`, `worse` | Question cards and lenses: rise from your state | The world model (#731): turn `worse`, after the owner looks at its prototype | The ecosystem, What if?, the supply map |
| The field: turns `niche`, `front` | The Map: should show your turn (#854) | Follow the joule: turn `moving`'s instrument | The blueprint and the stations: keep or fold, the owner's call |
| Engines, facts, how sure | Parts acting together (#849): the time camera, opened at a rung, serving its lenses | Catch the silent errors: a lens, *Whole beats parts* | Listen, Read, the videos: other senses and media |
| The ledger: credit and the open front | | Bench and build: the Lab at the open front | |

## Turn by turn: built and missing

| Turn | Built | Missing |
| --- | --- | --- |
| `shrink` | Hold's fifty years, a story to watch | nothing |
| `walls` | the four walls, block cards, the count of fronts moved | pushing a wall lands in your stack |
| `moving` | the power front, Follow the joule, what moved most | **predict first, then the engine reveals** (#852) |
| `fork` | Invent a transistor, tiers, innovations, the verdict both ways | the prediction step; the fork credited as a front |
| `worse` | Grow an architecture, the field; the world model on `claude/proto-731` | a polish curve for your fork; #731 joins here |
| `niche` | `src/engines/spec.js` (#667), Machines | Machines' goals are not challenges (#853); no niche verdict |
| `front` | the ledger, agents propose forks (#823), the wanted poster on `claude/proto-732` | no attempts this season; the front as a picture |
| all | the ghost run (`THREAD`), `RISES` | `turnOf` (#850); every part names its place (#851); the thread line on the bar (#852) |

The largest single gap is **predict, then reveal**: the AI-native core act, missing everywhere. It must be seen to be
judged, so it starts in a day session (#852).

## The phases

| Phase | What | Where |
| --- | --- | --- |
| 0. Write it down | the canonical principles, the seven turns, the kernel test, this note | this PR |
| 1. The thread engine | `TURNS` and `turnOf` (#850); the kernel test in CI (#851) | night |
| 2. See it first | the thread line on the bar, predict then reveal (#852) | day session with the owner |
| 3. Fold in | Machines at `niche` (#853), the Map shows your turn (#854); then the world model at `worse`, the cameras lighting your recipe | night, the later items filed after phase 2 |
| 4. Test with people | the 90-second newcomer test (`docs/ONE-WORLD.md` §7) walked on the thread; the owner decides each perspective | then |

## Registers: the views checked (3 December 2026, afternoon)

After the owner observed that the lab mixes goals (a picture for understanding cannot also be a precise simulation),
the levels were rethought in three rounds and version 3 approved: five registers, two roles, three tags
(`docs/ONE-WORLD.md` §4). Every core view, checked against it:

| View | Built for | Today | Fix |
| --- | --- | --- | --- |
| Hold: the fifty years | Spark, Explain | clean | kept a story on 2 December |
| Hold: the four walls | Explain, then Trade-off | clean | the step into challenges is visible |
| The dive | Explain | mixed | lens repaints carry engine readouts: orders of magnitude here, exact one register away (#877) |
| The line | Explain | mixed | yield and cost belong to Trade-off (#877) |
| Your stack | Structure and Trade-off | mixed | the main one: the ladder and the verdict as two registers of one stack; ratios and ranges (#876) |
| Question cards | Spark, Explain | clean | never answer |
| The labs (42) | Trade-off, mostly | unknown | each names its register (#851) |
| Listen | Explain (an analogy) | mixed | its guessed levels drive *too hot* (#878) |
| `cleanOne`'s noise | Explain | mixed | exaggerated noise drives a chain of results (#878) |
| The Reality Port | Build | hidden | a narrow, visible port (#879) |
| The field, the world model, parts acting together | System | at risk | its own language, a fan of histories (#849) |
| The ledger | Record | clean | replayed, never edited |
| The Map, the lattice | Structure | clean | keep it free of numbers |

## Levels: what three prototype rounds taught (3 December 2026, evening)

The registers above lasted one afternoon. Three rounds of prototype (`docs/prototypes/876/`, on the branch `claude/proto-876`) showed why:

| Round | What it drew | What failed |
| --- | --- | --- |
| 1 | the switch as five unrelated pictures | the object was lost: five different systems |
| 2 | the gate once, with new words in each register | the registers were not distinct: a level is not a task described in words |
| 3 | style tiles: the gate in each register's genre | distinct and the same gate, but each register still held only one kind of content: no comparison of structures, no simulation where only a picture was allowed |

The owner's conclusion: every level must have the picture, the simulation and calculation and the parameters to set,
and its own comparison of structures; levels differ in goal and style. The registers had mixed three kinds of thing
(levels, a view, an activity). The five complete levels that replaced them are in `docs/ONE-WORLD.md` §4. The views
checked against the registers in the table above keep their findings under the new names: the dive and the line are
*Mechanism* views carrying *Model* readouts (#877); Your stack mixes *Concept* (the ladder) and *Model* (the verdict);
the Reality Port is the *Real* level, hidden (#879); parts acting together is *System* (#849).

## The grid (3 December 2026, late)

Round four (`docs/prototypes/876/round4/`, same branch) asked one comparison at five levels; the owner pointed out two last errors.
First, the subject of a level is one whole thing (a transistor, the fab), not a comparison: every level shows how it
looks, its concept, how it works and how it is calculated. Second, the level names (Concept, Mechanism, Model, Real,
System) were the names of parts every level must hold. So the structure is a grid: five levels by goal (Principle,
Intuition, Engineering, Exact, Ensemble) and five parts in each (looks, concept, mechanism, model, what you set), in
`docs/ONE-WORLD.md` §4. The fab and the island are the owner's example of why: one view trying to serve every goal
serves none.

## The views checked against the grid (3 December 2026, night)

Every main view, at 1280 px from main after #894, read against levels × parts. The page with the screenshots:
[The views, checked against the grid](https://claude.ai/artifact/QFsD3BNVvNk4R4ymwhxogL) (the owner's artifact). Six
things, five levels; each cell names the view that fills it today. **Fits** is one goal at its level; **mixed** is a
view that mixes goals or covers part of the cell.

| Thing | Principle | Intuition | Engineering | Exact | Ensemble |
| --- | --- | --- | --- | --- | --- |
| Switch | mixed: Hold, card 01 (a cross-section, where Principle draws an energy hill) | fits: the dive, switch | fits: Invent a transistor | none (SkyWater 130 nm in ngspice, #876, #879) | mixed: the stack as made, twelve fins inside an Engineering view |
| Gate | mixed: a plate of Hold (inputs, output, the table inside) | mixed: the dive, gate (marked *Computed* for one overlay) | fits: the bench, Gates; the stack's gate rung | fits: Yosys checks your design (`src/engines/reality.js`) | fits: Gates that vote, A thousand that pass |
| Block | none | fits: the dive, block; Inside a chip | fits: the bench, Layout; the stack's block rung | mixed: a cell count from Yosys; the layout follows the lab's own rules | none |
| Chip | none | fits: the dive, chip; the flights | fits: the stack's chip rung; the core lab | none | mixed: the dive, wafer (yield computed, the wafer drawn) |
| Machine | fits: the Geometry question card | fits: the data-centre flight | mixed: Your stack (below); Machines fits | none | fits: Every attempt |
| The factory | none (a wafer round one loop; yield to the power of the steps) | mixed: the line (lit 3D that also wants to be a real bay) | mixed: a station (dose and spread computed, drawn as a sketch) | none (a real bay, judged by someone who works in a fab) | none (fabs over years) |

12 cells fit, 9 are mixed, 9 are empty. What it shows:

- **One thing, four places.** The transistor is Hold's card 01, the dive's switch, *Invent a transistor* and the
  stack's switch rung, and none links to the others: most of the Level move is joining, not building (#876).
- **The middle is full, the edges thin.** *Intuition* and *Engineering* hold 8 of the 12 that fit. *Exact* has one
  (Yosys on small designs; 4 of the 81 labs are checked against a measurement, `src/data/fidelity.js`). *Principle*
  has nothing below the machine but Hold's story.
- **Four views mix goals.** The line (a real factory, an explanation and a yield calculation at once: the owner's
  example). Your stack (the rungs marked *Idea drawn*, `FID` in `src/data/path.js`, show 97.2 nJ, 731 MHz, US$1.46,
  15 ps: a precision leak; and *Grow a year*, an *Ensemble* panel, on its *Engineering* screen). The dive (its gate,
  chip and wafer marked *Computed* because one overlay is the chip engine's, `LEVELS` in `src/data/fidelity.js`,
  while the stack marks the same gate *Idea drawn*: maturity blur). The island (the lab's map, and also a picture of
  the industry).
- **Already one goal:** *Invent a transistor* and most labs (*Engineering*), the question cards (*Principle*), the
  flights and Inside a chip (*Intuition*), *Every attempt* (*Ensemble*), the bench (*Engineering*, with *Exact*'s
  narrow port).

The owner, on reading it: the island and Hold are outside the grid (the map and the story, ways in); the transistor's
row comes first, then the factory's.
