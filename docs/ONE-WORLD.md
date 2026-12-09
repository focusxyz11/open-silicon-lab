# One world: one state, one language, one thread

How Hold, the dive, the stack, the island, the studio, the fab and the question cards become one scientific world
instead of separate pages that share a look. This document is three things: the world state every view shares, the
design system that says how a picture explains, and the main thread. Read it with `docs/SYSTEM.md`. Where the two
disagree, this document is the newer.

Status: discussed with the owner on 28 November 2026 and reviewed by Claude Fable 5.2. The owner kept the suggested
answers to the four decisions on the board *Open Silicon Lab · One world, one interaction language* (in the Open
Silicon Lab artifacts folder). Its test is the prototype *One square, one wreck* (`docs/prototypes/one-world/`). The
build is nine tasks, #571 to #579, planned for one night (28 to 29 November), with the test run beside it (§7).

## The problem

The owner's diagnosis: the lab was designed and coded view by view, with no system at the start. Immersion comes from
continuity of objects, states and interactions more than from elaborate animation. So a move should keep the object,
the design state, the scale and the question whenever it can.

The code shows the same thing. *Where you are* is said five ways, each added when its view was built: the loop's stages
in the bar, places on the island, faces on the stack, steps in the studio and on the line, and years on Hold.
`docs/WAYS-IN.md` measures the cost: the same *Design* button lands on five kinds of place, depending on where you stand.
The documents also name three spines: the loop (`WORLD.md`), the path (`PATH.md`) and the core questions (thirteen until 28 November, fifteen until 30 November, sixteen until 3 December, seventeen since).

Most parts of a system already exist: one record of your chip (`CHIP.md`), *along keeps the level*, the four marks of
how true (`SYSTEM.md` §4b), the lenses (`QUESTIONS.md`), the carry and its conditions (`PATH.md`, `RISES`). What was
missing is one idea of where you are that every view shares, and one rule for how a picture says what it is, why it
behaves and how sure we are.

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

## 3. One interaction language

Seven moves, the same in every view, each bound to things on the picture rather than to buttons beside it. The seventh,
*Level*, was approved by the owner on 3 December 2026 (§4, *Levels*); its form was settled with the recommended option
and built on 7 December 2026 (#876): the level strip on the thing.

| Move | What it does | Mouse and touch | Keys |
| --- | --- | --- | --- |
| **Tap** | picks the thing; the camera frames it | tap, click | Tab, Enter |
| **In · out** | how close | scroll, pinch | ↓ ↑, Escape goes out |
| **Along** | the chip's life, keeping the thing and its rung | the strip under the picture | ← → |
| **Set** | a dial on the thing itself; your setting stays, and enters your record | drag the dial | arrow keys on the dial |
| **Hold** | carries: picks up your chip or a question so it comes with you into the next move | press and hold | Space |
| **Ask** | picks up a question by its mark; the world drains to grey and what it asks about rises | tap the mark | Enter on the mark |
| **Level** | the same thing at another level: principle, intuition, engineering, exact, ensemble (§4); keeps the thing, its rung, the part you are looking at (its looks, concept, mechanism or model) and the question you hold | the level strip on the thing (§4, *The Level move, built*) | [ one level down, ] one up (#1008); Tab to the strip, Enter; the strip also stands on parts acting together (Ensemble lit, #1033) |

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
- **One mark per thing.** A view's mark of how true (`SYSTEM.md` §4b) describes its picture, not its strongest
  overlay: the same gate cannot be *Computed* in the dive and *Idea drawn* in Your stack.

**Where the grid stands** (`docs/reviews/thread-audit-2026-12.md`, *The views checked against the grid*): of 30
cells, six things by five levels, 12 have a view with one goal, 9 a view that mixes goals or covers part of the cell,
9 none. *Intuition* and *Engineering* are full; *Exact* and *Principle* are thin. The transistor's row comes first
(#876), then the factory's (#895). The grid as data (#980): `src/data/levels.js` (each cell an address, or null where
none), the *Level* move and `climb` in `src/engines/levels.js`.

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
up again on the way back). Its language and its levels: `docs/TOGETHER.md`, `docs/SYSTEM.md` §3. The grid's rows for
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
  the test). It says plainly what it cannot claim (a bay's floor plan, its tools' sizes, the overhead track) and stays
  waiting for the look of someone who works in a fab. *Real numbers*.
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

**Still open:** whether *Ensemble* is a level or a switch every level has (spread and wear can be shown at *Intuition*
as well as at *Exact*); re-assigning the channels the styles collide with (material is the life stage, grain is how
sure); the names.

**Five ways mixing happens**, each a bug wherever it is found: a **precision leak** (a model shows digits it cannot
back; #877); an **exaggeration leak** (an *Intuition* picture or an analogy feeds a result; #878); **purpose stacking**
(one view tries to serve two goals, as the fab does); **time collapse** (one simulated history drawn as what will
happen); **maturity blur** (a claim drawn like a measurement; #706).

**The model horizon.** Where an engine stops, the picture visibly changes level at a line. Today it lies between the
switch (computed by the switch engine) and the gate (the path model, an idea drawn). Diving below the switch, or forking
to a new carrier, you cross it and see it.

**Levels of simulation.** The four marks stay: idea drawn, real numbers, computed, checked (`SYSTEM.md` §4b). The pill
on a picture shows the weakest element its lesson rests on. Grain shows the same levels on every element inside the
picture. The Map can be tinted by level: a map of where the lab computes and where it only draws. Its gaps are honest,
and they are open jobs for the community (an engine to write). The rule for choosing a level stays: a model is as true
as the surprise its question needs.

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
judgment no test settles, while AI computes and tests. The first two are told (the fifty years stay a story to watch,
#755); the five after are played on the four walls and the field.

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

## 6. What changes, and what stays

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

## 7. The test, and the build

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

**The build, in one night** (the owner, 28 November: the test runs beside it, not before), one task issue each, in
three waves:

| Wave | Tasks |
| --- | --- |
| 1 | #573 the stage as a material → #574 grain and the model horizon → #575 the heartbeat and the spine; #572 the engines take their guesses as parameters → #577 the ghost run (`THREAD`) |
| 2 | #571 `focus` in the address, every route declared → #578 the Map as the world pulled back; #576 what moved most |
| 3 | #579 *hold* means carry: Hold's square carried into the stack, which takes `focus` |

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

## Open

- **Lit and yours share the lab's blue.** In the prototype, what is lit in use and the dial you set are both blue. One of
  them needs another way to show (light and motion for lit, perhaps).
- **The phone.** The prototype on a phone is the desktop made small, not a phone design.
- **Sound.** Whether the beat is on by default once a visitor has pressed anything.
- **Which lenses may borrow which channels**, written down as a table.
