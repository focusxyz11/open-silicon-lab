# The next fab: one way of making at five levels (#1213)

A day-session prototype, 8–9 December 2026, for the design of #1209 (the fab judged by how fast it learns) and #1210
(Invent a way of making). Open `index.html` in a browser; `#principle`, `#intuition`, `#engineering`, `#exact`,
`#ensemble` (or keys 1 to 5) choose the level. Also in the Open Silicon Lab artifacts folder ("The next fab",
https://claude.ai/artifact/RpbZvUJmN7rEVzv2naQEna).

**Not another system: the factory row's levels.** The first round drew three alternative pictures (ring, year, map).
The owner's standard (9 December 2026): every design and prototype sits at the levels of visualization and simulation,
from pure concept to how a real fab looks. So this round holds **one object** (your way of making: the chip, how the
pattern is printed, how many wafers travel together, the wafer, the run you need) and shows it at the five levels of
the grid, each with its five parts (the picture is its looks; concept, mechanism and model are captioned under it;
what you set is the same row of choices at every level, so changing level keeps what you hold). The level strip is
also the climb: each level is the judge the way meets there, with today's line the bar (#876's climb, decided).

| Level | Picture | Judge | Fidelity |
| --- | --- | --- | --- |
| **Principle** · pure concept | the loop as a ring, one lap a try, yours inside today's; the law of yield and the model's assumption about learning; the physics checked (the light's finest print against the pitch, the die against the wafer) | does physics allow it? | computed, no chip shape |
| **Intuition** · rough, inside | one layer printed (light through a mask and lens or mirrors, X-rays near the mask, a stamp pressed, a beam drawing) and how wafers travel (a lot of 25 waiting at each tool, or one) | can you see how? | rough, marked ~; feeds no number |
| **Engineering** · the line, in ratio | a year of tries end to end, each try's height its share of good dies, so learning reads as a staircase; cost against today's | does it beat today? | computed, direction and ratio |
| **Exact** · a real fab | a bay of a real line (tool groups along an overhead track, sealed boxes of 25 or single wafers; Minimal Fab's row of small tools without a cleanroom), and days a try as reported (ranges, not computed) | does a real tool agree? | real figures only; the bay is a drawing from public descriptions that waits for someone who works in a fab |
| **Ensemble** · many fabs, years | the field by finest half pitch and tries a year, the empty corner of fine and fast, Terafab's claim as an arrow | does it last over years? | not judged yet (#1209's learning curve) |

The field's ways (Rapidus, Substrate, Canon's stamp, Minimal Fab) are starting points and landmarks, never answers:
Rapidus, Substrate and the stamp stop at Exact (the frontier); Minimal Fab reaches Exact for a 1 µm sensor; an AI
chip on a half-inch wafer stops at Principle.

**What the build does with it.** No new view: these are cells of the factory row (`#/level/fab/<level>/<part>`,
`src/v2/fab5/`), which already has all five levels for today's line. Each level gains what this page shows for a
way of making: Principle the second law (tries a year), Intuition the other ways of printing and the lot, Engineering
the year of tries and the climb's verdict, Exact the real figures per choice, Ensemble the field. Which pictures to
keep is the owner's look; the night builds #1209 and #1210 with their defaults either way.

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
| test days on a full-size line | 42 | the middle of ECIA's 4 to 8 weeks of assembly and test (`fab-cycle-time`): sourced, the middle chosen |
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
| Terafab's arrow on the map | a direction only, ending at the empty corner | no figure for its loop is published; its claims enter `facts.json` with #1214 |
| each chip's half pitch, layers, die | AI 14 nm, 100, 400 mm²; phone 20, 85, 100; car 45, 45, 60; sensor 500, 15, 20 | layers from `fab-cycle-time`; pitches from `metal-pitch-node` where it gives them |

**Why the page is standalone.** Like the other prototypes in `docs/prototypes/`, it is a self-contained page for the
owner to look at, not a view of the site: its words are in the page, its model is its own, and it carries the lab's
palette and fonts. The build that follows (#1209, #1210) puts the words in `src/i18n/en/`, reads `fab.js` and
`fabloop.js` for the model, and enters the factory row as cells of the grid. The model is self-contained here; the build reads `fab.js` and `fabloop.js` instead
(#1209: one turnaround model).

