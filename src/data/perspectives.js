/* Perspectives (#851, the kernel test: docs/ONE-WORLD.md §5, docs/LABS.md): the challenges that name no turn of the
   main thread (src/data/turns.js), no rung of your stack (src/data/path.js RUNGS, the rung the Map places its level on)
   and no lens that rises on it (a home question with a row in RISES, src/data/frame.js). They do not change or show
   your machine on the thread: each is reached from the kernel, never a world of its own. What becomes of each (kept
   quiet, folded in, or retired, on a named branch first) is the owner's call; nothing here is hidden or removed.
   Data only; tests/kernel.test.mjs keeps every challenge named or listed here, and this list from growing: it may only
   shrink. Sorted on 4 December 2026 by Claude Opus 5.5 in the nightly build.
     id   the challenge (CHALLENGES, src/v2/loop.js)
     lab  the lab that declares it (src/data/labs/), when a lab does: a lab whose every challenge is listed here is a
          perspective too
     say  one line on what it is (src/i18n/en/place.json) */
export const PERSPECTIVES = [
  /* the halting problem on the community's core: its home question, whether nature computes, rises on no stack, and it
     stands at the Lab, at no level of any rung */
  { id: 'halt', lab: 'halt', say: 'lab.persp.halt' }
];
