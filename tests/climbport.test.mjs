// The flagship's climbs through the open port (#1252): climb_plan reads how high a setting of a row climbs, judge by
// judge (src/engines/fabway.js and speclevels.js climbOf), where it would stand among the climbs kept and the field's
// best (src/engines/ledger.js climbsAt, climbWould); submit_climb drafts the try entry the ledger checks; the frontier
// lists each row's open step. These talk to the server the way an agent does, and to src/engines/api.js directly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import './ledger.setup.mjs';
import { collect } from '../scripts/ledger.mjs';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';
import { settle, settled, useLedger, draft, CLIMBS, CLIMB_CREDIT } from '../src/engines/ledger.js';
import { climbOf as wayClimb, wayOf, PRINTS, PRODUCT_IDS } from '../src/engines/fabway.js';
import { LEVEL_IDS } from '../src/data/levels.js';
import * as SL from '../src/engines/speclevels.js';
import * as API from '../src/engines/api.js';

const EN = readWords();
useTexts(EN, 'en');

function server() {
  const p = spawn(process.execPath, [new URL('../scripts/mcp.mjs', import.meta.url).pathname], { stdio: ['pipe', 'pipe', 'inherit'] });
  const waiting = new Map(); let n = 0;
  createInterface({ input: p.stdout }).on('line', l => { const m = JSON.parse(l); const w = waiting.get(m.id); if (w) { waiting.delete(m.id); w(m); } });
  const call = (method, params) => new Promise(res => { const id = ++n; waiting.set(id, res); p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n'); });
  return { call, tool: async (name, args) => (await call('tools/call', { name, arguments: args })).result, stop: () => p.kill() };
}
const XRAY = { product: 'ai', print: 'xray' }, AI = 'An agent explored the climb through the open port.';
/* a way of making the engine reads that stops below Engineering (not today's line): the first such, never one pinned here */
const LOW = PRODUCT_IDS.flatMap(product => PRINTS.map(print => ({ product, print }))).find(w => { const j = wayClimb(w); return j && !j.today && j.height < CLIMB_CREDIT; });

test('climb_plan: a way of making held up the five judges, today\'s line the bar, where it would stand and the field', async () => {
  const S = server();
  try {
    const tools = (await S.call('tools/list', {})).result.tools, plan = tools.find(x => x.name === 'climb_plan'), sub = tools.find(x => x.name === 'submit_climb');
    assert.deepEqual(plan.inputSchema.properties.row.enum, CLIMBS); assert.deepEqual(plan.inputSchema.required, ['row']);
    assert.deepEqual(sub.inputSchema.properties.row.enum, CLIMBS); assert.ok(sub.inputSchema.required.includes('kind') && sub.inputSchema.required.includes('plan'));
    const P = (await S.tool('climb_plan', { row: 'fab', plan: XRAY })).structuredContent, j = wayClimb(XRAY);
    assert.equal(P.ok, true); assert.equal(P.row, 'fab'); assert.equal(P.creditFrom, 'engineering');
    assert.deepEqual(P.judges.map(x => x.level), LEVEL_IDS); assert.ok(P.judges.every(x => x.name && x.judge));
    assert.equal(P.yours.height, j.height); assert.equal(P.yours.verdict, j.verdict);
    assert.deepEqual(P.yours.levels.map(x => x.verdict), ['passed', 'passed', 'passed', 'open', 'notReached'], 'X-rays clear Engineering; no real line judges them at Exact');
    assert.deepEqual(P.yours.noRealLine, ['xray']);
    assert.deepEqual(P.yours.measures.map(m => [m.measure, m.better, m.today]), [['triesAYear', 'higher', 1], ['goodDieCost', 'lower', 1]], 'against today\'s line, the bar');
    assert.equal(P.yours.measures[1].value, +j.axes[1][0].toPrecision(4));
    assert.equal(P.standing.credited, !settled().climbs.fab, 'credited when no climb is kept before it');
    assert.ok(P.settings.find(s => s.setting === 'print').realLine.includes('euv') && P.landmarks.length > 0 && P.how && P.note);
    /* left out, the setting is where the row starts: today's line itself, the bar, which is never kept */
    const T = (await S.tool('climb_plan', { row: 'fab' })).structuredContent;
    assert.equal(T.yours.today, true); assert.equal(T.standing.state, 'bar'); assert.equal(T.standing.says, EN['fid.grid.climb.bar']);
    /* refused, naming the field: a row that keeps no climbs, a setting out of the ledger's form, one the engine does not read */
    for (const row of ['stack', '__proto__', ['fab'], undefined]) { const r = await S.tool('climb_plan', { row }); assert.equal(r.isError, true); assert.equal(r.structuredContent.reason, EN['ledger.no.climb'], String(row)); assert.deepEqual(r.structuredContent.rows, CLIMBS); }
    for (const bad of [[], {}, { product: '<b>' }, 'xray']) { const r = await S.tool('climb_plan', { row: 'fab', plan: bad }); assert.equal(r.isError, true); assert.equal(r.structuredContent.reason, EN['ledger.no.climbPlan'], JSON.stringify(bad)); }
    const unread = (await S.tool('climb_plan', { row: 'fab', plan: { product: 'ai', print: 'laser' } })).structuredContent;
    assert.equal(unread.ok, false); assert.equal(unread.reason, EN['api.climb.unread']); assert.ok(unread.settings.length > 0, 'with the settings the engine reads');
  } finally { S.stop(); }
});

test('climb_plan for a machine: Engineering is the challenge on the setting, Exact the frontier, a setting off the grid unread', async () => {
  const S = server();
  try {
    const pass = SL.settingsOf('cim').find(p => SL.challengeOf('cim', p).passes), fail = SL.settingsOf('cim').find(p => !SL.challengeOf('cim', p).passes);
    const P = (await S.tool('climb_plan', { row: 'cim', plan: pass })).structuredContent;
    assert.equal(P.ok, true); assert.equal(P.challenge, EN['fid.grid.m.ch.t']);
    assert.deepEqual(P.settings.map(s => s.setting), SL.challengeKeys('cim')); assert.deepEqual(P.start, SL.challengeStart('cim'));
    assert.deepEqual(P.yours.levels.map(x => x.verdict), ['passed', 'passed', 'passed', 'open', 'notReached'], 'no real tool runs compute in memory');
    assert.equal(P.yours.challenge.passes, true); assert.ok(P.yours.challenge.says);
    const bar = SL.challengeBar();
    assert.deepEqual(P.yours.measures.map(m => [m.measure, m.better, m.today]), [['energyNj', 'lower', +bar.energy.toPrecision(4)], ['delayTicks', 'lower', +bar.delay.toPrecision(4)]]);
    const F = API.climbPlan({ row: 'cim', plan: fail });
    assert.equal(F.yours.verdict, 'no'); assert.equal(F.yours.levels[2].verdict, 'no'); assert.equal(F.yours.challenge.passes, false);
    assert.equal(F.standing.says, EN['fid.grid.climb.below.m']);
    assert.equal(API.climbPlan({ row: 'cim', plan: Object.assign({}, pass, { n: 3 }) }).reason, EN['api.climb.unread']);
  } finally { S.stop(); }
});

test('submit_climb: a climb an agent finds is kept on replay, the same one again is not new, and below Engineering or the bar is refused', async () => {
  const S = server();
  try {
    const yes = (await S.tool('submit_climb', { row: 'fab', plan: XRAY, author: 'Port Test', kind: 'ai', ai: AI, words: 'X-rays, as the start-up claims.' })).structuredContent;
    assert.equal(yes.ok, true); assert.match(yes.entry.path, /-try-[a-z0-9-]+\.json$/); assert.match(yes.link, /new\/main\/community\/ledger/);
    const f = JSON.parse(yes.entry.file); assert.equal(f.climb, 'fab'); assert.deepEqual(f.plan, XRAY); assert.equal(f.made, 'ai'); assert.equal(f.ai, AI);
    assert.equal(yes.yours.height, CLIMB_CREDIT); assert.ok(yes.standing && yes.standing.says);
    /* replayed with the ledger: kept, judged again by the fab's engine, and the field's best while nothing beats it */
    const entry = Object.assign({ id: yes.entry.id }, f), W = settle(collect().concat([entry]));
    assert.ok(W.climbs.fab.includes(entry.id));
    useLedger(collect().concat([entry]));
    try {
      const P = API.climbPlan({ row: 'fab', plan: XRAY });
      assert.equal(P.standing.state, 'same'); assert.equal(P.standing.same.id, entry.id); assert.equal(P.field.best.id, entry.id);
      assert.equal(API.submitClimb({ row: 'fab', plan: XRAY, kind: 'person' }).reason, EN['ledger.no.same']);
      assert.equal(API.frontierOf({ kind: 'climb' }).edges.find(e => e.id === 'climb.fab.exact').state, 'tried', 'a climb kept on the row');
    } finally { useLedger(collect()); }
    /* a machine's climb, judged by its harness on the setting */
    const pass = SL.settingsOf('cim').find(p => SL.challengeOf('cim', p).passes), m = API.submitClimb({ row: 'cim', plan: pass, kind: 'program', ai: 'A search over the challenge\'s grid.' });
    assert.equal(m.ok, true); assert.equal(JSON.parse(m.entry.file).climb, 'cim'); assert.equal(m.yours.challenge.passes, true);
    /* refusals, each naming what is wrong */
    assert.equal((await S.tool('submit_climb', { row: 'fab', plan: wayOf({}), kind: 'person' })).structuredContent.reason, EN['fid.grid.climb.bar']);
    assert.ok(LOW, 'some way stops below Engineering'); assert.equal((await S.tool('submit_climb', { row: 'fab', plan: LOW, kind: 'person' })).structuredContent.reason, EN['fid.grid.climb.below.fab'], JSON.stringify(LOW));
    assert.equal((await S.tool('submit_climb', { row: 'fab', plan: XRAY, kind: 'ai' })).structuredContent.reason, EN['api.sayAI']);
    for (const row of ['stack', '__proto__', ['fab']]) assert.equal((await S.tool('submit_climb', { row, plan: XRAY, kind: 'person' })).structuredContent.reason, EN['ledger.no.climb'], String(row));
    for (const plan of [null, [], { tools: { litho: 1.5 } }]) {
      const r = await S.tool('submit_climb', { row: 'fab', plan, kind: 'person' });
      assert.equal(r.isError, true); assert.equal(r.structuredContent.reason, EN['ledger.no.climbPlan'], JSON.stringify(plan));
    }
    assert.equal((await S.tool('submit_climb', { row: 'fab', plan: { colour: 'red' }, kind: 'person' })).structuredContent.reason, EN['api.climb.unread']);
    /* list_ledger names a kept climb as a climb */
    useLedger(collect().concat([entry]));
    try { const L = API.listLedger().entries.find(e => e.id === entry.id); assert.equal(L.climb, 'fab'); assert.deepEqual(L.plan, XRAY); }
    finally { useLedger(collect()); }
  } finally { S.stop(); }
});

test('the frontier lists each row\'s open step: the machines\' Exact with no real tool, the fab\'s, and Ensemble', () => {
  const W = settled(), E = API.frontierOf({ kind: 'climb' }, W).edges;
  assert.deepEqual([...new Set(E.map(e => e.where))], CLIMBS);
  E.forEach(e => { assert.equal(e.kind, 'climb'); assert.equal(e.tool, 'climb_plan'); assert.deepEqual(e.args, { row: e.where }); assert.ok(e.why.length > 20, e.id); });
  for (const m of ['snn', 'cim']) assert.ok(E.some(e => e.id === 'climb.' + m + '.exact'), m + '\'s Exact has no real tool');
  const X = SL.coreExact(W);
  assert.ok(E.some(e => e.id === (X && X.state === 'checked' ? 'climb.core.ensemble' : 'climb.core.exact')), 'the core\'s open step follows its real tool');
  assert.ok(E.some(e => e.id === 'climb.fab.exact') && E.some(e => e.id === 'climb.fab.ensemble'));
  /* a climb kept on a row turns its step from untried to tried */
  const none = settle(collect()), one = draft({ kind: 'try', climb: 'snn', plan: SL.challengeStart('snn'), by: 'Frontier Test', made: 'person', words: '' }, 'frontier test climb', '2026-12-09');
  assert.equal(API.frontierOf({ kind: 'climb' }, none).edges.find(e => e.id === 'climb.snn.exact').state, none.climbs.snn ? 'tried' : 'untried');
  assert.equal(API.frontierOf({ kind: 'climb' }, settle(collect().concat([one]))).edges.find(e => e.id === 'climb.snn.exact').state, 'tried');
});
