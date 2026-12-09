/* The discussions' own part of the seventeen threads (#663): for each core question, the short form of its title, one
   thing to try and one to notice on its card. Everything else in a thread is read from the lab by make.mjs: its
   branches and the questions under them from the one home every view reads (src/data/cards.js MAP and the words
   qc.map.<id>.b.*, #757), why it matters, the related questions, the field's open threads, the addresses. Questions
   only: nothing here answers a core question. Written by Claude Opus 5.5 in the nightly build of 1 December 2026, for
   the owner's review; the branches moved to the lab's own data on 2 December 2026 (#757). */
export const START = {
  emerge: {
    short: 'when do parts do what none can alone?',
    try: 'On the card, keep the field the same size and move the share of links slowly. Then do it again with a field twice as big.',
    notice: 'Where a way across first appears, and how sudden that step looks, for a small field and a big one.'
  },
  perfect: {
    short: 'why does a perfect design fail in the real world?',
    try: 'On the card, ask for a faster clock, step by step, and watch how many copies still work.',
    notice: 'Where the first copies start to fail, while the design itself has not changed at all.'
  },
  dig: {
    short: 'where does the digital world end?',
    try: 'On the card, bring the 0 and the 1 closer together, a little at a time.',
    notice: 'When the first wrong bit appears, and whether it comes gradually or all at once.'
  },
  vn: {
    short: 'how can a whole be more reliable than its parts?',
    try: 'On the card, make each part a little less reliable, then add copies that vote.',
    notice: 'Where more copies stop helping, and what happens to the whole on either side of that point.'
  },
  sutton: {
    short: 'why does more computing keep beating cleverness?',
    try: 'On the card, give the search more computing, step by step.',
    notice: 'When the search first passes the design made by hand, and what its circuit looks like then.'
  },
  moore: {
    short: 'what will be the next Moore\'s law?',
    try: 'On the card, move to the years after 2021 and draw your own line for what comes next.',
    notice: 'How far your line leaves the old doubling, and what you had to believe to draw it.'
  },
  line: {
    short: 'fixed structure or fluid adaptation?',
    try: 'On the card, move the line between fixed and fluid, then let the work move on since the chip was designed.',
    notice: 'Which side wins while the work stays the same, and when that changes.'
  },
  trust: {
    short: 'what can trust rest on when nobody can check?',
    try: 'On the card, make the numbers wider, one step at a time.',
    notice: 'How quickly the cases a test would need to try outgrow any test you could run.'
  },
  physics: {
    short: 'fight physics, or let it compute?',
    try: 'On the card, turn up the heat, as noise on every signal.',
    notice: 'What the exact logic has to do to stay exact, and what the physical answer does instead.'
  },
  eff: {
    short: 'when does greater efficiency cut what we use, and when does it fuel more?',
    try: 'On the card, make each answer cheaper, then change how eagerly the world asks.',
    notice: 'Which way the total turns as each answer gets cheaper, and where it changes direction.'
  },
  nat: {
    short: 'what, if anything, lies beyond computation?',
    try: 'On the card, change the rule one bit at a time.',
    notice: 'Which rules die out, which repeat, and which keep making something new.'
  },
  geo: {
    short: 'is the ceiling of intelligence a geometry problem?',
    try: 'On the card, pack the parts closer, then add more of them.',
    notice: 'Where speed is won and where the heat starts to rule, and how the two move as the parts multiply.'
  },
  copy: {
    short: 'must a machine give up copying to think like a brain?',
    try: 'On the card, move where the mind is kept, from a program towards the parts.',
    notice: 'What each step gains in running cost, and what it does to the copy.'
  },
  human: {
    short: 'what can only humans bring?',
    try: 'On the card, let the machine make designs, then keep the one you would choose.',
    notice: 'What made you pick it when the checks had nothing more to say.'
  },
  body: {
    short: 'how much of intelligence is the body and the world?',
    try: 'On the card, move where the work is done, from the processor towards the sensor.',
    notice: 'What crosses the wire each frame, and when the hand is first seen, as the work moves.'
  },
  time: {
    short: 'how do timescales shape what a system can become?',
    try: 'On the card, change how long the world takes to change.',
    notice: 'Which pace decides what is best to fix, to learn or to fetch, and where that changes.'
  },
  self: {
    short: 'can a machine build a machine more complex than itself?',
    try: 'On the card, let a row of gates copy itself for sixty generations, first with no copying mistakes, then with three in ten.',
    notice: 'Which jobs the copies do that the person\'s design never did, and what the test counted as a job.'
  }
};