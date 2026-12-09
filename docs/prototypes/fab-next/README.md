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
(`silicon-turnaround`); a one-wafer line's 50 against 120 days (Rapidus, a claim). Guesses, every other constant in
`index.html` (to go to `src/data/fidelity.js` with ranges when built):

| Constant | Value here | Note |
| --- | --- | --- |
| how much a try teaches | 0.5 to 0.6 of the defects left a try (0.7 on a half-inch line) | the whole of the learning curve; #1209's Ensemble |
| starting and floor defects | 0.5 and 0.08 a cm² (half-inch: 1 and 0.3) | yield = e^(−defects × area) |
| days a layer, one wafer at a time | 0.42 of a full lot's | Rapidus's 50 against 120 days, a claim, applied to every layer |
| half-inch line's days a layer, test days | 0.08, 3 | Minimal Fab's "a few days", a claim |
| mask-making days | 21 (X-ray 30, stamp template 40, direct write 1) | |
| the share of layers that are printed | 0.4 | |
| a further print's extra time | 0.6 of a layer | |
| direct writing's days a printed layer | 3 a wafer on 300 mm, 2 on 200 mm, 0.01 on half-inch | |
| usable share of a wafer for dies | 0.85 | edge loss |
| cost of a print, against a plain step | deep UV 1, EUV 3.5, High-NA 6, X-ray 0.35 (Substrate's "a tenth of EUV", a claim), stamp 0.6 (Canon, a claim), direct write 40 (half-inch 0.5) | |
| a mask, in plain steps | deep UV 300, EUV 1,270 (from `mask-set-price`'s 5 nm middle against a 5 nm wafer), High-NA 1,800, X-ray 1,000, stamp 1,500; ×0.05 on half-inch | |
| one-wafer flow's extra cost | up to ×1.3 | single-wafer tools take fewer wafers an hour |
| a wafer's cost by size | 300 mm 1, 200 mm 0.55, half-inch 0.004 | Minimal Fab's "a hundredth to a thousandth" of the tools |
| a stamp's added defects | 0.3 a cm² | contact printing |
| a light's finest single print | deep UV 40 nm, EUV 11.5, High-NA 6.9 (k₁ 0.28 × λ ÷ NA); X-ray 6 and stamp 14 (claims); direct write 5 | half pitch |
| each chip's half pitch, layers, die | AI 14 nm, 100, 400 mm²; phone 20, 85, 100; car 45, 45, 60; sensor 500, 15, 20 | layers from `fab-cycle-time`; pitches from `metal-pitch-node` where it gives them |

**Why the page is standalone.** Like the other prototypes in `docs/prototypes/`, it is a self-contained page for the
owner to look at, not a view of the site: its words are in the page, its model is its own, and it carries the lab's
palette and fonts. The build that follows (#1209, #1210) puts the words in `src/i18n/en/`, reads `fab.js` and
`fabloop.js` for the model, and enters the factory row as cells of the grid. The model is self-contained here; the build reads `fab.js` and `fabloop.js` instead
(#1209: one turnaround model).

**Not decided here.** Which direction (or which mix) becomes the factory row's Engineering view is the owner's look.
The night does not wait for it: #1209 and #1210 build with their defaults.
