# What the phone gets

The owner, 28 November 2026 (`docs/DECISIONS.md`): **never compromise the design for the phone; the phone will not be as
good as the desktop anyway, so simplify the phone's content and design on purpose.** `CLAUDE.md`'s desktop-first
principle points here. This page holds one decision per view: what the phone keeps, what it drops or folds away, the
simpler design it gets instead, and whether that is built.

## The rule

- The phone gets a **deliberate simple version**, never the desktop squeezed: one picture, fewer dials, shorter words, a
  list where a wide picture does not fit.
- Where a view cannot be good on a phone at all (a wide bench, a dense 3D scene), the phone shows **the simplest honest
  version** of it, and still never a dead end: every view keeps a way on and a way back.
- **Same atlas, simpler view.** No separate mobile site and no second copy of content (`docs/SYSTEM.md`, one home for
  every thing). A shorter phone word is a word of its own in `src/i18n/`, not a cut sentence.
- **Desktop untouched.** A phone design lives in a phone media query (`max-width: 720px`, or narrower where a sheet
  already uses 560 or 420 px) or a phone branch of the view (`phone()` in `src/v2/frame2.js`). Nothing changes at 1280 px.
- What every view keeps on a phone: the bar (the logo, the loop, Break it ⚑, the three ways in as their marks alone, the
  language where the page is translated, day or night), no sideways scrolling, and its main control on screen.

