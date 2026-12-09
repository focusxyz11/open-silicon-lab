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
     claimed  beside a measured energy, what its makers claim or plan, { value, fact } (#700): it counts only if the
              guesses hold, and the verdict (if they fail, what the agent counts by default) runs on the measured one;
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
                problemsOf); the line's entries are read by src/engines/litho.js (ROUTES, RESISTS) and stations.js;
     choice     the fine setting of your stack that takes it (src/data/path.js CHOICES), { fine, value }: the carry reads
                its changes from here when that setting holds that value (src/engines/path.js), so its numbers live once;
     layer      a wire metal's own change to one layer, { r, c }: its resistance and its capacitance against copper's,
                which the carry turns into the gate's delay, energy and moving share (src/engines/path.js metalOf). */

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
    { id: 'revChip', status: 'lab', fid: 'figures', kind: 'gain', energy: 1 / 1.41, fact: 'vaire-ice-river', claimed: { value: 1 / 4000, fact: 'carrier-vaire-goal' } },
    { id: 'revFree', status: 'guess', fid: 'idea', kind: 'gain', energy: 0 }] },
  /* living matter is grown from cells, not made in a fab (src/data/fabs.js): how long a try takes is not known */
  { id: 'living', rung: 'machine', shows: { rung: 'machine', face: 'use', cells: ['neurons.intelligence'], questions: ['body', 'nat'] }, on: ['learner'], changes: true, exact: false, floor: 'op', grown: true, claims: [
    { id: 'liveReal', status: 'product', fid: 'figures', kind: 'note', fact: 'cortical-cl1' },
    { id: 'liveBrain', status: 'guess', fid: 'idea', kind: 'gain', energy: 0.001, fact: 'brain-power' },
    { id: 'liveSupport', status: 'guess', fid: 'idea', kind: 'catch', energy: 100 },
    { id: 'liveGrown', status: 'lab', fid: 'figures', kind: 'note', fact: 'cortical-cl1' }] },
  /* p-bits (#926): bits that flip at random by heat, tuned to read 1 more or less often, so a network of them samples
     answers rather than computing one exactly. Made in plain CMOS (src/data/fabs.js: the giant fab). Nothing about their
     energy is measured: the gain is the model's guess, the same factor the architecture engine uses (src/engines/arch.js
     EFFECT.carrier.pbit, 2, an energy a factor the rung's is divided by, so here 1 / 2; tests/machine.test.mjs keeps the
     two equal), and Extropic's 10,000 times per sample, a simulation (CARRIERS above), is a claim beside it that never
     reaches the score (a claim beside a guess is not counted, src/engines/machine.js costOf). The networks shown in labs
     still sum their bits' votes in ordinary electronics */
  { id: 'pbit', rung: 'machine', shows: { rung: 'machine', face: 'use', cells: ['pbits.sums'], questions: ['physics', 'nat'] }, on: ['learner'], changes: true, exact: false, floor: 'op', claims: [
    { id: 'pbitFactor', status: 'lab', fid: 'figures', kind: 'note', fact: 'pbits-factor-2019' },
    { id: 'pbitRoute', status: 'lab', fid: 'figures', kind: 'note', fact: 'pbits-tsp-2024' },
    { id: 'pbitGuess', status: 'guess', fid: 'idea', kind: 'gain', energy: 1 / 2, claimed: { value: 1 / 10000, fact: 'carrier-extropic' } }] },
  /* superconducting logic (#926): exact and fast, its switch measured at about 2×10⁻²⁰ J (a note: a switch, not a block,
     and at a few kelvin), so made into the exact blocks, like reversible logic; it cannot change once made. Its energy is
     the model's guess with its coolers counted, the architecture engine's (arch.js EFFECT.carrier.superconducting, 2: here
     1 / 2); imec's 100 times leaves the cryocoolers out (CARRIERS above, without: cooling), a claim beside it, never the
     score. Which line makes it is a guess (src/data/fabs.js) */
  { id: 'superconducting', rung: 'machine', shows: { rung: 'machine', face: 'use', cells: ['superconductors.switch'], questions: ['physics', 'eff'] }, on: ['adder', 'counter', 'voter', 'parity'], changes: false, exact: true, floor: 'op', claims: [
    { id: 'scSwitch', status: 'lab', fid: 'figures', kind: 'note', fact: 'carrier-sfq-switch' },
    { id: 'scCooled', status: 'guess', fid: 'idea', kind: 'gain', energy: 1 / 2, claimed: { value: 1 / 100, fact: 'carrier-imec-sfq', without: 'cooling' } }] },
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
     wafer face down to a carrier and thinning its back: the bond station. Since #696 a fine setting of the chip (power:
     back): the carry reads its claimed changes, faster, denser, the wafer-cost guess, and its heat catch through the
     machine's hotspot (src/engines/path.js; the same 14 °C as a hotspot factor of 89/75) */
  { id: 'bspdn', rung: 'chip', station: 'bond', choice: { fine: 'power', value: 'back' },
    shows: { rung: 'chip', face: 'make', cells: ['silicon.processor'], stop: 'fail.board', station: 'bond', questions: ['geo', 'moore'] },
    changes: [
      { at: 'chip.clock', kind: 'gain', or: 'speed', measured: { value: 1.05, fact: 'bspdn-powervia-test' }, claimed: { value: [1.08, 1.10], fact: 'bspdn-a16-gains' } },
      { at: 'chip.energy', kind: 'gain', or: 'power', claimed: { value: [0.85, 0.80], fact: 'bspdn-a16-gains' } },
      { at: 'chip.area', kind: 'gain', claimed: { value: [1 / 1.07, 1 / 1.10], fact: 'bspdn-a16-gains' } },
      { at: 'assume:heat-limit', kind: 'catch', claimed: { value: 75 / 89, fact: 'bspdn-heat' } },
      { at: 'chip.cost', kind: 'catch', guess: 1.1 },
      { kind: 'note', fact: 'tsmc-a16' }] },
  /* the print route (#699, src/engines/litho.js ROUTES): standard EUV printed three times, or High-NA once */
  { id: 'multipattern', rung: 'line:print', station: 'print', choice: { fine: 'print', value: 'multi' },
    shows: { rung: 'gate', face: 'make', cells: ['silicon.logic'], stop: 'scale.scanner', station: 'print', questions: ['moore', 'eff'] },
    changes: [
      { at: 'switch.sigma', kind: 'catch', engine: 'litho', facts: ['litho-multi-steps'] },
      { at: 'chip.cost', kind: 'catch', engine: 'litho', facts: ['litho-multi-steps', 'litho-na-specs', 'fab-steps', 'fab-cycle-time'] },
      { kind: 'note', fact: 'litho-smic-n3' }] },
  { id: 'high-na', rung: 'line:print', station: 'print', choice: { fine: 'print', value: 'high' },
    shows: { rung: 'gate', face: 'make', cells: ['silicon.logic'], stop: 'scale.scanner', station: 'print', questions: ['moore', 'eff'] },
    changes: [
      { at: 'chip.cost', kind: 'catch', engine: 'litho', facts: ['litho-na-specs', 'high-na-price', 'high-na-fleet', 'litho-high-na-field'] },
      { kind: 'note', fact: 'intel-14a' }] },
  /* the dose's helpers (#699, src/engines/litho.js RESISTS): more photons caught, or a rough print healed */
  { id: 'dry-resist', rung: 'line:print', station: 'print', choice: { fine: 'resist', value: 'dry' },
    shows: { rung: 'gate', face: 'make', cells: ['silicon.physics'], stop: 'scale.scanner', station: 'print', questions: ['physics', 'moore'] },
    changes: [{ at: 'switch.sigma', kind: 'gain', engine: 'litho', facts: ['litho-dry-resist', 'litho-dose-sweet'] }] },
  { id: 'dsa', rung: 'line:print', station: 'print', choice: { fine: 'resist', value: 'dsa' },
    shows: { rung: 'gate', face: 'make', cells: ['silicon.physics'], stop: 'scale.scanner', station: 'print', questions: ['physics', 'emerge'] },
    changes: [{ at: 'switch.sigma', kind: 'gain', engine: 'litho', facts: ['litho-dsa', 'litho-dose-sweet'] }] },
  /* the ladder of coolers (#695, src/engines/tiers.js COOLERS): each takes more heat off a chip than a lidded cold plate,
     read by the carry as the package's cooling (sink); each change is the heat limit against the plate's 150 W a cm² */
  { id: 'cold-plate', rung: 'machine', station: 'pkg', kind: 'note', choice: { fine: 'sink', value: 'plate' },
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], station: 'pkg', questions: ['physics', 'eff'] },
    changes: [{ kind: 'note', fact: 'heat-cooler-plate' }] },
  { id: 'cold-plate-best', rung: 'machine', station: 'pkg', choice: { fine: 'sink', value: 'single' },
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], station: 'pkg', questions: ['physics', 'eff'] },
    changes: [{ at: 'assume:heat-limit', kind: 'gain', measured: { value: 200 / 150, fact: 'heat-cooler-ladder' } }] },
  { id: 'two-phase-plate', rung: 'machine', station: 'pkg', choice: { fine: 'sink', value: 'twophase' },
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], station: 'pkg', questions: ['physics', 'eff'] },
    changes: [{ at: 'assume:heat-limit', kind: 'gain', measured: { value: 300 / 150, fact: 'heat-cooler-ladder' } }] },
  /* on the silicon's back, no lid: its hotspots measured too, about 4.6 times its average (the carry's HOT) */
  { id: 'direct-to-silicon', rung: 'machine', station: 'pkg', choice: { fine: 'sink', value: 'direct' },
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], station: 'pkg', questions: ['physics', 'eff'] },
    changes: [{ at: 'assume:heat-limit', kind: 'gain', measured: { value: 320 / 150, fact: 'heat-direct-si' } }] },
  /* channels etched into the silicon: measured, its resistance 0.40 to 0.49 times a plate's (so 2.0 to 2.5 times the
     heat); claimed, three times. The carry reads the claim (src/engines/tiers.js IN_SILICON), kept apart from the test */
  { id: 'in-chip-channels', rung: 'machine', station: 'pkg', choice: { fine: 'sink', value: 'silicon' },
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], station: 'pkg', questions: ['physics', 'eff'] },
    changes: [{ at: 'assume:heat-limit', kind: 'gain', measured: { value: [1 / 0.49, 1 / 0.40], fact: 'heat-microfluidic-r' }, claimed: { value: 3, fact: 'in-chip-cooling' } }] },
  { id: 'immersion', rung: 'machine', station: 'pkg', choice: { fine: 'sink', value: 'immerse' },
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], station: 'pkg', questions: ['physics', 'eff'] },
    changes: [{ at: 'assume:heat-limit', kind: 'gain', claimed: { value: 1500 / 150, fact: 'heat-immersion' } }] },
  /* the gate's wire metal (#696): a change to one layer's resistance (r) or capacitance (c), which the carry turns into
     the gate's numbers (src/engines/path.js metalOf: cutting capacitance lowers the energy of moving a bit, C V²; cutting
     resistance mainly shortens the delay, R C); laid at the wires station */
  { id: 'ru-co-liner', rung: 'gate', station: 'wires', choice: { fine: 'metal', value: 'ruco' }, layer: { r: 0.75, c: 1 },
    shows: { rung: 'gate', face: 'make', cells: ['silicon.logic'], station: 'wires', questions: ['physics', 'eff'] },
    changes: [{ at: 'gate.delay', kind: 'gain', engine: 'path', facts: ['wire-ruco'] }] },
  { id: 'ru-vias', rung: 'gate', station: 'wires', choice: { fine: 'metal', value: 'ruvia' }, layer: { r: 0.4, c: 1 },
    shows: { rung: 'gate', face: 'make', cells: ['silicon.logic'], station: 'wires', questions: ['physics', 'eff'] },
    changes: [{ at: 'gate.delay', kind: 'gain', engine: 'path', facts: ['wire-ruvia'] }] },
  { id: 'ru-airgap', rung: 'gate', station: 'wires', choice: { fine: 'metal', value: 'rugap' }, layer: { r: 1, c: 0.75 },
    shows: { rung: 'gate', face: 'make', cells: ['silicon.logic'], station: 'wires', questions: ['physics', 'eff'] },
    changes: [
      { at: 'gate.energy', kind: 'gain', engine: 'path', facts: ['wire-rugap'] },
      { at: 'gate.moving', kind: 'gain', engine: 'path', facts: ['wire-rugap'] },
      { at: 'gate.delay', kind: 'gain', engine: 'path', facts: ['wire-rugap'] }] },
  { id: 'mo-contacts', rung: 'gate', station: 'wires', choice: { fine: 'metal', value: 'mo' }, layer: { r: 0.5, c: 1 },
    shows: { rung: 'gate', face: 'make', cells: ['silicon.logic'], station: 'wires', questions: ['physics', 'eff'] },
    changes: [{ at: 'gate.delay', kind: 'gain', engine: 'path', facts: ['wire-mo'] }] },
  /* the memory devices a memory tier may hold (#697, the block's fine setting cell; judged by src/engines/tiers.js
     deviceOf). device: { stage, cycles, tmax, write, speed, retention, cell }: where it is made (front: in the crystal,
     so never built in place above the wiring; back: in the back end, under its 400 °C; bonded: on a wafer of its own),
     the writes a cell survives (Infinity: no wear; null: no source gives it, so it is never let through as a cache), the
     hottest it keeps its data at (°C; null: the chip's own limit), the energy to write a bit (fJ), the time (ns), how
     long it keeps a bit unpowered (s) and a cell's area (µm²), where a source gives them. Notes: they change no carry
     number of their own (the tier is the near place's, src/engines/path.js); the check decides whether the tier is made */
  { id: 'sram-n2', rung: 'block', kind: 'note', choice: { fine: 'cell', value: 'sram' }, device: { stage: 'front', cycles: Infinity, tmax: null, cell: 0.0175 },
    shows: { rung: 'block', face: 'use', cells: ['silicon.sums'], questions: ['vn', 'eff'] },
    changes: [{ kind: 'note', fact: 'mem-sram-n2' }] },
  { id: 'stt-mram', rung: 'block', kind: 'note', station: 'wires', choice: { fine: 'cell', value: 'stt' }, device: { stage: 'back', cycles: 1e6, tmax: 150, retention: 20 * 3.156e7 },
    shows: { rung: 'block', face: 'use', cells: ['silicon.sums'], station: 'wires', questions: ['vn', 'eff'] },
    changes: [{ kind: 'note', fact: 'mem-stt-mram' }] },
  { id: 'sot-mram', rung: 'block', kind: 'note', station: 'wires', choice: { fine: 'cell', value: 'sot' }, device: { stage: 'back', cycles: 1e12, tmax: null, write: 60, speed: 0.3 },
    shows: { rung: 'block', face: 'use', cells: ['silicon.sums'], station: 'wires', questions: ['vn', 'eff'] },
    changes: [{ kind: 'note', fact: 'mem-sot-mram' }] },
  { id: 'fe-cap', rung: 'block', kind: 'note', station: 'wires', choice: { fine: 'cell', value: 'fecap' }, device: { stage: 'back', cycles: 1e13, tmax: null },
    shows: { rung: 'block', face: 'use', cells: ['silicon.sums'], station: 'wires', questions: ['vn', 'eff'] },
    changes: [{ kind: 'note', fact: 'mem-fecap' }] },
  { id: 'igzo-2t0c', rung: 'block', kind: 'note', station: 'wires', choice: { fine: 'cell', value: 'igzo' }, device: { stage: 'back', cycles: 1e11, tmax: null, retention: 1e3 },
    shows: { rung: 'block', face: 'use', cells: ['silicon.sums'], station: 'wires', questions: ['vn', 'eff'] },
    changes: [{ kind: 'note', fact: 'mem-igzo-2t0c' }] },
  { id: 'e-pcm', rung: 'block', kind: 'note', station: 'wires', choice: { fine: 'cell', value: 'pcm' }, device: { stage: 'back', cycles: null, tmax: 165 },
    shows: { rung: 'block', face: 'use', cells: ['silicon.sums'], station: 'wires', questions: ['vn', 'eff'] },
    changes: [{ kind: 'note', fact: 'mem-epcm' }] },
  { id: 'dram-4f2', rung: 'block', kind: 'note', choice: { fine: 'cell', value: 'dram' }, device: { stage: 'bonded', cycles: Infinity, tmax: null },
    shows: { rung: 'block', face: 'use', cells: ['silicon.sums'], questions: ['vn', 'eff'] },
    changes: [{ kind: 'note', fact: 'mem-dram-4f2' }] },
  /* memory closer to the sums, at the machine (#697): sums inside the memory, and memory bonded on the accelerator. Since
     #1164 the machine's fine setting mem: the carry reads pim on its measured side (one workload, so a guess for any
     other) and zhbm's claim only when the claims are counted (src/engines/path.js carryOf). PIM's 62% is the whole
     energy of one workload, so it falls on every step and every fetch alike (the mind's energy an answer falls with it) */
  { id: 'hbm-pim', rung: 'machine', choice: { fine: 'mem', value: 'pim' },
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], questions: ['vn', 'eff'] },
    changes: [{ at: 'machine.energy', kind: 'gain', measured: { value: 0.38, fact: 'mem-hbm-pim' } }, { at: 'machine.fetch', kind: 'gain', measured: { value: 0.38, fact: 'mem-hbm-pim' } }] },
  { id: 'zhbm', rung: 'machine', choice: { fine: 'mem', value: 'zhbm' },
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], questions: ['vn', 'eff'] },
    changes: [{ at: 'machine.fetch', kind: 'gain', claimed: { value: 1 / 3, fact: 'mem-zhbm' } }] },
  /* the package (#698, src/engines/tiers.js BONDS, LINKS): bonds finer than products reach, each a pitch of the package
     (the machine's fine setting pitch). Die-to-wafer at 1 µm places tested dies; wafer-to-wafer at 0.2 µm joins whole
     wafers untested, so one bad die ruins the pair (the tiers model's yieldOf: yᴺ). More links a mm² lift the machine's
     pace where its links bind (a what-if on the bond's rate shows it); the whole stacks fall with the route (a note: the
     tiers model's number, the machine's more.pack.whole) */
  { id: 'hybrid-d2w', rung: 'machine', station: 'pkg', choice: { fine: 'pitch', value: 1 },
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], station: 'pkg', questions: ['geo', 'moore'] },
    changes: [{ at: 'machine.ips', kind: 'gain', engine: 'tiers', facts: ['pack-lab-pitch'] }, { kind: 'note', fact: 'pack-bond-route' }] },
  { id: 'hybrid-w2w', rung: 'machine', station: 'pkg', choice: { fine: 'pitch', value: 0.2 },
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], station: 'pkg', questions: ['geo', 'moore'] },
    changes: [{ at: 'machine.ips', kind: 'gain', engine: 'tiers', facts: ['pack-lab-pitch'] }, { kind: 'note', fact: 'pack-bond-route' }] },
  /* the link ladder between chiplets (#698, tiers.js LINKS): rungs of a bit's energy across a link, link: { pj } (a range
     read at its cautious end) or { x } (a factor on one interface, where no pJ a bit is given). Notes: the carry's machine
     is one package of tiers with no chiplets yet, so no carry number moves; the tiers model reads them (energy, link) */
  { id: 'ucie-3', rung: 'machine', station: 'pkg', kind: 'note', link: { pj: [0.5, 0.75] },
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], station: 'pkg', questions: ['vn', 'eff'] },
    changes: [{ kind: 'note', fact: 'pack-ucie3' }] },
  { id: 'fo-bridge', rung: 'machine', station: 'pkg', kind: 'note', link: { pj: 0.24 },
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], station: 'pkg', questions: ['vn', 'eff'] },
    changes: [{ kind: 'note', fact: 'pack-fo-bridge' }] },
  { id: 'cpo', rung: 'machine', station: 'pkg', kind: 'note', link: { x: 9 / 30 },
    shows: { rung: 'machine', face: 'use', cells: ['light.machine'], station: 'pkg', questions: ['vn', 'eff', 'physics'] },
    changes: [{ kind: 'note', fact: 'pack-cpo' }] },
  /* the substrate the package is built on (#698): organic today; a core of glass (about 10 times the wiring, half the
     warpage, reported; in volume about 2027 to 2030, a projection) or made on square panels. Notes: no source turns them
     into a carry number yet */
  { id: 'glass-core', rung: 'machine', station: 'pkg', kind: 'note',
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], station: 'pkg', questions: ['geo', 'moore'] },
    changes: [{ kind: 'note', fact: 'pack-glass' }, { kind: 'note', fact: 'pack-glass-when' }] },
  { id: 'panel', rung: 'machine', station: 'pkg', kind: 'note',
    shows: { rung: 'machine', face: 'use', cells: ['silicon.machine'], station: 'pkg', questions: ['geo', 'eff'] },
    changes: [{ kind: 'note', fact: 'pack-glass' }, { kind: 'note', fact: 'pack-glass-when' }] }
];
/* ---- the carriers, measured against claimed (#700) ----
   What carries a value in an architecture (src/engines/arch.js OPTIONS.carrier) and where it computes change its energy
   per answer against today's computer by a factor (arch.js EFFECT, above 1 better). Each such factor carries two
   numbers, kept apart and never one correcting the other: measured (a fact of kind reported) and claimed (a maker's
   claim, a road map or a simulation), each { value, fact } in the form of a change above (a range [a, b] read at its
   cautious end: the smaller factor). The carry and the field's scores run on measured where it exists (arch.js EFFECT
   takes it, rounded to two places, carrierEnergy below); where nothing is measured they run on the model's guess, and the
   claim is only shown beside it. without: what a claim leaves out (superconducting logic's figure counts no coolers).
   Against GPUs (facts.json carrier-gpu-band: 3.1 to 6 TOPS/W) where the source gives operations per watt, so the
   cautious end divides by the GPU's best, 6; against the maker's own circuit or CMOS where that is what it gives.
   Learners meet a ratio of about ten to one between the two (docs/MACHINES.md). Keyed gene.option */
