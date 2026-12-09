# The path: from matter to mind

One promise, in one sentence: **build a thinking machine from physics up, and invent your own along the way.**

This is the plan for the lab's spine. Status: agreed with the owner on 26 November 2026. Built so far: the carry as
data and engine (`src/data/path.js`, `src/engines/path.js`, steps 1 and 2 below: each gene option's carry contract in
`arch.js`, one figure against today's computer), the three faces as data (`FACE_OF`, `alongTo`), the line's care
handing its spread and yield up the carry (`CARE`, `lineOf`, `carry().fab`), and the view at `#/stack` (step 4:
`src/v2/stack/`, loaded only when it opens) with the challenges as stepping stones (step 9), its questions' marks and
the lab's card (step 5). Its working
prototype, *Your stack*, designed and built by Claude Fable 5.2 with a first version by Claude Opus, is in
`docs/prototypes/stack/` (open `index.html`; sources in `src/`, built by `build.mjs`).

## What it is

*Your stack* is the lab's **second core visual system, and its spine**. The first is the dive: a continuous zoom from
a data centre to silicon atoms, how a real chip *is*. The stack shows *the one you made*: your computer, rung by rung,
from matter to mind, each rung made of the one below. Change the switch and watch the mind at the top change; choose
light instead of charge and the rungs rebuild themselves.

It is the spine, not a ninth place: it uses the dive's own levels, the atlas's homes, the frame and its card. Other
parts of the lab hang on it instead of standing beside it.

## Seven rungs, one ladder

The stack's rungs are the dive's levels, and the lattice's layers. One ladder, three ways of seeing it.

| Rung | The dive's level | The lattice's layer | What you make there |
| --- | --- | --- | --- |
| Mind | (new: what the machine does) | intelligence | a small network running on your machine: answers a second, energy an answer, how often right |
| Machine | board, rack | machine | your chips joined, with memory near or far; its shape (few big cores, a grid of tiles, a stack, a swarm) |
| Chip | chip | processor | your cores on a die: clock, cycles an instruction, how it is told what to do |
| Block | block | sums | your adders and your memory: an ALU slice copied 32 times, a register file from your gates |
| Gate | gate | logic | gates made of your switch: delay, energy, the chance a copy fails |
| Switch | switch | switch | a transistor: material, shape, way of switching, its voltage (the lab's switch engine) |
| Atom | atom | physics | the matter: gap, electrons, holes, or another carrier (light, spikes, living cells) |

Sums and memory are not rungs a newcomer feels; *block* is, and it is the dive's word, so they are two parts of the
block. A core lives inside a chip, so cores are part of the chip. Mind is the one new level: not a size but what the
machine does, so it sits above the machine in the stack; how it shows in the data centre's column is step 3 below.

Some matter skips rungs: neurons and DNA learn without gates (the lattice marks those cells *past*). A fork may jump
rungs; the stack draws the rungs it skips as passed by, never forced.

## The carry

Each rung hands up a contract, and the rung above is made of it. This is what Nand to Tetris teaches: you use what you
built.

| From | Hands up |
| --- | --- |
| Atom → switch | the material: gap, electron and hole mobility, traps |
| Switch → gate | lowest clean voltage, threshold, swing, spread of the copies, on-current, both carriers or not, survives the line |
| Gate → block | delay and energy per gate at your voltage, the chance a copy fails, switches per gate, the area a gate takes against a gate of fins (a stacked pair about half, #499) |
| Block → chip | ALU delay, energy an operation, wrong operations; register read delay, energy, wire share; its memory beside the chip or on a tier of its own matter (#692) |
| Chip → machine | clock, cycles an instruction, energy an instruction, wrong instructions |
| Machine → mind | instructions a second, energy an instruction with memory, power, share spent moving data |
| Every rung | **moving**, the share of its energy spent moving bits, and **heat**, its power over its own area (W a cm², #494) |

**The links** (#1199, 9 December 2026; the owner's decision 1 of #1187: no new contract system, the rigor lives in the
levels and the marks). Every figure one rung hands to the next states its **unit** and the **range it holds in**: where
the model that computes it was built to hold. They live in one table beside the guesses, `LINKS` in
`src/data/fidelity.js`, one entry a figure by `rung.field`, in the shape a guess takes: its mark (the most it can be: the
atom's figures are sourced, the switch's computed by the switch engine, everything from the gate up an idea drawn), the
engine it comes from, its unit and its range. In plain words:

- *The atom* holds the switch engine's materials and a material of your own within its dials (a gap from none to
  3.4 eV).
- *The switch* holds its voltages within the supply the stack can set (0.15 to 1 V), a swing from the steepest measured
  (about 31 mV a tenfold) to twice the 60 mV line, and an on-current from about a thousandth of today's fin to ten times
  it: below that, tunnelling through a wide gap is the model's shape alone.
- *The gate* is today's gate scaled, so it holds near today's: from a picosecond to ten nanoseconds. Slower than that, a
  gate deep below its threshold leaks more while it waits than it spends switching, and the model never counts the leak.
- *Every rung above* holds what its own counts make of a gate inside its range (an ALU slice is 16 to 210 gate delays, a
  tick twelve to a few hundred), rounded out to whole tenfolds; a share or a chance holds from nothing to all, a die up
  to one scanner field (26 by 33 mm), a cost within ten times the example's.

A figure carried outside its range is **still carried, never clamped**: it is the model's extrapolation, no longer its
answer, and the carry says so in `carry().outside`, a list from the atom up of `{ rung, field, value, range }` (left out
when every figure is inside, so a carry inside every range is exactly today's). Because the ranges above the gate are
rounded out from the gate's, the first figure on the list is where the model stopped holding: the voltage taken down to
0.15 V flags the gate's delay (about two thousand times today's); tunnelling through gallium nitride flags the switch's
current; living cells hand up a chip a million times slower than today's, far below any chip the model draws, and flag its clock. Today's
example, every one setting changed, and every recipe of a carrier of charge stay inside. A switch that never runs clean
already breaks the carry, and its missing lowest clean voltage is that break, not a flag. `tests/links.test.mjs` runs
the carry over the recipes, settings and what-ifs and fails if a figure has no link, its unit differs from `HANDS`, or it
leaves its range unflagged. Nothing is drawn from it yet: a view may show the flag later as the marks are shown.

**Moving bits and heat** (#494, decided 27 November 2026). What each rung means by them (`carry` in
`src/engines/path.js`):

| Rung | Moving | Heat |
| --- | --- | --- |
| Atom, switch | nothing: a switch makes a bit and moves none (0) | nothing switches yet (0) |
| Gate | the wire to the next gates: a guessed share of today's gate (`GATE_WIRE`), longer as the gate takes more room | at full speed, a quarter of its switches every twelve of its delays, over its switches at the line's density: always more than a chip can shed, which is why most of a chip waits |
| Block | its gates' wires, and the trip between the memory and the sums: a guessed share of a register read (`TRIP`), shorter as *where* moves memory near, almost none computing in it | at its own pace, over its gates |
| Chip | the same split over an instruction's energy | at its clock, over its logic's area |
| Machine | memory far or near (the carry's fetches) on top of its chips' own | through one footprint: its chips busy as much as memory lets them, as many tiers on one another as its *shape* stacks (four for *layers stacked*, the tiers lab's, `src/engines/tiers.js`) |
| Mind | its thinking's share as the chip's, and its weights fetched | the machine's |

So the *where* gene changes moving (far to near shrinks it at the block, the chip and the machine) and the *shape* gene
changes heat (a stack of tiers runs about three times hotter than a few big cores, past what a cold plate takes);
`tests/path.test.mjs` pins both. The energies on and off the chip are those the carry already uses (the 45 nm table of
`energy-moving-data`, with `hbm2-energy` and `optics-power` beside them in `src/engines/bits.js`), so absolute shares of
moving data run high and directions hold. The gate's wire share, the block's trip and the heat a cold plate takes
(`HEAT_LIMIT`, 150 W a cm²) are guesses (`GUESSES` in `src/data/fidelity.js`); coolant inside the silicon takes up to
three times as much (`in-chip-cooling`, a maker's claim). Memory built on the logic (`memory-on-logic`, bonds a few
microns apart, `hybrid-bond-pitch`) is the *near* option's direction; its own heat on the logic is not counted yet. Since
season 2 (opened 28 November 2026) the stacked shape's trait effects in the architecture engine are the tiers lab's model's
(`stackShape()`: energy ×1.63, ruggedness 0.18, where the guesses were 1.4 and 0.6; `STACK_EFFECT` in `src/engines/arch.js`,
pinned to the model by `tests/arch.test.mjs`), so their mark is computed (`EFFECTS` in `src/data/fidelity.js`); the
shape's contract, its units, is still a guess (#482). *Geometry* repaints the stack from these numbers.

**The package** (#500, 28 November 2026). The line's eighth station, *Package* (`#/fab/pkg`; `pkg` in
`src/engines/stations.js`), bonds your die to the tiers your shape stacks and cools them, with the tiers model
(`src/engines/tiers.js`). Its two settings are fine settings of the machine rung (`pitch`, `sink` in `src/data/path.js`),
set at the station and kept in your stack:

| Setting | Options | What it feeds |
| --- | --- | --- |
| The bonds between tiers | microbumps at 20 µm (`imec-interposer-kit`); hybrid bonds at 9 (the example), 6 and 4.5 µm (`hybrid-bond-pitch`) | links: a bond every pitch squared over a tier's footprint; each carries `BOND_RATE` bits a second (a guess), and the signals between tiers need enough of them at the job's pace (*linked*, the share they carry) |
| The cooling | a cold plate (the example); coolant etched into the silicon (`in-chip-cooling`, a maker's claim of up to three times) | the heat a tier may carry under the junction limit (`most`), and the heat a footprint may shed against one die under a cold plate (*shed*): coolant in the silicon flows through every tier |

The machine's heat stays what it makes at full pace; its package sheds `HEAT_LIMIT` × *shed*, and it runs at the lower of
*linked* and what it sheds over what it makes (*pace*, never above one): its instructions a second, its power and the
mind's answers a second follow (`carry().rungs.machine.more.pack`). Four tiers under a cold plate shed less than one
die, so a stacked machine computing near memory runs at about 40% of its pace; coolant in the silicon lets it run at
full pace, and then microbumps hold it to 75% (its tiers wait on their links) where hybrid bonds do not. Today's one die
has no tiers to bond and sheds all it makes: neither setting changes it. The stacked shape's season-2 numbers assume
coolant between its tiers (`SHAPE_AT`) and the package's defaults leave them where they are (`tests/arch.test.mjs`).

**Each tier its own matter** (#692, 1 December 2026; from the frontier research, `docs/reviews/frontier-2026-12.md`, and
the MoS₂ prototype, plan #691). The carry used to hold one material per stack, so the most important pattern of 2026,
memory or logic of oxide or a 2D sheet built *above* finished silicon, could only be faked with the *where* gene. Now the
block's memory may be built as a tier of its own matter, on the logic: two fine settings of the block (`tier`, a material
of `MATERIALS` in `src/engines/switch.js` or `none`, memory beside the chip as today; `route`), judged by `tierOf` in
`src/engines/tiers.js`:

| Route | What it allows | What it costs |
| --- | --- | --- |
| Built in place (`mono`) | only matter whose own making stays under the back end's 400 °C (`beol-heat`): MoS₂ grown below 300 °C (`mat-mos2`), nanotubes laid at 200 °C (`cnt-200c`), an oxide made at room temperature (`mat-oxide`). Silicon needs its 1,050 °C anneal: refused | nothing to join |
| Bonded (`bond`) | any matter that switches, made on its own wafer | a bond for every bit that crosses (`BOND_PJ`, `hybrid-bond-pjbit`) and one join that holds 99 times in 100 (the split bet's `JOIN`): the chip's yield falls and its cost rises |

A tier that can be made puts the memory a short trip from the sums: a stack computing *far* now computes *near*, with
the near place's trip, distance and energy (`TRIP`, `CARRY.where`, `forkEnergy` in `src/engines/arch.js`), so a tier and
the *where* gene share one factor and cannot drift apart. That factor is a guess, so every rung from the block up is
marked one. A tier that cannot be made (silicon in place, graphene that never turns off, a matter no source gives a
making heat for) is refused and left out: the rest carries as without it, and `carry().refused` says why
(`{ rung: 'block', part: 'memory', mat, route, why: 'heat', make: 1050, limit: 400 }`). The whole stack of tiers, bottom
first, is `carry().rungs.machine.more.stack` (`tiersOf`): the logic made at the front end, any more logic tiers bonded on
(the stacked shape's four), then the memory tier. The switch engine gained an eighth material, **oxide** (IGZO, In₂O₃:
gap above 3 eV, electrons above 10 cm²/V·s, no holes, `mat-oxide`), and three fields for every material: `make`, the
hottest step its own making needs (`makeOf`: a crystal made at the front meets the 1,050 °C anneal); `ioff`, the least
current it leaks where measured (an oxide's 3×10⁻¹⁹ A/µm, `igzo-ioff`); and `partner`, how it gets its partner switch
(`both`, `doping` for nanotubes, `weak` for 2D sheets and gallium nitride, `second`, `none` for oxides).

The prototype's cases come out of the engine (`tests/path.test.mjs`): as a swap, MoS₂ is worse at every rung (the
clock 731 → 29 MHz, energy an answer 97 → 105 nJ, since 96% of it moves data); above the wiring as memory near the
logic, energy an answer falls 32% (66 nJ) and answers a second rise 55%; with the sums in that memory (*where* in), 65%
(34 nJ). Not yet counted, left to the next tasks: the memory tier's own heat and its bond layer in the heat's path (#695,
#697), the memory device a tier holds and its endurance (#697), the bond route and pitch of a memory tier at the package
(#698), and the tier's matter changing the memory's speed or energy (it is the near place's today). Your stack draws it as
the ripple (#694, below); the open port (`whatIf` in `src/engines/api.js`) takes it as any fine setting.

**Heat: average and hotspot, and a ladder of coolers** (#695, 1 December 2026; from the frontier research). Heat was one
number, about what a cold plate takes off a chip (150 W a cm²). That is right for a lidded plate (Lightmatter measured
147, `heat-cooler-plate`), but what binds in 2026 is the chip's **hotspots** and the cooler chosen: TSMC's
direct-to-silicon test averaged about 320 W a cm² with hotspots near 1,460 (`heat-direct-si`), so a chip's hotspots run
about `HOT` = 4.6 times its average (derived). The package's cooling (`sink`, a fine setting of the machine) is now a
**ladder of coolers** (`COOLERS`, `coolerOf` in `src/engines/tiers.js`), each with an average and a hotspot flux it takes:

| Cooler | Average, W a cm² | Hotspot | Evidence |
| --- | --- | --- | --- |
| A lidded cold plate (`plate`, today's) | 150 | 4.6 × | measured 147 (`heat-cooler-plate`) |
| The best single-phase plate (`single`) | 200 | 4.6 × | reported (`heat-cooler-ladder`) |
| A two-phase plate (`twophase`) | 300 | 4.6 × | reported (`heat-cooler-ladder`) |
| Water on the silicon (`direct`) | 320 | 1,460 | reported (`heat-direct-si`) |
| Channels in the silicon (`silicon`) | 450 | 4.6 × | the claim of 3 × (`in-chip-cooling`); measured, a resistance 0.40 to 0.49 × the plate's (`heat-microfluidic-r`), kept apart |
| Two-phase immersion (`immerse`) | 1,500 | 4.6 × | an estimate (`heat-immersion`) |

A single-phase cooler is held under OCP's ceiling (`CAP`, about 4 kW a reticle die, 470 W a cm², `heat-ocp-cap`). Its
resistance to the coolant is the plate's over its average against the plate's, so the tiers model sheds more with each
step (`shedOf`). The bond layer depends on its kind (`bondR`): microbumps joined by thermocompression (20 µm) are 19%
more resistive than hybrid bonds (Samsung measured 19 to 29%, `heat-hybrid-bond`). The machine hands up its average heat
as before; `more.pack` adds `hot` (the hotspot flux, `heat` × the chip's hotspot factor), `hotLimit` (the cooler's
hotspot flux at its shed) and `heatBy`, which of the two would bind first (`average` or `hotspot`). The machine runs at
the lower of its links, its average over the limit, and its hotspots over theirs. Today's chip and the plate match
(both 4.6), so today's example is unchanged at the lidded plate (`tests/path.test.mjs`; the 59% at 1 V of
`tests/verdict.test.mjs` holds). **The check:** imec's HBM stacked on a GPU (70 → 141.7 °C with about four times the
bandwidth; 70.8 °C at half the clock with cooling from both sides, `heat-hbm-on-gpu`) comes out of the solver
(`hbmOnGpu`): 70 (the start), 142.0 and 70.3 °C. The stacked case is a check (twelve dies of memory and a base die on
microbumps, each making about 1 W a cm², a guess); the eased case leans on a guess for the second plate's path under the
package (`R_TWO`, three times the top plate's). Each cooler is an innovation with its evidence (`src/data/inventions.js`:
`cold-plate`, `cold-plate-best`, `two-phase-plate`, `direct-to-silicon`, `in-chip-channels`, `immersion`), named by its
`choice`. The studio's Package strip shows the six coolers (`sd.pack.sink.*`).

**Wire metal and backside power** (#696, 1 December 2026). Two missing layers, two fine settings. The gate's **wire
metal** (`metal`): copper as today, a ruthenium-cobalt liner (resistance −25%, `wire-ruco`), ruthenium vias in the bottom
layers (−60%, a simulation, `wire-ruvia`), ruthenium with air gaps (capacitance −25%, `wire-rugap`), molybdenum contacts
(−50% against tungsten, `wire-mo`). Each is an innovation with its layer's change (`layer: { r, c }`), and the carry
turns it into the gate's numbers by the physics rule: cutting capacitance lowers the energy of moving a bit (C V²: the
wire's share of the energy and the moving share fall), cutting resistance mainly shortens the delay (R C: the wire's
share of the delay). The wire's share stays the guess `GATE_WIRE` (no source gives one at 2 nm), so a 60% cut on one
layer is a few percent at the gate, as the research inferred. **Power from the back** (`power`, a fine setting of the
chip): the innovation `bspdn` now has its carry effect. Its claimed changes are read through `innovate` (faster by the
cautious 8%, 7% denser, the wafer-cost guess, so the chip and every rung above are marked a guess); the chip's heat
follows (the same energy faster on less silicon), and its heat catch, imec's +14 °C, becomes the hotspot factor 89/75
(`hotOf`, the same number as its heat-limit what-if). In one carry it raises the clock, the density and the hotspot heat;
at 1 V under a plate its hotspots bind first and it runs slower than with power from the front. Left: Intel's
delivery-loss model (useful share of input power 66% at 1 kW to 42% at 5 kW) is far above the carry's small machine and
is not counted; `E_WIRE1` in the tiers model stays a guess, unchanged. Since #748 (2 December 2026) Your stack offers it at the chip rung, *How the chip is fed*, from the front or from the back, with its catch said under the choice (the bond station's step and the hotter spots); choosing it is a dial let go, and what moved most names it with its evidence: the test chip measured, the maker's claim, the heat price, and the wafer cost as the model's guess (`src/v2/stack/diffs.js` `evidenceOf`).

**Memory devices and where memory sits** (#697, 1 December 2026). A bit from memory has stopped getting cheaper (ETH's
independent model: HBM4 at 6.24 to 6.73 pJ a bit, flat against HBM3E, `mem-hbm4-eth`; `MEM_BESIDE` = 7 sits within 12%
of it, and SK hynix's ">40%" is kept apart as a claim, `mem-hbm4-hynix`; `MEM_CORE` stays a guess), so where memory sits
is the lever. A memory tier now holds a **memory device** (`cell`, a fine setting of the block): the tier's own switches
as a gain cell (`gain`, as before), SRAM at N2, STT- and SOT-MRAM, a ferroelectric capacitor, the IGZO 2T0C cell,
embedded phase-change memory, 4F² DRAM, each an innovation with its device (where it is made, the writes it survives,
the hottest it keeps its data at, and its write energy, speed, retention and cell area where a source gives them).
`deviceOf` in `src/engines/tiers.js` judges it as `switch.js` judges graphene: built in place, only a back-end device
(`stage`: not SRAM, made in the crystal, nor 4F² DRAM, its periphery bonded under it); as working memory near the sums,
written about `WRITES` = 1,000 times a second (a guess) for five years (`LIFE`), a device that wears out first is refused
(`wear`: STT-MRAM's 10⁶ writes last minutes; the IGZO cell's 10¹¹, about three years); one no source gives the writes
for is refused (`unknown`: phase-change memory); one that loses its data below the chip's 110 °C would be (`hot`).
`carry().refused` says which, with the writes it has and needs. SOT-MRAM built in place above the wiring carries. A tier
in the logic's heat path makes its hotspots hotter (`memOver`, solved by the tiers model: about 15% more rise on hybrid
bonds, 18% on microbumps), so moving memory closer cuts the machine's moving share and raises its hotspot heat in the
same carry. The **placement curve** (`placeOf`) is distance against energy and heat: `MEM_CORE` close by, `MEM_BESIDE`
across a standard 6.5 mm channel, Marvell's custom 1.5 mm between (`mem-channel`), and the logic's heat raised only
within its footprint. The *where* gene's far, near and in keep their own numbers; the curve is what they sit on. HBM-PIM
(−62% energy on one workload, reported) and zHBM (3× claimed) are entries at the machine (`hbm-pim`, `zhbm`), and since
#1164 the machine's fine setting `mem` (below, "The memory beside the chip"). Left: the
device's own energy and speed do not yet change the tier's numbers (it is the near place's), and the guesses `WRITES`,
`HBM_W` and `R_TWO` are marked, with their ranges, in `src/data/fidelity.js` `TIERS_GUESSES` (beside `GUESSES`, not in it: they are not the carry's parameters yet).

**The memory device, drawn** (#1165, 9 December 2026): with a tier on, the block rung of Your stack (as used and as made)
has one more row, the memory device the tier holds (`cell`: its own switches, SRAM, STT-MRAM, SOT-MRAM, a ferroelectric
capacitor, IGZO, phase-change, 4F² DRAM), and under it the device drawn against its three judges (`src/v2/stack/device.js`,
read from `deviceOf`, never typed): made where (front end, back end, a wafer of its own; built in place takes only the
back end), the writes it survives on a scale of powers of ten with five years of working memory marked (`WRITES × LIFE`;
no source drawn dashed, never guessed), and the hottest it keeps its data at against the chip's 110 °C. A refused device
is named in what moved most with its own reason (`sk.diff.why.stage`, `wear`, `cycles`, `hot`). The phone keeps the row
and the verdict in one line, no bars (`docs/PHONE.md`).

**The package: bond route, link ladder and substrate** (#698, 1 December 2026; from the frontier research). Bond pitch
is the machine rung's main dial in 2026: bonds a mm² grow as one over its square. The pitch (`pitch`, a fine setting of
the machine) gains the lab's finest, each on its own fact (`PITCH_FACTS` in `src/engines/tiers.js`): microbumps at 20 µm
(imec's open kit; products run 36 to 45 µm, `pack-microbump`), hybrid bonds at 9 and 6 µm in products and 4.5 µm
planned (`hybrid-bond-pitch`), and, shown in labs, **1 µm die-to-wafer** and **0.2 µm wafer-to-wafer**
(`pack-lab-pitch`; the innovations `hybrid-d2w` and `hybrid-w2w`, named by their `choice`). Two **bond routes** join the
tiers (`BONDS`, `bondOf`, `pack-bond-route`): *die-to-wafer* places dies tested first, so a stack is lost only when a join
fails (the split bet's `JOIN`, 0.99, which sits under CoWoS's more than 98% whole, `pack-cowos-yield`); *wafer-to-wafer*
joins whole wafers untested at the finest pitch, so yield compounds as yᴺ (`wholeOf`: 14 parts at 95% about 49%,
derived). The route is die-to-wafer unless asked, or unless the pitch is finer than any die is placed (1 µm): 0.2 µm is
wafers only. At four tiers, 0.2 µm gives 25 times the links of 1 µm and about a third of the whole stacks
(`tests/tiers.test.mjs`); the machine says so in `more.pack.bond` and `more.pack.whole` (the stacks of its tiers, and a
memory tier bonded on, that come out whole), never touching the chip below. `LINK_PJ` is now one rung of a **link
ladder** (`LINKS`, `linkOf`): an organic substrate 0.52 and a silicon interposer 0.29 pJ a bit (`ucie-pjbit`, measured;
today's), UCIe 3.0 under 0.5 to 0.75 (`pack-ucie3`, the cautious end read), a fan-out bridge 0.24 (`pack-fo-bridge`), a
hybrid bond 0.02 (`BOND_PJ`); co-packaged optics has no pJ a bit from any source, only an interface cut from about 30 W
to 9 W (`pack-cpo`, a claim), so it is kept a factor on one interface. The **substrate**, a core of glass (about 10 times
the wiring density, half the warpage, reported; in volume about 2027 to 2030, a projection: `pack-glass`,
`pack-glass-when`) or square panels, enters as notes (`glass-core`, `panel`): no source turns it into a carry number yet.
The tiers lab's dials name no pitch, so its yield and its win are as before; the studio's Package strip shows the two
new pitches (`sd.pack.pitch.1`, `sd.pack.pitch.0_2`). Left: AMAT/EVG's 98% over a 20-million-link chain at 450 nm and
Intel's fine-grain wafer-to-wafer at about 60% have no source URL in the research and are not filed; 36 and 25 µm are
not separate pitches (the Package station's fact for a pitch reads the first choice as the bumps', `src/engines/stations.js`);
a route the player picks apart from the pitch, the link ladder and the substrate are not shown in a view yet.

**Number formats at the mind** (#700, 1 December 2026; from the frontier research). Formats moved fastest at the mind in
2026, so the mind's weights take a **number format** (`format`, a fine setting of the mind beside `bits`;
`src/data/path.js` `FORMATS`): `int`, plain integers at the width `bits` sets (today's, unchanged), or a format with one
scale shared by each block of weights, which sets its own width and adds that scale to every weight fetched (8 bits for
32 weights in MX, for 16 in NVFP4). Each has its accuracy rule as measured (preprints, `fmt-mx`, `fmt-nvfp4`): MXINT8 is
right as often as full width; MXFP6 too, once finetuned (`after`); NVFP4 as often as eight bits, with its recipe
(Hadamard transforms, stochastic rounding, a few layers wide); MXFP4 cast directly **collapses** a small network
(MobileNet v2 fell to 0.25%), and the lab's network is small, so the mind falls to a guess and says so
(`more.collapsed`). Six-bit arithmetic costs `IPM[6]` = 2.5 instructions a multiply-add, between four and eight bits (a
choice of the model). Every answer's energy is also given at **Google's two boundaries** (`more.boundary`: the chips',
the carry's own, and the whole system's, 0.24 / 0.10 = 2.4 times; `fmt-google-answer`, a claim). The carry's mind is a
small network, so only the ratio is borrowed, never Google's watt-hours. Left: the stack view's mind row still shows
`bits` only (`src/v2/stack/view.js`), and measured against claimed on the carriers waits for a new season
(`docs/MACHINES.md`).

Every rung opens on the lab's example and becomes *yours* when changed. Any rung can be entered: a spine, not a
corridor. Every figure carries the lab's mark of how true it is (`src/data/fidelity.js`): the switch is computed by its
engine; the rungs above are an idea drawn; forks are guesses until evidence.

## Architectures: the frontier of the path

The next generation of computer architecture, the lab's highest priority, is the path seen from above. *Grow an
architecture* (`src/engines/arch.js`) describes a computer as a recipe of four genes. **A recipe is a set of forks in
your stack:**

| Gene | Options today | Rungs it chooses |
| --- | --- | --- |
| What carries a value | charge, light, spikes, reversible charge, living cells | atom, switch, gate |
| Where it computes | far from memory, near it, in it, flowing through a mesh | block (memory), machine |
| How it is told what to do | a program, a graph, events, learning, wired for one job | chip |
| Its shape | a few big cores, a grid of tiles, layers stacked, a swarm | machine |

4 × 5 × 5 × 4 = 400 recipes; 10 are built (`KNOWN`), almost all the rest never tried, most of them three or four
genes from today's computer. **What it is for**, the need (any program, a large model, a hearing aid, a wildfire
sensor, a Mars rover, a radio), sits at the top of the stack, starts on *Any program*, and is never a forced first step.

**Four views of one architecture, in one world:**

- **Anatomy:** your stack, rung by rung.
- **Recipe:** its genes, beside the rungs they choose.
- **Growth:** fifty years of polish against today's computer, in five directions (devices, moving data, tools, errors,
  making) plus people; worse at first, improved by attempts as Wright's law describes; agents propose forks, you decide.
  Its panel stands on *Every attempt*, not under the instrument (#896).
- **Population:** zoom out to its niche on the sheet of every recipe (needs across, distance from today up, each
  niche's champion, attempts from the ledger as points, the untried regions open, your stack one point among them),
  then to every attempt: the map of the future (below).
- **One map (#866):** every recipe and attempt by two coordinates, `route` (the rungs it keeps: the rungs a fork jumps,
  passed by, are the lattice's cells marked *past*) and `set` (when its structure is set: by people, by search, or in
  use). Across, rungs kept; up, when it is set. The paths are routes on it, and its top right, physics-native and
  self-evolving, is mostly empty (`docs/MACHINES.md`, "Every architecture on one map"; `routeOf`, `setOf` in
  `src/engines/arch.js`, `mapOf` in `src/engines/population.js`).
- **The map of the future (#867):** *Every attempt* draws that map (`src/v2/stack/map.js`, one SVG with HTML words where
  they wrap): columns for the rungs kept (all seven at the left, then each count a recipe reaches, then one past the
  fewest, where the physics computes directly and no recipe reaches yet), rows for when the structure is set (people at
  the bottom, then search, then use). Each cell says how many recipes could stand there and holds its points: built
  recipes filled (their outline the evidence behind them), the ledger's attempts open, an agent's a diamond, yours in
  blue; a cell draws at most its room and counts the rest. Today's computer stands bottom left, alone on its cell's
  bottom line with its name; the families of routes are bands round the cells their recipes stand in, named over them
  (from logic to RISC-V and on, the physics computing directly, matter to intelligent things; molecules to living logic
  has no carrier in the engine yet, so it is named under the map, not placed). The seventeenth question (#863, *Can a
  machine build a machine more complex than itself?*) stands in the empty top right, a dashed line rising to it from
  today's computer, with how many recipes, built points and attempts the top right holds and that none reaches the
  corner. A point opens its recipe's stack; going in (*Its niche*, the wheel) leaves the map for the sheet of every
  recipe, need by need, which stays under it, and so does proposing a purpose (its column stands on the sheet). A phone
  gets one picture and the list of routes under it (`docs/PHONE.md`).

**What keeps it diverse:** the best per niche, never one leaderboard (quality-diversity, as in MAP-Elites); an open
genome (genes and options are data, so a new carrier, way of telling or shape can be proposed with its trait effects
and carry contract, a guess until evidence); "worse at first" drawn as missing polish, not as a bad idea; credit for the
first attempt at an untried recipe, not only for wins; agents explore, people choose.

## The core questions in the stack

The questions stay what `docs/QUESTIONS.md` says: lenses, met as marks on the picture, at most three while you look, one
opened alone (on the picture; elsewhere they may be listed since 30 November 2026, never answered). The stack uses the same machinery: `lensesAt(level)` for its seven levels, with a
table of carry conditions that weighs them (a question rises when what you built makes it real).

**A lens repaints the whole stack.** This is what the stack adds: a question becomes a vertical story.

- *Perfect fails:* every plate shows its failing copies; one wrong copy in 10¹⁴ at the gate becomes one in 10¹¹ at the
  chip.
- *Geometry:* every plate shows the share of its time and energy spent on wires.
- *Fixed or fluid:* fixed rungs solid, rungs that can rewire themselves outlined.
- *Only humans:* each rung tinted by who chose it: you, the lab's example, or an agent.
- The others where they bite: *Fight or use physics* and *The next Moore's law* at the switch, *Whole beats parts*
  and *Compute beats cleverness* at the block, *Trust without inspection* at the chip, *Efficiency and use* at the
  machine, *Brain or copy* at the mind, *Digital meets physical* at the atom, *Beyond computation* through the chip's
  forks.

**Two lenses held together** keep QUESTIONS.md's three shapes: a *chain* is the carry itself (*Fight or use physics* ×
*Digital meets physical* climbing switch, gate, block); a *fork* is a gene, the same rung built two ways split by a
line you drag; a *front* is the field of attempts for two needs. On the field itself only *Efficiency and use*, *Only
humans* and *The next Moore's law* live, marked on a niche, never in a legend.

## How it joins the lab

| Part of the lab | Becomes |
| --- | --- |
| The dive | the same levels: from a rung, *in* lands on that dive level; from the dive's chip, *out and up* reaches machine and mind |
| The island | the stack stands at **the Lab** (Open); zooming out of the Lab is the field of every attempt; a plate's way along leads to the studio, the factory, the quarry |
| Hold | its last block, your machine, lands on your stack, then the island |
| The lattice | not a separate picture: an arrangement of the same ladder, silicon the spine, other matter the forks, each cell opening its rung |
| *Grow an architecture* | its own race and map of 400 retire: the growth bar and the field do both; its two challenges, family tree, curve and keeping in the ledger stay, played in the stack's Do |
| Machines from shared blocks | the machine rung, opened: a machine of shared blocks for one need, never only "more cores" |
| The frame and the card | Look is the stack; Do is a rung's challenge played on its plate, with its controls as the card's Do face; Read is `#/read` |
| Challenges | each lab's challenge is a **stepping stone** on its rung (`STONES` in `arch.js`); a challenge won inks that plate's edge |
| The ledger and the port | a stack is one entry (its recipe, fine settings and history); every point on the field comes from the ledger; agents' sweeps arrive through the port, never run by the lab |
| The atlas | the rungs are levels with homes; the stack's parts are named by their home ids; words in `src/i18n/` |

## Made from and the model (2 December 2026, #751)

How true a thing is shows on it, and so does where a number came from. A rung's card (Look, under *Read more*; on a
phone in the sheet) ends in two text panels under its figures (`src/v2/stack/source.js`, words `sk.src.*`). No new
picture: the grain on the plate and the model horizon beside the stack already carry how sure each rung is, and the
panels carry the same mark.

- **Made from:** the part the rung's figures are read off and every part below it, each by its id, as the carry hands
  them up (`figuresOf` in `src/engines/chiprecord.js`, ids by `src/engines/lineage.js`, `docs/CHIP.md` "Lineage"). The
  atom's figures are your switch's; every rung above is your chip's, made of your switch and your design (the ALU's
  slice; a core's slice and program). Each id links to where that part is made: a switch to *Invent a transistor*
  (`#/do/transistor`), a design to the bench (`#/bench/logic`), the chip to the studio (`#/studio/chip`). Your design is
  the one the studio draws (`src/v2/studio/now.js`); the lab's sketch of another recipe is made of no design. A carrier
  with no switch (light, spikes, living cells) names none.
- **The model:** the engine the rung's mark names (its `by`) and its card (`src/data/models.js`, computed by
  `src/engines/sensitivity.js`): its name with the rung's mark, what it assumes, where it holds, and what moves its
  answers most, each input nudged a tenth either way from where the card starts (today's computer for the carry,
  silicon's values for the switch), the two strongest. The atom and the switch are the switch engine's; the gate up to
  the mind the carry's. A card with no rival says so as a question, and an engine with no card yet (a face's steps, a
  fork's engine) says that as a question too.
- **Two models at the mind:** the mind's levels reach the data centre's building (`RUNG_LENS`), where the energy of one
  AI answer has two rival models (`RIVALS.energy`): one person at a time, marked computed, and the prompts of several
  people served together, marked a guess (it is fitted to one measurement). Both are shown with the one assumption
  between them and how far apart they are, ending in the question of which the lab should start from. The Efficiency
  lens draws the same pair as two lines.
- **The phone** gets less on purpose (`docs/PHONE.md`): no lead sentences, no assumptions or conditions, one line of
  what moves most, the ids in one wrapping flow.

Checked by `tests/stack-source.test.mjs` and the smoke section `stack` (`source()`).

## Three faces: the studio and the fab

Each rung has three faces along the chip's life (the grid's rule: along keeps the level, a gate as used, as made, as
designed). **As designed** is the design studio, chip to switch: drafted outlines, with the studio's steps as the
plate's control (the job and Arrange at the chip, describe, check, place and route at the block, gates, timing and
rules at the gate, one cell and its masks at the switch). **As made** is the fab, atom to chip: the same plates solid,
with the line's steps as the control, each step showing what it does to your design. **As used** is the dive. The
stack does not move: along turns every plate at once (owner, 27 November 2026; guiding prototype
`docs/prototypes/faces/`).

- The studio on the island becomes a door onto the stack at Design; its walk-through room and its wall panels go (kept
  on a `before-` branch first).
- **The factory keeps its 3D line** as its own place, the process view: one wafer through its stations (owner, 27
  November 2026). It is redesigned for continuity, one camera with no cut: from the island into the line; the wafer on
  the line is your design, printed at Print; a station's *Go inside* zooms into its machine at work and on into your
  rung as made (deposit and etch the switch, Print the gate, Wires the block, Package the chip); what the line does
  comes back up the stack as the spread of the copies and yield.
- Arrange at the chip as designed *is* the recipe's `shape` and `where` genes; the community computer's plan is the chip
  rung as designed, your slice a tile in its block.
- The fab hands real things up the carry: the line's care sets the spread of the copies and the defects that give
  yield and the cost of a good chip (`chip.js`). *Perfect fails* made real. Built (#455): the care is a fine setting of
  the switch, three settings of the fab's engines (`CARE` in `src/data/path.js`). The print's dose sets the spread as
  its photon noise (`litho.js` `euv`), and a wider spread raises the lowest clean voltage, so more copies of a gate go
  wrong; the cleanroom's class sets the specks (`fabline.js` `isoLimit`, from `chip.js`'s defects for today's
  process); `chip.js` `dieOf` counts the whole dies and what a good one costs, a slower scanner making every wafer
  dearer. The etch engine is a Monte Carlo of one trench, too slow to run on every carry and a mean undercut rather
  than a spread, so it is not read yet.
- Questions on the faces: *Perfect fails* at the switch and gate as made and the block as designed (a late path);
  *Geometry* at the chip as designed; *Compute beats cleverness* at place and route; *Trust without inspection* at the
  gate's rules and checks; *Fight or use physics* at Print; *The next Moore's law* in the line's care; *Only humans* in
  Arrange; *Efficiency and use* in yield and cost.

**The ripple** (#694, 1 December 2026; plan #691: connect, don't add). An innovation applied is a dial let go on the rung
it enters, and what moved most is its ripple: no new page, no new picture. Built for the block's memory tier (#692): the
block's controls (as used and as made) hold *How it is made* (bonded on, built in place) and *Memory built on the logic*
(none, or any matter the switch engine knows, dropped where you like). Letting go is the same `setFine` as every dial,
so the carry rises from the block (the wave, off under reduced motion) and what moved most names the figures that moved
(MoS₂ built in place: the machine's and the mind's pace up 55%), each with a bar, better or worse by the verdict engine's
directions (`BETTER` in `src/engines/verdict.js`). Three things were added, all in `src/v2/stack/diffs.js` and `faces.js`:
a tier the engine refuses (`carry().refused`) is named first, on the block, with why (silicon's 1,050 °C anneal against the
wiring's 400 °C); the evidence the change rests on hangs under the first figure as badges by kind (the matter's fact and
the route's, from `facts.json`; the trip to the memory marked a guess); and the block as made draws the cross-section with
the tier on its wiring (bonds beneath it when bonded, dashed red and crossed out when refused) and its making's heat as a
gauge against the back end's limit, its figures the tier's matter and that heat. The phone keeps what moved most without
the bar or the badges (`docs/PHONE.md`). Not yet a dial: the entries of `src/data/inventions.js` whose changes the carry
cannot take yet; each becomes one more row of its rung's controls once the carry takes it.

**The memory beside the chip** (#1164, 9 December 2026) became one: the machine rung's row `mem`, HBM as today, sums
inside the memory (`hbm-pim`) or memory bonded on the accelerator (`zhbm`). PIM is read on its measured side (#700): its
62% is the whole energy of one workload, so the machine's energy and every fetch fall by it and the mind's energy an
answer with them, and the machine and the mind are marked a guess (one workload). zHBM is a maker's claim: on the
verdict nothing moves and its claim stands beside (`more.mem.beside`, said in what moved most as *not counted*); it counts
only when the claims are (`carry(stack, { claims: true })`). Both only while the memory stands beside the chip: with a
memory tier made on the logic, or computing near or in the memory, the choice is refused (`more.mem.refused`, `placed`),
said under the row, and nothing is counted twice.

**The guesses as dotted dials** (#825, 3 December 2026): the machine rung as used holds two guesses the carry leans on,
the heat a cold plate takes off a chip and the bits a second one bond carries, as dotted dials (`src/v2/stack/guess.js`,
`docs/ONE-WORLD.md`, "Pins, dials and guesses"). Held, the stack is a what-if (the verdict says so); let go, it springs
back. They are not fine settings: `setFine`, the address and the saved state never see them.

**The print route and the resist** (#824, 3 December 2026): two dials at the gate as made, where the four print entries
show (`multipattern`, `high-na`, `dry-resist`, `dsa`, each with its `choice`): *How it is printed* (one EUV exposure,
today's; three exposures; High-NA) and *The resist* (today's chemically amplified resist; dry resist; directed
self-assembly), each with its catch under it, its numbers worked out by `src/engines/litho.js` for your die (`routeOf`:
masks, steps, days, the line's pace, the spread, half a field stitched for a large die; `gainOf`, `sweetOf`), never
typed. They are fine settings `print` and `resist` (`CHOICES`, `EXAMPLE` today's), held by the switch rung in `FINE_OF`
like the line's care, since the first figure they move is the copies' spread (nothing beneath the rung that holds a
setting moves), and dialled where the entries show them (`printRows` in `src/v2/stack/view.js`). The carry runs the line
your stack asks for (`lineOf(care, fine)` in `src/engines/path.js` runs Print with the route and resist, so its spread and
pace are theirs) and prices the die as the Test station does (`testAt`: Print's route at the die's area, the scanner's
hours by the tool's price, the steps added), so a route changes the die's dollars and the cost of a billion transistors,
with a record and without. Letting one go is a dial let go: what moved most names what the line moved itself
(`madeMoves`: the copies' spread at the switch, the cost of a billion transistors at the chip, both better lower; the
rungs' contract `MOVED` often does not move at a working voltage), with the route's and the resist's facts as evidence
(the resist's gain a claim); the verdict says it moved and draws a dearer transistor as a cost. The cost of a billion
transistors shows on the chip as used too (`see` in `src/v2/stack/model.js`), not only as made.

**The dose** (#885, 4 December 2026): a third dial at the gate as made, under the resist: *The dose*, in mJ/cm², set
apart from the care so a resist can be printed at its own sweet spot (`sweetOf`: a dry resist's and self-assembly's near
20, today's near 60). Its choices (`CHOICES.dose`: 20, 30, 50, 60, 80, each a dose the scanner can be set to,
`EUV_RANGE`) follow *The care's*, the fine setting `dose` at none (`EXAMPLE.dose` null), which is the care's own dose, so
today's line and every chip's id are as before. Held at the switch beside the care and the resist (`FINE_OF`), it goes
into the plan as `dose` (`printOf`) and the Print station prints at it (`doseOf` in `src/engines/stations.js`); the care
then sets the air alone. The print's specks are laid down at that dose at every care and every resist (`printSpecks`,
#862's link, which before ran only for a resist chosen): a hurried line's thin dose and a careful line's heavy one cost
specks of their own, and a dry resist dialled down to 20 gains the yield its overdose at 50 lost, with a narrower spread
than today's and more wafers an hour. The catch under the dial says where the dose stands against the resist's sweet
spot and, against today's line, the dies its specks kill on your die, the copies' spread and the wafers an hour, as
ratios (the chip engine's `dieOf` through the Test station's `dieAt`). Letting it go is a line let go: what moved most
and the verdict read `madeMoves` as for the route and the resist (`lineSet` in `src/v2/stack/diffs.js`), with where the
fewest defects come (`litho-dose-sweet`) as evidence. The chip as made shows its yield in tenths of a per cent while
nearly every die is whole, so a die in a thousand is seen.

**What a readout shows** (#896, 4 December 2026; built with the default the night took after the decision's deadline,
which can be changed). Your stack is the lab's *Engineering* view of the machine: right in direction and ratio
(`docs/ONE-WORLD.md` §4). So a readout on a rung whose mark is below *Computed* (an idea drawn, or a guess: the gate,
the block, the chip, the machine and the mind, and any rung a fork replaces) shows its ratio to today's computer (the
lab's example, `X0`), rounded to two figures (×0.81), and today's own value once, rounded to one significant figure and
marked rough (*today about 700 MHz*), beside the ratio in the rung's card and in the keyboard mirror, never on the plates.
The switch (*Computed*) and the atom (*Real numbers*) keep their figures, and so do the faces the fab's engines compute
(the switch's spread, the gate's specks, the chip's yield and cost as made). Chances (1 in 10⁹) and words stay as they
are. Only what the view shows changes: the carry, the record, the ledger and the port (`carryOut`) keep the engine's
exact values (`bound`, `roughMark`, `two` and `roughOf` in `src/v2/stack/model.js`; the faces' rows through `figsOf` in
`faces.js`). **Fifty years of polish** (the dock: the clock, the five directions and people, *Grow a year*, *Five
years*, the agents) stands on *Every attempt* alone, its niche included, since it is an *Ensemble* panel (many attempts
over time); *Your stack* keeps the instrument, the verdict and what moved most.

**The verdict** (#796, 2 December 2026; the owner's pick from the prototype #668, which stays on the named branch
`claude/proto-668`). A dial's position never counts as a success; only the engine's verdict does
(`verdictOf(before, after, aim)` in `src/engines/verdict.js`, `docs/ONE-WORLD.md` §4). After a dial is let go, Your stack
draws the verdict both ways together, from `src/v2/stack/verdict.js`, in HTML and an SVG over the canvas (no words in the
scene), and it stands until the stack changes again (another dial, a gene, a recipe): a verdict is not a passing toast.
One line at the top of the picture says the verdict (*aim met*, *the limit moved*, *moved, but the limit did not*, *no
effect*) and what happened to the limit; it is grey unless the limit moved, then the lab's blue. With a rung open the
line stands under that rung's plate, where the dial was let go. **The wall:** the binding limit (the machine's heat or
its links, or a wreck at its broken rung) stands as a red wall on its rung, as far along the plate as the pace it
leaves (59% of the way at 59% of its pace), the part it takes off hatched; a wall that gave way to another stays as a
dashed ghost, its name struck through. **The cost:** every figure more than 5% worse (the engine's trade-off) stands in
red on its own rung, right of that rung's readouts, a chance as it now stands and what it was; with little room, only
the change. What improved stays in what moved most. A rung out of the picture holds its wall's name and its cost at the
edge it lies beyond, an arrow saying which. The example: from 0.70 V to 1 V the clock doubles (x2.16), and the verdict
is *moved, but the limit did not*: its heat appears as a wall on the machine at 59% of its pace, and the machine's and
the mind's pace are down 10%, both in red. The phone keeps all three, simpler: the line under the atom, the wall's name
over it, each cost as its change alone at its plate's corner, and nothing for a rung out of the picture. The prototype's
`?verdict=wall` and `?verdict=cost` are gone; both are always on. `window.__stack.verdict()` says what stands and where
it is drawn, and `letGo(k, v)` lets a dial go as a hand would (the smoke test's check, `scripts/smoke/stack.mjs`).

All of it shares **one record of your chip** (`docs/CHIP.md`): the design, the chip after each step of the line, and
the carry, read and written by every part; the studio's drafted die and the line's stations are designed in
`docs/prototypes/studio-fab/` (27 November 2026).

The chip as made shows what a billion of its transistors cost (#770): the carry's `rungs.chip.more.die.perBillion` (the Test station's own figure, dollars, kept with the die and not in the hands, #749), listed with the cost of a good chip, the yield and the die in `faces.js` `figsOf`, under the rung's mark (computed from the line); it moves with the line's care and the die's area.

## Building it

Each line is meant to become one task issue, in order.

1. **The contract as data and engine:** `src/data/path.js` (the seven rungs on the dive's level ids, contract fields,
   gene-to-rung table, fine settings) and `src/engines/path.js` (`carry`), ported from the prototype's `model.js`,
   with tests.
2. **One model for stack and recipe:** `recipeOf` and `stackOf`; each gene option's carry contract moves into
   `arch.js` beside its trait effects; one "against today" number, so the carry's and the engine's never drift apart.
3. **Mind as a level:** a home for it in the atlas and `places.js`, above the machine, without pretending it is a size.
   (Built, #445: a level of the data centre above its zoom, `ABOVE` in `src/data/places.js`, size `false` with its own
   readout; kept out of `INSIDE` and `DEPTHS`, so no view moves until step 4.)
4. **The stack view:** `src/v2/stack/` (camera, plates, pictures, the field) as modules loaded only when opened; words
   in `src/i18n/en/`; a DOM mirror of the canvas for the keyboard and screen readers; `#/stack`. (Built: `#/stack`, `#/stack/<rung>`,
   `#/stack/field`; the block plate holds the sums and the memory side by side, the chip its core; the field's
   attempts are the built recipes, the ledger's, the agents' run in your browser, and yours.)
5. **Marks and the card through the frame:** `lensesAt` and `MARKS` for the seven levels; Look, Do, Read. (Built, #447:
   each rung carries the lenses of its levels, `RUNG_LENS` in `src/data/frame.js`, the mind those of the data centre's
   building until something is filed at mind; the carry conditions, `RISES`, raise a question where what you built makes
   it real, weighed by `stackLenses` in `src/engines/frame.js`; a row may only raise a question that lives at its rung,
   so *Whole beats parts* rises at the gate when the block votes and *Compute beats cleverness* at the chip for a
   lookahead adder, and *Only humans*, which lives at none of the seven, waits. The marks stand on the plates as the
   plates' own pictures place them, rather than beside named parts as `MARKS` does. The stack wears the frame's card,
   `src/v2/stack/card.js`: Look the caption at the bottom left with its question leading to `#/read`, Do a rung's
   challenge with its controls in the side panel, Ask one question opened alone.)
6. **The field from the ledger:** champions per niche, attempts as points, credit for first attempts, what changed
   since your last visit. (Built, #448: every attempt on `#/stack/field` is an entry of the ledger grown again by the
   engine, beside the built recipes as landmarks (`src/engines/population.js`); each niche's champion carries a flag and
   its holder's name; the ledger credits the first attempt at a recipe nobody has built (`firstTry`); a line says what
   changed since your last visit, kept in this browser. The browser's own agents are gone: agents sweep from their
   own machines, through the port (`architecture_field`, `submit_architecture`) or `scripts/agent.mjs --arch`.)
7. **Lenses repaint the stack**, one at a time, starting with *Perfect fails*; then two lenses as a chain, fork, front.
   (Built, #449: *Perfect fails*, *Geometry*, *Fixed or fluid* and *Only humans* repaint every plate from the carry,
   `src/engines/stacklens.js`. Two held: a *chain* numbers the rungs the pair's measure climbs and lights each step
   past its line, the carry's wires between lit steps lit too (*Fight or use physics* × *Digital meets physical*: copies
   going wrong, lit from the switch up as the voltage falls); a *fork* splits every plate by a line you drag, your stack
   left of it and the same stack with the pair's gene forked right of it, each side drawn from its own carry (the option
   chosen in the card); a *front* is the field for two needs, drawn in the card: every attempt by its figure for your
   need across and a second up, the best compromises as a line, the corner nobody has reached shaded, your stack a dot.
   A pair climbs or splits by one measure: a lens of the pair that repaints, else heat for *The next Moore's law*,
   *Efficiency and use* and *Fight or use physics*, copies going wrong for *Digital meets physical*, *Whole beats parts*,
   *Trust without inspection* and *Compute beats cleverness*.)
8. **The ways in:** from the Lab, Hold's last block and the dive's chip; the lattice as an arrangement of the ladder;
   *Grow an architecture*'s race and map retired into the stack.
   (Built in part, #450: *Grow an architecture*'s own race and map of 400 retired, kept on the branch
   `claude/before-stack-2026-11`; its two challenges, the family tree, the curve and keeping an attempt in the ledger
   are played in the stack's Do for the whole stack (`src/v2/stack/grow.js`), a goal met there won like any other
   challenge, and the challenge's own page is a door showing its goal as it stands on your stack and leading into that
   Do (`src/v2/labs/arch.js`); its smoke checks moved to `scripts/smoke/stack.mjs`. The island's Lab offers *Your stack*
   beside *Go inside*; Hold's last block lands on the ladder (#524); every layer of the lattice opens its rung, and
   silicon, the spine, opens it from each of its cells. Then the rest of #450: the dive's chip, at rest, offers *Up your
   stack: machine, then mind* (on the picture beside the way in, and in the card; `riseOf` in `src/engines/way.js`), and
   the stack opens framed on its chip's rung, where the dive was, and rises to the machine with its card on Look; its
   own way up reaches the mind. The lattice is drawn as the ladder itself: its layers are the stack's plates up one
   spine at the left, each a way onto its rung; silicon stands beside them as the spine, each cell joined to its rung,
   the other matters its forks; every cell opens the rung of its row (`src/v2/lattice.js`).)
9. **Challenges as stepping stones** on their rungs, inking the plate's edge. (Built: a challenge's rung is the rung of the layer the lattice places
   it in, `rungOfChallenge`; a won one inks a square under its plate and shows in the rung's card.)
10. **The open genome's form** (after the first forks carry): a GitHub form and port tool to propose a gene option
    with its trait effects and carry contract, checked by tests. (Built, #452: a ledger entry of kind `gene`, complete
    by `proposalWhy` and `CONTRACT` in `arch.js`; the form `.github/ISSUE_TEMPLATE/gene.yml`; the port's
    `propose_gene`; `tests/genome.test.mjs`. A proposal shows under its gene in the stack and in the lattice's open
    column, marked a guess until it names a fact; the engine grows it once a pull request adopts it into `OPTIONS`.)

**Risks:** the first page's budget (load everything lazily); the fork figures are guesses and their mark must stay
visible; a canvas world needs its DOM mirror; the field must stay readable at full scale (untried plots faint, ink for
tried ones, few names).

**The first thing to nudge a visitor to try is the wreck:** graphene, or the voltage taken down until the mind forgets.
The stack teaches when something breaks.

## Open

- The atlas's Turn (`TWINS` in `src/data/atlas.js`, which the router reads) and the faces (`FACE_OF` in
  `src/data/path.js`) agree on every level's home step (a test keeps them so), but the faces say more: the switch as
  designed (one cell and its masks), deposit as making the switch, and test with the package at the chip. When the
  stack's faces are drawn, the Turn should be read from the faces so it is written once.

- The niche field's design at full scale (a candidate for one more creative round), and glyphs that tell recipes apart.
- A software rung (your instructions, an assembler, one program) now or later.
- Where the need sits in the end: it depends on how the framework settles.
- The rungs' names in the four languages.
