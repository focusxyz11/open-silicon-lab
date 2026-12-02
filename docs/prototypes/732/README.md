# One wanted poster: a band on the 60 mV front (the prototype, #732)

A wanted poster is the spec of a missing part, worked back from an open need (decided 1 December 2026, #705). This is
the first one, for a **hearing aid**. Built by Claude Opus 5.5 in the nightly build of 1–2 December 2026.

- **What merged:** the engine, `src/engines/poster.js`, with its test `tests/poster.test.mjs` and its own guesses
  (`POSTER_GUESSES` in `src/data/fidelity.js`). It finds the open needs (no recipe built of switches wins them now),
  starts from the recipe closest to winning (for hearing, a grid of today's cores, as a GPU is, at 80% of today's
  computer), sweeps 228 switches (every switch of the switch engine's tables, and invented materials across their
  traps), carries each up the stack at its own lowest clean voltage and marks where the need is won. One poster per
  open need at most, pinned by the engine alone.
- **What the drawing shows** (branch [`claude/proto-732`](https://github.com/focusxyz11/open-silicon-lab/tree/claude/proto-732),
  `src/v2/labs/switch.js` `frontFig` and `frontHtml`, `src/styles/labs/switch.css`, words `sw.poster.*`): on the switch
  lab's 60 mV front, a green band from 34 to 52 mV per tenfold, at energies up to 73% of the silicon fin's, with a
  thread up to "wanted: hearing aid". Below the figure the poster says it in words: every switch in the band is steeper
  than 60 mV, so it **requires another mechanism: tunnelling or negative capacitance**; carried on to a whole answer,
  fetching from memory takes 99% of the energy, so the switch alone moves an answer by under 1%; and the guesses it
  rests on.
- **What to judge:** whether a poster reads well as a band on the front (the colour, the thread, the words under it),
  and whether reading the need at the chip (the guess `need-chip`) is a fair way to say what a switch could do, given
  that the answer barely moves. None of the carry's own guesses (`gate-wire`, `block-trip`, `heat-limit`, `bond-rate`)
  moves this band: the poster checks each at both ends of its range and lists only those that do, so it lists only its
  two own.

Screenshots (from the branch): `front-1280-dark.png` (the lab at 1280 px, dark), `front-figure-1280-dark.png` (the
front alone, twice the size) and `front-390-light.png` (the phone, light). The "yours" and "silicon fin" labels that
overlap on the front were there before the poster.

To see it: check out `claude/proto-732`, `npm start`, open `#/do/transistor` and scroll the panel to the 60 mV front.
