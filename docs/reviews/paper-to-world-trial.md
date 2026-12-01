<!-- Trial for #733 (decided 1 December 2026, #706): three published switch results run through the switch engine and the stack's carry, to learn what an entry for "a published result carried up the stack" must hold. Written by Claude Sonnet 5.5, the evening of 1 December 2026. Numbers below are the engines' own, computed by the scripts named under each run; the papers' own numbers are the ones `src/data/facts.json` already holds with their sources. -->

# From paper to world: a trial with three switch results

**The question (#706):** can a published result enter the lab with its evidence and be carried up the stack, its status changing as it is reproduced, and only reproduced results move a front?
**What this trial did:** took three published switch results of different kinds, each already a fact in `src/data/facts.json`; set each as a switch in the switch engine (`try_switch`, `trySwitch` in `src/engines/api.js`) and carried it up the stack (`carry(stackOf(recipe, fine, aim))`, `src/engines/path.js`); and wrote down what the engines could not say. That list is the entry format (the last section).

All three are in `facts.json` already, so none was added: `mat-mos2`, `tfet-2d`, `ncfet` (kind `reported`; the first two verified 24 November 2026). Nothing here changes an engine.

## How the runs were made
- *The switch:* `trySwitch({ mat, shape, mech })`, which returns the engine's swing (mV per tenfold), its energy against today's silicon fin, whether it turns off cleanly, and the four goals of the switch lab. The 60 mV line is `swingLimit()` = **59.53 mV** at 300 K.
- *The carry:* `carry(stackOf(TODAY, { mat, shape, mech }, 'hearing'))` with every other setting today's (the stack's supply `V` stays at its 0.70 V default, so the carry does not use the lower voltage a steeper switch could run at: see the gaps).
- Silicon fin (today) for comparison: swing 66.7 mV, energy 1, gate delay 15 ps, chip clock 731 MHz, 424,695 answers a second at the mind.

## Run 1: an atom-thin channel (one layer of MoS₂)
- **The result:** One layer of molybdenum disulfide has a 1.8 eV direct gap (Mak et al., PRL 105, 2010); grown below 300 °C on a 200 mm wafer its electrons reach about 36 cm²/V·s (Zhu et al., Nature Nanotechnology, 2023); holes are not usable (Wang et al., Nature 610, 2022). Fact `mat-mos2`, kind `reported`.
- **As a switch:** `mos2/sheet/therm`. Swing **64.1 mV** (not under the 60 mV line), energy **1.15** of silicon's, clean. Goals met: off only.
- **Carried up:** gate delay 363 ps (24 times slower), chip clock **30 MHz** (silicon 731), 27,120 answers a second (silicon 424,695), energy per answer at the mind 0.105 µJ (silicon 0.097). The gate's energy is 4 fJ against silicon's 1: the gate rung's numbers do not come from the 2D channel's own physics.
- **Status the entry would carry:** *lab*: the material's numbers rest on three papers from different groups (the facts' sources), as a switch it is a lab result; the carry says what it costs, not that it wins.

## Run 2: a tunnelling switch (germanium into MoS₂)
- **The result:** Sarkar et al., Nature 526, 91 (2015): electrons tunnelling from germanium into two layers of MoS₂ turned on at an average **31.1 mV per tenfold over four tenfolds** of current, at room temperature. Fact `tfet-2d`, kind `reported`.
- **As a switch:** the engine has one material per switch, so the heterojunction cannot be written: the nearest spec is `mos2/sheet/tunnel`. Swing **38.6 mV** (the engine's, against the paper's 31.1), energy **0.60** of silicon's, clean. Goals met: off, energy, steep.
- **Carried up:** on current falls to about zero (rounds to 0 at one decimal; silicon 897), gate delay **4.4 µs** (290,000 times slower), chip clock **3 kHz**, **2 answers a second** at the mind. The engine says the switch *survives* (vmin 0.26 V) and is useless as a chip.
- **Why:** `src/engines/switch.js` line 181 sets the tunnelling switch's drive share to `exp(-4.5 Eg^1.5)`, which for a 1.8 eV gap is about 2 × 10⁻⁵. A germanium-to-MoS₂ heterojunction has a smaller effective barrier than MoS₂'s own gap; the engine cannot tell the two apart. So the run shows the engine's guess (the tunnelling probability's constant, marked as the lab's own choice in the engine's header) and not the paper's device.
- **Status the entry would carry:** *lab claim*: `facts.json` holds one source and this trial did not search for a second group's reproduction. A person should look for one (the sub-60 mV average over four tenfolds, at a useful current) before it moves a front.

