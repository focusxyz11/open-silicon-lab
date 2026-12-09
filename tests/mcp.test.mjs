// The open port (scripts/mcp.mjs over src/engines/api.js): an AI agent can connect, list the tools,
// read the plan, check a design, make a copy at the factory and propose a design, through the same
// checks people use. These tests talk to the server the way an agent does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import './ledger.setup.mjs';
import { readFileSync } from 'node:fs';
import { settled, settle, archAttempts, machineAttemptsAt, useLedger, tryEntry, draft, DEPTHS } from '../src/engines/ledger.js';
import { collect } from '../scripts/ledger.mjs';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';
import { machine, assemble, goalVerdict, formsOf } from '../src/engines/machine.js';
import { NEEDS as MACHINES, GOALS as MACHINE_GOALS, needOf as machineNeed } from '../src/data/blocks.js';
import * as API from '../src/engines/api.js';
import { seasonOf, VERSION } from '../src/engines/arch.js';
import { RUNGS } from '../src/data/path.js';
import { DEPTHS as LEVELS } from '../src/data/weave.js';
import { build, solutionOf } from '../src/engines/design.js';
import { timeDesign, chained, periodOf } from '../src/engines/timing.js';
import { rulesOf, maskSet } from '../src/engines/rules.js';
import { verilogOf } from '../src/engines/verilog.js';
import * as MB from '../src/engines/bits.js';
import { markOf } from '../src/engines/reality.js';
import { LABS, labFid } from '../src/data/fidelity.js';
import { designedOf } from '../src/engines/chiprecord.js';
import { CLOCK_MHZ, GHZ } from '../src/engines/api.js';
import * as TZ from '../src/engines/tiers.js';
import { CHOICES } from '../src/data/path.js';

const EN = readWords();
useTexts(EN, 'en');