export const GPU_TOPS_W = [3.1, 6];
const vsGpu = tw => [tw / GPU_TOPS_W[1], tw / GPU_TOPS_W[0]];
export const CARRIERS = {
  'where.in': { measured: { value: vsGpu(9.76), fact: 'carrier-hermes' }, claimed: { value: vsGpu(120), fact: 'carrier-mythic' } },
  'carrier.light': { measured: { value: vsGpu(0.8), fact: 'carrier-lightmatter' }, claimed: { value: 30, fact: 'carrier-qant-claim' } },
  'carrier.spikes': { claimed: { value: [10 / 0.6, 100 / 0.6], fact: 'carrier-innatera' } },
  'carrier.reversible': { measured: { value: [1.41, 1.77], fact: 'vaire-ice-river' }, claimed: { value: 4000, fact: 'carrier-vaire-goal' } },
  'carrier.pbit': { claimed: { value: 10000, fact: 'carrier-extropic' } },
  'carrier.superconducting': { claimed: { value: 100, fact: 'carrier-imec-sfq', without: 'cooling' } }
};
/* a factor at its cautious end: a number as it is, a range's smaller end */
export const cautious = v => (Array.isArray(v) ? Math.min(...v) : v);
/* the energy factor the scores run on for gene.option: its measured value at the cautious end, rounded to two places (so a
   season's print never hangs on a last digit), or the model's guess where nothing is measured */
export const carrierEnergy = (key, guess) => (CARRIERS[key] && CARRIERS[key].measured ? Math.round(100 * cautious(CARRIERS[key].measured.value)) / 100 : guess);

/* every innovation, one list: the kinds of new matter first, then the others */
export const INNOVATIONS = MATTERS.concat(ENTRIES);
export const innovationOf = id => INNOVATIONS.find(e => e.id === id) || null;
/* the innovation a fine setting of your stack takes at a value (choice), or null: today's have none */
export const innovationFor = (fine, value) => ENTRIES.find(e => e.choice && e.choice.fine === fine && e.choice.value === value) || null;
/* what a place points to: { rung }, { face: [rung, face] }, { cell }, { stop }, { station } or { question } */
export function innovationsAt(place) {
  const P = place || {};
  return INNOVATIONS.filter(e => { const S = e.shows || {};
    return (P.rung && S.rung === P.rung) || (P.face && S.rung === P.face[0] && S.face === P.face[1]) || (P.cell && (S.cells || []).includes(P.cell)) ||
      (P.stop && S.stop === P.stop) || (P.station && (S.station === P.station || e.station === P.station)) || (P.question && (S.questions || []).includes(P.question)); });
}
