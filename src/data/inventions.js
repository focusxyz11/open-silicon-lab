/* Beyond today's chip: kinds of new matter a block of a machine can be made of (docs/MACHINES.md, "Invent"). Data only,
   no words: the words are invent.* in src/i18n/en/; the engine is src/engines/machine.js.

   Inventing is open, so a kind of matter may rest on guesses; but every claim it rests on says how sure it is, and the
   machine's energy is shown as a range: what it would be if the guesses hold, and if they fail. Physics sets a wall no
   claim can pass (the floor, src/engines/floor.js): no step costs less than erasing the bits it must erase.

   STATUS: how sure a claim is, from most to least: in products, shown in a lab, a guess.
   MATTERS: each kind of new matter, the blocks it can be a form of (on), whether it can still change after it is made,
   whether its answers are exact, whether it is grown rather than made in a fab (grown), the bits its floor counts (floor: 'op', every bit a multiply-add erases; or a number,
   the bits of the answer alone, for logic that erases nothing on the way), the challenge of the lab that models it
   (lab, src/data/labs/: a part made of it leads there, src/v2/machines.js), and its claims:
     status   product | lab | guess;
     fid      how the lab knows it, on the lab's ladder (src/data/fidelity.js): idea (a guess, or a note drawn), figures
              (it rests on fact), computed (an engine runs it: engine); a guess is never more than an idea;
     kind     gain (lowers the energy), catch (raises it) or note (says something true, changes no number);
     energy   the factor against a circuit made for the same work: a number, 'cim' (the compute-in-memory engine's
              crossbar against a digital array, src/engines/paradigms.js), 'activity' (the share of time the need is
              busy, ACTIVITY below) or 'switch' (your switch's energy per switch against silicon, and its status, from
              the machine's plan: src/engines/machine.js claimsOf);
     fact     the entry of src/data/facts.json it rests on, or engine, the file of the lab that computes it;
   and lab, when a lab models it: the challenge it opens from Machines (src/data/labs/).
   A guess's number is the guess itself, written down so it can be argued with; it is never shown as a figure.
   ACTIVITY: how much of the time a need has something to do (a choice of the model).

   INNOVATIONS (#693): the one home for what an innovation changes, on every rung and on the line. A kind of new matter
   above is one (it enters the machine rung, and its claims change a part's energy); ENTRIES below are the others, in the
   same shape. An innovation is a change to a rung's contract (the carry numbers of src/data/path.js HANDS):
     id, rung   the rung it enters (src/data/path.js RUNGS), or line:<station> for a change to the line itself;
     shows      where it shows, so nothing is an orphan (tests/innovations.test.mjs): its rung and face (src/data/path.js
                FACE_OF), its lattice cells (src/data/lattice.js, matter.layer), the dive's stop whose words name what
                people are trying (src/data/weave.js STOPS and TRIED), its station on the line (src/data/chiprecord.js
                STATIONS, or the bond station, src/engines/stations.js BOND) and the core questions it is filed under
                (src/data/frame.js QUESTIONS). innovationsAt(place) lists what a place points to;
     station    the station of the line it forces (for backside power: the bond);
     kind       'note' for an entry that changes no carry number (the filter: the lab is not a catalogue);
     changes    each change to one number: at (rung.field, a carry number; or assume:<id>, a guess the carry takes as a
                parameter, src/engines/path.js ASSUMES, so a change the engine cannot apply yet is still data it can read),
                kind (gain: better; catch: what it costs elsewhere; note: says something true, changes nothing), or (the
                one way of several it is read: TSMC's 'faster or less power' is one or the other, never both), and its
                evidence, kept apart, never one correcting the other:
                  measured  { value, fact }: a measurement (its fact's kind is reported);
                  claimed   { value, fact }: what its makers or a model say (claim, estimate or projection);
                  guess     a number no source gives, written down so it can be argued with;
                  engine    an engine computes it (an id of src/data/fidelity.js ENGINES), resting on facts;
                a value is the factor on the number (a range [a, b] is read at its cautious end: the smaller gain, the
                larger catch); a note has only its fact. The engine is src/engines/machine.js (innovate, assumeOf,
                problemsOf); the line's entries are read by src/engines/litho.js (ROUTES, RESISTS) and stations.js. */

export const STATUS = ['product', 'lab', 'guess'];
export const KINDS = ['gain', 'catch', 'note'];
export const ACTIVITY = { rare: 0.02, steady: 0.5 };