function server() {
  const p = spawn(process.execPath, [new URL('../scripts/mcp.mjs', import.meta.url).pathname], { stdio: ['pipe', 'pipe', 'inherit'] });
  const waiting = new Map(); let n = 0;
  createInterface({ input: p.stdout }).on('line', l => { const m = JSON.parse(l); const w = waiting.get(m.id); if (w) { waiting.delete(m.id); w(m); } });
  const call = (method, params) => new Promise(res => { const id = ++n; waiting.set(id, res); p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n'); });
  return { call, tool: async (name, args) => (await call('tools/call', { name, arguments: args })).result, line: l => p.stdin.write(l + '\n'), stop: () => p.kill() };
}

test('an agent connects, lists the tools, reads the plan and takes a job', async () => {
  const S = server();
  try {
    const init = await S.call('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
    assert.equal(init.result.serverInfo.name, 'open-silicon-lab');
    assert.ok(init.result.capabilities.tools && init.result.instructions);
    const tools = (await S.call('tools/list', {})).result.tools.map(t => t.name);
    assert.deepEqual(tools, ['frontier', 'look', 'list_plan', 'get_job', 'check_design', 'at_factory', 'life_of', 'propose_design', 'list_ledger', 'propose_break', 'propose_try', 'propose_report', 'energy_budget', 'submit_attempt', 'block_front', 'submit_front', 'machine_plan', 'submit_machine', 'climb_plan', 'submit_climb', 'try_switch', 'propose_question', 'choose_design', 'grow_architecture', 'architecture_forks', 'propose_fork', 'propose_arrangement', 'propose_placement', 'architecture_field', 'submit_architecture', 'propose_gene', 'propose_purpose', 'what_if', 'part_lineage', 'check_timing', 'check_rules', 'get_verilog', 'moving_bits', 'package_tiers']);
    const plan = (await S.tool('list_plan', {})).structuredContent;
    assert.ok(plan.pieces.some(p => p.id === 'core' && p.engine === 'riscv'));
    const job = (await S.tool('get_job', { job: 'vote' })).structuredContent;
    assert.deepEqual(job.inputs, ['a', 'b', 'c']);
    assert.ok(job.language.includes('XOR'));
    assert.equal((await S.call('nope', {})).error.code, -32601);
  } finally { S.stop(); }
});

test('an agent checks a design, finds its bug, sees the factory spoil a copy, and proposes only what is right', async () => {
  const S = server();
  try {
    const wrong = (await S.tool('check_design', { job: 'vote', code: 'y = (a & b) | (a & c);' })).structuredContent;
    assert.equal(wrong.right, false); assert.ok(wrong.firstWrong);
    const right = (await S.tool('check_design', { job: 'vote', code: 'y = (a & b) | (b & c) | (a & c);' })).structuredContent;
    assert.equal(right.right, true); assert.ok(right.gates.transistors > 0 && right.layout.unrouted === 0);
    const fab = (await S.tool('at_factory', { job: 'vote', code: 'y = (a & b) | (b & c) | (a & c);', seed: 3 })).structuredContent;
    assert.ok(fab.wrongAnswers > 0 && fab.caughtAtTest === true);
    const perfect = (await S.tool('life_of', { job: 'vote', code: 'y = (a & b) | (b & c) | (a & c);', where: 'car' })).structuredContent;
    assert.equal(perfect.right, true); assert.equal(perfect.ships, false); assert.ok(perfect.failedByEnd.timing > 0.5);
    const careful = (await S.tool('life_of', { job: 'vote', code: 'y = (a & b) | (b & c) | (a & c);', where: 'car', choices: { margin: 6, grid: true, protect: 'logic', hot: true, burn: true } })).structuredContent;
    assert.equal(careful.ships, true); assert.ok(careful.soldMHz > 0);
    assert.ok((await S.tool('life_of', { job: 'vote', code: 'y = a;', where: 'moon' })).isError);
    const no = await S.tool('propose_design', { need: 'safety', code: 'y = (a & b) | (a & c);', kind: 'ai', ai: 'an agent wrote it' });
    assert.equal(no.isError, true);
    const noSay = (await S.tool('propose_design', { need: 'display', code: 'a = 1;', kind: 'ai' })).structuredContent;
    assert.equal(noSay.ok, false);
    const yes = (await S.tool('propose_design', { need: 'half', code: 'sum = a ^ b;\ncarry = a & b;', kind: 'ai', ai: 'Written by an agent through the open port, checked by the lab.' })).structuredContent;
    assert.equal(yes.ok, true); assert.match(yes.link, /\/new\/main\/community\/ledger\?filename=/); assert.match(yes.entry.path, /^community\/ledger\/\d{4}-\d\d-\d\d-design-[a-z0-9-]+\.json$/);
    assert.equal(JSON.parse(yes.entry.file).piece, 'half');
    /* the ledger: an agent reads what stands and what is open, breaks a design that passed its check with a case the
       check never tried, and cannot break one that is right, or with a case that does not fail it */
    const L = (await S.tool('list_ledger', {})).structuredContent, AGENT = '2026-11-12-design-studio-agent-counter';
    assert.ok(L.entries.length >= 4 && L.note);
    /* the agent's counter has been broken (#1080): it shows broken, and the same case cannot break it twice */
    const counter = L.entries.find(e => e.id === AGENT);
    assert.equal(counter.state, 'broken'); assert.ok(counter.brokenBy);
    assert.ok(!L.open.some(o => o.do === 'break' && o.design === AGENT));
    const again = (await S.tool('propose_break', { design: AGENT, case: [{ en: 1 }, { en: 1 }, { en: 1 }, { en: 0 }, { en: 0 }], kind: 'ai', ai: 'An agent tried the known case again.' })).structuredContent;
    assert.equal(again.ok, false);
    /* the lab's own counter holds: a case that does not fail it is no break */
    const target = L.open.find(o => o.do === 'break');
    if (target) {
      const miss = (await S.tool('propose_break', { design: target.design, case: [{ en: 1 }, { en: 0 }], kind: 'ai', ai: 'an agent tried a case' })).structuredContent;
      assert.equal(miss.ok, false);
    }
    const q = (await S.tool('propose_question', { at: 'check', under: 'fail.check', question: 'If a case can break a design that passed, who decides how many cases are enough?', noticed: 'The counter passed thirteen ticks and failed on the fourteenth kind.', kind: 'ai', ai: 'asked by an agent' })).structuredContent;
    assert.equal(q.ok, true);
    assert.equal((await S.tool('propose_question', { at: 'check', question: 'Not a question', kind: 'person' })).structuredContent.ok, false);
    /* an agent can break the lab itself too: a report at a place, by its address, labelled as an agent's */
    const r = (await S.tool('propose_report', { at: '#/line/print', say: 'confusing', words: 'The step names the machine only after it has finished printing.', kind: 'ai', ai: 'an agent playing the line' })).structuredContent;
    assert.equal(r.ok, true); assert.match(r.entry.id, /-report-/); assert.match(r.link, /new\/main\/community\/ledger/);
    assert.equal((await S.tool('propose_report', { at: 'https://example.com', say: 'wrong', words: 'Somewhere outside the lab entirely.', kind: 'ai', ai: 'x' })).structuredContent.ok, false);
    const core = (await S.tool('check_design', { job: 'core', code: 'li a0, 42', slice: 'bb = b ^ sub;\np = a ^ bb;\ns = p ^ cin;\ncout = (a & bb) | (cin & p);\ny = (~op1 & ~op0 & (a & b)) | (~op1 & op0 & (a | b)) | (op1 & ~op0 & (a ^ b)) | (op1 & op0 & s);' })).structuredContent;
    assert.equal(core.right, true); assert.equal(core.result, 42);
  } finally { S.stop(); }
});

test('an agent reads the energy budget, pulls a lever, and submits an attempt the engine scores', async () => {
  const S = server();
  try {
    const B = (await S.tool('energy_budget', {})).structuredContent;
    assert.equal(B.ok, true); assert.equal(B.levels.length, 8); assert.equal(B.mostAt, 'board'); assert.equal(B.mostIs, 'moving');
    assert.ok(B.levers.some(l => l.id === 'cim' && l.level === 'block' && l.labName) && B.total.timesTheFloor > 1 && B.note);
    const L = (await S.tool('energy_budget', { plan: { batch: 64, precision: 'fp8' } })).structuredContent;
    assert.ok(L.total.joules < B.total.joules);
    assert.equal((await S.tool('energy_budget', { plan: { clock: 99 } })).structuredContent.ok, false);
    const open = (await S.tool('list_ledger', {})).structuredContent.open.find(o => o.do === 'attempt a puzzle');
    assert.ok(open && open.tools.includes('submit_attempt'));
    const yes = (await S.tool('submit_attempt', { plan: { batch: 256, precision: 'fp4', home: 'sram' }, kind: 'ai', ai: 'An agent read the budget and chose the plan.' })).structuredContent;
    assert.equal(yes.ok, true); assert.match(yes.entry.path, /-try-[a-z0-9-]+\.json$/); assert.ok(yes.joules > 0 && yes.facts.joules > 0);
    assert.equal(JSON.parse(yes.entry.file).puzzle, 'energy');
    assert.equal((await S.tool('submit_attempt', { plan: { batch: 256 }, kind: 'ai' })).structuredContent.ok, false, 'say how AI was used');
    assert.equal((await S.tool('submit_attempt', { plan: { home: 'cloud' }, kind: 'person' })).structuredContent.ok, false);
  } finally { S.stop(); }
});

test('an agent reads the block\'s front and submits a point the model places, checked by the ledger (#326)', async () => {
  const S = server();
  try {
    const F = (await S.tool('block_front', { plan: { p: 0.3, n: 0.7 } })).structuredContent;
    assert.equal(F.front, 'eff.geo'); assert.ok(F.today.length >= 5 && F.allMovedIn.length === F.today.length && F.question && F.note);
    assert.ok(F.attempts.length >= 4 && F.attempts.every(a => a.blockJoulesPerAnswer > 0 && ['front', 'beaten'].includes(a.state)));
    assert.ok(F.yours.blockJoulesPerAnswer < F.today[0].blockJoulesPerAnswer, 'moving memory in cuts the block\'s energy');
    const yes = (await S.tool('submit_front', { plan: { p: 0.3, n: 0.7 }, kind: 'ai', ai: 'An agent read the front and chose the point.' })).structuredContent;
    assert.equal(yes.ok, true); assert.equal(JSON.parse(yes.entry.file).front, 'eff.geo'); assert.ok(yes.placed.hottestPatch > 0);
    assert.equal((await S.tool('submit_front', { plan: { p: 0, n: 0 }, kind: 'person' })).structuredContent.ok, false, 'a point kept already');
    assert.equal((await S.tool('submit_front', { plan: { p: 0.25, n: 0 }, kind: 'person' })).structuredContent.ok, false, 'tenths only');
  } finally { S.stop(); }
});

test('an agent reads a thousand designs that pass and the people around the need, and prepares its choice with a reason', async () => {
  const S = server();
  try {
    const A = (await S.tool('choose_design', {})).structuredContent;
    assert.equal(A.need, 'phone'); assert.equal(A.designs.length, 1000); assert.equal(A.columns.length, A.designs[0].length);
    assert.deepEqual(A.people.map(p => p.id), ['user', 'repair', 'payer', 'planet', 'never']);
    assert.ok(A.choicesNoCheckScores.length === 4 && A.limits.power.value === 6 && A.note && A.how);
    /* people's choices and agents' come back apart, read from the ledger alone */
    assert.ok(Array.isArray(A.chosen.people) && Array.isArray(A.chosen.agents));
    const no = (await S.tool('choose_design', { pick: 'd0001', reason: 'short', kind: 'ai', ai: 'an agent chose' })).structuredContent;
    assert.equal(no.ok, false);
    const both = (await S.tool('choose_design', { pick: 'd0001', reason: 'A reason long enough to keep', kind: 'both', ai: 'together' })).structuredContent;
    assert.equal(both.ok, false);
    const yes = (await S.tool('choose_design', { pick: 'd0042', reason: 'It never sends what you say to a data centre', author: 'An agent', kind: 'ai', ai: 'Chosen by an AI agent through the open port.' })).structuredContent;
    assert.equal(yes.ok, true, yes.reason); assert.match(yes.entry.id, /-try-/);
    const f = JSON.parse(yes.entry.file); assert.equal(f.choice, 'phone'); assert.equal(f.pick, 'd0042'); assert.equal(f.made, 'ai'); assert.equal(f.words, 'It never sends what you say to a data centre');
    assert.match(yes.link, /new\/main\/community\/ledger/); assert.equal(yes.picked.id, 'd0042');
  } finally { S.stop(); }
});

/* Grow an architecture through the port (#410): score a recipe and a history, ask the agents' forks, take one, and
   submit the attempt; the ledger grows it again and refuses a claimed win it does not reach */
test('an agent grows an architecture through the port: scores a history, takes a fork, and submits only a win the replay reaches', async () => {
  const S = server();
  try {
    const G0 = (await S.tool('grow_architecture', { start: { where: 'near', carrier: 'spikes', told: 'events', shape: 'grid' } })).structuredContent;
    assert.equal(G0.recipe.key, 'near/spikes/events/grid'); assert.equal(G0.year, 0); assert.ok(G0.built && G0.how && G0.note);
    assert.equal(G0.needs.length, 6); assert.ok(G0.needs.every(n => typeof n.now === 'number' && n.name));
    /* the ledger's attempts of the current season, people's and agents' apart, and the first to win each need in it: a
       closed season's attempts are its history (#480), so the port counts exactly the settled ledger's current season */
    const L = archAttempts(settled());
    assert.ok(Number.isInteger(G0.ledger.people) && Number.isInteger(G0.ledger.agents) && Object.keys(G0.ledger.firstToWin).length === 6);
    assert.equal(G0.ledger.people, L.people.length); assert.equal(G0.ledger.agents, L.agents.length);
    assert.ok(L.all.every(e => seasonOf(e) === VERSION), 'the current season\'s attempts only');
    assert.deepEqual(Object.entries(G0.ledger.firstToWin).filter(([, v]) => v).map(([n]) => n).sort(), Object.keys(L.first).sort());
    assert.equal((await S.tool('architecture_forks', { start: G0.recipe.key, years: [] })).structuredContent.forks.length, 0, 'the agents wait for the first year');
    let h = { start: G0.recipe.key, years: [['people'], ['people'], ['people']], changes: [] };
    const F = (await S.tool('architecture_forks', h)).structuredContent;
    assert.equal(F.year, 3); assert.ok(F.forks.length >= 1 && F.forks.every(f => f.name && f.then.changes.length === 1 && f.then.changes[0].at === 3));
    h = F.forks[0].then;
    /* grow on by the engine's suggestion until the recipe wins a need */
    let G = null;
    for (let i = 0; i < 25; i++) { G = (await S.tool('grow_architecture', h)).structuredContent; if (G.wins.length) break; h = Object.assign({}, h, { years: h.years.concat([G.suggest.dirs]) }); }
    assert.ok(G.wins.length >= 1, 'the forked recipe wins a need'); assert.deepEqual(G.history.wins, G.wins);
    const lie = (await S.tool('submit_architecture', { ...h, wins: ['any'], author: 'An agent', kind: 'ai', ai: 'Grown by an AI agent through the open port.' })).structuredContent;
    assert.equal(lie.ok, false, 'a win the replay does not reach'); assert.ok(lie.reason.length > 10);
    const yes = (await S.tool('submit_architecture', { ...h, author: 'An agent', kind: 'ai', ai: 'Grown by an AI agent through the open port.', words: 'A fork of the neuromorphic chip.' })).structuredContent;
    assert.equal(yes.ok, true, yes.reason); assert.match(yes.entry.id, /-try-/); assert.deepEqual(yes.reached, G.wins);
    const f = JSON.parse(yes.entry.file); assert.equal(f.made, 'ai'); assert.deepEqual(f.arch.wins, G.wins); assert.equal(f.arch.changes[0].gene, F.forks[0].gene);
    assert.ok((await S.tool('submit_architecture', { start: 'far/charge/magic/few', years: [['people']], kind: 'person' })).isError, 'a recipe the engine does not have');
    /* the field of every attempt, read from the ledger alone (#448): every niche with its champion and its untried recipes,
       every attempt with its credit; the agent chooses where to sweep, and its attempt comes back as an entry */
    const Fd = (await S.tool('architecture_field', {})).structuredContent;
    assert.equal(Fd.niches.length, 6 * 4);
    assert.ok(Fd.niches.some(n => n.champion && n.champion.built), 'champions held by built recipes');
    assert.ok(Fd.niches.every(n => !n.champion || n.champion.built || L.all.some(e => e.id === n.champion.id)), 'and by the current season\'s attempts, never a closed season\'s');
    assert.ok(Fd.niches.every(n => Number.isInteger(n.untried) && n.untried >= 0) && Fd.niches.some(n => n.untried > 0));
    assert.ok(Fd.attempts.every(a => a.id && a.recipe && typeof a.firstToTry === 'boolean' && ['people', 'agents'].includes(a.group)));
    assert.deepEqual(Fd.attempts.map(a => a.id), L.all.map(e => e.id), 'every scored attempt of the current season, and only those');
    assert.equal(Fd.attempts.filter(a => a.firstToTry).length, L.all.filter(e => e.firstTry).length, 'the first attempt at an untried recipe is credited');
    /* a closed season's champions stay as history, people's and agents' alike: season 1's two examples hold niches */
    const ex = L.past.filter(e => seasonOf(e) === 1 && e.state === 'first');
    assert.ok(ex.length >= 2 && ex.every(e => Fd.pastChampions.some(c => c.season === 1 && c.id === e.id && c.by === e.by)), 'season 1\'s examples are its champions');
    /* the open genome (#452): a complete proposal comes back as an entry marked a guess; one that is not says what the contract asks */
    const G1 = (await S.tool('propose_gene', { gene: 'shape', option: 'ring', name: 'A ring', what: 'Units joined in a ring, each passing its result to the next.', effect: { energy: 1.2 }, carry: { units: [4, 16, 64] }, author: 'An agent', kind: 'ai', ai: 'Proposed by an AI agent through the open port.' })).structuredContent;
    assert.ok(G1.ok && /-gene-/.test(G1.entry.id) && G1.entry.file.includes('"carry"') && /guess/.test(G1.status), JSON.stringify(G1));
    const G2 = (await S.tool('propose_gene', { gene: 'shape', option: 'ring', name: 'A ring', what: 'Units joined in a ring, each passing its result to the next.', effect: { energy: 1.2 }, carry: {}, kind: 'person' })).structuredContent;
    assert.ok(G2.ok === false && G2.how && G2.genes.find(g => g.gene === 'shape').contract.units, 'an incomplete proposal is refused with the contract');
    /* purposes (#481): one just past what any recipe does comes back as an entry; one too easy is refused with the reason
       in words a proposer can act on, and today's needs as examples of the form; the field lists the purposes and the
       season */
    const P1 = (await S.tool('propose_purpose', { purpose: 'glacier', name: 'A glacier logger', what: 'A logger frozen into the ice for twenty years, reading exactly and never repaired.', w: { rugged: 1, energy: 0.5 }, must: { rugged: 2, exact: 0.9 }, author: 'An agent', kind: 'ai', ai: 'Proposed by an AI agent through the open port.' })).structuredContent;
    assert.ok(P1.ok && /-purpose-/.test(P1.entry.id) && P1.entry.file.includes('"season"'), JSON.stringify(P1));
    const P2 = (await S.tool('propose_purpose', { purpose: 'easy', name: 'Anything cheap', what: 'Any job at all, as long as it spends little energy.', w: { energy: 2 }, kind: 'person' })).structuredContent;
    assert.ok(P2.ok === false && /easy/i.test(P2.reason) && P2.how && P2.needs.length === 6, JSON.stringify(P2));
    assert.ok(Array.isArray(Fd.purposes) && Fd.purposes.some(p => p.purpose === 'deep-sea') && Fd.season >= 1 && Fd.scoredPerAuthorPerDay >= 1 && Array.isArray(Fd.pastChampions));
    assert.ok((await S.tool('grow_architecture', { start: 'in/charge/graph/stack', years: [['luck']] })).isError, 'a direction the engine does not have');
  } finally { S.stop(); }
});

/* the front door (#372): what an agent sends is refused with a reason, never thrown on, and the port keeps serving */
test('an agent that sends a bad entry or a bad message gets a refusal, and the port stays up', async () => {
  const S = server();
  try {
    /* messages that are not requests: answered or ignored, never the end of the port */
    for (const l of ['null', '5', '"x"', '[null, 7]', '{"method": 5}', '{"jsonrpc":"2.0","id":99,"method":"tools/call","params":"x"}']) S.line(l);
    assert.deepEqual((await S.call('ping', {})).result, {}, 'the port still answers');
    const refused = async (name, args, why) => { const r = await S.tool(name, args); assert.equal(r.isError, true, why); assert.equal(r.structuredContent.ok, false, why); assert.ok(typeof r.structuredContent.reason === 'string' && r.structuredContent.reason.length > 5, why + ': a reason in words'); };
    const ask = { at: 'chip', question: 'What would a chip look like if it were designed for one model only?', kind: 'ai', ai: 'asked by an agent' };
    await refused('propose_question', { ...ask, under: ['think.chip'] }, 'under as a list');
    await refused('propose_question', { ...ask, at: 'constructor', about: 'toString' }, 'names every object has');
    for (const need of ['constructor', 'toString', '__proto__', ['phone']]) await refused('choose_design', { need }, 'the need ' + need);
    await refused('submit_attempt', { plan: { batch: 1.4 }, kind: 'ai', ai: 'an agent' }, 'a batch that is not whole');
    await refused('propose_break', { design: 'constructor', case: [{ en: 1 }], kind: 'ai', ai: 'an agent' }, 'a break of constructor');
    await refused('propose_try', { design: '__proto__', cases: [[{ en: 1 }]], kind: 'ai', ai: 'an agent' }, 'a try of __proto__');
    await refused('propose_report', { at: { toString: 1 }, say: 'wrong', words: 'words long enough here', kind: 'ai', ai: 'an agent' }, 'a place that is no string');
    await refused('propose_question', { ...ask, ai: { toString: 1 } }, 'how AI was used, not in words');
    assert.ok((await S.tool('look', { at: { toString: 1 } })).isError, 'a place to look at that is no string');
    assert.ok((await S.tool('get_job', { job: { toString: 1 } })).structuredContent.error);
  } finally { S.stop(); }
});

/* lineage (#665): an agent reads the parts of a chip, each with its id, and walks a part down and up; read-only */
test('an agent reads a part\'s lineage: your switch, your design and the chip made of them, by their ids', async () => {
  const S = server();
  try {
    const mine = (await S.tool('part_lineage', { fine: { mat: 'gan' }, design: { p: 'core' } })).structuredContent;
    assert.equal(mine.ok, true); assert.equal(mine.asked, mine.parts.chip.id, 'left out, the chip\'s own');
    assert.equal(mine.parts.switch.of.sw, 'gan/fin/therm'); assert.equal(mine.parts.design.kind, 'core');
    assert.deepEqual(new Set(mine.lineage.map(p => p.id)), new Set(['switch', 'design', 'slice', 'program'].map(k => mine.parts[k].id)), 'down to the switch and the slice');
    const sw = (await S.tool('part_lineage', { id: mine.parts.switch.id, fine: { mat: 'gan' }, design: { p: 'core' } })).structuredContent;
    assert.deepEqual(sw.lineage, []); assert.ok(sw.users.some(p => p.id === mine.parts.chip.id), 'the chip is made of the switch');
    assert.equal(sw.isPart, true);
    const none = await S.tool('part_lineage', { id: 'p-000000000000' });
    assert.equal(none.isError, true); assert.ok(none.structuredContent.reason.length > 10);
    /* a design of the ledger is a part too: the same text, the same id as the bench's */
    const L = (await S.tool('list_ledger', {})).structuredContent, d = L.entries.find(e => e.kind === 'design' && e.piece === 'half');
    if (d) { const r = (await S.tool('part_lineage', { id: d.id, design: { p: 'half', code: d.code } })).structuredContent; assert.equal(r.ok, true); assert.equal(r.part.id, r.parts.design.id); }
  } finally { S.stop(); }
});

/* a question at the mind (#675): the port lists every depth the ledger accepts, every level of the lab and every rung of
   the stack, and the two lists are one; an agent can look at the mind and ask there */
test('an agent can ask a question at the mind: the port lists every rung, the same depths the ledger accepts', async () => {
  const S = server();
  try {
    const tools = (await S.call('tools/list', {})).result.tools, ask = tools.find(x => x.name === 'propose_question');
    assert.deepEqual(ask.inputSchema.properties.at.enum, [...DEPTHS], 'the port lists exactly the depths the ledger accepts');
    assert.ok(RUNGS.every(r => ask.inputSchema.properties.at.enum.includes(r)), 'every rung of the stack, atom to mind');
    assert.ok(Object.keys(LEVELS).every(l => ask.inputSchema.properties.at.enum.includes(l)), 'and every level of the lab');
    const L = (await S.tool('look', { at: 'mind' })).structuredContent;
    assert.equal(L.rung, 'mind'); assert.equal(L.in, 'machine'); assert.equal(L.out, null); assert.ok(L.what && Array.isArray(L.asked));
    assert.equal((await S.tool('look', { at: 'machine' })).structuredContent.out, 'mind');
    const q = (await S.tool('propose_question', { at: 'mind', question: 'If a smaller network gives nearly the same answers, what was the rest of it for?', noticed: 'Fewer bits a weight barely moved how often it is right.', kind: 'ai', ai: 'asked by an agent through the open port' })).structuredContent;
    assert.equal(q.ok, true, q.reason); assert.equal(JSON.parse(q.entry.file).at, 'mind');
    assert.equal((await S.tool('propose_question', { at: 'machine', question: 'How many units can share one memory before they wait on it more than they compute?', kind: 'person' })).structuredContent.ok, true);
    assert.equal((await S.tool('propose_question', { at: 'soul', question: 'Is there a rung above the mind that nobody has drawn yet?', kind: 'person' })).structuredContent.ok, false);
  } finally { S.stop(); }
});

/* the studio's engines and moving bits through the port (#677): each answers exactly what the engine answers called
   directly, the way the lab calls it, with the lab's mark of how true it is */
test('an agent times a design, checks its rules and masks, reads its Verilog and moves bits: the engines\' own answers, with their marks', async () => {
  const S = server();
  try {
    const J = x => JSON.parse(JSON.stringify(x));
    /* the port's clocks are the lab's: the studio card's and the chef's */
    assert.equal(+/const CLOCK_MHZ = (\d+)/.exec(readFileSync(new URL('../src/v2/studio-look.js', import.meta.url), 'utf8'))[1], CLOCK_MHZ);
    assert.equal(+/GHZ = (\d+)/.exec(readFileSync(new URL('../src/v2/labs/bits.js', import.meta.url), 'utf8'))[1], GHZ);
    const full = solutionOf('full'), B = build({ p: 'full', code: full });
    const T = (await S.tool('check_timing', { job: 'full', code: full })).structuredContent;
    assert.equal(T.ok, true); assert.equal(T.clockMHz, CLOCK_MHZ);
    assert.deepEqual(T.timing, J(timeDesign(B, periodOf(CLOCK_MHZ))));
    assert.deepEqual(T.row, J(chained(B, 32, 'cin', 'cout', periodOf(CLOCK_MHZ))), 'the carry copied in a row, as the card shows it');
    assert.deepEqual(T.fidelity, { f: 'computed', by: 'timing' });
    const T3 = (await S.tool('check_timing', { job: 'full', code: full, mhz: 2000, node: '3' })).structuredContent;
    assert.deepEqual(T3.timing, J(timeDesign(B, periodOf(2000), '3')));
    const core = (await S.tool('check_timing', { job: 'core', code: 'li a0, 42' })).structuredContent;
    assert.equal(core.timing.copies, 32); assert.equal(core.row, null);
    assert.ok((await S.tool('check_timing', { job: 'full', code: full, mhz: -1 })).isError, 'a clock below nothing');
    assert.ok((await S.tool('check_timing', { job: 'full', code: full, node: 'constructor' })).isError, 'a process that is no process');
    const vote = 'y = (a & b) | (b & c) | (a & c);', V0 = build({ p: 'vote', code: vote });
    const R = (await S.tool('check_rules', { job: 'vote', code: vote })).structuredContent;
    assert.equal(R.ok, true); assert.deepEqual(R.rules, J(rulesOf(V0))); assert.deepEqual(R.masks, J(maskSet(V0)));
    assert.equal(R.allKept, R.rules.every(r => r.ok)); assert.ok(R.rules.every(r => R.ruleNames[r.id]) && R.masks.groups.every(g => R.maskGroups[g.id]));
    assert.deepEqual(R.fidelity, designedOf(undefined, { p: 'vote', code: vote }).fid.rules, 'marked as the chip record marks the rules');
    const V = (await S.tool('get_verilog', { job: 'full', code: full })).structuredContent;
    assert.equal(V.ok, true); assert.equal(V.verilog, verilogOf(B).text); assert.equal(V.lines, verilogOf(B).lines);
    assert.deepEqual(V.fidelity, markOf(settled(), 'full', LABS.full).rec, 'the lab\'s full adder carries the mark the bench gives it: checked from outside when Yosys agreed');
    assert.ok(V.part && V.outside.agree.every(e => e.tool && typeof e.agrees === 'boolean'));
    const mine = (await S.tool('get_verilog', { job: 'full', code: 'sum = a ^ b ^ cin;\ncout = (a & b) | (cin & (a ^ b));' })).structuredContent;
    assert.deepEqual(mine.fidelity, { f: 'computed', by: 'design' }, 'another description is not lifted by a check of the lab\'s');
    assert.match((await S.tool('get_verilog', { job: 'core', code: 'li a0, 42' })).structuredContent.verilog, /^module alu_slice/);
    const bad = await S.tool('get_verilog', { job: 'vote', code: 'y = (a &' });
    assert.equal(bad.isError, true); assert.ok(bad.structuredContent.errors.length && bad.structuredContent.reason);
    assert.ok((await S.tool('check_rules', { job: { toString: 1 }, code: vote })).isError, 'a job that is no string');
    const plan = { wider: 4, shelf: 0.25 }, M = (await S.tool('moving_bits', { level: 'chip', plan, trip: 'stacked' })).structuredContent;
    assert.equal(M.ok, true); assert.deepEqual(M.kitchen, J(MB.kitchen('chip', plan))); assert.deepEqual(M.hint, J(MB.hint('chip', plan)));
    assert.deepEqual(M.trip, J(MB.trip('stacked', GHZ))); assert.deepEqual(M.fidelity, labFid({ id: 'chef' }));
    assert.deepEqual(M.attempts.map(a => a.id), settled().chef.chip || [], 'the attempts the ledger keeps at that level');
    assert.equal(M.levels.length, MB.LEVEL_IDS.length); assert.equal(M.levers.length, 6);
    const M0 = (await S.tool('moving_bits', {})).structuredContent;
    assert.equal(M0.level, 'wire'); assert.deepEqual(M0.trip, J(MB.trip('board', GHZ)));
    for (const a of [{ level: 'constructor' }, { plan: { wider: 3 } }, { plan: 'all' }, { trip: 'constructor' }, { ghz: 0 }]) assert.ok((await S.tool('moving_bits', a)).isError, JSON.stringify(a));
  } finally { S.stop(); }
});

/* machines from shared blocks through the port (#927): an agent reads a need, scores a plan and gets the machine engine's
   own verdict, the goals both ways and the agent's front, then submits a plan the ledger replays as kept. Every plan
   here comes from the engine's own agent (assemble), never a figure pinned, so a change to the scores moves nothing */
const sig4 = x => (Number.isFinite(x) ? +x.toPrecision(4) : null);
test('an agent scores a machine\'s plan: the engine\'s own verdict, the goals both ways, its front and the attempts kept', async () => {
  const S = server();
  try {
    const W = settled(), A = assemble('hearing'), plan = A.picks[0].plan, M = machine('hearing', plan), N = machineNeed('hearing');
    const P = (await S.tool('machine_plan', { need: 'hearing', plan })).structuredContent;
    assert.equal(P.ok, true); assert.equal(P.need, 'hearing'); assert.ok(P.name && P.why && P.how && P.note);
    assert.deepEqual(P.parts.map(p => p.id), N.parts.map(p => p.id));
    P.parts.forEach((p, i) => { assert.deepEqual(p.forms.map(f => f.form), formsOf(N.parts[i].block)); assert.equal(p.mustChange, N.change.includes(p.id)); assert.ok(p.forms.every(f => f.name)); });
    assert.deepEqual(P.wires.map(w => [w.from, w.to]), N.wires);
    assert.deepEqual(P.yours.plan, M.plan); assert.equal(P.yours.ok, M.ok);
    assert.equal(P.yours.score.rankedBy, 'high'); assert.equal(P.yours.score.energy.high, sig4(M.score.high)); assert.equal(P.yours.score.energy.low, sig4(M.score.low));
    assert.equal(P.yours.score.changes, M.score.changes); assert.equal(P.yours.score.exact, M.score.exact); assert.equal(P.yours.score.days.high, sig4(M.score.daysHigh));
    assert.deepEqual(P.goals.map(g => g.goal), MACHINE_GOALS.hearing.map(g => g.id));
    P.goals.forEach((g, i) => { const V = goalVerdict('hearing', plan, MACHINE_GOALS.hearing[i]); assert.equal(g.won, V.won); assert.equal(!!g.holdsItBack, !!V.binding);
      assert.deepEqual(g.figures.map(f => [f.figure, f.change]), V.figures.map(f => [f.id, f.change])); assert.ok(!g.holdsItBack || g.holdsItBack.says.length > 5); });
    assert.deepEqual(P.agent.picks.map(x => x.plan), JSON.parse(JSON.stringify(A.picks.map(x => x.plan))), 'the agent\'s own front'); assert.equal(P.agent.pass, A.valid);
    const kept = machineAttemptsAt(W, 'hearing');
    assert.deepEqual(P.attempts.map(a => a.id).sort(), kept.map(e => e.id).sort(), 'every attempt the ledger keeps');
    assert.equal(P.attempts[0].id, W.bestMachine.hearing, 'the best first'); assert.ok(P.attempts[0].best);
    /* counting the guesses ranks by the energy if they hold; a plan the engine says breaks the grammar says where */
    assert.equal((await S.tool('machine_plan', { need: 'hearing', plan, guesses: true })).structuredContent.yours.score.rankedBy, 'low');
    const broken = (await S.tool('machine_plan', { need: 'hearing', plan: { mic: 'software' } })).structuredContent;
    assert.equal(broken.yours.ok, false); assert.equal(broken.yours.grammar.breaks[0].rule, 'form'); assert.ok(broken.yours.grammar.breaks[0].says);
    assert.ok((await S.tool('machine_plan', { need: 'moon' })).isError, 'a need the lab does not have');
    const wings = await S.tool('machine_plan', { need: 'hearing', plan: { wings: 'circuit' } });
    assert.ok(wings.isError, 'a part the need does not have'); assert.equal(wings.structuredContent.reason, EN['ledger.no.machinePlan']);
    /* the schema lists the needs the engine has */
    const tool = (await S.call('tools/list', {})).result.tools.find(x => x.name === 'submit_machine');
    assert.deepEqual(tool.inputSchema.properties.need.enum, MACHINES.map(n => n.id)); assert.deepEqual(tool.inputSchema.required, ['need', 'plan', 'kind']);
  } finally { S.stop(); }
});

test('an agent submits a machine: a plan the agent assembles is kept on replay, the same one again is not new, and refusals are the ledger\'s', async () => {
  const S = server();
  try {
    const before = settled().machines.hearing.slice(), ai = 'An agent assembled it through the open port.';
    /* the agent's picks, best first: the first that nobody has kept yet */
    let yes = null;
    for (const p of assemble('hearing', 8).picks) {
      const r = (await S.tool('submit_machine', { need: 'hearing', plan: p.plan, author: 'Port Test', kind: 'ai', ai, words: 'A pick of the agent.' })).structuredContent;
      if (r.ok) { yes = r; break; }
      assert.equal(r.reason, EN['ledger.no.same'], 'a pick is refused only when it is kept already');
    }
    assert.ok(yes, 'some pick of the agent is new'); assert.match(yes.entry.path, /-try-[a-z0-9-]+\.json$/); assert.match(yes.link, /new\/main\/community\/ledger/);
    const f = JSON.parse(yes.entry.file); assert.equal(f.machine, 'hearing'); assert.equal(f.made, 'ai'); assert.equal(f.ai, ai);
    const M = machine('hearing', f.plan);
    assert.equal(yes.facts.energy, M.score.high); assert.equal(yes.yours.ok, true);
    /* replayed with the ledger: kept, the four kept before unchanged, scored by the engine */
    const entry = Object.assign({ id: yes.entry.id }, f), W = settle(collect().concat([entry]));
    assert.equal(W.machines.hearing.length, before.length + 1); assert.ok(before.every(id => W.byId[id].ok && W.machines.hearing.includes(id)));
    assert.equal(W.byId[entry.id].facts.energy, M.score.high); assert.ok(['front', 'beaten'].includes(W.byId[entry.id].state));
    /* once it is in the ledger, the same plan is not new */
    useLedger(collect().concat([entry]));
    try { assert.equal(API.submitMachine({ need: 'hearing', plan: f.plan, kind: 'person' }).reason, EN['ledger.no.same']); }
    finally { useLedger(collect()); }
    /* refusals: a plan that breaks the grammar (with where), a need that does not exist, AI work that does not say how */
    const bad = await S.tool('submit_machine', { need: 'hearing', plan: { mic: 'software' }, kind: 'ai', ai });
    assert.equal(bad.isError, true); assert.equal(bad.structuredContent.reason, EN['ledger.no.machineFails']); assert.equal(bad.structuredContent.yours.grammar.breaks[0].rule, 'form');
    const none = await S.tool('submit_machine', { need: 'moon', plan: {}, kind: 'ai', ai });
    assert.equal(none.isError, true); assert.equal(none.structuredContent.reason, EN['ledger.no.machine']);
    assert.equal((await S.tool('submit_machine', { need: 'hearing', plan: f.plan, kind: 'ai' })).structuredContent.reason, EN['api.sayAI']);
    for (const need of ['constructor', '__proto__', ['hearing']]) assert.equal((await S.tool('submit_machine', { need, plan: {}, kind: 'person' })).isError, true, 'the need ' + need);
    /* a plan not in its form: the port reads the ledger's own check and refuses in the ledger's word (#943) */
    for (const plan of [{ wings: 'circuit' }, { filter: 5 }, ['circuit'], null]) {
      const port = await S.tool('submit_machine', { need: 'hearing', plan, kind: 'person' });
      assert.equal(port.isError, true); assert.equal(port.structuredContent.reason, EN['ledger.no.machinePlan'], JSON.stringify(plan));
      assert.equal(tryEntry(draft({ kind: 'try', machine: 'hearing', plan, by: 'Port Test', made: 'person' }, 'port test')).reason, 'machinePlan');
    }
  } finally { S.stop(); }
});

test('the frontier lists the four machines\' needs, each held while an attempt kept stands, and list_ledger\'s open list names them too', async () => {
  const S = server();
  try {
    const W = settled(), F = (await S.tool('frontier', { kind: 'machine' })).structuredContent;
    assert.deepEqual(F.edges.map(e => e.where).sort(), MACHINES.map(n => n.id).sort());
    F.edges.forEach(e => { assert.equal(e.tool, 'submit_machine'); assert.deepEqual(e.args, { need: e.where }); assert.ok(e.why.length > 10);
      assert.equal(e.state, W.bestMachine[e.where] ? 'holding' : machineAttemptsAt(W, e.where).length ? 'tried' : 'untried'); });
    /* list_ledger's open list (#943): the same four needs, their state and tools, with the frontier's words */
    const open = (await S.tool('list_ledger', {})).structuredContent.open.filter(o => o.do === 'build a machine');
    assert.deepEqual(open.map(o => o.machine), MACHINES.map(n => n.id));
    open.forEach(o => { const e = F.edges.find(x => x.where === o.machine); assert.equal(o.state, e.state); assert.equal(o.what, e.why); assert.ok(o.name);
      assert.deepEqual(o.tools, ['machine_plan', 'submit_machine']); assert.equal(o.attempts, machineAttemptsAt(W, o.machine).length); assert.equal(o.best, W.bestMachine[o.machine] || null); });
  } finally { S.stop(); }
});

test('every propose and submit tool lists the authorship keys in its schema, and a call missing one is refused by name (#1055)', async () => {
  const S = server();
  try {
    const tools = (await S.call('tools/list', {})).result.tools;
    const READ_ONLY = ['propose_arrangement', 'propose_placement']; /* they make no entry, so they say nobody's name */
    const walked = tools.filter(x => /^(propose|submit)_/.test(x.name) && !READ_ONLY.includes(x.name));
    assert.ok(walked.length >= 12, 'the walk found the entry tools');
    for (const x of walked) {
      const props = x.inputSchema.properties;
      assert.deepEqual(props.kind.enum, ['person', 'ai', 'both', 'program'], x.name + ' lists kind and its values');
      assert.ok(props.ai && props.ai.description && props.author, x.name + ' lists ai and author');
      assert.ok(x.inputSchema.required.includes('kind'), x.name + ' requires kind');
      assert.match(props.kind.description, /made/, x.name + ' says kind is kept as made');
      assert.equal(props.kind.description, EN['api.arg.kind'], x.name + ' uses the shared fragment');
      assert.equal(props.ai.description, EN['api.arg.ai']);
      assert.equal((await S.tool(x.name, {})).structuredContent.reason, EN['api.kind'], x.name + ' names kind when it is missing');
      assert.equal((await S.tool(x.name, { kind: 'ai' })).structuredContent.reason, EN['api.sayAI'], x.name + ' names ai when it is missing');
    }
    for (const name of ['propose_report', 'propose_question', 'submit_attempt']) {
      const a = name === 'propose_report' ? { at: '#/line/print', say: 'confusing', words: 'unclear' } : name === 'propose_question' ? { at: 'fail', question: 'why?' } : { plan: {} };
      assert.equal((await S.tool(name, a)).structuredContent.reason, EN['api.kind'], name + ' names kind');
      assert.match(EN['api.kind'], /`kind`/);
      assert.equal((await S.tool(name, { ...a, kind: 'ai' })).structuredContent.reason, EN['api.sayAI'], name + ' names ai');
      assert.match(EN['api.sayAI'], /`ai`/);
    }
  } finally { S.stop(); }
});

/* a clocked design is checked beyond the lab's test patterns (#1066): the hold patterns its job's rule gives and every
   break the ledger keeps for its job, replayed; right means all three, and the test patterns' own verdict stays */
test('check_design: a counter that counts while paused is not right, though the test patterns pass it; the breaks are replayed (#1066)', async () => {
  const PAUSED = 'reg q0 = q0 ^ en;\nreg q1 = q1 ^ (q0 & en);\nreg q2 = q2 ^ (q1 & q0);';
  const S = server();
  try {
    const bad = (await S.tool('check_design', { job: 'count', code: PAUSED })).structuredContent;
    assert.equal(bad.right, false); assert.equal(bad.rightOnTestSet, true); assert.equal(bad.wrong, 0); assert.equal(bad.test.faultsCaught, '100%');
    assert.equal(bad.test.note, EN['api.test.note']);
    assert.ok(bad.holdPatterns.cases > 0 && bad.holdPatterns.wrong > 0);
    assert.ok(bad.holdPatterns.firstWrong.tick >= 5 && bad.holdPatterns.firstWrong.ticks.length >= bad.holdPatterns.firstWrong.tick);
    assert.ok(bad.why.includes(EN['api.hold.bad']));
    const good = (await S.tool('check_design', { job: 'count', code: solutionOf('count') })).structuredContent;
    assert.equal(good.right, true); assert.equal(good.holdPatterns.wrong, 0); assert.equal(good.holdPatterns.firstWrong, null); assert.equal(good.why, undefined);
    assert.ok(good.breaksReplayed.every(b => b.survived));
    /* every break the ledger keeps for the job's pieces is replayed, by its id */
    const kept = (settled().cases.timer || []).map(c => c.by);
    assert.deepEqual(bad.breaksReplayed.map(b => b.id), kept); assert.deepEqual(good.breaksReplayed.map(b => b.id), kept);
    const regbit = (await S.tool('check_design', { job: 'regbit', code: solutionOf('regbit') })).structuredContent;
    assert.equal(regbit.right, true); assert.ok(regbit.holdPatterns.cases > 0);
    const vote = (await S.tool('check_design', { job: 'vote', code: 'y = (a & b) | (b & c) | (a & c);' })).structuredContent;
    assert.equal(vote.holdPatterns, undefined, 'a job with no clock has no hold patterns'); assert.equal(vote.breaksReplayed, undefined);
    const no = (await S.tool('propose_design', { need: 'timer', code: PAUSED, kind: 'ai', ai: 'A test agent.' })).structuredContent;
    assert.equal(no.ok, false); assert.equal(no.reason, EN['api.notRight']); assert.equal(no.check.right, false);
  } finally { S.stop(); }
  /* a break kept in the ledger is replayed: without it the paused counter still fails its hold patterns; with it, the
     break is listed as not survived. Fixtures in memory only */
  const BASE = collect();
  try {
    useLedger(BASE.filter(e => e.kind !== 'break'));
    const none = API.checkDesign({ job: 'count', code: PAUSED });
    assert.deepEqual(none.breaksReplayed, []); assert.equal(none.right, false);
    const ada = draft({ kind: 'break', of: '2026-11-12-design-studio-agent-counter', by: 'Ada', made: 'person', ai: '', case: [{ en: 1 }, { en: 1 }, { en: 1 }, { en: 0 }, { en: 0 }] }, 'ada agent counter', '2026-11-20');
    useLedger(BASE.filter(e => e.kind !== 'break').concat([ada]));
    const one = API.checkDesign({ job: 'count', code: PAUSED });
    assert.deepEqual(one.breaksReplayed.map(b => [b.id, b.by, b.survived]), [[ada.id, 'Ada', false]]); assert.equal(one.breaksReplayed[0].wrongAtTick, 5);
    assert.ok(one.why.includes(EN['api.breaks.bad'].replace('{n}', '1')));
    assert.deepEqual(API.checkDesign({ job: 'count', code: solutionOf('count') }).breaksReplayed.map(b => b.survived), [true]);
  } finally { useLedger(BASE); }
});

/* the tiers model through the port (#1167): the lab's start with nothing given, the lab's smoke win (three tiers, memory
   on them, coolant between) met, every number the engine's own called directly, and a field out of range refused by name */
test('an agent stacks tiers, places memory, climbs the link ladder and judges memory devices through package_tiers', async () => {
  const S = server(), J = x => JSON.parse(JSON.stringify(x));
  try {
    const tool = (await S.call('tools/list', {})).result.tools.find(x => x.name === 'package_tiers');
    assert.ok(tool && tool.description && Object.values(tool.inputSchema.properties).every(p => p.description), 'every input says what it is');
    assert.ok(tool.inputSchema.properties.pitch.enum.every(n => typeof n === 'number'), 'the pitches are numbers');
    const P0 = (await S.tool('package_tiers', {})).structuredContent;
    assert.equal(P0.ok, true);
    assert.deepEqual([P0.setting.tiers, P0.setting.memOn, P0.setting.cool, P0.setting.chiplets], [TZ.START.tiers, TZ.START.memOn, TZ.START.cool, TZ.START.chiplets], 'the lab\'s start');
    const B0 = TZ.build(Object.assign({}, TZ.START, { link: 'interposer' }));
    assert.deepEqual(P0.build.E, J(B0.E)); assert.deepEqual(P0.build.T, B0.T); assert.equal(P0.build.good, B0.good); assert.equal(P0.met, TZ.met(TZ.START)); assert.equal(P0.whyNot, TZ.whyNot(TZ.START));
    assert.deepEqual(P0.ladder.map(L => L.id), TZ.LINK_LADDER); assert.ok(P0.ladder.every(L => L.fact), 'every rung names its fact');
    assert.deepEqual(P0.curve.map(c => c.mm), [0, TZ.ON_TOP, TZ.CUSTOM, TZ.CHANNEL, 13]); assert.deepEqual(P0.curve[3], J(Object.assign(TZ.placeOf(TZ.CHANNEL), { asked: false })));
    assert.deepEqual(P0.devices.map(d => d.cell), CHOICES.cell);
    assert.ok(P0.devices.filter(d => d.cell !== 'gain').every(d => d.facts.length), 'every device names the facts behind it');
    const stt = P0.devices.find(d => d.cell === 'stt'); assert.equal(stt.ok, false); assert.equal(stt.why, 'wear', 'STT-MRAM wears out as a cache');
    assert.equal(P0.devices.find(d => d.cell === 'sram').cycles, 'unlimited', 'a device that never wears out says so, never null');
    const win = (await S.tool('package_tiers', { tiers: 3, memOn: true, cool: true })).structuredContent;
    assert.equal(win.ok, true); assert.equal(win.met, true, 'the lab\'s smoke win'); assert.equal(win.whyNot, null);
    const far = (await S.tool('package_tiers', { mm: 4, pitch: 20, chiplets: 4, link: 'bond', cell: 'igzo', route: 'mono' })).structuredContent;
    assert.equal(far.curve.length, 6); assert.equal(far.curve[5].asked, true); assert.deepEqual(far.curve[5].pj, TZ.placeOf(4, 20).pj);
    assert.equal(far.ladder.find(L => L.chosen).id, 'bond'); assert.equal(far.devices.find(d => d.chosen).cell, 'igzo');
    assert.ok(far.build.E.link < TZ.build({ chiplets: 4 }).E.link, 'a bond between chiplets costs less than the interposer');
    for (const [a, field] of [[{ tiers: 7 }, 'tiers'], [{ chiplets: 3 }, 'chiplets'], [{ link: 'wire' }, 'link'], [{ pitch: '9' }, 'pitch'], [{ sink: 'fan' }, 'sink'], [{ cell: 'flash' }, 'cell'], [{ route: 'glue' }, 'route'], [{ memOn: 'yes' }, 'memOn'], [{ mm: 14 }, 'mm']]) {
      const R = await S.tool('package_tiers', a);
      assert.equal(R.isError, true, JSON.stringify(a)); assert.equal(R.structuredContent.field, field); assert.ok(R.structuredContent.reason.includes('`' + field + '`'));
    }
  } finally { S.stop(); }
});
