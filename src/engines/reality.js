/* The Reality Port, first step (#666, docs/SYSTEM.md 4b "How true"): a design of the bench checked by a tool from outside
   the lab, and the difference brought back. Pure logic, no DOM, no tool run here; tests in tests/reality.test.mjs.

   The Open Port (src/engines/api.js) connects the lab to intelligence; the Reality Port connects it to reality: tools,
   simulators, datasets and one day prototypes that the lab did not write, so that no design is generated, judged and
   confirmed only by the lab's own models. The first tool is Yosys, the open synthesis program (run as WebAssembly by
   scripts/reality.mjs, never by the site or the tests). It checks two things:
     function  Yosys proves, after its own synthesis, that the design gives the job's truth table on every input: a
               reference module is written from the table alone (referenceOf) and the two are joined in a miter that a SAT
               solver proves never differs. The lab's engine says the same of the design, or not: agrees.
     size      Yosys's count of cells after its synthesis (cellsOf reads its stat), against the lab's own (the cells of
               design.js build). The two cell libraries differ, so the gap is a ratio (delta = outside / lab), never a
               failure. Only a difference in function is.
   The result is data, { tool, version, part, agrees, lab, outside, delta } (compare), kept as a ledger entry of the kind
   reality (src/engines/ledger.js) whose on names the design's part (src/engines/lineage.js). The replay never runs the
   tool again: the entry records what the tool said, and which version said it.

   A design is marked checked only when an outside tool agreed (realityOf, markOf): one disagreement on the part, and
   it is not, and the disagreement is shown beside the mark, never hidden.

   The Exact step of your design (#879, docs/CHIP.md "Your design at Exact"): a visitor sends a design to the ledger as an
   entry of the kind design (its piece and its code); the Reality Port runs on every design entry with no verdict yet
   (pendingOf; scripts/reality.mjs --ledger) and the verdict is kept as a reality entry on the design's part; the site
   reads it back (exactOf) and never runs a tool, so the static site stays static. */
import { projectOf, build, solutionOf, PROJECTS } from './design.js';
import { designParts } from './lineage.js';
import { NEEDS } from '../data/build.js';

/* the jobs an outside tool can check tonight: the bench's jobs with a truth table and no clock (a clocked one needs a
   check over time, and the core's description is a program, not hardware: its ALU is the slice, the job alu) */
export const CHECKABLE = PROJECTS.filter(p => { const j = projectOf(p); return p !== 'core' && j.id === p && !j.seq && typeof j.f === 'function'; });
export const checkable = p => typeof p === 'string' && CHECKABLE.includes(p);
/* the tools the port knows, by the word an entry names them with */
export const TOOLS = ['yosys'];

/* ---- a reference from the truth table: the job, written as Verilog with nothing of the design in it ---- */
/* rows: [{ v: { input: 0|1 }, e: { output: 0|1 } }], every input pattern once; ins, outs: the job's pins. Each output is
   the OR of the rows where the table says 1, each row the AND of its inputs as they stand (a sum of products, read straight
   off the table; a case statement would do as well, but Yosys turns a full one into a memory its prover cannot read).
   Returns the module's text, or '' when the rows are not the whole table */
export function referenceOf(rows, ins, outs, name = 'reference') {
  if (!Array.isArray(rows) || !Array.isArray(ins) || !Array.isArray(outs) || !ins.length || !outs.length) return '';
  const n = ins.length, bits = r => ins.map(i => (r.v[i] ? '1' : '0')).join('');
  const ok = rows.filter(r => r && r.v && r.e), seen = new Set(ok.map(bits));
  if (ok.length !== rows.length || rows.length !== 2 ** n || seen.size !== 2 ** n) return '';
  const sorted = ok.slice().sort((a, b) => (bits(a) < bits(b) ? -1 : 1));
  const row = r => '(' + ins.map(i => (r.v[i] ? '' : '~') + i).join(' & ') + ')';
  const L = ['module ' + name + ' ('].concat(ins.map(i => '  input  wire ' + i + ','), outs.map((o, k) => '  output wire ' + o + (k < outs.length - 1 ? ',' : '')), [');']);
  outs.forEach(o => { const on = sorted.filter(r => r.e[o]); L.push('  assign ' + o + ' = ' + (on.length ? on.map(row).join(' | ') : "1'b0") + ';'); });
  L.push('endmodule');
  return L.join('\n');
}

