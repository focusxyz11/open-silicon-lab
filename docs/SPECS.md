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

Engines first: the harness's results are data, and there is no view yet.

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
| input and output | Body and world | conversions taken, and their energy: the core reads an 8-bit converter every tick (20 fJ × 2⁸ = 5.12 pJ a sample: `CONST.fom` of `src/engines/analog.js`, repeated as `FOM` in the harness because a lab's file may not be imported by a core engine, and tested to agree); the network's encoder is two comparators, each deciding one bit a tick (40 fJ each); its share of the total |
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

## Later tasks

A view of the results; a third implementation (analog, or light); a real recording beside the synthetic signal; more
specs (a keyword, a gesture, a pattern in a matrix).
