# The ways in

> **28 November 2026:** one world (now `docs/SYSTEM.md` §3) answers #524 with a rule rather than a menu: *along* changes the stage and keeps the thing in hand and its rung, where it lands is shown before you take it, and the Map becomes the world pulled back.

> **29 November 2026:** built in #571 and #578. Every address below reads into one `focus` and writes back unchanged (`src/engines/focus.js`, `tests/focus.test.mjs`); each stage of the bar names where *along* lands (`previewOf`); *along* keeps the question you hold (`alongFrom`); and the bar's *Map* pulls back from any view to the grid with you lit (`#/log/from/<address>`).

Every way into the lab, where it lands, what is on the screen then, the moves from there, and how deep it is: how many
things a newcomer must understand before the first useful tap. Written for #524 (the owner, 27 November 2026: "without
the whole view, it leads to some place in the island; entering the island too deep is still unsolved"), by Claude Opus
5.5 in the nightly build of 28 November 2026, from the code as it stands on main. The options for a better structure are
drawn in `docs/prototypes/ways-in/index.html` (on the branch `claude/archive-2026-12`, `docs/ARCHIVE.md`); the owner chooses among them, and the full build follows as its own task.

Depth counts the things on the screen a newcomer has to read before a tap does something useful: 1 is one picture with
one obvious move; 4 or more is a tool.

## From the first page (Hold, `#/`)

