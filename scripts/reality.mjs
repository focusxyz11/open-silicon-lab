#!/usr/bin/env node
// The Reality Port, first step (#666, src/engines/reality.js, docs/SYSTEM.md 4b): a bench design checked by Yosys, the
// open synthesis program, run here as WebAssembly (@yowasp/yosys), and the difference brought back as data.
//
//   node scripts/reality.mjs <job> [--code <file>] [--write] [--date YYYY-MM-DD] [--by <name>] [--github <login>] [--ran <who>]
//     job       one of the bench's jobs with a truth table and no clock (half, full, vote, add2, seg, alu, select, parity)
//     --code    a description in the lab's language to check (the lab's own answer to the job when none is given)
//     --write   also write the ledger entry, community/ledger/<date>-reality-<job>.json (one entry per pull request:
//               scripts/ledger-guard.mjs); --by names the maker (Reality Port), --github the sender's account, --ran
//               who started the run (said in the entry's ai, which every entry made by a program must fill)
//
// Two checks, both Yosys's: after its own synthesis (synth), its count of cells (stat) against the lab's; and a proof
// (miter, then sat) that the synthesized design gives the job's truth table on every input, against a reference module
// written from the table alone. Prints the result, { tool, version, part, agrees, lab, outside, delta, ... }.
//
// Yosys is not a dependency of the lab: install it once, as Playwright is installed,
//   npm install --no-save @yowasp/yosys
// (about 80 MB; nothing is added to package.json). CI runs every checkable job on each full run (the job `reality port`
// in .github/workflows/ci.yml, since 2 December 2026, with Yosys pinned there) and fails when Yosys disagrees. The replay never runs Yosys again: an entry records what the tool
// said, and which version said it.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { verilogOf } from '../src/engines/verilog.js';
import { CHECKABLE, checkable, designOf, referenceOf, cellsOf, cellTypesOf, provedOf, compare } from '../src/engines/reality.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const job = process.argv[2];
if (!checkable(job)) { console.error('reality: name a job with a truth table and no clock: ' + CHECKABLE.join(', ')); process.exit(2); }
const codeFile = arg('--code'), code = codeFile ? readFileSync(codeFile, 'utf8') : null;

let Y;
try { Y = await import('@yowasp/yosys'); }
catch (e) { console.error('reality: Yosys is not installed. Install it once (not saved in package.json):\n  npm install --no-save @yowasp/yosys'); process.exit(1); }

const D = designOf(job, code), B = D.B;
if (B.errs.length) { console.error('reality: the description does not read: ' + B.errs.map(e => 'line ' + e.l + ' ' + e.k).join(', ')); process.exit(2); }
const V = verilogOf(B), name = job, ref = referenceOf(B.rows.map(r => ({ v: r.v, e: r.e })), B.ins, B.outs);
if (!V || !V.text || !ref) { console.error('reality: no Verilog for this design'); process.exit(2); }

/* one run of Yosys: its own text out, and whether it stopped with an error */
async function yosys(args, files) {
  let out = ''; const dec = new TextDecoder(), take = b => { if (b) out += dec.decode(b, { stream: true }); };
  try { const fs = await Y.runYosys(args, files, { stdout: take, stderr: take, fetchProgress: () => {} }); return { ok: true, out, files: fs || {} }; }
  catch (e) { if (e && 'code' in e) return { ok: false, out, files: e.files || {}, code: e.code }; throw e; }
}

/* one run, both checks (Yosys run as WebAssembly holds one synthesis a process, and stops in ABC when it prints its whole
   log, or when a check stops with an error, so it runs quiet, keeps what it says with tee, and its proof reports rather
   than stops: sat without -verify). The size: its own synthesis, to its generic gates, and its count
   (stat). The function: the synthesized design against the truth table, in a miter a SAT solver must prove never differs */
const P = await yosys(['-q', '-p', ['read_verilog design.v', 'synth -top ' + name, 'tee -q -o stat.txt stat', 'read_verilog reference.v',
  'miter -equiv -flatten -make_outputs ' + name + ' reference miter', 'hierarchy -top miter',
  'tee -o sat.txt sat -prove trigger 0 -show-inputs -show-outputs miter'].join('; ')], { 'design.v': V.text, 'reference.v': ref });
const statText = String(P.files['stat.txt'] || ''), outside = cellsOf(statText);
const satText = String(P.files['sat.txt'] || '') + '\n' + P.out, proved = provedOf(satText);
if (outside == null || proved == null) { console.error('reality: Yosys did not finish both checks:\n' + satText.slice(-2000)); process.exit(1); }

/* which version said it: Yosys's own word for itself (asked after the checks: a second run before synthesis stops it) */
const ver = await yosys(['-V'], {});
const version = (/Yosys\s+(\S+)/.exec(ver.out) || [])[1] || Y.version;
const lab = B.M.cells.length, labRight = !!B.ok;
const R = compare({ tool: 'yosys', version, part: job, labRight, outsideRight: proved, lab, outside });
const report = Object.assign({}, R, { on: D.part.id, labSays: labRight ? 'right' : 'wrong', yosysSays: proved ? 'right' : 'wrong', cells: { lab: B.M.cells.map(c => c.type), yosys: cellTypesOf(statText) }, package: '@yowasp/yosys ' + Y.version });
console.log(JSON.stringify(report, null, 2));

if (process.argv.includes('--write')) {
  const day = arg('--date', new Date().toISOString().slice(0, 10)), id = day + '-reality-' + job, file = join(ROOT, 'community/ledger', id + '.json');
  if (existsSync(file)) { console.error('reality: ' + id + ' is already in the ledger'); process.exit(1); }
  const entry = { kind: 'reality', on: D.part.id, part: job, code: D.code, tool: R.tool, version: R.version, agrees: R.agrees, lab: R.lab, outside: R.outside, delta: R.delta,
    by: arg('--by', 'Reality Port'), github: arg('--github', undefined), made: 'program',
    ai: ('Run by scripts/reality.mjs on Yosys (' + report.package + ')' + (arg('--ran') ? ', started by ' + arg('--ran') : '') + '. The numbers are what Yosys printed; no language model judged them.').slice(0, 300),
    words: (R.agrees && proved ? 'Yosys proved the design gives the truth table on every input, as the lab says.' : 'Yosys says the design is ' + report.yosysSays + '; the lab says it is ' + report.labSays + '.') + ' Cells after synthesis: Yosys ' + outside + ', the lab ' + lab + '.' };
  if (!entry.github) delete entry.github;
  writeFileSync(file, JSON.stringify(entry, null, 2) + '\n');
  console.error('reality: wrote community/ledger/' + id + '.json');
}
process.exit(R.agrees ? 0 : 3);
