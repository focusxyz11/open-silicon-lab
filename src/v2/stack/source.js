/* Where a rung's numbers come from (#751, docs/PATH.md "Made from and the model", docs/CHIP.md "Lineage"): two text
   panels on a rung's card in Your stack, under its figures. No new picture: the grain on the plate and the model
   horizon beside the stack already carry how sure each rung is, and the panels carry the same mark (src/v2/fid.js).
   Written by Claude Opus 5.5 in the nightly build.

   - Made from: the part the rung's figures are read off and every part below it, each by its id (the carry's figures
     and their lineage, src/engines/chiprecord.js figuresOf, ids by src/engines/lineage.js), each a link to where that
     part is made: your switch in Invent a transistor, your design on the bench, your chip in the studio.
   - The model: the engine the rung's mark names and its card (src/data/models.js, computed by src/engines/sensitivity.js):
     what it assumes, where it holds, and what moves its answers most when each input is nudged a tenth either way. At
     the mind, whose levels reach the data centre, also the energy of one AI answer as its two rival models (RIVALS),
     both kept, with the one assumption between them. A model with no rival, or an engine with no card, says so as a
     question.
   The panels are drawn by src/v2/modelcard.js, the one renderer every view shares (#828); this file reads the stack (the
   rung's figures and its mark) and hands them over. Nothing is typed here: ids, rankings and the rivals' answers are
   computed; the words are model.* (atlas.json). The phone gets less on purpose (docs/PHONE.md): no lead sentence, no
   assumptions, one line of what moves most. */
import { figuresOf } from '../../engines/chiprecord.js';
import { idsOf, madeHtml, cardHtml, rivalHtml, cardOf, energyRival, movesOf, SOURCE } from '../modelcard.js';

export { madeHtml, cardOf, energyRival, movesOf, SOURCE };

/* ---- Made from ----
   madeOf(stack, design, R, rung) -> { part, ids: [{ id, kind, href, own }] } or null where the carry hands up nothing
   (a rung passed, or a stack that breaks below it). R is the stack's carry already run; the figures are worked out
   once a carry and design (they change together) */
let FIGS = { R: null, d: '', all: null };
export function madeOf(st, design, R, rung) {
  const d = JSON.stringify(design || null);
  if (FIGS.R !== R || FIGS.d !== d) FIGS = { R, d, all: figuresOf(st, design, R) };
  const f = FIGS.all.find(x => x.rung === rung); if (!f) return null;
  return { part: f.part, ids: idsOf(f.lineage) };
}

/* ---- The model ----
   the models a rung's numbers come from: the engine its mark names (with its card, or none yet), and at the mind the
   energy of one answer's rival pair */
export function modelsAt(rung, rec) {
  const by = rec && rec.by ? rec.by : null;
  return { by, card: by ? cardOf(by) : null, rival: rung === 'mind' ? energyRival() : null };
}
/* the rung's model panel (its mark in its head: rec, the rung's record), then at the mind the two rival models */
export function modelHtml(rung, rec, o = {}) {
  const A = modelsAt(rung, rec);
  return (A.by ? cardHtml(A.by, rec, o) : '') + rivalHtml(A.rival, o);
}
