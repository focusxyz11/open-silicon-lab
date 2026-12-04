# Five registers, five looks: style tiles

Round three of #876 (the owner, 3 December 2026). Round one drew the switch as five unrelated pictures (the object was
lost); round two drew the gate once with new words in each register (the registers were not distinct). The owner's
diagnosis: a level is not only a task described in words, it is consistency of design, style and goal. So a register
is **a goal and a genre**: a whole visual grammar (form, light, motion, type, numbers, what you do), the same for every
object in that register, the way map layers each have their own look while the streets keep their place.

These tiles test that before any prototype: the same NAND gate in each register's genre. Open `index.html` (built by
`build.mjs` from `index.src.html` and `data.json`).

| Register | Genre | Here |
| --- | --- | --- |
| Explain | a documentary frame, a cutaway | the gate lit, the current finding the open path; no numbers |
| Structure | a block diagram | flat, one ink, one accent; names only |
| Trade-off | an instrument, a design-space plot | energy against delay as the voltage moves (`carry()`), your point at 0.40 V, today at 0.70 V, the failing region red |
| Build | a tool's own canvas | exactly what Yosys 0.70+188 returned (`netlist.mjs`, `../reality-nand.mjs`): one `$_NAND_` cell, 3 ports, 3 wires, the truth table proved |
| System | an ensemble forecast | 24 histories of a chain of 50 gates (`vote.js`, parts failing one use in fifty): 66 in 100 right with one copy, 97 with nine voting, for ×27 the uses |

**The same in all five:** the name and the badge (the gate's four switches in one arrangement), blue for yours, red for
a break. *Build* is the honest exception: the tool sees one cell, the switches live inside its cell library.

**Where it collides with the design system** (`docs/ONE-WORLD.md` §4, one meaning per channel): *Explain*'s light and
flow already mean a chip in use, *Structure*'s line already means a chip as designed (material is the life stage), and
the truth marks (grain) overlap with the registers. If these looks are right, those channels need re-assigning first.

Regenerate the data: `node docs/prototypes/876/tiles/data.mjs && node docs/prototypes/876/tiles/build.mjs`.
