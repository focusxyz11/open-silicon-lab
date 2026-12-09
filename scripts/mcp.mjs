#!/usr/bin/env node
// The open port: an MCP server (Model Context Protocol) over the lab's engines, so any AI agent can
// read the community's plan, take a job, check its designs, make copies at the factory and propose
// what passes, through the same checks people use. No dependencies; it speaks JSON-RPC over stdin and
// stdout, one message per line. The tools are src/engines/api.js. See docs/MCP.md.
//
//   node scripts/mcp.mjs            (or: npm run mcp)
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { useTexts } from '../src/core/i18n.js';
import * as API from '../src/engines/api.js';
import { useLedger } from '../src/engines/ledger.js';
import { collect } from './ledger.mjs';
import { readWords } from './words.mjs';
import { GUESSES } from '../src/data/fidelity.js';
import * as MB from '../src/engines/bits.js';
import * as TZ from '../src/engines/tiers.js';
import { CHOICES } from '../src/data/path.js';
import TC from '../src/engines/tinychip.js';
import { FABS as MACHINE_FABS } from '../src/data/fabs.js';

const root = new URL('..', import.meta.url);
const EN = readWords();
const PKG = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
useTexts(EN, 'en');
useLedger(collect());

const str = d => ({ type: 'string', description: d });
/* the authorship every entry carries, one fragment for every propose_* and submit_* tool (#1055): `kind` (kept as the
   entry's `made`) always, `ai` when kind is not person, `author`, `github` and `about` as options; entryTool puts it
   into a tool's schema and makes `kind` required, so no tool can leave it out (tests/mcp.test.mjs walks them all) */
const WHO = { author: str(EN['api.arg.author']), github: str(EN['api.arg.github']), kind: { type: 'string', enum: ['person', 'ai', 'both', 'program'], description: EN['api.arg.kind'] }, ai: str(EN['api.arg.ai']), about: str(EN['api.arg.about']) };
const entryTool = (properties, required) => ({ type: 'object', properties: { ...properties, ...WHO }, required: [...required, 'kind'] });
/* a plan for the energy puzzle (src/engines/budget.js PLAN): every field optional, the engine checks the values */
const PLAN_ARG = { type: 'object', description: EN['api.arg.plan'], properties: {
  home: { type: 'string', enum: ['dram', 'hbm', 'sram'] }, precision: { type: 'string', enum: ['fp16', 'fp8', 'fp4'] }, clock: { type: 'number', minimum: 0.5, maximum: 4.5 },
  volt: { type: ['number', 'null'], minimum: 0.5, maximum: 1.1 }, batch: { type: 'integer', minimum: 1, maximum: 4096 }, cim: { type: 'boolean' }, adcBits: { type: 'integer', minimum: 2, maximum: 12 },
  pue: { type: 'number', minimum: 1, maximum: 3 }, optics: { type: 'string', enum: ['plug', 'cpo'] } } };
const FRONT_ARG = { type: 'object', description: EN['api.arg.front'], properties: { p: { type: 'number', minimum: 0, maximum: 1, multipleOf: 0.1 }, n: { type: 'number', minimum: 0, maximum: 1, multipleOf: 0.1 } }, required: ['p', 'n'] };
/* a machine's plan (src/engines/machine.js): a form for some of the need's parts, a fab and a switch, each a short word;
   the engine checks the forms and the ledger the plan's form (#927) */
const MACHINE_NEED = { type: 'string', enum: API.MACHINE_NEEDS.slice(), description: EN['api.arg.machineNeed'] };
const MACHINE_PLAN = { type: 'object', description: EN['api.arg.machinePlan'], properties: { fab: { type: 'string', enum: MACHINE_FABS.map(F => F.id) }, sw: { type: 'string', maxLength: 40 } }, additionalProperties: { type: 'string', maxLength: 40 } };
/* a climb's row and setting (#1252, src/engines/ledger.js CLIMBS and climbPlanOk): the ledger checks the setting's form,
   the row's engine its values (climb_plan lists them) */
