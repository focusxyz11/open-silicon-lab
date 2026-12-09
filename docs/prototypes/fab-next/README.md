# The next fab: three directions (#1213)

A day-session prototype, 8 December 2026, for the design of #1209 (the fab judged by how fast it learns) and #1210
(Invent a way of making). Open `index.html` in a browser; `#ring`, `#year` and `#map` (or keys 1, 2, 3) switch the
direction. Also in the Open Silicon Lab artifacts folder ("The next fab", https://claude.ai/artifact/RpbZvUJmN7rEVzv2naQEna).

**One model, three pictures.** You compose a way of making (the chip, how the pattern is printed, how many wafers
travel together, the wafer) and how many good chips you need. The page computes a try's days (masks, making, test),
tries a year, the share of good dies after a year of learning and a good chip's cost against today's line, then lets
the way climb the five judges with today's line as the bar at each: Principle (does the light reach the pitch, does
the die fit the wafer), Intuition (the mechanism), Engineering (beats today on tries a year or cost, both shown),
Exact (every choice a real tool or line today), Ensemble (not judged: #1209's learning curve). The field's ways
(Rapidus, Substrate, Canon's stamp, Minimal Fab) are starting points and landmarks, never answers.

| Direction | Shows best | Gives up |
| --- | --- | --- |
| **Ring** | the loop itself: one lap a try, yours inside today's, both running through one year; the mask / make / test split | learning (yield) and the field |
| **Year** | time as length: tries laid end to end through one year, each try's height its share of good dies, so learning reads as a staircase | the field; the loop's circularity |
| **Map** | where your way sits among the field's: fineness against tries a year, the empty corner of fine and fast, Terafab's claim as an arrow | the inside of a try |

**Fidelity.** Engineering only: right in direction and ratio, never in dollars. Sourced: 1 to 1.5 days a layer and 40
to 100 layers by node, 4 to 8 weeks of test (`fab-cycle-time`); a giant fab's 18 to 26 weeks a try
(`silicon-turnaround`); a one-wafer line's 50 against 120 days (Rapidus, a claim). Guesses (to go to
`src/data/fidelity.js` with ranges when built): how much a try teaches (0.5 to 0.7 of the defects left a try),
mask-making days, the costs of X-ray, stamp and direct-write printing, a half-inch line's defects, the share of
layers that are printed (0.4). The model is self-contained here; the build reads `fab.js` and `fabloop.js` instead
(#1209: one turnaround model).

**Not decided here.** Which direction (or which mix) becomes the factory row's Engineering view is the owner's look.
The night does not wait for it: #1209 and #1210 build with their defaults.
