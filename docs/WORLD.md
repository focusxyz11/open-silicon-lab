# The chip world: the island

What the island holds: the loop road and its places, every place's inside, the islands across the sea, what calls
standing in the world, how it grows, and how to add to it. The first page is Hold (`docs/HOLD.md`); the island is the
place you dive into after it. The island and Hold are ways in, outside the grid of levels × parts (the owner,
3 December 2026). The rules the island keeps with every view (the moves, the frame and its one card, the bar, the Map
and the footer, no cuts, one look) are in `docs/SYSTEM.md`; this document says only what the island holds.

> **The main thread is not the loop** (8 December 2026, #807 closed). The lab's main thread is the seven turns read
> from your machine (`docs/SYSTEM.md` §5), drawn on the bar (#852). A chip's life is its three faces, *as designed*,
> *as made*, *as used* (the axis along; `docs/DECISIONS.md`, 8 December 2026). The loop below is the island's road
> and the stages its places stand for, not the order of exploring.

## The loop road: a chip's life on the island

A chip is the brain of almost anything, so the lab does not draw everything a chip goes into. It follows one
chip round the loop every chip goes round (`docs/SYSTEM.md` §2, `src/engines/way.js`):

**Open → Design → Make → Test → Ship → Use**, and what is learned in use opens the next.

It starts with what is open, and there are two ways in. *Someone needs it:* the pieces of the shared computer
nobody has built. *It has become possible:* a new way to compute that is still looking for what it is best at.
Much of chip history ran the second way, so the stage is not called a need. The community stands here, at the
Lab, and the Lab's card shows both ways in.

The loop is on the island as a ring road, with your chip standing at the stage you are looking at, and across the
Map as its six columns. It was also in the bar on every screen until 3 December 2026, when the owner took the six
steps off it (#806; that bar is kept on `claude/before-bar-2026-12`); on 8 December the owner closed #807: the
chip's life is its three faces and the order is the main thread (see the note above).
*Along* stays as it was (`src/engines/way.js`): ← → in a view of levels moves you round the loop, keeping your level. Each stage has a
place: Open at the Lab (and the village), Design at the studio, Make at the factory (the crystal is the first
part of making), Test at the test house, Ship at the port, Use at the data centre. Every place's card offers
*Next*, the next place round the loop, so the road can be followed from anywhere and left at any tap. Where a
chip goes after the port (a phone, a car, a data centre) is a challenge at Ship, because what it must survive
depends on where it lives. The five steps after Open keep a tick each when their challenges are done; Open has
none, because it is never finished.

## Every place has an inside: where the earlier site lives

The island is the top row of the grid: moving along the loop, a chip's life. Going into a place is going
down its column: its steps and levels. So every page of the earlier site (retired; a world and a depth) has an address
on the island, a place and a level (`src/data/places.js`):

| Place | Levels |
| --- | --- |
| Design studio | The job → Describe → Check → Gates → Layout → Masks |
| Sand to crystal | Crystal → Wafers |
| The factory | Clean → Deposit → Print → Etch → Implant → Wires, and inside a machine: Machine → Wafer → Chip |
| Test house | Test |
| The port | Package → Out |
| Data centre | Building → Rack → Board → Chip → Block → Gate → Switch → Atom |
| Phone island | Phone → Board → Chip → Block → Gate → Switch → Atom |
| Car island | Car → Control unit → Chip → Block → Gate → Switch → Atom |

The block, gate, switch and atom are in every chip, so every dive ends in them. Every question (a stop,
`thread.depth`) lives at its depth, so at its place: the Ask door lists them level by level, and nothing is
picked by hand. Every challenge happens at a place and a level (`place`, `at`). A level opens its page in the
current site until it is redrawn here (the data centre's first levels already fly in 3D: `FLOWN`), and every page
of the current site has a "Chip world" link back to its place.

## The studio and the factory: one story, joined by the masks

The design line ends in masks; the factory's Print uses them. When a design passes its check, the challenge goes
on down the line: its gates, its layout, its masks, then what the factory does to it (a lap round the line for
each mask, and one speck of dust that leaves a wire stuck, in a copy that looks exactly like the others). For your full adder it is the very fault you
hunt at the test house, where the four copies are of your own design once you have won it (`spotCode`). On the island, the studio is a campus at the start of the loop, and its mask
house sends the first masks you make down the road to the factory, on a truck.

## Every place has one card

Whatever you tap on the island opens the same card as in every view (`docs/SYSTEM.md` §7). On the island, **Look**
says in one line what the place is, with the two moves from here: *Go inside* (tap the place again to go in) and
*Next* round the loop. Then the place's insides: its **steps**, where they follow each other in time (drawn with
arrows), and its **levels**, where one is inside the next, each with how many questions wait there and a dot where a
challenge waits; then any other way in (the supply map at the port). **Do** holds the challenges met at the place
itself (the board's `fed`, the power island's bet) and the open things of the ledger that sit there; **Ask** holds
the questions that stop here, what people and agents asked, its debates, and at the Lab the new ways to compute,
first.

There is no menu. *Your log* (`#/log`) keeps the questions you met, what you did, the challenges by step, and a
jump to anything by name; the Lab's inside (`#/build`, in the Lab's own card) goes from the shared computer to a piece of it to the
designs for that piece, with the record, who is here and who makes what beside it; the world around
the island (the islands across the sea, the supply map) is the way out from it, ↑ on the island.

## The islands across the sea

The world around the island is many islands, each one kind of place a chip depends on, in an arc beyond the north
shore so you see them on the horizon: the phone makers' town and the car works (where chips are used), the machine
makers and the materials works (where what a factory needs comes from), the power island (where a data centre's
electricity comes from), and the sandbank (what is not here yet). What joins them is drawn and moving: lanes on the
sea with a ship of its own kind on each (container ship, car carrier, heavy-lift ship with a machine in crates, gas
carrier), a power cable from the wind and the sun to the data centre and a data cable from the Lab's open port, each
a line of moving light under the water, and a plane, since finished chips are small and dear and mostly fly. Sand,
gases and machines come ashore at a jetty by the quarry; everything else at the port. Going closer at the machine or the materials island
follows what they make across the world map, and going out of it comes back to that island.

## The world, and the layer above it (9 December 2026, #1267, #1269)

The island is explored like a 3D game: one continuous world, never broken abruptly into a completely different view
(the owner's standard, `CLAUDE.md`, "Designed like a game"). **The world shows real looks only:** the places, the
roads, the sea and the islands across it, what moves on them (trucks, ships, the plane, the figures walking), and
what has grown (the Lab's built floors, the workshops of the designs kept in the ledger, a lab's growths). **The
concept level never stands in it.** What there is to do and to ask is the layer above, designed in the scene's own
style: a place's card (its *Look*, *Do* and *Ask*), the Lab's card, the bar's *Break it* (⚑), the minimap.

Until 9 December 2026 what called stood on the ground by each door: a board of questions, a standing bench (a desk
with a screen) for every challenge, a lantern for each asked question, a striped barrier for each report, stakes on
the sandbank, outlines of the Lab's floors not built, the village's plots and lamps, and counts on the names. That
mixed the concept level into the world, and is gone (`CONCEPT_IN_WORLD` in `src/v2/map3d.js`; the earlier world is
on the branch `claude/before-island-game-2026-12`). Everything it offered is still in the layer above: a place's
challenges under *Do*, its questions under *Ask*, the staked questions in the idea island's card, asked questions
and reports in the Lab's card and in *Break it*.

**The world stays under the layer.** A thing's levels (`#/level/...`), Your stack and parts acting together are
drawn over the island on a wide screen, the camera flown to the thing's place (the factory for the fab's levels,
the data centre for the rest), seen through the glass of the view (`V.underWorld` in `src/v2/shell.js`,
`body.underworld` in `src/styles/base.css`). It is the world you came from: a link opened cold to a level does not
build the island just to stand behind it. On a phone they stay whole on their own (`docs/PHONE.md`). Still to do
(the audit, #1268): the dive, the studio, the line and the flights are their own scenes, reached by a zoom of the
page rather than the island's camera.

What is open pulls, and the island shows where. The pull is read from the traces alone (src/engines/ledger.js,
`frontier`): a piece whose designs were all broken calls loudest, a question nobody has worked on calls louder than
one with work under it, and so on. Figures set out from the Lab for each open thing, more of them the louder it
calls, stay there a while and come back. People walk the roads; agents (AI) fly straight over from the open port
where they dock. They come in the shares the record shows of who has made what (the lab's own examples left out), so
an island whose record is all agents shows only drones until people add to it. They are the pull made visible, never
anyone in particular, and the place where something waits is the place they gather.

## The world is the interface: lenses and your chip carried

The card beside the picture was the problem: words in a window, a few questions in a list, the picture to look at.
On the island it gave way to the one card (`docs/SYSTEM.md` §7) and to two things learned from games rather than
from documents.

- **Lenses.** The same island seen for one thing at a time: heat, flow, failure, time. The world drains to grey and
  what the lens is about rises out of it, a column of light over each place as tall as that place has of it (relative,
  never a figure without a source). Each lens says in one line what it shows and opens onto the question it belongs
  to, one at a time; seen through a lens, a place's card offers that question where it is asked there; while the card is a
  caption the lens bar stands as a row under the way out, clear of it. What if?
  lends the island its own lens while it is open and gives yours back when it closes; the lens bar always shows the
  lens that is on, and what grows while a lens is on drains with the rest.
- **Carry your chip.** Your chip on the island can be picked up (or the pin with its name pressed, by mouse or by
  finger) and carried to any place. The place reacts: the chip goes in, and its card says what that place would do
  with it, with the way to try it. The pin tapped without moving opens its place, like any other name; a touch the
  browser cancels carries nothing.

## Change it in place

Your chip's settings are dials at the places that decide them: its clock and its size at the studio, its switch
generation and how full the factory runs at the factory, where its memory sits and how often each number is reused at
the data centre (src/engines/chip.js, the same model every challenge uses). Turning one is seen where it shows: the
camera pulls back, a light travels from the place you changed to the places it reaches and rings out there, the lens
that shows it comes on (a faster clock: failure, so the test house's column rises; a fuller factory: time, and the
trucks round the loop slow down), and the numbers that moved are said in one line beside the dial.

## The island grows

Nothing on the island is decoration that never changes. Two things make it grow:

- **What you finish.** Every challenge names what it grows (`grows` in `CHALLENGES`, drawn by `GROWERS` in
  `src/v2/map3d.js`): a screen at the studio, trucks on the loop, a probe tower, a ship to phone island, solar
  panels at the data centre. It grows in, with sparkles, and a note says what appeared. Your progress stays in
  your browser (`osl-world-v1`).
- **What the community builds.** The shared computer at the Lab (`src/data/build.js`) rises one floor for every
  piece of the plan: built pieces are solid, a piece you have designed glows, open pieces are wireframes,
  pieces that need an engine first are red outlines. In the makers' village every community design is a house
  (coloured by who wrote it: person, AI, both, or an example), every open job an empty plot with a sign anyone
  can take, and every missing engine a sign of its own. AI agents arrive as boats at the Lab's dock, through the
  open port (`scripts/mcp.mjs`). When a design is merged into the plan, its house appears for everyone.

Phones and cars are islands of their own across the sea, reached from the Ecosystem or by shipping your chip
there. A sandbank waits for what the world does not have yet: propose a place, a challenge or a question.

## How to add something

All of it is data in `src/v2/game.js`, drawn by the island and the pages; words in `src/i18n/en/`.

- **A challenge:** add it to `CHALLENGES` with its step, its place and level, its kind (`design`, `chip`, `life`, `spot`), what it
  checks (`p`, `goal` or `mission`) and what it grows. Give the growth a grower in `GROWERS` and a spot in
  `GROW_SPOT` (`src/v2/map3d.js`), and words: `game.ch.<id>.t` (not for designs), `.goal`, `.why`, and
  `grow.<growth>`. `tests/game.test.mjs` checks that it starts unmet, can be won, and is drawn and named.
  A new kind of check is a new engine, never a separate tool.
- **A question at a place:** add a stop at a depth of that place (`src/data/weave.js`); it appears there by itself. The one glowing above a place is its `BEACON`.
- **A level:** a new depth of the earlier site's worlds becomes a level of the place `src/data/places.js` gives
  it (the test fails if a depth has no place). Another way in besides the levels goes in `LOOK[place]` with words
  `look.<id>.t` and `.d`.
- **A piece of the shared computer:** add a need to `src/data/build.js`. If a design engine can check it, it
  becomes an open job (a plot in the village, a card at the Lab and on the Challenges page); if not, writing the
  engine is the job.
- **A new place or island:** add it to `PLACES` in `game.js` and `map3d.js` with words `map.<id>.t`, `.d` and
  `.kind`. Draw it only if it can be drawn well.

## The ways in beside the island: the blueprint and the stations

The blueprint the first page replaced, the whole ecosystem as one wheel, translated into Chinese, French and Spanish,
is at `#/blueprint` (`src/v2/blueprint.js`); the map of stations, with toys and the first things to try, is at
`#/stations` (`src/v2/stations.js`); the island (`#/island`) is one way in from all of them. Both fit no cell of the
grid (`docs/reviews/grid-audit-2026-12.md`, where the owner may decide what becomes of them). The bar, the Map and
the footer that every page shares are in `docs/SYSTEM.md` §7 (*The bar, the Map and the footer, in full*); the first
page is in [HOLD.md](HOLD.md).
