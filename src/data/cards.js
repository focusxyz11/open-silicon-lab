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

/* The reading added on 13 December 2026, the same as the core questions' deck (the Slides artifact "Open Silicon: the 17
   core questions", round three): for each card, who first asked it, How it works (one or two parts of three steps;
   the second for the four questions that need more), the question seen from six fields, and its trace from the first
   thought to the newest work, every claim numbered by its source. Data only: the words are qc.<id>.first.*, how.*, f.*,
   tr.* in src/i18n/en/cards.json; the sources in src/data/sources.json, by id.
   - first: [year, source]; how: the sources of each part of How it works; fields: the source of each field's line, in
     FIELDS' order; trace: five steps, [year, source, kind] where kind is 'first', 'new' or '' */
export const FIELDS = ['chips', 'ai', 'life', 'matter', 'mind', 'society'];
export const READ = {
  perfect: { first: [1975, 'keyes1975'], how: [['keyes1975', 'llama2024']], fields: ['dixit2022', 'llama2024', 'elowitz2002', 'keyes1975', 'harris1998', 'tacoma1941'],
    trace: [[1975, 'keyes1975', 'first'], [1979, 'may1979', ''], [2003, 'ernst2003', ''], [2021, 'hochschild2021', ''], [2024, 'llama2024', 'new']] },
  dig: { first: [1938, 'shannon1938'], how: [['shannon1938', 'johnson1928', 'rabaey2003']], fields: ['rabaey2003', 'rouhani2023', 'adrian1926', 'johnson1928', 'liberman1957', 'swets2000'],
    trace: [[1928, 'johnson1928', ''], [1938, 'shannon1938', 'first'], [1948, 'shannon1948', ''], [2023, 'legallo2023', 'new'], [2023, 'rouhani2023', 'new']] },
  vn: { first: [1956, 'vonneumann1956'], how: [['vonneumann1956']], fields: ['hamming1950', 'wang2023', 'lindahl1993', 'shor1995', 'lashley1950', 'condorcet1785'],
    trace: [[1950, 'hamming1950', ''], [1956, 'vonneumann1956', 'first'], [1988, 'patterson1988', ''], [1995, 'shor1995', ''], [2025, 'google2025', 'new']] },
  sutton: { first: [2019, 'sutton2019'], how: [['sutton2019', 'epochdata', 'brown2020', 'llama2024', 'epoch2024', 'hernandez2020']], fields: ['mirhoseini2021', 'deepseek2025', 'darwin1859', 'lam2023', 'campbell2002', 'jumper2021'],
    trace: [[1997, 'campbell2002', ''], [2012, 'krizhevsky2012', ''], [2019, 'sutton2019', 'first'], [2020, 'kaplan2020', ''], [2025, 'deepseek2025', 'new']] },
  moore: { first: [1965, 'moore1965'], how: [['moore1965', 'dennard1974', 'chipdata']], fields: ['dennard1974', 'epoch2024', 'nhgri', 'feynman1959', 'wagenaar1975', 'mack2011'],
    trace: [[1965, 'moore1965', 'first'], [1974, 'dennard1974', ''], [2011, 'koomey2011', ''], [2020, 'leiserson2020', ''], [2024, 'epoch2024', 'new']] },
  line: { first: [1960, 'estrin1960'], how: [['hameed2010', 'estrin1960', 'trimberger2015']], fields: ['hameed2010', 'hooker2021', 'baldwin1896', 'jouppi2023', 'graybiel2008', 'kaplow1992'],
    trace: [[1945, 'vonneumann1945', ''], [1960, 'estrin1960', 'first'], [1985, 'trimberger2015', ''], [2017, 'jouppi2017', ''], [2023, 'jouppi2023', 'new']] },
  trust: { first: [1984, 'thompson1984'], how: [['intel1994', 'klein2009', 'thompson1984']], fields: ['intel1994', 'templeton2024', 'medzhitov2002', 'pappu2002', 'hardwig1985', 'freund2024'],
    trace: [[1984, 'thompson1984', 'first'], [1994, 'intel1994', ''], [2009, 'klein2009', ''], [2016, 'yang2016', ''], [2024, 'freund2024', 'new']] },
  physics: { first: [1990, 'mead1990'], how: [['landauer1961', 'berut2012', 'horowitz2014', 'mead1990']], fields: ['rabaey2003', 'legallo2023', 'bray1995', 'berut2012', 'attwell2001', 'mittal2016'],
    trace: [[1961, 'landauer1961', ''], [1990, 'mead1990', 'first'], [2012, 'berut2012', ''], [2019, 'borders2019', ''], [2023, 'legallo2023', 'new']] },
  eff: { first: [1865, 'jevons1865'], how: [['jevons1865', 'masanet2020', 'iea2025']], fields: ['masanet2020', 'iea2025', 'myers1997', 'fouquet2006', 'simon1971', 'duranton2011'],
    trace: [[1865, 'jevons1865', 'first'], [1980, 'khazzoom1980', ''], [2006, 'fouquet2006', ''], [2020, 'masanet2020', ''], [2025, 'iea2025', 'new']] },
  nat: { first: [1936, 'turing1936'], how: [['turing1936'], ['rado1962', 'bb2025']], fields: ['copeland2020', 'rice1953', 'adleman1994', 'cook2004', 'penrose1989', 'wolfram2002'],
    trace: [[1931, 'godel1931', ''], [1936, 'turing1936', 'first'], [1994, 'adleman1994', ''], [2004, 'cook2004', ''], [2025, 'bb2025', 'new']] },
  geo: { first: [1971, 'landman1971'], how: [['landman1971', 'horowitz2014']], fields: ['horowitz2014', 'gholami2024', 'west1997', 'nvidia2025', 'chklovskii2002', 'bettencourt2007'],
    trace: [[1971, 'landman1971', 'first'], [1995, 'wulf1995', ''], [2014, 'horowitz2014', ''], [2019, 'cerebras2019', ''], [2025, 'nvidia2025', 'new']] },
  copy: { first: [2022, 'hinton2022'], how: [['h100', 'llama2024', 'hinton2022']], fields: ['legallo2023', 'hinton2015', 'kagan2022', 'wootters1982', 'liu2012', 'polanyi1966'],
    trace: [[1958, 'vonneumann1958', ''], [1982, 'wootters1982', ''], [2015, 'hinton2015', ''], [2022, 'hinton2022', 'first'], [2023, 'smirnova2023', 'new']] },
  human: { first: [1960, 'licklider1960'], how: [['dellacqua2023', 'brynjolfsson2025'], ['condorcet1785', 'galton1907']], fields: ['dac2026', 'dellacqua2023', 'seeley2010', 'moravec1988', 'iyengar2000', 'galton1907'],
    trace: [[1960, 'licklider1960', 'first'], [1962, 'engelbart1962', ''], [1998, 'kasparov2010', ''], [2025, 'brynjolfsson2025', 'new'], [2026, 'dac2026', 'new']] },
  body: { first: [1991, 'brooks1991'], how: [['curcio1990a', 'curcio1990b', 'mcgeer1990', 'brooks1991']], fields: ['gallego2022', 'brohan2023', 'hochner2012', 'mcgeer1990', 'clark1998', 'hutchins1995'],
    trace: [[1988, 'moravec1988', ''], [1990, 'mcgeer1990', ''], [1991, 'brooks1991', 'first'], [2005, 'collins2005', ''], [2024, 'black2024', 'new']] },
  emerge: { first: [1972, 'anderson1972'], how: [['kesten1980', 'anderson1972'], ['wei2022', 'schaeffer2023']], fields: ['eccles1919', 'schaeffer2023', 'gordon2010', 'kesten1980', 'hopfield1982', 'hayek1945'],
    trace: [[1970, 'gardner1970', ''], [1972, 'anderson1972', 'first'], [1982, 'hopfield1982', ''], [2022, 'wei2022', ''], [2023, 'schaeffer2023', 'new']] },
  time: { first: [1962, 'simon1962'], how: [['jedec', 'gray1987', 'llama2024', 'simon1962', 'mccloskey1989'], ['simon1962']], fields: ['black1969', 'lazaridou2021', 'nobel2017', 'jedec', 'mcclelland1995', 'brand1999'],
    trace: [[1962, 'simon1962', 'first'], [1969, 'black1969', ''], [1987, 'gray1987', ''], [1989, 'mccloskey1989', ''], [2024, 'shumailov2024', 'new']] },
  self: { first: [1966, 'vonneumann1966'], how: [['vonneumann1966', 'novikov2025']], fields: ['novikov2025', 'silver2018', 'alberts2015', 'rothemund2006', 'thompson1996', 'goodhart1975'],
    trace: [[1966, 'vonneumann1966', 'first'], [1996, 'thompson1996', ''], [2011, 'jones2011', ''], [2021, 'mirhoseini2021', ''], [2025, 'novikov2025', 'new']] }
};
/* a card's sources numbered as they are first cited on it: who first asked, How it works, the fields, the trace */
export function sourcesOf(id) {
  const R = READ[id], order = [];
  for (const k of [R.first[1], ...R.how.flat(), ...R.fields, ...R.trace.map(x => x[1])]) if (!order.includes(k)) order.push(k);
  return order;
}
