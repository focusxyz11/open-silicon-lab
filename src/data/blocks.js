/* Machines from shared blocks (docs/MACHINES.md): the blocks everyone shares, the grammar that joins them, and the
   needs a machine is assembled for. Data only, no words: the words are machines.* in src/i18n/en/. The engine
   that checks and scores a machine is src/engines/machine.js.

   There is no standard computer here: a machine is a few blocks joined for one need, each in the form that need calls
   for: software (run on a core), a circuit, new matter (src/data/inventions.js) or liquid hardware (src/data/liquid.js).
   Where the line between them falls is chosen per need (docs/MACHINES.md, "Why it is open").

   PORTS: the kinds of thing that flow between blocks. A port joins only a port of the same kind.
   BLOCKS: what anyone can add. Each has its ports (in, out), the forms it can take (software, circuit; the kinds of new
   matter that can be made into it are listed with each matter, src/data/inventions.js), and how it is checked: a piece
   of the community's plan (need, src/data/build.js, checked by the build's engines) or a lab's engine (lab). A block
   anyone can buy ready-made (stock: a sensor, a memory, a core) is bought, not made, so it never waits on a fab
   (src/data/fabs.js).
   NEEDS: one machine each, assembled from blocks (parts: an id, the block, its share of the work per answer; a
   choice of the model, never shown as a figure), the wires between them (from 'part.out<i>' to 'part.in<i>', or
   from 'world' for what comes in from outside), and the need's rules: parts that must stay changeable after the
   machine is made (change), parts that must be exact (exact), the place it lives (env, an environment of
   src/engines/errors.js), how much of the time it has something to do (activity, src/data/inventions.js ACTIVITY),
   and, for a need whose job keeps changing, how often it changes (every, in seconds): a part that must change has to
   be able to reshape that fast (src/data/liquid.js RESHAPE). */

export const PORTS = ['signal', 'word', 'bit'];
export const FORMS = ['software', 'circuit', 'matter', 'liquid'];   /* the families; new matter is matter:<kind>, a liquid fabric liquid:<kind> */

/* a block run as software, against the same block made as a circuit for the job: about 500 times the energy
   (facts.json asic-vs-cpu); the machines' engine (src/engines/machine.js) and Hold's machine read it from here */
export const SOFTWARE_COST = 500;

export const BLOCKS = [
  { id: 'sensor', in: ['signal'], out: ['word'], forms: ['circuit'], lab: 'analog', stock: true },
  { id: 'learner', in: ['word'], out: ['word'], forms: ['software', 'circuit'], lab: 'cim' },
  { id: 'adder', in: ['word', 'word'], out: ['word'], forms: ['software', 'circuit'], need: 'adder2' },
  { id: 'memory', in: ['word'], out: ['word'], forms: ['circuit'], need: 'regbit', stock: true },
  { id: 'counter', in: ['bit'], out: ['word'], forms: ['software', 'circuit'], need: 'timer' },
  { id: 'voter', in: ['bit', 'bit', 'bit'], out: ['bit'], forms: ['software', 'circuit'], need: 'safety' },
  { id: 'parity', in: ['word'], out: ['bit'], forms: ['software', 'circuit'], need: 'check' },
  { id: 'core', in: ['word'], out: ['word'], forms: ['circuit'], need: 'core', runs: true, stock: true },
  /* a sensing circuit made for one new target (#983): never bought, and only a circuit senses */
  { id: 'probe', in: ['signal'], out: ['word'], forms: ['circuit'], lab: 'analog' }
];
export const blockOf = id => BLOCKS.find(b => b.id === id) || null;

