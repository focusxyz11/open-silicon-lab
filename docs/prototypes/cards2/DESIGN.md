# One card language (#661, prototype, 30 November 2026)

Not part of the site: a prototype behind `?cards=2` (`src/core/cards2.js`, `src/styles/cards2.css`). Nothing is merged.
Words are English only (`qc.c2.*`, `hd.card.kind`, `hd.card.src`, `game.c2.*`).

## The cards today, and what each must hold

| Card | Where | Holds now | Trouble |
| --- | --- | --- | --- |
| Moment (gate, job, bug, light) | first page | numbered badge, kicker, a long sentence, a question in italic, a lab link | badge tied to a part by number; question restated; no source |
| Block (leak) | first page | three panels (what is true, try it with people-trying, the question behind it), badges 1 and 2 | text on both sides of the picture; a step just for the question; physics line in tiny mono |
| Block, one card (#637, B) | first page, `?card=1` | name, three sentences, one try, play, chips | the model for the rest; no source part |
| Core question `#/q/<id>` | its own page | the question, one picture, sliders, measures, the lab's footprint, meets, asks, why in three parts, True, Still open | a two-column page with a rail of small windows (footprint, meets, asks) beside the picture; the card and the page are one thing |
| Lens (Ask) | side panel at a level | question, one true thing, the question in amber, challenges as buttons, meets | a list, not a card; it is the question card's small form |
| Challenge in Do | side panel | stage kicker, serif title, badge, bold goal, long intro, controls | title, goal and intro each say what to do; "how true" sits mid-card; the panel is a full-height window beside the picture |

Every card, whatever it is, must answer six things in this order: **what kind of thing is this, what is asked, why it
matters, what to try, where it is known from, where it leads.** Screenshots: `inv-<card>-<1280|390>-<night|day>.png`.

## The language

Six parts, always in this order, with the same name and style on every card.

| Part | Is | Question card | Challenge card |
| --- | --- | --- | --- |
| 1 Kind | one mono line: kind, then where | `Question · Time`, amber ring with the lens mark | `Challenge · Wall 1 of 4` or `· Use, in a chip's life · Data centre`, kind word in the lab's blue |
| 2 Ask | the one thing the card is for | the question, whole, serif italic 22-26 px | the name of the challenge, bold sans 20-22 px (a block keeps its display name) |
| 3 Why it matters | at most three short sentences | one sentence under the question (`qc.<id>.stand`) | the lab's `why`, three lines then a clamp; a block's sentences light their part on hover |
| 4 Try | what to do; its control stays on the picture | `Try · Drag on the picture`, sliders | `Try`, then the goal in 16 px semibold; the lab's controls follow |
| 5 Source | one line: what it is known from and how sure | `Source`, the facts with their kind (`reported`, `model`) | `How true`, the fidelity mark; a block quotes its law |
| 6 Ways in | at most three, as pills | `Where it lives`, `7 challenges`, `2 experiments` | the lab link and what people are trying |

**Differences between the two kinds are only these:** the ask's type (serif italic against bold sans), the colour of the
kind word (lens amber against the lab's blue) and part 6 (a question leads outward, a challenge leads to a place to play).
Same shell, same spacing, same motion. A challenge, once won, opens its question, the same two cards joined.

| | |
| --- | --- |
| Shell | glass of the lab (`--panel`, 1 px `--line`, blur), radius 18, padding 20-24, parts 12-16 apart, one hairline above Try and one above Source |
| Type | kind 11 mono caps +.06em; ask 22-26 serif italic / 20-22 sans bold; body 15/1.5; try 16/1.38 semibold; meta 12.5/1.45 |
| Colour | the lab's tokens, one palette day and night; amber for a question (darker by day), blue for a challenge, red only where Hold already uses it |
| Motion | one arrival: 0.3 s fade and a 6 px rise; nothing moves after; hover only lights (a sentence lights its part, no lines, no numbers); none under reduced motion |
| Width | 424 px on a desktop card over a picture, 22 px inside a Do panel (440-520); a phone is one column, the card full width under the picture |
| On the picture | the card sits over the picture's *free* side and overlaps its edge by about 30 px at most; the picture is moved aside and draws 44 px in from the edge, so nothing it is about is under the card. In Do the panel stays beside, and the picture is framed left of it, as today |
| Never | a number or wire from text to picture, a window beside a picture holding long text, a "question behind it" line, words drawn into a 3D scene |

## Two directions for the core-question card

**Picture first (`?cards=2`, the default).** The stage is the picture, 540 px tall and wide. The card, 424 px of glass,
holds parts 1 to 6 down the left and overlaps the picture's edge. Under the fold: why it matters in three parts, True and
Still open, then the lab (footprint, meets, asks) as one band of three, no rail. Its picture reads alone: measures and
caption sit under it, nothing of the card is needed to understand it (the discussions, #663, can crop it).

**Reading first (`?cards=2&form=read`).** One column, 920 px: the question large (28-38 px), the sentence, the picture,
Try with its measures, Source, Ways in; below, why it matters, True, Still open, and the lab as a band of three. The card
is a page you read from the top; the picture is a figure in it.

Recommendation: picture first, because the picture is the lab's reason to exist and the owner wants a visual-first
lab; the reading form is the same card with the picture smaller and is what the phone becomes anyway.

## What is not done in the prototype

The Ask lens card and the moment cards (the first page's four) are not restyled; the lens card is the question card's
small form (parts 1, 2, 4 and 6), the moments take the block card as built. Do's long intro (`tswintro`) is hidden and
the lab's own controls and gauges are untouched. French, Spanish and Chinese are not written. Smoke checks are not run.
