# The system

The one rulebook of how the lab is shaped: the world state every view shares, how a view draws it, the moves, the grid
of levels × parts and how a picture explains, the main thread, the atlas, the frame and the card. Read it before adding
a view, a part, a question, a challenge or a story.

**Where it stands among the documents.** The owner's decisions (`docs/DECISIONS.md`) and the key concepts
(`docs/CONCEPT.md` §10, the *why*) come first; this document is the *how* that follows from them, and it is the only
rulebook. Each area's document describes what that area holds and keeps these rules: the island in `docs/WORLD.md`,
Your stack in `docs/PATH.md`, your chip in `docs/CHIP.md`, the labs in `docs/LABS.md`, parts acting together in
`docs/TOGETHER.md`, machines in `docs/MACHINES.md` and `docs/SPECS.md`, the first page in `docs/HOLD.md`, the phone in
`docs/PHONE.md`, the code in `docs/ARCHITECTURE.md`. Where one of them seems to say otherwise, it is out of date: bring
it in line with this one, or change the rule here. Until 9 December 2026 the how was written in five documents
(SYSTEM, ONE-WORLD, INTERACTION, FRAME and the rules in WORLD); they were made one here (#1203), the earlier texts are
kept on the branch `claude/before-shape-docs-2026-12-09`, and the three old names, kept a day as pointers, left `main`
once no code cited them (#1246, [ARCHIVE.md](ARCHIVE.md)).

The problem it solves: views built one by one each invent their own way to show content and to move, so the same
things (the chip, a gate, printing) end up told several times in several ways, and words pile up in a column beside
the picture. The lab grows by adding content, so the way content is shown must not grow with it.

The owner's diagnosis (28 November 2026): the lab was designed and coded view by view, with no system at the start.
Immersion comes from continuity of objects, states and interactions more than from elaborate animation. So a move
should keep the object, the design state, the scale and the question whenever it can. The code showed the same thing:
*where you are* was said five ways, each added when its view was built (the loop's stages in the bar, places on the
island, faces on the stack, steps in the studio and on the line, years on Hold), and `docs/WAYS-IN.md` measured the
cost: the same *Design* button landed on five kinds of place. The documents named three spines (the loop, the path and
the core questions); the main thread (§5) is now the one. What was missing was one idea of where you are that every
view shares (§1), and one rule for how a picture says what it is, why it behaves and how sure we are (§4).

| § | Sets |
| --- | --- |
| 1 | The world state: one `focus`, always in the address |
| 2 | Every view is a camera: the grid of a chip's life and scale, the six kinds of view, steps and levels |
| 3 | One interaction language: the moves and the continuity contract |
| 4 | How a picture explains: form, flow, lever, ground; the channels; levels × parts, the grid; 4b, how true |
| 5 | The main thread: a chain of consequences, seven turns, the kernel test |
| 6 | The atlas: one home for every thing; questions from the field; reading pages |
| 7 | One frame, three modes: the caption, the side panel, the phone sheet, Read; the bar; no cuts; one look |
| 8 | One card language |
| 9 | Adding something |
| 10 | Where it stands, and the test |

## 1. The world state: one focus

Every screen is a view of one state, kept in one object and written to the address.

| Part of `focus` | Means | What a visitor feels | The move that changes it |
| --- | --- | --- | --- |
| `thing` | the thing in hand: your chip, a gate, a machine, a station | **yes**: the protagonist | tap |
| `rung` | how close: world, mind, machine, chip, block, gate, switch, atom | **yes** | in · out |
| `stage` | when in the chip's life: open, design, make, test, ship, use | **yes**: as a material (§4) | along |
| `time` | the field's time: Hold's fifty years, the stack's fifty years of polish, one scrubber | as a scrubber, where there is one | drag the scrubber |
| `version` | which machine: yours, today's, another attempt | as ghosts beside yours | set a dial (yours); pick an attempt (the field) |
| `question` | the question picked up, if any | as a lens over the world | ask (a question's mark) |
| `sure` | how sure the picture is | as grain and touch (§4), never a place | none: it is a layer |

Visitors feel three things: the thing in hand, how close, and which stage. Time, the version, the question and how sure
are present but quieter. Time is one scrubber, the same on Hold and in Growth. Other versions are ghosts, like a racing
game's ghost car: today's computer stands faintly beside yours. The question and how sure are layers over the world, not
places in it. (Fable's review: five coordinates felt at once would turn the world into an address scheme, and history
is time, not a version.)

**Rules.**
1. Every view reads the whole `focus` and writes only its own part of it.
2. The address always holds the whole `focus`. A shared link opens exactly what the sender saw. In the prototype:
   `#at=gate&stage=make&V=0.320&care=2&q=perfect`.
3. **Every route is declared and flown through visibly.** Most moves change one part (in · out, along, a dial). Some
   good moves change two: Hold's last block to the stack, a station's *Go inside*, a question card's lit level. Each of
   these is written down as a route, and the camera flies it. Nothing jumps. A test fails on an undeclared route.

Built (#571): `src/engines/focus.js` reads and writes `focus` (`focusOf`, `addressOf`) and declares every route
(`ROUTES`, `routeFor`); the parts a path cannot say follow it as `?thing=…&time=…&version=…&q=…`. The router logs each
move with its route (`src/v2/shell.js`, `window.__focus`), the dive and the line write the part picked and the thread or
lens held into the address (`src/v2/glue/flat.js`), and `tests/focus.test.mjs` runs every address of `docs/WAYS-IN.md`.

## 2. Every view is a camera

A view is a camera on the one world, not a page. There are three kinds:

| Kind | Holds | Lays out | Views |
| --- | --- | --- | --- |
| **Close-up** | every part of `focus` | nothing | a rung of the stack, a level of the dive, a station, Hold's square |
| **Spread** | all but one | one part, across the screen | the dive and the stack (how close: one rung at a time, or all at once); the studio and the line (stage: the steps inside design, inside make); Hold (time: 1971 to the wall) |
| **Atlas** | the rest | two parts at once | the Map (how close × stage, with your trail); the field (need × distance from today); a question card (where one question lives, across rungs and stages) |

The island is the world at its own scale. It lays out the chip's life as geography, and the islands across the sea
(phones, cars, materials, power) as places it depends on. It is the one view whose layout is a place more than an axis,
and it is reached by pulling back far enough.

A close-up and a spread meet like this: going from a close-up to a spread, you stay where you are and the rest unfolds
around you; going from a spread to a close-up, you fly into what you picked.

### The grid of a chip's life and scale

The lab is one grid (`src/engines/way.js`, `docs/reviews/structure.md`). It says where a thing is; the grid of levels ×
parts (§4) says for what goal, and how true, a thing is shown there. An address is a cell of this one; a view that shows
a cell of the other says it after the path (`?lv=<level>.<part>`, §1).

- **Across** runs a chip's life: its three faces, as designed, as made, as used. On the island they are the loop
  road's places, **Open → Design → Make → Test → Ship → Use**, and what is learned in use opens the next. It starts
  with what is open, and there are two ways in: a thing someone needs, or a thing that has just become possible and is
  still looking for its use. The community stands at that stage (the Lab, the village). The order of exploring is
  the main thread (§5), never the loop (#807, closed on 8 December 2026).
- **Down** runs scale: a place, then its levels, one inside the next, to the atom.

| | Open | Design | Make | Test | Ship | Use |
| --- | --- | --- | --- | --- | --- | --- |
| **The place** | the Lab, the village | the studio | sand to crystal, the factory | the test house | the port | the data centre (and the phone and car islands) |
| **Its steps** | what is open → a piece | the job → describe → check | crystal → wafers → clean → deposit → print → etch → implant → wires | test | package → out | building → rack → board |
| **Chip** | a piece of the computer | the job | a die on its wafer | | in its package | the chip |
| **Block** | | layout | wires | | | the block |
| **Gate** | | gates | print | | | the gate |
| **Switch** | | | etch | | | the switch |
| **Atom** | | | crystal, implant | | | the atom |

An address is a cell, and it is always in the browser's address bar: moving inside a view rewrites it. Where the
things inside a place follow each other in time they are **steps**; where one is inside the next they are
**levels**. The moves across it are in §3.

Along holds the depth (`alongTo`, tested for every level): a gate in use → the gate being printed → the gates you
designed. Where a level does not exist at a stage,
along lands at that stage's place on the island. `TWINS` in the atlas says which level is which at each stage.

| Level | Designed (studio) | Made (factory) | Used (dive) |
| --- | --- | --- | --- |
| Chip | the job | a die on its wafer; its package at the port | in the rack, the phone, the car |
| Block | layout | wires | blocks on the die |
| Gate | gates | print | gates in a block |
| Switch | — | etch | sheets of silicon |
| Atom | — | crystal, implant | the silicon itself |

Your own design rides through all three: its masks drive printing, its copies are tested.

### Steps and levels, drawn

Steps follow each other in time, levels sit inside each other, and they are never drawn as one list (#266). In the
studio (`#/bench/<step>`) and on the factory's line (`#/line/<step>`) the steps are **one line from left to right**
across the top of the picture (`o.steps` in `src/v2/frame.js`, the same component in both): the step you are at lit,
the ones before it done, the line filled up to it; ← →, *Next →* and a tap on a step walk along it. On a phone it is a
strip: the step, ← → and how far along (*5 of 11*). The **rail at the side holds only levels**: a step that shows a
level of the chip lights it there (the job is the chip, layout its blocks, gates its gates; the line packs the chip,
wires the blocks, prints the gates, etches the switches, grows and implants the atoms), and the rail is absent at a
step that shows none (describe, check, masks; slicing, cleaning, depositing, testing, shipping). A tap on a level
goes to the step that shows it; in the studio ↓ ↑ move in · out through them (the job → layout → gates), and on
the line ↓ goes into the station's machine. *Around here* offers the level at another stage (*As it is made*, *In
use*) only where the step shows one, and walking the line to the test house or the packing is a step along, not the
same level at another stage. The logic is `stepsOf`, `levelOfStep`, `levelsOfSteps`, `stepOfLevel`, `inOutOfStep`
and `holds` in `src/engines/way.js`, tested in `tests/way.test.mjs`.

### A face by its address

A level's card can be reached with one of its faces open, by one address (#549): `#/on/<face>/<address>`, where
`<address>` is any address of a level (`#/dive/gate`, `#/place/datacentre/4`, `#/bench/need`, `#/stack/gate`) and
`<face>` is

- a core question's id, `#/on/perfect/dive/gate`: the level with that lens on, as if its mark had been tapped;
- two ids joined by `+`, `#/on/perfect+trust/stack/gate`: the two held together (the second where it lives there too);
- `do`, `#/on/do/line/print`: the level's Do, its challenges.

The shell routes the address under it (`unOn` in `src/engines/way.js`; `whereOf` reads the cell under it, with `on`
set) and leaves the face wanted; the level's frame opens it once it is at a level where the lens lives, after the
view's own choice of face (`src/v2/glue/frame.js`, `open` and `lives` on the frame in `src/v2/frame.js`). While the
face stays as it was opened, the address keeps it, so a reload or a shared link comes back to the same face; changed by
hand the address follows it, and put down (or the level left) it is the level's own address again. Everywhere else a
mark tapped is as it always was, and the address does not change. The core question cards lead out through it
(`src/v2/qcard.js`): a lit level with the card's lens on, a level's challenges, a question from the field at its home,
and a pair held.

### Six kinds of view

A view is a way of drawing a row or a column of the grid. Each kind is used for what it shows best, and for
nothing else. A visitor never has to know a view's name.

| View | For | Where |
| --- | --- | --- |
| Map | places and how they connect | the island, the ecosystem |
| Flight | moving into a place, continuously, in 3D | the data centre, the phone, the car |
| Dive | the depths inside a chip, as a flat, continuous zoom | block, gate, switch, atom |
| Stack | a chip's levels as made, the lower half of the Make column | inside a chip, built bottom up; reached along from the dive, never a second way down |
| Line | the factory, step by step, following a wafer | crystal to package |
| Bench | doing: describe, code, simulate, check | the studio, and every challenge |
| Together | many parts acting together over time: agents, their local rule, the four dials and a fan of histories (#849) | the block, the gate, the switch and the atom so far, the Ensemble level of the dive's levels |

The flat dive stays: below the chip a blueprint zoom reads better than 3D. The earlier site's dive moves into the
frame below for exactly those levels.

**The three core visual systems** (the owner, 3 December 2026, #804): **the dive** (scale: one thing inside the next,
chip to atom), **Your stack** (composition: a machine's levels built on each other, `src/v2/stack/`) and **parts
acting together** (many over time: `#/together/<level>`, `src/v2/together/`, `docs/TOGETHER.md`, #849). The third is
the grid's *Ensemble* level (§4): it is opened from the dive at the level you stopped, through a
door over the picture (`src/v2/together/portal.js`, mounted by the frame as the level strip is; `ensembleOf` in
`src/engines/way.js`), shows the same level with many of its parts acting together, and leads back to it, so the zoom
stays one world (the route `ensemble` in `src/engines/focus.js`, which changes no part). One language at every level:
a grid of parts, each in line with the whole's right answer or not, one ringed with lines to the parts it listens to;
a fan of a hundred seeded histories coloured by how they ended, the median through them; how often, with its range;
the local rule in words; the four dials of Emergence (scale, organization, information exchange, feedback) and what
the level is given. 2.5D, flat on purpose; every label is HTML. Its numbers are counts of histories and their range,
never one story of what will happen. The first two levels are the block (gates that vote, `src/engines/vote.js`) and
the atom (spins that settle, `src/engines/settle.js`), both on `src/engines/together.js`; their labs stay their
challenges, and the view leads to them. The third is the gate (cells with local rules, `src/engines/cells.js`, #1021):
a row, so its parts are drawn as rows over time, and its challenge (the density task) is the view's own, credited when
a rule's fan beats your best. The fourth is the switch (p-bits sampling from noise, `src/engines/pbitnet.js`, #1022):
a graph, so its parts are p-bits on a ring seen a little from above, and its challenge (the biggest cut in the fewest
ticks of the clock) is the view's own, its claims marked as claims. The other levels follow, one task each.

### Inside a chip: the dive's levels as made

The dive is the one way down through a chip (`#/dive/<level>`, the chip as used). The same levels as made are
`#/chip/<row>/build` (`src/v2/chip3d.js`), the lower half of the Make column: a cut through a chip, its layers
stacked as they are, the package, the wires of a block, the gates, the switches, the silicon. Each row is a level
of the dive and the factory steps that make it: crystal and implant make the silicon, etch makes the switches,
print makes the gates, wires join them, packaging closes it (`MADE` in `src/data/weave.js`). You reach it along
the loop from the dive (← round to Make), at the level you are at, and go back the same way (#230); in · out moves
through its rows, the layers above you not made yet, so climbing it builds it, one step at a time. Its card is
the dive's: up, deeper, the step on the factory's line, and the level at the other stages. Once you have won a
design at the studio, your design is in these layers too: its gates printed at Print, its transistors etched at
Etch, its wires laid at Wires (`yourDesign`).

## 3. One interaction language

Seven moves, the same in every view, each bound to things on the picture rather than to buttons beside it. The seventh,
*Level*, was approved by the owner on 3 December 2026 (§4, *Levels × parts*); its form was settled with the recommended
option and built on 7 December 2026 (#876): the level strip on the thing.

| Move | What it does | Mouse and touch | Keys |
| --- | --- | --- | --- |
| **Tap** | picks the thing; the camera frames it | tap, click | Tab, Enter |
| **In · out** | how close: into the part in view, or up to the level above | scroll, pinch, tap the part, the rail, ↑ top left (on the island it leads to the world around it) | ↓ ↑, Escape goes out |
| **Along** | the chip's life, keeping the thing and its rung where it exists at that stage; on a row of steps, the step before or after | the island's places round the loop; *Next* in a place's card; swipe on the line (the bar held the six steps until #806) | ← → |
| **Set** | a dial on the thing itself; your setting stays, and enters your record | drag the dial | arrow keys on the dial |
| **Hold** | carries: picks up your chip or a question so it comes with you into the next move | press and hold | Space |
| **Ask** | picks up a question by its mark; the world drains to grey and what it asks about rises | tap the mark | Enter on the mark |
| **Level** | the same thing at another level: principle, intuition, engineering, exact, ensemble (§4); keeps the thing, its rung, the part you are looking at (its looks, concept, mechanism or model) and the question you hold | the level strip on the thing, wherever a view shows a cell of the grid (§4, *The Level move, built*) | [ one level down, ] one up (#1008); Tab to the strip, Enter; the strip also stands on parts acting together (Ensemble lit, #1033) |

*Set* replaces the proposal's *Turn*, which is already the atlas's word for along the faces (`TWINS`). *Ask* replaces
*Mark*, which already means both the truth pill and a lens's mark.

**Hold means carry, everywhere.** On Hold, holding carries the square through the fifty years. Everywhere else it
carries your chip or a question into the next move, and dropping it on a place asks what that place would do with it.
This answers the owner's feedback of 27 November (holding was used too much): holding keeps Hold's gesture, with one
meaning.

**Weight.** A move must feel like a game, not a spreadsheet. A dial has resistance near a limit. A break has a sound.
What you change shows its consequence where it lands (§5), in the same frame as the move.

**The continuity contract.** Every move keeps it:
1. A move changes only what its route declares. The rest stays.
2. The thing you hold never leaves the screen during a move. It is the camera's anchor.
3. If the thing does not exist at the destination (an atom *as designed*), the camera steps visibly to the nearest rung
   where it does, and says why in one line (`FACE_OF`'s `none`). It never jumps to a generic place.
4. Your record and the question you hold come with you everywhere.
5. No cuts: the camera flies, materials turn, and nothing is swapped or faded in.

### Where the moves come from

- **Zoom is the way in and out.** Zooming interfaces put everything in one space and let you zoom in to see detail
  and out to see context, instead of opening and closing windows; the move between levels is continuous and
  animated so you never lose your place (Raskin's ZUI; Bederson and Hollan's Pad++ and its *semantic zoom*, where a
  thing is drawn differently at each scale). City builders work the same way: you never "open" a building, you
  come closer and it shows more.
- **The world carries the interface.** Diegetic and spatial interface (labels on parts, lights on machines, a
  status you can see from far away) instead of panels over the picture; a small heads-up layer that appears when
  something changes and fades when idle. Factory games let you point at any machine and see what it is doing and
  what is holding it back, in place.
- **One inspector.** Whatever you select (a place, a machine, a part, a person's design) is described by the same
  card, in the same spot, with the same three faces: Look, Do, Ask.

### The rules of moving

1. **Tap selects; the camera frames what you selected; the card describes it.** Nothing else happens on a tap.
2. **In and out are zoom.** Scroll, pinch, double-tap, or ↓ ↑. Zooming into a selected building opens it where it
   stands: the roof lifts away and the near walls fade, and what is inside is there, in the same scene. Zooming
   into a selected machine goes closer still, into the machine. Zooming out reverses the same path: the walls come
   back and the roof closes as you pull away. The card's *Go inside* is the same move as one button, beside the thing
   it enters (§7, *The way in*), and the card says how to zoom ("zoom in to go inside").
3. **No cuts.** A level that is not yet built into the island's scene is entered by the camera diving into the
   place first, and left by starting close to the place and pulling back. Each new level is built into the scene
   it belongs to, one at a time; the factory is first. Where the island stands a view's own things, the two share one
   camera: the factory's tools are the line's machines in the same metres, so going in flies the island's camera to the
   line's own eye over the station's machine and the line starts from exactly there, and coming out the island starts
   where the line's camera was and rises (`diveLine` and `from` in `src/v2/map3d.js`, `LINE_EYE` in
   `src/data/views3d.js`); the page's zoom between them is only a dissolve of the same picture (`data-hand`, #465).
4. **The address always says where you are**: `#/place/fab` is the factory, open; `#/place/fab/etch` is its etch
   tool, selected; `#/line/etch` is inside the etch tool.
5. **Words are on things.** Inside an open building, every machine has its name over it, in HTML over the scene
   (never drawn into it). The card holds the sentence and the questions, never the navigation.
6. **Grown up, not a toy.** Muted materials (white enclosures, steel, glass, epoxy floors), light that tells you
   something (the yellow light of the lithography bay, the glow of a plasma), motion that is the process itself
   (carriers riding the overhead rail, a platen turning), and colour only where it carries meaning.

### An open world

No one way on. Exploring is not a tour: a place's card offers what stands around it on the island, nearest first,
with the next stage of a chip's life as one way among them (→ still takes it), and no card counts steps. Inside, the same: the dive, the line, the studio's bench and the data centre's flight end
their card with the ways around the level, the levels on either side (up and down in a dive, earlier and later along
the work) and the same level seen at other stages of a chip's life (as designed, as made, in use), all in one row,
none of them "next". Everything
that moves can be tapped and followed, as in an open-world game: a ship (what it carries, from where to where), the
plane, a truck on the loop, a figure walking to what is open (which open thing pulls it; never who). The camera keeps
it in the middle until you drag; its card offers the way to where it is going. Attention moves: when a challenge is
won or an entry is added, the pull changes, and the figures already out turn from where they are toward the new
calls instead of starting again.

## 4. The design system: how a picture explains

Every core visual system answers four things, and may show them at once or one at a time:

| Layer | Answers | Drawn as |
| --- | --- | --- |
| **Form** | what it is | shapes, names on the parts, containment by rung |
| **Flow** | why it behaves as it does | what moves: charge, bits, heat, errors; limits drawn as walls you can hit |
| **Lever** | what changes when you intervene | dials on the thing; the consequence travels and lands where it is felt; what moved most says so; whether the limit moved and what it cost says if it worked (a dial's position never does) |
| **Ground** | how we know | grain and touch on every element; the model horizon |

**Tried is not verified** (#668, from the review the owner brought on 30 November 2026). A dial's position never counts
as a success; only the engine's verdict does. Changing a control is an attempt. Whether it improved anything is a
comparison of two carries, made by the engine: `verdictOf(before, after, aim)` in `src/engines/verdict.js`. It names the
limit you are up against before and after. The carry has only two: a wreck at its rung (`R.broken`), or the machine's
pace, held by its links or by its heat, the lower of the two (`rungs.machine.more.pack.by`). It also lists the figures
that improved, and the trade-off: the figures more than 5% worse. A chance is judged by its direction only, never by a
ratio. Then it gives one verdict, the first of these that holds: *aim met* (the stack's need is met now and was not
before), *the limit moved* (the wall itself moved: it is gone, another one binds, or it moved more than 5% out),
*moved, but the limit did not*, *no effect*. Backing away from a wall is not moving it. A lower clock makes less heat, so
the pace against the same cooling rises, but the wall stays where it was. The lab's ghost run shows why this matters:
at 1 V the clock doubles, and the machine does 10% less, because its heat now binds (`hot` in `THREAD`). A what-if's
verdict says it was assumed. The same rule holds for the challenges: each check of the engines' `CHECKS`
(`src/engines/paradigms.js`, `src/engines/grover.js`) is tested in `tests/verdict.test.mjs` against its engine's own
measure, over states that move its dials across the goal. A new check needs its row there. Only `CHECKS` is tested
this way. The labs that keep their own verdict in `src/v2/labs/` are not tested yet. How the verdict looks on the stack
waits for the owner's pick between two prototypes, on the branch `claude/proto-668`: the limit drawn as the wall you are
against, or the cost drawn where it is felt.

**One meaning per channel.** Outside a lens, each visual channel carries one meaning, everywhere:

| Channel | Means | Notes |
| --- | --- | --- |
| Position and zoom | how close | the rung |
| Material | the stage | designed: **drawn line**; made: **solid matter**; in use: **lit and flowing**. Open is a ghost, tested is probed, shipped is sealed |
| Hue | what it is about | red: a signal (a break, a wall, now); warm: heat; the lab's blue: yours (a dial you set) and a way in |
| Motion | only what really moves | a carrier on a rail, bits on a wire, a pulse up the carry; nothing moves for decoration |
| Grey-out | the question you hold | the world drains, what the question is about rises (the lenses) |
| Grain | how sure | an idea drawn is grainy, computed faint, real numbers clean |
| Touch | what kind of number | a pin, a dial or a guess (below) |
| Sound | the vital sign | only from engines: the beat's pitch is the clock, grain is errors, silence is the wreck; off until asked for |

A lens borrows channels while it is on, because grey-out already says a lens is on. *Fixed or fluid* outlines fluid
rungs and *Only humans* tints rungs by who chose them. Outside a lens, outline and tint mean nothing else. The proposal
gave line style to how sure, which collided with the drawn line of a designed thing and the dashed ring that already
means a guess. Grain takes that job instead (Fable's review).

**Pins, dials and guesses: sureness you can touch.**

| Kind | Drawn | Touch | Example |
| --- | --- | --- | --- |
| A measured figure | a pin | does not move; a tap gives its source | silicon's gap, 1.12 eV (`mat-si`) |
| Your setting | a solid dial | moves, stays where you leave it, enters your record | your voltage, the print's care |
| A model's output | crisp, with its spread as a band | moves when a dial moves | the lowest clean voltage, the copies wrong |
| A guess the model leans on | a dotted dial | moves as a what-if, springs back when you let go, never enters your record or the ledger | what a cold plate takes off a chip (`HEAT_LIMIT`, `GUESSES`) |

People learn what is known by what will not move. A guess is a what-if, never a setting. Otherwise the field of
attempts would stop being comparable (Fable's review). The engine takes its guesses as parameters (#572):
`carry(stack, { assume })` sets any guess of `GUESSES` it leans on by its id (`heat-limit`, `gate-wire`, `block-trip`),
each held to the range written beside it, so a what-if is still the engine's own answer. The answer says so
(`assumed`); the record and the ledger refuse it, and the port asks it read-only (`what_if`). The prototype's one
exception, a heat limit swapped outside the engine, is gone from the engine's side: its rule is the engine's, and a test
checks they agree.

Two guesses have their dotted dial on Your stack (#825, 3 December 2026): at the machine rung as used, *What a cold
plate takes off a chip* (`heat-limit`, W/cm²) and *The bits a second one bond carries* (`bond-rate`, on a scale of powers
of ten), each marked a guess, with the engine's value as a tick (`src/v2/stack/guess.js`). While one is held (a drag or
the keyboard), the stack is carried again with it assumed (`carry(F, g, aim, assume)` in `src/v2/stack/model.js`), one
carry a frame: the plates, the readouts and what moved most show the what-if, and the verdict says *a what-if*. Let go
(the pointer lifted, the focus gone, Escape), it springs back to the carry it had. Nothing is written: the fine
settings, the address, the saved state, *Keep this attempt* and the record are byte for byte as before. The phone draws
the heat limit alone (`docs/PHONE.md`). The port's `what_if` gives `linked` beside the pace (`carryOut` in
`src/engines/api.js`), so a `bond-rate` what-if shows in its answer (`tests/whatif.test.mjs`).

### Levels × parts: the grid

**Levels × parts: the grid** (the owner, 3 December 2026, late; replaces the five complete levels written the same
night, which replaced the afternoon's registers). The owner's observation started it: a picture made for
understanding gives up precision, a precise simulation cannot also be the clearest explanation, and the lab tried to do
many things in one view. The fab and the island are the example: a fab view that tries to be a real factory, an
explanation of how chips are made and a calculation of yield at once fails every goal; people who work in a fab would
call it bad design, and a newcomer still cannot see the principle. The answer took four rounds of prototype
(`docs/prototypes/876/` on the branch `claude/proto-876`, `docs/reviews/thread-audit-2026-12.md`, *Levels*). What it came to:

**What a level is for** (the owner, 3 December 2026, night: "it depends on the situation, but in most cases" the
second). Mostly, **a level is a judge an idea climbs**, in order: *Principle* (does physics allow it?), *Intuition*
(can you see how it works?), *Engineering* (does it beat today on the trade-offs?), *Exact* (does a real tool
agree?), *Ensemble* (does it survive a chip's worth of copies and years of use?). AI computes at each step; the person
judges and understands why it passed or stopped. Today's thing (the silicon transistor, today's chip) is not the
subject but **the bar** at every step, already cleared. A new idea with no real tool yet stops at *Engineering*, and
the empty step is where the frontier is: an open job, never a hole to fill. **By situation, a level is a view of a
known thing:** when the visitor wants to understand rather than make (show me how it works, why it must be so), and
when a step stops an idea (failed at *Principle*: here is why the hill cannot be steeper). The views below serve both;
the order is challenge first, explanation when you need it. The transistor prototype (`docs/prototypes/876/grid/` on the branch `claude/proto-876`)
built the second reading; its next round makes your switch climb, with the transistor as the bar.

**Every level is complete.** Each level holds the same five **parts** of the thing it shows:

| Part | What it is |
| --- | --- |
| **Looks** | how the thing appears at this level |
| **Concept** | the idea it rests on, said at this level |
| **Mechanism** | how it works inside, told at this level |
| **Model** | its simulation and calculation, at this level's fidelity |
| **You set** | the parameters you change, and see the model answer |

**Levels differ only in goal, and so in what they give up for it.** Their names come from the goal, never from a part
(the first names, Concept, Mechanism, Model, Real, System, collided with the parts every level holds):

| Level | Goal | Gives up | Style (its genre) | Judged by |
| --- | --- | --- | --- | --- |
| **Principle** | the principle | any shape of a chip | a diagram: one ink, one accent, no light | a newcomer can say why |
| **Intuition** | to see how it works | true sizes, exact numbers (its numbers are rough and marked so) | a lit documentary frame: depth, light, what flows | a newcomer can explain how |
| **Engineering** | to design and trade | exactness: right in direction and ratio, anchored to sources | an instrument: axes, curves, your point, walls | an engineer agrees with the directions and ratios |
| **Exact** | to build it for real | simplicity | a tool's own canvas: dense, exact, plain | someone who works on the real thing says: yes, that is how it is |
| **Ensemble** | to see many over time | any one part's detail | an ensemble: many translucent histories | its patterns match history |

The names are the first set offered and are easy to change (the owner may rename them).

**The transistor, at every level.** *Principle*: looks like an energy hill, no chip; the concept is a barrier the gate
lowers; the mechanism, electrons with heat hopping over; the model, the closed form of tenfold current for every ~60 mV;
you set the gate voltage and temperature. *Intuition*: a cutaway larger than life; a gate that opens a channel like a
valve; the field pulls electrons in and they drift across; a toy simulation with rough counts; you set the voltage and
the channel's length. *Engineering*: the device in proportion beside its curves; switching costs energy and speed
follows current; swing, threshold and saturation as compact physics; the lab's switch engine; you set material, shape,
way of switching and voltage. *Exact*: its real layout to a process's rules; what the foundry guarantees; full device
physics in the process's own model; a real tool (an open process kit such as SkyWater 130 nm in ngspice) and measured
pins; you set width, length, process corner and temperature. *Ensemble*: a chip's worth of copies, each a little
different; no two alike and the worst decides; spread and wear over years; many seeded copies, how often and when a chip
fails; you set the spread, temperature, years and copies.

**The fab, at every level.** *Principle*: no factory, a wafer going round the same loop of steps many times; yield is
each step's yield to the power of the steps. *Intuition*: inside one machine, larger than life, light through a mask
into resist, then etch. *Engineering*: the line as stations and queues, the bottleneck a wall; the lab's station and
line engines. *Exact*: a real bay as built, its tool types and sizes, the overhead track, a real process flow, judged by
someone who works in a fab. *Ensemble*: fabs around the world, capacity, a new fab ramping up over years.

**The flagship's machines, at every level** (#1201, 9 December 2026; `docs/SPECS.md`, "The three machines at their
levels"). Three rows, the only new ones the grid takes (#1187): the RISC-V core, the spiking neurons and compute in
memory, on one task (detect each event in one stream), today's core the bar. *Principle*: the closed form of one tick's
energy by each mechanism against how busy the input is, beside the floor of one decision. *Intuition*: one event larger
than life, each machine's inner signal as its engine runs it, rough and never fed on. *Engineering*: the spec harness,
one run for all three, a scorecard in proportion. *Exact*: the core's ALU slice as Yosys proved it, read from the
ledger; the other two have no real tool, and their step is open, the frontier. *Ensemble*: a chip's worth of seeded
copies, each off its design by marked guesses, run with the lab's settings; nine in ten at the bar. Drawn by
`src/v2/levels/machines.js` from `src/engines/speclevels.js`.

**Moving through the grid.**
- **By choice:** on any object, the level strip changes the level, and the parts are always at hand.
- **Hold a part, change the level:** keep looking at the mechanism and slide from *Intuition*'s drifting electrons to
  *Engineering*'s compact physics to *Exact*'s process model; or hold a level and walk its parts.
- **By situation:** what the visitor is doing opens one cell: a challenge opens *Engineering*'s model; "why?" on a mark
  opens *Principle*'s concept; "show me" opens *Intuition*; "check it for real" opens *Exact*; "what happens to all of
  them?" opens *Ensemble*.
- Two levels may share the screen; each view inside it keeps its one goal and its one judge.

**The rules.**
- **One view, one goal.** A view states its level, and so its judge; a view that pleases the wrong judge has failed.
- **A level's numbers keep its fidelity:** closed forms in *Principle*; rough and marked in *Intuition*; ratios and
  ranges in *Engineering*; exact, with the tool and its version, in *Exact*; how often in *Ensemble*.
- **An *Intuition* picture or an analogy never feeds another level's result** (#878). Built for the clean-1 chain and
  Listen (4 December 2026, the default after its deadline): the picture keeps its exaggeration, marked *drawn larger
  than life*, and only paints (`drawnNoise` in `src/engines/lens.js`); every step, number and click rate the engines
  give as a result is a real wire's, from sourced figures (`realNoise`: √(kT/C) on the block's shortest wire against
  today's supply, `leak-*` in `facts.json`), or a marked guess (`LISTEN_GUESSES` in `src/data/fidelity.js`). The
  analog array's error with heat (Fight or use physics, the fork memory that computes, #909) follows: a measured
  RRAM array's spread between cells on a guessed room error (`cimSigma`, `leak2-*`, `CIM_GUESSES`), not the drawn noise.
- **The future lives where results are emerging, claimed or unknown;** *Principle*, *Engineering* and *Ensemble* hold
  those honestly. *Exact* is a narrow, visible port to reality that checks what you invent, never a copy of today's
  industry (#879).
- **Outside the grid: the ways in** (the owner, 3 December 2026). The island is the lab's map and Hold is the story
  that opens the thread; neither is a thing seen at a level, so neither names one. Each opens things at a level: a
  place opens its thing, a wall opens its challenge.
- **One mark per thing.** A view's mark of how true (§4b) describes its picture, not its strongest
  overlay: the same gate cannot be *Computed* in the dive and *Idea drawn* in Your stack.

**Where the grid stands** (`docs/reviews/thread-audit-2026-12.md`, *The views checked against the grid*): of 30
cells, six things by five levels, 12 have a view with one goal, 9 a view that mixes goals or covers part of the cell,
9 none. *Intuition* and *Engineering* are full; *Exact* and *Principle* are thin. The transistor's row comes first
(#876), then the factory's (#895). The grid as data (#980): `src/data/levels.js` (each cell an address, or null where
none), the *Level* move and `climb` in `src/engines/levels.js`. Since then the grid holds nine things: the transistor,
the fab, the gate, the block, the chip, the atom, and the flagship's three machines (the core, the spiking neurons,
compute in memory), the only new rows it takes (#1187). Every route of the shell placed in it, and a proposal for each
view that fits no cell: `docs/reviews/grid-audit-2026-12.md` (#1202, 9 December 2026).

**Nothing outside the grid** (the owner, 8 December 2026, #1187). New work enters the grid as a cell (a level × a part)
of an existing row; a new row only for the flagship's machines (`docs/SPECS.md`). No new view stands outside the grid;
one that fits no cell is a candidate to move out, so the kernel shrinks over time. Rigor lives in the levels and the
fidelity marks, never in a parallel system: each link of the carry states its unit and the range it holds in. The ways
in (the island and Hold) stand outside by the owner's decision.

### Mixing, the model horizon and the levels of simulation

**Five ways mixing happens**, each a bug wherever it is found: a **precision leak** (a model shows digits it cannot
back; #877); an **exaggeration leak** (an *Intuition* picture or an analogy feeds a result; #878); **purpose stacking**
(one view tries to serve two goals, as the fab does); **time collapse** (one simulated history drawn as what will
happen); **maturity blur** (a claim drawn like a measurement; #706).

**The model horizon.** Where an engine stops, the picture visibly changes level at a line. Today it lies between the
switch (computed by the switch engine) and the gate (the path model, an idea drawn). Diving below the switch, or forking
to a new carrier, you cross it and see it.

**Levels of simulation.** The four marks stay: idea drawn, real numbers, computed, checked (§4b). The pill
on a picture shows the weakest element its lesson rests on. Grain shows the same levels on every element inside the
picture. The Map can be tinted by level: a map of where the lab computes and where it only draws. Its gaps are honest,
and they are open jobs for the community (an engine to write). The rule for choosing a level stays: a model is as true
as the surprise its question needs.

**Still open:** whether *Ensemble* is a level or a switch every level has (spread and wear can be shown at *Intuition*
as well as at *Exact*); re-assigning the channels the styles collide with (material is the life stage, grain is how
sure); the names.

### The grid as built

**The Level move, built** (#876, 7 December 2026). Wherever a view shows a cell of the grid, the **level strip** sits
on the thing: its five levels in the order an idea climbs them, the one you are at lit, a level that draws no such cell
yet shown open (dashed), never filled with something near. A level is a link to `moveLevel` (`src/engines/levels.js`):
the same thing and the same part at that level. Its route in `src/engines/focus.js` is `level`, which changes no part
of the focus; the level and the part held are the camera's, said after the path as `?lv=<level>.<part>` by the views
that have no part in their own path (the dive's switch, Invent a transistor), and kept by the strip
(`src/v2/levelstrip.js`) where a view rewrites its address. The strip is mounted by the frame (`src/v2/frame2.js`
`attach`, loaded with the first frame worn, never with the first page); on a desktop it stands over the top of the
picture, clear of where you are and the side panel; on a phone `docs/PHONE.md` says where.

The cells no view drew are drawn by **the level view**, `#/level/<thing>/<level>/<part>` (`src/v2/glue/levels.js`,
`src/v2/levels/`; its models an engine, `src/engines/levelmodel.js`, #1009): the object in the middle with the strip on it, the five parts beside it (the part in the address),
what you set and the readouts at the level's fidelity, and *Your switch climbs*: your kept switch (or today's fin)
against the five judges in order (`climb`), each stop opening that level's concept, an idea with no real kit stopping
honestly at *Engineering*. What you set carries between the levels that share it (the temperature, the size), each at
its own fidelity. For the transistor:
- *Principle*: the energy hill, the gate lowering it, electrons spread by their energy with a step every
  (kT/q)·ln 10, the closed form; you set the gate voltage and the temperature. Computed by the switch engine's
  `swingLimit`. Hold's card 01 (the leak, a cross-section) is its neighbour (`NEAR` in `src/data/levels.js`), not a
  cell: it mixes goals.
- *Intuition*'s looks, concept and mechanism stay at the dive's switch, and *Engineering* in Invent a transistor.
  *Intuition*'s model and what you set there are the level view's toy (#1009, `intuition` in
  `src/engines/levelmodel.js`): the same hill, larger than life, the gate's grip on it weaker and the drain's pull
  stronger as the channel shortens, a hill a few nanometres thin gone through; you set the voltage and the channel's
  length (in nanometres, its own dials, not Exact's). Every figure is rough and marked ~ (tenfolds between off and on,
  speed and energy against where you began), it is marked *Idea drawn*, and no other level reads it. Its challenge
  comes first: twice as fast as where you began, still off by four tenfolds, at the least energy you can, judged by the
  toy.
- *Exact*: SkyWater's 130 nm kit, its `sky130_fd_pr__nfet_01v8` models run in ngspice 42 ahead of time (the prototype's
  runs, thinned to `src/v2/levels/sky130.json`; facts `sky130-nfet-ngspice`, `sky130-nfet-mismatch`). ngspice is not
  installed here nor in CI, so the curves are looked up, and the view says so; marked *Real numbers*. You set width,
  length, corner and temperature, snapped to the runs made. Its layout is drawn to scale as the gate over the active
  area only: no design rule is claimed.
- *Ensemble*: 240 seeded chips, each one's worst copy drawn exactly from the spread (the worst of N), the spread
  between neighbours from 300 ngspice copies, the corners taken as three spreads out, wear as years to the power 0.2
  with a guessed size (a dial marked *a guess*); marked *Idea drawn*. Its challenge comes first: a billion-copy chip
  alive in 99 of 100 after ten years at the lowest voltage you can, judged by the model at fixed terms, your best kept.
  The stack's switch rung as made (a chip's copies inside an *Engineering* view) is its neighbour.

The *Level* move is one of the frame's moves (#1008, 7 December 2026): `gridMoves` in `src/engines/way.js` names the
cell one level down and one up with the part you hold, from the row of the thing the view passes in (way.js never
imports the grid: the first page loads it, the grid after idle), and nothing where the view holds no cell. Its keys are
`[` and `]`, wherever a strip is shown (`src/v2/levelstrip.js`, the strip's own ‹ ›); a level that shows nothing of
the part yet is not moved to, as the strip has no link there.

**Parts acting together is the Ensemble level of the dive's levels** (#849, 7 December 2026): `#/together/<level>`,
the block and the atom so far, opened from the dive at the level you stopped by a door over the picture, the route
`ensemble` in `src/engines/focus.js` (no part changes: the rung stays, the dive's stage of use is put down and picked
up again on the way back). Its language and its levels: `docs/TOGETHER.md`, §2, *Six kinds of view*. The grid's rows for
the block and the atom name it (#1020, 7 December 2026): `CELLS.block.ensemble` and `CELLS.atom.ensemble` are
`#/together/<level>`, every part (the parts at one moment its looks, the question and the lead its concept, the local
rule drawn its mechanism, the fan of histories and how often its model, the four dials what you set). The atom is a
thing of the grid like the gate, the block and the chip: *Intuition* the dive, *Engineering* Your stack's rung,
*Ensemble* parts acting together. So the strip on the dive's block and atom, and on Your stack's, shows *Ensemble*
reachable; a step of the strip (its ‹ ›, the keys `[` `]`) goes over a level that shows nothing of the part yet, never
onto it, so `]` on Your stack's block steps over the open *Exact* to parts acting together. The way back is the
view's own (back to the dive at the same level); the strip on parts acting together itself waits for that view's
frame.

**The dive, an *Intuition* view** (#877, 7 December 2026). Its marks describe its pictures: every depth is *Idea
drawn* (`LEVELS` in `src/data/fidelity.js`), the chip, the gate and the wafer too, so the dive wears an idea's grain
everywhere and its rail draws no model horizon. A lens opened on it (or on a flight) shows its figures rough, marked
`~`: to their order of magnitude, to one figure for a share or a ratio near one, and a count the picture draws as it
is (`orderOf`, `roughOf` and each model's `rough` in `src/engines/lens.js`); the engine's figure stays on the page for
checks (`data-lpv`). The gate, the block and the chip are things of the grid (`CELLS`): *Intuition* is the dive and
*Engineering* Your stack's rung, so the level strip stands on the dive there and the exact figures are one *Level*
move away, linked under each instrument. Kept as they were: the tick bar and the chip engine's other overlays (drawn,
no figure), a challenge played on the dive (*Engineering*'s model opened by situation, its judge's readouts), and
Follow the joule (the energy puzzle, whose answer is its engine's score). Your design's counts on the line and the
chip layer by layer show rough (about one figure).

**The strip on Your stack** (#1007, 7 December 2026). Every rung of Your stack that is a thing of the grid wears the
strip, at the foot of the picture on the right (a phone: just above its sheet): the gate, the block, the chip and the
atom as used are their *Engineering* cells, lit. A rung that is no cell is a neighbour (`NEAR`): the switch rung as
used and as designed is near the transistor's *Engineering* (Invent a transistor), the switch as made near its
*Ensemble*, and a rung of the grid turned to a face (as designed, as made) near its own *Engineering*. On a neighbour
the strip rings the level it is near, never lights it, and every level is a link to the same thing and the part held
there: from the switch rung, the transistor at all five levels. The strip stands on neighbours only on Your stack;
Hold, the line and a station are ways in with ways of their own. The stack rewrites its own address as you move
(`history.replaceState`): the `?lv=<level>.<part>` tail stays while the rung does, and the stack tells the strip of
each rewrite (`ADDRESS` in `src/v2/levelstrip.js`), so it follows a rung moved inside the stack.

Left for later: by situation opened from a challenge or a "why?" mark. The strip on parts acting together's own view
is mounted (`src/v2/glue/together.js`), and the Level move's route now names Your stack and parts acting together
(`ROUTES.level` in `src/engines/focus.js` lists `level`, `dive`, `do`, `stack` and `together`).

**The factory at its levels, built** (#895, 7 December 2026): `#/level/fab/<level>/<part>` (`src/v2/fab5/view.js`,
`glue/fab5.js`), the level view's language and strip, one level at a time, each with its five parts.
- *Principle*: no factory. One wafer round the loop of ten steps once a layer, and the closed form, yield = (yield of
  one step)^steps (`src/engines/fabloop.js`; a hundred layers of ten steps is the thousand steps of `fab-steps`). You set
  the layers and how good one step is; its challenge: a hundred layers with half the wafers good. It never feeds the
  chip engine's die model. Marked *Computed* (fabloop).
- *Intuition*: inside the machine that prints, larger than life: light through the mask, the lens shrinking it onto the
  resist, the light's brightness across the lines, the resist clearing where it passes a line and the etch below
  (`litho`, `resistLines`). Figures rough, marked `~`. You set the light and the width of the lines. *Idea drawn*. The
  line (`#/line/<step>`) and the scanner's dive are its neighbours (`NEAR`), not cells: they mix goals.
- *Engineering*: the line as its eight groups of tools, each with its tools and its queue, the bottleneck a wall; each
  group's capacity, how busy each is and how long its lots wait; the days a layer takes against how full the line runs,
  climbing to a wall at full, beside the 1 to 1.5 days a layer fabs report (`src/engines/fab.js`, factory physics).
  You set the chip, how its finest layers print, how full it runs and its tools, a tool more at the bottleneck or
  group by group; its challenge (since 8 December 2026, #1060): the cheapest good die with every layer in a day and a
  half. *Computed* (fab). A station of your chip's line (`#/fab/<step>`)
  is its neighbour. What you set there also draws the die (7 December 2026, #895): the wafer's dies, those a speck
  lands on, and what a good die costs against today's line as the line fills, past where a layer takes more than a day
  and a half: the chip engine's die model as the line's Test reads it (`goodDie`, `dieCurve` in `fabloop.js`, from
  `stations.js dieAt`), the line's pace from `fab.js`, in dollars at a 5 nm wafer's price; never fed by Principle's loop.
  You set the die's side too.
  **Tools cost something** (8 December 2026, #1060). A tool has a price (`TOOLS` in `fabloop.js`): the scanner by how
  the finest layers print (EUV and High-NA from `litho-na-specs` and `high-na-price`, as the print route reads them; DUV
  immersion from `duv-immersion-price`, an average from ASML's 2025 report), a deposition tool from `fab-depo-price`, and
  the groups with no published price here (etch, clean, implant, anneal, polish, measure) priced as a deposition tool is,
  a guess said in the words. The fab's fixed share of a wafer (the chip engine's, the tools' money paid off over their
  life) grows with the line's tool money against today's line (`toolDie`): today's line stays ×1, a tool more raises the
  money by its price and the pace only if it moves the wall, so past the wall it costs more than it saves (a seeded
  test pins it). The utilisation is how full you run the line; the life stays inside the chip engine's share; tools are
  never shown in dollars a wafer (the line is a scaled one), only as a share and a ratio. The challenge is judged by the
  engine (`toolsPass`): every layer in a day and a half and a good die cheaper than the field's best (`toolsBar`: today's
  tools on their best route and load, drawn as a line on the cost curve); your best is the lowest kept; the verdict names
  the binding tool (`bindingTool`: the wall while a tool more there pays, else the group whose last tool buys least).
  Open-ended: every chip, route and load has its own best; your best is kept for each chip.
  **A second pattern pays its masks and its overlay** (8 December 2026, #1118). A layer finer than the route's light
  prints in one exposure is split over k masks, each printing k times the pitch: k = ceil(single ÷ half pitch), the single
  exposure's finest from `litho.js`'s own imaging model (`singleHalfPitch`, `exposuresFor` in `fabloop.js`), at least the
  two `fab.js` prints; so DUV splits a 5 nm-class chip's finest wiring (a 28 nm pitch) over three masks and a 7 nm-class
  chip's (40 nm) over two (`metal-pitch-node`). `lineOf` is `fab.js`'s line with a third exposure's visits added to the
  groups a second pattern repeats (deposit, print, etch), so every exposure's time slows the line. Each further exposure
  also pays, against today's line so today's line stays ×1 (`patternOf`, `toolDie`): its mask (priced as a 5 nm set over
  its about 100 layers, `mask-set-price`, `fab-cycle-time`; paid off over 10,000 wafers a set, a guess), its steps (every
  step costs the same, as the print route prices them, so the variable share of a wafer grows with its visits), and its
  overlay: it is placed against the first, never exactly, and a die is lost when it lands further off than the overlay
  lab's budget (15% of the pitch, `fabline.js VIA`), the error a normal curve whose sigma is the scanner's matched overlay
  (`duv-overlay`, 1.3 nm), a guess (a maker's figure is three-sigma; a product lands worse than the machine; the two taken
  to cancel). Seeded tests pin that on a 5 nm-class chip EUV beats DUV at the same output (each route given the tools it
  needs to make today's line's wafers) and at each one's best load, across the overlay guess's range; and that at a
  relaxed pitch DUV wins (at 7 nm-class too, where its cheaper scanners outweigh its second pattern, as the first 7 nm
  lines were built). The 5 nm-class challenge's field's best is today's EUV line, won with EUV and tools fitted round its
  wall, never with DUV. Shown as the chip's masks against today's line, the dies the overlay keeps, and on the wafer as
  lost dies with no speck. Left out: a mask's price by kind (an EUV mask costs more than a DUV one; every mask is priced
  alike).
  **Spacers halve the pitch** (8 December 2026, #1131). A split layer can be printed by self-aligned patterning instead of
  litho-etch (the dial *How a split layer is split*; `opts.pattern` 'sa' in `lineOf`): its every second line is printed
  once (the mandrel), coated with a film that also lies on its sides, the film etched back to the sidewalls and the
  mandrel pulled out, so two lines stand where one stood: p spacer passes divide the pitch by 2^p, and the mandrel needs
  printing only at 2^p times the pitch, p = ceil(log2(single half pitch ÷ half pitch)) (`spacerPasses`: SAQP for a 5
  nm-class chip on DUV, SADP for a 7 nm-class one and for EUV's split layers). The film places the lines, so nothing
  overlays line to line; the lines are cut where the circuit ends them, and only the cut masks overlay. A split layer pays
  its mandrel mask and its cut masks (`CUTS`: one, a guess; up to four sourced, `saqp-masks`), a deposit and two etches a
  spacer pass and a print and an etch a cut (`SA_VISITS`, `saVisits`), all priced through the same tools, masks, steps and
  overlay. Seeded tests pin that for the same pitch SAQP needs fewer masks and further exposures than three litho-etch
  passes (160 against 220 on a 5 nm-class chip) and more deposition and etching, while SADP needs as many masks as two
  litho-etch passes (a mandrel and a cut against two line masks) and etches more; that on DUV at a 5 nm-class pitch SAQP
  beats three litho-etch passes at the guessed overlay and one cut, and loses with two cuts (the cut is the hinge); that
  at a 7 nm-class pitch litho-etch beats SADP; that EUV beats both at a 5 nm-class pitch across both guesses' ranges; that
  the binding tool on an SAQP line is etch, then deposition once the etch is fitted; and that the field's best now counts
  spacer routes and stays where it was. Shown as the readout *The finest layers* and a row of the finest layer's lines
  above the wafer (a colour a mask for litho-etch; one colour round dashed mandrels, with a cut, for spacers). Left out:
  rough line edges and pitch walk (the spacer lines' spacing drifting with the mandrel's width), so a spacer route's own
  yield is if anything priced a little high.
- *Exact*: a real line's figures as reported, nothing computed: one layer's flow with the tools that do each step, the
  layers and days by node (`fab-cycle-time`), one EUV scanner's pace (`euv-throughput`), the figures with their sources
  and the day each was checked (`NODES`, `SCANNER`, `STEPS_REAL` in `fabloop.js`, each number read back in its fact by
  the test). It says plainly what it cannot claim and stays waiting for the look of someone who works in a fab. *Real
  numbers*. **Its looks is a real bay** (9 December 2026, #1219): the island's factory at real proportions, in metres,
  one scene with it (`src/v2/fabbay.js` builds both, from the one layout in `src/engines/fabbay.js`, a test checks it):
  the loop's tools in two rows facing an aisle, the scanner the largest, joined to its track, in a bay lit yellow; the
  overhead track looping over the load ports with sealed carriers of 25 wafers at their datasheet size (`foup`); the
  filters in the ceiling (`fab-cleanroom-class`) and the building's four levels, about 70 feet in all (`fab-levels`).
  What no source sizes (the scanner, only "a school bus", the other tools, the bay's width and length, the track's
  height, each level's own height, a person for scale) is a plain block with dashed edges, its name marked `~`
  (`MARKED`, each naming the fact that leaves it out), never a detailed guess. Your way of making changes the bay where a
  real line runs it: one wafer at a time, Rapidus's free ceiling grid drawn dashed as a claim (`rapidus-transport`);
  Minimal Fab's row of tools at their size, with no clean room, in front of today's bay (`minimal-fab-tool`); a way no
  line runs shows today's bay and says which choice has none (`fabway.js unrealOf`). Drawn by the one renderer into the
  figure's canvas (`kit3d.js snap`); the names are HTML. What you set there is the node: one layer's real flow times its
  layers.
- *Ensemble*: fabs around the world and a new fab over years, counted over many cases, never one history
  (`src/engines/fabworld.js`). The world's advanced capacity by region, 2024 and as projected for 2027 (`adv-capacity`);
  the days a fab takes to build, the average of the fabs each region built from 1990 to 2020 (`fab-build-region`, CSET,
  a new fact), beside TSMC's two-year aim (`fab-build-time`); your plan over the years (the building, the first wafers a
  layer's 1 to 1.5 days each later, full output, and the climb between drawn as not known); and how often it lands in
  time and in budget. Each case is sourced figures at both ends of their ranges: a module's $25 to 35 billion for 20,000
  wafers a month (`fab-module-cost`), a year of TSMC's spending for each year you wait (`tsmc-capex`), the region's days,
  the days a layer (`fab-cycle-time`); how the cases fall inside a range and how far one fab strays from its region's
  average (the spread between the regions, borrowed) are assumptions, so it is marked *Idea drawn*. Minimal Fab
  (`minimal-fab`) is named as the other end, its pace in no source. You set where, how many modules and the year you
  start; its challenge: the most wafers a month at full, first wafers before July 2030 and in budget, in nine cases of
  ten (waiting saves budget and costs time; the best so far is three modules from 2028 in Japan, Korea or Taiwan).
The line as it was before is kept on `claude/before-line-2026-12`.

**A way of making, and how fast a fab learns** (#1209, #1210, 9 December 2026; the owner's defaults, `docs/DECISIONS.md`
Dec 8–9; the prototype `docs/prototypes/fab-next/`). No new page: the factory row's own level strip.
- **One turnaround model** (`turnaround` in `src/engines/fab.js`): a try is the masks (`MASK_DAYS`, a guess), the
  line's days (factory physics), then assembly and test (the middle of `fab-cycle-time`'s 4 to 8 weeks); its days give
  the tries a year. Machines' giant fab reads the same number (`GIANT_DAYS` in `src/data/fabs.js`, now *Computed*): today's
  line making a 7 nm-class and a 5 nm-class chip, 150 and 176 days, inside Pragmatic's 18 to 26 weeks
  (`silicon-turnaround`, pinned in `tests/fabway.test.mjs`).
- **A way of making** (`src/engines/fabway.js`): the chip, how its layers print (DUV, EUV, High-NA, and now X-rays,
  a stamp, a beam with no mask, each read by `fab.js PRINT` and `fabloop.js singleHalfPitch`, `NEW_TOOLS`), how many
  wafers travel together (`flowOf`: a lone wafer keeps `FLOW_KEEP` of a lot's days, a guess to be set against Rapidus's
  claimed single-wafer line once its fact is filed), and the line Engineering sets. Held in the view's state at every level; its chip, print and lot in
  the address (`?way=<chip>.<print>.<lot>`). Every guess it leans on is in `FAB_WAY_GUESSES` (`src/data/fidelity.js`)
  with its range.
- **The climb** (`judged`, read by `src/engines/levels.js climb`), today's line the bar: *Principle* (does physics
  allow it: the light's finest single print against the chip's half pitch, at most four prints a layer, and a try that
  ends); *Intuition* (every way has its mechanism said); *Engineering* (more tries a year or a cheaper good die than
  today's line, by a twentieth at least; a gain with a loss is named a niche); *Exact* (a real line runs every choice;
  X-rays, the stamp, the beam and fewer than five wafers together have none, so the way stands at *Engineering*: the
  frontier); *Ensemble* not judged yet. Listed beside every level (`Your way climbs`, each judge a link to its level's
  concept) and marked on the strip. The field's ways are starting points with their evidence, never the answer:
  Substrate (X-rays, `xray-litho`, a claim, drawn dashed), Canon's stamp and Rapidus (one wafer at a time), whose facts
  come with #1214 (until then each says no source is filed yet). How high a way climbed is not yet credited on the ledger: it needs a ledger entry kind of its own.
- **At the levels:** *Principle*'s what you set draws the second loop, a try as a ring (masks, the line, test), today's
  line outside and yours inside, with the tries a year and the physics checked. *Engineering*'s model draws a year of
  tries under the days a layer, and its challenge says the tries a year a line buys; the challenge stays for today's
  tools (a new way's price is a guess, so it is judged by the climb, never credited there). *Ensemble*'s ramp climbs a
  try at a time (`learnAt`: specks a cm² falling from `LEARN.start` by `LEARN.keep` a try to today's line's), marked an
  idea drawn. *Exact*'s bay (#1219) draws the way at its level next.
- **The wafer and the run** (#1210): the way also holds its wafer (`WAFERS` in `src/engines/fab.js`: 300 mm, 200 mm, or
  Minimal Fab's half-inch wafer sealed in its own shuttle, no cleanroom, one wafer at a time) and the run, the good chips
  you need (100 to 100 million, or none set: a mask set's life). A wafer of another size holds the dies counted on it
  (`diesOn` in `src/engines/chip.js`, where the usual formula says none fit on a half-inch wafer), costs its share of a
  300 mm wafer and, with no cleanroom, carries its own specks; a beam writes the wafer's area, so its hours scale with
  it. The run pays the masks over the wafers it takes, for your line and today's alike: a first run of a hundred chips
  favours a beam with no masks, a hundred million favours cheap wafers, and with no run every number is as before.
  *Principle* also checks the die against the wafer; *Exact* has no source for a 200 mm line making these chips, and the
  half-inch line's finest gate is 1 µm (`minimal-fab-gate`). Minimal Fab is a starting point beside the others (a
  claim, dashed). Its guesses are in `FAB_WAY_GUESSES`; the address says them where they are not today's
  (`?way=<chip>.<print>.<lot>.<wafer>.<run>`).
- ***Intuition*'s looks** (#1221): the way you chose, larger than life: how one layer is printed (a mask and a lens,
  mirrors, X-rays through a mask held close, a stamp pressed and lifted, a beam drawing with no mask; a split layer as
  every line by one of k prints) and how the wafers travel (a lot waiting for itself at every tool, one wafer at a time,
  or a half-inch wafer in a sealed shuttle), today's line small beside it (`seenOf` in `src/engines/fabway.js`). Rough,
  and it feeds no number: `tests/fabway.test.mjs` pins that the way's verdicts and run are the same whatever
  *Intuition*'s own dials say.
- ***Ensemble*'s looks: the field** (#1222, `fieldMap` in `src/engines/fabworld.js`): every fab placed by the finest
  line it prints (a way's light: its half pitch in one exposure; a real small line: its finest gate, from its fact; read
  in decades, never in nanometres) against its tries a year, by the one turnaround model; the field's ways
  and wafer.space's shuttle as landmarks drawn by their facts' kinds (a claim dashed and hollow, never like a
  measurement, #706; Minimal Fab and wafer.space at their own lines from their facts), Terafab's claim a direction only
  (an arrow toward the corner, no figure for its loop), xLight and Fab2 as claims that move no point, the corner of fine
  and fast still empty, and your way among them. The world's advanced capacity stands beside it.

## 4b. How true: one mark for how far a picture goes

The lab mixes sketches and engines, and a learner must always know which one is in front of them (#325). So every
thing shown says how true it is, the same way everywhere, with one mark (`src/v2/fid.js`): a small pill with four
rising steps, filled up to how true the thing is, and its word. The marks are data, one table per kind of thing in
`src/data/fidelity.js`, and `tests/fidelity.test.mjs` fails if anything shown goes without.

| Mark | Means | Rests on |
| --- | --- | --- |
| **Idea drawn** (one step) | a sketch of how it works; shapes and sizes chosen to be read, not measured | nothing measured |
| **Real numbers** (two) | drawn to sourced figures; nothing on it is computed as you move it | a figure of `facts.json` |
| **Computed** (three) | an engine's model runs it; the numbers are the lab's model, not one real chip | an engine (`ENGINES`) |
| **Checked** (four) | the model's results match a published measurement of the real thing | an engine and a figure, compared in the test (`CHECKS`) |

Where it is shown: every lab in its card under its title (and on its instrument where the picture is the engine's own
step, the RISC-V datapath), every level of the dive in its caption beside its name, every lens's measure at the block
at the top of its instrument (a pair one model computes carries that model's mark; any other pair, its two lenses'),
the front beside a machine, and every claim of a machine. Tapping a mark says in one line what it means here: the
engine that computes it, or the source and value its figures come from.

**Two questions, one system.** A claim about something beyond today's chips (new matter, liquid fabrics, a fab on a
desk: `src/data/inventions.js`, `liquid.js`, `fabs.js`) answers two questions, and Machines shows both, one above the
other, as the same kind of pill tapped the same way: *has anyone built it?* (its status: in products a full disc,
shown in a lab half of one, a guess a dashed ring) and *how does the lab know it?* (its mark). They are different
things (a product can be drawn as an idea; a lab demonstration can be computed by the lab's engine), but they bound
each other: a guess is never more than an idea drawn (`STATUS_MAX`). The status is about the world; the mark is about
the lab's model. Only claims beyond today's chips carry a status, because everything else in the lab exists.

**The rule for choosing.** A model is as true as the surprise its question needs, no more. Two examples:

- *The memory wall* needs the ratio of fetching a number to computing with it (about 3,500 to 1 at 45 nm, facts.json
  energy-moving-data), so the lab computes that ratio; it does not need cache coherence, so the lab draws none.
- *A front* (today's best compromises between two measures) needs one engine computing both measures, or it is not
  drawn as a front: two lenses held whose measures come from different models are drawn as a fork, side by side, each
  with its own mark.

A thing is marked for what it is, never lifted to look better: a picture whose lesson is a shape (the phone is mostly
battery and screen) is an idea drawn even when an engine sets one of its numbers; it rises to real numbers when it is
drawn to a sourced figure. Every picture of the dive is an idea drawn: the dive is an *Intuition* view (§4, #877), and
its mark describes its picture, not the chip engine's overlays (your chip's tick, its slowest signal, the specks that
kill), which are drawn, never read out. Something marked checked has its comparison run in the test, so it cannot quietly drift.

**A link's range** (#1199, the owner's decision 1 of #1187: no contract system beside the marks). A mark says how far a
picture goes; a range says how far a figure goes. Every figure the carry hands from one rung to the next has one entry in
`LINKS` (`src/data/fidelity.js`), in a guess's shape: its mark, its engine, its unit and the range it holds in. A figure
carried outside its range is flagged in the carry's answer (`carry().outside`), never clamped (`docs/PATH.md`, "The links").

**Checked from outside: the Reality Port** (#666, 1 December 2026). The Open Port connects the lab to intelligence; the
Reality Port connects it to reality, so that no design is generated, judged and confirmed only by the lab's own models.
For a design of the bench, *checked* now means one more thing: **a tool from outside the lab agreed with the lab's
engine on it.** The first tool is Yosys, the open synthesis program, run as WebAssembly by `scripts/reality.mjs <job>`
(installed once with `npm install --no-save @yowasp/yosys`, never a dependency, never run by the site, the tests or CI).
It checks two things: the **function** (after its own synthesis, a SAT proof that the design gives the job's truth table
on every input, against a reference written from the table alone) and the **size** (its count of cells against the
lab's). Only a difference in function is a disagreement: the two cell libraries differ, so the size is kept as a ratio
(`delta`, Yosys's cells over the lab's: 1 for the half and full adders, 0.68 for the ALU slice). The result is a ledger
entry of the kind `reality` (`src/engines/reality.js`, `src/engines/ledger.js`): the job, the description, `on` its part
id (which the replay works out again), the tool and its version, `agrees`, `lab`, `outside` and `delta`. The replay never
runs the tool again; the entry records what the tool said and which version said it. No table in `fidelity.js` marks a
design checked: a challenge on a job of the bench is lifted to checked when an agreeing entry is on the lab's answer to
its job and none disagrees (`markOf`), and its tap names the tool, its version and the two counts. **A disagreement is
never hidden:** the challenge keeps the lab's own mark, and one line beside it says which tool disagreed. Clocked jobs and
the core are not checked from outside yet, and running the check in CI is a later change. Since 2 December 2026 CI runs every checkable job on each full run (the core lane, `ci:full`, every night: the job `reality port`, Yosys pinned in the workflow), and `test` fails when Yosys disagrees with the lab on function. **Your design reaches it through the ledger** (4 December 2026, #879, the default after its deadline): the
studio sends your design as a `design` entry; `scripts/reality.mjs --ledger` runs the port on every design entry with no
verdict yet and keeps the verdict as a `reality` entry on the design's part; the studio reads it back (`exactOf` in
`src/engines/reality.js`) and shows it marked checked by a real tool, never computing it in the page (`docs/CHIP.md`,
"Your design at Exact").

**What a model card holds** (#669). A mark says how far a picture goes; a card says where a model's answer can be
trusted. Each engine has one card in `src/data/models.js` (data only, the words `model.*`), or is listed in `NOT_YET`
(`tests/models.test.mjs` fails on an engine in neither). A card holds: what the model **assumes** (each a sentence);
where it **holds** (a sentence of conditions, beside its inputs' ranges, which stay the engine's own and are read, never
copied); the inputs that are numbers (**keys**) and those that are choices (**fixed**, not nudged); the outputs; and its
**rival**, when there is one. Two things on a card are never typed: its **sensitivity** and its **band**.
`src/engines/sensitivity.js` nudges each key a tenth either way through the engine (a whole number at least one whole
step, a value held to its range, a side the engine refuses counted as no answer) and ranks, output by output, which
input moved it most; the band is the least and most each output reached. **Rival models** of the same question are both
kept and both shown, with the one assumption that differs: the first pair is the energy of one AI answer, one person at
a time (the Efficiency lens's main measure, the owner's choice until decided) against a served batch, the prompts of
several people sharing each reading of the weights (fitted to Google's measured prompt, so a guess, not a check). The
lens shows them as two lines that start together and split. The first cards are the carry (`path`), the switch and the
energy budget; their sensitivity is for the API and the deeper views to show, and nothing of it reaches the first page.
Since 3 December 2026 (#828) the engines your chip is designed and made by have cards too: the design engine (the lab's
example design timed against a clock), the print (`litho`: an EUV scanner's light, mirrors and dose), the line's own
steps (`fabline`: a via's landing and the cleanroom's air), the die at Test (`chip`) and the tiers model (the stacked
package's heat and links).

**One renderer, every view** (#828). The card and *Made from* (a part's id and every part below it, each a link to where
it is made) are drawn by `src/v2/modelcard.js` wherever an engine's numbers or a part are shown: Your stack's rung cards
(through `src/v2/stack/source.js`, unchanged), the studio (your chip's id and lineage, with the design engine's card), a
station inside the line (`#/fab/<station>`: the card of the engine that computes most of its figures, read off the
report's own marks, `stationEngine`), a question card (`#/q/<id>`: the engine its picture runs on, its card or the
question an engine with no card asks, and a link to its code, under *Where it lives*) and a mark read on a card's living
map (the part its entry is built on, `from`, or evidence about, `on`, by its id with its lineage, `traceHtml`). In the
studio and the line the card is folded under the card's ways, *Where these numbers come from*, opened on demand in the
view's own panel (the frame's Read mode was the first choice; `src/v2/frame2.js` waits for decision #806, so the panel
was used). Its words are `model.*` (the atlas area, which every view that shows it loads); its styles are the stack's
own `sk-*` rules on Your stack and `src/styles/modelcard.css` everywhere else. It is loaded only beyond the first page:
the question card brings it when a card opens, and the ledger's own record (the Lab's pages) does not show parts yet.

## 5. The main thread: a chain of consequences

A document has an author's order. A challenge world needs something that generates order, and the lab already has it:
the carry. **The thread is the state of your machine.** You change something, it breaks somewhere else (higher up the
ladder, or later in the chip's life), a question rises there, you fix it, and the fix changes your machine. Every link is
computed by an engine, so nothing is made up.

- **A protagonist.** Hold's square is the thing you carry everywhere: drawn in the studio, solid on the line, lit in
  use, a dot on the field.
- **A vital sign.** The mind's three figures (answers a second, energy an answer, how often right) beat as a heart.
  Answers a second set the pace, how often right sets the shape, and today's computer beats faintly beside it. It is
  seen from every rung: when the mind is out of view, its beat stands where the carry's spine leaves the screen.
- **Breaks travel.** A wrong copy climbs the carry as a visible pulse; heat rises from a machine too hot. At most three
  breaks are open at once, as cracks on the rungs they hit.
- **What moved most.** After any change, the engine's two carries are compared and the world says what moved most,
  beside the rung where it moved. Sometimes what matters is what did not move: from 0.70 V to 0.40 V the chip's energy an
  instruction falls by 67%, but the mind's energy an answer by 2%, because 96% of it goes to moving numbers.
- **The core questions stay hidden.** A question rises when your chain makes it real, by the carry conditions (`RISES`), at
  most three at a time.

**Three acts.**
1. **Hold: how we got here.** The world's own chain of breaks and fixes, from 1971 to the wall. The twelve challenges are
   its beats, set on the curve where history broke something and fixed it, not in a guide in the bar.
2. **Your stack: make it yours.** From the wall on, the chain is yours. Every rung opens on the lab's example and
   becomes yours when changed.
3. **The field: beyond the wall.** Change the carrier: worse at first, improved by attempts, and one point among
   everyone's.

**Seven turns** (the owner, 3 December 2026; proposed in chat and approved). The chain of consequences is the mechanism;
the turns give it a direction. Each turn is one higher concept a person leaves with, met as a challenge first, with a
judgment no test settles, while AI computes and tests. The first two are told (the fifty years stay a story to
watch, #755); the five after are played on the four walls and the field.

| Act | Turn | Kind | Played by | You judge | You leave with |
| --- | --- | --- | --- | --- | --- |
| Hold | `shrink` | story | the fifty years | nothing yet: watch what keeps getting cheaper | shrinking paid for itself, for a while |
| Hold | `walls` | story ends | the four walls | which wall binds for what you care about | one limit binds at a time |
| Your stack | `moving` | challenge | power and distance: energy per answer | predict what a change moves, then check | moving a bit costs more than computing with it |
| Your stack | `fork` | challenge | leak: Invent a transistor, tiers, innovations | which first principle to change, and why | every rung hands a contract up |
| The field | `worse` | challenge | price: Grow an architecture | worse in principle, or only unpolished? | fifty years of polish is a head start, not a law |
| The field | `niche` | challenge | one spec, many architectures (#667) | which need, on what evidence | no best computer, only the best for a need |
| The field | `front` | challenge | the field and the ledger | what to try next, and what to believe | where the engines stop, nobody knows yet |

`front` leads back to `fork`: the open front is where the community's attempts start new forks. Two rules keep it from
becoming a path: **your turn is read from your machine** (`turnOf`, written as `RISES` writes conditions, #850), and
**every turn opens on a working default**, so anyone can start at any turn, as Nand to Tetris's built-in chips let a
learner skip a project. The thread is drawn as a line on the bar where the chip-life steps were (prototype first, #852,
after #806); the loop's stages stay as the chip's faces, as designed, as made, as used, reached by *along* (the owner's
answer to #807, which closed on 8 December 2026). The Map marks your turn (#854). The structure checked against it: `docs/reviews/thread-audit-2026-12.md`.
**The kernel test** (#851): every lab and challenge names the turn it plays, the rung of your stack its level stands on,
or a lens that rises on your stack; one that names none is a perspective (`src/data/perspectives.js`, a list that may
only shrink; `docs/LABS.md`, `tests/kernel.test.mjs`). Machines' needs are challenges at `niche` (#853).

**Each turn's condition, as built** (#850: `TURNS` in `src/data/turns.js`, read by `turnOf(stack, ledger, { grown })`
in `src/engines/turns.js`; your turn is the furthest whose condition holds, so a later turn can be reached without an
earlier one). The data records each refinement of the conditions first proposed, checked against the engines:

| Turn | Reached when |
| --- | --- |
| `shrink` | always: the floor. With no stack yet (before Hold's wall), it is your turn |
| `walls` | there is a stack at all. One that is still the lab's example (today's recipe, the fine settings of `EXAMPLE`) stays here |
| `moving` | any fine setting of the carry differs from the lab's example (a voltage out of range is held to it first, so a setting the carry does not take changes no turn) |
| `fork` | a gene away from today's recipe (`TODAY`); the switch invented (its material, shape or way of switching); a memory tier on the logic; or a fine setting at a value an innovation takes (`src/data/inventions.js`, `choice`). A memory tier's device alone does not count: it matters only on a tier, which forks already |
| `worse` | a gene away from today, and the stack's figure for any program (the need `any`, the general measure) under today's computer's. A fork by fine settings alone keeps today's recipe, which the architecture engine scores level with today by definition, so it never reaches `worse` |
| `niche` | the stack's figure wins some need (the architecture engine's own wins), on the state grown in its recipe, else on a new start. The spec engine (#667) plays this turn but is not read by it: it compares implementations of one spec, not your stack |
| `front` | for a need it wins, it stands above that niche's champion (that need, at its distance from today) on the field: the built recipes and the current season's attempts in the ledger. Level with a built recipe is not above it; a niche nobody holds yet counts, as the ledger's first-in credit does |

The ghost run reaches `walls` at its start and `moving` at every link: it moves only the voltage and the line's care,
which fork nothing, and it starts past the wall (`THREAD_NOT` in `src/data/turns.js`; `tests/thread.test.mjs` checks
`turnOf` link by link).

**The lab's ghost run.** One default chain is written as data: `THREAD` in `src/data/thread.js` (#577), for a newcomer
to follow or ignore and as a test fixture. It is never the default path or a guide; your stack shows it as a ghost
beside yours (#615). Every link says what it changes, what the engines answer (each number within a tolerance, so a small
change of the model keeps it and a change of direction breaks it) and which questions rise by `RISES`, and
`tests/thread.test.mjs` plays the links on the lab's example through `carry()` and `whenOf` and fails if any of it does
not hold. The file holds the chain and what each link says; this document no longer repeats it.

The first draft of this chain had four links the carry does not compute. Fable's review caught them. Moving memory near
does not make heat; stacking tiers does (`shape`, `PATH.md`). *Whole beats parts* rises at the gate when the block
votes, not at the block. *Efficiency and use* lives at the machine and the field, not the mind. Lowering the voltage
breaks speed before it breaks correctness. Writing the chain as data and checking it found two more (29 November):
0.40 V is already within 0.1 V of the lowest clean voltage (0.34 V), so *Fight or use physics* rises at the switch in
the first link, not in a second one below 0.44 V; and nothing then raised a question for heat over the limit at 1 V
(*Geometry* stands at the machine from the start, by its moving share). Now one does: the row `geoHeat` of `RISES`
(#618) raises *Geometry* at the chip, where the heat is made, when the machine's pace is held back by heat.

**The Map is the world pulled back.** One zoom-out from anywhere, not a widget in the bar. It shows what you found, with
your trail and *more here* on cells you have not finished, like a ship's log in a game of discovery. This replaces the
proposal's compass in the bar, which would have been a small window again (Fable's review).
Built (#578): `src/v2/glue/pages.js` and `src/styles/pages.css`; the bar's *Map* opens it at `#/log/from/<address>`, and
the bar's stages named where *along* lands (`previewOf` in `src/engines/focus.js`) until the six steps left the bar on
3 December 2026 (#806); `previewOf` stays, its words waiting in `src/data/waiting-words.json` (#807 closed on 8 December 2026: the loop is the chip's three faces, so `previewOf`'s words wait for a face to need them).
**Your turn on the Map** (#854): your machine stands on the Map as Hold's square, in the cell of the turn `turnOf` reads
from your machine (your stack as kept, its grown architecture as `{ grown }`, the ledger's attempts; before Hold's wall,
no stack: a stack kept, a wall tried or moved, or your stack visited says you are past it). The square sits where that
turn's way in lives (its working default, read from what plays it in `TURNS`: its first challenge, else Hold's part, else
its first wall's challenge, else its first engine's view, the field or Machines): `shrink` and `walls` on the first
page's row, `moving` in the chip in use, `fork` at the switch in use, and the field's three on the machine at Open, where
the field and the ledger are. Beside it the thread's seven beads, yours lit and the three acts spaced, and the turn's
name; a dashed line ties the end of your trail to it when it stands in the grid. No list of turns, nothing ticked or
locked; the key names it *your machine*. On a phone the square stands alone in its cell (`docs/PHONE.md`).

**The thread on the bar** (#852, 7 December 2026, option A as settled on 6 December): seven quiet marks in the place the
chip-life steps left, beside where you are (`src/v2/thread.js`, mounted by `wireBar` in `src/v2/shell.js`): the two told
turns of Hold (`shrink`, `walls`) dotted, the five played solid, the turns behind yours filled, yours lit and named;
another's name shows under it on hover. A tap goes where that turn is played, on its working default (`turnIn`, the
Map's own way in). Never a guide, a lock or a box ticked; Hold's count of fronts moved stays beside it. The bar and the
Map read the turn from the same functions (`turnNow`, `turnIn`, `needIn`, `heldPast`, lifted out of
`src/v2/glue/pages.js`), so they always agree; the bar reads it again on every move and a moment after a hand lets go
of anything that changes what you keep. The turns' engines (`src/engines/turns.js`) would break the first page's budget,
so the thread is fetched once the first page's idle preload has started, never with it (on any other view, in an idle
moment; with the preload off, once you leave the first page). Its words are the Map's names (`page.map.th.*`) and a few
of the bar's own (`loop.thread*`).

**Predict, then reveal** (#852, option A): the core act of an AI-native lab, on Your stack first. Before the engine shows
what your next change moves, you make your call: a mark on every energy rung (the gate, the chip, the mind: the energies
what moved most compares, `CALLED` in `src/engines/calls.js`), each dragged to the energy you think that rung will take
after it (a tenth to ten times, on a scale of decades). Then you make the change, any change: a dial let go, a choice,
the lab's dotted try. As it settles (`settle` in `src/v2/stack/view.js`, never for a what-if), the engine's answer stands
on each track beside your mark with the gap drawn between them, and which rung moved most (two that moved alike are
named together) against the one you called. The gap is the lesson: nothing is scored right or wrong, no points, no
rank. The call is kept with your stack and rides in your chip's record as the optional `calls` (`docs/CHIP.md`). On a
desktop the call stands open by itself until your first is kept; afterwards *Call your next change first* opens it. The
lab's first dotted try (0.70 → 0.40 V) is the prototype's question: the gate and the chip keep about a third of their
energy, an answer 98%, because almost all of an answer's energy moves data. Built in `src/v2/stack/call.js` (named
*call*: `guess.js` already means the dotted dials of the model's guesses), styles in `src/styles/stack.css`, words
`sk.call.*`.

**The first sixty seconds.** The square, one press, one wreck, one recovery. **Community traces.** Worn stones where many
people won, other people's runs as ghosts on the field, the ledger's first-attempt flags.

## 6. The atlas: one home for every thing

Every part, figure, question, challenge and story has exactly one address: a place of the chip world and a level
inside it (`src/data/places.js`, `src/data/atlas.js`).

| Thing | Its home | Words |
| --- | --- | --- |
| Part (a named shape) | the depth in its id, `depth.part` | `part.<id>`, `what.<id>` |
| Question | the depth in its key, `thread.depth` | `stop.<key>.*` |
| Challenge | its `place` and `at` (`src/v2/game.js`) | `game.ch.<id>.*` |
| Story | `STORIES` in the atlas | its own keys |
| Figure | `src/data/facts.json`, shown on the part it is about | — |

One level is not a size: **mind**, the stack's top rung (`docs/PATH.md`), what the machine does. It is a level of the
data centre above its machine (`ABOVE` in `src/data/places.js`), so things can have their home there, but it stays out
of the zoom: the dive runs on sizes and portals (`DEPTHS`), and mind has neither. No view lists it until the stack
shows it; its way in is the data centre on the island, and the size readout says it is not a size (`NOT_A_SIZE` in the
atlas).

Views never own content. They read it from the atlas by address and show it their own way, so a thing is written
once and appears wherever its place and level are shown. A view that draws a part names it by its home id
(`VIEW_PARTS`), never with words of its own. `tests/atlas.test.mjs` checks that every thing has a home, that no view
names parts itself, and that no longer text is written twice.

### Questions from the field, and the seams

The deepest questions in the lab are the ones the field itself was stuck on (`src/data/questions.js`; the framework
behind them is the page *The open framework*). A chip is matter arranged so that energy moves information, made over
time by people and machines, under chance, at a cost: seven primitives. A question's shape is how many of them meet in
it:

| Shape | Primitives | Means | Example |
| --- | --- | --- | --- |
| **Limit** | one | how far one thing can go | *Must thinking make heat at all?* (Landauer, 1961) |
| **Leak** | two | what one level hides comes back through the other | *Why does a perfect design fail in the real world?* |
| **Bet** | three | three pull at once, so people choose without proof | *Two strong oxen or a thousand chickens?* (Cray) |

Each has one home, a level or a place, and is listed first under Ask there with its shape as a mark. A leak also
sits on a **seam** of the grid: between two levels (crossed going in or out) or between two stages (crossed going
along). The two moves are how you meet them: the first time you cross a seam, its leak rises beside the view
(`seamOf` in `src/engines/way.js`), then waits under Ask. A question joins when someone real was stuck on it, it
opened something, and part of it is still open; its words are `field.<id>.*`, with who asked it and where to read it
in their words. A bet becomes a challenge (kind `bet`, its engine in `src/engines/bet.js`, drawn by `src/v2/labs/bets.js`): first a guess, then two dials and a picture
the engine counts from, until the three primitives balance; Moore's bet and the pieces' bet (one bad piece in a package, the known good die) at the wafer, Cray's (oxen or chickens, after Hill and Marty's model) at the data centre's chip, the proof's bet (test it, or prove it?) at the design's check, played at the bench, and Jevons' bet (does a better chip save energy? a better chip and a limit on the island's power) on the power island, a place with no levels, where the challenge is met at the place itself. While a bet is open, the 3D scene behind its card answers the dials (`src/app/betscene.js`): the wafer is the bet's wafer, the chip shows the bet's cores, and the power island's turbines turn or stand still for the answers asked, with the turbines it would need beyond its own rising from the sea. Every place now holds at least one; the tools and the phones and cars hold fewest.

### What if? between the islands

The islands are joined by more than lanes and cables: a change decided on one reaches the others. `#/whatif` is a
small causal model of the chip industry (`src/data/ripple.js`, `src/engines/ripple.js`, brought over from the first
version of the site): five levers, each on the island where it is decided (AI demand at the data centre, HBM supply
at the port, the price of power on the power island, a late next node and the supply of mature chips at the factory),
and 32 effects, each on the island where it is felt. The world goes grey as under a lens; each island the change
reaches raises a column, warm where something rises and cool where it falls, with a tag naming its largest change; a
light flies from the lever's island to each island it reaches; picking an island traces each change back, rule by
rule, to its lever. Four scenarios (three that happened) and four puzzles. A lever's island card leads to it, and the
world around the island does too. On a desktop the levers stand in a bench at the left and the tags are on the
islands; on a phone the card lists where the change lands instead (desktop first where it is richer).
Directions follow 2021–2026 events; the sizes are round numbers, not a forecast.

### Reading pages: the experiments, the worlds and where a place's questions lead

An experiment (the plan of 15 November 2026, `docs/framework/`, history) is one small question, put to an engine, seen
through one way of seeing. They are data (`src/data/experiments/`, one file per world, with the shared layers in
`src/data/layers.js`), and every stop, challenge and try is part of exactly one. What is not written down is worked
out (`src/engines/experiments.js`): an experiment's state (live, ready, only words, wanted), where it is seen, what
backs it, and its ways on, from what experiments share. Every experiment is a page at `#/read/<id>`; `#/read` holds
all the questions and challenges, by what can be done with them now. The frame has since been rebuilt as one frame in
three modes (§7, #271); the experiments' own frame of the plan's stage 4 (`docs/framework/rebuild.md`) is not built: the
views are as this document describes them.

Each core question is a world with a page of its own (`#/w/<id>`, `src/v2/worlds.js`), made at the moment it opens from
its document in `content/`, which is the one home of its words. Its visual system sits at the top: live where an
engine draws it (the crowd of copies; the tries), a view of the site where one exists (the dive, the line, the map),
else its sketch. A world is a reading page, not a structure a visitor meets (#305): it opens from a lens whose form at
a level is one of its stops (*Read more* in the lens's card, at `#/w/<id>/at/<level>`) or by name from *Your log*'s
jump; nothing lists the eleven, and `#/w` alone opens the first page.

Every question asked at a place belongs to one of the eleven core questions already (its thread is the world:
`stop.<world>.<depth>`). So a place leads into a world only through the questions it already holds, never through
a link drawn for the purpose: a part's card ends with the worlds its questions belong to (with the world's way of
seeing, and "try it" where that is live), and each world's page says where you meet it on the island, every part
or level whose question belongs to it, as an address to fly to. Following a question from a card opens it in its
world (`#/w/fail/at/etch`): the question as it was met there first, with what to notice, what is tried, what people
asked and a place for yours, the way back to the place and the picture it is asked in; then the world it belongs to.
Inside a picture, a question's marks still open it in the picture.

## 7. One frame, three modes

One frame, three modes. Look: the picture is the stage and its words are a caption on it. Do: the lab's instrument
is the stage and its controls are beside it. Read: a reading page with its picture pinned beside it. The thing you
are working on always gets the stage.

Every view wears the same frame (`src/v2/frame.js`), worn in the three modes by `src/v2/frame2.js` with
`src/styles/frame.css` (#271; the frame before it, one card at the right of every view and documents as windows over
the island, is kept on the branch `claude/before-frame2-2026-11`). It has three components, and no other floating
window of text:

- **The caption** (Look): the card on the picture, bottom left: the place and the size, the level's name (in a row of
  steps, the step's), one sentence, its whole question, the level's search, *Read more* and *Do*. A story told step by
  step (the board's) is the caption as it is. The rest of a level's card waits under *Read more*.
- **The side panel** (Do, Ask, Read more, and a card that is not a level's: the supply map, the Lab's inside, Break
  it): at the right, full height, its width growing with the screen (about 460 px at 1280, 600 at 1920), never a box
  scrolling inside a box. In Do, a lab that declares its instrument (`data-f2="instrument"`, `docs/LABS.md`) puts it on
  the stage, the picture area, with its goal as meters across the top, and keeps its controls in the panel beside it; a
  small *Where you are* leads back to Look.
- **The phone sheet**: on a phone the card is a sheet at three heights (a peek that shows the whole question, half,
  full); in Do the controls stay in it under the instrument; notices go into it and never cover the picture.
- **Read**: a question's page, the questions, machines and your log are a reading page in the frame, a column of about
  70 characters at 18 to 18.5 px with its picture pinned beside it (first on a phone); the bar says *Reading*, and a way back leads to where you came from.

One type scale: titles and the question in Besley, everything read in Atkinson Hyperlegible Next and never below
15 px, names on the picture 14 px, figures in Martian Mono. The parts of the frame:

- **The scene** fills the screen. A part's name sits on the part; a figure is a reading on the part; a question is a
  mark on the part. Words are HTML over projected points, never drawn into the scene.
- **The rail** says where you are: the levels at the side (a tap moves in or out), each with its rough size (Rack · 2 m, Chip · 2 cm, Switch · 50 nm:
  `sizeOf` in the atlas, from the depths' own `m`); while the view moves between two levels, the card says how many
  times closer the next one is (on a phone, where the rail is hidden, the card says the level's size at rest). The
  way out is top left, with the place's name. A live goal may sit top right. Nothing at the edges holds a paragraph.
- **The way in** is on the picture: the card's way deeper again as one button, beside the thing it enters with a ring
  on it, in every view that knows where that is (the flight, the dive's next square or a 3D level's door, the chip's
  next layer, the board's chip). A 3D view frames its picture in the part the frame leaves free (`inset`).
- **One card**, the same on the island and in every view (`src/v2/frame.js`; the island's is drawn by `drawPlace` in
  `src/v2/glue/island.js`), worn as the caption, the side panel or the phone sheet, one home per mode whatever the way
  in (#433): a place tapped on the island, reached along or opened by its address shows its card as the caption at the
  bottom left in Look (with your chip's dials where they are decided, the way in, Read more, Do and the places around),
  and in the side panel under Read more, Do and Ask; on a phone, the sheet at the foot. Its three faces are at its top, with how
  much waits behind each:
  **Look** is what this is, one step at a time (steps, not scrolling), with the moves from here: on the island,
  *Go inside* and *Next* round the loop. Each step of a story moves the camera and lights a part; its words are
  touchable (`[[part|words]]` lights the part) and live (`[[#name]]` is a number you drag); a step can ask for a
  prediction. Stories are data (`src/v2/stories.js`, played by `src/v2/story.js`).
  **Do** lists the challenges at the level in view and the open things of the ledger that sit there, and a
  challenge is played in Do mode, in the view that shows its level (`doHome`): its instrument on the stage, or the
  place itself as the picture, and its controls in the side panel.
  **Ask** lists the questions at the level, what people and agents asked there, and shows the questions as marks
  on their parts. Do and Ask are filled from the atlas, so a view gets them by saying which level it shows.

**Scene, ornaments, story** (the prototype is the board, `#/board`): where content meets the picture, three layers,
each with one job, wired both ways. The scene fills the screen and every piece of content has a type and a home on a
part (tap a part and the story goes to its step); ornaments at the edges say where you are, never paragraphs; the
story is docked, one step at a time, and drives the scene. A story's numbers come from the engines, never from the
words; it can ask for a prediction before the number moves (the cores light up as much as they are busy, the numbers
stream from memory as light).

**The card's Do, in more detail.** Each challenge is checked for real by one of the lab's engines: a circuit by the
tiny-chip engine (`src/engines/design.js`), your chip's settings by `src/engines/chip.js`, a chip's years in a phone, a
car or a data centre by `src/engines/life.js`, a broken copy by the design engine's factory faults. A challenge is
played in the card of the view that shows its level (`doHome` in `src/engines/way.js`): the bench, the dive, the line,
or the data centre's flight, where energy per token is played at the rack and the cluster at the building (#930); only
the board's challenge (`fed`) is met at its place on the island, since the board's story holds its own dock. Under Do
also sit the open things of the ledger that belong there: designs nobody has broken where designs are checked, pieces
nobody has built where the job is chosen. AI can propose; the check decides. **A challenge keeps its goal in view:** a
goal box at the top of the player stays put while you work. For a chip challenge it shows gauges, each a value of your
chip's model against the bound it must reach (`GAUGES` in `src/v2/game.js`, tested to agree with the goal itself); for
a life challenge, what the place asks of the chip and what it has now.

**The bar.** It never hides: the lab's mark (home), Break it, the three ways in (the island, the Map, your stack),
GitHub, the language and the theme; while you read it says *Reading*. The six chip-life steps (Open → Use) stood in
it until 3 December 2026, when the owner took them off (#806, kept on `claude/before-bar-2026-12`): the loop is met
on the island and the Map, and *along* is the keys and the island's next stop. There is no menu of sections
(the comparison behind `?menu=1` was retired on 26 November 2026, #384).
One reading page is opened on purpose: **your log** (`#/log`: a jump to any place, level or challenge by name,
also on the `/` key; what is next for your chip; the questions you met; the challenges by step). The commons has no page: **the Lab's inside**
(`#/build[/<step>[/<piece>]]`) is in the Lab's own card, with the island behind it: the computer, then a piece of it,
then the designs for that piece, each an entry of the ledger; and beside the computer, the record, who is here, and
who makes what (`labInside` in `src/v2/glue/island.js`). Inside the frame the earlier site's
own marks are switched off (`setChrome` in `src/app/world.js`, `setBand` in `src/app/journey.js`). Inside a view,
back is on the card's left and the next step on its right (`data-key="back"`, `data-key="next"`).

### The bar, the Map and the footer, in full

The bar holds the logo (a square of silicon left open, and the one cell you hold, lit: the line, the cell and the open
inside each double the last), *Reading* while you read (the place's name on a page that is a place, such as machines
from shared blocks), the thread's seven marks (§5, *The thread on the bar*), Break it (its panel names where you are in
words, starts with no kind chosen, and closes when you move or press outside it, #1068), the three ways in as one pill
(28 November, drawn in `index.html`): *Island* (`#/island`), *Map* (`#/log`) and *Stack* (`#/stack`), each its mark
and its word (the island's and the stack's words drop below 1240 px, all three on a phone), GitHub beside them (its
mark, not on a phone), the language (one small menu on every page; on a narrow phone, only on the pages translated so
far) and day or night.

**The Map** (`#/log`, 29 November 2026, #578, `src/v2/glue/pages.js`) is the world pulled back (§5): one grid of how
close and the stage, a chip's life across and down from the island's places, standing on the loop as the ground line,
through your stack's rungs to the atom, the four every chip shares at the foot. Every view of the lab stands in the
cell of its rung and stage by its focus (`src/engines/focus.js`), with challenge dots that name themselves. The bar's
*Map* pulls back from any view (`#/log/from/<address>`), the view closing into the cell where you were, lit with *Back
in*; your trail runs through the cells you went to, in order, a cell with more to meet says +n, *How sure* tints each
cell by the most the lab does there, and a jump goes to anything by name; on a phone a cell is a square, tapped to
open. Arranged by matter and layers instead, it is the lattice (`#/log/lattice`): kinds of matter across, layers from
physics to intelligence up, what the lab has in each cell, what is real elsewhere with its source or still open, and
six paths lit one at a time.

**The footer** (28 November, `src/v2/foot.js`) stands at the foot of the Map alone (the owner: GitHub is in the bar, the
rest stays in the Map), and as one line the first page's last picture (the sources, GitHub, Contribute, the licence):
who you are here (*Your log*, `#/you`, with how many challenges are done), the ways in, the lab (sources, the record of
the build, Report a problem, which is Break it, the open port for AI) and how to join (Contribute, the licence). *Your
log* lives there, not on the Map: three counts, then what you did (the next challenge, each step's challenges folded
into one row with how far you have come) beside what you met (the questions met, the next one, what you found and
kept, what people asked: the latest three).

**No cuts.** Going between views is never a jump. Going inside from the island, the camera dives into the place
first (`map.dive`), then the view zooms in from it; rising, the view zooms out and the island starts close to the
place you left and pulls back (`map.from`). Between views the picture moves the way you did: deeper zooms in,
higher zooms out, along slides or turns it (a view transition in `route()`, the move on
`<html data-move>`, the styles in `base.css`). The bar, the dock, the way up, the corner and the rail keep their
place, or glide to their new one. The views' code is fetched while the island is shown, and the spinner appears
only if a view takes longer than a moment. With reduced motion, or where view transitions are missing, the view
simply changes.

**One stage.** The 3D views (the island, the data centre, the chip, the board) draw with one renderer on one GL
canvas (`stage()` and `showStage()` in `src/v2/kit3d.js`). Each view keeps its own canvas as the surface you touch
and focus, and the one that is running draws its scene on the shared canvas beneath. While the island is shown,
the other three are made one by one in idle time, paused, and their shaders compiled (`warm()`), so going inside
finds them ready. The line's machines (`src/app/journey3d.js`, from the earlier site) draw on it too: the flat world
lends them the stage (`setChrome({ stage })` in `src/app/world.js`), they draw without tone mapping as they always
did and show the canvas once their first picture is on it. One context instead of five: less memory on a phone and
no rebuilding. The earlier site, which lends nothing, keeps its own renderer for the line.

**Questions stay inside.** Following a question (`#/ask/<thread>/<depth>`) never leaves the chip world. A
thread's stops make one trail (`Game.trail`, in `DEPTH_ORDER`: a chip in use from the building down, then designed,
then made), and each stop opens in the view that shows its level (`Game.viewOfDepth`). Its words are pinned in the
dock under Ask (`frame.stop()`): the question, something true to notice, what people are trying, and back and next
stop, which may be in another view (the move between views is the usual zoom or slide). A level not yet drawn in a
view of its own is met at its place on the island. After two stops of a thread, the question underneath may show,
one at a time (`rootShown`).

**One look.** The flat views (the dive in every world, the line's stations, the bench, the supply map) are drawn in
the chip world's palette, the same colours as its 3D views and its pages (`WORLD_LOOK` in `src/app/world.js`,
switched on by `setChrome({ lit: true })`), and lit like them: light from the top left, so a part big enough to read
gets rounded corners, a shadow below (two offset layers, never a canvas blur) and light on its top, and a round part
is a small sphere. One thing has one colour everywhere (`docs/reviews/art-direction.md`): silicon blue-grey, the
switch's gate in the accent, copper wires, contact metal, glass; green and red mean right and wrong, and nothing else.
The line's machines take the 3D views' slate and warm white instead of the earlier site's blueprint blue.

**The flat dive, tidied.** The picture stands on the page's own ground, with no card, frame or ghost of the level
above round it: the move itself and the rail say where you are. Its words are HTML over it (`src/v2/overlay.js`, set
by `setChrome({ overlay })`): at most five names (three on a phone), the parts the story is about first, shown a
moment after the picture rests and hidden while it moves; a note only on a part you pick, beside its name, with a ring
on the part and no line drawn to it; under Ask, the questions as marks on their parts (the island's mark; more than
three on one part become one mark with a count, which lights those lines in the dock); and after three seconds at
rest in Look, four corner marks on the way deeper. A portal holds no miniature: the parent's own drawing there (a
core, a cell, one crossing, one sheet) is the next level at its simplest, and the next level fades in over it.
The same overlay serves the bench (your design's state, right or not, is words in the dock, not a band drawn under
the picture; words in a drawing too small to read are left out) and the factory's line (its questions' marks under
Ask). The supply map has no grid, title or row of steps (the rail and the dock say those) and fills the free screen.
The line at night has a plain floor and quiet edges, so its machines read as solids; the board's copper goes
somewhere (traces to each link, wide traces bringing power), not rows of stripes.

**The levels in 3D.** The zoom from the chip down is drawn on the one stage (following
`docs/reviews/art-direction.md`): the chip as a relief (`src/v2/relief3d.js`), one drawing with four sets of data (the
data centre's chip, the phone's, the car's, and the die on the wafer with its test needles), its districts read from
the flat scenes' parts so the plan is written once: a slab, compute blocks that are alike and warm while they work,
memory as a low regular field of bits, pads round the edge, copper wires with the clock's beat travelling on them, seen
from 72° and never turned; coming down from the data centre's flight the camera rises from the flight's angle to the
plan's (a level's arrival goes by frames, each counting at most 50 ms, so a slow first frame never eats it); the block, the same relief (rows of ready-made cells of different widths between copper rails, the memory
array as a lower, finer field, your design as a few warm cells in a row, and the wires over them faint until you pick
them, since drawn true, copper would cover the cells); the wafer (`src/v2/wafer3d.js`), a polished disc printed with
your chips, the pieces cut by the rim grey and lost, and each chip a speck lands on red, from your chip's size and
generation; the phone (`src/v2/phone3d.js`), arriving closed and coming apart along one axis into a teardown
laid side by side (screen, the frame with the battery that fills most of it and the small board, the back with its
lenses), so you see that most of a phone is battery and screen; a phone's board and a car's control unit (`src/v2/pcb3d.js`), built from the same table of board
materials as the data centre's board (`BOARD` in `src/v2/kit3d.js`), so a board is a board to the eye, the control
unit's case lid lifting as you arrive from the car; the gate (`src/v2/gate3d.js`), a relief of the same plan as the flat gate, its layers in true order and height
(silicon, the gate strips over it, contacts as studs, copper on top), seen from 65° and never turned, lifting apart
once on arrival, with your chip's slowest signal racing the tick along the bottom; the switch (`src/v2/switch3d.js`), one transistor cut open at the front, so the cut face shows the gate wrapped round
three sheets of silicon, each in its skin, with source and drain on either side and electrons flowing through the
sheets; and the atom (`src/v2/atom3d.js`), a small crystal two cells deep where every atom holds four neighbours in
the diamond pattern, one added atom of another kind sits in a place of it, a few electrons drift loose, and the
disordered insulating skin lies on top, the back fading into the sky. What they share is one module
(`src/v2/level3d.js`): as the dive comes within a little of the level (`zoom` from `src/app/world.js`), the flat
picture fades and the model takes its place in the same square (`dive.frame`), farther while you are still above it
and nearer as you go on, so the zoom stays one movement. Every pair of neighbouring levels in 3D is joined (the phone to its board to its chip, the control unit to its chip, the wafer to the die, each chip to the block, and on down to the atom) (`docs/reviews/transitions.md`): both drawn in one frame on one camera path, the switch standing in the gate's crossing as the gate fades into the sky, so no flat picture shows. The switch starts as the gate's own plan in that crossing and stands up into the built switch as you go down (and lies back down as you go up). The same between the switch and the atom: the crystal starts as a piece of the middle sheet's cut face and breaks into atoms from the front back. A level with no move of its own fades in over its door (a relief, the block or the gate, rises out of it too), and what covers the door (a package's top) lifts away; between a diagram kept flat on purpose (the car, the scanner) and the model under it, the flat picture still shows for a moment, with the model lying on the drawing in the square the drawing gives it. A jump (reduced motion, or a link to another level) dips the stage to the page's ground and back in 200 ms instead of cutting. A wheel over a name, a note or a mark moves the dive as over the picture.
Names are HTML; a picked part's note opens beside its name; under Ask its questions are the same marks as on the flat
levels. A sideways drag turns a model 20° each way (not the gate, which is a plan); up and down still zoom; a model
sways when idle and holds still with reduced motion. The flat drawings stay the fallback.

**Slow devices.** A software renderer starts the stage at low settings (pixel ratio 1, no shadows, live things
still: `QUALITY` in `src/v2/kit3d.js`). A level in 3D that draws its first frames too slowly (the middle of 20 above
40 ms) drops to low settings, and if still too slow is drawn flat for the rest of the visit (`level3d.js`). A still
level draws only when what it shows changes, and the flat canvas under a level in 3D is not drawn while covered.
For the tests, `localStorage['osl-quality']` = `keep` pins the quality and `slow` makes every level too slow.

**Everything inside.** Nothing in the chip world leads to the earlier site any more. The flat dive starts from any
world (`#/dive/<depth>/<world>`): the data centre's chip, a phone, a car, or the made chip (the factory's machine,
a wafer and a die), each from its top level down to the atom; a place's levels open there. The supply map (`#/supply`)
is the earlier site's map in the frame: the flat world draws it over the line, the rail is the trip's steps, and
the dock tells a step, a place, and what stops when a place shuts. The earlier site is retired (branch `claude/before-retire-2026-11`). A followed question's stop also shows its real cases and the figures behind it, with their sources. What the earlier site showed and the chip world does not yet (die photos, the energy floor, station timings, the core running its program, the studio's and the factory's panels) waits in `src/data/waiting-words.json`.

**The first minute and feedback.** A first visit opens on a wide shot of the sea and comes down to the island
(`map.intro`), and the first card rises after it with one sentence and one glowing button, *Follow the chip*, which opens the place where
the loop starts; every place's card offers the next place round it, so following is never a mode. The first
challenge, at the studio under Do, is won by
tapping, not typing: the half adder's description shows its gates as buttons (OR, AND, XOR), the table checks all
four sums after every tap, and one tap fixes it (the design engine still decides; "Write it yourself" opens the
text). The voter and the full adder play the same way, with a tray of pieces where a gate is not enough (`TAPS` in
`src/v2/game.js`; a test checks each has exactly one winning tap). Everything you do answers: a wrong check shakes, a row that turns right flashes, a gauge that reaches its
target pops, a win bursts in the dock while the island grows where it happened and the camera leans in
(`map.punch`), the place's count on the island goes down, and the Map in the bar glows (your log there counts each step). Your chip stands at the stage you are
looking at, and its pin pulses. With reduced motion none of it moves.

Text has a budget: about one sentence per story step, one line per card. Longer reading (notes, sources, the full
explanation) goes into a reading view, opened on purpose, at a reading width.

On a desktop the picture takes the whole screen: in Look the caption stands on it at the bottom left and each view
frames its picture right of it; in Do and Ask the side panel stands at the right and the picture is framed left of it
(`inset`), and a lab's instrument takes the stage there. On the island the caption stands on the picture too, the
camera framing the place right of it (`focus` with `side`), and the island's canvas ends where its side panel begins. On a phone
the card is the sheet under the picture (CLAUDE.md, desktop first where it is richer).

### How `src/v2/frame2.js` wears it

The file's own notes, kept here so they are not fetched by every first visit (the first page's JavaScript budget):

```text
The frame (#271): one frame, three modes, and one rule: whatever you are working on gets the stage. It is the
site's only frame since #276 (the frame before it is kept on the branch claude/before-frame2-2026-11). It wears
the frame's own elements (src/v2/frame.js) in its own way, so the views and the labs need not know:
- the caption (Look): the card on the picture, bottom left: the place and the size, the level's name (or the step's,
  in a row of steps), one sentence, its question, the level's search (src/data/seek.js), and Read more and Do. The
  rest of the card (the rest of the words, what is here, the ways around) waits under Read more, in the side panel.
  On a phone the caption is the sheet: at rest the level's name and the whole question, a tap opens it.
- the side panel (Do, Ask, Read more, a card that is not a level's): the card at the right, full height, its width
  growing with the screen. The island's sheet and Break it are worn as the same panel (src/styles/frame.css).
- the stage (Do, with a lab that declares its instrument): the lab's instrument takes the picture area and its
  goal stands across the top of it as meters; the controls stay in the side panel; the place behind is hidden,
  and a small "where you are" where the address was leads back to Look. A lab declares the two in its own HTML,
  data-f2="instrument" and data-f2="goal" (docs/LABS.md, "Do mode"); its logic is untouched, and a challenge
  that declares nothing is played in the side panel beside the picture.
?frame=1 and ?frame=2 (when the two frames were compared on the live site) change nothing now, and the choice an
earlier visit kept is forgotten. boot(): the class on <html> (the rules of src/styles/frame.css hang from it;
index.html sets it and loads the stylesheet before the first paint) and the watchers. attach(host, api, o, x): one
frame (createFrame) worn this way; o.caption: the view's card is a level's or a step's, so Look is a caption
('plain': a story told step by step, the caption as it is, with its own way on); x: { wrap, items, at(), here(),
step(), doList() } from the frame.
- Read (#273): a question's page (#/w/<id>), the questions (#/read, #/read/<id>, #/w), machines (#/machines) and
  your log (#/log) are a reading page in the frame, not a window over the island: a column of about 70 characters
  at 18.25 px, its picture pinned beside it on a desktop (at the left, where the stage is in Do) and first on a
  phone, under the title. The words can try the picture: a button marked data-f2try brings it into view and to the
  hand, and a part marked data-f2x="<id>" in the words lights the same mark in the picture, and back. The bar says
  you are reading (bar(), in its slot #barnow, on every change of address); a way back leads to where you came from.
  A page says what its picture is with readHtml({ head, picture, text }); the shell needs no hook: each time it draws
  the page, boot()'s watcher wears it the new way (readPage).
```

## 8. One card language

Wherever the lab shows a card (a core question's card, a block's card on the first page, a challenge in Do, the lens
card under Ask), it is one card with **six parts, in this order, named and styled the same everywhere** (chosen by the
owner on 1 December 2026 from #661's prototype, `docs/prototypes/cards2/DESIGN.md` on `claude/proto-cards`; built for
the core-question card first, #686):

| Part | Is | A question card | A challenge card |
| --- | --- | --- | --- |
| 1 Kind | one mono line: the kind, then where | *Question · Emergence*, the lens's amber ring | *Challenge · …*, the kind word in the lab's blue |
| 2 Ask | the one thing the card is for | the question whole, serif italic | the challenge's name, bold sans |
| 3 Why it matters | at most three short sentences | one sentence under the question | the lab's why, three lines at most |
| 4 Try | what to do; its control stays on the picture | *Try · Drag on the picture*, its sliders | *Try*, then the goal; the lab's controls follow |
| 5 Source | one line: known from what, how sure | the facts, each with its kind | *How true*, the fidelity mark |
| 6 Ways in | at most three pills | where it lives, its challenges, its experiments | the lab, what people are trying |

- **A question card and a challenge card differ in three things only:** the ask's type, the kind word's colour, and
  part 6 (a question leads outward to where it lives, a challenge to a place to play). Same shell, spacing and motion.
- **Shell, type, motion** are tokens (`--c2-*`), shared so that every card can follow (in `src/styles/qcard.css` until a second
  view wears the language, then in a sheet of their own):
  the lab's glass, radius 18, padding 20 to 24, parts 12 to 16 apart, a hairline above Try and above Source; kind 11 mono
  caps, ask 22 to 26, body 15/1.5, try 16 semibold, meta 12.5; one arrival (0.3 s fade, 6 px rise), nothing moves after,
  none under reduced motion.
- **On the picture** the card takes the picture's free side and overlaps its edge by 30 px at most; the picture draws
  44 px in from that edge, so nothing it is about is under the card. Everything long (why it matters in three parts,
  True, Still open, the lab) waits below, in bands, never in a window beside the picture.
- **The phone** gets the reading form: one column in the same order, the picture under the ask (`docs/PHONE.md`).
- **Never:** a number or wire from text to picture, a long-text window beside a picture, a "question behind it" line,
  words drawn into a 3D scene.

Built so far: the core-question card (`#/q/<id>`, `src/v2/qcard.js`: picture first above 1080 px, reading first below).
Next: the block cards (#637) take the kind and source lines; the moments take the block card; challenges in Do take the
head (each lab's long intro shortened first); the lens card under Ask takes parts 1, 2, 4 and 6.

## 9. Adding something

Four tests for anything new (1 December 2026, #689): it serves a core question; it uses the same objects (your chip
and its lineage, carried from atom to world); it is checked against something (an engine, a real tool or history);
and it is drawn in the one world, not on a separate page. And it enters the grid as a cell of an existing row (§4,
*Nothing outside the grid*).

- **A part:** words `part.<depth>.<id>` and `what.<depth>.<id>` at the depth that is its home; a view that draws it
  adds it to `VIEW_PARTS`.
- **A question:** a stop at its depth (`src/data/weave.js`); every view of that level shows it.
- **A challenge:** `CHALLENGES` with its place and level (`docs/WORLD.md`), and what it names on the main thread: a
  `turn`, a `rung` or a `lens`, or it is listed as a perspective (the kernel test, #851, `docs/LABS.md`).
- **A story:** data in `src/v2/stories.js`, its home in `STORIES`; it drives an existing scene.
- **A place or an island:** give it a stage of the loop (`PLACE_STAGE` in `src/engines/way.js`); along, the Map and the
  cards need nothing else.
- **A view:** only one of the six kinds, wearing the frame, showing a cell of the grid (§4). A new kind needs a reason
  this document can take.
- **Its mark:** a new challenge, level of the dive, lens or machine claim gets its mark of how true it is in
  `src/data/fidelity.js` (a claim, as `fid` beside its status), chosen by the rule in 4b.

## 10. Where it stands, and the test

| Piece | State |
| --- | --- |
| Atlas (parts, questions, challenges, stories, the twins of a level) | in place, tested |
| Frame: scene, ornaments, docked story, Look · Do · Ask | `src/v2/frame.js`, worn by every view below the island, in three modes by `src/v2/frame2.js` |
| Map | the island |
| Flight | the data centre (`src/v2/dc3d.js`), a phone (`src/v2/phone3d-flight.js`) and a car (`src/v2/car3d-flight.js`), each with its levels on the rail (`src/v2/glue/flights.js`) |
| Stack | inside a chip, as made (`#/chip/<row>/build`) |
| Your stack | the spine, seven rungs from atom to mind (`#/stack`, `src/v2/stack/`, `docs/PATH.md`); each rung of the grid its *Engineering* cell |
| Together | parts acting together (`#/together/<level>`, `src/v2/together/`, `docs/TOGETHER.md`): the gate, the block, the chip, the atom and the switch, the *Ensemble* level |
| The level view | the cells no other view draws (`#/level/<thing>/<level>/<part>`, `src/v2/levels/`, `src/v2/fab5/`): the transistor, the factory and the flagship's three machines; the level strip on every cell (§4) |
| The thread | your turn read from your machine (`src/engines/turns.js`), on the bar and the Map (§5) |
| Dive | the earlier site's flat zoom in the frame (`#/dive/<depth>`), chip to atom, giving way at a level to its model in 3D where one is drawn (the chips as reliefs, the wafer, the boards, the gate, the switch, the atom; `L3` in `src/v2/glue/flat.js`), the flat drawing the fallback; the flight goes on into it |
| Line | the earlier site's factory in the frame (`#/line/<step>`): a wafer travelling between the machines, step by step; your design at printing, etching and wiring |
| Bench | the studio in the frame (`#/bench/<level>[/<challenge>]`): one design of your own, live on a surface laid over the step's square (`src/v2/bench.js`): pick a piece at the job, write it at describe, scrub the waves at check, flip inputs at gates, drag cells at layout, peel the masks; a challenge played there uses the same surface (as its instrument in Do mode); masks lead to the line |
| Along | `src/engines/way.js`: from the ← → keys and the island's next stop (the bar's steps until #806); holds the level through used, made and designed |
| One look | the flat views and the line's machines in the 3D views' palette and light |
| Everything inside | every place's levels, every question and the supply map open in the chip world's own views |
| Questions inside | every question's trail walks through the chip world's own views; none leads to the earlier site |
| First minute | the intro shot, one sentence, a glowing start; the first win in one tap; feedback for wrong, right, reached and won |
| One stage | one renderer and one GL canvas for the island, the data centre, the chip, the board and the line's machines; the views made and compiled ahead while the island is shown |
| No cuts | the camera dives into a place and rises out of it; views zoom in, out, turn or slide into each other; the bar, the dock and the ornaments stay; code preloaded, spinner only when slow |
| The bar and the card | the bar never hides and carries the ways in (no chip-life steps since #806); one card with Look · Do · Ask on the island and in every view, worn in three modes (a caption, the side panel with a stage, a reading page); challenges played in place; the address follows you; ↑ ↓ ← → and Escape everywhere |

### What one world changed

| Part of the lab | Becomes |
| --- | --- |
| The loop in the bar (off the bar since #806) | the stage, changed by *along*, which keeps the thing and its rung; where *along* lands is shown before you take it (answers #524 with a rule, not a menu) |
| The faces of the stack | the stages that have a full ladder (design, make, use); one name, one axis |
| The Map behind the bar | the world pulled back, with your trail |
| Hold | *hold* keeps one meaning, carry; its twelve challenges become beats on the curve |
| The studio, the line, the dive | one material per stage: drawn, solid, lit |
| The truth marks | stay as the picture's pill; grain carries them on every element |
| Guesses (`GUESSES`) | dotted dials that spring back; engine parameters |
| The island | stays: the world at its own scale |
| The lenses | stay; a lens may borrow outline and tint while it is on |
| One record of your chip (`CHIP.md`) | becomes the `version` part of `focus`; views still only draw |

### The test

**The test** (Fable's). Three newcomers, with the hints hidden, should each be able to say after 90 seconds where they
are, what they broke and why. If they need words to answer, the model is only an address scheme. The prototype runs
it: open `docs/prototypes/one-world/index.html` with `?words=0`.

**The first ninety seconds, walked** (#617, 30 November 2026). Walked on a local server from the branch that equals
`main` after that night's builds (#615, #616, #632, #634, #635, #636). That is what the live site shows after its next
deploy. The live site did not have those builds yet. The real page has no `?words=0` (only the prototype does), so the
hints were turned off and, for one pass, every word was made transparent. Walked at 1280 px by night and by day and at
390 px by day and by night, with the real web fonts. The screenshots were in `docs/shots/617/` (on the branch `claude/archive-2026-12`, `docs/ARCHIVE.md`).

1. **Lands** (`#/`, `first-minute-1280-night-01`). The square, the count at 336 billion, the hold button. No words are
   needed to see what to press.
2. **Presses: the wreck** (`-02`, phone `first-minute-390-day-02`). One second into the first hold, the square turns
   red. The dashed box for *twice* stays empty around a small solid box for *now*, and the count does not grow. A
   newcomer can say "I held and it broke" without reading.
3. **Keeps holding** (`-03`). The camera pulls back to the whole chip. Four blocks are hatched red: the four walls.
   This shows where the break comes from. It is not a recovery.
4. **Before this change, there was no recovery.** Stepping (desktop) or tapping a red block (phone) flies to it, and
   the red faded by itself as the camera closed in (`--dim`). Moving the block's control then changed nothing red. The
   hatch cleared on the chip, out of sight, so a newcomer saw a recovery only by going back to the chip and comparing.
   The first minute had a wreck and a reveal, but no recovery anyone could name.
5. **Now: the recovery** (`-04`, `-05`, phone `first-minute-390-day-04`). A failing block you come to keeps its red
   edge, the chip's own drawing without the stripes. When you move its control, the edge fades under your hand
   (1.2 s). This is one CSS rule in `src/styles/hold.css` (`.dblk.found.live .dv`). On the leak, the glass then fills
   with red leak: you get the cost of the try as well as the cleared edge.
6. **Back on the whole chip** (`-06`, with no words `first-minute-1280-night-nowords-06`). Three blocks are red and the
   one you worked is clean. The stage it belongs to lights at the chip's edge, and the chip's line counts one wall of
   four tried.

The shape, without words: hold → red square → four red blocks → one block's red edge goes when you work it → three
left. The wreck comes within a second of the first hold and the chip two seconds later. The recovery is one step or
tap after that, 15 s to 30 s into the walk. The smoke check `mended` (`scripts/smoke/home.mjs`) keeps it: the leak's red edge is there on arrival and gone once its dial
moves. Still open: the test with three real newcomers. This walk is one reader's, and a person who never steps or taps
past the chip sees the wreck without the recovery.

## Open

- **Lit and yours share the lab's blue.** In the prototype, what is lit in use and the dial you set are both blue. One of
  them needs another way to show (light and motion for lit, perhaps).
- **The phone.** The prototype on a phone is the desktop made small, not a phone design.
- **Sound.** Whether the beat is on by default once a visitor has pressed anything.
- **Which lenses may borrow which channels**, written down as a table.