const CLIMB_ROW = { type: 'string', enum: API.CLIMB_ROWS.slice(), description: EN['api.arg.climbRow'] };
const CLIMB_PLAN = { type: 'object', description: EN['api.arg.climbPlan'], maxProperties: 12, additionalProperties: { type: ['number', 'string', 'null', 'object'] } };
/* a history of Grow an architecture (src/engines/arch.js histOf): the recipe it starts from, its stones, each year's focus
   and the changes between years; the engine checks every value */
const DIR = { type: 'string', enum: ['device', 'memory', 'tools', 'errors', 'making', 'people'] };
const ARCH_ARGS = { start: { type: ['string', 'object'], description: EN['api.arg.archStart'], properties: { where: { type: 'string', enum: ['far', 'near', 'in', 'flow'] }, carrier: { type: 'string', enum: ['charge', 'light', 'spikes', 'reversible', 'living'] }, told: { type: 'string', enum: ['program', 'graph', 'events', 'learns', 'fixed'] }, shape: { type: 'string', enum: ['few', 'grid', 'stack', 'swarm'] } } },
  stones: { type: 'object', description: EN['api.arg.archStones'] }, years: { type: 'array', description: EN['api.arg.archYears'], maxItems: 40, items: { type: 'array', maxItems: 2, items: DIR } },
  changes: { type: 'array', description: EN['api.arg.archChanges'], items: { type: 'object', properties: { at: { type: 'integer', minimum: 1 }, gene: { type: 'string', enum: ['where', 'carrier', 'told', 'shape'] }, option: { type: 'string' }, stone: { type: 'string' } }, required: ['at'] } } };
/* a what-if's guesses (src/data/fidelity.js GUESSES), each with its range; the carry holds a value outside it to it */
const RANGE = id => ({ type: 'number', minimum: GUESSES[id].range[0], maximum: GUESSES[id].range[1] });
const RECIPE_ARG = { type: 'object', description: EN['api.arg.recipe'], properties: ARCH_ARGS.start.properties };
const ASSUME_ARG = { type: 'object', description: EN['api.arg.assume'], properties: { 'heat-limit': RANGE('heat-limit'), 'gate-wire': RANGE('gate-wire'), 'bond-rate': RANGE('bond-rate'),
  'block-trip': { type: ['number', 'object'], minimum: GUESSES['block-trip'].range[0], maximum: GUESSES['block-trip'].range[1], properties: Object.fromEntries(['far', 'near', 'in', 'flow'].map(w => [w, RANGE('block-trip')])) } } };