## Run 3: a negative-capacitance switch (ferroelectric gate on MoS₂)
- **The result:** the proposal is Salahuddin and Datta (Nano Letters 8, 405, 2008); Si et al., Nature Nanotechnology 13, 24 (2018), measured a turn-on steeper than 60 mV per tenfold in MoS₂ transistors, essentially without hysteresis; whether the effect lasts at chip speeds is still argued. Fact `ncfet`, kind `reported`; its detail already says "still argued".
- **As a switch:** `mos2/sheet/nc`. Swing **49.2 mV**, energy **0.81** of silicon's, clean. Goals met: off, energy, steep.
- **Carried up:** gate delay 179 ps (12 times slower), chip clock **61 MHz**, 53,710 answers a second. Slower than silicon, and the best of the three 2D runs at it.
- **Status the entry would carry:** *lab, contested at speed*. The engine has no timescale for the ferroelectric: it treats the mechanism's gain as constant (`NC_GAIN`), which is exactly what is argued.

## What the engines could not say (the entry's missing fields)
1. **The device is more than a spec.** A heterojunction (run 2) and a ferroelectric stack (run 3) are not in the spec `{ mat, shape, mech }`. An entry needs a free-text *device* line and the engine spec it was mapped to, and says what was lost in the mapping.
2. **The paper's numbers and the engine's differ and both must show.** 31.1 mV (paper) against 38.6 mV (engine); the entry holds *claimed* (the paper's figure with its conditions: temperature, range of current, the number of devices) and *engine's* separately, the way `inventions.js` keeps measured and claimed apart.
3. **Conditions.** Temperature, supply voltage, current range, channel length, device count, and the **range over which the steep slope holds** (four tenfolds, not the whole turn-on). The engine's swing is one number at room temperature.
4. **On current is missing from the published headline numbers.** Run 2's carried result depends on the engine's drive share, not on anything the paper reports here. An entry must have a field for the drive current at the stated swing; without it the carry can only show what the engine guesses, so the entry marks the carried numbers *the engine's guess* (`GUESSES`), not evidence.
5. **Time.** Whether a result holds at the chip's speeds (run 3) is a property with its own evidence, not a property of the swing.
6. **Reproduction and status.** The status line the issue names (claim → reproduced → in a lab → in a product, or contested or withdrawn) needs its own evidence per step: *who reproduced it, on what, citing what*. A single `kind` per fact (`facts.json`) cannot carry the sequence; the entry carries the current status and a dated log of changes. Only an entry at *reproduced* or later may move a front; a *claim* is drawn "if true".
7. **The carry reads the switch but not the voltage it would run at.** The stack's `V` stays 0.70 V; a steeper switch could run lower (`vmin` 0.26 to 0.36 V in these runs). So the carry understates a steep switch's energy gain: an entry's carried numbers should say "at the stack's default voltage".
8. **Sender and credit.** A person always sends the entry (an agent may draft it): the ledger's existing `by`, `made`, `ai` fields cover this unchanged.

## The entry format, proposed
One ledger-style entry per published result (`kind` to be decided; it is a new kind, so a decision for a later task, not made here):
- `result`: a short name; `source`: reference and link; `fact`: the id in `facts.json` (new results add a fact first, with its kind).
- `device`: the device in words; `spec`: the engine's `{ mat, shape, mech }` key it was mapped to, or `none`; `lost`: what the mapping dropped.
- `claimed`: the paper's own numbers (each with its conditions) and `engine`: what the engine says for the spec, side by side.
- `status`: one of *claim, reproduced, in a lab, in a product, contested, withdrawn*; `log`: dated changes, each with its evidence (a paper or a link).
- `carried`: the carry's numbers for the stack, and the voltage assumption; `guesses`: the `GUESSES` ids the carried numbers rest on.
- `by`, `made`, `ai`, `words`: as every entry.
- Rule: a front moves only for `reproduced` or later; `claim` and `contested` are drawn as "if true".

## How to repeat this
`node` with the engines: `trySwitch` for the switch, `carry(stackOf(TODAY, fine, 'hearing'))` for the carry, as in the short scripts in this PR's description. The numbers above come out of the engines of 1 December 2026 (season 3); a later season may change them.
