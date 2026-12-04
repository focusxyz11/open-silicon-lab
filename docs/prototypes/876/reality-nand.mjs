// Run from the repository root: npm install --no-save @yowasp/yosys && node docs/prototypes/876/reality-nand.mjs
// A real Yosys run on one NAND gate, with the Reality Port's own helpers (src/engines/reality.js): synthesis and its cell
// count, then a SAT proof against a reference written from the truth table alone. For the registers prototype (#876).
import { referenceOf, cellsOf, cellTypesOf, provedOf } from '../../../src/engines/reality.js';
const Y = await import('@yowasp/yosys');
const design = 'module nand2(input a, input b, output y);\n  assign y = ~(a & b);\nendmodule\n';
const rows = [[0,0,1],[0,1,1],[1,0,1],[1,1,0]].map(([a,b,y]) => ({ v: { a, b }, e: { y } }));
const ref = referenceOf(rows, ['a','b'], ['y']);
async function yosys(args, files) { let out = ''; const dec = new TextDecoder(), take = b => { if (b) out += dec.decode(b, { stream: true }); };
  try { const fs = await Y.runYosys(args, files, { stdout: take, stderr: take, fetchProgress: () => {} }); return { ok: true, out, files: fs || {} }; }
  catch (e) { if (e && 'code' in e) return { ok: false, out, files: e.files || {} }; throw e; } }
const P = await yosys(['-q', '-p', ['read_verilog design.v', 'synth -top nand2', 'tee -q -o stat.txt stat', 'read_verilog reference.v',
  'miter -equiv -flatten -make_outputs nand2 reference miter', 'hierarchy -top miter', 'tee -o sat.txt sat -prove trigger 0 -show-inputs -show-outputs miter'].join('; ')], { 'design.v': design, 'reference.v': ref });
const stat = String(P.files['stat.txt'] || ''), sat = String(P.files['sat.txt'] || '') + '\n' + P.out;
const V = await yosys(['-V'], {});
console.log(JSON.stringify({ tool: 'yosys', version: (V.out.match(/Yosys\s+(\S+)/) || [])[1] || V.out.trim(), cells: cellsOf(stat), types: cellTypesOf(stat), proved: provedOf(sat), reference: ref }, null, 1));
