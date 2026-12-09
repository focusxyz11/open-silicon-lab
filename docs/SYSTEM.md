# The system

> **28 November 2026:** the world state every view shares (`focus`), the interaction language, the design system (materials, grain, pins, dials and guesses) and the main thread are in `docs/ONE-WORLD.md`. Where the two disagree, `ONE-WORLD.md` is the newer.

How every view of the lab shows content and how a visitor moves. Read this before adding a view, a part, a
question, a challenge or a story. `docs/WORLD.md` says what the chip world holds; this says how it is shown.

The problem it solves: views built one by one each invent their own way to show content and to move, so the same
things (the chip, a gate, printing) end up told several times in several ways, and words pile up in a column beside
the picture. The lab grows by adding content, so the way content is shown must not grow with it.

## 0. Experiments, and reading

The lab is being rebuilt on experiments (`docs/framework/`): one small question, put to an engine, seen through one
way of seeing. They are data (`src/data/experiments/`, one file per world, with the shared layers in
`src/data/layers.js`), and every stop, challenge and try is part of exactly one. What is not written down is worked
out (`src/engines/experiments.js`): an experiment's state (live, ready, only words, wanted), where it is seen, what
backs it, and its ways on, from what experiments share. Every experiment is a page at `#/read/<id>`; `#/read` holds
all the questions and challenges, by what can be done with them now. The frame has since been rebuilt as one frame in
three modes (§4, #271); the experiments' own frame of the plan's stage 4 (`docs/framework/rebuild.md`) is not built, and
the rest of this document describes the views as they stand.

## 0b. The eleven worlds

Each core question is a world with a page of its own (`#/w/<id>`, `src/v2/worlds.js`), made at the moment it opens from
its document in `content/`, which is the one home of its words. Its visual system sits at the top: live where an
engine draws it (the crowd of copies; the tries), a view of the site where one exists (the dive, the line, the map),
else its sketch. A world is a reading page, not a structure a visitor meets (#305): it opens from a lens whose form at
a level is one of its stops (*Read more* in the lens's card, at `#/w/<id>/at/<level>`) or by name from *Your log*'s
jump; nothing lists the eleven, and `#/w` alone opens the first page.

## 1. The atlas: one home for every thing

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

## 2. The grid, and two moves

The lab is one grid (`src/engines/way.js`, `docs/reviews/structure.md`).

- **Across** runs a chip's life, the loop: **Open → Design → Make → Test → Ship → Use**, and what is learned in use
  opens the next. It starts with what is open, and there are two ways in: a thing someone needs, or a thing that
  has just become possible and is still looking for its use. The community stands at that stage (the Lab, the
  village).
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
**levels**. There are two moves besides the tap, and the *Level* move across the grid of levels (#876, #1008):

| Move | Means | Touch and mouse | Keys |
| --- | --- | --- | --- |
| **In · out** | scale: into the part in view, or up to the level above | scroll, pinch, tap the part, the rail, ↑ top left (on the island it leads to the world around it) | ↓ ↑; Escape goes out |
| **Along** | the chip's life: another stage, keeping your level where that level exists there; on a row of steps, the step before or after | the island's places round the loop; *Next* in a place's card; swipe on the line (the bar held the six steps until #806) | ← → |
| **Level** | the same thing and the part you hold, at another level of the grid (principle, intuition, engineering, exact, ensemble; `docs/ONE-WORLD.md` §4) | the level strip on the thing, wherever a view shows a cell of the grid | [ one level down, ] one up (#1008) |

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

## 3. Six kinds of view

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
the grid's *Ensemble* level (`docs/ONE-WORLD.md` §4): it is opened from the dive at the level you stopped, through a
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

## 4. One frame, three modes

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
drawn to a sourced figure. Every picture of the dive is an idea drawn: the dive is an *Intuition* view (`ONE-WORLD.md` §4, #877), and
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

## 5. Adding something

Four tests for anything new (1 December 2026, #689): it serves a core question; it uses the same objects (your chip
and its lineage, carried from atom to world); it is checked against something (an engine, a real tool or history);
and it is drawn in the one world, not on a separate page.

- **A part:** words `part.<depth>.<id>` and `what.<depth>.<id>` at the depth that is its home; a view that draws it
  adds it to `VIEW_PARTS`.
- **A question:** a stop at its depth (`src/data/weave.js`); every view of that level shows it.
- **A challenge:** `CHALLENGES` with its place and level (`docs/WORLD.md`), and what it names on the main thread: a
  `turn`, a `rung` or a `lens`, or it is listed as a perspective (the kernel test, #851, `docs/LABS.md`).
- **A story:** data in `src/v2/stories.js`, its home in `STORIES`; it drives an existing scene.
- **A place or an island:** give it a stage of the loop (`PLACE_STAGE` in `src/engines/way.js`); along, the Map and the
  cards need nothing else.
- **A view:** only one of the six kinds, wearing the frame. A new kind needs a reason this document can take.
- **Its mark:** a new challenge, level of the dive, lens or machine claim gets its mark of how true it is in
  `src/data/fidelity.js` (a claim, as `fid` beside its status), chosen by the rule in 4b.

## 6. Where it stands

| Piece | State |
| --- | --- |
| Atlas (parts, questions, challenges, stories, the twins of a level) | in place, tested |
| Frame: scene, ornaments, docked story, Look · Do · Ask | `src/v2/frame.js`, worn by every view below the island, in three modes by `src/v2/frame2.js` |
| Map | the island |
| Flight | the data centre (`src/v2/dc3d.js`), a phone (`src/v2/phone3d-flight.js`) and a car (`src/v2/car3d-flight.js`), each with its levels on the rail (`src/v2/glue/flights.js`) |
| Stack | inside a chip, as made (`#/chip/<row>/build`) |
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
