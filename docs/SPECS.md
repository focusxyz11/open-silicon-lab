# One spec, many architectures

**Can one task be solved by machines built on different principles, and compared fairly?**

To explore other ways to compute, it is not enough to combine predefined parts and compare the scores the lab's own
models give them. The lab sets a common task, a *spec*. Machines built on different principles (digital logic,
spiking neurons, analog circuits, light, or a mix) each solve it, all of them run on the same input through the same
harness, and every figure they produce carries its mark of how true it is. In short: one spec, many architectures,
shared evidence (#667).

This serves the first priority, the next architecture (`docs/ROADMAP.md`, "First"). The ledger's *hearing* machine
compares plans that a model scores; a spec compares runs on the same input. Three core questions become measured
columns here instead of separate demos: **Body and world** (the cost of input and output), **Time** (latency and the
timing of events) and **Emergence** (a population of neurons detecting together).

The harness's results are data (`src/engines/spec.js`); the level view draws them as the machines' rows of the grid
(#1201, below).

## The format of a spec

Every spec says six things:

1. **The task**, in one line.
2. **The input**: a signal, seeded and reproducible, so every run sees exactly the same numbers.
3. **The labels**: where the answers really are (here, where each event begins).
4. **The harness**: what is measured, and how (`src/engines/spec.js`).
5. **The metrics**: named as NeuroBench names them, split into *correctness* and *complexity*, so results can be
   compared with outside work.
6. **The rule**: every implementation runs on the same input through the same harness; every figure carries its
   fidelity mark (`src/data/fidelity.js`); and an implementation is tuned on one part of the input and scored on
   another, never on what it was tuned on.

A spec is data only (`src/data/specs/<id>.js`): numbers and ids, no words. Its words live here.

## The first spec: `event`

**The task: one sensor stream; detect each event.**

**The signal is synthetic.** It is made by the harness from a seed, not recorded from a real sensor. A real recording
is a later task. The signal is marked *idea* (`{ f: 'idea' }`), and every figure computed from it is the lab's model
on a made-up stream, not a measurement of any chip.

The choices (all in `src/data/specs/event.js`):

| | |
|---|---|
| Length | 4,000 ticks (four seconds) |
| Sampling rate | 1,000 ticks a second: one sample a millisecond |
| Converter | 8 bits, values 0 to 255 |
| Baseline | 64, wandering slowly: a sine of 16 steps over 1,500 ticks |
| Noise | Gaussian, 8 steps rms, seeded (seed 667) |
| Events | 31, onsets drawn from the seed with gaps of 100 to 150 ticks, heights 40 to 100 steps above the baseline |
| Event shape, variant A | a straight rise over 2 ticks, then an exponential decay with a time constant of 6 ticks |
| Event shape, variant B | longer and slower: a rise over 12 ticks, a decay of 30 ticks |
| Detection window | a detection counts if it comes from the onset to 16 ticks after (A), 40 ticks after (B) |

The two variants share the onsets, the heights and the noise; only the event's shape changes. The onsets are drawn
in each half of the stream separately, and no event comes close to the middle, so an implementation can be tuned on
the first half and scored on the second without one event straddling the two.

## The harness

`src/engines/spec.js`. `signalOf(spec, variant)` makes the stream (`{ x, labels }`); `compare(spec)` makes each
variant's stream once and hands the same array to every implementation; `runImpl` tunes, measures and adapts one of
them; `measure` returns every metric as `{ v, f, by, fact? }`.

| Metric | What it is | How it is measured |
|---|---|---|
| precision, recall, F1 | correctness | against the labels; a detection finds at most one onset, the earliest it can; with no detections precision is 0, never NaN |
| latency | how late | ticks from onset to detection, mean and worst; for the core also the cycles into that tick |
| footprint | complexity | bytes: the core's program words and the registers it uses (4 bytes each); the network's weights, potentials and settings (16-bit numbers, 2 bytes each) |
| operations | complexity | the core's instructions (the simulator's own count); the network's events, one for each spike that reaches a neuron and one for each spike sent |
| activation sparsity | complexity | the share of possible work not done: 1 − events ÷ (inputs × neurons × ticks) for the network; 0 for the core, which works out every sample |
| energy | the lab's model | operations × (a register access + an add) = 0.12 + 0.18 = 0.30 pJ (45 nm, 16-bit; `E16` in `src/engines/paradigms.js`, fact `energy-moving-data`), marked *computed* |
| input and output | Body and world | conversions taken, and their energy: the core reads an 8-bit converter every tick (20 fJ × 2⁸ = 5.12 pJ a sample: the converter's figure of merit, a marked guess with one home in `src/data/converter.js` that the analog lab's engine and the harness both read, #960); the network's encoder is two comparators, each deciding one bit a tick (40 fJ each); its share of the total |
| adaptability | what changes | run on variant B with A's settings; tune again on B's first half; count what had to change (the core: program words that differ; the network: settings that differ) and the F1 before and after |

What is left out, the same way on both sides: fetching instructions, moving spikes between neurons, the neurons'
leak (in hardware worked out when a spike arrives, or by the circuit itself), and the power drawn while idle. The
converter's figure and the comparator's are the lab's illustrative values (`analog.js` names them), not a part's
datasheet.

## The two implementations

**1. A program on the lab's RISC-V core.** It runs on the core of `src/engines/riscv.js`, with every add, subtract,
compare and branch going through 32 copies of the plan's ALU slice (`src/engines/alu.js`; the tests check this core
passes every one of the core's test programs). The harness puts each tick's sample in the converter's register
(address 0x1000) and wakes the program; the program reads it, updates a fast and a slow running average with shifts
and adds (RV32I has no multiply), and writes the tick to a mailbox (0x1004) when the two part by more than a
threshold. After a detection it waits until they come back within half the threshold. It ends each tick on
`ebreak`, which the harness takes as "wait for the next sample" (the simulator has no `wfi`). Every tick has a budget
of 64 cycles; a tick that goes over is counted as an overrun, never hidden. Its settings, tuned: the threshold and
the two averages' lengths.

**2. A small population of spiking neurons.** A send-on-delta encoder turns the stream into spikes: a spike up (or
down) when the signal has moved a step above (below) the level of the last spike. Six leaky integrate-and-fire
neurons (`lif` in `src/engines/paradigms.js`) hear both channels, adding for a spike up and taking away for a spike
down. They differ only in their gain: `lif` takes one threshold and one leak per call, so a population with different
thresholds is written as different gains with threshold 1 (gain *g* is threshold 1/*g*), in one call. A readout neuron
hears all six and fires when *k* of them fire close together; it then rests 30 ticks. Its settings, tuned: the
encoder's step, the neurons' leak and *k*.

**Tuning.** Each implementation tries every setting of a small grid (in the spec's data) on the first half of
variant A, keeps the one with the best F1 there (a tie goes to the fewer operations), and is scored on the second
half. A test checks that changing the second half does not change the settings chosen.

## The first results (1 December 2026)

Variant A, scored on the second half (15 events). The energies are the lab's model, not a measurement; the signal is
synthetic.

| | RISC-V core | Spiking population |
|---|---|---|
| Settings (tuned on the first half) | threshold 16, averages 2 and 8 ticks | step 12, leak 0.2, *k* = 1 |
| Precision · recall · F1 | 1 · 1 · 1 | 1 · 0.87 · 0.93 |
| Latency, mean (worst) | 0.67 ticks (1), and 17 cycles into the tick | 1.8 ticks (2) |
| Footprint | 176 bytes | 62 bytes |
| Operations (whole stream) | 56,303 instructions, 14.1 a tick | 6,689 events, 1.7 a tick |
| Activation sparsity | 0 | 0.91 |
| Energy of the work | 16.9 nJ | 2.0 nJ |
| Input: conversions, energy | 4,000 samples at 8 bits, 20.5 nJ | 8,000 one-bit decisions, 0.32 nJ |
| The converter's share of the total | 55% | 14% |
| Worst tick, overruns | 17 of 64 cycles, none | |
| **Variant B** (slower events): F1 with A's settings | 1 | 0.93 |
| What had to change | nothing (0 of 32 words) | 2 of 11 settings (step 16, leak 0.05) |
| F1 after, latency after | 1, 5.3 ticks | 0.97, 7.7 ticks |

What the numbers say, as questions rather than answers:

- On this stream the core is exact and the population misses small events; the population does its work for an
  eighth of the core's operations, and its input costs a sixtieth. Which matters more, and for which sensor?
- The core's converter costs more than all its thinking. What would change if the core slept between events, or
  if the converter took fewer bits?
- The population's best *k* was 1: on this input one neuron was enough, and detecting together did not help. Would
  noisier input, or events of more shapes, change that?
- The core needed no change for slower events, only time; the population had to be retuned. Is that a property of
  the principles, or of these two small designs?

## The third machine: compute in memory, picked by evidence (#1200, 9 December 2026)

**3. Compute in memory: an analog array.** The sensor's voltage is held, tick by tick, on a row of sample-and-hold
cells (a delay line of charges). One column of memory cells weighs each held sample by its conductance, and the
currents add on one wire: the weighted sum is the array's physics (Ohm's law, then Kirchhoff's), not a program. The
weights are +1 on the newest *n* samples and −1 on the *n* that came *g* ticks before them, a box difference (the
recent level against an earlier one), so a flat line sums to nothing and every weight is one cell. Each cell is off its
weight by a share drawn once per chip: the lab's 2% (`bits.js CIM_ERR`, the guess `cim-room` with its range, the
mismatch model of `paradigms.js crossbar`). Two comparators read the column every tick, against reference currents: one
detects when the difference passes *n* times the threshold, one re-arms it when it falls back under half. There is no
converter at the input: the array takes the voltage as it is (the stream's 8-bit values stand in for it; their rounding,
0.3 steps rms, is small beside the noise). Its settings, tuned: *n*, *g* and the threshold. `runCim` in
`src/engines/spec.js`; its settings grid in `src/data/specs/event.js`.

Counted: every cell read and every held sample written is one operation, at the lab's guess of a cell's energy (0.01 pJ,
`E_CELL`, the array's figure of `paradigms.js cimEnergy`; marked `cim-cell` in `SPEC_GUESSES`, from 0.001 to 0.1 pJ); the
two comparators a tick are its conversions (40 fJ each, as the spiking neurons' encoder). Left out: the held charge's
droop, the column's own noise, the wires' resistance. What has to change for variant B is counted in cells: those whose
weight differs between the two settings.

**The two candidates.** Both had engines in the lab and both were run through the same harness, tuned on the first
half of variant A and scored on the second:

| | Compute in memory | P-bits (the prototype) |
|---|---|---|
| The machine | the box difference above, in one column of cells | eight p-bits, each hearing the difference of two held samples *lag* ticks apart and flipping at random, leaning by β toward 1 when it passes the threshold; the readout fires when *k* are 1 in the same tick |
| Settings (tuned) | *n* = 1, *g* = 2, threshold 40 | lag 4, threshold 48, β 0.3, *k* = 4 |
| F1 on A | 0.94 | 1 |
| Energy of the work | 0.12 nJ (a guess, marked, with its range) | 3.2 nJ (0.1 pJ an update: `paradigms.js E_UPDATE`, illustrative, no mark; the pick does not rest on it) |
| Does its own mechanism detect? | yes: the weighted sum in the array is the detector | no: the same analog front read by one plain comparator (β = 1000, no randomness) also scores F1 = 1. The difference of the two held samples does the detecting; the p-bits' sampling adds nothing to it |

**The pick: compute in memory.** The issue's three tests: (1) it runs on its own mechanism, the array's sum, while the
p-bits on this task are a noisy comparator behind an analog subtraction (p-bits sample the answers of hard problems,
`src/engines/pbitnet.js`; detecting an event is not one); (2) its marks are honest: the cells' spread and a cell's energy
are both marked guesses with ranges, while the p-bit update's energy has none; (3) it shows a real trade-off against the
other two (below), not a predetermined winner. The evidence did not need the default (compute in memory if even). The
p-bits' prototype is kept on the branch `claude/proto-flagship-pbit`.

## The three results (9 December 2026)

Variant A, scored on the second half (15 events). The core's and the population's figures are unchanged since 1
December.

| | RISC-V core | Spiking population | Compute in memory |
|---|---|---|---|
| Settings (tuned on the first half) | threshold 16, averages 2 and 8 ticks | step 12, leak 0.2, *k* = 1 | *n* = 1, *g* = 2, threshold 40 |
| Precision · recall · F1 | 1 · 1 · 1 | 1 · 0.87 · 0.93 | 0.88 · 1 · 0.94 |
| Latency, mean (worst) | 0.67 ticks (1) | 1.8 ticks (2) | 0.47 ticks (1) |
| Footprint | 176 bytes | 62 bytes | 18 bytes (two cells, four held samples and three settings, counted at 2 bytes each) |
| Operations (whole stream) | 56,303 instructions | 6,689 events | 12,000 cell reads and writes |
| Energy of the work | 16.9 nJ | 2.0 nJ | 0.12 nJ (a guess: 1.2 nJ at its range's top) |
| Input and output, energy | 20.5 nJ (a converter) | 0.32 nJ (two comparators) | 0.32 nJ (two comparators) |
| Its share of the total | 55% | 14% | 73% |
| **Variant B**: F1 with A's settings | 1 | 0.93 | 0.64 |
| What had to change | nothing (0 of 32 words) | 2 of 11 settings | 7 of 8 cells (*n* = 4, *g* = 2, threshold 24) |
| F1 after, latency after | 1, 5.3 ticks | 0.97, 7.7 ticks | 1, 5.1 ticks |

What the third column asks:

- The array is the cheapest and the quickest, and its comparators now cost more than its thinking. Is its edge the
  physics, or the guess of a cell's energy? At ten times the guess its work still costs less than the population's
  input-and-work together, but no longer by much.
- It raised two false alarms where the core raised none, and slower events broke it until most of its cells were
  written again. What would a column of several kernels, one for each shape, cost?
- Each copy's cells stray differently. At *Ensemble* (below) a small spread keeps every copy at the bar and four
  times the spread breaks most of them: the core, whose program copies exactly, does not care.

## The three machines at their levels (#1201, 9 December 2026)

Each machine is a row of the grid (`src/data/levels.js`, `core`, `snn`, `cim`; #1187 decision 3: a new row only for
the flagship's machines), drawn by the level view's machines (`#/level/<machine>/<level>/<part>`,
`src/v2/levels/machines.js`) from `src/engines/speclevels.js`, and climbing the same five judges on the same task, with
today's computer, the core, as the bar:

- **Principle** (*Does physics allow it?*): the closed form of one tick's energy by each mechanism, against how busy
  the input is: the core works out every sample (14 instructions a quiet tick, `CORE_STEPS`, and its converter), the
  neurons pay for each spike that arrives, the array reads its cells every tick. All three on one chart, beside the
  floor of one decision (kT ln 2). You set the activity and the core's converter bits. *Computed* (speclevels).
- **Intuition** (*Can you see how it works?*): one event of the stream, larger than life, with each machine's inner
  signal as its engine runs it (the core's two averages, the spikes and the neurons that fire, the column's current
  against its threshold). Every figure rough, marked ~, and never fed to another level (a test paints every event and
  checks no result moved). You set which event. *Idea drawn*.
- **Engineering** (*Does it beat today on the trade-offs?*): the harness above, one run for all three, as a scorecard
  in proportion. A machine beats today when its F1 on both variants (B tuned again) is within 0.1 of the core's and
  its energy, work and input together, is lower; on this stream both do. You set the stream read: A, B with A's
  settings, B tuned again. *Computed* (spec).
  It opens with its **challenge** (#1237, `speclevels.js challengeOf`), before any explanation: *one setting for both
  kinds of event, short and slow: miss none, raise few false alarms, and spend less than today's core.* You set your
  machine from its own grid (the core also its converter's bits, three to eight); the harness runs that one setting
  on both streams, each scored on its second half, and passes it when it finds every event (recall 1) with F1 at least
  0.9 on A and on B, for less energy than the core as the harness tuned it (by a twentieth at least: Engineering is
  right in ratio, not in the last digit). Your setting is your machine's row of the scorecard, against the other two
  as the harness tuned them. Each machine starts short, for its own reason: the core catches both but costs its own
  37 nJ (fewer bits are its way down), the spiking neurons miss some events, and the array tuned on short events
  finds only 60% of the slow ones. No setting wins both streams (the cheapest that catches A is not the cheapest that
  catches B, for all three: `winnerOf`, tested), and among the settings that pass a cheaper one answers later (the
  core: 17.6 nJ in 5.3 ticks to 22.1 nJ in 4.2; the neurons: 3.83 nJ in 4.3 ticks or 3.89 in 4.2; the array: 0.44 nJ
  in 6.3 ticks or 0.52 in 3.9). Which trade to keep is the person's, so your best is kept as a front: a passing try is
  credited, "a new best", when nothing you tried before beats it on both energy and delay (`frontOf`, `credited`; kept
  for the visit, as the transistor's challenges keep theirs). The climb's verdict stays the harness's own tuning: a
  dial's position never counts (#668). Crediting the climb on the ledger is #1236.
- **Exact** (*Does a real tool agree?*): only the core has one. Its ALU slice, the arithmetic every instruction goes
  through, was proved equal to its truth table by Yosys (the ledger's reality entry `2026-12-01-reality-alu`: 15
  cells against the lab's 22); the view reads the verdict from the ledger, and the mark is lifted to *Checked* by it
  (`reality.js markOf`), as a challenge's is. The program's timing and the converter are not checked. The spiking
  neurons and compute in memory have no real tool yet: their Exact is open in the strip and in the climb, the
  frontier, an open job, never filled with a guess.
- **Ensemble** (*Does it survive a chip's worth of copies?*): 24 seeded copies of each machine, each off its design by
  the spreads of `SPEC_GUESSES` and `CIM_GUESSES` (the core's converter: offset 1 step and gain 1%; the neurons: gain
  5%, comparators 1 step; the array: its cells 2%, comparators 1 step), run with the settings tuned on the lab's own
  chip, as a chip would ship. It passes when nine copies in ten keep F1 at 0.9. As made, at the guesses' own spread,
  all three pass; you set the spread from half to four times, and at four times the array keeps 11 of 24, the neurons
  15, the core all.
  **Over years** (#1237): each copy's parts stray further as they age, as the square root of the years (a random walk,
  each copy's wear drawn from a stream of its own, so year 0 is the copies as made), by the wear guesses of
  `SPEC_GUESSES` (`speclevels.js WEAR`): a memory cell's weight 1% a year (`spec-cell-drift`), a neuron's gain 1%
  (`spec-neuron-drift`), a comparator's offset a quarter step (`spec-cmp-drift`: the neurons' encoder, the array's
  readout, the core's converter), each with its range; the spread dial multiplies them too. The core's program has
  nothing analog to drift (how far its logic slows with age is not modelled; it uses at most 17 of its 64 cycles a
  tick, `coreSlack`), and its converter's drifting offset
  cancels in its two averages: all 24 copies keep the bar at twenty years. The verdict is taken at ten years: the
  array keeps 22 of 24 and passes; the spiking neurons keep 20 of 24 and fall under the bar, at these guesses (they
  stood at 23 as made). You pick the year (as made, 1, 2, 5, 10, 20); *Mechanism* draws each copy's F1 year by year,
  *Model* the share kept against the bar, on a square-root scale of years. *Idea drawn*.

How high each machine climbed: the core all five; the spiking neurons and compute in memory to Engineering, Exact open.
Still to come: crediting each climb on the ledger, as Invent a transistor's is (#1236); a real tool for the other two
(a neuromorphic simulator, an analog circuit simulator); a fact for any of the wear guesses.

## Later tasks

A real recording beside the synthetic signal; more specs (a keyword, a gesture, a pattern in a matrix); a machine
built on light.