Checked at 390 × 844 by touch, in day and night: by hand on 29 November 2026 (#586), and on every run by the smoke
section `explore-phone` (`phoneViews`: no sideways scrolling, the main control on screen and uncovered, Break it in the
bar), with the instruments' words checked by `readable`.

## One row per view

| View | The phone keeps | It drops or folds away | The simpler design | Built |
|---|---|---|---|---|
| **The first page, Hold** (`#/`, `#/hold/years`; `src/v2/hold.js`) | Landing: the chip, each block's name in two lines and its next challenge inside its lower edge. Years: the square, the count with the year, the plain strip of Moore's law, the hold button. | The other readouts; a moment's lab link; the rail after the wall (the bar's small chip is the way round); the carry hint (the picture still carries). | One block at a time after the wall, each with its card; a moment's card narrower so the hold keeps its corner. | Yes (#585, #598). On landing the plates' own words are too small to read at 390 px; accepted: the chip is a map, and a tap flies in. |
| **The island and its places** (`#/island`, `#/place/<id>`; `src/v2/map3d.js`, `glue/island.js`) | The lit 3D island, the places' names, your chip's pin (carried by touch), the first card, which folds as soon as you explore. | The place's long words behind *Read more*. | A place's card is the sheet from the bottom with Look, Do and Ask; the island stays lit above it. | Yes. |
| **The world around** (`#/whatif`; `src/v2/whatif.js`) | The islands on the sea and the five levers. | The levers' longer words. | The levers in a sheet over the lower half, the islands above. | Yes: while a finger is on a lever the sheet folds to that one lever, so the islands rise and cool in sight; let go and it comes back (#605). |
| **The dive** (`#/dive/<level>`; `src/v2/chip3d.js`, `glue/flat.js`) | The picture with its parts named, *Go inside*, the levels' up arrow, the card at rest as its question. | The marks' names (a tap opens the lens, which names it); the card's faces until you pull it up. | One picture, the card as a peek at the bottom. | Yes. Fixed on 29 November: a mark's name, shown on hover, ran off the screen's left edge; on a touch screen it no longer shows on its own. |
| **The line and the factory** (`#/line/<step>`, `#/fab/<step>`; `src/app/journey3d.js`, `glue/flat.js`) | The step's picture, the step rail (back, *n of 11*, next), *Next* and *Go inside*. | As the dive. | As the dive. | Yes. |
| **The studio** (`#/studio/<level>`; `src/v2/studio/`, `glue/studio.js`) | The die as designed, framed closer (`narrow` in `src/v2/studio/plan.js`) with its memory beside it, the card saying where you are, *Next* and *Go inside*. | The masks and the shared shuttle drawn beside the die (they stand beyond the right edge; drawn only where they fit whole); the words of the figures' marks of how true they are (the glyph stays; a tap says it). | The die and its memory framed together; the masks' road an arrow stopping short of the right edge, named *to Print, as its mask*; the figures under the die on one line each, inside the screen; every setting's choices in sight, sharing the strip's row and wrapping under it rather than hiding; room under *Ask an agent* for its mark, so no mark lies over a word. | Yes (#602, 30 November 2026). |
| **Your stack** (`#/stack`; `src/v2/stack/`, `src/styles/stack.css`) | The seven rungs, the three faces, the card, *Grow a year*. | The rungs' other figures and the genes beside them (the rung's card names them); the rail's three tabs as tabs; the dock's directions and the agents behind *Directions*. | Each rung a full-width plate, its skew inside the screen, with one readout on its own front at the right, level with its name (a mark there steps left of it); the rail folded into one select beside the three faces, one row under the beat; *Grow a year* in the dock standing on the card's sheet. | Yes (#603). |
| **The Map and the lattice** (`#/log`, `#/log/lattice`; `glue/pages.js`, `src/v2/lattice.js`) | The cut through the ground on its own phone grid, the jump to anything by name, the six paths as chips. | The cut's wide columns become the phone grid. | A reading page, one column. | Yes (the Map as the world pulled back, 29 November). |
| **The labs and the challenge player** (`#/do/<id>`, `#/bench/...`; `src/v2/play.js`, `src/v2/labs/`) | The instrument above, as wide as the screen, the card under it with its controls. | The bench's side columns; a lab's secondary figures. | The instrument pinned at the top, the card scrolls under it. | Yes. Every lab and challenge walked at 390 × 844 by touch, day and night, on 30 November (#606). Simplified where it did not read: the counter's row names get a wider column, so *should be* fits with any font; *Build up, not out* says its limit in a phone word of its own; *Design it, or search for it?* starts its first decade at the corner, clear of the 0; *Where an answer's energy goes* stands the chip's share as a number of its own; *Grow a perfect crystal* sets its six readings one to a line beside the crystal, so none scrolls away, and writes the band's width larger; *A detector made of spikes* sets its inputs' weights a little smaller, clear of their names; *Think before the data moves* sets what reaches the processor flush with its right edge. Walked with the web fonts blocked and with the site's own (Martian Mono is wide). `readable` checks the bench, `#/do/evolve`, `#/do/prove`, and every other lab with an instrument of its own (one page each, two or three where its challenges draw different figures). Walked by hand and not in `readable`: the labs played on a place or the island, whose picture is the lit 3D scene with HTML names and whose words are the frame's card (`newest`, `reg-jobs`, `reversible`, `dataflow`, `archniche`, `archspread`); *Too hot for silicon* and *The switch* (`transistor`), which raise their powers of ten in a smaller text inside the number's own (#373), read by the check as two words over each other although they read well; and the lithography lab (`litho-finest`, `euv-1000`), which reads well and is the lanes' example of a lab changed alone (`tests/owners.test.mjs`). |
| **The frame's card** (the phone sheet; `src/v2/frame2.js`, `src/styles/frame.css`) | Look, Do and Ask; at rest the card is its question. | The faces until the sheet is pulled up. | The sheet from the bottom, pulled up to read. | Yes (#275). |
| **Ask and the lenses** (`src/v2/frame.js`, `src/v2/qcard.js`) | One lens at a time under Ask, its marks on the picture (at most three while you look). | The lens's long card behind the sheet. | The lens's card in the sheet. | Yes. |
| **The reading pages and the worlds** (`#/read/<id>`, `#/w/<id>`; `src/v2/read.js`, `src/v2/worlds.js`) | The question, the picture live with its controls, what is true and open, the ways on. | The picture pinned beside the words: on a phone it stands in the column. | One column. | Yes. |
| **Your log and the footer** (`#/you`; `src/v2/foot.js`) | The three counts, the next challenge, what you did and met. | The two columns side by side become one. | One column. | Yes. |
| **Break it** (⚑ on every screen; `src/v2/app.js`) | The whole form. | — | The panel just below the bar, full width. | Yes (#401). |
| **The blueprint** (`#/blueprint`; `src/v2/home.js`) | The wheel, the stations and the walls, the words under it. | — | The wheel as one picture whose words can be read: the six stages and five of the nine scales (The world, Machine, Chip, Gate, Atom), all 11 px or more; the dots' own names, the walls' and the heart's words are left to the chapters' text. Under the story, every station listed by stage as a tap (the dots' links), with its scale in small type (`bp.places.*`). | Yes (30 November, #604); the bar fixed on 29 November (the loop ran under ⚑ and Map showed its word). |
| **The map of stations** (`#/stations`; `src/v2/stations.js`) | The wafer, the counts, the stations. | — | One column. | Yes; the bar fixed on 29 November as the blueprint's. |

## The bar on a phone

The bar fits itself (`fitBar` in `src/v2/frame2.js`): where there is no room, the ways in are their marks alone, then
Reading is its mark, then the stage lit is its dot. On 29 November the first step moved into `base.css` for every phone
(the ways in are always their marks alone at 560 px and under), and a loop with no stage lit (the blueprint, the map of
stations) closes up its dots, because those pages do not load `frame.css`.