export const NEEDS = [
  { id: 'hearing', env: 'phone', activity: 'steady',
    parts: [{ id: 'mic', block: 'sensor', work: 2 }, { id: 'filter', block: 'learner', work: 40 }, { id: 'mem', block: 'memory', work: 4 }, { id: 'ctl', block: 'core', work: 3 }],
    wires: [['world', 'mic.in0'], ['mic.out0', 'filter.in0'], ['filter.out0', 'mem.in0'], ['mem.out0', 'ctl.in0']],
    change: ['filter'], exact: [] },
  { id: 'wildfire', env: 'car', activity: 'rare',
    parts: [{ id: 'smoke', block: 'sensor', work: 2 }, { id: 'detect', block: 'learner', work: 30 }, { id: 'check', block: 'parity', work: 1 }, { id: 'clock', block: 'counter', work: 1 }, { id: 'ctl', block: 'core', work: 4 }],
    wires: [['world', 'smoke.in0'], ['world', 'clock.in0'], ['smoke.out0', 'detect.in0'], ['detect.out0', 'check.in0'], ['detect.out0', 'ctl.in0']],
    change: [], exact: [] },
  { id: 'rover', env: 'space', activity: 'steady',
    parts: [{ id: 'cam', block: 'sensor', work: 2 }, { id: 'nav', block: 'learner', work: 60 }, { id: 'vote', block: 'voter', work: 2 }, { id: 'clock', block: 'counter', work: 1 }, { id: 'ctl', block: 'core', work: 10 }],
    wires: [['world', 'cam.in0'], ['world', 'vote.in0'], ['world', 'vote.in1'], ['world', 'vote.in2'], ['vote.out0', 'clock.in0'], ['cam.out0', 'nav.in0'], ['nav.out0', 'ctl.in0']],
    change: ['nav'], exact: ['vote', 'ctl'] },
  /* a radio that listens everywhere: the signals around it change in nanoseconds (facts.json prowess), so the parts
     that find and pull out a signal must reshape as fast, and pulling it out must be exact */
  { id: 'radio', env: 'phone', activity: 'steady', every: 1e-7,
    parts: [{ id: 'ant', block: 'sensor', work: 2 }, { id: 'find', block: 'learner', work: 20 }, { id: 'mix', block: 'adder', work: 10 }, { id: 'clock', block: 'counter', work: 1 }, { id: 'ctl', block: 'core', work: 3 }],
    wires: [['world', 'ant.in0'], ['world', 'clock.in0'], ['ant.out0', 'find.in0'], ['ant.out0', 'mix.in0'], ['find.out0', 'mix.in1'], ['mix.out0', 'ctl.in0']],
    change: ['find', 'mix'], exact: ['mix'] },
  /* a test for a new outbreak (#983): its probe must be made, its reader learn again; what counts is a try within a week */
  { id: 'outbreak', env: 'phone', activity: 'rare',
    parts: [{ id: 'probe', block: 'probe', work: 4 }, { id: 'read', block: 'learner', work: 12 }, { id: 'mem', block: 'memory', work: 2 }, { id: 'ctl', block: 'core', work: 2 }],
    wires: [['world', 'probe.in0'], ['probe.out0', 'read.in0'], ['read.out0', 'mem.in0'], ['mem.out0', 'ctl.in0']],
    change: ['read'], exact: [] }
];
export const needOf = id => NEEDS.find(n => n.id === id) || null;

/* GOALS: each need's challenge, played on the machine in Do mode (src/v2/machines.js) and checked by the engine
   (src/engines/machine.js play, bestFor): first its rules with the least energy, then a harder rule: every try back
   within a week (days, if a guess fails), or more parts exact (exact). Only what is in products or shown in a lab counts.
   NEED_CHALLENGES: those challenges for the loop (src/v2/loop.js; #674, docs/MACHINES.md), won when every goal is. Each
   is played at turn niche of the main thread (#853, src/data/turns.js: there is no best computer, only the best for a
   need) and names it, with the lens of its home question (src/data/frame.js FILED; the kernel test, #851). Its goals
   are judged by the machines' engine (src/engines/machine.js play), against today's machine, both ways (goalVerdict). */
export const GOALS = {
  hearing: [{ id: 'least' }, { id: 'week', days: 7 }],
  wildfire: [{ id: 'least' }, { id: 'week', days: 7 }],
  rover: [{ id: 'least' }, { id: 'exact', exact: ['nav'] }],
  radio: [{ id: 'least' }, { id: 'week', days: 7 }],
  outbreak: [{ id: 'least' }, { id: 'week', days: 7 }]
};
export const NEED_CHALLENGES = [['hearing', 'divide.need', 'divide-need', 'line'], ['wildfire', 'life.block', 'life-event', 'time'], ['rover', 'fail.gate', 'fail-margin', 'vn'], ['radio', 'idea.need', 'idea-job', 'time'], ['outbreak', 'make.clean', 'make-months', 'time']]
  .map(([m, opens, exp, lens]) => ({ id: 'machine-' + m, step: 'design', place: 'lab', kind: 'machine', machine: m, grows: 'lab-' + m, opens, exp, turn: 'niche', lens }));
export const needWon = (n, won) => !!GOALS[n] && GOALS[n].every(g => !!won && !!won[n + '.' + g.id]);