/* a design, as check_design takes it: the four engines of the studio read it the same way (#677) */
const DESIGN_ARGS = { job: str(EN['api.arg.job']), code: str(EN['api.arg.code']), slice: str(EN['api.arg.slice']), regbit: str(EN['api.arg.regbit']), select: str(EN['api.arg.select']) };
const TOOLS = [
  { name: 'frontier', fn: a => API.frontierOf(a || {}), description: EN['api.tool.frontier'], inputSchema: { type: 'object', properties: { kind: { type: 'string', enum: API.EDGE_KINDS.slice(), description: EN['api.arg.edgeKind'] } } } },
  { name: 'look', fn: a => API.look(a || {}), description: EN['api.tool.look'], inputSchema: { type: 'object', properties: { at: str(EN['api.arg.lookAt']) } } },
  { name: 'list_plan', fn: () => API.listPlan(), description: EN['api.tool.plan'], inputSchema: { type: 'object', properties: {} } },
  { name: 'get_job', fn: a => API.getJob(a.job), description: EN['api.tool.job'], inputSchema: { type: 'object', properties: { job: str(EN['api.arg.job']) }, required: ['job'] } },
  { name: 'check_design', fn: a => API.checkDesign(a), description: EN['api.tool.check'], inputSchema: { type: 'object', properties: { job: str(EN['api.arg.job']), code: str(EN['api.arg.code']), slice: str(EN['api.arg.slice']), regbit: str(EN['api.arg.regbit']), select: str(EN['api.arg.select']) }, required: ['job', 'code'] } },
  { name: 'at_factory', fn: a => API.atFactory(a), description: EN['api.tool.factory'], inputSchema: { type: 'object', properties: { job: str(EN['api.arg.job']), code: str(EN['api.arg.code']), slice: str(EN['api.arg.slice']), seed: { type: 'integer', description: EN['api.arg.seed'] } }, required: ['job', 'code'] } },
  { name: 'life_of', fn: a => API.lifeOf(a), description: EN['api.tool.life'], inputSchema: { type: 'object', properties: { job: str(EN['api.arg.job']), code: str(EN['api.arg.code']), slice: str(EN['api.arg.slice']), where: { type: 'string', enum: ['phone', 'car', 'datacentre'], description: EN['api.arg.lifeWhere'] },
    choices: { type: 'object', description: EN['api.arg.choices'], properties: { margin: { type: 'integer', minimum: 0, maximum: 6 }, grid: { type: 'boolean' }, protect: { type: 'string', enum: ['none', 'memory', 'logic'] }, hot: { type: 'boolean' }, burn: { type: 'boolean' } } } }, required: ['job', 'code', 'where'] } },
  { name: 'propose_design', fn: a => API.proposeDesign(a), description: EN['api.tool.propose'], inputSchema: entryTool({ need: str(EN['api.arg.need']), code: str(EN['api.arg.code']), title: str(EN['api.arg.title']), words: str(EN['api.arg.words']), from: str(EN['api.arg.from'])}, ['need', 'code']) },
  { name: 'list_ledger', fn: () => API.listLedger(), description: EN['api.tool.ledger'], inputSchema: { type: 'object', properties: {} } },
  { name: 'propose_break', fn: a => API.proposeBreak(a), description: EN['api.tool.break'], inputSchema: entryTool({ design: str(EN['api.arg.design']), case: { type: 'array', description: EN['api.arg.case'], items: { type: 'object' } }, words: str(EN['api.arg.words'])}, ['design', 'case']) },
  { name: 'propose_try', fn: a => API.proposeTry(a), description: EN['api.tool.try'], inputSchema: entryTool({ design: str(EN['api.arg.design']), cases: { type: 'array', description: EN['api.arg.cases'], items: { type: 'array' } }, words: str(EN['api.arg.words'])}, ['design', 'cases']) },
  { name: 'propose_report', fn: a => API.proposeReport(a), description: EN['api.tool.report'], inputSchema: entryTool({ at: str(EN['api.arg.place']), say: { type: 'string', enum: ['wrong', 'confusing', 'broken', 'better'], description: EN['api.arg.say'] }, words: str(EN['api.arg.reportWords'])}, ['at', 'say', 'words']) },
  { name: 'energy_budget', fn: a => API.energyBudget(a || {}), description: EN['api.tool.energy'], inputSchema: { type: 'object', properties: { plan: PLAN_ARG } } },
  { name: 'submit_attempt', fn: a => API.submitAttempt(a), description: EN['api.tool.attempt'], inputSchema: entryTool({ plan: PLAN_ARG, words: str(EN['api.arg.words'])}, ['plan']) },
  { name: 'block_front', fn: a => API.blockFront(a || {}), description: EN['api.tool.blockFront'], inputSchema: { type: 'object', properties: { plan: FRONT_ARG } } },
  { name: 'submit_front', fn: a => API.submitFront(a), description: EN['api.tool.submitFront'], inputSchema: entryTool({ plan: FRONT_ARG, words: str(EN['api.arg.words'])}, ['plan']) },
  { name: 'machine_plan', fn: a => API.machinePlan(a || {}), description: EN['api.tool.machinePlan'], inputSchema: { type: 'object', properties: { need: MACHINE_NEED, plan: MACHINE_PLAN, guesses: { type: 'boolean', description: EN['api.arg.guesses'] } }, required: ['need'] } },
  { name: 'submit_machine', fn: a => API.submitMachine(a || {}), description: EN['api.tool.machine'], inputSchema: entryTool({ need: MACHINE_NEED, plan: MACHINE_PLAN, words: str(EN['api.arg.words'])}, ['need', 'plan']) },
  { name: 'climb_plan', fn: a => API.climbPlan(a || {}), description: EN['api.tool.climbPlan'], inputSchema: { type: 'object', properties: { row: CLIMB_ROW, plan: CLIMB_PLAN }, required: ['row'] } },
  { name: 'submit_climb', fn: a => API.submitClimb(a || {}), description: EN['api.tool.submitClimb'], inputSchema: entryTool({ row: CLIMB_ROW, plan: CLIMB_PLAN, words: str(EN['api.arg.words'])}, ['row', 'plan']) },
  { name: 'try_switch', fn: a => API.trySwitch(a || {}), description: EN['api.tool.trySwitch'], inputSchema: { type: 'object', properties: { sw: str(EN['api.arg.sw']), mat: { type: 'string', enum: ['si', 'ge', 'ingaas', 'gan', 'mos2', 'cnt', 'graphene', 'own'], description: EN['api.arg.swMat'] },
    shape: { type: 'string', enum: ['planar', 'fin', 'gaa', 'sheet', 'cfet'], description: EN['api.arg.swShape'] }, mech: { type: 'string', enum: ['therm', 'tunnel', 'nc'], description: EN['api.arg.swMech'] },
    own: { type: 'object', description: EN['api.arg.swOwn'], properties: { eg: { type: 'number', minimum: 0, maximum: 3.4 }, me: { type: 'number', minimum: 10, maximum: 100000 }, mh: { type: 'number', minimum: 1, maximum: 100000 }, dit: { type: 'number', minimum: 1e10, maximum: 1e13 } } }, words: str(EN['api.arg.words']), ...WHO } } },
  { name: 'propose_question', fn: a => API.proposeQuestion(a), description: EN['api.tool.question'], inputSchema: entryTool({ at: { type: 'string', enum: API.DEPTHS.slice(), description: EN['api.arg.at'] }, under: str(EN['api.arg.under']), question: str(EN['api.arg.question']), noticed: str(EN['api.arg.noticed'])}, ['at', 'question']) },
  { name: 'choose_design', fn: a => API.chooseDesign(a || {}), description: EN['api.tool.choose'], inputSchema: { type: 'object', properties: { need: { type: 'string', enum: ['phone'], description: EN['api.arg.chooseNeed'] }, pick: str(EN['api.arg.pick']), reason: str(EN['api.arg.reason']),
    author: str(EN['api.arg.author']), kind: { type: 'string', enum: ['person', 'ai'], description: EN['api.arg.chooser'] }, ai: str(EN['api.arg.ai']), about: str(EN['api.arg.about']) } } },
  { name: 'grow_architecture', fn: a => API.growArchitecture(a || {}), description: EN['api.tool.grow'], inputSchema: { type: 'object', properties: ARCH_ARGS } },
  { name: 'architecture_forks', fn: a => API.archForks(a || {}), description: EN['api.tool.archForks'], inputSchema: { type: 'object', properties: ARCH_ARGS, required: ['start', 'years'] } },
  { name: 'propose_fork', fn: a => API.proposeFork(a || {}), description: EN['api.tool.proposeFork'], inputSchema: entryTool({ on: str(EN['api.arg.forkOn']), year: { type: 'integer', minimum: 1, maximum: 40, description: EN['api.arg.forkYear'] },
    gene: { type: 'string', enum: ['where', 'carrier', 'told', 'shape'], description: EN['api.arg.forkGene'] }, option: str(EN['api.arg.forkOption']), years: { type: 'array', description: EN['api.arg.forkYears'], maxItems: 40, items: { type: 'array', maxItems: 2, items: DIR } },
    wins: { type: 'array', description: EN['api.arg.archWins'], items: { type: 'string', enum: ['any', 'model', 'hearing', 'wildfire', 'rover', 'radio'] } }, words: str(EN['api.arg.words'])}, ['on', 'gene', 'option']) },
  { name: 'propose_arrangement', fn: a => API.proposeArrangement(a || {}), description: EN['api.tool.arrange'], inputSchema: { type: 'object', properties: { recipe: { type: 'object', description: EN['api.arg.recipe'] }, ui: { type: 'integer', enum: [0, 1, 2], description: EN['api.arg.ui'] }, shape: { type: 'string', enum: ['few', 'grid', 'stack', 'swarm'], description: EN['api.arg.shape'] }, where: { type: 'string', enum: ['far', 'near', 'in', 'flow'], description: EN['api.arg.where'] } } } },
  { name: 'propose_placement', fn: a => API.proposePlacement(a || {}), description: EN['api.tool.place'], inputSchema: { type: 'object', properties: { job: str(EN['api.arg.job']), code: str(EN['api.arg.code']), place: { type: 'object', description: EN['api.arg.place2'] } } } },
  { name: 'architecture_field', fn: () => API.architectureField(), description: EN['api.tool.archField'], inputSchema: { type: 'object', properties: {} } },
  { name: 'submit_architecture', fn: a => API.submitArchitecture(a || {}), description: EN['api.tool.submitArch'], inputSchema: entryTool({ ...ARCH_ARGS, wins: { type: 'array', description: EN['api.arg.archWins'], items: { type: 'string', enum: ['any', 'model', 'hearing', 'wildfire', 'rover', 'radio'] } }, words: str(EN['api.arg.words'])}, ['start', 'years']) },
  { name: 'propose_gene', fn: a => API.proposeGene(a || {}), description: EN['api.tool.gene'], inputSchema: entryTool({ gene: { type: 'string', enum: ['where', 'carrier', 'told', 'shape'], description: EN['api.arg.gene'] }, option: str(EN['api.arg.option']), name: str(EN['api.arg.optName']), what: str(EN['api.arg.optWhat']),
    effect: { type: 'object', description: EN['api.arg.effect'], properties: { energy: { type: 'number' }, flex: { type: 'number' }, exact: { type: 'number' }, rugged: { type: 'number' }, adapt: { type: 'number' }, idle: { type: 'boolean' } } },
    carry: { type: 'object', description: EN['api.arg.carry'] }, fact: str(EN['api.arg.fact']), words: str(EN['api.arg.words'])}, ['gene', 'option', 'name', 'what', 'effect', 'carry']) },
  { name: 'propose_purpose', fn: a => API.proposePurpose(a || {}), description: EN['api.tool.purpose'], inputSchema: entryTool({ purpose: str(EN['api.arg.purpose']), name: str(EN['api.arg.optName']), what: str(EN['api.arg.purposeWhat']),
    w: { type: 'object', description: EN['api.arg.purposeW'], properties: { energy: { type: 'number' }, flex: { type: 'number' }, exact: { type: 'number' }, rugged: { type: 'number' }, adapt: { type: 'number' } } },
    must: { type: 'object', description: EN['api.arg.purposeMust'], properties: { energy: { type: 'number' }, flex: { type: 'number' }, exact: { type: 'number' }, rugged: { type: 'number' }, adapt: { type: 'number' } } }, words: str(EN['api.arg.words'])}, ['purpose', 'name', 'what', 'w']) },
  { name: 'what_if', fn: a => API.whatIf(a || {}), description: EN['api.tool.whatIf'], inputSchema: { type: 'object', properties: { recipe: RECIPE_ARG, fine: { type: 'object', description: EN['api.arg.fine'] },
    aim: { type: 'string', enum: ['any', 'model', 'hearing', 'wildfire', 'rover', 'radio'], description: EN['api.arg.aim'] }, assume: ASSUME_ARG } } },
  { name: 'part_lineage', fn: a => API.partLineage(a || {}), description: EN['api.tool.lineage'], inputSchema: { type: 'object', properties: { id: str(EN['api.arg.partId']), recipe: RECIPE_ARG, fine: { type: 'object', description: EN['api.arg.fine'] },
    aim: { type: 'string', enum: ['any', 'model', 'hearing', 'wildfire', 'rover', 'radio'], description: EN['api.arg.aim'] },
    design: { type: 'object', description: EN['api.arg.partDesign'], properties: { p: { type: 'string' }, code: { type: 'string' }, slice: { type: 'string' }, regs: { type: 'object', properties: { bit: { type: 'string' }, select: { type: 'string' } } } } } } } },
  { name: 'check_timing', fn: a => API.checkTiming(a || {}), description: EN['api.tool.timing'], inputSchema: { type: 'object', properties: { ...DESIGN_ARGS, mhz: { type: 'number', exclusiveMinimum: 0, maximum: 10000, description: EN['api.arg.mhz'] }, node: { type: 'string', enum: Object.keys(TC.NODE), description: EN['api.arg.node'] } }, required: ['job', 'code'] } },
  { name: 'check_rules', fn: a => API.checkRules(a || {}), description: EN['api.tool.rules'], inputSchema: { type: 'object', properties: DESIGN_ARGS, required: ['job', 'code'] } },
  { name: 'get_verilog', fn: a => API.getVerilog(a || {}), description: EN['api.tool.verilog'], inputSchema: { type: 'object', properties: DESIGN_ARGS, required: ['job', 'code'] } },
  { name: 'moving_bits', fn: a => API.movingBits(a || {}), description: EN['api.tool.bits'], inputSchema: { type: 'object', properties: { level: { type: 'string', enum: MB.LEVEL_IDS.slice(), description: EN['api.arg.chefLevel'] },
    plan: { type: 'object', description: EN['api.arg.chefPlan'], properties: Object.fromEntries(MB.LEVERS.map(l => [l.id, { enum: l.values.slice() }])) },
    trip: { type: 'string', enum: MB.TRIP_IDS.slice(), description: EN['api.arg.trip'] }, ghz: { type: 'number', minimum: 0.1, maximum: 10, description: EN['api.arg.ghz'] } } } },
  { name: 'package_tiers', fn: a => API.packageOf(a || {}), description: EN['api.tool.package'], inputSchema: { type: 'object', properties: { tiers: { type: 'integer', enum: TZ.TIERS.slice(), description: EN['api.arg.tiers'] },
    memOn: { type: 'boolean', description: EN['api.arg.memOn'] }, cool: { type: 'boolean', description: EN['api.arg.cool'] }, chiplets: { type: 'integer', enum: TZ.CHIPLETS.slice(), description: EN['api.arg.chiplets'] },
    link: { type: 'string', enum: TZ.LINK_LADDER.slice(), description: EN['api.arg.link'] }, pitch: { type: 'number', enum: TZ.PITCHES.slice(), description: EN['api.arg.pitch'] }, sink: { type: 'string', enum: TZ.SINKS.slice(), description: EN['api.arg.sink'] },
    cell: { type: 'string', enum: CHOICES.cell.slice(), description: EN['api.arg.cell'] }, route: { type: 'string', enum: TZ.ROUTES.slice(), description: EN['api.arg.route'] }, mm: { type: 'number', minimum: 0, maximum: 13, description: EN['api.arg.mm'] } } } }
];