/* ---- what Yosys printed ---- */
/* the number of cells in the first module of a stat report (Yosys 0.4x and later print "N cells"; earlier ones
   "Number of cells: N"), or null */
export function cellsOf(statText) {
  const s = String(statText || ''), m = /^\s*(\d+)\s+cells\s*$/m.exec(s) || /Number of cells:\s+(\d+)/.exec(s);
  return m ? +m[1] : null;
}
/* the cells by type, { $_AND_: 1, ... }, read from the same report */
export function cellTypesOf(statText) {
  const out = {}; const at = String(statText || '').split(/^\s*\d+\s+cells\s*$|Number of cells:\s+\d+/m)[1] || '';
  for (const m of at.matchAll(/^\s*(?:(\d+)\s+(\$\S+)|(\$\S+)\s+(\d+))\s*$/gm)) { const k = m[2] || m[3], v = +(m[1] || m[4]); out[k] = (out[k] || 0) + v; }
  return out;
}
/* did a SAT proof hold: Yosys says "SAT proof finished - no model found: SUCCESS!" when nothing can make the miter
   differ, and "model found: FAIL!" with the inputs that do */
export const provedOf = text => /no model found: SUCCESS/.test(String(text || '')) ? true : /model found: FAIL/.test(String(text || '')) ? false : null;

/* ---- the comparison ---- */
/* labRight, outsideRight: what each says of the design's function; lab, outside: their cells. delta is outside / lab, to two
   places (a ratio: the libraries differ) */
export function compare({ tool, version, part, labRight, outsideRight, lab, outside }) {
  const ok = Number.isInteger(lab) && lab > 0 && Number.isInteger(outside) && outside >= 0;
  return { tool, version, part, agrees: labRight === outsideRight, lab, outside, delta: ok ? +(outside / lab).toFixed(2) : null };
}

/* ---- the design a check is about ---- */
/* a job and a description (the lab's own answer when none is given): the design, its part, its Verilog-ready build */
export function designOf(p, code) {
  if (!checkable(p)) return null;
  const c = typeof code === 'string' && code.trim() ? code : solutionOf(p), B = build({ p, code: c });
  return { p, code: B.code, B, part: designParts({ p, code: B.code }).design };
}
/* the part a reality entry names, worked out again from its job and description (null when they do not read). A design's
   part has one home, lineage.js designParts (the studio's record names your design by it): this only asks first that the
   job be one a tool outside the lab checks and that the description read, so the commons, the port and the studio give
   the same design the same id (#969, tests/reality.test.mjs) */
export const partIdOf = (p, code) => { if (!checkable(p) || typeof code !== 'string') return null; const B = build({ p, code }); return B.errs.length ? null : designParts({ p, code: B.code }).design.id; };

/* ---- what the ledger says of a part ---- */
/* W: a settled ledger (src/engines/ledger.js settle). The reality entries on a part: those that agree and those that do
   not, oldest first */
export function realityOf(W, partId) {
  const ids = W && W.on && typeof partId === 'string' && Object.prototype.hasOwnProperty.call(W.on, partId) ? W.on[partId] : [];
  const all = ids.map(id => W.byId[id]).filter(e => e && e.ok && e.kind === 'reality');
  return { agree: all.filter(e => e.agrees === true), differ: all.filter(e => e.agrees !== true) };
}
/* the agreeing entry that marks a part checked: one, when an outside tool agreed and none disagreed; else null */
export function checkedBy(W, partId) { const R = realityOf(W, partId); return R.agree.length && !R.differ.length ? R.agree[R.agree.length - 1] : null; }
/* the mark of a challenge on the bench's job p (src/data/fidelity.js): base (the lab's own record) lifted to checked
   when an outside tool agreed on the lab's answer to the job, with the entry named; a disagreement is returned beside it */
