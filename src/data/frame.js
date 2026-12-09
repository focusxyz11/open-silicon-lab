/* The seventeen core questions: the frame behind everything the lab shows (docs/QUESTIONS.md; thirteen until 28 November
   2026, when the owner added Body and world and Emergence; sixteen since 29 November 2026, with the question on time, #624;
   seventeen since 3 December 2026, with Machines that build machines, #863).

   On the picture they are never shown together (since 30 November 2026 they may be listed elsewhere, as in the
   community's discussions, but never answered directly: docs/QUESTIONS.md). Each one is a lens: at any level of any view, the questions
   that live there are offered by their short names, and the one chosen is shown alone, with its form at that level,
   something true there, what can be played there, the question it meets there, and the way on (src/engines/frame.js,
   drawn by the card's Ask face in src/v2/frame.js).

   Data only; every word is in src/i18n/en/.
   - QUESTIONS: id, word (the question itself; where the lab already had it, its existing home), icon (a 24 x 24 stroke
     path for its lens). Its short name is frame.q.<id>, what its lens shows frame.q.<id>.hint.
   - FILED: everything filed once, its home question first, then the one or two it joins. A test checks nothing is
     left out, nothing is filed twice and every question is real.
       field        the questions from the field (src/data/questions.js), which lead: where one has its home at a level,
                    it is the first form its home question takes there (src/engines/frame.js weighs it most)
       stops        the earlier threads' stops (STOPS in src/data/weave.js); the eleven threads are the earlier framework,
                    their words stay, and nothing new is filed by thread
       experiments  the experiments (src/data/experiments/)
       challenges   the challenges (src/v2/game.js)
   - MARKS: at each level, the part each lens that lives there is about, where its mark stands on the picture.
   - MEETS: the pairs of questions that share content, each named for what joins them (frame.meet.<a>.<b>), with the
     shape they are drawn in when both are held. */

