# One transistor, five levels (#876, the grid)

A prototype to learn from, not part of the site. It shows the grid of `docs/ONE-WORLD.md` §4 on one thing: an n-type
transistor at *Principle*, *Intuition*, *Engineering*, *Exact* and *Ensemble*. Each level has the same five parts
(looks, concept, mechanism, model, what you set). It also shows the Level move between them:

- **By choice:** the level strip. ← and → move between levels too.
- **Hold a part, change the level:** pick *Mechanism* (or any part) and walk the levels. The part stays and the
  transistor stays.
- **By situation:** *Why does it switch at all?* opens Principle's concept. *Show me how it works* opens Intuition's
  mechanism. *Try to beat silicon* opens Engineering's model. *Check it for real* opens Exact's model. *What happens to
  a billion of them?* opens Ensemble's model.
- **One state:** temperature, channel length and width carry between the levels that share them, each at its own
  fidelity (Exact snaps to the runs it has).

Open `index.html` (one file, about 230 KB). Sources: `src/`. Build from the repository's root:
`npm install --no-save esbuild && node docs/prototypes/876/grid/build.mjs --min`.

## Round two (the self-review, 3 December 2026)

| Found | Changed |
| --- | --- |
| No challenge: challenge-based is a key concept, yet *Try to beat silicon* opened a chart with no goal | The challenge comes first in the panel where a level has one. *Engineering*: Invent a transistor's four goals, judged by the switch engine. *Ensemble*: a billion-copy chip alive in 99 of 100 after ten years, at the lowest voltage you can, judged by the model at fixed terms, with your best kept |
| "The same transistor" was said, not shown | A thread row: one question (*how steeply does it turn on?*) answered at all five levels at once, each at its fidelity, live, each a way into its level |
| *Engineering* and *Exact* are not the same generation (the engine's flat silicon turns on at about 0.36 V, SkyWater 130 nm at about 0.6 V) | Said beside the readouts: compare swings, not voltages |
| *Engineering*'s looks claimed to be in proportion | Labelled as what they are: the shape, drawn plainly |
| The drawings had no accessible names | Each takes its caption as its label |

## What each level runs

| Level | Its model | Its numbers |
| --- | --- | --- |
| Principle | the closed form: tenfold current for every (kT/q)·ln 10, the lab's `swingLimit` (`src/engines/switch.js`) | closed forms: 59.5 mV at 300 K |
| Intuition | a toy: charge = C·(V − Vt), crossing time from drift with a speed limit | rough, one figure, marked *about* (about 5,000 electrons, about 2 ps, about 0.5 mA) |
| Engineering | the lab's switch engine (`switchOf`, `curve`), the same as Invent a transistor | ratios against the silicon fin; the swing in mV, computed |
| Exact | **ngspice 42** on SkyWater's `sky130_fd_pr__nfet_01v8` models (google/skywater-pdk-libs-sky130_fd_pr `f62031a`), run ahead: 12 sizes × 5 corners × 3 temperatures × 2 drain voltages = 360 curves | exact, with the tool and the models' commit |
| Ensemble | 240 seeded chips. Each chip's worst copy is drawn exactly from P(max ≤ x) = Φ(x)^N. The spread comes from ngspice: 300 mismatch copies give A_Vt ≈ 6.3 mV·µm. | how often: dead from the start, failed by year Y |

The levels agree where they should. That is the check that this is one transistor:

| Level | What it gives |
| --- | --- |
| Principle | 59.5 mV per tenfold (the limit) |
| Engineering | 75 mV for a flat silicon switch |
| Exact | 79 mV for a real one 1 µm long; 87 mV at 0.15 µm, where short-channel effects add to it |

Engineering's model card says so beside its readouts when the switch is flat silicon.

## Honest limits

- **Exact's layout** is drawn by this page to SkyWater's published periphery rules (`docs/rules/periphery-rules.rst`,
  skywater-pdk `7198cf6`; 13 rules, each named on the drawing). It has **not been checked by a DRC tool**. Next: Magic
  or KLayout with the sky130 rule deck.
- **Exact's curves are looked up,** not simulated in the browser. A visitor's own W, L, corner and temperature are
  limited to the grid that was run. ngspice compiled to WebAssembly (the `eecircuit-engine` package) could run them
  live; the models are about 3 MB for the n-type device alone.
- **Ensemble** assumes two things. The chip-to-chip spread puts the corners three spreads out. Wear grows as
  years^0.2, and its size is a guess: a dotted dial that springs back when you let go, the lab's rule for guesses.
- **The phone:** the drawings scale down whole, so their words get small at 390 px. Each needs its own phone version
  (`docs/PHONE.md`) before it ships.
- A bin's `vth0` in the model card is a fitted value, not the threshold you would measure. The mechanism says so; it
  is a real lesson about real models.

## Rebuilding the Exact data

```
sudo apt-get install ngspice          # ngspice 42
git clone --depth 1 --filter=blob:none --sparse https://github.com/google/skywater-pdk-libs-sky130_fd_pr.git /tmp/pdk/fdpr
cd /tmp/pdk/fdpr && git sparse-checkout set models cells/nfet_01v8 cells/pfet_01v8
# models/mini_all.spice: models/all.spice without the includes of cells not checked out (see grid.py)
printf 'set ngbehavior=hsa\nset ng_nomodcheck\n' > /tmp/pdk/.spiceinit
python3 exact/grid.py && python3 exact/mc.py && python3 exact/bins.py && (cd exact && python3 pack.py)
```

The scripts expect the models in `/tmp/pdk` (a prototype's shortcut). `exact/idvg.cir` is the single sweep that
first showed the models run: 501 µA/µm on and 2.05 pA/µm off at W 1 µm, L 0.15 µm, typical corner, 27 °C.

## For the owner to decide

1. Does each level read as its own goal, with its own judge, and still as the same transistor?
2. The Level move: hold a part and slide the levels; or the situations. Is that the move for the site
   (`src/engines/way.js`, the frame)?
3. *Exact* as a real tool's port: is ngspice on an open process kit the right first port to reality (#879)?
4. *Ensemble* as a level, or a switch every level has (still open in §4)?
