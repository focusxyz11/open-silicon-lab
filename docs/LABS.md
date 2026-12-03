# Building a lab

How to add a lab: a challenge played in Do mode at the place and level where it lives, checked by an engine. Read `CLAUDE.md` first; its principles are binding. The owner judges by the standard of a modern game: every element drawn is well designed or left out, visual first, plain words, nothing cartoonish, and desktop first where it is richer.

## What a lab is

A lab is a few files of its own, all named for it (say `<name>`), and nothing in the files every lab shares except its words and its filing under the core questions:

| File | What it holds |
| --- | --- |
| `src/data/labs/<name>.js` | its declaration: its challenges, what each opens, its experiment, where it stands and grows |
| `src/v2/labs/<name>.js` | the lab itself, `lab(L)`, playing every kind its challenges have |
| `src/engines/<engine>.js` and `tests/<engine>.test.mjs` | the engine that checks it, and its tests |
| `src/v2/growers/<name>.js` | what each of its challenges grows on the island, and where it stands |
| `src/styles/labs/<name>.css` | its styles, when it has any |
| `scripts/smoke/labs/<name>.mjs` | its check in the browser smoke test |
| `src/i18n/en/labs.json` (and `core.json`, `place.json`) | its words (below) |
| `src/data/frame.js` | its challenges filed under the core questions (`FILED.challenges`) |

and its name in the list of labs, `src/data/labs/index.js` (an import and an entry in `LABS`, both at the end: there is no build step, so a browser cannot list a folder). `tests/labs.test.mjs` checks every lab file is listed and every file a lab names is there. Follow `src/v2/labs/crystal.js` closely; `films.js`, `litho.js`, `implant.js` and `overlay.js` are newer examples.

