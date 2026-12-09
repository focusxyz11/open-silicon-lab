# Archive

What was taken out of `main` because it is history, not where things stand, and where to find it. Nothing here was
deleted unread: every item is kept, as it was, on the named branch **`claude/archive-2026-12`** (main as it stood on
8 December 2026, before the cleanup). To read one: `git show claude/archive-2026-12:<path>`, or open the branch on
GitHub.

The rule (the owner, 8 December 2026: simplify, to avoid complexity and conflict): a file leaves `main` when it is
history and nothing live depends on it (no test, script, deploy step or code comment reads it). A history file that
something live still reads stays where it is and is marked *history* in [README.md](README.md). The decisions behind
everything below are in [DECISIONS.md](DECISIONS.md), which is never archived.

## Taken out on 8 December 2026

| Path | What it was | Why it left |
| --- | --- | --- |
| `docs/shots/` (216 to 617) | Screenshots of tasks from 13 to 29 November 2026 (about 24 MB) | The tasks are built and closed; every newer task keeps its screenshots in its pull request (`pr-shots/`). Cuts the clone of every session |
| `docs/reviews/spine.md`, `docs/reviews/spine/` | The plan of the thirteen core questions as the spine (22 November), with its screenshots and the *seams* prototype | Built (#302 to #309, #315); the questions are seventeen and live in [QUESTIONS.md](QUESTIONS.md) |
| `docs/reviews/complete-2026-11-25.md` | The review of the whole site on 25 November | Built (#374 to #380); the latest review is [reviews/complete-2026-12-02.md](reviews/complete-2026-12-02.md) |
| `docs/reviews/atom-level.md`, `block-level.md`, `gate-level.md`, `switch-level.md` | Reviews of four levels of the earlier site (13 November) | Written before the restart's structure and the levels × parts grid; the levels now live in [ONE-WORLD.md](ONE-WORLD.md) §4 |
| `docs/reviews/ideas/` (`agents.html`, `transistor.html`), `docs/reviews/senses/hear.html` | Prototypes of three picked ideas | Built (#316, #317, #329, the ledger replay); their ideas stay in [IDEAS.md](IDEAS.md) |
| `docs/prototypes/landing/`, `docs/prototypes/landing-fable/` | The first-page landing prototypes (29 November) | Picked: Fable's option One, built (#632, #633); the first page is [HOLD.md](HOLD.md) |
| `docs/prototypes/ways-in/` | The ways-in prototype (28 November) | Answered by a rule rather than a menu (ONE-WORLD, #571, #578); [WAYS-IN.md](WAYS-IN.md) stays |

## History kept in place

These are history but something live still reads them, so they stay, marked *history* in [README.md](README.md):
`docs/framework/` (tests and the deployed `/framework` page read it), `docs/FRAME.md` and `docs/INTERACTION.md` (cited
by code), `docs/reviews/structure.md`, `models.md`, `art-direction.md`, `transitions.md` (cited by code), and
[FINISHED.md](FINISHED.md) (the nights' history). Merging the shape documents so fewer of them are needed is #1203.
