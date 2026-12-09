/* Fab on a desk: where the made parts of a machine are made, and how long one try takes (docs/MACHINES.md, "Fab on a
   desk"). Data only, no words: the words are fab.* in src/i18n/en/; the engine is src/engines/machine.js.

   A try that runs as software can be changed and run again the same day. A part made as a circuit, or of new matter,
   has to be made first, and the place that makes it sets how many tries fit in a year: a giant fab takes months, a
   flexible line days, a fab on a desk perhaps a day. Parts anyone can buy (blocks marked stock in src/data/blocks.js)
   are bought, not made; living matter is grown, not made in a fab, and how long that takes is not known here.

   Each place says how sure its numbers are, on the same ladder as new matter (src/data/inventions.js STATUS):
     makes    the forms it can make: 'circuit' and kinds of new matter, 'matter:<kind>';
     claims   status product | lab | guess;
              fid    how the lab knows it, on the lab's ladder (src/data/fidelity.js): idea, figures (it rests on fact);
              kind   days (one try: from a finished design to a part to test, as a range [fewest, most]),
                     cost (what a line costs to set up, against a giant fab: a number or a range),
                     line (#928: what the line prints, { nm, volts }: its finest feature in nanometres and the
                     supply its circuits run at, a number or a range [least, most] where a source gives one), or note;
              fact   the entry of src/data/facts.json it rests on (a line: its feature's; vfact, its supply's, where
                     another source gives it); guess, a line's guessed supply: its row in src/data/fidelity.js
                     FAB_GUESSES, its value written here (DESK_VOLTS) so it lives once.
   A part's energy depends on the line that makes it (src/engines/machine.js lineFactor): a step costs about C V², and
   C grows with the feature, so a coarse line costs more each step than the giant fab's, the yardstick every machine's
   energy is counted on (the 45 nm table, src/engines/paradigms.js E16).
   A guess's number is the guess itself, written down so it can be argued with. If a guess about days fails, the
   days are not known: the engine counts them as never, so a try that rests on it is never chosen unless guesses count.
   TRY_DAYS: a try with nothing to make (software and bought parts) takes a day to build and test: a choice of the
   model. YEAR: days in a year, for tries a year. */

import { line, summary, capacity, turnaround, PRODUCTS, TODAY_LOAD } from '../engines/fab.js';

export const TRY_DAYS = 1;
/* the giant fab's days a try (#1209): the factory row's own turnaround (src/engines/fab.js turnaround: the masks, the
   line's days run 85% full, then assembly and test), for today's line making a 7 nm-class chip and a 5 nm-class one.
   Computed, with one guess inside it: the mask days (fab.js MASK_DAYS, src/data/fidelity.js fab-mask-days).
   One model: tests/fabway.test.mjs pins it inside Pragmatic's 18 to 26 weeks (silicon-turnaround) */
const giantTry = k => { const n = PRODUCTS[k].layers, L = line({}, { print: 'euv' }); return turnaround(summary(L, n, TODAY_LOAD * capacity(L, n)), 'euv').days; };
export const GIANT_DAYS = [Math.round(giantTry('phone')), Math.round(giantTry('ai'))];
export const YEAR = 365;
/* a chip made on a desk runs at a supply no source gives (FAB_GUESSES fab-desk-volts) */
export const DESK_VOLTS = 5;