export const MATTERS = [
  { id: 'cim', rung: 'machine', shows: { rung: 'machine', face: 'use', cells: ['silicon.sums'], questions: ['copy', 'geo', 'physics'] }, on: ['learner'], changes: true, exact: false, floor: 'op', lab: 'cim', claims: [
    { id: 'cimArray', status: 'lab', fid: 'computed', kind: 'gain', energy: 'cim', engine: 'src/engines/paradigms.js' },
    { id: 'cimNoise', status: 'lab', fid: 'computed', kind: 'note', engine: 'src/engines/paradigms.js' }] },
  { id: 'light', rung: 'machine', shows: { rung: 'machine', face: 'use', cells: ['light.sums'], stop: 'strange.chip', questions: ['physics', 'geo'] }, on: ['learner'], changes: true, exact: false, floor: 'op', lab: 'light', claims: [
    { id: 'lightReal', status: 'product', fid: 'figures', kind: 'note', fact: 'qant-photonic' },
    { id: 'lightNoise', status: 'lab', fid: 'computed', kind: 'note', engine: 'src/engines/paradigms.js' },
    { id: 'lightCheap', status: 'guess', fid: 'idea', kind: 'gain', energy: 0.1 },
    { id: 'lightConvert', status: 'guess', fid: 'idea', kind: 'catch', energy: 2 }] },
  { id: 'spikes', rung: 'machine', shows: { rung: 'machine', face: 'use', cells: ['neurons.machine'], questions: ['physics', 'copy'] }, on: ['learner'], changes: true, exact: false, floor: 'op', lab: 'spikes', claims: [
    { id: 'spikesReal', status: 'lab', fid: 'figures', kind: 'note', fact: 'hala-point' },
    { id: 'spikesEvents', status: 'lab', fid: 'computed', kind: 'gain', energy: 'activity', engine: 'src/engines/paradigms.js' },
    { id: 'spikesCost', status: 'guess', fid: 'idea', kind: 'catch', energy: 3 }] },
  /* reversible logic erases nothing on the way, so its floor is the answer's 16 bits alone; the test chip recovered
     energy by 1.41 in a shift register and 1.77 in a capacitor array (facts.json vaire-ice-river): the lower is used */
  { id: 'reversible', rung: 'machine', shows: { rung: 'machine', face: 'use', cells: ['silicon.switch'], questions: ['physics', 'nat', 'time'] }, on: ['adder', 'counter', 'voter', 'parity'], changes: false, exact: true, floor: 16, lab: 'reversible', claims: [
    { id: 'revChip', status: 'lab', fid: 'figures', kind: 'gain', energy: 1 / 1.41, fact: 'vaire-ice-river' },
    { id: 'revFree', status: 'guess', fid: 'idea', kind: 'gain', energy: 0 }] },
  /* living matter is grown from cells, not made in a fab (src/data/fabs.js): how long a try takes is not known */
  { id: 'living', rung: 'machine', shows: { rung: 'machine', face: 'use', cells: ['neurons.intelligence'], questions: ['body', 'nat'] }, on: ['learner'], changes: true, exact: false, floor: 'op', grown: true, claims: [
    { id: 'liveReal', status: 'product', fid: 'figures', kind: 'note', fact: 'cortical-cl1' },
    { id: 'liveBrain', status: 'guess', fid: 'idea', kind: 'gain', energy: 0.001, fact: 'brain-power' },
    { id: 'liveSupport', status: 'guess', fid: 'idea', kind: 'catch', energy: 100 },
    { id: 'liveGrown', status: 'lab', fid: 'figures', kind: 'note', fact: 'cortical-cl1' }] },
  /* your switch (#329): a circuit made of the switch you invented at the switch level (src/v2/labs/switch.js). Its one
     claim is filled in from the machine's plan (energy 'switch', src/engines/machine.js claimsOf): its energy per switch
     against today's silicon fin and its status (in products, shown in a lab, or a guess for an invented material),
     computed by the switch engine */
  { id: 'switch', rung: 'machine', shows: { rung: 'machine', face: 'use', cells: ['yours.switch'], questions: ['physics', 'moore'] }, on: ['learner', 'adder', 'counter', 'voter', 'parity'], changes: false, exact: true, floor: 'op', claims: [
    { id: 'switchYours', status: 'product', fid: 'computed', kind: 'gain', energy: 'switch', engine: 'src/engines/switch.js' }] }
];
export const matterOf = id => MATTERS.find(m => m.id === id) || null;
export const mattersFor = blockId => MATTERS.filter(m => m.on.includes(blockId));

