/* The first spec (#667, docs/SPECS.md): one sensor stream, detect each event. Data only, no words: the task in one line,
   and the plain statement that the signal is synthetic, live in docs/SPECS.md. The harness that makes the signal from
   this, runs every implementation on it and measures them is src/engines/spec.js.

   The signal, tick by tick: a baseline that wanders slowly (a sine of `drift.amp` over `drift.period` ticks), seeded
   Gaussian noise of `noise` steps rms, and events: a straight rise over `rise` ticks to an amplitude drawn from `amp`,
   then an exponential decay with time constant `decay` ticks. Rounded and clipped to the converter's 8 bits (0..255).
   The events' onsets are drawn once from the seed, in each half of the stream separately (`halves`: first onset `lead`
   ticks into a half, gaps drawn from `gap`, none closer than `tail` ticks to the half's end), so a detector can be tuned
   on the first half and scored on the second without one event straddling the two.

   Two variants share the onsets, the amplitudes and the noise; only the event's shape changes. A: short events (a fast
   rise, a quick decay), B: longer, slower ones. `window`: how long after an onset a detection still counts as finding
   it, per variant (ticks).

   The implementations' settings (`core`, `snn`): the grids each is tuned over (on the first half of the stream only),
   and the fixed parts of each design. */

export const EVENT = {
  id: 'event',
  seed: 667,
  length: 4000,        /* ticks: four seconds */
  rate: 1000,          /* ticks per second: one sample a millisecond */
  bits: 8,             /* the converter's resolution: values 0..255 */
  baseline: 64,
  noise: 8,            /* rms, in converter steps */
  drift: { amp: 16, period: 1500 },
  amp: [40, 100],      /* each event's height above the baseline, drawn evenly */
  halves: { lead: 60, gap: [100, 150], tail: 100 },
  variants: {
    A: { rise: 2, decay: 6, window: 16 },
    B: { rise: 12, decay: 30, window: 40 }
  },
  /* the programmable core: one sample a tick, a budget of cycles for each */
  core: {
    cyclesPerTick: 64,
    adc: 0x1000,       /* the converter's register: the harness puts each tick's sample here */
    mail: 0x1004,      /* the mailbox: the program writes the tick of each detection here */
    grid: { th: [16, 24, 32, 40, 48], kf: [1, 2], kb: [3, 4, 5, 6] }
  },
  /* the spiking population: a send-on-delta encoder (two comparators, up and down), six neurons that differ only in
     their gain (gain g with threshold 1 is threshold 1/g), and one readout neuron that fires when enough of them do */
  snn: {
    gains: [0.5, 0.4, 0.33, 0.28, 0.25, 0.22],
    readoutLeak: 0.5,
    dead: 30,          /* ticks the readout rests after a detection, as a real neuron does after it fires */
    grid: { delta: [8, 12, 16, 24], leak: [0.05, 0.1, 0.2, 0.35, 0.5], k: [1, 2, 3, 4] }
  },
  /* compute in memory (#1200): a delay line of held samples and one column of cells that weighs them, +1 on the newest
     n and -1 on the n that came g ticks before them; two comparators read the column's current. chip: the seed of the
     lab's own chip, each cell's offset from its weight drawn from it once */
  cim: {
    chip: 1,
    grid: { n: [1, 2, 4, 8], g: [0, 2, 4, 8], th: [16, 24, 32, 40, 48] }
  },
  /* p-bits (#1200, the prototype): n p-bits each hear the difference of two held samples lag ticks apart, flip at random
     leaning by beta toward 1 when it passes the threshold; the readout fires when k of them are 1 in the same tick */
  pbit: {
    n: 8, seed: 11, dead: 30,
    grid: { lag: [1, 2, 4, 8], th: [16, 24, 32, 48], beta: [0.1, 0.3, 1], k: [2, 4, 6] }
  }
};

export const SPECS = { event: EVENT };