| Way in | Lands on | On screen then | Moves from there | Depth |
| --- | --- | --- | --- | --- |
| *Build your stack* (Hold's last block, `src/v2/holdisle.js`) | `#/stack` | Until 28 Nov: the whole instrument (seven rungs with live numbers, five gene menus, *Fifty years of polish* with its year, directions and agents, Look · Do 7 · Ask 6), filed as *The Lab › Your stack*, the loop lighting *Use*. Now: the ladder alone, filed under *The first page*, no stage lit; the genes, the polish and the agents one step away | the rungs, Every attempt, Its niche, As designed · made · used, the loop | was 6, now 2 |
| A rung of the ladder | `#/stack/<rung>` | the stack flown to that rung, its controls in Do (`#/stack/chip`: Do 14, thirteen stepping stones) | the rung's controls, its stones (`#/do/<id>`), along its faces | 4 |
| *the island* (quieter link) | `#/island` | the 3D map of places, the welcome card | a place (tap), the loop, the Map | 2 |
| *the Map* (quieter link) | `#/log` | the cut through the ground: the loop as the ground line, each place a shaft of its levels, your log under it | any level or place by a tap, the lattice, jump by name | 3 |
| A core question on a moment or a wall | `#/q/<id>` (since #517) | one question's card: the question, a still picture, why it matters, where it lives | a lit level (one address with the lens on, `#/on/<id>/<address>`), its challenges' levels (`#/on/do/…`), its experiments, a field question at its home, It meets and the pair held (since #549) | 1 |
| A *Play it here* link on a block | the level's view (`#/dive/gate`, `#/line/print`, `#/bench/need`…) | that view, its frame and card | in · out, along, the card | 3 |

## From the bar (every page)

| Way in | Lands on | On screen then | Moves from there | Depth |
| --- | --- | --- | --- | --- |
| The logo | `#/` | the first page | as the first page | 1 |
| *Map* | `#/log` | the Map (see above) | the Map's moves | 3 |
| A stage of the loop | one of five kinds of place, by `alongTo` (below) | a place on the island, a stack face, a line step, the bench or the dive at the level you hold | whatever that view offers | 2 to 5 |
| *Break it* (⚑) | a panel over the page | what was reported here, a form | keep a report | 1 |

## From the island and the places

| Way in | Lands on | On screen then | Moves from there | Depth |
| --- | --- | --- | --- | --- |
| A place on the island | `#/place/<p>` | the place's card over the island (Look · Do · Ask) | inside (its first level), its challenges, along the road | 2 |
| *Inside* a place | its first level (`#/place/datacentre/0`, `#/place/studio/1`, `#/line/<step>`) | the flight, the room or the line, with the frame | in · out, along, the card's three faces | 4 |
| The Lab | `#/place/lab` | the record of the build, the plan, the stack's door | `#/build`, `#/stack`, the machines | 3 |
| Out to the sea (↑) | `#/ecosystem` | the islands around: phones, cars, tools, materials, power | another island, What if?, the supply map | 2 |

## From a level, the stack, a lab, a card

| Way in | Lands on | On screen then | Moves from there | Depth |
| --- | --- | --- | --- | --- |
| A level in a view (the rail, ↑ ↓) | the next level in or out | the same frame, the next picture | the same moves | 2 |
| A mark on the picture, or Ask | a lens on the level | the lens card: its form here, True here, what it repaints, Play it here, the core question at its foot (now a link to its card) | its card, Hold both, ↑ ↓ with the lens on | 2 |
| A challenge (Do, `#/do/<id>`) | the level where it is played | its lab in the card, the picture behind | play, back to Look | 3 |
| A stack's mark | the lens alone in the stack's card | as a lens card | its card | 2 |
| A core question's card (`#/q/<id>`) | the card | three bands: see it, place it, read it | a lit level with its lens on, a rung of the stack, the levels holding its challenges (Do) or experiments, a field question at its home, It meets and the two held (#549) | 1 |
| A level with a face open (`#/on/<face>/<address>`, #549) | the level, with that lens on, two held, or its Do | the level's view, its card on that face | as that level; the address keeps the face until it changes | 2 |
| A shared link | the address it holds, whole | the view, as the sender saw it (the island behind a reading page) | that view's moves | as that view |

## Where a stage of the loop lands: every destination of `alongTo`

`alongTo(whereOf(address), stage)` in `src/engines/way.js`, run on main for the addresses below (· : the button is
the stage you are at, and does nothing). The same button goes to five kinds of place:

1. a **place on the island** (`#/place/<stage's place>`): from the island, a page, and every stage nothing carries to;
2. a **stack face** (`#/stack/design`, `#/stack/make/<rung>`): from the stack, design and make turn the plates;
3. a **line step** (`#/line/wires`, `#/line/test`, `#/line/pkg`): from the line, make, test and ship walk it;
4. the **bench** at the level you hold (`#/bench/need`, `#/bench/gates`, `#/bench/layout`): design, from a level that has a twin as designed;
5. the **dive or the chip** at the level you hold (`#/dive/<level>`, `#/chip/<n>/build`, `#/dive/die/made`): use and make, from a level that has a twin there.

| From | Where it is (view · stage · level) | Open | Design | Make | Test | Ship | Use |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `#/` | island | `#/place/lab` | `#/place/studio` | `#/place/fab` | `#/place/test` | `#/place/port` | `#/place/datacentre` |
| `#/island` | island | `#/place/lab` | `#/place/studio` | `#/place/fab` | `#/place/test` | `#/place/port` | `#/place/datacentre` |
| `#/place/lab` | island · open | `#/place/lab` | `#/place/studio` | `#/place/fab` | `#/place/test` | `#/place/port` | `#/place/datacentre` |
| `#/place/studio` | island · design | `#/place/lab` | `#/place/studio` | `#/place/fab` | `#/place/test` | `#/place/port` | `#/place/datacentre` |
| `#/place/fab` | island · make | `#/place/lab` | `#/place/studio` | `#/place/fab` | `#/place/test` | `#/place/port` | `#/place/datacentre` |
| `#/place/datacentre` | island · use | `#/place/lab` | `#/place/studio` | `#/place/fab` | `#/place/test` | `#/place/port` | `#/place/datacentre` |
| `#/place/datacentre/2` | flight · use · rack | `#/place/lab` | `#/place/studio` | `#/place/fab` | `#/place/test` | `#/place/port` | · |
| `#/place/studio/1` | room · design · need | `#/place/lab` | · | `#/dive/die/made` | `#/place/test` | `#/line/pkg` | `#/dive/chip` |
| `#/dive/rack` | dive · use · rack | `#/place/lab` | `#/place/studio` | `#/place/fab` | `#/place/test` | `#/place/port` | · |
| `#/dive/chip` | dive · use · chip | `#/place/lab` | `#/bench/need` | `#/dive/die/made` | `#/place/test` | `#/line/pkg` | · |
| `#/dive/block` | dive · use · block | `#/place/lab` | `#/bench/layout` | `#/chip/1/build` | `#/place/test` | `#/place/port` | · |
| `#/dive/gate` | dive · use · gate | `#/place/lab` | `#/bench/gates` | `#/chip/2/build` | `#/place/test` | `#/place/port` | · |
| `#/dive/switch` | dive · use · switch | `#/place/lab` | `#/place/studio` | `#/chip/3/build` | `#/place/test` | `#/place/port` | · |
| `#/dive/atom` | dive · use · atom | `#/place/lab` | `#/place/studio` | `#/chip/4/build` | `#/place/test` | `#/place/port` | · |
| `#/dive/phoneboard/phone` | dive · use · phoneboard | `#/place/lab` | `#/place/studio` | `#/place/fab` | `#/place/test` | `#/place/port` | · |
| `#/dive/die/made` | dive · make · die | `#/place/lab` | `#/bench/need` | · | `#/place/test` | `#/line/pkg` | `#/dive/chip` |
| `#/chip/3/build` | chip · make · switch | `#/place/lab` | `#/place/studio` | · | `#/place/test` | `#/place/port` | `#/dive/switch` |
| `#/bench/need` | bench · design · need | `#/place/lab` | · | `#/dive/die/made` | `#/place/test` | `#/line/pkg` | `#/dive/chip` |
| `#/bench/gates` | bench · design · gates | `#/place/lab` | · | `#/chip/2/build` | `#/place/test` | `#/place/port` | `#/dive/gate` |
| `#/bench/layout` | bench · design · layout | `#/place/lab` | · | `#/chip/1/build` | `#/place/test` | `#/place/port` | `#/dive/block` |
| `#/line/print` | line · make · print | `#/place/lab` | `#/bench/gates` | · | `#/line/test` | `#/line/pkg` | `#/dive/gate` |
| `#/line/test` | line · test · test | `#/place/lab` | `#/place/studio` | `#/line/wires` | · | `#/line/pkg` | `#/place/datacentre` |
| `#/line/pkg` | line · ship · pkg | `#/place/lab` | `#/bench/need` | `#/line/wires` | `#/line/test` | · | `#/dive/chip` |
| `#/stack` | stack · use | `#/place/lab` | `#/stack/design` | `#/stack/make` | `#/place/test` | `#/place/port` | · |
| `#/stack/chip` | stack · use · chip | `#/place/lab` | `#/stack/design/chip` | `#/stack/make/chip` | `#/place/test` | `#/line/pkg` | · |
| `#/stack/make/gate` | stack · make · gate | `#/place/lab` | `#/stack/design/gate` | · | `#/place/test` | `#/place/port` | `#/stack/gate` |
| `#/log` | log | `#/place/lab` | `#/place/studio` | `#/place/fab` | `#/place/test` | `#/place/port` | `#/place/datacentre` |
| `#/q/perfect` | island | `#/place/lab` | `#/place/studio` | `#/place/fab` | `#/place/test` | `#/place/port` | `#/place/datacentre` |
| `#/do/flaky` | bench · design · gates | `#/place/lab` | · | `#/chip/2/build` | `#/place/test` | `#/place/port` | `#/dive/gate` |

What this shows: *Open* always lands on the Lab, and *Test* lands on the test house from everywhere but the line; the
other four depend on where you stand, so the same button is a place on the island from a page, the bench from a gate,
a stack face from the stack and a line step from the line. A card (`#/q/<id>`) and the first page are read as the
island, with no stage lit.

## What was fixed on 28 November (the smallest build)

- From the first page, the stack is no longer filed as one place of the island: its path reads *The first page › Your
  stack*, its up arrow and Escape lead back to the first page, and the loop in the bar lights no stage while you stay
  in the stack (`src/v2/stack/card.js`; Hold's ways into the stack mark the arrival, `src/v2/holdisle.js`).
- `#/stack` from the first page opens on the ladder alone: the genes and the dock (fifty years of polish, the
  directions, the agents) wait behind one button in the card, *Fifty years of polish →*; opening a rung brings them back.
- Reached from the island (the Lab) or by its address, the stack is as before.

Not built (the owner decides first): the bar's three whole views, the Map as the home, the loop's new role.

## Five kinds of entry, and the record (audit of 30 November 2026, #670)

The review the owner brought on 30 November asks that a person can enter through a **scientific question**, a **physical
phenomenon**, an **existing chip**, a **design challenge** or an **unexpected failure**, that each leads on to the others,
and that the lab stays one open world rather than one set journey. The bar written in #670: your shared record (your
stack, `#/stack`, or your chip, `#/studio/<level>`) is at most 3 moves from every entry, at least 3 other kinds are
reachable from it, and no single stop is required. A *move* is one tap or one typed address segment. Counted from the
tables above and the code on main (`src/engines/way.js`, `src/v2/holdisle.js`, `src/data/labs/`).

**What makes the record close for every entry:** *Stack* is in the bar's one pill (*Island*, *Map*, *Stack*) on every page,
so from anywhere your stack is **one move** away. The chip's studio is one more (the loop's *Design* stage). The record is
therefore never more than 2 moves from any entry that shows the bar. Where an entry is a *card* or a *sheet* the bar
still shows.

| Kind of entry | Ways in today | Lands on | Moves to the record | Other kinds reachable from there |
| --- | --- | --- | --- | --- |
| **Scientific question** | a core question's card (`#/q/<id>`), a mark on a picture (a lens), a question from the field at its home, a core question on a first-page block | the card, or the level with the lens on (`#/on/<lens>/<address>`) | 1 (the bar's *Stack*); the card also names a rung of the stack | phenomenon (the lit level), design challenge (its challenges in Do), existing chip (the level at a chip), failure (a lens such as *Perfect fails*) |
| **Physical phenomenon** | the dive (`#/dive/<level>`, atom to rack), the labs of the physics levels (crystal, implant, litho, semiconductor, `#/do/<id>`), the flights through a data centre, a phone, a car | a level with its picture and a thing to look for (`src/data/seek.js`) | 1 (the bar's *Stack*); in the dive the chip's layers are `#/chip/<row>/build` | scientific question (the mark on the picture), existing chip (the chip level of the same dive), design challenge (the lab at the level) |
| **Existing chip** | a phone's board (*Look inside*, teardown), the chip X-ray (*Read the die*, dies), a flight's chip, the dive's chip (`#/dive/chip`), the first page's one chip of twelve blocks | the chip as a level; the first page's chip (`#/hold/chip`) | 1 (the bar) or 1 (the first page's last block, *Build your stack*) | phenomenon (down the dive), design challenge (*Play it here*), question (the block's card), failure (a block's red edge) |
| **Design challenge** | a challenge in Do (`#/do/<id>`), the studio's bench (`#/bench/need`), *Grow an architecture*, *Invent a transistor* (`#/do/transistor`), the Lab's challenges | the lab in the card with the picture behind | 0 to 1: your design, switch and slice are the record's own parts; the carry reads them | existing chip (the level it is played at), phenomenon (the lab's level), failure (a fault in the made chip), question (the lens at its foot) |
| **Unexpected failure** | the first page's failing blocks (a block keeps its red edge until tried, #617), *Catch the silent errors* (`errors`), *Trust it or not* (`trigger`), *A reliable whole from flaky parts* (`vote`), the line's test and the spoiled copy (`pickDefect`) | the place where it fails, with the fault shown | 1 (the bar), or through the factory: *Design → Make → Test* are along-moves of the loop | question (Perfect fails, Time), existing chip (the die it happened on), design challenge (fix it in the studio) |

**Result against the bar.** All five kinds meet "the record at most 3 moves away" (every one is 0 to 1 moves, because
the bar's *Stack* is on every page). Every kind reaches at least 3 of the other four from where it lands. No single stop
is required: none of the five depends on the first page (every address above is shared whole and opens on its own, since
#549 and #571) or on the stack's own flow.

**What the audit cannot show, and the gaps** (listed as proposals on #670, not filed):
- *Existing chip* has no way in that starts from a real chip someone names (a RISC-V core, a known die): every chip met
  is the lab's own model or a teardown. *Read a real open chip* is in `docs/IDEAS.md`.
- *Unexpected failure* has no entry that starts from a failure the visitor brings (a bug, a wrong answer, a chip that
  runs hot). *Break it* (⚑) reports a break in the lab, not in a chip.
- *Physical phenomenon* is entered by level, not by phenomenon: there is no way in by naming one (heat, tunnelling,
  noise), only the levels where it happens.
- *Along* keeps your stack's rung (`docs/SYSTEM.md` §3), so the stack leads the journey; the ghost run (`thread`) adds a
  suggested next link. Neither is required, but both are the default path of the first page's last block: watch that the
  five kinds stay the doors and the stack stays the room, not the corridor.