`export default function lab(L)` returns `{ draw, click(e) -> bool, input(e) -> bool }`, and `after()` when it needs one.
- `L` holds `S, view, ch, ctx, el, esc, t, head, reward, doneNote, win, draw, fx, show`; see how `src/v2/play.js` calls it.
- `draw()` returns the card's HTML. It is patched in place, so sliders keep their drag.
- `after()`, when there, runs once the HTML is in place: it paints what the HTML cannot say (the bets' wafer on a canvas, the scene behind the card).
- `click` and `input` return true when they handled the event.
- Animation runs in `requestAnimationFrame` loops on real elapsed time, capped per frame. A slow screen must not slow the model (see `czLoop` in `crystal.js`), and a loop stops when `el.isConnected` is false. One loop at a time: a second tap or a second Run must not start a second loop (`loop(el, step, end)` in `src/v2/labs/loop.js` guards it, and counts the loops running in the card's `data-loops` for the smoke test).
- Keep what the player has tried in `view`, and win from that (`metBy` in `src/engines/fabkit.js` for the factory's checks).

## Layout

A lab is played in Do mode (below): on a desktop its instrument takes the stage and the rest stands in the side panel at the right (about 460 px at 1280, 600 at 1920); on a phone the instrument is on top and the rest is in the sheet under it. The HTML a lab's `draw()` returns, top to bottom:
1. The goal box with gauges, when the goal is a number.
2. The picture.
3. The dials.
4. One line of what happened.
5. A hint.

Figures are SVG (a viewBox of about 300 × 200, `width: 100%`) drawn from the engine's numbers. Colours come only from the CSS variables (`--ink`, `--muted`, `--line`, `--good`, `--bad`, `--warm`, `--accent`, `--panel-solid`), so the figures read in dark and in light. Explain every term in a few plain words the first time it appears.

## Do mode

In the frame (#271, `src/v2/frame2.js`), a lab played in Do mode gets the stage: its instrument takes the picture area, its goal stands across the top of it as meters, and everything else (the brief, the dials, what happened, the hint) stays in the side panel beside it. A lab says which is which with two attributes in the HTML its `draw()` returns; its logic does not change:
- `data-f2="instrument"` on the one element that is the lab's picture: the chart, the wafer, the chip (in `clockpower.js` the power curve's `<figure>`, in the batch bet the `.betview`, in `aibuild.js` the `.aibL` column).
- `data-f2="goal"` on the goal box (`.goalbox` with its `.gauge`s): each gauge becomes one meter; four or more become tiles.

Every challenge is played this way (#274), wherever it is met: in a view's frame or in the island's sheet (a challenge at a place without levels, such as Jevons' bet or Verify the agent). The player (`src/v2/play.js`) does what it can for a lab:
- **The goal:** a lab that declares no goal has its first `.goalbox` (a direct child of the card) as the goal. Mark another element `data-f2="goal"` when the goal is not a goal box (the agent's eight cases, the jobs to fit, an evolving circuit's readouts); each of its children becomes a tile.
- **The instrument:** one element, the lab's own picture: the figure (`figure.imfig`, `.cimfig`, `.srvfig`), the `.betview` that holds a wafer and a curve, the board of a teardown, the copies' answers in Find the broken copy. Draw it so it can fill the stage: an SVG with a viewBox (the stage gives it `width` and `height` of 100%), a canvas inside a figure. A picture that appears only after a first move (the board once a product is opened) is the instrument from then on; until then the challenge is played in the side panel.
- **The place as the picture:** a challenge with no picture of its own is played on the place, which stays the picture (lit, moving, its names on it), with the goal across the top and the controls in the panel; "where you are" leads back to Look. The player declares it (`data-f2="place"` on the card) for the kinds whose picture is the place: your chip's settings (`chip`), its life (`life`), a design and an evolving circuit (on the bench, which keeps its square, moved clear of the goal). A lab can say so too, with `data-f2="place"` on any element of its HTML. This is a desktop's: on a phone such a challenge is played in the sheet under the picture, as before.

A second picture (a curve beside the main drawing, the tones under a signal) stays in the side panel, beside the controls. A drawing on the stage keeps its words at a steady size on the screen (`--f2-k`), so draw it with a viewBox and let it scale. Without any of these the challenge is played in the side panel beside the picture, as before. Add the lab's own layout rules for the stage, if it needs any, to its own stylesheet (`src/styles/labs/<name>.css`), hung from `html.frame2 .f2stage` as the frame's Do rules are (`src/styles/frame.css`). Check it at 1280 × 800: the instrument and the controls are both in sight. `npm run test:browser -- --only labs` plays every challenge and checks each is won in Do mode.

## Wiring a challenge

1. **The declaration, `src/data/labs/<name>.js`:** `export default { name: '<name>', css: true, challenges: [...] }` (`css: true` only when the lab has a stylesheet). Each challenge is `{ id, step, place, at: '<level>', kind, grows: '<grow-id>', opens: '<stop key>', exp: '<experiment id>' }`:
   - `step` is the stage of the loop its place stands at (the one the bar lights while it is played, `stageOfChallenge` in `src/engines/way.js`): a challenge at the phones' or the cars' island is `use`; one at the Lab, which stands at Open, counts for `design`. `tests/way.test.mjs` checks it.
   - `kind` is the lab's own (the player sends every challenge of that kind to `src/v2/labs/<name>.js`); two labs never share a kind, and the player's own kinds (`design`, `bet`, `chip`, `life`, `spot`) are not a lab's. (The six bets are the loop's own challenges, declared in `src/v2/loop.js` and opening a question of the field, but drawn by a lab file of their own, `src/v2/labs/bets.js`, which the player loads with the labs.)
   - `opens` is a stop at that level or the one beside it (`src/data/weave.js`), the question the challenge opens once won.
   - `exp` is the one experiment it puts a target on (`src/data/experiments/`), the one whose stops or levels match; the experiment's files are not touched.
   - `growAt` (when its growth stands at another place than the challenge's), `after` (where it stands in the loop's order, when not at the end) and `flag` (shown only with `?<flag>=1`) are there when needed. Each grow id must be unique.
   - Then add the lab to `src/data/labs/index.js`: an import and its name at the end of `LABS`.
2. **Words:** every visible word goes in `src/i18n/en/labs.json` under the lab's own prefix (a new prefix is added to the `labs` area in `AREAS`, `src/core/i18n.js`), read with `t('key')`.
   - A challenge needs `game.ch.<id>.t`, `.goal` and `.why` (in `core.json`: the bar and Your log name challenges before any view opens), plus `grow.<grow-id>` (in `place.json`).
   - An engine holds no English: it returns ids, and the lab names them in its own words. Words for what an engine models and no view shows yet wait in `src/data/waiting-words.json` (in the lab's area), never in the engine.
   - `npm test` fails on a missing or an unused word.
3. **Filing:** each challenge under its core questions in `src/data/frame.js` (`FILED.challenges`, its home question first).
4. **The grower, `src/v2/growers/<name>.js`:** `export default { '<grow-id>': { at: [x, z], grow: (g, { P, A, night, pulses }) => { ... } } }`, a small, well-made model built into its group `g` from the island's palette and lists, with the geometry helpers imported from `src/v2/kit3d.js`, and where it stands relative to its place (`at: [x, z]`, or `[x, z, y]`). It appears on the island when the challenge is won.
   - Check its spot in a screenshot with the challenge won (set `localStorage['osl-world-v1']` to `{"done":{"<id>":1},"seen":true}`).
   - It must stand clear of buildings, walls and other growers. The factory is 26 × 16 around its centre, its gas annex is on the west side, and the test house is about 30 units east.
5. **CSS, `src/styles/labs/<name>.css`:** classes prefixed by the lab's name, plus a phone rule if needed; it loads when one of the lab's challenges is played (`labsReady` in `src/v2/play.js`, `src/core/styles.js`), never with the first page. Rules the player or several labs share go in `src/styles/labs.css`.
6. **A lab at a bench level:** check that `doHome` in `src/engines/way.js` sends it there.
7. **How true it is:** give the challenge its mark in `LABS` of `src/data/fidelity.js` (`docs/SYSTEM.md`, 4b): an idea drawn, real numbers (with its `fact`), computed (with the engine, `by`), or checked (an engine and the measurement it matches, compared in `CHECKS` of `tests/fidelity.test.mjs`). The player shows it under the title; `npm test` fails without it.

## Checking

- `npm test` passes.
- Serve the site (`npm start`) and drive it with Playwright at `index.html#/do/<id>`:
  - Play it to the win.
  - Take screenshots at 1280 × 820 in dark (`localStorage['osl-theme'] = 'dark'`) and 390 × 844 in light, plus one desktop shot mid-play.
  - Look at them and fix overflow, clipped or overlapping words, unreadable colours and sideways scroll.
  - A full-page shot does not show the card's inner scroll, so scroll the card on the phone too.
- Add the lab's check as `scripts/smoke/labs/<name>.mjs`: `export default async ({ fp, adr, inDo, playLab, problems, tag }) => { await playLab(id, moves, name); }`, one `playLab` for each of its challenges. The labs section runs it after the loop's own challenges, in the order of the labs' list. The moves are done again on every poll, because the card may be drawn anew when the flight lands.
- Run that section: `npm run test:browser -- --only labs` (about 2 minutes on a laptop), plus the section of any view the lab touches (`npm run test:browser -- --list` names them).
  - Select controls by data attributes, never by words.
  - The fab labs' player sits outside `#sheet`, so use plain `.player`.
- CI runs the smoke on a slow software renderer (about 1.5 s a frame), so be patient: poll, never fixed waits.
- A pull request that changes only a lab's files runs only the `labs` section (CI's lanes, `docs/WORKFLOW.md`). If another section plays the lab too (its challenge's address `#/do/<id>` in that section's check), name that section in `LAB_ALSO` in `scripts/smoke/owners.mjs`; `npm test` says when it is missing. A new engine of the lab's own goes in `LAB_ENGINES` there, or a change to it runs the whole suite.
- The PR shows the desktop and phone screenshots.

**The pipeline and its stalls** (`pipeline`, #676; *No tick wasted*, at the studio's job, the chip as it is designed): six RISC-V instructions through the textbook five stages, from `schedule` in `src/engines/clockpower.js`. The picture is the five stages at one tick (the instructions sliding through them, a ring where a stage runs empty, the instructions fetched and waiting their turn under them) over the whole program tick by tick, with an arrow from each result to the instruction that waited for it; *Run the program* plays it in real time, one loop at a time. The dials are the clock and the engine's two fixes, forwarding and reordering. The goal is two meters, instructions a second (the clock over `schedule`'s ticks an instruction) and power (`power` at `lowestSafe`, the chip of *Half the power*): 2 billion a second on at most 25 W, reached only with both fixes and a clock between 2.0 and 2.2 GHz. The depth of the pipeline is asked, not played: `schedule` models five stages only, so a stages dial waits for the engine to take a depth.

**The p-n junction** (`junction`, #683; *One way through*, at the factory's implant level, right after the implant lab, where the doping is done): two pieces of doped silicon meet, boron on the p side and phosphorus on the n side, from `junction` in `src/engines/dope.js` (the abrupt depletion approximation and the ideal diode). The picture is the slab in 2.5D drawn to scale, each side 1.5 µm from the junction to its metal contact: every dopant is a dot that shows its free charge (a hole, an electron) outside the depletion region and its bare charge (− or +) inside it, so the region visibly empties and grows as the bias goes backwards; under it the field across the region, a triangle peaking at the junction, against the field where silicon breaks down (30 V/µm, a round textbook figure); and the current as a bar on a scale of powers of ten. Beside the dials, the whole current curve on the same scale, with the part of the dial this doping cannot hold shaded. The dials are each side's doping (10¹⁴ to 10¹⁹ per cm³) and the bias (−12 to +0.8 V); *Test at −10 V* and *Test at +0.7 V* glide the bias there on real time, one loop at a time. The goal is three meters read from what was tested with this doping: the field at −10 V under silicon's limit, the region's reach at −10 V within the 1.5 µm of each side (beyond it the diode punches through), and at least 1 mA at +0.7 V. The defaults (10¹⁷ on both sides) break down near 5 V; one side about ten times lighter holds. The challenge's judge is `diode` in `DOPE_CHALLENGES` (`DIODE`, `holdsAt`, `failsBy`, `holdsUpTo`), tested in `tests/fabsteps.test.mjs`. The model's backward current is the ideal diode's constant trickle, so blocking is judged on the field and the region, not on a leak (marked `computed`). It stands on the lattice at silicon's switch layer. Digital meets physical, its natural second question, waits for a mark at the implant level.

**The cluster's network** (`serve`, fourth challenge `cluster`, #826; *How big before the wires win?*, at the data centre): the network that makes many GPUs one computer, from `clusterNetwork` in `src/engines/aiserve.js` (its numbers unchanged: the energy puzzle, `src/engines/budget.js`, reads them). The dials are the GPUs (2^3 to 2^17, by the exponent), the scale-up domain on copper (8, 72, 576), the optics (pluggable or co-packaged) and the GPU's watts (Blackwell, Rubin). The instrument is the fat tree, flat, a row for each tier of switches over the GPUs in their copper domains (a few boxes stand for each row, its count at the right; the tiers not needed yet dashed; a tier just added rises in), beside a bar of the cluster's power with the network's share and the goal's line. The goal is the engine's own check, `clusterGoal`: a cluster of 2^16 GPUs or more whose network takes under a tenth of its power, then a doubling that adds a tier to a network that had one, seen with both optics at the bigger size, and what co-packaged optics changes there said rightly (every link draws less; the tiers and the switches stay). A win grows the network yard `dc-net`. It is played at the building, as the issue named, since the owner's decision of 3 December 2026: `tests/way.test.mjs` allows three challenges with a level that has no view of its own (`fed`, `token-energy` and this one), raised from two.

**A table of weights in one pass of light** (`light`'s second challenge, `light-mesh`, #827; at the data centre's chip, where the first, *Multiply as it travels*, steers one interferometer to one weight): a mesh of those interferometers in the rectangular arrangement (Clements et al. 2016, `facts.json clements-mesh`: n(n−1)/2 interferometers in n columns), from `src/engines/mesh.js`. The engine sets each interferometer's θ and φ so that the mesh carries out a seeded random table that loses no light, exactly (`decompose`: the lower triangle nulled alternately from the right and the left, then the left ones moved through the diagonal of output phases); each interferometer is the light lab's own `mzi`, read as its 2×2 matrix, so `paradigms.js` is unchanged. The picture is what the engine computes: the light on every guide after each column on one noisy pass, the light out against the exact product, the fidelity |tr(U†Û)|²/n² of each of 200 noisy passes (exact at 0.99), and the share exact for each size at this noise. Two dials: the size (2, 4 or 8 inputs) and the phase noise, the first challenge's steps. The goals are the engine's (`meshGoal`): the 4×4 exact on 90% of passes at the most noise it bears and not at one step more (2.5°), then a size at which the same noise stops being exact while the size before it holds (the 8×8 at 2.5°, or the 4×4 one step noisier against the 2×2). Each size has its own edge (5° for 2 inputs, 2.5° for 4, 1.5° for 8): the errors add up along the light's path, so a bigger mesh needs a quieter phase. A win grows `way-light-mesh` beside the first light chip. `tests/mesh.test.mjs` checks that the mesh is exact without noise (to 1e-9, every size), that fidelity falls with noise and with size, the goals, and that it is seeded. The engine belongs to the light lab (`LAB_ENGINES` in `scripts/smoke/owners.mjs`); its model card (#844, `CARDS.mesh`, runner `RUNS.mesh`: the 4-input mesh at 2° of phase noise; size and noise nudged, mean fidelity ranked) says where its answer can be trusted; no question card's picture runs on `mesh` yet, so it shows nowhere until one does.
