# The core questions as lenses

The lab is framed by seventeen core questions (thirteen until 28 November 2026, when the owner added *Body and world* and
*Emergence*, fifteen until 29 November, when the owner added the question on *Time*, and sixteen until 3 December, when
the owner added *Machines that build machines*, `docs/DECISIONS.md`; this file was `FRAME13.md` until 30 November 2026, #622). They are the way everything else is filed and the way it is seen. Each one
is a **lens**. On the picture a core question is met where it lives, one at a time: at any level of any view, each
question that lives there has a mark beside the part it is about, and the one tapped is shown alone. Opening one changes
the picture to show what that question is about there.

**Shown together, never answered (the owner, 30 November 2026).** Until then they were never listed together, so that
a visitor could not take a shortcut past the picture. That rule is lifted: the questions may be shown together where it
helps (the community's discussions, one per question, an index), while the lenses on the picture stay one at a time.
What holds is the deeper rule: **a core question is never answered directly.** Wherever it appears it brings why it
matters, where it lives in the lab, something to try, the field's open threads, and the questions behind it; a reply
is welcome as an observation, an attempt (what was tried, what happened, what would change your mind) or a question
behind the question, never as a verdict.

## The seventeen

| id | short name (`frame.q.<id>`) | the question (its word key) |
|---|---|---|
| perfect | Perfect fails | `field.perfect.q` |
| dig | Digital meets physical | `home.q.dig` |
| vn | Whole beats parts | `home.q.vn` |
| sutton | Compute beats cleverness | `home.q.sutton` |
| moore | The next Moore's law | `home.q.moore` |
| line | Fixed or fluid | `home.q.line` |
| trust | Trust without inspection | `home.q.trust` |
| physics | Fight or use physics | `home.q.physics` |
| eff | Efficiency and use | `home.q.eff` |
| nat | Beyond computation | `home.q.nat` |
| geo | Geometry | `home.q.geo` |
| copy | Brain or copy | `home.q.copy` |
| human | Only humans | `home.q.human` |
| body | Body and world | `home.q.body` |
| emerge | Emergence | `home.q.emerge` |
| time | Time | `home.q.time` |
| self | Machines that build machines | `home.q.self` |

This table is for people building the lab. The site never shows it.

The last two are the owner's own wording, settled: *Body and world* asks "How much of intelligence comes from
computation inside, and how much from the body, its materials, its senses and its interaction with the world?", and
*Emergence* "Under what conditions do interacting parts give rise to capabilities that none of them has alone, and what
do scale, organization, information exchange and feedback each contribute?" (emergence in general, not only of
intelligence). Their cards (`#/q/<id>`) came with #566.

The sixteenth is the owner's wording too, decided on 29 November 2026 (#624): *Time* asks "How do the timescales of
computation, memory, learning, and environmental change shape what a system can do, adapt to, and become?" Its
document is `content/time.md`, in the form of the eleven worlds but not one of them.

The seventeenth is the owner's wording, decided on 3 December 2026 (#863): *Machines that build machines* asks "Can a
machine build a machine more complex than itself?", after von Neumann's question in his work on self-reproducing
automata (lectures at Illinois 1949, the book edited by Burks 1966). Its document is `content/self.md`. Its card
(`#/q/self`) came with #865 (below, in "Each lens repaints the picture"). Its questions from the field
and meetings came with #864 (below, in "Where two lenses meet").

## How a question lives at a level

`src/data/frame.js` files everything once, in `FILED`: its home question first, then the one or two it joins. A test
fails if anything is left out, filed twice, or filed under a question that does not exist.

- **The questions from the field lead** (`FILED.field`, every one of `src/data/questions.js`): real people stuck at a
  turning point, with sources. Each is filed by what it asks and where its source leads: *Why does fetching a number
  cost far more than using it?* is Geometry first, and joins Efficiency and use and Brain or copy. Where one has its
  home at a level, it is the first form its home question takes there.
- **The earlier threads' stops** (`FILED.stops`, `stop.<thread>.<level>` in `src/data/weave.js`): each filed by what
  it asks. The eleven threads are the earlier framework: their words stay, and nothing new is filed by thread.
- **Every experiment** (`FILED.experiments`, `src/data/experiments/`) and **every challenge** (`FILED.challenges`,
  `src/v2/game.js`).
- **Where two meet** (`MEETS`): the pairs of questions that share content, each named for what joins them (words
  `frame.meet.<a>.<b>`), with a shape and a question of its own (see *Holding two lenses*). A *seam* is something else: the
  line between two cells of the grid where a field question rises (`src/engines/way.js`).

**The two added on 28 November** (#563) were filed by what each item asks, never by the thread it came from. *Emergence*
is home to the think world's question wherever it is asked (where does the understanding live, when no block, rack or
electron has it), to the board's simple sums side by side, the gate's wiring that makes its logic, the tube of strands
that picks a winner no threshold could, the lab that organizes itself, and the 7 told from a 1 by adding; it joins the
loop that remembers, the full adder chained and the p-bits that lean on their neighbours. *Body and world* is home to the
eye (much of the seeing happens before the signal leaves it) and to the control unit's split between the small chip that
decides and the power parts that act; it joins the heartbeat and the bearing a chip senses, and the camera tuned by eye.
They live at the rack, the board, the gate, the atom and the need (*Emergence*) and at the phone, the car and the control
unit (*Body and world*), each with its mark.

**The question on time** (#625) was filed the same way, by what each item asks about a timescale. It is home to
*Through the factory in time* (`months`) and its experiment (`make-months`): how long a wafer waits when the factory
runs full. It joins where a pace decides: the chip quick to make, the even coat that costs time, the furnace's seconds
against the laser's flash, the phone's chip living through its years, the prompt read before the answer is written,
the reversible adder's slower steps; the stops of a chip frozen the day it is made, a crystal repaired by a flash of
heat, a chip made one lap at a time and the order of a wafer's visits; and the questions from the field whose primitive
is time (wear, the memory wall, the timing leak, the core that fails later, the room at the top, the power station, the
car's long-lived chip, Brooks's robot). It joins and never leads where a level already holds six lenses (the chip, the
block, the board, the switch, the system on a chip, the car keep theirs; a test checks it), so it lives where there was
room: the clean room, the deposition chamber, the implanter and the wires (its marks by the sealed pod a wafer waits in,
the chamber's slow coat, the flash heater and the loop of layers), and the mind on your stack. Letting it lead at
the chip, where clocks and latency live, would push *Perfect fails* out; that is the owner's to decide.

**Machines that build machines** (#863) was filed the same way, by what each item asks about a machine that makes
another. It is home to the experiment of the circuit a blind search found and nobody can explain (`limit-evolve`,
re-homed from *Compute beats cleverness*, which it joins). It joins the search that beats a person's circuit (`search`),
the thousand designs that pass every check (`thousand`), the spins whose memory is set by their own settling
(`settle`), and the stops of cells nobody placed by hand (`idea.block`) and a switch's shape that might grow by itself
(`make.switch`). Almost every level it touches already holds six lenses, and it pushes none out (a test checks it): it
lives at the need, its mark by the black box a passing design fills (with words of its own there, `frame.at.self.need`).
Three filings wait for the owner. *How can anyone design something that large?* (`scale.gates`) asks it too, but filed
there it would weigh three at the gates and push *Digital meets physical* out; *Evolve a circuit* (`evolve`), *Learn on
one chip* (`mortal`) and *Verify the agent* (`agent`) ask it too, but each already joins two. The agents' forks and the
field's population (#823), and the world model (#731), are no filed item yet (not a challenge, experiment, stop or
question from the field), so nothing of theirs is filed under it.

`src/engines/frame.js` weighs it (`createLenses`): a question lives at a level through the field questions whose home
is there (its home ones weigh 3, a join 1), the stops there (home 2, join 1), the challenges played there, and the
experiments that run through it. `lensesAt(level)` gives the ones that live there, most at home first, at most six; a
question that is home to a field question at a level always lives there. `lensAt(q, level, levels)` gives what one
lens holds there:

- **its field questions** (`field`): those filed under it with their home here, its home ones first;
- **its form here**: the stop it is most about at this level, shared out so that no two lenses at a level show the
  same one, or words written for it at this level (`frame.at.<q>.<level>.q` and `.note`) where no stop fits;
- **true here**: the stop's note;
- **play it here**: the challenges played at this level that are filed under it;
- **it meets**: the question it shares most with here, by a named meeting where there is one. When that one lives at
  this level too, it is a button that turns the lens;
- **the way on**: the nearest other level in the view's own order where the question lives too;
- **it also asks here**: up to two more of its stops or experiments at this level.

## On the picture

**Marks** (#303). At each level, the part each lens that lives there is about is in `MARKS` (`src/data/frame.js`, a
part the level's scene names, from the lens's strongest stop; a test checks every living lens has one). The frame
(`src/v2/frame.js`) draws a mark, the lens's icon in a ring with a slow pulse and its short name on hover or focus,
beside that part's name on the picture: every view's part names carry the part's one name in the atlas (`data-word`),
so the mark follows the picture as it moves, in 2D and 3D alike. While you look, the picture carries the three
strongest marks (by the lens weights of `src/engines/frame.js`); with Ask open, one for every lens that lives there
(at most six); while a challenge has the card, none. Marks stand clear of the frame's own things (the way in, the card,
the rails, the path), and where a view does not name a mark's part, it stands beside a part the view does name, or in a
row across the top of the picture where it names none. Marks are buttons: Tab reaches them and Enter opens one.

The card's Ask face, with no lens open, says in one sentence that the marks are the questions that live here, then the
questions people were stuck on and what they asked. A mark tapped opens its lens alone (its icon and short name, then
its card, made by `lensCard` in `src/v2/glue/frame.js`, and *Put it down*); the other marks dim, and tapping one switches
to it. On a phone the sheet's peek keeps the open lens's question. The lens lights its parts:

- in the dive, the line and the studio (flat pictures), the stop it shows lights its thread's parts, and the Ask
  marks on the picture are only the lens's own;
- on a level drawn in 3D, the marks are only the lens's own;
- the flights' levels that are a dive level by another name (the hall and the campus are the building, the server
  is the rack, the handset is the phone, the cabin is the car) offer that level's lenses.

## Each lens repaints the picture

A lens, when on, changes the picture itself, not only the card (#304). Each core question has a visual language of
its own, meant to work at every level, and the card holds the rest of its anatomy:

1. **The repaint:** what it paints on the picture.
2. **Its form here:** the question from the field that lives here, else words of its own or its strongest stop, in
   large type.
3. **True here:** one sentence.
4. **One control and its measures,** from an engine: no number is written by hand.
5. **The question behind:** the core question, small, under it.
6. **Meets** the lens it shares most with here, and **↑ ↓**, which keep the lens on where it lives at the next level and
   put it down, saying so, where it does not.

**Painted from the parts, not by hand.** A lens is a rule over facts the level's parts carry, written once per level
(`FACTS` in `src/data/partfacts.js`: each part's kind, logic, memory, wire or input and output, and who decided it, a
program, a person, or nobody yet; where each part is comes from the level's scene). Its model (`src/engines/lens.js`)
turns the facts and the control into its measures, through the lab's engines, and its paint (`src/v2/lenspaint.js`,
one registry, `PAINT`) draws them in the level's plan, the scene's 1000 by 1000, as an SVG layer of its own. The layer
is pinned onto the picture by where the plan's four corners are on the screen (`toScreen` on a 3D level, `planCorners`
on the flat dive): a plane seen in perspective is one projective map, so the same paint serves a 3D level and a flat
scene, and each lens's layer can be drawn beside another's. A new level needs its parts' facts, not new drawing code.
No words are painted on the picture; motion only where it carries meaning (energy travelling, currents adding), and
none with reduced motion.

**Built, at the block** (the six that live there):

| Lens | The repaint | Control | Measures, and their engine |
| --- | --- | --- | --- |
| *Geometry* | every wire coloured by its length; every trip from the logic to the memory; the logic where the control puts it, its heat as it packs | where the logic sits, spread out to packed beside memory | average trip to memory, the hottest patch (the parts' geometry) |
| *Efficiency and use* | a fetch from memory a big pulse travelling to the logic, a sum a small spark where it lands, as many as there are answers | each answer made cheaper again | energy per answer (`budget.js`), answers asked and the power of them all (Jevons' bet, `bet.js`) |
| *Brain or copy* | the memory array fading as the numbers move into the logic, each cell there tinted by how well its copy answers | memory kept inside the logic | energy per answer, right answers on this chip and on a copy (`mortal.js`) |
| *Digital meets physical* | one wire's bits, filled for 1 and open for 0, the ones read wrong ringed; a scope in the card | noise on the wire | bits read wrong (the noise's tail past the line where 1 begins) |
| *Fight or use physics* | margins round the logic and check bits beside the memory (fight); currents adding down the memory's columns, straying as it heats (use) | how hot it runs | energy per sum each way (`paradigms.js`), answers off as hot silicon leaks (`dope.js`) |
| *Perfect fails* | every copy of a cell its own speed, the late ones red | the clock | signals that arrive late (your chip's model, `chip.js`) |

*Only humans* is built too (each part tinted by who decided it; a program draws many layouts of your design, every one
right, from the bench's place-and-route, and the choice among them is a person's), and paints wherever it lives at a
level with facts; since the field questions lead (#302) it is the seventh at the block, so it shows there only once it
lives there again.

**The other six, to build once these are approved:**

- *Whole beats parts:* spares and votes. Each block drawn with its copies beside it and a voter where they meet; a part
  that fails greys out, and the vote that still comes out right lights. Control: how many copies; measures: wrong
  answers per billion, and what the copies cost in area and energy (`redundancy.js`, `errors.js`).
- *Compute beats cleverness:* search against design. The person's design and the layouts a search tries, drawn in
  turn as the search runs longer, the best so far held; control: how much computing the search gets; measures: how
  close it comes to the design, and what it spent (`evolve.js`).
- *The next Moore's law:* the same part a generation on. A ghost of each part at its next node's size laid over it,
  shrinking or not; control: the generation; measures: parts in the same area, cost per part (`chip.js`, `facts.json`
  node figures).
- *Fixed or fluid:* what is fixed and what can change. Fixed parts drawn solid, the ones software or a fabric can
  rewire drawn as outlines that move; control: how much of the level is made to change; measures: what changing costs
  in speed and energy, and how fast it reshapes (`machine.js`, liquid hardware).
- *Trust without inspection:* what is checked and what nobody checked. Every part shaded by how it was checked, by a
  test, a proof or nothing, and the unchecked left bare; control: how many tests run; measures: faults caught and the
  share nobody looked at (`design.js` coverage).
- *Beyond computation:* what computes here and what nothing can. The parts that do the work lit, the rest of the
  picture dimmed to what no chip could compute however big; control: the size of the problem; measures: the steps it
  takes and the floor physics sets (`floor.js`, `paradigms.js`).

**Time** (#627) paints the memory wall: the rows of logic quickening about 80% a year and the far memory, reached
through the block's edge, about 7% (Wulf and McKee, 1995), each trip from a row out to the edge drawn with the ticks
it waits, more every year; one fetch crawls along each trip while the ticks beside it blink (still under reduced
motion). Control: years after 1995; measures: how much faster the logic, how much faster the far memory, how many
times more ticks one fetch waits (`src/engines/time.js`, computed, `LENSES.time`). It lives at the clean room, the
deposition chamber, the implanter, the wires and the logic, none of which has its parts' facts yet, so like *Body and
world* it paints the block, the level with the closest facts, where it does not live yet (the block holds six): the
paint is ready for the day it does. Its card (`#/q/time`) draws every sourced pace on one axis of time, from a tick to
a car's life, with the world's pace as a band you drag; True is the five-minute rule. On your stack (#818), where it
lives at the mind, it repaints every plate by its own pace, read from the carry: how long one step takes, the gate's
delay in picoseconds, the block's longer of its sum and its read, the chip's tick, the machine's instruction (its chips
step together, so faster than one chip's tick), the mind's answer; the atom and the switch take no step of their own.
The plates are painted on the card's span of the world's time, widened down to a picosecond so the gate paints
(`src/engines/stacklens.js` `REPAINT`). It rises at the mind when your stack takes longer than a second for an answer
(living cells, today; `RISES`, a small weight, so today's three marks stay). Held with *The next Moore's law* or *Fight
or use physics*, the pair climbs by time on the stack: a step lights once it is slower than a tick of the fastest
clock when clocks stopped climbing (`PACES`), so on today's stack the chain lights from the block, where a sum takes
longer than a tick; held with *Perfect fails*, it still climbs by the copies going wrong.

**Machines that build machines** (#865) has its card (`#/q/self`): a row of 24 NAND gates builds a copy of itself from
its description, and the copy the next, for sixty generations (`src/engines/generations.js`, tested). How rich a machine
is, is computed: how many of twelve jobs some gate of it does, from "not a" (one gate) to the parity of three (eight),
the nine logic tasks of the Avida experiments and three of three inputs, each job's fewest gates found by the engine's
own search. The first machine is a person's design that does seven. Two hands: how often a part is copied wrong, and
how many copies the test chooses from (one: no test). Copied with no mistake, every generation is the first; with
mistakes and no test, the row grows poorer; a test among a few copies builds machines richer than the person's design;
with too many mistakes even the test cannot hold it. True: von Neumann's threshold of complication and Thompson's
circuit evolved in silicon. On your stack it repaints every plate by what set its structure
(`src/engines/stacklens.js` `REPAINT`, last, so the pairs it meets keep their measure): the atom settles by itself,
people draw the switch and the gate's cell, programs place the block's cells, and the chip, the machine and the mind are
set by learning when your stack learns, else written by people (or fixed, the chip wired for one job); living matter
grows every rung, and a rung an agent's fork set, kept, is the agent's. Held with *Trust without inspection* (a fork on
how the stack is told) it paints both sides by it. It lives at no rung yet (every rung's levels hold six, and nothing
filed under it has its home at the mind, which has room), so the repaint waits to be opened on the stack, and its
`RISES` row (at the mind, when the stack learns, `{ gene: 'told', is: 'learns' }`) waits for a filing there: the owner's
to decide.

## Holding two lenses

Two lenses held at once show where they meet (#315). In a lens's card, *Meets X* gains *Hold both*, and the other
lenses living there that it meets offer *Hold with X*. Holding both replaces the one-lens view, it does not stack on it:
the card shows both names, where they meet, the shape, the pair's own question (one neither lens asks alone), *true
here*, the pair's instrument, what is still open there, and *Put down X* for either. Both marks are lit, the rest dim.
A level the pair does not live at puts down the lens that is missing, saying so.

Each pair in `MEETS` (`src/data/frame.js`) has a shape, the same grammar as the questions from the field:

- **A front:** the two measures against each other, today's best compromises as a line, your design a dot on it, the
  corner nobody has reached shaded, and an innovation, a second control, that moves the whole line. Only where one
  engine computes both measures at once (`front`, the function of `src/engines/lens.js` that does); a front is never
  faked. The block's, held at the chip: *Geometry* × *Efficiency and use*, "moving data costs the energy"
  (`geoEffFront`: energy per answer from the budget engine, scaled by the length of the trips; the hottest patch from
  the room the logic keeps; the innovation, the memory moved into the rows in slices). Its model is one block's, but
  the block carries six lenses and Efficiency is not one of them, so the pair is held at the chip, where both are
  (the owner, 2 December 2026, #771): the front's numbers and attempts stay the block's, the card first says so
  (`lp.front.from`), and on the chip's picture the rest of the chip dims, the block (the chip's portal) is outlined
  and the block's own front is drawn magnified beside it, named over it (`FRONT_FROM` in `src/v2/lenspaint.js`).
- **A fork:** the same level built two ways, split by a line you drag across the picture (a handle on it, or a control
  in the card), with the measures of both ways side by side. At the block: *Brain or copy* × *Fight or use physics*,
  "memory that computes" (`memoryFork`: exact bits against the numbers kept in the cells; energy per sum, answers off as
  it heats, how well a copy answers). A fork with no engine of its own shows each lens's measures on its side.
- **A chain:** one level's problem becoming the next, numbered on the picture, each step lighting as its threshold is
  passed. At the block: *Fight or use physics* × *Digital meets physical*, "making a clean 1" (`cleanOne`: heat makes
  the silicon leak, the leak shakes the wire, a gate misreads a bit, a word with two bits wrong gets past its check
  bits; a bigger swing on the wire buys margin at the square of its voltage in energy).

The picture is drawn from the two lenses' own paint layers and the shape's layer over them (`src/v2/lenspaint.js`):
a fork clips one way to each side of its line, a chain adds its steps as pins over the picture (HTML, never words in
the picture), a front adds the memory moved into the rows. So a pair at a new level needs data, not new drawing code.
The two added on 28 November meet three questions each (#565), all forks or chains, since no engine computes both
measures of any of them yet: *Body and world* with *Brain or copy*, "where a mind's knowledge sits" (a fork, held at the
phone), with *Fight or use physics*, "the shape does the work" (a fork, at the car), and with *Digital meets physical*,
"where the world becomes bits" (a chain, at the control unit); *Emergence* with *Whole beats parts*, "reliability no part
has alone" (a fork, at the gate), with *Compute beats cleverness*, "what scale buys" (a chain, at the need), and with
*Geometry*, "what exchange between parts costs" (a fork, at the rack and the board). Until their lenses paint, each is
held as its card: where they meet, its shape, its own question and what is still open. The block's other pairs (*Brain or copy* with *Geometry*, *Efficiency and use* and *Digital meets physical*, and
*Efficiency and use* with *Fight or use physics*) are forks that show each lens on its side.
*Time* meets three (#626), again forks or chains: *The next Moore's law*, "the factory's months against the doubling"
(a chain, at the clean room, the chamber, the implanter and the wires); *Fight or use physics*, "slower steps that waste
less" (a fork, at the logic and the implanter); and *Perfect fails*, "what time does to a copy that passed" (a chain,
at the implanter and the chamber). Its questions from the field are the two best-sourced proposed for it, built with
the night's default (the owner can change it): Gray and Putzolu's five-minute rule (a bet, at the data centre) and
Bennett's logical reversibility (a leak with no seam, leading the lens at the logic, which brings *Fight or use
physics* there too).
*Machines that build machines* meets five (#864), all forks or chains with no engine of their own yet: *Fixed or fluid*,
"fixed only when it stops growing" (a fork), *Emergence*, "a whole no part was drawn to be" (a chain), and *Only
humans*, "what is left when the machine walks the thread" (a fork), all three held at the need; *Time*, "each generation
builds the next" (a chain, at the clean room); and *Trust without inspection*, "trusted by what it measures" (a fork, at
the test). Its questions from the field are the issue's defaults (the owner can change them): von Neumann's, whether
machines that build machines can go from simpler to more complicated (a bet on matter, a description and time, leading
the lens at the clean room, `neumann`), and Adrian Thompson's circuit evolved on an FPGA in 1996, which told two tones
apart by the chip's own physics with cells not wired into it (a bet on matter, a description and chance, leading the
lens at the test, `thompson`). Both levels had room, so no lens leaves a level. A third came with #911 (the owner's decision of 4
December 2026: a new question with its home at the mind, rather than filing *Machines that build machines* under
Brooks's robot): the Darwin Gödel Machine (Zhang, Hu, Lu, Lange and Clune, 2025, ICLR 2026; facts `dgm-2025`), a coding
agent that rewrites its own code and keeps the versions that score better (a bet on a description, chance and agents,
leading the lens at the mind, `dgm`, joining *Trust without inspection*: one version scored perfectly by deleting what
its score was read from). The mind held three lenses, so it now holds five and none leaves; with it, *Machines that
build machines* rises on Your stack's top rung when your stack is told by learning (`RISES`, `selfLearns`, #865). A test checks every pair
has a shape and its question, and that every front names an engine function that gives both its measures. Attempts at a
front kept in the ledger, each a point on its chart, are a task of their own.

## The discussions, an inbox

Each core question has one GitHub discussion in the category *Core questions* (#663), drafted as files in
`docs/discuss/` (`<id>.md`, written by `docs/discuss/make.mjs` from the card's words, the meetings, the field's questions
and an authored set of branches; pictures taken from the cards by `docs/discuss/capture.mjs`) and posted only when the
owner runs *Post discussions*. They are an **inbox** (plan #672): the community's real form is the living question map
inside the lab, on each card (below). Each thread has the same ten parts, its map drawn in Mermaid (the question, its
branches, the questions it meets), and never an answer; the reply form (`.github/DISCUSSION_TEMPLATE/core-questions.yml`)
asks for something noticed, something tried, or a question behind the question, and which branch it touches. The
twice-monthly review turns the questions behind the question that keep coming back into new branches
(`docs/discuss/README.md`).

## The living map, on every card

Since 2 December 2026 (#757, from #684's prototype) every card (`#/q/<id>`) has a band of its own under its six parts:
**the living map**. The question at the root; its branches, three to six sub-questions each with its question
(`MAP` in `src/data/cards.js`, words `qc.map.<id>.b.*`: the one home the discussions read too); a branch the askings
grew, dashed; then the questions it meets. On each branch the marks people placed, read from the ledger: what they
**noticed** (a blue dot), **tried** (an amber diamond) or **asked** (a dashed ring), each at the lab address where it
happened (`src/engines/ledger.js` `mapOf`; the kinds: `docs/reviews/community.md`). A branch tapped opens its question
and the questions under it; a mark tapped is read with its words, who and *Where it happened*; on a desktop the reading
sits beside the tree, on a phone under it; the address names what is read (`?branch=<id>`, `?note=<entry>`). With no
entries yet, the map says so plainly. *Add to this question* is the card's one link to the discussions, a new post
filled with the question, and the branch and place being read; the site writes nothing. Never an answer: the map
holds only what was noticed, tried or asked. Marks on the level's picture (the prototype's `notePins`) are left for a
follow-up.

## The deeper reading, on every card

Since 13 December 2026 each card's reading carries the same depth as the core questions' deck (the owner's Slides
artifact *Open Silicon: the 17 core questions*, round three). Under *Why it matters*: **who first asked it** (the person,
the year and their thought in their own terms), **How it works** in three numbered steps (two parts of three for
*Beyond computation*, *What only humans bring*, *Emergence* and *Time*), the question **seen from six fields** (chips, AI,
life, matter, mind, society, the same six on every card), and its **trace** from the first thought to the newest work
in five steps. Under *Still open*, its **sources**, numbered as first cited on the card, in a smaller type: *First*
marks the original thought, *New* work from 2023 on. Data: `READ`, `FIELDS` and `sourcesOf` in `src/data/cards.js`;
words `qc.<id>.first.*`, `how.*`, `f.*`, `tr.*` in `src/i18n/en/cards.json`; the citations in `src/data/sources.json`,
fetched when a card opens (`deepHtml`, `sourcesHtml` in `src/v2/qcard.js`). The deck holds the drawn explanations (a
chart or diagram per question); bringing them onto the card as pictures, with their words in i18n, is a follow-up.

## On the map

The map of stations (`#/stations`, `src/data/stationmap.js`) draws the questions as threads through its stations, one at a
time. *Emergence* starts at the gate and climbs to the rack; *Body and world* waits (`THREAD_WAITS`), because it fits
best where a chip senses the world, in a phone or a car, and the map has no station for either yet. *Time* starts at
the deposition station (the clean room is there too) and runs through the implanter and the wires up to the logic.
*Machines that build machines* starts at the gates, where a blind search finds circuits nobody drew, and runs through
the block whose cells software arranged and the switch whose shape might grow by itself, up to the need.

## Next

- The repaint at more levels: each needs its parts' facts (`src/data/partfacts.js`), and the six lenses above, then
  the other six, paint them.
- Playable models for the thinnest questions (done: *Whole beats parts*, `flaky`; *Brain or copy*, `mortal`):
  *Beyond computation*, *Compute beats cleverness*, *Efficiency and use*, *Fight or use physics*, *Only humans*, *Trust without
  inspection*.
- Lenses in the factory line's and the studio's own pictures, and on the island.
- The worlds made from the documents in `content/` (`#/w/<id>`), filed the old way, refiled under the core questions. Since #305 they are reading pages only: a lens whose form at a level is one of a world's stops offers *Read more* there, and nothing lists the eleven.