export function markOf(W, p, base) {
  if (!checkable(p) || !W) return { rec: base, differ: null };
  const id = designOf(p).part.id, R = realityOf(W, id), by = checkedBy(W, id);
  const rec = by ? { f: 'checked', by: (base && base.by) || 'design', reality: { id: by.id, tool: by.tool, version: by.version, lab: by.lab, outside: by.outside } } : base;
  return { rec, differ: R.differ.length ? R.differ[R.differ.length - 1] : null };
}

/* ---- your design at Exact (#879): sent through the ledger, checked by the port, the verdict read back ---- */
/* the piece of the shared computer (src/data/build.js NEEDS) a design of the job p is sent as: the ALU's job is the slice */
export const pieceOf = p => { const n = NEEDS.find(x => x.engine === 'logic' && x.project === p); return n ? n.id : null; };
/* the job a piece's designs do, or null */
const jobOfPiece = piece => { const n = NEEDS.find(x => x.id === piece && x.engine === 'logic'); return n ? n.project : null; };
/* the design entries of the ledger W that make the part partId (any wording of the same code makes the same part) */
export function designsOn(W, p, partId) {
  const piece = pieceOf(p); if (!W || !W.pieces || !piece || typeof partId !== 'string') return [];
  return (W.pieces[piece] || []).map(id => W.byId[id]).filter(e => e && e.ok && e.kind === 'design' && partIdOf(p, e.code) === partId);
}
/* where a design stands at Exact, read from the settled ledger W and never computed by a tool here. p, code: the design.
   { state, p, piece, part, lab, design, entry }:
     cannot   no tool outside the lab checks this job yet (a clock, or the core)
     unread   the description does not read, or is not right: the bench first
     checked  a tool outside the lab agreed with the lab on its function, and none disagreed (entry: the agreeing verdict)
     differs  a tool disagreed (entry: the latest disagreement), never hidden
     waiting  in the ledger as a design (design: its entry) with no verdict yet: the port has still to run on it
     open     not in the ledger: send it
   lab: the design is the lab's own answer to the job (the port checks it on every full run of CI, not through an entry) */
export function exactOf(W, p, code) {
  const piece = pieceOf(p);
  if (!checkable(p)) return { state: 'cannot', p, piece, part: null, lab: false, design: null, entry: null };
  const B = typeof code === 'string' && code.trim() ? build({ p, code }) : null;
  if (!B || B.errs.length || !B.ok) return { state: 'unread', p, piece, part: null, lab: false, design: null, entry: null };
  const part = designParts({ p, code: B.code }).design.id, lab = part === designOf(p).part.id;
  const R = realityOf(W, part), by = checkedBy(W, part), design = designsOn(W, p, part)[0] || null;
  const state = R.differ.length ? 'differs' : by ? 'checked' : design ? 'waiting' : 'open';
  return { state, p, piece, part, lab, design, entry: R.differ.length ? R.differ[R.differ.length - 1] : by };
}
/* the design entries the port has still to check: every design entry that stands, on a job it can check, whose part has no
   verdict yet, once a part (the first entry that made it), oldest first. [{ id, p, code, on }] */
export function pendingOf(W) {
  const seen = new Set(), out = [];
  for (const e of (W && W.entries) || []) {
    if (!e.ok || e.kind !== 'design') continue;
    const p = jobOfPiece(e.piece); if (!checkable(p)) continue;
    const on = partIdOf(p, e.code); if (!on || seen.has(on)) continue;
    seen.add(on);
    const R = realityOf(W, on); if (R.agree.length || R.differ.length) continue;
    out.push({ id: e.id, p, code: designOf(p, e.code).code, on });
  }
  return out;
}
