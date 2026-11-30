# Landing prototype A: How small is one switch? (#660)

**Flag:** `?first=a` on `#/`. Only this branch has it (`claude/proto-landing-a`).

**What the visitor does first:** drags (or scrolls, or taps a ruler mark) through scale inside the landing's own square: a phone, its chip, a block, a cell, one switch, atoms, with a ruler on the right and the size read out in HTML. The question is the only text: *How small is one switch?*

**What changes:** the square is the plate the page lands on; levels are drafted flat pictures in canvas, one nested in the middle of the last. Reaching the atoms (or the switch, then the atoms) makes the square pull back by itself and dissolve into the landing, where that switch is one of 336 billion.

**How it leads into the fifty years:** the first moment is scale (the lab's dive axis); the fifty years are time. The landing's count answers the question the visitor just asked, and the hold is the next move.

**Cost:** `holdfirst.js` 12 KB + `holdfirst.css` 3 KB, fetched only with the flag (a real build would load it after the first paint, outside the 420 KB budget). 12 small words in `hold.json` (English only). Hook: 3 lines in `hold.js`.

**Risks:** the level sizes (15 cm, 12 mm, 1 mm, 4 um, 50 nm, 2 nm) are rounded and not yet in `facts.json`; the dive overlaps with the lab's own dive and stack (scale is a core view elsewhere); the phone level is the weakest picture; the exponential zoom between block and cell is fast.
