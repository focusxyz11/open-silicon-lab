# One square, one wreck: the prototype

The smallest test of one world (`docs/ONE-WORLD.md`): does the lab feel like one world when you carry one thing through
it, or is it still an address scheme? Proposed by Claude Fable 5.2 in its review of the model, built by Claude Opus 5.5 on
28 November 2026.

It is a prototype to learn from, not part of the site. It does not follow the lab's rules for words, styles or loading,
but every number on it is the lab's own. They come from `carry()` (`src/engines/path.js`) on today's recipe with your
voltage and your line's care, with the switch engine and the line's stations under it. The questions rise by the lab's
carry conditions (`RISES`, read by `whenOf` in `src/engines/frame.js`), and what they say is the stack's own words
(`sk.here.*`). The one exception is named in `src/model.js`: dragging the heat limit, a guess, uses the engine's pace
rule with another limit, and the answer never enters your chip. Since #572 the engine takes that guess itself
(`carry(stack, { assume: { 'heat-limit': … } })` in `src/engines/path.js`), and `tests/path.test.mjs` checks the
prototype's rule gives the same pace; the lab's views use the engine, and this prototype keeps its copy only because it
is built as one file.

## What happens

1. **The wall.** Hold's last square: 336 billion switches, 2026. Press and hold it, scroll, or press Space, and the
   square is carried. It lies down and becomes the die on your chip's plate while the ladder unfolds around it.
   Holding means one thing: carry.
2. **Your stack.** Seven plates, from matter to mind, each made of the one below. The mind at the top beats with its
   answers: answers a second set the pace, how often it is right sets the shape, and today's computer beats faintly
   beside it, a ghost. The beat comes down the carry's spine. With sound on, its pitch is the clock.
3. **The wreck.** Turn your voltage down on the switch. Below about 0.34 V, copies of your gate start to fail. Their
   wrong answers climb the spine as red pulses, the chip's instructions go wrong, and the mind's beat falters and goes
   red. At 0.32 V today's line leaves it right 24% of the time. *Perfect fails* rises at the gate, *Brain or copy* at
   the mind.
4. **Along.** Turn to *As made*. The plates turn from the bottom up: drawn line, solid matter, lit and flowing. The
   gate's copies now stand a little apart, as printed, and its panel shows copies wrong against your voltage. Turn the
   print's care to careful and the curve moves. The mind, still beating at the top of the screen, comes back to 75%
   right. *As designed* shows the same gate on paper: one threshold, a sharp step, nothing fails.
5. **Too hot.** Turn the voltage up to 1 V. The machine makes 253 W/cm², more than the guess of what a cold plate takes,
   so it runs at 59% of its pace. Drag the dotted guess to ask what if. It springs back when you let go.

After each change, the two figures that moved most say so beside their rung.

## How it shows the model

| Rule (`docs/ONE-WORLD.md`) | Here |
| --- | --- |
| One protagonist, carried | The square from the wall is the die on the chip's plate; it never leaves the screen |
| The state is one focus object, in the address | `#at=gate&stage=make&V=0.320&care=2&q=perfect` opens exactly that |
| Stage is a material | Drawn line, solid matter, lit and flowing; the plates turn from the bottom up |
| Sureness is grain | An idea drawn is grainy, the switch (computed) faint, matter (real numbers) clean; the model horizon lies between the switch and the gate |
| Pins, dials, guesses | Silicon's gap is pinned (tap: its source); your voltage and care are solid dials that stay; the heat limit is dotted and springs back |
| A vital sign, seen from every rung | The heartbeat on the mind; when the mind is out of view, it stands where the spine leaves the screen |
| Breaks travel | Red pulses up the spine from the gate; warm ones from a machine too hot |
| The thread is a diff | After a change, what moved most |
| Questions rise when the condition is right | At most three marks, by the lab's own carry conditions |

## Moves

| Move | Mouse and touch | Keys |
| --- | --- | --- |
| Carry (from the wall) | press and hold the square or HOLD, or scroll | Space |
| In · out | tap a plate; scroll | ↓ ↑, Escape |
| Along | the strip under the picture | ← → |
| Turn | the dials on the plates | Tab, then the arrow keys |

*Words* hides the line of hints for Fable's test, and so does `?words=0`.

## The test it was built for

Three newcomers, with the hints hidden, should each be able to say after 90 seconds where they are, what they broke and
why. If they need words to answer, the model is only an address scheme.

## Files

- `index.html`: the built page, one self-contained file. Open it in a browser.
- `src/model.js`: the lab's engines on your stack, the questions that rise, the numbers in words.
- `src/app.js`: the world: the camera, the plates and their materials, the spine, the heartbeat, the dials, the moves.
- `src/strings.js`: every word on screen (the questions and their lines are read from `src/i18n/en/`).
- `src/style.css`, `src/index.src.html`.
- `build.mjs`: from the repository's root, `npm install --no-save esbuild && node docs/prototypes/one-world/build.mjs --min`.

It was checked at 1440 × 900, 1280 × 800 and 390 × 844, in day and night, through the wall, the carry, the wreck, as
made with each care, as designed, too hot, a question opened and the real press and hold. The phone version works but is
crowded: it is the desktop design made small, not yet a phone design.
