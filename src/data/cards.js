/* A card for each core question (#517; the prototype and its design: docs/prototypes/cards/README.md): the whole
   question, one still picture you can move, why it matters, and where it lives in the lab. The view is src/v2/qcard.js
   at #/q/<id>; one card at a time, never a row, list or menu of them (the only way from one card to another is It
   meets).

   Data only; every word is in src/i18n/en/cards.json (qc.<id>.*: stand, cap, the controls h and v with their ends
   h0 h1 v0 v1, why.chip why.ai why.beyond, true, open). What a card shows of the lab (where the question lives, what
   it meets, the questions from the field under it) is read from src/data/frame.js and src/data/places.js, never
   written here.
   - pic: the module that draws its picture (src/v2/qcpics<n>.js; 4 holds the questions added since 28 November, loaded when the card opens) under the question's id
   - two: the picture has a second control (↕) besides the first (↔)
   - facts: the facts its True line names (src/data/facts.json); every number in that line is in one of them
     (tests/qcard.test.mjs). src: a source that is the lab's own model rather than a fact (its words: qc.<id>.src)
   - open: where its Still open is already written, when it is (nothing is written twice); ask: a question from the
     field to show under It also asks when none is filed under it first
   - tall: the picture shows the single case and the whole law side by side, so on a phone, where the two stack, it
     is drawn taller
   - engine: what computes the picture's measures (for the build's notes and the tests): an engine of the lab, or a
     plain series of its data; none is computed in the picture's module (#550) */
export const CARDS = {
  perfect: { pic: 1, tall: true, facts: ['sdc-rate'], engine: 'engines/lens.js' },
  dig: { pic: 1, facts: [], src: 'model', engine: 'engines/lens.js', open: 'frame.meet.dig.physics.open', ask: 'secret' },
  vn: { pic: 1, two: true, tall: true, facts: ['vn-1956'], engine: 'engines/redundancy.js' },
  sutton: { pic: 2, facts: ['sutton-2019'], engine: 'engines/nandsearch.js' },
  moore: { pic: 2, two: true, facts: ['transistor-trend', 'clock-stall'], engine: 'data/hold.js' },
  line: { pic: 2, two: true, facts: ['asic-vs-cpu'], engine: 'engines/fixedfluid.js' },
  trust: { pic: 1, facts: ['fdiv-rate'], engine: 'engines/floor.js' },
  physics: { pic: 3, facts: ['landauer-measured'], engine: 'engines/lens.js' },
  eff: { pic: 1, two: true, tall: true, facts: ['dc-electricity'], engine: 'engines/bet.js' },
  nat: { pic: 3, facts: ['rule110-cook'], engine: 'engines/automaton.js' },
  geo: { pic: 3, two: true, facts: ['energy-moving-data'], engine: 'engines/lens.js' },
  copy: { pic: 3, facts: ['brain-power'], engine: 'engines/mortal.js' },
  human: { pic: 3, facts: ['agentic-eda'], engine: 'engines/thousand.js' },
  body: { pic: 4, tall: true, facts: ['body-photoreceptors', 'body-optic-nerve'], engine: 'engines/body.js' },
  emerge: { pic: 4, two: true, tall: true, facts: ['emerge-kesten-1980'], engine: 'engines/emerge.js' },
  /* the sixteenth (#627): every pace on one axis of time; True, the five-minute rule and its revisit ten years on */
  time: { pic: 4, tall: true, facts: ['five-minute-1986', 'five-minute-1997'], engine: 'engines/time.js' }
};
/* the three parts of Why it matters, the same for every question: what the lab asks of a core question */
export const WHY = ['chip', 'ai', 'beyond'];
/* the four depths every chip shares, and the rungs of your stack from the bottom up (src/data/path.js RUNGS) */
export const SHARED_DEPTHS = ['block', 'gate', 'switch', 'atom'];
/* the places of the Map's cut, in the loop's order: each digs a shaft of its levels (src/data/places.js) */
export const CUT = ['studio', 'quarry', 'fab', 'test', 'port', 'datacentre', 'phones', 'cars'];

/* the living map's branches (#684, prototype on claude/proto-living-map): the sub-questions a card draws for each core
   question, its own controls first (docs/discuss/branches.mjs holds them for the discussions; words qc.map.<id>.b.*);
   the core questions it meets follow them, read from MEETS. Only Emergence so far */
export const MAP = { emerge: ['scale', 'organization', 'exchange', 'feedback'] };
