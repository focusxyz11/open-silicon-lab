# Parts acting together

A note so the prototypes (#802, #803), the decision (#804) and later work share one frame. Status: **decided by the owner on 3 December 2026 (#804, option 1): parts acting together is the third core visual system, the *Ensemble* level of the grid; its first two levels, the block and the atom, are built (#849, 7 December 2026), the gate (#1021) and the switch (#1022) the same night; the chip (#1057, its view #1061) and, above the dive, the machine (#1082, its view #1062) on 8 December; above the machine, the mind (engine #1083, view #1063) and the world (engine #1084, view #1064) the same night: every rung of Your stack, and the world above it, now has its level.** The shared engine is `together.js` (#801).

## The owner's framing (2 December 2026)

The agent-based model is there to **connect the lab's resources and processes**. The key is the move from **traditional** to **AI-native and physics-native**: AI does optimization and simple tasks very well, and the challenge is how to **reorganize and redefine**. Industry-level ideas (markets, firms, supply chains) were set aside as not covering what is expected; the work goes back to the core questions. This moves the idea of #689 and #731 from "the world above the stack" to parts acting together at every level.

## The proposal (#804, decided: option 1)

A traditional computer keeps its parts apart; a native one lets parts act together, and capabilities emerge.

| Level | Agents | What emerges |
|---|---|---|
| Atom | coupled spins | a settled state |
| Switch | p-bits sampling from noise | a computed answer |
| Gate | cells with local rules | a pattern |
| Block | gates that vote | an answer no gate has |
| Chip | cores, spiking neurons | throughput, a spike code |
| Machine | thousands of chips | a service that routes round failure |
| Mind | neurons, AI agents | behaviour no part has |
| World | people, firms, agents (#731) | which kind of computer wins |

Options in #804: (1) a third core visual system, beside the dive (scale) and Your stack (composition), showing what parts do together over time; (2) a lens at each level, each a lab sharing `together.js`; (3) only the world (#731). The owner chose (1) on 3 December 2026, after looking at #802 and #803.

## The four dials

From the *Emergence* question, the same at every level: **scale, organization, information exchange, feedback.**

## The rules every level keeps

- The four tests of #689: it serves a core question, uses the same objects, is checked against something (an engine, a real tool or history), and is drawn in the one world.
- One shared engine (`together.js`, #801).
- Agents are seeded and rule-based; people and AI agents act on the model from outside.
- Checked against **several patterns, not one** (pattern-oriented modelling).
- A fan of histories says *how often*, never *what will happen*.

## The research behind it

- Grimm et al., 2005, "Pattern-oriented modeling of agent-based complex systems: lessons from ecology", *Science* 310: [doi:10.1126/science.1116681](https://doi.org/10.1126/science.1116681). Check against several patterns.
- Malerba, Nelson, Orsenigo and Winter, 1999, "History-friendly models of industry evolution: the computer industry", *Industrial and Corporate Change*. Models of the computer industry checked against its history.
- Arthur and Polak, 2006, "The evolution of technology within a simple computer model", *Complexity*. Technology grown from NAND circuits by combination.
- Hooker, 2020, "The hardware lottery": [arXiv:2009.06489](https://arxiv.org/abs/2009.06489). Ideas win by fitting the hardware at hand.
- Larooij and Törnberg, 2025, on validation as the central challenge of generative (LLM-driven) agent models. Author, year and subject only; the title is to be checked before it is linked.

## The block: gates that vote (#802)

`src/engines/vote.js` (tests `tests/vote.test.mjs`): a chain of 50 noisy gates, each copied into a bundle restored by noisy majority voters (von Neumann 1956), the four dials as copies, wiring, inputs per voter and restoring rows. It shows von Neumann's threshold: in the model, three-input voters with one restoring row stop saving the chain at a part error of about 0.09 (0.085 found by the fan with 99 copies, 0.092 for a bundle too large to count); as the rows grow it rises toward 1/6, the threshold of noisy three-input majority voting (Hajek and Weller 1991). The picture waits on the branch `claude/proto-802` (`docs/prototypes/802/` there).

## The view (#849, built 7 December 2026)

`#/together/<level>` (`src/v2/together/view.js`, its models read in one way by `src/v2/together/model.js`, the levels'
data `src/data/together.js`, its words the `together` area, `tg.*`, its styles `src/styles/together.css`; tests
`tests/together-view.test.mjs`). It is the grid's *Ensemble* level (`docs/ONE-WORLD.md` §4): opened from the dive at
the block or the atom by a door over the picture (`src/v2/together/portal.js`, mounted by the frame), it shows the same
level with many of its parts acting together over time, and leads back to the dive at that level and to the level's
lab, which stays its challenge.

One picture language, the same at both levels (2.5D, flat on purpose; every label HTML):
- **The parts**: a grid of agents at the moment you pick, each **in line** with the whole's right answer (ink) or not
  (warm): a line carrying the right bit, a spin agreeing with the stored pattern. One part in the middle is ringed,
  with lines to the parts it listens to: its local rule, drawn (a voter's lines, a spin's neighbours or everyone).
  Play runs the moment from the start; the slider holds one.
- **The fan**: a hundred seeded histories, each the share of parts in line over time, coloured by how it ended
  (the accent ended well, warm did not), the median through them, the level's own bar dashed. It is run ten
  histories at a time in idle moments and drawn as it fills, so a dial never waits for it.
- **How often**: how many of the hundred ended well, with the range that count allows (the Wilson interval, 95%,
  `range` in `together.js`), and at the block the same chain with no copies on the same seeds and the energy of both
  (a voter's cost is the vote engine's guess, said so).
- **The local rule** in one sentence, from the dials as they stand.
- **The four dials** (scale, organization, information exchange, feedback), each named with what it is at the level,
  and **what the level is given** (its terms).

| | Scale | Organization | Information exchange | Feedback | Given | Ends well |
|---|---|---|---|---|---|---|
| Block (`vote.js`) | lines in a bundle | how voters are wired | lines a voter reads | restoring rows | a part's error | the chain's bit right |
| Atom (`settle.js`) | spins | who a spin hears | others each spin hears | how hard a spin follows | patterns stored, the cue's damage | the pattern recalled |
| Gate (`cells.js`) | cells in the ring | how a cell reads what it sees | cells it sees on each side | rounds the ring gets | how often a cell's signal is wrong | every cell holds the start's majority |
| Switch (`pbitnet.js`) | p-bits | how the p-bits take turns | how strongly a p-bit hears its neighbours | sweeps the network gets | each p-bit's own pull (a device's mismatch) | the biggest cut found |
| Chip (`together-chip.js`) | cores sharing the job | how the cores share their edges | how often they exchange edges | how often they check for agreement | the cells in the job's ring | the one core's answer, for less time x energy than one core |
| Machine (`together-machine.js`) | the forms in the team | how they share a sound | how sure a form must be to answer | how often an exact form checks | the share of hard sounds, the accuracy asked | at least the accuracy asked |
| Mind (`together-mind.js`) | small models | how they answer together (vote, send up, big alone) | how often a model copies the answers before it | the share that must agree for an answer to stand | a small model's size, the share of hard questions | as right as the big model alone, for less energy a right answer |
| World (`together-world.js`) | your tries | how they are shared (today's habit, evenly, where few tried, your split) | how many of a later batch follow the niches found | the batches they go out in | the field's tries (shown, not set) | a new kind alive at the horizon |

The picture of the parts is the fan's first history, moment by moment (`trace` in `together.js`), and the fan is the
engines' own, value for value (the test checks both). The block opens at nine lines, where copying wins; three lines do
worse than none, which a visitor can find. Every level of the view is in (the mind's and the world's views, #1063 and #1064, on 8 December). Not yet: the grid's rows for the block and the atom in `src/data/levels.js`, so the level strip reaches the view;
the view's own section in CI (its checks stand in `scripts/smoke/ways.mjs` until the owner gives the `together`
section its line).

## The gate: cells with local rules (#1021)

`src/engines/cells.js` (tests `tests/cells.test.mjs`), on `together.js`, reusing the elementary rules of
`src/engines/automaton.js`. A ring of cells (odd, 49 to 299), each 0 or 1 by a coin flip at the start; every round each
cell looks only at the cells within its reach and becomes 0 or 1 by one rule. **The challenge comes first:** make every
cell hold what most of them started as (the density task, Gacs, Kurdyumov and Levin 1978; Packard 1988; Mitchell,
Crutchfield and Das 1996). No cell can count the ring, so a rule must carry the news round it.

- **vote round** (the view opens here): the local majority of the 2 reach + 1 cells round a cell. Blocks of one value
  freeze where they meet: 0 of 100 histories agree, at any reach. The obvious rule fails, which a visitor sees first.
- **lean by value**: a 0 reads leftwards, a 1 rightwards, the majority of itself, its next cell and the cell `reach`
  away on that side. At reach 3 it is exactly the GKL rule: the model's fan gives 78 of 100 at 149 cells (69 to 85),
  round the 0.816 measured over 10,000 starts (fact `density-gkl`); at reach 1 or 2 it never agrees.
- **two rules in turn**: rule 184 (traffic) for floor((n - 2) / 2) rounds, then the local majority (rule 232): it
  agrees for every start (Fuks 1997, fact `density-two-rules`) once the ring gets about n rounds, and never when cut
  short. But every cell must switch at the same round, a clock all of them hear that no cell's neighbours can give:
  the view says so and does not credit it. That is the gate's lesson for a machine with no central clock.
- **Noise** (what the level is given): each round a cell's signal is wrong with a chance (none, 1 in 1,000 to 1 in
  100). The clocked relay breaks first (7 of 100 at 1 in 500), GKL bends (67): exactness against robustness, a
  trade-off a person judges.

The judge: a history ends well when every cell holds the start's majority after the last round (a history that agrees
on the minority is counted too, "agreed, the wrong way"). The bar: the best rules known agree about 89 times in 100 at
149 cells (Wolz and de Oliveira 2008, fact `density-best`), the classic GKL about 82, and no rule of two states always
does (Land and Belew 1995, fact `density-impossible`). Your best is kept per ring size in this browser only
(`osl-tg-gate-best`), credited when a rule's whole fan beats it; beating the field needs even the low end of the
range above 89. The picture of the parts at the gate is a row, so it is drawn as rows over time (at most 150 rounds,
sampled evenly), the cell in the middle ringed and the cells it read marked; the rule at work stands under it larger
than life (the window, the cells read, what it became).

The gate joined `ENSEMBLE_AT` in `src/engines/way.js` and the grid's Ensemble cell for the gate in `src/data/levels.js`
the same night (#1021).

## The switch: p-bits sampling from noise (#1022)

`src/engines/pbitnet.js` (tests `tests/pbitnet.test.mjs`), on `together.js`. A p-bit (probabilistic bit, Camsari et
al. 2017) flips at random, a coin that leans: m = sign(tanh(I) - u), u drawn evenly in (-1, 1). Here n p-bits (8 to
20) sit on a fixed graph of three bonds each (a ring with chords drawn at random, seeded by n), and each leans away from
what its neighbours hold (I = beta times its own offset less the sum of its neighbours), so together they wander among
the ways to split the graph in two and stay longer where more bonds are cut: they sample the biggest cut (max-cut, one
of the hard problems). They never stop; the read is the best split visited. The biggest cut is known for sure (every
split tried, in Gray-code order), so a history is judged exactly: did it find the biggest cut within its sweeps. Beside
it, a blind search on the same tries and seeds (a fresh split by coin flips each sweep).

**The challenge comes first:** find the biggest cut of 16 p-bits in at least 90 histories of 100, in the fewest ticks
of the clock. How the p-bits take turns (organization) is the trade-off:

- **all at once** (the view opens here, at a pull of 2): every p-bit flips each tick from what the others held a tick
  before. A sweep is one tick, but neighbours that move together undo each other: the network swings, and often falls
  into every p-bit on one side, cutting nothing (19 of 100 find it at 50 sweeps; the blind search 1).
- **one at a time** (the textbook, Gibbs sampling): a sweep is n ticks. At a pull of 1 it finds the biggest cut in 99
  of 100 at 50 sweeps. Its bar, the fewest ticks over the grid's pulls and sweeps that pass, is worked out by the engine
  (`textbook`) and kept in the level's data (the test checks): 80, 120, 400 and 1,000 ticks at 8, 12, 16 and 20 p-bits.
- **by colour**: the graph coloured so no two neighbours share a colour (three colours here), each colour's p-bits flip
  at once: a sweep is three ticks, and it samples as the textbook does (Aadit et al. 2022, fact `pbits-colour-2022`).
  At a pull of 1 and 25 sweeps, 92 of 100 in 75 ticks.

The pull (information exchange) is the other trade-off: 0 is a fair coin (a blind search by another name), too strong a
pull freezes the network in a split that is not the best (50 of 100 at a pull of 4, one at a time, whatever the sweeps).
**What the level is given**: each p-bit's own offset, a device's mismatch, drawn per history (each a different chip):
at up to three bonds' pull the colour order falls from 84 to 9 of 100.

The judge: found in at least 90 of 100. Your best (fewest ticks) is kept per scale in this browser only
(`osl-tg-switch-best`), credited when a passing fan needs fewer ticks; beating the textbook's ticks is said so, with the
colouring's source when it was found by colour. **Claims stay claims** (marked in the card): in every refereed p-bit
network so far, the noise is the device's but the sum each p-bit leans by is worked out in ordinary logic beside it
(facts `pbits-factor-2019`, `pbits-tsp-2024`), and what a sample costs in energy is the model's guess: no network's
whole energy is measured, and the big savings claimed are simulated (`carrier-extropic`; #910, #933). The picture of the
parts is the graph seen a little from above (2.5D): each p-bit filled or hollow by its side, ink when most of its bonds
are cut, warm when not; a cut bond solid, an uncut one dashed; the first p-bit ringed with its three bonds. The dive's
door at the switch opens it (`'switch'` in `ENSEMBLE_AT`, between the gate and the atom); the grid's transistor row keeps
its Ensemble (the level view's copies of one switch), and `#/together/switch` is that cell's neighbour in `NEAR`. Its
lab is *Let the noise compute* (`#/do/noise`), the same p-bits factoring a number.

## The chip: cores sharing one job (#1057)

`src/engines/together-chip.js` (tests `tests/together-chip.test.mjs`), on `together.js`; its view is below (#1061).
The job is the gate's density task scaled to cores: a ring of n cells (49 to 599) runs the GKL rule (`cells.js`,
`lean` at reach 3) until every cell holds one value, or 2 n rounds (then it has no answer). On one core it is a plain
loop; on c cores (1 to 64) each holds a stretch of the ring and needs its neighbours' edge cells. **The challenge comes
first:** split it so the hundred jobs cost less time x energy than the field's best, with every answer the one core's.

- **Scale**: cores. **Organization**: how they share their edges: `halo` (a message to each neighbour, waited for),
  `shared` (one coherent memory: no message software, but a whole cache line through its home in the mesh, farther as
  the mesh grows), `stale` (messages not waited for, each core computing with an edge a window old). **Information
  exchange**: depth, the rounds between exchanges (a halo of depth x 3 cells, its shrinking edge recomputed by the core:
  more work, fewer exchanges, ghost cells). **Feedback**: check, the exchanges between agreement checks (a reduction up
  and down a tree of cores; rarer checks overrun the agreement). **Given**: n, the job's size.
- **The costs**, every one computed from the carry's chip (`path.js`: its clock, instructions a cycle, energy an
  instruction, and die area, which sets the core pitch the wires cross; today's stack, or yours as `chip`) and seven
  marked guesses, kept in a registry in the engine (`GUESSES`, each where it is set and its range; `PARTS` says which
  part leans on which): instructions a cell's update, a message's instructions, a hop's cycles, a bit's energy a
  millimetre, a header's bits, a cache line's bits, and the share of its power a waiting core draws. No fact backs any
  of them yet; they move to `src/data/fidelity.js` with the view. The parts: compute, sync, check and idle, in seconds
  and joules.
- **The split is exact**: with halos (or the shared memory) the cores' ring is the one core's, cell for cell (the test
  runs the split cell by cell and checks it), so only the rounds a check can see differ. Stale halos give a different
  ring: at 149 cells, 8 cores and a check every 4 rounds, 62 of 100 answers are the one core's.
- **The judge** (never a dial's position, #668): `wrong` when any answer differs; `loses` when time x energy (the fan's
  mean time times its mean energy) is no better than one core's; `pays` when it is better but not better than the
  field's; `beats` when it beats the field's best, the textbook split (halo, an exchange and a check every round) at the
  best of 1 to 64 cores, worked out by the engine (`field`). **Credited** (#755): the same answers, and better than the
  field's best or than your own best, when given.

The two honest cases the test pins: 49 cells over 16 cores lose, about 106 times one core's time x energy, the cores
mostly waiting on their messages and checks (at that size the field's best is not to split); 599 cells over 32 cores
with an exchange every 4 rounds and a check every 16 beat the field's best (4 cores, the textbook) by four times, about
0.15 of one core's. The textbook at 32 cores loses (2.3 times one core's): more cores pay only once each exchange
carries more rounds. Checking less often alone also beats the field at 4 cores (0.42 of one core's): a person may
find either, and both together go furthest.

### The chip's view (#1061, 8 December 2026)

`#/together/chip`, the fifth level of the view and the first from the top of the dive (`'chip'` leads `ENSEMBLE_AT` in
`src/engines/way.js`; the chip's *Ensemble* cell in `src/data/levels.js` is every part of it, so the level strip's `]`
from Your stack's chip and `[` from here move between them, the part held). **The challenge comes first**: it opens at
32 cores in the textbook split (messages, an exchange and a check every round), which the engine judges does not pay
(2.3 times one core's time x energy at 599 cells: the obvious "more cores" idea, the cores mostly talking and waiting).

- **The parts**: the cores on a square mesh, laid in a snake so neighbours round the ring sit side by side (the last
  wire, back to the first, crosses the mesh dashed). Each core is a slab holding its stretch of the ring as columns, ink
  where a cell holds the one core's answer, warm where not, so a core in line is solid ink and the news is seen
  crossing the cores. The middle core is ringed with its two neighbours' wires; with one shared memory a dashed wire
  goes to the home of the lines it asks for. It opens halfway to the first job's agreement, the news still on its way.
- **The fan** runs against **time**, not rounds: each job's share of cells holding the answer, its rounds at the
  setting's own pace (every cost is a count of windows and checks, so a job's time is its rate times its rounds); the
  axis runs to twice the slower mean of the split's and one core's, with one core's mean time dotted. A split that pays
  finishes left of the dotted line. A job ends well with the one core's answer for less time x energy than one core on
  the same start. An exact split's ring is read from the one core's (the engine's test pins them cell for cell); a
  stale one is run core by core, a few jobs a chunk.
- **The card**: time x energy, time and energy against one core's, the answers that are the one core's, and **where
  the time and the energy go** (the engine's cost parts as two bars: computing, exchanging edges, checking, waiting
  still powered), then which costs are guesses (the engine's registry). The verdict is the engine's `judge`, run once
  the whole fan is in; the field's best is the engine's (the textbook at its best core count, 4 at 599 cells, 0.6 times
  one core's). Your best (a time x energy) is kept per ring size in this browser only (`osl-tg-chip-best`): with none
  yet a split is credited when it pays; after, when it beats your best or the field's (#755); never a dial's position
  (#668). An exchange every 4 rounds and a check every 16 at 32 cores beats the field (0.15 times one core's).

The view's judged levels share one hook (`judgeOf` and `bestAt` in `src/v2/together/model.js`, one card `judgedHtml`
in the view, words `tg.<level>.v.<verdict>` and `tg.<level>.ch.*`): the mind and the world add data, a model arm and
words. The level has no lab (none fits); the dive's door is its only door.

## The mind: small models and a big one answering together (#1083, the engine only)

`src/engines/together-mind.js` (tests `tests/together-mind.test.mjs`), on `together.js` and built like the chip's
engine; no view yet (#1063). A history asks 40 questions of four choices, each with a difficulty; a share of them are
hard (what the level is given). k small models (1 to 15, of 1, 3, 8 or 13 billion parameters) and one big one (the
budget's 70 billion) answer them. **The challenge comes first:** answer as many right as the big model alone, for
less energy a right answer than the field's best.

- **Scale**: k. **Organization**: `vote` (the small models asked one by one until enough agree, else the answer most
  gave), `cascade` (the same, but when they cannot agree the question goes to the big model, the way routers do),
  `alone` (the big model: the bar). **Information exchange**: the chance a small model gives the answer most before it
  gave instead of its own (agreement comes sooner, errors copy each other). **Feedback**: the share that must agree
  for an answer to stand.
- **The energy is computed**: every model that ran costs one answer of `src/engines/budget.js` (500 tokens), its job
  scaled by parameters; your plan, when given. The budget's energies are a 45 nm chip's, so absolute joules are high;
  ratios hold. **The accuracy is a guess**: nothing in the lab measures how often a small or a big model is right, so
  a model's capacity grows with the log of its parameters and its chance of a right answer falls as a question passes
  it (a logistic above a guess's chance), its four constants marked in a registry in the engine (`GUESSES`, each where
  it is set and its range; `PARTS` says the accuracy leans on them all, the energy on none). Every organization meets
  the same questions with the same coins, so the big model's answer is the same alone or asked by a cascade.
- **The judge** (never a dial's position, #668): `worse` when fewer are right than the big model alone on the same
  questions; `loses` when as many are right but a right answer costs no less; `pays` when it costs less but not less
  than the field's; `beats` when it costs less than the field's best, the cheapest of the big model alone and the
  routers' cascade (no copying, every small model agreeing) of 1 to 5 small models of any size, worked out by the
  engine (`field`). **Credited** (#755): as many right, and cheaper than the field's best or your own best, when given.

The honest cases the test pins: a vote of fifteen 13-billion models costs 1.8 times the big model's energy and gets
132 fewer of 4,000 right (their errors share the hard questions: no vote in the model reaches the big model's
accuracy); on an all-easy stream the same vote is as right but costs 1.5 times a right answer; and the routers'
cascade on a hard stream (60% hard) asks the big model so often it costs 1.2 times. On a mostly easy stream (10%
hard), twelve 3-billion models in a cascade that stands when 60% agree are right as often as the big model, at 0.59 of
its energy a right answer and 0.88 of the field's best (three 13-billion models, unanimous). The curve is a guess, so
these are the guess's answers: the view must say so beside the accuracy.

### The mind's view (#1063, 8 December 2026)

`#/together/mind`, above the machine (`'mind'` in `ENSEMBLE_ABOVE`, the rungs' order: the world, the mind, the
machine): reached from the view's levels and by its address, no door; its way back goes to Your stack's mind
(`#/stack/mind`). **The challenge comes first**: it opens at a vote of fifteen of the largest small models (13 billion
parameters), which the engine judges **fewer right** (3,573 of 4,000 against the big model's 3,705) at 1.9 times its
energy a right answer: the ensemble that costs more than it earns, the obvious "more models" idea.

- **The parts**: the small models in rows of five, each a circle sized by its parameters, the big one under them. At a
  question (easy or hard), each small model that answered is filled, ink when right and warm when wrong, a dashed ring
  when it copied the answers before it, faint when nobody asked it; the big one is lit when asked, with a line from each
  small model that ran when a cascade sent the question up. Under them the answer, and **the energy so far and the right
  answers so far** of the models that ran, each beside the big model alone's on the same questions (paired bars):
  energy and accuracy together, never accuracy alone.
- **The fan**: each stream's **energy a right answer so far, as a share of the big model alone's** on its own questions
  (one number that fewer right or more joules both raise), on an axis from 0 to 2 times, the big model alone the dashed
  bar at 1. A stream ends well when it is as right as the big model and cheaper a right answer (the accent).
- **The card**: right over every question with its range, the big model alone's share right, the energy a right answer
  against the big model's and both in joules (the energy budget's 45 nm chip: high joules, the ratios hold), and how
  often a cascade sent a question up; then what is computed (the energy) and what is a guess (the accuracy curve). The
  verdict is the engine's `judge` (worse, loses, pays, beats); the field's best is the engine's (`field`: the routers'
  cascade at its best count and size, or the big model alone). Your best (joules a right answer) is kept per share of
  hard questions (`osl-tg-mind-best`), credited as at the chip.

The steps a visitor meets: sending up alone is as right and dearer (loses); the smallest models are cheaper and get
fewer right (worse: the trade-off); with three quarters agreeing, fifteen of the smallest sending up beat the field's
best (0.80 of the big model's energy a right answer against the field's 0.87). Six settings on the view's grid beat the
field at 30% hard questions, among them seven 3-billion models unanimous and twelve 1-billion models at three quarters
(0.75): worth playing again. The engine's small hook for the picture: `ask` also returns each small model's answer and
whether it copied (`answers`, `copied`), which changes no history.

## The machine: blocks acting as one (#1082)

`src/engines/together-machine.js` (tests `tests/together-machine.test.mjs`), on `together.js` and the machine engine
(`machine.js`, read only); its view is below (#1062). One part of a need, its learner (the hearing aid's filter, the first
need), is served by a team of up to three of its forms at once, each an agent, over a seeded stream of 240 sounds,
easy or hard. An exact form (software, a liquid fabric) is never unsure and never wrong; an inexact one (in-memory
compute, spikes, ...) answers with a confidence and is wrong with chance (1 - confidence) / 2. **The challenge comes
first:** make the machine spend less a sound than the field's best single form, at the accuracy the need asks.
**Scale**: the team. **Organization**: `handoff` (the cheapest form hears a sound and hands it on when less sure than
trust) or `vote` (every form answers, the unsure abstain, the majority wins). **Information exchange**: trust.
**Feedback**: an inexact form drifts until it sees an exact answer; a check every so many sounds gives it one.
**Given**: the share of hard sounds, the accuracy asked (99% by default), the need and its goal. Each form's energy
and its rules are the machine engine's own (`goalVerdict`, read: a team of one costs exactly what it says, and a form
that breaks the grammar, the need's rules or the goal's breaks the team); four marked guesses (`GUESSES`, each where
it is set and its range) shape only the accuracy and a waiting form's draw. The judge: `breaks`, `wrong` (the fan's
accuracy range under the bar), `loses` (no cheaper than its best form alone at the bar), `pays`, `beats` (cheaper
than the field's best, the cheapest single form at the bar, worked out by `field`); credited when it beats the field
or your own best (#755). The machine engine's own verdict (`won`, the least energy a single plan can spend) is shown
and not weighed: a team pays for its dear form's wakes and idling, so it can never spend the least a single plan can;
the bar is the field's best at equal accuracy. In-memory compute alone is that least, and gets 94 sounds in 100 right.
The two honest cases the test pins: a vote of in-memory compute, spikes and the fabric when every sound is easy costs
about 1.2 times the fabric alone and gets no more right (loses; so does the opening, the two forms both answering);
a hand-off from in-memory compute to the fabric at trust 0.8, a fifth of the sounds hard, wakes the fabric for 16% of
them and spends a third of the field's energy a sound at 99.5% (beats). Trusting too little (0.5) is cheaper and
falls under the bar; with no hard sounds the fabric never wakes and the cheap form drifts under it, unless a check
every 20 sounds holds it there.

### The machine's view (#1062, 8 December 2026)

`#/together/machine`, above the dive: the machine is a rung of Your stack with no depth of the dive, so it is not in
`ENSEMBLE_AT` (no door, no dive to go back to) but in `ENSEMBLE_ABOVE`, and `ENSEMBLE_ALL` (the order of the rungs:
the machine first) is what the address and the view's levels read. It is reached from the view's levels and by its
address, and leads back to the machines' view of the hearing aid (`#/machines/hearing`). **The challenge comes first**:
it opens at the team that answers every sound together, a vote of computing in memory and a fabric rewired by bits,
which is right on every sound but spends more than the fabric alone: the engine judges it does not pay.

- **The parts**: the hearing aid's blocks top to bottom along their wires (microphone, sound filter, memory, core), the
  team's forms side by side in the filter (HTML, the forms named as the machines' view names them). At each sound: easy
  or hard, each form lit when it computed it, how sure it was (a bar) and what it did (answered, handed on, voted, kept
  quiet, asleep, checked), and the answer right (ink) or wrong (warm); the last sixty sounds under it, the hard ones
  ringed.
- **The fan**: each stream's share of sounds answered right so far, on an axis from 90% to 100% (the accuracy lives
  near the top), the accuracy asked dashed. A stream ends well at that accuracy.
- **The card**: every sound of the fan right or not with its range, the energy a sound (times today's machine, the
  machine engine's figure), how often a sound woke a dearer form, and each form of the team alone, with its energy,
  exact or not, and the machine engine's own verdict (the least any plan can spend), shown and never weighed. The
  verdict is the engine's `judge` (breaks, wrong, loses, pays, beats); the field's best is the cheapest single form at
  the bar (the fabric, 11.6 times today's machine). Your best (an energy a sound) is kept per mix of hard sounds and
  accuracy asked (`osl-tg-machine-best`), credited as at the chip. Handing on from computing in memory to the fabric at
  80% sure beats the field (3.8 times today's machine, at 99.4% or better).

The teams offered are the part's own forms that keep the machine's rules (`together-view.test.mjs` checks each against
the engine), written as their ids joined by commas: computing in memory or the fabric alone, the two together, spikes
with the fabric, the three, and three kinds of new matter with no exact form (a vote that cannot reach the bar).

## The world: tries shared over the carriers (#1084, the engine only)

`src/engines/together-world.js` (tests `tests/together-world.test.mjs`), on `together.js` and wrapping the world's
model (`src/engines/world.js`, #731, read only: the market's rules stay there); no view yet (#1064). It asks the
world's question, *can a new kind of computer survive long enough to get good?*, of many tries at once: a try is a
team, a person's or an agent's, working on one carrier (`arch.js` `OPTIONS.carrier`). **The challenge comes first:**
share out a budget of tries so that a new kind is alive at the horizon in more of the hundred histories than the
field's best manages. **The allocation is the engine's own model on top of a one-market model**, said here and in its
header: each carrier faces today's computer alone in `world.js` (the carriers do not fight each other), with a first
cost that rises as the carrier is narrower and a limit drawn around one over its energy factor (`arch.js` `EFFECT`,
measured where `inventions.js` `CARRIERS` has a measurement, which also makes it surer).

- **Scale**: tries, the budget (0 to 64; 0 is the field alone). **Organization**: the split, by counts or a rule: `all`
  on one carrier (charge at the start: today's habit), `spread` evenly over the new kinds, `gaps` (more where the
  field has tried less). **Information exchange**: the share of each later batch that follows the niches found so far.
  **Feedback**: rounds, the batches the tries go out in (a later start teaches its carrier less). **Given**: the field's
  tries (`fieldOf`: the built recipes' landmarks, and the open season's ledger attempts when the entries are passed;
  only their recipes are read).
- **The seeded lottery**: each history draws every carrier's true limit and, try by try, whether it finds a first
  niche (more often on a carrier whose limit is good, so a niche found is a noisy signal). A niche found teaches its
  carrier a share of first market; a carrier's niches approach a cap and never pass it, so the hundredth try on a
  crowded carrier is worth less than the first on an empty one. One more try only adds draws. Seven marked guesses in
  the engine's registry (`GUESSES`, each where it is set and its range; `PARTS`): luck, a niche's share, the cap, a
  late round's cost, a guessed and a measured limit's spread, and how narrowness raises the first cost.
- **The judge** (never a dial's position, #668): the share of histories in which some new carrier survived
  (`world.js`: more than 2% of the main market still takes it at the horizon), with its range; whether one also won
  the market is counted beside it, not judged (piling gives one carrier the best chance to take the market, spreading
  keeps more kinds alive). `loses` when no better than the field alone; `pays` when better but not better than the
  field's best; `beats` when better than the field's best: the best, at your budget, of the field's own split, every
  carrier alone, `spread` and `gaps`, worked out by the engine (`best`). **Credited** (#755): better than the field's
  best or your own.

The honest cases the test pins: every try on charge (today's habit) adds nothing, and all on light (measured worse
than today's chips) never lives; at 8 tries, four each on superconducting logic and p-bits is alive in 20 of 100
histories against 27 for all eight on superconducting logic alone (the field's best there): too thin to reach either
carrier's threshold. At 32 tries the same two carriers in the ratio two to three are alive in 56, beating the field's best (all on
living cells, 49, which never takes the market), and takes the market in 25 against 0. In this model's numbers,
rounds and following the results help only a wide spread (evenly over every new kind but light at 32 tries: 27 alive in one round, 36
in two with every later try following); a narrow split loses more to the late start than it learns.

### The world's view (#1064, 8 December 2026)

`#/together/world`, the first of the view's levels (`'world'` leads `ENSEMBLE_ABOVE`): reached from the view's levels
and by its address, no door; its way back goes to the field of attempts (`#/stack/field`), whose population is the
field of others. **The challenge comes first**: it opens at today's habit, all 32 tries on today's computer, which
keeps no new kind alive in any of the hundred histories (the engine judges it adds nothing).

- **The parts**: the kinds of computer in lanes, today's first. Each lane holds the field's tries (hollow) and yours
  (filled), those that found a first niche ringed, the kind's limit as this history drew it (its lottery, against today's
  computer's cost), and its share of the main market over the last three years (the window `world.js` judges survival
  by), on a square-root bar with the floor it must stay above marked; at the end whether it lived, took the market or
  died out. **Your split is set here**: a step moves an eighth of your tries onto a kind, from today's computer first,
  else from the kind holding most of yours; back, to today's computer. The rules (today's habit, evenly, where few
  tried) are the organization's chips, and *your split* holds your own counts (the engine's `split`), kept in proportion
  when the budget changes.
- **The fan**: each history's furthest new kind, its share of the market over the last three years through thirty, on
  a square-root axis (a kind living on a few per cent stands clear of one that died), the floor dashed. A history ends
  well with a new kind alive (the engine's `alive`); the curve ends above the floor exactly then (the test checks). The
  curve needs the market's own curve, which the engine's cache does not keep: `marketCurve` (a small hook) runs the same
  `world.js` history again.
- **The card**: how often a new kind lived with its range, how often one took the market, your tries and the field's,
  and how often each kind lived (a bar each); then which constants are guesses. The verdict is the engine's `judge`
  (loses, pays, beats); the field's best is the engine's (`best`: the field's own split, every kind alone, evenly and
  where few tried, at your budget). Your best (a share of histories) is kept per budget (`osl-tg-world-best`, higher is
  better: `challenge.higher`), credited as at the chip.
- **The field of others**: the built recipes' landmarks, and the open season's ledger attempts once the view has read
  `community/ledger.json` (only their recipes, replayed by `population.js`); with none, the built field stands.

Twenty tries on p-bits and twelve on superconducting logic are alive in 55 of 100 against the field's best (all on
living cells, 49); spreading evenly helps (pays) but cannot pass the field's best, which weighs spreading too. At 32
tries 57 splits in steps of four beat the field, some only with rounds and following: worth playing again. The world has
no lab and no level strip (no cell of the grid holds it).

## What is open

The redefinition of the chip's life loop (the discussion issue filed the same day; see also #806, #807).