/* ---- the innovations outside the machine's blocks (#693, #699) ---- */
export const EVIDENCE = ['measured', 'claimed', 'guess', 'engine'];
export const ENTRIES = [
  /* backside power at the chip: the power wires move under the transistors, freeing the front for signals (Intel 18A
     PowerVia in products; TSMC A16 next). Faster or less power, denser; hotter hotspots (a lower heat limit for the
     same cooler, derived from the model's 14 °C against the tiers model's 75 °C budget, (110 - 35), src/engines/tiers.js);
     a wafer that costs more (a guess: no source gives it; TSMC left it off N2P on cost). It is made by bonding the
     wafer face down to a carrier and thinning its back: the bond station */
  { id: 'bspdn', rung: 'chip', station: 'bond',
    shows: { rung: 'chip', face: 'make', cells: ['silicon.processor'], stop: 'fail.board', station: 'bond', questions: ['geo', 'moore'] },
    changes: [
      { at: 'chip.clock', kind: 'gain', or: 'speed', measured: { value: 1.05, fact: 'bspdn-powervia-test' }, claimed: { value: [1.08, 1.10], fact: 'bspdn-a16-gains' } },
      { at: 'chip.energy', kind: 'gain', or: 'power', claimed: { value: [0.85, 0.80], fact: 'bspdn-a16-gains' } },
      { at: 'chip.area', kind: 'gain', claimed: { value: [1 / 1.07, 1 / 1.10], fact: 'bspdn-a16-gains' } },
      { at: 'assume:heat-limit', kind: 'catch', claimed: { value: 75 / 89, fact: 'bspdn-heat' } },
      { at: 'chip.cost', kind: 'catch', guess: 1.1 },
      { kind: 'note', fact: 'tsmc-a16' }] },
  /* the print route (#699, src/engines/litho.js ROUTES): standard EUV printed three times, or High-NA once */
  { id: 'multipattern', rung: 'line:print', station: 'print',
    shows: { rung: 'gate', face: 'make', cells: ['silicon.logic'], stop: 'scale.scanner', station: 'print', questions: ['moore', 'eff'] },
    changes: [
      { at: 'switch.sigma', kind: 'catch', engine: 'litho', facts: ['litho-multi-steps'] },
      { at: 'chip.cost', kind: 'catch', engine: 'litho', facts: ['litho-multi-steps', 'litho-na-specs', 'fab-steps', 'fab-cycle-time'] },
      { kind: 'note', fact: 'litho-smic-n3' }] },
  { id: 'high-na', rung: 'line:print', station: 'print',
    shows: { rung: 'gate', face: 'make', cells: ['silicon.logic'], stop: 'scale.scanner', station: 'print', questions: ['moore', 'eff'] },
    changes: [
      { at: 'chip.cost', kind: 'catch', engine: 'litho', facts: ['litho-na-specs', 'high-na-price', 'high-na-fleet', 'litho-high-na-field'] },
      { kind: 'note', fact: 'intel-14a' }] },
  /* the dose's helpers (#699, src/engines/litho.js RESISTS): more photons caught, or a rough print healed */
  { id: 'dry-resist', rung: 'line:print', station: 'print',
    shows: { rung: 'gate', face: 'make', cells: ['silicon.physics'], stop: 'scale.scanner', station: 'print', questions: ['physics', 'moore'] },
    changes: [{ at: 'switch.sigma', kind: 'gain', engine: 'litho', facts: ['litho-dry-resist', 'litho-dose-sweet'] }] },
  { id: 'dsa', rung: 'line:print', station: 'print',
    shows: { rung: 'gate', face: 'make', cells: ['silicon.physics'], stop: 'scale.scanner', station: 'print', questions: ['physics', 'emerge'] },
    changes: [{ at: 'switch.sigma', kind: 'gain', engine: 'litho', facts: ['litho-dsa', 'litho-dose-sweet'] }] }
];
/* every innovation, one list: the kinds of new matter first, then the others */
export const INNOVATIONS = MATTERS.concat(ENTRIES);
export const innovationOf = id => INNOVATIONS.find(e => e.id === id) || null;
/* what a place points to: { rung }, { face: [rung, face] }, { cell }, { stop }, { station } or { question } */
export function innovationsAt(place) {
  const P = place || {};
  return INNOVATIONS.filter(e => { const S = e.shows || {};
    return (P.rung && S.rung === P.rung) || (P.face && S.rung === P.face[0] && S.face === P.face[1]) || (P.cell && (S.cells || []).includes(P.cell)) ||
      (P.stop && S.stop === P.stop) || (P.station && (S.station === P.station || e.station === P.station)) || (P.question && (S.questions || []).includes(P.question)); });
}
