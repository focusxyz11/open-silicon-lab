# Registers and the thread: the prototype (round two: the gate)

The day session of 3 December 2026, for two issues at once, since both change how you move through your machine:
**#876** (the *Register* move, on the gate and on Your stack) and **#852** (the thread line on the bar; predict, then
reveal, at the turn `moving`). Built by Claude Opus 5.5 with the owner. Open `index.html` (built by `build.mjs` from
`src/`). It is a prototype to learn from, not part of the site: it does not follow the lab's rules for words, styles or
loading, but **every number on it is the lab's own**: `carry()` (`src/engines/path.js`) on today's recipe at your
voltage, with the switch engine under it; `vote.js` for the copies; and a real Yosys run for *Build*. `src/model.js`
adds only how each register is allowed to show them (`docs/ONE-WORLD.md` §4).

## What to look at

**Round two (the owner, 3 December 2026):** the first round drew the switch as five different pictures, held together by
a dashed outline, and the registers read as five different systems, hard to compare; and a single switch had little
to show in *Structure* and *System*. So the object is now **the gate**, drawn **once**: every register keeps the same
drawing line for line and only adds what it may say on it and what moves. The gate also has something real behind every
register: `carry()` for *Trade-off*, the Reality Port's Yosys for *Build*, `vote.js` for *System*.

1. **The gate, one drawing in five registers** (keys 1 to 5, or the strip). *Explain*: watch which of the four switches
   open for each pair of inputs, and the current find its way (the page's one motion); no numbers. *Structure*: the
   same four switches, framed as made of the rung below, two pulling the output up and two in a row pulling it down,
   and the contract handed up; names only. *Trade-off*: your voltage is a dial on the gate's own supply rail, the
   lowest clean voltage a wall on it; speed, energy and copies failing as ratios against today's 0.70 V. *Build*: what a
   real tool said: Yosys 0.70+188 synthesized it to one cell (`$_NAND_`) and proved, by a SAT solver, that it gives the
   truth table on every input (`reality-nand.mjs`, run with the Reality Port's own helpers on 3 December 2026); the
   model's speed and energy are refused here. *System*: the same gate copied, the copies voting (`vote.js`, #802): with
   the part error the carry gives at your voltage, a chain of 50 gates is right in so many of 100 seeded histories with
   one copy and with bundles, for so many times the gate uses. At 0.30 V: 93 of 100 with one copy, 100 of 100 with
   five, for ×15 the gate uses. Whether that is worth the energy the low voltage saved is the person's call.
2. **Your stack, two registers.** *Structure*: seven plates and what each hands up. *Trade-off*: predict, then reveal.
   You will lower the voltage from 0.70 to 0.40 V; first you guess, then **Lower it**, and the bars fall rung by rung
   from the bottom. The gate, the sums and the chip keep about a third of their energy; the machine keeps 97% and an
   answer 98%, because 99% of an answer's energy moves data. Then the dial is yours, and the binding limit shows as a
   wall on its rung (below 0.34 V the gate; above about 0.85 V the machine, too hot).
3. **The thread line** in the bar, where the six steps were (#806): your turn is read from your machine (`walls` at
   first, `moving` once you change your voltage); *Pretend turn* shows the later ones until `turnOf` exists (#850). A
   tap says what that turn asks you to judge.

## The choices (the prototype's options strip)

| Decision | A | B |
| --- | --- | --- |
| The register move (#876) | **a strip docked on the thing**: five names under the picture, one tap | **drag the horizon**: the model horizon made into a move; a handle at each edge reveals the next or previous register over the current one, release past the middle to commit |
| Your stack (#876) | **two registers of one stack**: the ladder is *Structure*, the verdict is *Trade-off*, switched by the move (the default) | **the verdict apart**: the ladder stays *Structure*, a verdict card under it holds the figures and the prediction |
| Predict (#852) | **on every rung**: an orange mark on each energy rung, dragged to what you think it keeps | **one number**: a mark on the mind alone |
| The thread line (#852) | **seven marks**: two dashed (told), five solid (played), yours lit | **a trail**: a line drawn as far as your machine has come, the ghost run dotted beyond it, unreached turns as faint dots |

## What it leaves out

- Moving between registers crossfades with the footprint held; the site would fly the object between its forms
  (`docs/ONE-WORLD.md` §3, the continuity contract).
- Your stack is drawn only in *Structure* and *Trade-off* here; the gate shows all five.
- On a phone the gate's drawing shrinks and its small labels with it; the site's phone version would show fewer of them (`docs/PHONE.md`).
- *System* treats the carry's chance that a copy fails as `vote.js`'s part error at each use: the bridge between the two engines is this prototype's, to be checked before it is built.
- `turnOf` is not built yet (#850): the first two turns come from your machine, the rest from *Pretend turn*.
- The fonts come from Google Fonts; a page with them blocked falls back to system fonts.
- Your guesses and the engine's answers are kept in your browser only (`localStorage`), as your record would keep them.
