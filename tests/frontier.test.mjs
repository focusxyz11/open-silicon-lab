// The open port's frontier (#730): every open edge of the lab in one call, each with its state and a real tool, read
// from the ledger alone, so an attempt kept changes an edge's state.
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import * as API from '../src/engines/api.js';
import { settle, draft } from '../src/engines/ledger.js';
import { assemble } from '../src/engines/machine.js';
import { collect } from '../scripts/ledger.mjs';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';

useTexts(readWords(), 'en');

const STATES = ['untried', 'tried', 'holding', 'broken'];

test('the frontier lists open edges of every kind it knows, each with a state, a tool and arguments', () => {
  const F = API.frontierOf();
  assert.ok(F.edges.length > 0 && F.edges.length <= 40, 'a few per kind, never a flood');
  assert.equal(F.count, Object.values(F.counts).reduce((s, c) => s + Object.values(c).reduce((a, b) => a + b, 0), 0));
  F.edges.forEach(e => {
    assert.ok(API.EDGE_KINDS.includes(e.kind), e.id);
    assert.ok(STATES.includes(e.state), e.id);
    assert.equal(typeof e.tool, 'string'); assert.equal(typeof e.args, 'object');
    assert.ok(typeof e.why === 'string' && e.why.length > 0, e.id);
  });
  assert.ok(F.edges.some(e => e.state === 'untried'), 'the lab has edges nobody has tried');
  const order = F.edges.map(e => ['untried', 'broken', 'tried', 'holding'].indexOf(e.state));
  assert.deepEqual(order, order.slice().sort((a, b) => a - b), 'untried first');
  assert.ok(F.note && F.how);
});

test('one kind at a time, and an unknown kind is refused with the list', () => {
  const Q = API.frontierOf({ kind: 'question' });
  assert.ok(Q.edges.length > 0 && Q.edges.every(e => e.kind === 'question' && e.tool === 'propose_question'));
  const bad = API.frontierOf({ kind: 'nope' });
  assert.equal(bad.ok, false); assert.deepEqual(bad.kinds, API.EDGE_KINDS.slice());
});

test('an attempt kept turns an edge from untried to holding', () => {
  const none = settle(collect().filter(e => !(e.kind === 'try' && e.sw)));
  assert.equal(API.frontierOf({ kind: 'switch' }, none).edges[0].state, 'untried');
  const one = draft({ kind: 'try', sw: 'ge/gaa/tunnel', by: 'Frontier Test', made: 'ai', ai: 'A test of the frontier', words: 'Germanium, tunnelling.' }, 'frontier test', '2026-12-02');
  const W = settle(none.entries.concat([one]));
  assert.equal(API.frontierOf({ kind: 'switch' }, W).edges[0].state, 'holding');
});

test('every edge names a tool the port has', async () => {
  const p = spawn(process.execPath, [new URL('../scripts/mcp.mjs', import.meta.url).pathname], { stdio: ['pipe', 'pipe', 'inherit'] });
  const waiting = new Map(); let n = 0;
  createInterface({ input: p.stdout }).on('line', l => { const m = JSON.parse(l); const w = waiting.get(m.id); if (w) { waiting.delete(m.id); w(m); } });
  const call = (method, params) => new Promise(res => { const id = ++n; waiting.set(id, res); p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n'); });
  try {
    const tools = new Set((await call('tools/list', {})).result.tools.map(t => t.name));
    const init = await call('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
    assert.ok(init.result.instructions.includes('frontier'));
    const all = API.EDGE_KINDS.flatMap(k => API.frontierOf({ kind: k }).edges);
    all.forEach(e => assert.ok(tools.has(e.tool), e.id + ' names ' + e.tool));
    const out = (await call('tools/call', { name: 'frontier', arguments: {} })).result.structuredContent;
    assert.ok(out.edges.length > 0);
  } finally { p.kill(); }
});

test('a machine kept turns its need from untried to holding (#927)', () => {
  const none = settle(collect().filter(e => !(e.kind === 'try' && e.machine)));
  const E0 = API.frontierOf({ kind: 'machine' }, none).edges;
  assert.equal(E0.length, API.MACHINE_NEEDS.length); assert.ok(E0.every(e => e.state === 'untried' && e.tool === 'submit_machine'));
  /* a plan the engine's own agent assembles, never one pinned here */
  const one = draft({ kind: 'try', machine: 'radio', plan: assemble('radio').picks[0].plan, by: 'Frontier Test', made: 'program', ai: 'A search program, the machine engine\'s own agent.', words: 'The agent\'s first pick.' }, 'frontier test machine', '2026-12-06');
  const W = settle(none.entries.concat([one]));
  assert.ok(W.byId[one.id].ok, 'the ledger keeps it');
  const E1 = API.frontierOf({ kind: 'machine' }, W).edges;
  assert.equal(E1.find(e => e.where === 'radio').state, 'holding');
  assert.ok(E1.filter(e => e.where !== 'radio').every(e => e.state === 'untried'));
});
