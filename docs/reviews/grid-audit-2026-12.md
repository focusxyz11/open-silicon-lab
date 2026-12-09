# Which views fit no cell of the grid (9 December 2026)

The owner decided on 8 December 2026 (#1187, decision 3) that nothing stands outside the grid: new work enters as a cell
(a level × a part) of an existing row, and a view that fits no cell is a candidate to move out, so the kernel shrinks
over time. This audit (#1202) places every route the shell answers in the grid, as it stands on `main` after the
first wave of 9 December 2026 (#1234). **Nothing is moved or deleted here; the owner decides from this report.**

Where the routes come from: `show()` and `route()` in `src/v2/app.js` (every address the shell answers), read through
`focusOf` in `src/engines/focus.js` (the parts each address holds). The grid is `src/data/levels.js`: nine things
(the transistor, the fab, the gate, the block, the chip, the atom, and the flagship's three machines, the core, the
spiking neurons and compute in memory), five levels (*Principle*, *Intuition*, *Engineering*, *Exact*, *Ensemble*),
five parts (looks, concept, mechanism, model, what you set). `CELLS` names the address that shows each cell today, and
`NEAR` the views that show a thing in another goal's way (a neighbour, never a cell). The rules of the grid:
`docs/SYSTEM.md` §4.

How to read the verdicts:
- **Cell**: the route is named in `CELLS` for that thing, level and part.
- **By situation**: the route opens a cell by what the visitor is doing (`SITUATIONS` in `src/data/levels.js`: a
  challenge opens *Engineering*'s model of its thing), not by name in `CELLS`.
- **Near**: named in `NEAR`, beside a cell, mixing goals.
- **Outside, decided**: a way in the owner placed outside the grid (3 December 2026: the island, the lab's map, and
  Hold, the story that opens the thread).
- **Inherits**: an overlay on another address; it stands in that address's cell.
- **None**: fits no cell. Each has a proposal below.

## Every route, placed

| Route | What it is | Thing · level · part | Verdict |
| --- | --- | --- | --- |
| `#/`, `#/hold/<block>`, `#/hold/years[/<year>]` | Hold, the first page: the fifty years and the four walls | (its card 01, `#/hold/leak`, is near transistor · *Principle*) | Outside, decided |
| `#/island` | the island, the lab's map of a chip's life | — | Outside, decided |
| `#/place/<place>`, `/inside`, `/<part>` | a place on the island, its inside, a part picked there | — | Outside, decided (the island's own) |
| `#/ecosystem` | the world around the island: the islands across the sea | — | Outside, decided (the island pulled back) |
| `#/build[/<step>[/<piece>]]` | the Lab's inside: the shared computer, a piece, its designs (the ledger) | — | Outside, decided (in the Lab's card on the island) |
| `#/place/datacentre/<n>`, `#/place/phones/<n>`, `#/place/cars/<n>` | the flights: a data centre, a phone, a car flown into | chip · *Intuition* · looks at the chip stop; nothing above it (building, rack, board, phone, car) | **None** above the chip (1) |
| `#/dive/<depth>[/<world>]` | the dive, chip to atom | switch: transistor, gate, block, chip, atom · *Intuition* · looks, concept, mechanism (the transistor's model and set are the level view's) | Cell (at those five depths) |
| `#/dive/<depth>` above the chip, the wafer and the die, the crystal | the dive's other depths | `#/dive/scanner/made` is near fab · *Intuition* | **None** (1) |
| `#/together/<level>` | parts acting together over time | gate, block, chip, atom · *Ensemble* · every part; `#/together/switch` near transistor · *Ensemble* | Cell |
| `#/stack/<rung>` | Your stack: gate, block, chip, atom | gate, block, chip, atom · *Engineering* · every part | Cell |
| `#/stack/switch`, `#/stack/design/<rung>`, `#/stack/make/<rung>` | the switch rung; a rung turned to a face | near transistor · *Engineering* or *Ensemble*; near the rung's *Engineering* | Near |
| `#/stack/mind`, `#/stack/machine`, `#/stack` | Your stack's top rungs and the whole stack | no row for the mind or the machine | **None** (2) |
| Your stack's Do: the graveyard of machines (`archgrave`, wave 1, #1159) | machines that died, judged again in a calendar year, at the machine rung | no row for the machine; it names the turn `worse` | **None** (2) |
| `#/level/transistor/<level>/<part>` | the level view: the transistor | transistor · *Principle*, *Exact*, *Ensemble* · every part; *Intuition* · model, set | Cell |
| `#/level/fab/<level>/<part>` | the factory at its levels | fab · every level · every part | Cell |
| `#/level/<core\|snn\|cim>/<level>/<part>` (wave 1, #1201) | the flagship's three machines at their levels | core: every level; snn, cim: every level but *Exact* (open: no real tool yet, the frontier) | Cell |
| `#/do/transistor` | Invent a transistor | transistor · *Engineering* · every part | Cell |
| `#/do/dark-budget` (wave 1, #1160) | the dark silicon budget, at the data centre's chip | chip · *Engineering* · model | By situation (the chip's cell names `#/stack/chip`) |
| `#/do/<challenge>[/<job>]` | a challenge, played where its level is shown | its thing's *Engineering* · model, where its level is a thing of the grid | By situation; `#/do/halt` is a perspective (`src/data/perspectives.js`) (3) |
| `#/bench/<step>[/<challenge>]` | the studio's bench: one design of your own, step by step | (the thread audit of 3 December: gate · *Engineering* at Gates, block · *Engineering* at Layout) | **None** in `CELLS` (4) |
| `#/studio[/<level>]` | the studio's levels: your chip's record, Arrange, its lineage, the verdict of a real tool | (gate · *Exact* · model where Yosys has judged your design) | **None** in `CELLS` (4) |
| `#/line/<step>` | the factory's line, a wafer step by step | `#/line/print` is near fab · *Intuition* | Near at print; **none** elsewhere (5) |
| `#/fab/<step>[/<level>]` | a station of your chip's line | `#/fab/print` is near fab · *Engineering* | Near at print; **none** elsewhere (5) |
| `#/chip/<row>[/build]` | Inside a chip: the levels as made, a cut through the chip | (the thread audit: block · *Intuition*) | **None** in `CELLS` (6) |
| `#/board` | the board told step by step (the scene, ornaments and story prototype) | no row for the board | **None** (7) |
| `#/supply[/<world>]` | the supply map: where each step happens and what stops when a place shuts | no thing at a level | **None** (8) |
| `#/whatif[/<scenario>]` | What if?, a causal model of the chip industry across the islands | no thing at a level | **None** (8) |
| `#/machines[/<need>[/<sub>]]` | Machines from shared blocks: a need, its machine, its layers | no row (the needs are challenges at `niche`, #853) | **None** (9) |
| `#/q/<id>` | a core question's card | a lens, not a thing (its picture is a *Principle* look of where it lives) | **None** (10) |
| `#/w/<id>[/at/<level>]` | a core question's world: a reading page from its document | a lens | **None** (10) |
| `#/ask/<thread>/<depth>` | a followed question's stop, opened in the view of its level | the cell of that level | Inherits |
| `#/on/<face>/<address>` | a level with a face of its card open (a lens, a pair, Do) | the cell of the address under it | Inherits |
| `#/log`, `#/log/from/<address>` | the Map: the world pulled back, how close × the stage | the grid's own index | **None** (11) |
| `#/log/lattice` | the Map by matter and layers | — | **None** (11) |
| `#/you`, `#/challenges`, `#/questions` | Your log: what you did and met, the challenges and the questions by step | — | **None** (11) |
| `#/read[/<id>]` | the experiments: every question and challenge, by what can be done with it now | — | **None** (12) |
| `#/blueprint` | the blueprint the first page replaced: the ecosystem as one wheel, in four languages | — | **None** (13) |
| `#/stations` | the map of stations, with toys and the first things to try | — | **None** (13) |

Counted by route: 12 kinds of route are a cell, near one, opened by situation or an overlay; 5 are outside by the
owner's decision; 21 fit no cell (some only at some of their steps). Of the three routes the first wave added tonight,
the machines' rows are cells, the dark silicon budget is a cell by situation, and the graveyard fits none.

## A proposal for each *none*

Each proposal is one of three (#1202): **becomes a cell** of an existing row (named in `CELLS` or `NEAR`), **folds into**
another view, or **moves out** (to a perspective reached from the kernel, or to the archive branch after a named
branch, `docs/ARCHIVE.md`). The grid takes no new row but the flagship's machines (#1187), so a view whose thing has no
row cannot become a cell by adding one.

1. **The flights and the dive above the chip** (a data centre's building, rack and board; a phone; a car; the wafer and
   the die). What they are for: where a chip lives, so the dive starts somewhere real. **Folds into** the chip's
   *Intuition* cell as its approach: the flight is how the dive at `#/dive/chip` begins, not a cell of its own. The
   wafer and the die are the chip as made: **become near** the chip's *Ensemble* (a wafer's worth of copies, the
   specks that kill), as the stack's switch rung as made is near the transistor's.
2. **Your stack's mind and machine rungs, and the graveyard in its Do.** What they are for: the kernel itself, the
   main thread's second and third acts (the turns `moving` to `front`), where your machine is read. The grid has no
   row for the machine or the mind, and #1187 allows new rows only for the flagship's machines. **Proposal: the
   machine rung becomes near the flagship rows' *Engineering*** (your recipe is one machine among the core, the spiking
   neurons and compute in memory; the spec harness runs any of them), and the graveyard, a field of machines over
   years, **becomes near the core's *Ensemble***. Whether the kernel's rungs need cells at all is a concept question
   for the owner (`to-discuss`), since the kernel test and the grid are two indexes of the same lab.
3. **Challenges with no row.** A challenge at a level the grid has no row for (the data centre's rack, the Lab, an
   island) is in the kernel by its turn, rung or lens (`tests/kernel.test.mjs`), and in no cell. **Becomes a cell by
   situation** where its rung is a thing of the grid (already so for the gate, the block, the chip, the atom and the
   switch); the rest stay with their turn. `#/do/dark-budget` should be **named** under the chip's *Engineering* model
   beside `#/stack/chip` once `CELLS` can hold more than one address a cell.
4. **The studio and its bench.** What they are for: one design of your own, described, checked and laid out; the only
   place where a real tool (Yosys) judges your design. **Becomes cells:** the bench's Gates and Layout steps near the
   gate's and the block's *Engineering* (`NEAR`), and the studio's verdict of a real tool the gate's *Exact* model,
   now `null` though the thread audit of 3 December counted it as fitting.
5. **The line and its stations, beyond print.** What they are for: a wafer's way through the factory, and your
   design at printing, etching and wiring. The owner's own example of a view that mixes goals. **Folds into** the
   factory row: each step's machine larger than life is *Intuition*'s mechanism (print is already its neighbour), each
   station's dose and spread *Engineering*'s model (`#/fab/print` already near it); the lit 3D bay waits as a
   neighbour of *Exact* for the look of someone who works in a fab.
6. **Inside a chip** (`#/chip/<row>/build`). What it is for: the dive's levels as made, built bottom up. **Becomes near**
   the block's and the chip's *Intuition* (the made face of the dive's picture), as Your stack's faces are near its
   *Engineering*.
7. **The board** (`#/board`). What it is for: the prototype of scene, ornaments and story (one story told step by step
   on a board). The board has no row. **Folds into** the data centre's flight at its board stop (the story is the
   board's caption there), then **moves out** to the archive branch.
8. **The supply map and What if?** What they are for: the industry around the chip: where each step happens, and a
   change on one island reaching the others. No thing at a level. **Fold into** the factory row's *Ensemble* (fabs
   around the world, capacity by region, a new fab over years): the supply map as its looks, What if?'s levers as what
   you set there; or **move out** as perspectives reached from the port and the island.
9. **Machines** (`#/machines`). What it is for: a need, the machine that serves it, its layers, an agent assembling
   it; its needs are challenges at `niche`. **Folds into** the flagship's rows: each need's machine is an
   implementation the spec harness runs at *Engineering*; the rest (the claims beyond today's chips, *Liquid
   hardware*) stays a reading page reached from the field.
10. **The core question's card and its world** (`#/q/<id>`, `#/w/<id>`). What they are for: a lens, the hidden
    framework, met as a mark on a picture. A lens is not a thing, so it has no row, and the kernel test counts it.
    **The world folds into the card** (two pages for one question), and the card stays a lens's own page outside the
    grid, reached from its marks; this needs the owner's word, since the core questions are a standard.
11. **The Map, the lattice and Your log.** What they are for: the grid's own index (how close × the stage, your trail,
    your turn) and the record of what you did. Not a thing seen at a level. **Proposal: declared a way in, outside
    the grid**, as the island and Hold are (the Map is the world pulled back); the lattice **folds into** the Map as
    its second arrangement, as it already is; Your log **folds into** the Map's foot.
12. **The experiments** (`#/read`). What they are for: every question and challenge, by what can be done with it now;
    the reading side of the framework of 15 November (history). **Folds into** Your log's *Challenges* and *Questions*,
    then **moves out** to the archive branch.
13. **The blueprint and the stations** (`#/blueprint`, `#/stations`). What they are for: the ways in before Hold (the
    blueprint is translated into Chinese, French and Spanish). **Move out** to the archive branch, keeping their words
    in `src/data/waiting-words.json`, once the owner agrees: Hold and the island now do their work.

## What the owner may decide

- Whether the Map and Your log are ways in, outside the grid like the island and Hold (11).
- Whether the kernel's rungs (the mind, the machine) need cells, or stay the kernel's own (2).
- Whether a core question's card and its world become one page (10).
- Every *moves out* above (7, 8, 12, 13): each waits for the owner, and is kept on a named branch first.

The rest (the near and by-situation namings in 1, 3, 4, 5, 6) are details of `src/data/levels.js` that a task can
settle with the recommended option.

---
_Written for #1202 by Claude Opus 5.5 in the nightly build of 9 December 2026, from `src/v2/app.js`,
`src/engines/focus.js` and `src/data/levels.js` on the first wave's train (#1234)._