export const QUESTIONS = [
  { id: 'perfect', word: 'field.perfect.q', icon: 'M5 8l0 0M9 15l0 0M13 6l0 0M17 12l0 0M7 19l0 0M15 18l0 0M19 6l0 0' },
  { id: 'dig', word: 'home.q.dig', icon: 'M2 16h4V8h6v8h6V8h4' },
  { id: 'vn', word: 'home.q.vn', icon: 'M5 6l0 0M12 6l0 0M19 6l0 0M5 15l4 4 10-10' },
  { id: 'sutton', word: 'home.q.sutton', icon: 'M3 20c6 0 9-4 11-9s4-7 7-7M3 20h18' },
  { id: 'moore', word: 'home.q.moore', icon: 'M4 20V5M9 20v-9M14 20v-5M19 20v-2' },
  { id: 'line', word: 'home.q.line', icon: 'M4 4h16v16H4zM12 4v16M15 8h2M15 12h2M15 16h2' },
  { id: 'trust', word: 'home.q.trust', icon: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-6' },
  { id: 'physics', word: 'home.q.physics', icon: 'M2 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0' },
  { id: 'eff', word: 'home.q.eff', icon: 'M13 2L5 14h6l-1 8 8-12h-6z' },
  { id: 'nat', word: 'home.q.nat', icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18' },
  { id: 'geo', word: 'home.q.geo', icon: 'M4 4h16v16H4zM9 9h6v6H9z' },
  { id: 'copy', word: 'home.q.copy', icon: 'M8 8h12v12H8zM4 16V4h12' },
  { id: 'human', word: 'home.q.human', icon: 'M7 11V6a1.5 1.5 0 0 1 3 0v5M10 10V4a1.5 1.5 0 0 1 3 0v6M13 10V5a1.5 1.5 0 0 1 3 0v8c0 4-3 7-6.5 7S5 17 5 14v-2a1.5 1.5 0 0 1 3 0' },
  /* added 28 November 2026 (docs/DECISIONS.md): a figure standing on the ground; three parts overlapping, and in the
     middle what belongs to none of them alone */
  { id: 'body', word: 'home.q.body', icon: 'M12 3a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M12 8v6M7 11l5-2 5 2M9 20l3-6 3 6M2 20h20' },
  { id: 'emerge', word: 'home.q.emerge', icon: 'M7.5 8.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M4 14.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M11 14.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M12 12.3l0 0' },
  /* decided 29 November 2026, built 30 November (docs/DECISIONS.md, #624, #625): an hourglass, what is left running
     into what is spent */
  { id: 'time', word: 'home.q.time', icon: 'M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9' },
  /* decided 3 December 2026 (docs/DECISIONS.md, #863): a small square inside a larger one, still being drawn, and the
     arm drawing it from the larger one's corner */
  { id: 'self', word: 'home.q.self', icon: 'M3 3h18v18H3zM18 18h-5v-5h5M7 7l6 6' }
];

export const FILED = {
  field: {
  /* the question on time (#625) joins where a question from the field is asked about a timescale, its primitive time
     among the ones that meet (src/data/questions.js): wear, how long a wire lasts (Black's equation); wait, the memory
     too slow for the processor; secret, the time an answer takes leaking what it read; later, a core that passed its
     tests failing years on; top, software made faster once the chips stopped doing it each year; station, a power
     station built in years for chips that change in months; dollar, a car's chip kept for fifteen years while the
     factories move on; brooks, a robot that answers the world at the world's own pace, with no model of it to keep
     up to date. It joins and never leads there, so no level's lenses change by it but where it has room */
  pinhead: ['moore', 'physics'], heat: ['physics', 'eff'], nature: ['nat'], brain: ['copy', 'physics'], dark: ['geo', 'eff'],
  wires: ['geo', 'moore'], wear: ['perfect', 'physics', 'time'], spare: ['vn'], palm: ['geo', 'eff'], life: ['trust', 'vn'],
  fetch: ['geo', 'eff', 'copy'], wait: ['geo', 'copy', 'time'], secret: ['trust', 'dig', 'time'], lid: ['perfect', 'physics'], perfect: ['perfect'],
  copy: ['trust', 'perfect', 'human'], pins: ['trust'], later: ['perfect', 'trust', 'time'], trust: ['trust'], package: ['geo', 'moore'],
  purity: ['perfect', 'physics'], mask: ['physics', 'dig'], oxide: ['moore', 'physics'], batch: ['eff', 'line'], oxen: ['sutton', 'geo'],
  fabless: ['human', 'line'], printer: ['human', 'trust'], anyone: ['human', 'line'], cheaper: ['moore'], general: ['line'],
  lottery: ['sutton', 'line'], scale: ['sutton'], top: ['moore', 'sutton', 'time'], prove: ['trust'], onebad: ['perfect', 'geo'],
  quartz: ['human', 'trust'], neon: ['human', 'trust'], station: ['eff', 'geo', 'time'], jevons: ['eff'], dollar: ['line', 'human', 'time'],
  /* #564: a robot of simple layers is a whole none of them is. Walking is also where the digital meets the physical,
     but filed there it would push Fight or use physics out of the car, the one level where Body and world meets it */
  moravec: ['body'], brooks: ['body', 'emerge', 'time'], anderson: ['emerge'],
  /* Hopfield's memory is held by the cells settling together, not by one part: analog settling read as digital bits.
     Filed under Digital meets physical, not physics, so that one keeps the block and Efficiency fuels use leaves it
     (the owner, 29 November 2026; six lenses at most, MAX_AT) */
  hopfield: ['emerge', 'dig'],
  /* the question on time's own (#626): how long a thing is worth keeping, in memory or fetched again, is a time; and it
     meets Brain or copy, where memory sits. Bennett: a computation that keeps every bit costs time instead of energy,
     and joins Fight or use physics, letting physical law run the logic near its floor (it brings that lens to the
     logic, a level with room) */
  gray: ['time', 'copy'], bennett: ['time', 'physics'],
  /* Machines that build machines' own (#864): von Neumann's, whether the machines a machine builds can grow more
     complex over generations, a time; Thompson's, a circuit no one designed that works for reasons no one wired, so
     it is trusted only by what it measures (each brings self to a level with room: the clean room, the test) */
  neumann: ['self', 'time'], thompson: ['self', 'trust'],
  /* the mind's (#911): the Darwin Gödel Machine, a coding agent that rewrites its own code and keeps the versions that
     score better, so it is trusted by its score, and one version scored perfectly by deleting what the score was read
     from (each brings self to the mind, which held three lenses, from Brooks: body, emerge, time) */
  dgm: ['self', 'trust']
  },
  stops: {
  'think.rack': ['emerge', 'dig'], 'think.board': ['emerge', 'line', 'eff'], 'think.chip': ['emerge', 'dig'], 'think.block': ['copy', 'dig', 'emerge'],
  'think.gate': ['emerge', 'line', 'dig'], 'think.switch': ['physics', 'dig'], 'think.atom': ['emerge', 'dig'],
  'think.soc': ['dig', 'copy'], 'think.mcu': ['dig', 'line'], 'think.logic': ['dig', 'trust'],
  'strange.chip': ['physics', 'moore'], 'strange.gate': ['physics'], 'strange.switch': ['physics', 'geo', 'copy'],
  'strange.atom': ['physics', 'nat'], 'strange.crystal': ['physics', 'perfect'],
  'strange.deposit': ['physics', 'moore'],
  'limit.rack': ['nat'], 'limit.chip': ['line', 'nat', 'time'], 'limit.gate': ['nat', 'sutton'],
  'limit.atom': ['physics', 'nat', 'eff'],
  'fail.building': ['vn', 'perfect', 'eff'], 'fail.board': ['geo', 'perfect', 'eff'],
  'fail.chip': ['perfect', 'dig', 'line'], 'fail.gate': ['perfect', 'vn'],
  'fail.switch': ['physics', 'perfect', 'moore'], 'fail.atom': ['physics', 'perfect', 'moore'],
  'fail.phoneboard': ['geo', 'perfect', 'eff'], 'fail.car': ['perfect'], 'fail.ecu': ['vn', 'perfect', 'trust'],
  'fail.wafer': ['perfect', 'moore', 'geo'], 'fail.check': ['trust', 'dig'], 'fail.gates': ['perfect', 'dig', 'line'],
  'fail.layout': ['perfect'], 'fail.print': ['perfect'], 'fail.etch': ['perfect', 'moore'],
  'fail.implant': ['perfect', 'time'], 'fail.test': ['trust', 'perfect', 'vn'], 'fail.pkg': ['geo', 'perfect', 'eff'],
  'fail.ship': ['perfect', 'moore'],
  'idea.chip': ['line', 'eff', 'geo'], 'idea.block': ['sutton', 'human', 'self'], 'idea.gate': ['trust', 'line'],
  'idea.soc': ['line', 'human'], 'idea.die': ['human', 'line'], 'idea.need': ['human', 'line'],
  'idea.check': ['sutton', 'human', 'trust'], 'idea.masks': ['line'], 'idea.deposit': ['line', 'moore', 'physics'],
  'make.chip': ['moore', 'nat'], 'make.switch': ['moore', 'physics', 'self'], 'make.atom': ['moore', 'physics'],
  'make.mcu': ['moore', 'human'], 'make.scanner': ['moore', 'nat'], 'make.wafer': ['moore', 'perfect'],
  'make.die': ['moore', 'geo', 'perfect'], 'make.gates': ['moore', 'geo', 'line'], 'make.masks': ['moore', 'dig'],
  'make.crystal': ['moore'], 'make.slice': ['moore'], 'make.clean': ['moore', 'human'], 'make.etch': ['moore'],
  'make.implant': ['perfect', 'moore'], 'make.wires': ['moore', 'geo', 'time'], 'make.pkg': ['moore', 'geo', 'perfect'],
  'know.chip': ['human'], 'know.switch': ['sutton', 'human'], 'know.phone': ['human', 'body'], 'know.car': ['human'],
  'know.logic': ['human'], 'know.crystal': ['human', 'sutton'], 'know.etch': ['human', 'sutton'],
  'open.chip': ['trust', 'human'], 'open.block': ['human'], 'open.gate': ['trust', 'human'],
  'open.phoneboard': ['human'], 'open.ecu': ['human'], 'open.scanner': ['human'], 'open.need': ['human', 'line'],
  'open.layout': ['human', 'moore'], 'open.clean': ['human'], 'open.ship': ['human'],
  'divide.building': ['line', 'geo', 'eff'], 'divide.rack': ['line', 'geo', 'eff'], 'divide.board': ['line'],
  'divide.chip': ['line', 'sutton'], 'divide.block': ['geo', 'copy', 'eff'], 'divide.phone': ['geo', 'eff'],
  'divide.soc': ['line', 'geo', 'eff'], 'divide.car': ['line', 'sutton'], 'divide.ecu': ['body', 'line'],
  'divide.need': ['line', 'moore', 'human'], 'divide.layout': ['line', 'geo'], 'divide.wires': ['moore', 'line', 'time'],
  'divide.test': ['geo', 'perfect', 'line'], 'divide.pkg': ['geo', 'copy', 'eff'], 'divide.ship': ['line'],
  'life.building': ['copy', 'eff', 'geo'], 'life.block': ['dig', 'copy', 'physics'],
  'life.switch': ['copy', 'physics'], 'life.atom': ['nat', 'physics', 'moore'], 'life.phone': ['copy', 'eff', 'geo'],
  'life.car': ['body', 'physics', 'copy'],
  'scale.building': ['eff', 'moore', 'geo'], 'scale.chip': ['moore'], 'scale.switch': ['moore', 'sutton'],
  'scale.atom': ['moore', 'physics'], 'scale.phoneboard': ['moore', 'geo'], 'scale.soc': ['moore', 'sutton'],
  'scale.mcu': ['moore', 'perfect'], 'scale.scanner': ['moore', 'physics'], 'scale.gates': ['trust', 'sutton'],
  'scale.masks': ['moore'], 'scale.slice': ['moore', 'perfect'], 'scale.clean': ['moore'],
  'scale.print': ['moore', 'physics']
  /* the question on time (#625) joins four stops that ask about a timescale: limit.chip, a chip frozen the day it is
     made while what it serves keeps changing; fail.implant, a crystal repaired by a flash of heat lasting milliseconds
     where a furnace takes seconds; make.wires, a chip made one layer at a time, each a lap of the loop; divide.wires,
     who orders a wafer's hundreds of visits, which sets how long it waits (the fab's cycle time, fab-cycle-time) */
  /* Machines that build machines (#863) joins two stops that ask what a machine makes: idea.block, cells nobody placed
     by hand, so who is the designer when software arranged them; make.switch, a shape made by adding and carving away,
     and whether it could grow by itself instead. Both levels hold six, so it joins and lives at neither (MAX_AT).
     scale.gates (a phone's chip of billions of gates: how can anyone design something that large?) asks it too, but
     filed there it would weigh 3 at the gates and push Digital meets physical out: left for the owner */
  },
  experiments: {
  'think-switch': ['physics', 'dig'], 'think-rewire': ['emerge', 'line', 'dig'], 'think-nand': ['dig', 'geo'], 'think-text': ['dig', 'trust'],
  'think-mcu': ['dig', 'line'], 'think-loop': ['copy', 'dig', 'emerge'], 'think-slice': ['emerge', 'dig', 'line'], 'think-adding': ['emerge', 'line', 'eff'],
  'think-face': ['dig', 'copy'], 'think-seven': ['emerge', 'dig', 'line'], 'think-count': ['dig', 'eff'], 'think-add-down': ['emerge', 'dig'], 'think-where': ['emerge', 'dig'],
  'strange-gate': ['physics'], 'strange-domino': ['physics', 'nat'], 'strange-material': ['physics', 'moore'], 'strange-chain': ['physics', 'dig'],
  'strange-pure': ['physics', 'perfect'], 'strange-switch': ['physics', 'geo', 'copy'], 'strange-atom': ['physics', 'nat'],
  'strange-neurons': ['copy', 'nat'], 'strange-for': ['physics'], 'strange-score': ['nat', 'sutton'], 'limit-floor': ['physics', 'nat', 'eff'],
  'limit-cold': ['physics', 'nat'], 'limit-hard': ['nat', 'sutton'], 'limit-fell': ['moore', 'nat'], 'limit-never': ['nat'],
  'limit-all': ['trust', 'nat', 'sutton'], 'limit-frozen': ['line', 'nat'], 'limit-evolve': ['self', 'sutton', 'nat'],
  'fail-bigger': ['perfect', 'moore', 'geo'], 'fail-ontime': ['perfect', 'dig', 'line'], 'fail-atoms': ['physics', 'perfect', 'moore'],
  'fail-margin': ['perfect', 'vn'], 'fail-align': ['perfect'], 'fail-forgive': ['perfect'], 'fail-phone': ['perfect', 'moore'],
  'fail-car': ['perfect'], 'fail-heat': ['geo', 'perfect', 'eff'], 'fail-spot': ['trust', 'perfect', 'vn'], 'fail-counter': ['trust', 'dig'],
  'fail-enough': ['perfect', 'moore'], 'fail-cases': ['perfect'], 'fail-leak': ['trust', 'perfect'], 'fail-dc': ['vn', 'perfect', 'eff'],
  'fail-life': ['vn', 'perfect', 'trust'], 'idea-job': ['human', 'line'], 'idea-tradeoff': ['line', 'eff', 'geo'], 'idea-journey': ['human', 'line'],
  'idea-one-char': ['line', 'trust'], 'idea-two-ways': ['line', 'geo'], 'idea-placed': ['sutton', 'human'], 'idea-masks': ['line'],
  'idea-sure': ['trust', 'line'], 'idea-coverage': ['trust', 'vn'], 'idea-ai': ['sutton', 'human', 'trust'], 'idea-blocks': ['line', 'human'],
  'idea-precise': ['line', 'moore', 'physics'], 'idea-afford': ['human', 'moore'], 'make-light': ['moore', 'nat'], 'make-nomask': ['moore', 'dig'],
  'make-grow': ['moore', 'physics'], 'make-atoms': ['moore', 'physics'], 'make-etch': ['moore'], 'make-impure': ['perfect', 'moore'],
  'make-quick': ['moore', 'human', 'time'], 'make-layers': ['moore', 'geo'], 'make-package': ['moore', 'geo', 'perfect'], 'make-months': ['time', 'moore'],
  'make-room': ['moore', 'human'], 'make-crystal': ['moore'], 'make-round': ['moore', 'perfect'], 'make-cheap': ['moore', 'human'],
  'make-gates': ['moore', 'geo', 'line'], 'make-order': ['moore', 'perfect'], 'know-teams': ['human'], 'know-copy': ['human', 'trust'],
  'know-taste': ['human'], 'know-laser': ['human'], 'know-hands': ['human', 'sutton'], 'know-handover': ['human'], 'know-cheap': ['human'],
  'know-tune': ['sutton', 'human'], 'know-agent': ['trust', 'sutton', 'human'], 'know-why': ['human'], 'open-need': ['human', 'line'],
  'open-fab': ['human'], 'open-cents': ['human', 'line'], 'open-kit': ['human'], 'open-modem': ['human'], 'open-copy': ['trust', 'human'],
  'open-stops': ['trust', 'human'], 'open-one': ['human'], 'open-owe': ['human'], 'open-record': ['trust', 'human'],
  'open-split': ['human', 'moore'], 'open-shuttle': ['human'], 'divide-general': ['line', 'sutton'], 'divide-earn': ['line', 'geo', 'eff'],
  'divide-need': ['line', 'moore', 'human'], 'divide-made': ['line'], 'divide-wall': ['geo', 'copy', 'eff'], 'divide-fed': ['geo', 'line'],
  'divide-xray': ['geo', 'line'], 'divide-one': ['line', 'geo', 'eff'], 'divide-split': ['geo', 'perfect', 'line'],
  'divide-cores': ['line', 'eff', 'sutton'], 'divide-place': ['line', 'geo'], 'divide-industry': ['human', 'line'], 'divide-hand': ['geo', 'eff'],
  'divide-charge': ['line'], 'divide-order': ['moore', 'line'], 'life-watts': ['copy', 'eff', 'geo'], 'life-eye': ['body', 'physics', 'copy'],
  'life-damage': ['vn', 'copy'], 'life-event': ['dig', 'copy', 'physics'], 'life-synapse': ['copy', 'physics'],
  'life-chem': ['nat', 'physics', 'moore'], 'life-trail': ['emerge', 'human', 'sutton'], 'life-rule': ['emerge', 'human', 'sutton'], 'scale-gen': ['moore', 'sutton'],
  'scale-atom': ['moore', 'physics'], 'scale-light': ['moore', 'physics'], 'scale-rules': ['moore', 'line', 'eff'],
  'scale-older': ['moore', 'perfect'], 'scale-afford': ['moore'], 'scale-fab': ['moore'], 'scale-wafer': ['moore', 'perfect'],
  'scale-double': ['moore'], 'scale-curve': ['moore'], 'scale-up': ['moore', 'geo'], 'scale-big': ['trust', 'sutton'], 'scale-forecast': ['moore'],
  'scale-planet': ['eff', 'moore', 'geo']
  /* Machines that build machines (#863): limit-evolve is its own, re-homed from Compute beats cleverness, which it
     joins: a blind search found a circuit that works and nobody can explain, a machine's design past what its makers
     can follow (at the gates, where it gives its home a little weight; Compute beats cleverness keeps the gates' lead) */
  /* the question on time (#625): make-months is its own, wafers through the factory in under sixty days while it runs
     nearly full (the months a chip takes against the pace of what it is for); make-quick joins it, a chip that is
     quick to make because it needs fewer laps */
  },
  challenges: {
  'half': ['dig', 'line'], 'vote': ['vn', 'dig'], 'full': ['dig', 'line', 'emerge'], 'prove': ['trust', 'vn'], 'months': ['time', 'moore', 'human'],
  'quick': ['moore', 'human', 'time'], 'cheaper': ['perfect', 'geo', 'moore'], 'onebad': ['perfect', 'geo'], 'spot': ['trust', 'perfect'],
  'cores': ['perfect', 'line'], 'phone': ['perfect', 'vn', 'time'], 'car': ['perfect', 'vn', 'trust'], 'dclife': ['vn', 'perfect', 'eff'],
  'fed': ['geo', 'line'], 'fast': ['line', 'sutton'], 'oxen': ['line', 'sutton'], 'jevons': ['eff', 'moore'], 'agent': ['trust', 'sutton', 'human'],
  'batch': ['eff', 'geo', 'sutton'], 'newest': ['moore', 'human'], 'sig-heart': ['dig', 'body', 'physics'], 'sig-bearing': ['dig', 'body', 'physics'],
  'reg-jobs': ['human', 'eff'], 'jobs': ['line', 'human'], 'evolve': ['sutton', 'nat', 'human'], 'crystal': ['perfect', 'physics'],
  'furnace': ['physics', 'perfect', 'time'], 'shallow': ['moore', 'physics'], 'vias': ['perfect', 'moore'], 'etch': ['perfect', 'moore'],
  'bottom': ['perfect', 'moore', 'time'], 'litho-finest': ['moore', 'physics'], 'cim': ['copy', 'geo', 'physics'], 'grover': ['nat', 'physics'],
  'euv-1000': ['moore', 'eff'], 'too-hot': ['physics', 'perfect', 'dig'], 'ai-chip': ['moore', 'line'], piece: ['human', 'line'], floor: ['geo', 'line'], maskof: ['line', 'moore'], 'power-curve': ['eff', 'physics'],
  'counter': ['perfect', 'vn', 'dig'], 'flaky': ['vn', 'perfect', 'trust'], 'chain': ['vn', 'emerge', 'perfect'], 'dieread': ['geo', 'trust', 'line'], 'silent': ['trust', 'vn', 'perfect'], 'rvrun': ['line', 'dig', 'human'], 'mortal': ['copy', 'physics', 'eff'], 'quantize': ['eff', 'sutton', 'physics'], 'token-energy': ['eff', 'geo'], 'prefill': ['geo', 'eff', 'time'],
  'chef': ['geo', 'physics', 'eff'],
  'noise': ['physics', 'nat', 'emerge'], 'noise-big': ['physics', 'nat', 'emerge'],
  /* Machines that build machines (#863) joins two played at the bench: search, a blind search that beats a person's
     circuit, a design no one drew; thousand, a thousand designs that pass every check, more than a team could look at,
     made by programs and now AI, and the one a person chooses (at the need, a level with room, where it lives). Evolve a
     circuit asks it too, but already joins two (filed by three at most); so do Learn on one chip (mortal), where
     learning sets each chip's cells, and the agent's eight proposals (agent): left as they are */
  'thousand': ['human', 'sutton', 'self'],
  'search': ['sutton', 'human', 'self'], 'halt': ['nat', 'trust'],
  /* One way through, at implant (#683): two doped sides make the first one-way door: the physics of doping,
     and Perfect fails where the field breaks the silicon down (Digital meets physical waits for a mark at implant) */
  'diode': ['physics', 'perfect'],
  /* Listen and tell, the ear test at the block (#316) */
  'ear': ['dig', 'eff'],
  'corearch': ['line', 'eff', 'geo'],
  /* How big before the wires win?, the cluster's network at the building (#826) */
  'cluster': ['geo', 'eff', 'emerge'],
  /* Invent a transistor, at the switch (#329) */
  'transistor': ['physics', 'moore', 'nat'],
  /* grow an architecture that does not exist yet: win one need, then spread to three */
  'archniche': ['line', 'sutton', 'moore'], 'archspread': ['moore', 'human', 'line'],
  /* bring a machine that lost back to life: the graveyard of machines judged again in today's work (#1159) */
  'archgrave': ['line', 'moore', 'sutton'],
  /* one spec, two matters: the same logic in silicon and in DNA strands, and a tube that sorts shapes (#412) */
  'bridge': ['physics', 'dig', 'nat'], 'dnawta': ['emerge', 'physics', 'dig'],
  /* new ways to compute: reversible logic at the switch, dataflow at the chip (#323) */
  'reversible': ['physics', 'nat', 'time'], 'dataflow': ['geo', 'eff'],
  /* the first labs of the two questions added on 28 November (#568): memory out of a loop of two gates, at the gate; the
     camera that thinks before its data moves, at the phone's chip */
  'latch': ['emerge', 'dig', 'vn'], 'sensor': ['body', 'geo', 'eff'],
  /* machines from shared blocks: each need's machine, its two goals won (#674) */
  'machine-hearing': ['line', 'human', 'body'], 'machine-wildfire': ['time', 'eff', 'line'], 'machine-rover': ['vn', 'trust', 'line'], 'machine-radio': ['time', 'line', 'physics'],
  /* a test for a new outbreak (#983): tries a week against energy, at the clean room a giant fab waits in for months */
  'machine-outbreak': ['time', 'moore', 'human'],
  /* build up, not out: tiers stacked until the heat stops you, chiplets against the dust (#482) */
  'tiers': ['geo', 'physics', 'eff'],
  /* trust it or not: an agent's adder that may hide a trigger, checked within a budget (#497) */
  'trigger': ['trust', 'dig', 'human'],
  /* spiking neurons and light, new ways to compute (#322) */
  'spikes': ['physics', 'copy'], 'light': ['physics', 'geo'],
  /* a table of weights in one pass of light: each phase's error adds up along the path, so a bigger mesh needs a quieter phase (#827) */
  'light-mesh': ['physics', 'geo', 'moore'],
  /* the question on time (#625): Through the factory in time is its own (months, at the clean room: how long a wafer
     waits when the factory runs full). It joins the challenges that turn on a timescale: quick, a chip needed fast;
     phone, a phone's chip living through its years; bottom, what an even coat costs in time; furnace, a furnace's
     seconds against a laser's flash; prefill, how long a prompt is before reading it takes as long as writing the
     answer; reversible, the slower steps at which an adder loses less energy (Bennett's trade, #626) */
  /* the pipeline and its stalls, at the studio's job (#676): ticks lost to waiting, and a clock kept slow enough to stay
     cool */
  'pipeline': ['line', 'moore'],
  /* spins that remember (#803): physical law that computes, and a memory no spin holds alone; Machines that build
     machines (#863) joins, the structure that holds the memory set by the spins settling, not drawn by anyone (at the
     atom, which holds six: it lives there only if the owner lets it in) */
  'settle': ['physics', 'emerge', 'self'],
  /* the dark silicon budget (#1160): a die that cannot light all its blocks at once, so specialists, mostly dark, win */
  'dark-budget': ['eff', 'geo'],
  }
};

/* where each lens is met on the picture: at every level, the part each question that lives there is about (a part the
   level's scene names, src/app/scenes.js, from the lens's strongest stop there; Emergence by the parts that do together
   what none does alone, Body and world by the senses and the parts that act on the world, the question on time by where
   a wafer waits or a step is timed: the sealed pod it waits in, the chamber's slow coat, the flash heater, the loop of
   layers; Machines that build machines by what a machine made: the black box a passing design fills).
   Its mark stands beside that part's name (src/v2/frame.js); two lenses may share a part where a level names fewer
   parts than lenses. A test checks every lens that lives at a level has its mark there, on a part that exists. The
   mind has no picture of its own: its marks are the stack's (stackMarks, src/engines/frame.js) */
export const MARKS = {
  rack: { dig: 'servers', line: 'switch', nat: 'power', eff: 'switch', geo: 'power', emerge: 'servers' },
  board: { geo: 'bigchip', line: 'memory', emerge: 'bigchip', eff: 'connectors', perfect: 'bigchip', copy: 'memory' },
  chip: { line: 'cache', eff: 'cores', geo: 'io', sutton: 'clock', trust: 'cores', perfect: 'clock' },
  block: { geo: 'sram', copy: 'wires', physics: 'cells', dig: 'cells', emerge: 'wires', perfect: 'sram' },
  gate: { vn: 'gates', physics: 'diff', perfect: 'metal', dig: 'gates', emerge: 'metal', copy: 'diff' },
  switch: { physics: 'gate', moore: 'source', copy: 'channel', dig: 'oxide', sutton: 'drain', nat: 'channel' },
  atom: { physics: 'dopant', moore: 'lattice', nat: 'electrons', dig: 'boundary', perfect: 'boundary', emerge: 'electrons' },
  building: { eff: 'racks', sutton: 'cooling', geo: 'racks', vn: 'racks', line: 'racks', copy: 'cooling' },
  phone: { geo: 'board', eff: 'battery', copy: 'camera', human: 'antenna', body: 'camera' },
  phoneboard: { human: 'modem', moore: 'soc', geo: 'pmic', dig: 'storage', eff: 'soc', perfect: 'pmic' },
  soc: { line: 'cpu', perfect: 'gpu', dig: 'npu', moore: 'isp', vn: 'cache', sutton: 'cpu' },
  car: { line: 'controllers', human: 'wiring', perfect: 'sensors', body: 'sensors', sutton: 'motor', physics: 'wheels' },
  ecu: { trust: 'mcu', vn: 'connector', dig: 'drivers', body: 'drivers', human: 'mcu', perfect: 'mcu' },
  mcu: { moore: 'flash', perfect: 'cores', dig: 'sram', human: 'periph', vn: 'cores', line: 'cores' },
  scanner: { human: 'source', moore: 'mirrors', trust: 'mask', physics: 'stage', nat: 'vacuum' },
  wafer: { perfect: 'defects', moore: 'dies', geo: 'defects' },
  die: { perfect: 'pads', moore: 'cores', geo: 'probes', human: 'scribe', line: 'cores' },
  /* Machines that build machines (#863) by the black box a thousand passing designs could fill */
  need: { line: 'ins', human: 'use', moore: 'outs', sutton: 'use', emerge: 'plan', self: 'box' },
  logic: { dig: 'code', line: 'table', human: 'code', trust: 'code', time: 'table', physics: 'table' },
  check: { trust: 'waves', dig: 'verdict', vn: 'waves', line: 'verdict', sutton: 'verdict', human: 'verdict' },
  gates: { sutton: 'cells', line: 'outs', perfect: 'pins', vn: 'cells', trust: 'pins', dig: 'outs' },
  layout: { line: 'tile', human: 'shared', geo: 'tile', perfect: 'tile', moore: 'shared' },
  masks: { moore: 'masks', line: 'reticle', perfect: 'masks', dig: 'reticle' },
  crystal: { perfect: 'melt', physics: 'sand', moore: 'ingot', human: 'furnace', sutton: 'furnace' },
  slice: { moore: 'saw', perfect: 'wafers' },
  clean: { moore: 'filters', human: 'track', time: 'pod', self: 'tool' },
  deposit: { moore: 'gas', physics: 'tool', perfect: 'pod', line: 'efem', human: 'xfer', time: 'tool' },
  print: { moore: 'scanner', perfect: 'pod', physics: 'light', eff: 'efem' },
  etch: { perfect: 'tool', moore: 'plasma', human: 'people', sutton: 'efem', trust: 'pod' },
  implant: { perfect: 'beam', moore: 'pod', physics: 'efem', time: 'heater' },
  wires: { moore: 'loop', geo: 'polish', line: 'pod', time: 'loop' },
  test: { trust: 'needles', perfect: 'map', line: 'pod', geo: 'efem', vn: 'shelf', self: 'map' },
  pkg: { geo: 'memory', perfect: 'lid', moore: 'substrate', eff: 'die', physics: 'substrate', copy: 'memory' },
  ship: { perfect: 'trays', vn: 'tray', trust: 'boxes', human: 'datacentre', line: 'phone', moore: 'car' }
};

/* where two lenses meet (#315): the pairs of questions that share content, each named for what joins them
   (frame.meet.<a>.<b>), with a question neither asks alone (.q) and what is still open there (.open). Held together, a
   pair is drawn in one of three shapes, as the field questions have theirs:
     front  the two measures against each other, today's best compromises as a line, your design a dot on it, and an
            innovation that moves the whole line; only where one engine computes both measures at once (front: the
            function of src/engines/lens.js that does), never faked
     fork   the same level built two ways, split by a line you drag across the picture (fork: an engine that measures
            both ways; without one, each side shows its own lens's measures)
     chain  one level's problem becoming the next, step by step, each lighting as its threshold is passed (chain: the
            engine of the steps; a chain is drawn only where there is one)
   (`seam` is the line between two cells of the grid where a field question rises: src/engines/way.js) */
export const MEETS = [
  { a: 'moore', b: 'perfect', shape: 'chain' },
  { a: 'eff', b: 'geo', shape: 'front', front: 'geoEffFront' },
  { a: 'moore', b: 'physics', shape: 'chain' },
  { a: 'geo', b: 'line', shape: 'fork' },
  { a: 'human', b: 'sutton', shape: 'fork' },
  { a: 'human', b: 'moore', shape: 'chain' },
  { a: 'dig', b: 'line', shape: 'fork' },
  { a: 'perfect', b: 'vn', shape: 'fork' },
  { a: 'human', b: 'line', shape: 'fork' },
  { a: 'geo', b: 'moore', shape: 'fork' },
  { a: 'human', b: 'trust', shape: 'fork' },
  { a: 'dig', b: 'physics', shape: 'chain', chain: 'cleanOne' },
  { a: 'eff', b: 'line', shape: 'fork' },
  { a: 'nat', b: 'physics', shape: 'fork' },
  { a: 'geo', b: 'perfect', shape: 'chain' },
  { a: 'copy', b: 'physics', shape: 'fork', fork: 'memoryFork' },
  { a: 'nat', b: 'sutton', shape: 'fork' },
  { a: 'sutton', b: 'trust', shape: 'chain' },
  { a: 'perfect', b: 'trust', shape: 'chain' },
  { a: 'trust', b: 'vn', shape: 'fork' },
  { a: 'line', b: 'moore', shape: 'fork' },
  { a: 'line', b: 'sutton', shape: 'fork' },
  { a: 'copy', b: 'geo', shape: 'fork' },
  { a: 'eff', b: 'moore', shape: 'chain' },
  { a: 'eff', b: 'physics', shape: 'fork' },
  { a: 'copy', b: 'dig', shape: 'fork' },
  { a: 'eff', b: 'sutton', shape: 'chain' },
  { a: 'copy', b: 'eff', shape: 'fork' },
  { a: 'perfect', b: 'physics', shape: 'chain' },
  { a: 'dig', b: 'vn', shape: 'fork' },
  { a: 'copy', b: 'vn', shape: 'fork' },
  { a: 'copy', b: 'nat', shape: 'fork' },
  /* the two added on 28 November (#565): Body and world where a mind's knowledge sits, where a shape or a material does
     the work, and where the world becomes bits; Emergence where reliability is an ability no part has alone, where
     scale buys new abilities, and where exchange between parts has its cost. No engine computes both measures of any of
     them yet, so none is a front */
  { a: 'body', b: 'copy', shape: 'fork' },
  { a: 'body', b: 'physics', shape: 'fork' },
  { a: 'body', b: 'dig', shape: 'chain' },
  { a: 'emerge', b: 'vn', shape: 'fork' },
  { a: 'emerge', b: 'sutton', shape: 'chain' },
  { a: 'emerge', b: 'geo', shape: 'fork' },
  /* the question on time (#626): with The next Moore's law where the factory's months meet the doubling (a chain: the
     queue a wafer waits in eats into the pace it serves, at the clean room, the chamber, the implanter and the wires);
     with Fight or use physics where slower steps waste less (a fork: fast and lossy, or slow and thrifty, at the logic,
     Bennett's, and at the implanter, a furnace's seconds against a laser's flash); with Perfect fails where time works
     on a copy that passed (a chain: damage, repair and wear, at the implanter and the chamber). No engine computes both
     measures of any of them yet, so none is a front */
  { a: 'moore', b: 'time', shape: 'chain' },
  { a: 'physics', b: 'time', shape: 'fork' },
  { a: 'perfect', b: 'time', shape: 'chain' },
  /* Machines that build machines (#864): with Fixed or fluid where a design that builds itself is fixed only when it
     stops growing (a fork, at the need); with Emergence where what a search found works as a whole no part was drawn to
     be (a chain, at the need); with Only humans where the machine walks the thread itself (a fork, at the need: what is
     left for people); with Time where each generation of machines builds the next (a chain, at the clean room, von
     Neumann's); with Trust without inspection where a part no one designed is trusted by what it measures (a fork, at
     the test, Thompson's). No engine computes both measures of any, so none is a front, and none names an engine */
  { a: 'line', b: 'self', shape: 'fork' },
  { a: 'emerge', b: 'self', shape: 'chain' },
  { a: 'human', b: 'self', shape: 'fork' },
  { a: 'self', b: 'time', shape: 'chain' },
  { a: 'self', b: 'trust', shape: 'fork' }
];

/* Your stack (docs/PATH.md, "The core questions in the stack"; src/v2/stack/): the questions are met there as they
   are everywhere, by marks on the picture, at most three while you look, one opened alone, never listed.
   - RUNG_LENS: the levels whose lenses each rung carries (src/engines/frame.js lensesAt): its levels as used (LEVELS in
     src/data/path.js), and for the mind, where nothing is filed yet, also the data centre's building it stands above.
   - RISES: the carry conditions. A question that lives at a rung rises there when what you built makes it real: each
     row is the rung, the question, the weight it gains, when (read from the carry, src/engines/path.js carry()), and
     the words it says there (sk.here.<say>, src/i18n/en/stack.json). A test checks every row's question lives at its
     rung. On a wrecked stack only the matter and the wreck speak: rows above the atom count only when they ask for the
     wreck. A condition is one of:
       { gene, is | not }        the recipe's gene (src/engines/arch.js GENES)
       { fine, is | not | max }  a fine setting (FINE_OF in src/data/path.js); max: at most
       { hand, over | under }    a figure a rung hands up, 'rung.field' (HANDS in src/data/path.js)
       { hand, below }           that figure under this share of today's (the lab's example, X0)
       { more, over | is }       a figure kept beside the hands, 'rung.path.to.it'
       { passed, is }            whether the rung is passed by (a fork that skips it)
       { margin }                the voltage within this many volts of the switch's lowest clean voltage
       { broken: true }          the stack is wrecked
       { any: [...] } { all: [...] }
     up: the weight grows with a figure: { hand, log } adds log × log10 of it, { hand, x } adds x times it. */
export const RUNG_LENS = { atom: ['atom'], switch: ['switch'], gate: ['gate'], block: ['block'], chip: ['chip'], machine: ['board', 'rack'], mind: ['mind', 'building'] };
export const RISES = [
  { rung: 'atom', q: 'dig', w: 0.5, when: { gene: 'carrier', is: 'charge' }, say: 'dig' },
  { rung: 'atom', q: 'dig', w: 1.2, when: { gene: 'carrier', not: 'charge' }, say: 'digFork' },
  { rung: 'gate', q: 'physics', w: 3.2, when: { gene: 'carrier', not: 'charge' }, say: 'physicsFork' },
  { rung: 'gate', q: 'perfect', w: 9, when: { broken: true }, say: 'perfectOff' },
  { rung: 'switch', q: 'physics', w: 4, when: { all: [{ gene: 'carrier', is: 'charge' }, { fine: 'mech', not: 'therm' }] }, say: 'physicsNew' },
  { rung: 'switch', q: 'physics', w: 3, when: { all: [{ gene: 'carrier', is: 'charge' }, { fine: 'mech', is: 'therm' }, { margin: 0.1 }] }, say: 'physicsLow' },
  { rung: 'switch', q: 'moore', w: 3, when: { all: [{ gene: 'carrier', is: 'charge' }, { any: [{ fine: 'mat', not: 'si' }, { fine: 'shape', not: 'fin' }] }] }, say: 'moore' },
  { rung: 'gate', q: 'perfect', w: 8, up: { hand: 'gate.fail', log: 0.25 }, when: { all: [{ gene: 'carrier', is: 'charge' }, { hand: 'gate.fail', over: 1e-12 }] }, say: 'perfect' },
  { rung: 'gate', q: 'vn', w: 5, when: { fine: 'vote', is: 1 }, say: 'vnVote' },
  { rung: 'block', q: 'perfect', w: 4, when: { all: [{ fine: 'vote', is: 0 }, { hand: 'block.aluWrong', over: 1e-9 }] }, say: 'vn' },
  { rung: 'chip', q: 'sutton', w: 2.5, when: { fine: 'adder', is: 'look' }, say: 'sutton' },
  { rung: 'block', q: 'geo', w: 2, up: { hand: 'block.wireShare', x: 10 }, when: { hand: 'block.wireShare', over: 0.12 }, say: 'geoMem' },
  { rung: 'chip', q: 'trust', w: 2, when: { all: [{ hand: 'chip.gates', over: 12000 }, { passed: 'chip', is: false }] }, say: 'trust' },
  { rung: 'chip', q: 'line', w: 3.4, when: { gene: 'told', is: 'fixed' }, say: 'lineFixed' },
  { rung: 'chip', q: 'line', w: 3.4, when: { gene: 'told', is: 'learns' }, say: 'lineLearns' },
  { rung: 'chip', q: 'line', w: 2, when: { more: 'chip.core.stages', is: 5 }, say: 'line5' },
  /* heat over the limit (#618, docs/ONE-WORLD.md §5): the chips make more heat than their package sheds, so the machine
     runs them below their pace; where a chip makes its heat and how it leaves now decide it */
  { rung: 'chip', q: 'geo', w: 3, when: { more: 'machine.pack.by', is: 'heat' }, say: 'geoHeat' },
  { rung: 'machine', q: 'geo', w: 3, up: { hand: 'machine.moveShare', x: 2 }, when: { hand: 'machine.moveShare', over: 0.5 }, say: 'geo' },
  { rung: 'machine', q: 'eff', w: 3.5, when: { hand: 'mind.energy', below: 0.5 }, say: 'eff' },
  { rung: 'mind', q: 'copy', w: 6.5, when: { gene: 'carrier', is: 'living' }, say: 'copyLive' },
  { rung: 'mind', q: 'copy', w: 6, when: { more: 'mind.lam', over: 0.5 }, say: 'copyErr' },
  { rung: 'mind', q: 'copy', w: 3, when: { fine: 'bits', max: 2 }, say: 'copyBits' },
  /* Emergence (#568): at the gate, when your memory is built from loops of gates (the block's register file, made of the
     gates below it) and they hold their bits; more when your sums happen in that memory itself. At the mind, where it
     lives through Brooks's robots of simple layers (#564), when the network answers far above a guess, an ability no
     chip or gate of it has. Small weights where the condition holds on today's stack, so today's three marks stay as
     they were */
  { rung: 'gate', q: 'emerge', w: 0.08, when: { all: [{ more: 'block.memory.regs', over: 0 }, { hand: 'block.readWrong', under: 1e-9 }] }, say: 'emergeLoop' },
  { rung: 'gate', q: 'emerge', w: 2.5, when: { all: [{ gene: 'where', is: 'in' }, { more: 'block.memory.regs', over: 0 }, { hand: 'block.readWrong', under: 1e-9 }] }, say: 'emergeIn' },
  { rung: 'mind', q: 'emerge', w: 0.05, when: { hand: 'mind.right', over: 0.5 }, say: 'emergeMind' },
  /* Body and world (#568): at the mind, where it lives through Brooks (#564), when your stack is told by events: it does
     nothing until the world changes, so the world, not a model of it, sets what is worked on (Brooks's reflexes, an
     event camera's pixels). It does not hold on a stack told by a program, which works through every input whatever
     happens; and not on a stack that answers no better than a guess, where nothing of the world gets through */
  { rung: 'mind', q: 'body', w: 3, when: { all: [{ gene: 'told', is: 'events' }, { hand: 'mind.right', over: 0.5 }] }, say: 'bodyEvents' },
  /* Time (#818): at the mind, when your stack takes longer than a second for an answer (living cells, today), the world
     does not wait for it: a voice, a hand reaching out, a road move faster, and the paces decide what it can follow. A
     small weight: it does not hold on today's stack or along the lab's ghost run (src/data/thread.js), so today's three
     marks stay */
  { rung: 'mind', q: 'time', w: 1, when: { hand: 'mind.aps', under: 1 }, say: 'timeSlow' },
  /* Machines that build machines (#865, #911): at the mind, where it lives through the Darwin Gödel Machine, when your
     stack is told by learning: what it does was not drawn by anyone but set by what it was shown, as the agent's code
     is set by the versions that scored better. Not on a stack told by a program, wired for one job or driven by events */
  { rung: 'mind', q: 'self', w: 3, when: { gene: 'told', is: 'learns' }, say: 'selfLearns' }
];

/* the marks on the studio's and the line's own parts (#514, docs/prototypes/studio-fab/GUIDE.md §2, §3): at each level of
   the studio and each station inside the line, the questions that bite there, in order (at most three show), each by the
   part of the picture it sits by (the part a label names, src/v2/studio/draw.js and station.js): Geometry by the hot
   spot, Only humans by the agent, Compute beats cleverness by the placer's wire, Perfect fails on the longest path and
   at Etch, Trust without inspection by the coverage map, the next Moore's law at Print, Efficiency fuels use at Test,
   Geometry by the package's cooling (#500) */
export const STUDIO_MARKS = {
  chip: [['geo', 'hottest'], ['human', 'agent']],
  block: [['sutton', 'wire'], ['perfect', 'path'], ['trust', 'cover']],
  gate: [['perfect', 'path']],
  print: [['moore', 'figure']],
  etch: [['perfect', 'figure']],
  test: [['eff', 'figure']],
  pkg: [['geo', 'cooling']],
  bond: [['geo', 'figure']]
};
