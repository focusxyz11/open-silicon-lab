/* The lab's ghost run (#577, docs/ONE-WORLD.md §5): one chain of consequences written as data, for a newcomer to follow
   or ignore and as a test fixture. It is never the default path and never a guide: a later view shows it as a ghost
   beside your own stack. Data only, no words; written by Claude Opus 5.5 in the nightly build of 29 November 2026 from
   the table Claude Fable 5.2 reviewed, every link rebuilt from what the engines return.

   Every link is what the engines compute: tests/thread.test.mjs plays the links in order on the lab's example (today's
   recipe, src/engines/arch.js TODAY, with the fine settings of EXAMPLE in src/data/path.js) through the carry
   (src/engines/path.js carry) and fails if any expectation or rising question does not hold.

   START: where the ghost begins, the lab's example carried, and the questions already risen there (since #568 also
   Emergence at the gate, memory from loops of gates, and at the mind, a network answering far above a guess).
   THREAD: the links, in order. Each is
     id       its name
     from     the link it branches from ('start', the lab's example), if not the link before it
     do       what the ghost changes: { fine, value } (a fine setting, FINE_OF in src/data/path.js) or { gene, value }
              (a gene of the recipe, src/engines/arch.js GENES)
     at       where the ghost looks once it has: the rung where what the link is about shows (src/data/path.js RUNGS),
              and the stage of the chip's life when the link crosses it (along keeps the rung: src/engines/path.js
              alongTo; the rung must have a face at that stage)
     expect   conditions on the carry after the change, each one of:
                a carry condition as RISES writes them (src/data/frame.js; read by whenOf, src/engines/frame.js):
                  { hand, over | under | below }, { more, is | over }, { fine, is }, { margin }, { all }, { any } ...
                { hand | more, near }   within TOL of this value (or the condition's own tol, a share of it)
                { hand | more, fell }   fallen by this share against the carry before the link (rose: risen by it),
                                        within TOL of that share: a small change of the model keeps it, a change of
                                        direction breaks it
     rises    the questions that rise at the link: { q, at }, a question (QUESTIONS in src/data/frame.js) at a rung, by
              a row of RISES that holds now and held on the carry before the link at none of that rung's rows
     holds    questions risen before that still stand: { q, at }
     whatIf   a guess asked about at the link (src/data/fidelity.js GUESSES, src/engines/path.js carry(stack,
              { assume })), with what the what-if answers: { assume, expect }; asked, never kept
     turn     the turn of the main thread the link reaches (TURNS in src/data/turns.js, read by src/engines/turns.js
              turnOf on the stack once the link is taken; #850). START's turn is the example's own. The ghost reaches
              walls and moving only: src/data/turns.js THREAD_NOT says which it does not reach and why

   What the chain says, link by link (the words a view will give it are its own):
     lower    the switch's voltage from 0.70 V to 0.40 V: the clock falls from 731 to 93 MHz, answers a second from
              425,000 to 80,000; the chip's energy an instruction falls 67%, the mind's energy an answer about 2%,
              because nearly all of an answer's energy moves numbers (96% at the start). Speed breaks before
              correctness. 0.40 V is already within 0.1 V of the lowest clean voltage (0.34 V), so Fight or use physics
              rises at the switch here (the reviewed table had it as a second link, below 0.44 V; lowering to 0.40 V
              crosses that line on the way)
     edge     0.35 V: copies of a gate start to fail, more than one in 10^12: Perfect fails rises at the gate
     wreck    0.32 V: instructions go wrong; the mind is right 24% of the time: Brain or copy rises at the mind, and
              Perfect fails at the block, its sums wrong more than once in 10^9
     careful  along to the gate as made: the print's care set to careful narrows the copies' spread, and at the same
              0.32 V the mind is right 75% of the time; the chain crosses the chip's life, and the network's ability
              comes back: Emergence rises again at the machine (#568), its answers far above a guess
     hot      a branch from the start: 1 V instead. The machine makes 253 W a cm², more than the guess of what a cold
              plate takes (150), so it runs at 59% of its pace: Geometry rises at the chip, where the heat is made
              (#618, the row geoHeat of RISES), and still stands at the machine (its moving share, from the start).
              What if a cold plate took 300, it would run at full pace */

/* the share a near or fell may be off by, unless a condition gives its own */
export const TOL = 0.1;

const Q = (q, at) => ({ q, at });

export const START = {
  recipe: 'today', fine: {}, turn: 'walls',
  holds: [Q('dig', 'atom'), Q('geo', 'block'), Q('trust', 'chip'), Q('geo', 'machine'), Q('emerge', 'gate'), Q('emerge', 'mind')]
};

export const THREAD = [
  { id: 'lower', turn: 'moving', do: { fine: 'V', value: 0.40 }, at: { rung: 'switch' },
    expect: [
      { hand: 'chip.clock', near: 93e6 }, { hand: 'chip.clock', fell: 0.87 },
      { hand: 'mind.aps', near: 80000 }, { hand: 'mind.aps', fell: 0.81 },
      { hand: 'chip.energy', fell: 0.67 },
      { hand: 'mind.energy', fell: 0.02, tol: 0.5 },
      { hand: 'machine.moveShare', over: 0.95 },
      { margin: 0.1 },
      { hand: 'gate.fail', under: 1e-12 }, { hand: 'mind.right', near: 0.972, tol: 0.01 }
    ],
    rises: [Q('physics', 'switch')], holds: [Q('geo', 'machine')] },
  { id: 'edge', turn: 'moving', do: { fine: 'V', value: 0.35 }, at: { rung: 'gate' },
    expect: [{ hand: 'gate.fail', over: 1e-12 }, { hand: 'mind.right', near: 0.972, tol: 0.01 }],
    rises: [Q('perfect', 'gate')], holds: [Q('physics', 'switch')] },
  { id: 'wreck', turn: 'moving', do: { fine: 'V', value: 0.32 }, at: { rung: 'mind' },
    expect: [{ hand: 'chip.wrong', over: 1e-3 }, { more: 'mind.lam', over: 0.5 }, { hand: 'mind.right', near: 0.24 }],
    rises: [Q('copy', 'mind'), Q('perfect', 'block')], holds: [Q('perfect', 'gate'), Q('physics', 'switch')] },
  { id: 'careful', turn: 'moving', do: { fine: 'care', value: 2 }, at: { rung: 'gate', stage: 'make' },
    expect: [{ hand: 'switch.sigma', fell: 0.21 }, { hand: 'gate.fail', fell: 0.84 }, { hand: 'mind.right', near: 0.75 }, { fine: 'V', is: 0.32 }],
    rises: [Q('emerge', 'mind')], holds: [Q('perfect', 'gate'), Q('copy', 'mind')] },
  { id: 'hot', turn: 'moving', from: 'start', do: { fine: 'V', value: 1 }, at: { rung: 'machine' },
    expect: [{ hand: 'machine.heat', near: 253 }, { more: 'machine.pack.limit', near: 150 }, { more: 'machine.pack.by', is: 'heat' },
      { more: 'machine.pack.pace', near: 0.59 }, { hand: 'gate.fail', under: 1e-12 }],
    rises: [Q('geo', 'chip')], holds: [Q('geo', 'machine')],
    whatIf: { assume: { 'heat-limit': 300 }, expect: [{ more: 'machine.pack.pace', near: 1, tol: 0.001 }, { hand: 'machine.heat', near: 253 }] } }
];
