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
  time: { pic: 4, tall: true, facts: ['five-minute-1986', 'five-minute-1997'], engine: 'engines/time.js' },
  /* the seventeenth (#865): a machine that builds a copy of itself, and the copy's copy, each richer or poorer by the
     jobs it does; True, von Neumann's threshold and Thompson's circuit evolved in silicon */
  self: { pic: 4, two: true, tall: true, facts: ['von-neumann-1966', 'thompson-1996', 'dgm-2025'], engine: 'engines/generations.js' }
};
/* the three parts of Why it matters, the same for every question: what the lab asks of a core question */
export const WHY = ['chip', 'ai', 'beyond'];
/* the four depths every chip shares, and the rungs of your stack from the bottom up (src/data/path.js RUNGS) */
export const SHARED_DEPTHS = ['block', 'gate', 'switch', 'atom'];
/* the places of the Map's cut, in the loop's order: each digs a shaft of its levels (src/data/places.js) */
export const CUT = ['studio', 'quarry', 'fab', 'test', 'port', 'datacentre', 'phones', 'cars'];

/* The living map (#757; prototyped on Emergence, #684, docs/prototypes/living-map/NOTE.md): each core question's
   branches, the sub-questions its map draws, its card's own controls first where it has them. The one home for them:
   the card's map (src/v2/qcard.js) and the discussions' threads (docs/discuss/make.mjs) both read this list and its
   words, qc.map.<id>.b.<branch> (the name), .q (its question) and .m1 to .m3 (the questions under it), or where MAP_WORDS
   says they already are. An id is the
   branch a ledger entry names (src/engines/ledger.js: noticed, tried, asked), so it is a plain word (a-z, 0-9, at most
   24) and never a core question's id (those are the branches where it meets another question, read from MEETS) */
export const MAP = {
  emerge: ['scale', 'organization', 'exchange', 'feedback'],
  perfect: ['clock', 'copies', 'world', 'test'],
  dig: ['gap', 'noise', 'senses', 'enough'],
  vn: ['vote', 'often', 'together', 'graceful'],
  sutton: ['search', 'clever', 'cheaper', 'understanding'],
  moore: ['year', 'yourline', 'up', 'afford'],
  line: ['where', 'moves', 'special', 'reshaping'],
  trust: ['big', 'proof', 'records', 'ai'],
  physics: ['heat', 'matter', 'atoms', 'close'],
  eff: ['eager', 'cost', 'saving', 'plant'],
  nat: ['rule', 'nature', 'hard', 'copying'],
  geo: ['apart', 'many', 'trip', 'shape'],
  copy: ['kept', 'running', 'copying', 'sloppy'],
  human: ['designs', 'together', 'who', 'depends'],
  body: ['where', 'materials', 'world', 'copying'],
  time: ['pace', 'memory', 'learning', 'ageing'],
  self: ['mistakes', 'test', 'threshold', 'unexplained']
};
/* a branch's words already written elsewhere in the lab, where they are (nothing is written twice): a question from the
   field or a meeting's own question that is also a branch's; mapKey gives the name of a branch's words, its name (part
   ''), its question ('.q') or one under it ('.m1' to '.m3') */
export const MAP_WORDS = { 'line.special.q': 'field.general.q', 'trust.records.q': 'frame.meet.human.trust.q', 'copy.sloppy.q': 'field.brain.q', 'human.who.m1': 'field.anyone.q', 'body.world.m1': 'field.moravec.q' };
export const mapKey = (id, b, part = '') => MAP_WORDS[id + '.' + b + part] || 'qc.map.' + id + '.b.' + b + part;
/* how many askings on a branch nobody drew grow it on the map, dashed, until the review gives it a name of its own (an
   id above and its words). The twice-monthly review sets it (docs/reviews/community.md); two since the prototype */
export const GROW = 2;
