# Tried or verified: the verdict on Your stack (prototype for #668)

This prototype lives on the branch `claude/proto-668` only, never on `main`. It shows how the engine's verdict
(`src/engines/verdict.js`, built for #668) could look on Your stack. There are two options for the owner to choose
from. The view itself follows as its own task once the owner picks one.

Built by Claude Opus 5.5 in the nightly build of 1 December 2026. AI (Claude) wrote all of it.

## How to open it

Serve the branch (`npm start`) and open:

- `http://localhost:8000/?verdict=wall#/stack`: option A, the wall
- `http://localhost:8000/?verdict=cost#/stack`: option B, the cost

Without `?verdict=`, the stack is unchanged: `src/v2/stack/view.js` loads this folder only when the parameter is
there. Set a dial (the voltage on the switch, the cooling on the machine), let it go, and the verdict stands until
your next change. In the console, `__verdict.tryFine('V', 1)` does the same as setting the voltage to 1 V and
letting it go.

## What both options show

One line at the top of the picture: the verdict and what happened to the limit. The verdict is one of four:
*aim met*, *the limit moved*, *moved, but the limit did not*, *no effect*. The line is grey when the limit did not
move and the lab's blue when it did. A dial's position never turns it blue. On a phone the line stands under the
atom, where the picture has room.

## A, the wall

The binding limit is drawn as a wall standing on the rung it binds. For the machine's links or heat, that is the
machine. For a wreck, it is the broken rung. The wall stands as far along the plate as the pace it leaves: at 59%
of its pace, 59% of the way along. The part it takes off is hatched red. When a wall gives way, a dashed ghost of it
stays, with its name struck through.

## B, the cost

Every figure more than 5% worse is drawn on its own rung, beside that rung's readouts, in red. A chance is given as
it now stands and what it was ("1 in 10⁵ · was never"). What improved stays where *what moved most* already says it
(`src/v2/stack/diffs.js`). If the lab's ghost run has its dial on the same row, the dial steps aside while the
verdict stands. On a phone only the change is shown ("↓ 10%"), at the plate's corner, beside the figure's readout.

## The shots

At 1280 px by night and 390 px by day, after the voltage is set from 0.70 V to 1 V on the lab's example. The clock
doubles (x2.16). The machine does 10% less, because its heat now binds at 59% of its pace. That is the case #668 is
about: a dial that seems to help, and the engine saying the limit did not move.
The branch `pr-shots`, folder `task-verdict/`, holds:

- `proto-668-wall-1280-dark.png`, `proto-668-wall-390-light.png`
- `proto-668-cost-1280-dark.png`, `proto-668-cost-390-light.png`
- `proto-668-wall-limit-1280-dark.png`: a stacked machine with memory near, its cooling changed from a cold plate to
  coolant in the silicon. Its heat gives way, and the verdict is *the limit moved*.

## Files

- `verdict.js`: the overlay (`mount(root, mode)` gives `judge(before, after, aim)` and `place(...)`)
- `verdict.css`: its styles, loaded by `verdict.js`
- `src/v2/stack/view.js`: the hook, a few lines behind `?verdict=`
- `src/i18n/en/stack.json`: the words `sk.verdict.*`, English only (the `stack` area is not in `DONE`)