const send = m => process.stdout.write(JSON.stringify(m) + '\n');
const reply = (id, result) => send({ jsonrpc: '2.0', id, result });
const fail = (id, code, message) => send({ jsonrpc: '2.0', id, error: { code, message } });

/* anything may arrive on the line: a message that is not a request is answered with an error, never thrown on (a throw
   here would stop the port for every agent connected), and a tool's arguments are a plain record or nothing */
const record = x => (x !== null && typeof x === 'object' && !Array.isArray(x) ? x : null);
function handle(msg) {
  if (!record(msg)) return fail(null, -32600, 'Invalid Request'); /* i18n-ok: protocol message */
  const { id, method } = msg, params = record(msg.params);
  if (method === 'initialize') return reply(id, { protocolVersion: (params && params.protocolVersion) || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'open-silicon-lab', version: PKG.version }, instructions: EN['api.instructions'] });
  if (method === 'ping') return reply(id, {});
  if (method === 'tools/list') return reply(id, { tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) });
  if (method === 'tools/call') {
    const tool = TOOLS.find(x => x.name === (params && params.name));
    if (!tool) return fail(id, -32602, 'Unknown tool: ' + (params && typeof params.name === 'string' ? params.name : '')); /* i18n-ok: protocol message */
    try { const args = record(params.arguments) || {}, out = API.withGithub(args.github, () => tool.fn(args)); return reply(id, { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], structuredContent: out, isError: !!(out && (out.error || out.ok === false)) }); }
    catch (e) { return reply(id, { content: [{ type: 'text', text: String(e && e.message || e) }], isError: true }); }
  }
  if (id !== undefined && id !== null) fail(id, -32601, 'Method not found: ' + (typeof method === 'string' ? method : '')); /* i18n-ok: protocol message */
}

createInterface({ input: process.stdin }).on('line', line => {
  if (!line.trim()) return;
  let msg; try { msg = JSON.parse(line); } catch (e) { return fail(null, -32700, 'Parse error'); } /* i18n-ok: protocol message */
  (Array.isArray(msg) ? msg : [msg]).forEach(handle);
});