export const FABS = [
  /* the giant fab: every form but living matter; months a try, computed by the factory row's turnaround (GIANT_DAYS),
     inside Pragmatic's comparison (18 to 26 weeks from tape-out to tested wafers). P-bits are made in plain CMOS (Extropic's Z1, taped out); superconducting logic (#926) needs a
     line of niobium junctions, and no source for such a line is filed here, so that it is made here is a guess */
  { id: 'giant', makes: ['circuit', 'matter:cim', 'matter:light', 'matter:spikes', 'matter:reversible', 'matter:switch', 'matter:pbit', 'matter:superconducting'], claims: [
    { id: 'giantDays', status: 'product', fid: 'computed', engine: 'src/engines/fab.js', kind: 'days', value: GIANT_DAYS, fact: 'silicon-turnaround' },
    { id: 'giantCost', status: 'product', fid: 'figures', kind: 'cost', value: 1, fact: 'fab-module-cost' },
    /* its line: the 45 nm table every energy in Machines is counted on, at its 0.9 V (a giant fab today prints finer;
       the yardstick stays the table's) */
    { id: 'giantLine', status: 'product', fid: 'figures', kind: 'line', value: { nm: 45, volts: 0.9 }, fact: 'horowitz-45nm' },
    { id: 'giantPbit', status: 'lab', fid: 'figures', kind: 'note', fact: 'extropic-z1' },
    { id: 'giantCold', status: 'guess', fid: 'idea', kind: 'note' }] },
  /* Minimal Fab (AIST, sold by Yokogawa): no cleanroom, half-inch wafers, a hundredth to a thousandth of the cost.
     Its days a try are not in a source we found: a guess */
  { id: 'small', makes: ['circuit'], claims: [
    { id: 'smallReal', status: 'product', fid: 'figures', kind: 'note', fact: 'minimal-fab' },
    { id: 'smallCost', status: 'product', fid: 'figures', kind: 'cost', value: [0.001, 0.01], fact: 'minimal-fab' },
    { id: 'smallDays', status: 'guess', fid: 'idea', kind: 'days', value: [3, 14] },
    /* its finest gate, 1 µm, in a refereed paper; a circuit made there ran from 1.7 V to 3 V */
    { id: 'smallLine', status: 'lab', fid: 'figures', kind: 'line', value: { nm: 1000, volts: [1.7, 3] }, fact: 'minimal-fab-gate', vfact: 'minimal-fab-volts' }] },
  /* a flexible line (Pragmatic's FlexLogic): thin-film circuits on plastic; under 48 hours a run, under a week to
     tested wafers; a hundredth of the cost of a standard fab */
  { id: 'flexible', makes: ['circuit'], claims: [
    { id: 'flexDays', status: 'product', fid: 'figures', kind: 'days', value: [2, 7], fact: 'pragmatic-flexic' },
    { id: 'flexWeek', status: 'product', fid: 'figures', kind: 'note', fact: 'silicon-turnaround' },
    { id: 'flexCost', status: 'product', fid: 'figures', kind: 'cost', value: 0.01, fact: 'flexlogic-cost' },
    /* its line: a RISC-V core made on it, 0.6 µm at 3 V (Flex-RV). Its oxide transistors come in one kind only, so its
       logic also burns power standing still, which C V² leaves out: the factor is the least it costs */
    { id: 'flexLine', status: 'lab', fid: 'figures', kind: 'line', value: { nm: 600, volts: 3 }, fact: 'flex-rv' }] },
  /* a fab on a desk: one person made 1,200 transistors at home (10 µm); a company is building factories that make
     small fabs. A day to a week a try, and its cost, are guesses */
  { id: 'desk', makes: ['circuit'], claims: [
    { id: 'deskReal', status: 'lab', fid: 'figures', kind: 'note', fact: 'zeloof-garage' },
    { id: 'deskFab2', status: 'guess', fid: 'idea', kind: 'note', fact: 'fab2' },
    { id: 'deskDays', status: 'guess', fid: 'idea', kind: 'days', value: [1, 7] },
    { id: 'deskCost', status: 'guess', fid: 'idea', kind: 'cost', value: 0.0001 },
    /* its line: 10 µm, reported; its supply a guess */
    { id: 'deskLine', status: 'guess', fid: 'idea', kind: 'line', value: { nm: 10000, volts: DESK_VOLTS }, fact: 'zeloof-garage', guess: 'fab-desk-volts' }] }
];
export const fabOf = id => FABS.find(f => f.id === id) || null;
