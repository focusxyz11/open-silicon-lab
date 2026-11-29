# The first view: three landings on the one chip

A prototype for the landing of Hold (`#/`), 29 November 2026, designed with Claude Fable 5.2. Open
`docs/prototypes/landing-fable/index.html` from the local server: `#one`, `#two`, `#three` (the dashed pill at the
lower left switches; ↺ returns to the landing at rest; `?theme=light` or `dark` forces a theme, ◐ in the bar toggles).

Each option is a **camera state over the page's own chip**: the same twelve cells laid out by the same plan
(`fit()` in `src/v2/hold.js`, so 4 by 3 at 1440×900, 6 by 2 at 1280×800, 3 by 4 on a phone), the same plates, type, red
and blue. Nothing is a splash screen: from every landing the first gesture moves the camera, and the page goes on.

| | Idea in one line | The striking point, and its fact | First gesture, and where it leads |
| --- | --- | --- | --- |
| **One: One more doubling** | Land on *now*: the square full, one press short of the wall. | **336 billion transistors** on one chip (`rubin-gpu`), and the next doubling does not come: a generation gives ×1.15, not ×2 (`node-n2`). | **Hold.** The square shakes against the red wall, the dashed *twice* stays out of reach, *Holding stopped working*; the same hold pulls the camera back until the square is one block of twelve and four fail the check. Scroll up, or the blue *Fifty years under one finger*, runs the same square back to one transistor. |
| **Two: More room ahead** | Land on the next fifty years: one solid bar behind, one open bar ahead. | **×146 million behind, ×14 billion ahead** (`rubin-gpu` ÷ `transistor-trend`; 40 pJ a bit, `energy-moving-data`, down to kT ln 2, `landauer-measured`), and below the third rung *no one has a number here yet*. | **Tap *Down a rung*** (or scroll): the mark falls, the open bar fills, the camera eases to the block's own frame and the headline on the ground becomes the block's glass card. Escape or the bar's small chip pulls back to the whole chip. |
| **Three: Four checks fail** | Keep #582's whole chip, but quiet: only what fails is loud. | **Four of the chip's blocks fail a check** (the four walls); the page's own status line says *signed off for making: not yet*. | The check sweeps once on arrival. **Tap a wall** and the camera flies in. |

The page says ×14 billion (`AHEAD` = 1.39 × 10¹⁰), so the prototype does too, not "ten billion".

## What each reuses from the real page

- **One.** The years block at `d = DWALL − ε`, in the quiet grammar the fifty years already open with (the square, the
  count and the hold button alone, `rv 0`). The die, the glass, the wall inset (`paintDie`, `paintWall`), the count,
  `hd.hint.wall`, the wall card and *Meet the four walls*. The hold that pushes and then pulls the camera back is
  already in `hold.js` (`Yr.wallPush`, then the scroll goes on).
- **Two.** `PL.next` unchanged (bars, ladder, *Down a rung*, `S.next`), `hd.next.n`, `hd.next.h`, its two cards.
- **Three.** The whole-chip state, `.d-reg`, `.dv`, `.d-scan`, the title cell, the steps.

## What the real code would need

- **One** (smallest).
  `src/v2/hold.js`: `goAddr` sends `#/` to `goPlate('years', DWALL − ε)` instead of `fly(p0 + vh * 1.1)`;
  `#/hold/chip` keeps the whole chip and `addrOf` writes it for `pull`. `rvWant()` stays 0 until the visitor moves in
  time, so Moore's law waits. The blue way in (`.d-yrs`) joins the HUD. The wall card (`wc`) waits for the first
  full push instead of standing at its scroll position.
  `src/v2/holdplates.js`: the wall's inset opens with the push (`Yr.wallPush`) and the red square grows from *now* to
  ×1.15; the red edge is drawn from the last doubling on.
  `src/styles/hold.css`: `.b-hud.lands` (the count at 168u, no readouts), `.b-hold.lands`.
  Words: one, `hd.land.say` ("On one chip, in 2026. One more doubling: hold."), in four languages.
  Checks: the first page's smoke section expects `#/` on the whole chip; `docs/PHONE.md`; branch
  `claude/before-hold9-2026-11` first.
- **Two.** `hold.js`: a landing frame beside `F.next` in `plan()` (nearer, off centre), `--rev` 0 while landed, the
  section's cards held until the first rung, the head card drawn bare (`.card.bare` in `hold.css`). `goAddr` as above
  with `'next'`. Words: `hd.land2.say`. More than One: a new keyframe and a new card state, and the story's order
  (walls before the next fifty) is entered from its middle.
- **Three.** `hold.css` / `holdnotes.css`: far blocks that pass at 0.42, `.h-chm` on hover or focus only.
  `hold.js`: the check runs by time on arrival (today it is tied to the scroll, `sp`), the title cell's words
  (`hd.land.title`, `hd.land.line`), no legend or status at rest.

## Recommendation: One

1. **It is the page's hinge.** Fifty years lie behind this state and the walls and the next fifty ahead of it. It is
   *now*, which is what the page's red means. One and Two tell the same thesis; One is where it starts.
2. **The first gesture is the page's own, and it carries the thesis.** Hold is the one gesture the page keeps for the
   fifty years. Used first, at the one place it fails, it is `ONE-WORLD.md`'s first sixty seconds: the square, one
   press, one wreck. Nobody has to read why the lab exists.
3. **One object, one number, one button.** The full die is the richest drawing the page has, and it is the same square
   the one transistor was: the old landing's subject, at the other end of time.
4. **Least new code and no new system.** It is an existing state with a quieter frame; the push and the pull-back exist.
5. **The phone gets the same idea**, simpler: the square, the count under it, hold under the thumb.

Risks. A first press that fails must read as meant, so the push has to be loud within a second (shake, red, the
card). A newcomer has not felt a doubling yet: the blue link is one tap, but test whether landing one generation
earlier (so the last doubling is felt before the wall) reads better.

**Two** is the stronger message of hope and the better poster, but energy per bit is an abstract first contact, and
its gesture is a tap, not the page's hold. It is the best *second* screen: the walls lead to it. **Three** is the
cheapest and keeps #582, but an overview has no single point; its quiet chip is worth keeping for the whole-chip
state whichever landing is chosen.

## What the prototype is not

Only the years and the ladder are ports of the real plates; the other ten blocks are sketches, enough to stand on
the chip. Moments, challenges and sources' sheet are not played. The real page scrolls a long story; here a notch of
the wheel is a step (through the fifty years it is time, as on the page). Besley is not loaded, so the serif is the
system's. For checks: `window.__land.state()`, `.hold(true)`, `.forward()`, `.back()`, `.chip()`, `.block(id)`,
`.years(d)`.
