/* The ledger: everything the community has added, replayed in order through the lab's engines. Pure logic, no
   DOM; tests in tests/ledger.test.mjs. The design and its reasons: docs/reviews/community.md.

   An entry is one small file in community/ledger/ (its name is its id: <date>-<kind>-<name>), added by a pull
   request and never changed afterwards. Three kinds are checked here today:
     design    a description for a piece of the shared computer (src/data/build.js). It must read, do the piece's
               job, and answer right on every case a break has added to that piece's check.
     break     a case (inputs, tick by tick) that makes an accepted design answer wrong, by someone else. The same
               engine that passed the design must fail it on the case. The case then joins the piece's check for
               good: every design after it has to pass it, and every earlier design that fails it is broken too.
     try       cases meant to break a design that did not; or an attempt at a puzzle (content/puzzles/): a plan the
               puzzle's engine scores (PUZZLES below); or an attempt at a machine for a need (src/data/blocks.js): a
               plan (a form for each part, and a fab) the machine engine checks and scores (src/engines/machine.js); a plan
               with nothing to make is the same in every fab.
               Every attempt kept, in order, draws the lab's curve: the best so far against the attempts so far
               (labCurve below, "Moore's law for ideas"); or an attempt at Keep the chef busy, the game of moving bits
               (src/engines/bits.js): a plan of its six levers at one of its levels, scored by the time the chef waits
               and the energy of one answer; each level has its own curve of the best time waiting (chefCurve below);
               or a choice among a thousand designs that all pass (src/engines/thousand.js): the need, the design picked
               and, in its words, the reason, one line no check could give. Only a person or an AI chooses (not both
               at once, so the two can be told apart), and once per need under a name;
               or an attempt at a front where two lenses meet (#326, FRONTS below): the values of the front's two
               controls, a point the front's model places on its chart; new among the attempts there;
               or an attempt at a switch (#612, src/engines/switch.js): its short word (sw: the material, its shape and
               how it switches, an invented material's dials in it), against today's silicon fin and the 60 mV line. It
               must turn off cleanly and be new among the attempts; its facts are the switch engine's answer, and an
               invented material outside the band the known materials make is marked a guess, which wins nothing
               (switchAttemptsAt below: the points on the 60 mV front);
               or a climb (#1236): an idea held up the five judges of a row of the grid (CLIMBS below: the factory row's
               way of making, fab, src/engines/fabway.js; the flagship's machines, core, snn and cim,
               src/engines/speclevels.js), its setting (plan: the way, or the machine's setting of its challenge). Here
               the ledger checks the setting's form and keeps the climbs in order; how high each climbs is the row's
               own engine's, judged again from the setting alone wherever the climbs are read (climbsAt takes the judge,
               as frontAttemptsAt takes the front's model), never trusted from the entry, so the ledger loads without
               the engines' harnesses (the machines' takes seconds);
               or an attempt at an architecture nobody has built (#410, src/engines/arch.js): its history (the recipe
               it started from, the focus of each year, the forks and stones in order) and the needs it claims its
               recipe wins at the end. The ledger grows it again with the same engine: a claimed win the replay does
               not reach is refused with a reason. The first attempt to win a need nobody had won with a new
               recipe counts most, and the first to win with a recipe marks its square on the map.
               It records the engine's season (#480: season, arch.js VERSION; none means the first) and is scored in
               it alone: a closed season's attempts keep their season's record (src/data/field.js PAST), never grown
               again by a retuned engine. At most DAY_CAP a day are scored per author, people and agents alike;
               the rest are kept, over the cap, unscored.
               A fork (#823) is one too, with forkOf naming a kept attempt of the season: its history the parent's up
               to a year, then one gene changed there, grown on (forkWhy below). An agent proposes it; a person takes it
               on Your stack or not.
     purpose   a need proposed for the field of architectures (#481, src/engines/arch.js purposeWhy): its id, name,
               what it is for, its trait weights and musts in WANT's form, and the season it was proposed in. Not too
               easy (no recipe built and no attempt kept beats today's computer at it yet), not too hard (some recipe
               of the 400 could, once polished), not the same as a need. The first attempt that wins it is credited,
               and so is its proposer; the open purpose furthest from being won is the open need now. One still open
               when its season closes carries into the next (src/data/field.js PAST); one won stays as history.
     question  a question with a home: a level, perhaps a part of it and the question it sits under.
     report    the lab itself broken, by anyone, at any time: where (the site's address, perhaps a part), what kind
               (wrong, confusing, does not work, could be better) and the words. Feedback is not a stage of a plan:
               people stand outside it and break the design, the words and the way through, and the record keeps it.
     fix       a report answered: the report it closes, what changed, and the pull request that changed it. A fix
               that did not fix is answered by a new report at the same place.
     gene      a new option proposed for a gene of an architecture (the open genome, #452, src/engines/arch.js
               proposalWhy): the gene, the option's id, its name and what it is, its trait effects and its carry
               contract, complete; new among the options and the proposals. It is a guess until it names a fact
               (src/data/facts.json; the tests check the fact exists), and the engine grows it only once a pull
               request adopts it into the genome.
     reality   a design of the bench checked by a tool from outside the lab (#666, src/engines/reality.js, the Reality
               Port): the job (part) and the description (code), on: the design's part id, which the replay works out
               again from the two; the tool and its version; whether it agrees with the lab on the design's function;
               the lab's cells and the tool's after synthesis, and their ratio (delta: the libraries differ, so a gap in
               size is never a failure). The replay never runs the tool: the entry records what it said, and which
               version said it (scripts/reality.mjs makes one). An agreeing entry, and none against, marks the design
               checked (src/data/fidelity.js); one that disagrees is shown beside the mark.
     noticed, tried, asked   (the living map, #757) what someone noticed, tried or asked about a core question, placed
               on its card's map (src/v2/qcard.js): the question's id (q), the branch (a branch its map draws,
               src/data/cards.js MAP; a core question it meets; or a new one, a plain word: a branch nobody drew grows
               on the map once it is asked GROW times), the lab address where it happened (at, the bar's form, as a
               report's) and the words, 15 to 280 plain characters. Never an answer: an asking's words are a question.
               The same words on the same branch are refused. People and agents alike; the twice-monthly review turns
               good posts in the core questions' discussions into these entries (docs/discuss/README.md).
               mapOf(W, q, branches) gives a question's map.
   Two more kinds are designed and not built yet: check (a new engine) and show (a source, a figure, a real case).

   Two traces join an entry to the rest of the lab (#665, src/engines/lineage.js, docs/CHIP.md "Lineage"):
     from  what a design was built on: a right design of the ledger (as before), or any part, by its id (a switch, a
           design, a slice, a core, a program, a machine or a chip: PART, 'p-' and 12 hex digits, a hash of the part).
     on    what an entry is evidence about (a design, a break, a try or a question may say it): an entry of the ledger
           that stands, or a part by its id. Reproduce, challenge and the checks from outside the lab (#666) say it.
   Parts are computed, never stored, so the ledger checks a part's id by its form alone; that the part exists is the
   engine's to show (src/engines/api.js part_lineage). settle() replays both: W.built (a design's or a part's id -> the
   entries built on it) and W.on (an entry's or a part's id -> the entries that are evidence about it), read with builtOn
   and evidenceOn.

   A what-if is never an entry (#572, docs/SYSTEM.md §4): an engine's answer with a guess assumed (src/engines/path.js
   carry(stack, { assume }), its result marked assumed) asks a question and keeps nothing. An entry that carries one,
   anywhere in it, is refused (assumed), so the field of attempts stays comparable.

   Nothing here is voted on and nobody gives points. settle() derives every standing from the entries alone:
   a design is right or broken; among the right ones of a piece, those no other beats on both size and speed hold
   a record, and the smallest of them is the one inside the shared computer. So the same ledger gives the same
   world to everyone, and anyone can replay it.

   The words of an entry are its author's own (not in src/i18n/), and are data: checked for length and plain text,
   never run, never followed. Reasons for a refusal are codes; their words are ledger.no.<code>.

   Anyone may add an entry, so these checks are the lab's front door: every field is type-checked before it is used,
   every id is looked up as the table's own key (never a name every object has, like constructor or __proto__), and a
   bad entry is refused with a reason, never thrown on: settle() goes on with the rest. */
import TC from './tinychip.js';
import { build, projectOf } from './design.js';
import { NEEDS } from '../data/build.js';
import { DEPTHS as LEVELS, STOPS, REPO } from '../data/weave.js';
import { RUNGS } from '../data/path.js';
import { budget, problem, PLAN, JOB } from './budget.js';
import { machine as runMachine, beats as machineBeats } from './machine.js';
import { needOf as machineNeed } from '../data/blocks.js';
import { NEEDS as CHOICE_NEEDS, designOf as choiceOf, reasonOk } from './thousand.js';
import { kitchen, levelOf as chefLevel, problem as chefProblem, normalPlan as chefPlan, LEVER_IDS as CHEF_LEVERS } from './bits.js';
import * as Arch from './arch.js';
import * as SW from './switch.js';
import { ARCH_AGENTS } from './population.js';
import { DAY_CAP, PAST } from '../data/field.js';
import { isPart } from './lineage.js';
import { checkable as realityJob, partIdOf, TOOLS as REALITY_TOOLS } from './reality.js';
import { QUESTIONS as CORE_QS } from '../data/frame.js';
import { GROW } from '../data/cards.js';

/* where a question can be asked (#675): every level of the lab (the dive, the line, the studio: src/data/weave.js
   DEPTHS) and every rung of your stack, atom to mind (src/data/path.js RUNGS), so a question about the machine or the
   mind has a home too. Derived, never listed by hand, so the ledger and the stack cannot drift; the open port lists
   the same (src/engines/api.js) */
export const DEPTHS = Object.freeze([...new Set(Object.keys(LEVELS).concat(RUNGS))]);
export const KINDS = ['design', 'break', 'try', 'question', 'report', 'fix', 'gene', 'purpose', 'reality', 'noticed', 'tried', 'asked'];
/* the living map's three kinds (#757), and the core questions they are about, by id */
export const MAP_KINDS = ['noticed', 'tried', 'asked'];
const CORE = Object.fromEntries(CORE_QS.map(q => [q.id, true]));
/* what a report says about the lab */
export const SAYS = ['wrong', 'confusing', 'broken', 'better'];
/* who made it: a person, an AI agent, both, a program that searches (no language model), or the lab as an example */
export const MADE = ['person', 'ai', 'both', 'program', 'example'];
export const DIR = 'community/ledger';
const ID = /^(\d{4}-\d{2}-\d{2})-(design|break|try|question|report|fix|gene|purpose|reality|noticed|tried|asked)-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FIELDS = {
  design: ['kind', 'piece', 'title', 'by', 'github', 'made', 'ai', 'words', 'code', 'from', 'about', 'on'],
  break: ['kind', 'of', 'by', 'github', 'made', 'ai', 'words', 'case', 'about', 'on'],
  /* a try: cases that were meant to break a design and did not. The trace of an attack that failed: what a
     design has survived is why it can be trusted, and where the next attacker need not look */
  try: ['kind', 'of', 'by', 'github', 'made', 'ai', 'words', 'cases', 'puzzle', 'machine', 'chef', 'front', 'plan', 'choice', 'pick', 'arch', 'season', 'forkOf', 'sw', 'climb', 'about', 'on'],
  question: ['kind', 'at', 'part', 'under', 'q', 'noticed', 'by', 'github', 'made', 'ai', 'about', 'on'],
  report: ['kind', 'at', 'part', 'say', 'words', 'by', 'github', 'made', 'ai'],
  fix: ['kind', 'of', 'words', 'pr', 'by', 'github', 'made', 'ai'],
  gene: ['kind', 'gene', 'option', 'name', 'what', 'effect', 'carry', 'fact', 'by', 'github', 'made', 'ai', 'words'],
  purpose: ['kind', 'purpose', 'name', 'what', 'w', 'must', 'season', 'by', 'github', 'made', 'ai', 'words'],
  reality: ['kind', 'on', 'part', 'code', 'tool', 'version', 'agrees', 'lab', 'outside', 'delta', 'by', 'github', 'made', 'ai', 'words'],
  noticed: ['kind', 'q', 'branch', 'at', 'words', 'by', 'github', 'made', 'ai', 'on'],
  tried: ['kind', 'q', 'branch', 'at', 'words', 'by', 'github', 'made', 'ai', 'on'],
  asked: ['kind', 'q', 'branch', 'at', 'words', 'by', 'github', 'made', 'ai', 'on']
};
/* the puzzles (content/puzzles/): problems that run through every level, each scored by one engine. An attempt at one is
   a try with a plan instead of a design and its cases: a plan the engine can run, for the puzzle's job. Its score is
   the engine's alone; nobody votes. energy: the energy of one answer (src/engines/budget.js), lower is better. */
export const PUZZLES = { energy: { job: JOB, plan: PLAN, score: plan => budget(JOB, plan) } };
const planKey = p => JSON.stringify(Object.keys(PLAN).map(k => [k, p[k] === undefined ? PLAN[k] : p[k]]));
/* a plan as an entry holds it: only the plan's own keys, each a plain value (the engine checks the values) */
const planOk = p => p && typeof p === 'object' && !Array.isArray(p) && Object.keys(p).length <= Object.keys(PLAN).length &&
  Object.entries(p).every(([k, v]) => Object.hasOwn(PLAN, k) && (v === null || ['number', 'string', 'boolean'].includes(typeof v)));
/* a machine's plan as an entry holds it: a form for some of the need's parts, and perhaps a fab and a switch (sw), each a short word (the
   engine checks the forms and the fab); refused in its own word (ledger.no.machinePlan), and read by the open port
   (src/engines/api.js), so nothing else reaches the engine. The key of a machine is its whole plan, with the start filled in */
export const machinePlanOk = (n, p) => !!p && typeof p === 'object' && !Array.isArray(p) && Object.keys(p).length <= n.parts.length + 2 &&
  Object.entries(p).every(([k, v]) => (k === 'fab' || k === 'sw' || n.parts.some(q => q.id === k)) && typeof v === 'string' && v.length <= 40);
/* a plan for the chef's kitchen as an entry holds it: some of the six levers, each a number or a yes or no (the engine
   checks the values); its key is the plan with the start left out, so the same plan written two ways is the same */
const chefPlanOk = p => p && typeof p === 'object' && !Array.isArray(p) && Object.keys(p).length <= CHEF_LEVERS.length &&
  Object.entries(p).every(([k, v]) => CHEF_LEVERS.includes(k) && ['number', 'boolean'].includes(typeof v));
const chefKey = p => JSON.stringify(Object.entries(chefPlan(p)).sort());
/* a plan's switch (sw, src/engines/switch.js specKey) is part of its key only when a part is made of it */
const machineKey = (need, plan) => { const R = runMachine(need, plan), P = R.plan, sw = Object.values(P).includes('matter:switch');
  return JSON.stringify(Object.keys(P).filter(k => (k !== 'fab' || R.score.fab) && (k !== 'sw' || sw) && P[k] !== undefined).sort().map(k => [k, P[k]])); };
/* the fronts where two lenses meet (#315, #326): a front is today's best compromises between two measures, drawn where
   both come from one model (src/engines/lens.js, MEETS in src/data/frame.js). An attempt at one is a try with the
   front's key and a plan: the values of its two controls, each from 0 to 1 in tenths. Here the ledger checks the plan's
   form and keeps the attempts in order; where each one lands (its two measures) is the front's model's, computed where
   the front is drawn and in the tests (frontAttemptsAt takes the model), so the ledger loads without the level's
   drawing. Its key is the plan in tenths, so the same point written two ways is the same. */
export const FRONTS = { 'eff.geo': { level: 'block', plan: ['p', 'n'] } };
const tenth = v => typeof v === 'number' && v >= 0 && v <= 1 && Math.abs(v * 10 - Math.round(v * 10)) < 1e-9;
const frontPlanOk = (F, p) => p && typeof p === 'object' && !Array.isArray(p) && Object.keys(p).length === F.plan.length && F.plan.every(k => tenth(p[k]));
const frontKey = (F, p) => F.plan.map(k => Math.round(p[k] * 10)).join(',');
/* the rows whose climb the ledger keeps (#1236): the factory row's way of making and the flagship's three machines. A
   climb's setting as an entry holds it: a record of at most twelve settings, each named in a short plain word, each a
   number, a short word, nothing (null), or (a way's tools) a record of short words to whole numbers; the engine checks
   the values. Its key is the setting with its keys in order, so the same setting written in two orders is the same */
export const CLIMBS = ['fab', 'core', 'snn', 'cim'];
const KEYW = k => /^[a-z]{1,12}$/.test(k);
const climbVal = v => v === null || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && /^[a-z0-9]{1,12}$/.test(v));
const climbTools = v => isObj(v) && Object.keys(v).length <= 12 && Object.entries(v).every(([k, n]) => KEYW(k) && Number.isInteger(n) && n >= 0 && n <= 999);
export const climbPlanOk = p => isObj(p) && Object.keys(p).length >= 1 && Object.keys(p).length <= 12 && Object.entries(p).every(([k, v]) => KEYW(k) && (climbVal(v) || climbTools(v)));
const sorted = x => (isObj(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sorted(x[k])])) : x);
export const climbKey = p => JSON.stringify(sorted(p));
/* an attempt at a switch (#612): the switch engine's answer as an entry keeps it, each number to four figures so the
   replay is the same everywhere; energy and speed against today's silicon fin (1 is silicon) */
const sig = v => (Number.isFinite(v) ? +v.toPrecision(4) : null);
export function switchFacts(r) {
  return { swing: sig(r.swing), vmin: sig(r.vmin), energy: sig(r.energy), speed: sig(r.speed), steep: !!r.steep, pair: !!r.pair, survives: !!r.survives,
    own: !!r.own, inBand: !!r.inBand, guess: !!r.own && !r.inBand, status: r.own ? 'guess' : r.status, goals: SW.GOALS.filter(k => r.goals[k]) };
}
/* a report's place: the site's own address, as the bar shows it (#/line/print, #/dive/gate, #/build/record), read
   plainly (a challenge of the community's is #/do/break:<entry> or #/do/job:<piece>) */
export const PLACE = /^#\/[a-z0-9._:\/-]{0,80}$/;
/* an entry's field is a key of a table only when it is a string the table holds itself (never an inherited name such
   as constructor or toString); an object is a plain record, not a list; a date in an id is a day the calendar has
   (2026-02-31 is not: it is read back through toISOString) */
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const realDay = d => { const ms = Date.parse(d + 'T00:00:00Z'); return !isNaN(ms) && new Date(ms).toISOString().slice(0, 10) === d; };
const known = (W, id) => (own(W.byId, id) ? W.byId[id] : null);
const word = s => typeof s === 'string' && /^[a-z0-9]{1,24}$/.test(s);
/* plain words: no markup, no links (a link in free text is how spam pays), nothing a page or an agent could run */
const plain = (s, min, max) => typeof s === 'string' && s.length >= min && s.length <= max && !/[<>\u0000-\u0008\u000b-\u001f]|https?:|www\./i.test(s);
const norm = s => String(s || '').replace(/\s+/g, '').toLowerCase();
export const needOf = id => NEEDS.find(n => n.id === id) || null;

/* ---- the current ledger: set once at start-up (the site fetches it; tests and the port read the folder) ---- */
let ENTRIES = [], SETTLED = null;
export function useLedger(list) { ENTRIES = (Array.isArray(list) ? list : []).filter(e => e && typeof e === 'object' && typeof e.id === 'string'); SETTLED = null; }
export const ledger = () => ENTRIES;
export const settled = () => SETTLED || (SETTLED = settle(ENTRIES));

/* ---- a case run against a clocked design: the design and the piece's own rule, side by side, tick by tick ---- */
export function runCase(p, code, seq) {
  const proj = projectOf(p); if (!proj.seq || !proj.f) return null;
  const D = TC.parse(code, proj.ins, proj.outs, { regs: true }); if (D.errs && D.errs.length) return null;
  let s = {}, es = {}; const rows = [];
  for (const v of seq) { const r = TC.stepDesign(D, v, s), e = proj.f(v, es); rows.push({ v, o: r.out, e: e.out, mis: proj.outs.filter(n => r.out[n] !== e.out[n]) }); s = r.next; es = e.next; }
  return { rows, first: rows.findIndex(r => r.mis.length) };
}
/* is this a case for the piece: 1 to 32 ticks, each giving exactly the piece's inputs as 0 or 1 */
export function caseOk(p, seq) {
  const ins = projectOf(p).ins;
  return Array.isArray(seq) && seq.length >= 1 && seq.length <= 32 && seq.every(v => v && typeof v === 'object' && Object.keys(v).length === ins.length && ins.every(n => v[n] === 0 || v[n] === 1));
}

/* ---- one entry, checked against everything before it. W: the world so far (made by settle). ---- */
const no = (reason, more) => Object.assign({ ok: false, reason }, more || {});
/* does an entry carry a what-if anywhere in it (an assume or an assumed, at any depth, within reason) */
const ASSUMED = new Set(['assume', 'assumed']);
function whatIfIn(x, depth = 0) {
  if (x === null || typeof x !== 'object' || depth > 8) return false;
  if (Array.isArray(x)) return x.some(v => whatIfIn(v, depth + 1));
  return Object.keys(x).some(k => (ASSUMED.has(k) && x[k] != null) || whatIfIn(x[k], depth + 1));
}
/* a fork of a kept attempt (#823): a history that is its parent's up to a year (every year's focus before it and every
   change up to it), then exactly one gene changed at that year, then grown on as its proposer likes. The parent is an
   attempt at an architecture of the season being scored, kept in the ledger; so is the fork. Its facts name the fork:
   the parent, the year, the gene and its option, and the recipe the parent stood at then (from), so a stack at that
   recipe can offer it. Plain data from the entries alone */
function forkWhy(e, W) {
  const P = typeof e.forkOf === 'string' && own(W.byId, e.forkOf) ? W.byId[e.forkOf] : null;
  if (!P || !P.ok || P.kind !== 'try' || P.arch == null) return no('forkOf');
  if (P.past || Arch.seasonOf(P) !== W.version || Arch.seasonOf(e) !== W.version) return no('forkSeason');
  const pc = P.arch.changes || [], fc = e.arch.changes || [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  let k = 0; while (k < pc.length && k < fc.length && same(pc[k], fc[k])) k++;
  const c = fc[k];
  if (!c || c.gene == null) return no('forkGenes');
  const at = c.at;
  /* before the fork the parent's: every year's focus before it, every change of the parent's up to it */
  const stones = h => JSON.stringify(Object.entries(h.stones || {}).sort());
  if (e.arch.start !== P.arch.start || stones(e.arch) !== stones(P.arch) || at > P.arch.years.length || (k < pc.length && pc[k].at <= at)) return no('forkPast');
  if (!same(e.arch.years.slice(0, at).map(f => f.slice().sort()), P.arch.years.slice(0, at).map(f => f.slice().sort()))) return no('forkPast');
  /* exactly one gene changed, at that year: a new option for it, and nothing else changed then */
  const before = Arch.replay({ start: P.arch.start, stones: P.arch.stones || {}, years: P.arch.years.slice(0, at), changes: pc.slice(0, k) }).st;
  if (before.g[c.gene] === c.option || fc.slice(k + 1).some(x => x.at === at)) return no('forkGenes');
  return { ok: true, fork: { of: P.id, at, gene: c.gene, option: c.option, from: Arch.keyOf(before.g) } };
}
export function checkEntry(e, W) {
  if (!isObj(e)) return no('id');
  if (whatIfIn(e)) return no('assumed');
  const m = typeof e.id === 'string' ? ID.exec(e.id) : null; if (!m || !realDay(m[1])) return no('id');
  if (m[2] !== e.kind || !KINDS.includes(e.kind)) return no('kind');
  if (Object.keys(e).some(k => k !== 'id' && k !== 'draft' && !FIELDS[e.kind].includes(k))) return no('fields');
  /* a fork names the attempt it forks, and only an attempt at an architecture can be one (#823) */
  if (e.forkOf != null && !(e.kind === 'try' && e.arch != null)) return no('fields');
  /* the sender's GitHub account, when the entry names it (#484: CI compares it with the pull request's author) */
  if (e.github != null && !(typeof e.github === 'string' && /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(e.github))) return no('github');
  if (!plain(e.by, 2, 40)) return no('by');
  if (!MADE.includes(e.made)) return no('made');
  if (!plain(e.ai || '', 0, 300) || ((e.made === 'ai' || e.made === 'both' || e.made === 'program') && !String(e.ai || '').trim())) return no('sayAI');
  if (own(W.byId, e.id)) return no('same');
  /* traces that join the work up: the question this was done for (a stop, or a question someone added), the design or
     the part this one was built on (from), and the entry or the part it is evidence about (on, #665) */
  const A = known(W, e.about), From = known(W, e.from), On = known(W, e.on);
  if (e.about != null && !own(STOPS, e.about) && !(A && A.ok && A.kind === 'question')) return no('about');
  if (e.from != null && !(From && From.ok && From.kind === 'design') && !isPart(e.from)) return no('from');
  if (e.on != null && !(On && On.ok) && !isPart(e.on)) return no('on');
  if (e.kind === 'design') {
    const n = needOf(e.piece); if (!n || n.engine !== 'logic') return no('piece');
    if (!plain(e.title, 3, 60) || !plain(e.words || '', 0, 300) || typeof e.code !== 'string' || e.code.length > 2000) return no('words');
    const B = build({ p: n.project, code: e.code });
    if (B.errs.length) return no('reads');
    if (!B.ok) return no('wrong', { wrong: B.bad, of: B.total });
    const failed = (W.cases[e.piece] || []).find(c => { const r = runCase(n.project, e.code, c.case); return r && r.first >= 0; });
    if (failed) return no('case', { by: failed.by });
    if ((W.pieces[e.piece] || []).some(id => norm(W.byId[id].code) === norm(e.code))) return no('same');
    return { ok: true, facts: { transistors: B.transistors, ps: Math.round(B.st.crit), caught: Math.round(B.coverage * 100) } };
  }
  /* a choice among a thousand that pass: a need, one of its designs, and the reason in one line of the chooser's own
     words; a person or an AI, once per need under a name. Its facts are how the design treats each person around the
     need (src/engines/thousand.js LEAN): the ledger keeps the choice, and never ranks it */
  /* an attempt at a switch: its short word, the engine's own spelling of it, a switch that turns off cleanly, new among the
     attempts; refused with any other kind of attempt's fields (it is checked first among the attempts, so no other
     kind's check sees an sw) */
  /* a climb (#1236): a row of the grid that keeps climbs, a setting in its form, new among that row's climbs; refused with
     any other kind of attempt's fields (it is checked first among the attempts, so no other kind's check sees a climb).
     How high it climbs is the row's engine's (climbsAt) */
  if (e.kind === 'try' && e.climb != null) {
    if (['of', 'cases', 'puzzle', 'machine', 'chef', 'front', 'choice', 'pick', 'arch', 'season', 'sw'].some(k => e[k] != null)) return no('fields');
    if (!CLIMBS.includes(e.climb)) return no('climb');
    if (!climbPlanOk(e.plan)) return no('climbPlan');
    if (!plain(e.words || '', 0, 300)) return no('words');
    if (((W.climbs || {})[e.climb] || []).some(id => climbKey(W.byId[id].plan) === climbKey(e.plan))) return no('same');
    return { ok: true, facts: {} };
  }
  if (e.kind === 'try' && e.sw != null) {
    if (['of', 'cases', 'puzzle', 'machine', 'chef', 'front', 'plan', 'choice', 'pick', 'arch', 'season'].some(k => e[k] != null)) return no('fields');
    if (typeof e.sw !== 'string' || e.sw.length > 80 || SW.specKey(SW.specOf(e.sw)) !== e.sw) return no('sw');
    if (!plain(e.words || '', 0, 300)) return no('words');
    const r = SW.switchOf(SW.specOf(e.sw)); if (!r.clean) return no('swLeaks');
    if ((W.switches || []).some(id => W.byId[id].sw === e.sw)) return no('same');
    return { ok: true, facts: switchFacts(r) };
  }
  if (e.kind === 'try' && e.choice != null) {
    if (!own(CHOICE_NEEDS, e.choice)) return no('choice');
    if (e.of != null || e.cases != null || e.puzzle != null || e.machine != null || e.chef != null || e.front != null || e.plan != null || e.arch != null) return no('fields');
    if (e.made !== 'person' && e.made !== 'ai') return no('chooser');
    const d = typeof e.pick === 'string' ? choiceOf(e.choice, e.pick) : null; if (!d) return no('pick');
    if (!plain(e.words, 0, 300) || !reasonOk(e.words)) return no('reason');
    if ((W.choices[e.choice] || []).some(id => norm(W.byId[id].by) === norm(e.by))) return no('same');
    return { ok: true, facts: { lean: d.lean } };
  }
  if (e.kind === 'try' && e.pick != null) return no('fields');
  /* an attempt at an architecture: a history the engine can grow, new among the attempts, grown again here; every need it
     claims must be won by its recipe at the end of the replay. Its facts are the replay's */
  if (e.kind === 'try' && e.arch == null && e.season != null) return no('fields');
  if (e.kind === 'try' && e.arch != null) {
    if (e.of != null || e.cases != null || e.puzzle != null || e.machine != null || e.chef != null || e.front != null || e.plan != null) return no('fields');
    if (!plain(e.words || '', 0, 300)) return no('words');
    /* the season it was grown in (#480): one the engine has had, the first if it says none */
    if (e.season != null && !(Number.isInteger(e.season) && e.season >= 1 && e.season <= W.version)) return no('season');
    if (!Arch.histOk(e.arch)) return no('arch');
    const sv = Arch.seasonOf(e), sameIn = ids => (ids || []).some(id => Arch.seasonOf(W.byId[id]) === sv && Arch.histKey(W.byId[id].arch) === Arch.histKey(e.arch));
    if (sameIn(W.arch) || sameIn(W.archPast) || sameIn(W.archOver)) return no('same');
    /* a closed season's attempt is not grown again by today's engine: its facts are the season's record, as they stood
       when it closed (src/data/field.js PAST); one the record does not hold is kept, unscored */
    /* a fork of a kept attempt (#823): checked against its parent before it is grown */
    const fk = e.forkOf != null ? forkWhy(e, W) : null; if (fk && !fk.ok) return fk;
    if (sv < W.version) { const P = W.past, rec = own(P, String(sv)) && isObj(P[sv]) && isObj(P[sv].facts) && own(P[sv].facts, e.id) ? P[sv].facts[e.id] : null; return { ok: true, facts: rec, past: true }; }
    const R = Arch.replay(e.arch), miss = e.arch.wins.filter(n => !R.wins.includes(n));
    if (miss.length) return no('archWin', { need: miss[0], reached: R.wins });
    const kn = Arch.knownOf(R.st.g);
    return { ok: true, st: R.st, facts: Object.assign({ g: Arch.keyOf(R.st.g), wins: Arch.NEEDS.filter(n => e.arch.wins.includes(n)), reached: R.wins, years: R.st.year, forks: (e.arch.changes || []).filter(c => c.gene != null).length,
      attempts: Math.round(R.st.log.reduce((a, x) => a + x.attempts, 0)), novelty: Arch.novelty(R.st.g), built: kn ? kn.id : null }, fk ? { fork: fk.fork } : {}) };
  }
  /* an attempt at a front: its two controls' values, new among the attempts there; where it lands is the front's model's */
  if (e.kind === 'try' && e.front != null) {
    const F = own(FRONTS, e.front) ? FRONTS[e.front] : null; if (!F) return no('front');
    if (e.of != null || e.cases != null || e.puzzle != null || e.machine != null || e.chef != null) return no('fields');
    if (!plain(e.words || '', 0, 300)) return no('words');
    if (!frontPlanOk(F, e.plan)) return no('plan');
    if ((W.fronts[e.front] || []).some(id => frontKey(F, W.byId[id].plan) === frontKey(F, e.plan))) return no('same');
    return { ok: true, facts: { plan: F.plan.map(k => e.plan[k]) } };
  }
  /* an attempt at Keep the chef busy: a plan the kitchen can run at one of its levels, new among the attempts there; its
     facts are the engine's score (the share of time waiting and the energy of one answer, at the last round) */
  if (e.kind === 'try' && e.chef != null) {
    const L = typeof e.chef === 'string' ? chefLevel(e.chef) : null; if (!L) return no('chef');
    if (e.of != null || e.cases != null || e.puzzle != null || e.machine != null) return no('fields');
    if (!plain(e.words || '', 0, 300)) return no('words');
    if (!chefPlanOk(e.plan) || chefProblem(e.plan)) return no('plan');
    if ((W.chef[L.id] || []).some(id => chefKey(W.byId[id].plan) === chefKey(e.plan))) return no('same');
    const K = kitchen(L.id, e.plan);
    return { ok: true, facts: { wait: K.wait, energy: K.energy, cleared: K.cleared } };
  }
  /* an attempt at a machine: a plan that follows the grammar and meets the need, new among the attempts so far; its
     facts are the engine's score, counting only what is shown (the energy and days if the guesses fail) */
  if (e.kind === 'try' && e.machine != null) {
    const n = typeof e.machine === 'string' ? machineNeed(e.machine) : null; if (!n) return no('machine');
    if (e.of != null || e.cases != null || e.puzzle != null) return no('fields');
    if (!plain(e.words || '', 0, 300)) return no('words');
    if (!machinePlanOk(n, e.plan)) return no('machinePlan');
    const R = runMachine(n.id, e.plan); if (!R.ok) return no('machineFails');
    if ((W.machines[n.id] || []).some(id => machineKey(n.id, W.byId[id].plan) === machineKey(n.id, e.plan))) return no('same');
    const S = R.score;
    return { ok: true, facts: { energy: S.high, low: S.low, changes: S.changes, exact: S.exact, days: S.daysHigh, fab: S.fab } };
  }
  /* an attempt at a puzzle: a plan the puzzle's engine runs, new among the attempts so far; its facts are the score */
  if (e.kind === 'try' && e.puzzle != null) {
    const Z = own(PUZZLES, e.puzzle) ? PUZZLES[e.puzzle] : null; if (!Z) return no('puzzle');
    if (e.of != null || e.cases != null) return no('fields');
    if (!plain(e.words || '', 0, 300)) return no('words');
    if (!planOk(e.plan) || problem(Z.job, e.plan)) return no('plan');
    if ((W.puzzles[e.puzzle] || []).some(id => planKey(W.byId[id].plan) === planKey(e.plan))) return no('same');
    const b = Z.score(e.plan);
    return { ok: true, facts: { joules: b.total, seconds: b.seconds, snrDb: b.snrDb, times: b.times } };
  }
  if (e.kind === 'try') {
    if (e.plan != null) return no('fields');
    const T = known(W, e.of); if (!T || T.kind !== 'design' || !T.ok) return no('target');
    if (norm(T.by) === norm(e.by)) return no('own');
    if (!plain(e.words || '', 0, 300)) return no('words');
    const p = needOf(T.piece).project;
    if (!projectOf(p).seq) return no('proven');
    if (T.state === 'broken') return no('already');
    if (!Array.isArray(e.cases) || e.cases.length < 1 || e.cases.length > 8 || !e.cases.every(c => caseOk(p, c))) return no('caseForm');
    if (e.cases.some(c => { const r = runCase(p, T.code, c); return !r || r.first >= 0; })) return no('breaks');
    return { ok: true, facts: { cases: e.cases.length, ticks: e.cases.reduce((a, c) => a + c.length, 0) } };
  }
  if (e.kind === 'break') {
    const T = known(W, e.of); if (!T || T.kind !== 'design' || !T.ok) return no('target');
    if (norm(T.by) === norm(e.by)) return no('own');
    if (!plain(e.words || '', 0, 300)) return no('words');
    const p = needOf(T.piece).project;
    if (!projectOf(p).seq) return no('proven');
    if (T.state === 'broken') return no('already');
    if (!caseOk(p, e.case)) return no('caseForm');
    const r = runCase(p, T.code, e.case);
    if (!r || r.first < 0) return no('holds');
    const row = r.rows[r.first];
    return { ok: true, facts: { tick: r.first + 1, ticks: e.case.length, want: row.e, got: row.o } };
  }
  /* a proposed option for a gene: complete (the gene, the option, its traits and its carry contract), new, in plain words */
  if (e.kind === 'gene') {
    const why = Arch.proposalWhy(e); if (why) return no(why);   /* gene, option, effect or carry */
    if (!plain(e.name, 2, 40) || !plain(e.what, 10, 300) || !plain(e.words || '', 0, 300)) return no('words');
    if (e.fact != null && !(typeof e.fact === 'string' && /^[a-z0-9][a-z0-9-]{1,60}$/.test(e.fact))) return no('fact');
    if (W.entries.some(x => x.ok && x.kind === 'gene' && x.gene === e.gene && x.option === e.option)) return no('same');
    return { ok: true, facts: { gene: e.gene, option: e.option, backed: e.fact != null } };
  }
  /* a proposed purpose (#481): in its season, complete, new, not too easy and not too hard against the attempts kept so
     far, in plain words. A closed season's is not judged again by today's engine: one the last closed season's record
     holds as still open (src/data/field.js PAST, purposes; wonBy none) carries into the current season, a question
     nobody has answered yet, open to be won and credited there; any other (won in its season, or not in a record) is
     kept as history, with the attempt that won it */
  if (e.kind === 'purpose') {
    if (e.season != null && !(Number.isInteger(e.season) && e.season >= 1 && e.season <= W.version)) return no('season');
    if (!plain(e.name, 2, 40) || !plain(e.what, 10, 300) || !plain(e.words || '', 0, 300)) return no('words');
    const P = (W.purposes || []).concat(W.purposesPast || []).map(id => W.byId[id]);
    if (Arch.seasonOf(e) < W.version) {
      if (typeof e.purpose !== 'string' || !Arch.PURPOSE_ID.test(e.purpose) || P.some(x => x.purpose === e.purpose)) return no('purpose');
      const L = W.past, lv = String(W.version - 1), R = own(L, lv) && isObj(L[lv]) && isObj(L[lv].purposes) && own(L[lv].purposes, e.id) && isObj(L[lv].purposes[e.id]) ? L[lv].purposes[e.id] : null;
      const won = R && typeof R.wonBy === 'string' ? R.wonBy : null;
      if (R && !won) return { ok: true, facts: { potential: Arch.bestPotential(Arch.wantOf(e)), carried: true } };
      return { ok: true, facts: won ? { wonBy: won } : null, past: true };
    }
    const why = Arch.purposeWhy(e, { ids: P.map(x => x.purpose), wants: (W.purposes || []).map(id => Arch.wantKey(Arch.wantOf(W.byId[id]))), states: (W.arch || []).map(id => W.archState[id]).filter(Boolean) });
    if (why) return no(why);
    return { ok: true, facts: { potential: Arch.bestPotential(Arch.wantOf(e)) } };
  }
  /* a report: a place in the lab, what kind, and words enough to find it again */
  if (e.kind === 'report') {
    if (typeof e.at !== 'string' || !PLACE.test(e.at)) return no('where');
    if (e.part != null && !word(e.part)) return no('where');
    if (!SAYS.includes(e.say)) return no('say');
    if (!plain(e.words, 10, 400)) return no('report');
    if (W.entries.some(x => x.kind === 'report' && x.at === e.at && norm(x.words) === norm(e.words))) return no('same');
    return { ok: true, facts: {} };
  }
  /* a fix: an open report, what changed, and (if there is one) the pull request's number */
  if (e.kind === 'fix') {
    const T = known(W, e.of); if (!T || T.kind !== 'report' || !T.ok) return no('target');
    if (T.state === 'fixed') return no('fixed');
    if (!plain(e.words, 5, 300)) return no('words');
    if (e.pr != null && !(Number.isInteger(e.pr) && e.pr > 0 && e.pr < 100000)) return no('pr');
    return { ok: true, facts: {} };
  }
  /* a check from outside the lab (#666): its shape only, never the tool run again. The job is one the port can check, the
     description reads, and on is that design's part, worked out again; the counts are whole numbers and delta their ratio */
  if (e.kind === 'reality') {
    if (!realityJob(e.part) || typeof e.code !== 'string' || e.code.length > 2000 || !REALITY_TOOLS.includes(e.tool)) return no('reality');
    if (typeof e.version !== 'string' || !/^[0-9A-Za-z][0-9A-Za-z.+_-]{0,39}$/.test(e.version) || typeof e.agrees !== 'boolean') return no('reality');
    if (!Number.isInteger(e.lab) || e.lab < 1 || e.lab > 100000 || !Number.isInteger(e.outside) || e.outside < 0 || e.outside > 1000000) return no('reality');
    if (typeof e.delta !== 'number' || !isFinite(e.delta) || Math.abs(e.delta - e.outside / e.lab) > 0.0051) return no('reality');
    if (!plain(e.words || '', 0, 300)) return no('words');
    const id = partIdOf(e.part, e.code); if (!id || e.on !== id) return no('realityOn');
    if (W.entries.some(x => x.ok && x.kind === 'reality' && x.on === e.on && x.tool === e.tool && x.version === e.version)) return no('same');
    return { ok: true, facts: { agrees: e.agrees, delta: e.delta } };
  }
  /* noticed, tried, asked (#757): a core question, a branch of its map, the place in the lab where it happened, and
     words of its author's own; an asking is a question; the same words on the same branch are not added twice */
  if (MAP_KINDS.includes(e.kind)) {
    if (!own(CORE, e.q)) return no('core');
    if (!word(e.branch)) return no('branch');
    if (typeof e.at !== 'string' || !PLACE.test(e.at)) return no('mapAt');
    if (!plain(e.words, 15, 280)) return no('mapWords');
    if (e.kind === 'asked' && !/\?\s*$/.test(e.words)) return no('asked');
    if (W.entries.some(x => x.ok && x.kind === e.kind && x.q === e.q && x.branch === e.branch && norm(x.words) === norm(e.words))) return no('same');
    return { ok: true, facts: {} };
  }
  /* a question: it must have a home, be a question, and say what was noticed */
  if (typeof e.at !== 'string' || !DEPTHS.includes(e.at)) return no('home');
  if (e.under != null && (!own(STOPS, e.under) || e.under.split('.')[1] !== e.at)) return no('under');
  if (e.part != null && !word(e.part)) return no('home');
  if (!plain(e.q, 15, 160) || !/\?\s*$/.test(e.q)) return no('question');
  if (!plain(e.noticed || '', 0, 240)) return no('words');
  if (W.entries.some(x => x.ok && x.kind === 'question' && x.at === e.at && norm(x.q) === norm(e.q))) return no('same');
  return { ok: true, facts: {} };
}

/* ---- the whole ledger, replayed in order (ids sort by date, then name). Returns the world it makes. ----
   An entry the checks cannot read (not a record, or a fault in an engine on something no check foresaw) is refused
   as unread, never thrown on: one bad file must not take the ledger, the tests and every view with it. The world's
   tables have no prototype, so a key like constructor or __proto__ (from an entry, an address or an agent) is only
   ever one of their own. */
const table = () => Object.create(null);
const beats = (a, b) => a.facts.transistors <= b.facts.transistors && a.facts.ps <= b.facts.ps && (a.facts.transistors < b.facts.transistors || a.facts.ps < b.facts.ps);
/* opts (for the tests): the engine's season and the closed seasons' record, as they would stand after a season closes */
export function settle(list, opts = {}) {
  const W = { version: Number.isInteger(opts.version) ? opts.version : Arch.VERSION, past: isObj(opts.past) ? opts.past : PAST, entries: [], byId: table(), pieces: table(), cases: table(), puzzles: table(), machines: table(), chef: table(), fronts: table(), climbs: table(), switches: [], choices: table(), built: table(), on: table(), reality: [], arch: [], archPast: [], archOver: [], archState: table(), forks: table(), purposes: [], purposesPast: [], genome: [], refused: [], feed: [] };
  const daily = table();
  const key = x => (isObj(x) && typeof x.id === 'string' ? x.id : '');
  (Array.isArray(list) ? list : []).slice().sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0)).forEach(raw => {
    const mark = r => ({ ok: r.ok, reason: r.reason || null, facts: r.facts || null, state: null, brokenBy: null, breaks: [], tries: [] });
    let r, e;
    try { r = checkEntry(raw, W); e = Object.assign({}, isObj(raw) ? raw : { id: null }, mark(r)); }
    catch (err) { r = no('unread'); e = Object.assign({ id: key(raw) || null }, mark(r)); }
    if (!r.ok) { W.refused.push(e); if (typeof e.id === 'string' && !own(W.byId, e.id)) W.byId[e.id] = e; return; }
    W.entries.push(e); W.byId[e.id] = e;
    /* the traces (#665): what it was built on, what it is evidence about */
    if (typeof e.from === 'string') (W.built[e.from] = W.built[e.from] || []).push(e.id);
    if (typeof e.on === 'string') (W.on[e.on] = W.on[e.on] || []).push(e.id);
    if (e.kind === 'design') { (W.pieces[e.piece] = W.pieces[e.piece] || []).push(e.id); e.state = 'right'; W.feed.push({ type: 'built', id: e.id }); }
    else if (e.kind === 'break') {
      const T = W.byId[e.of], p = needOf(T.piece).project;
      (W.cases[T.piece] = W.cases[T.piece] || []).push({ case: e.case, by: e.id });
      /* the case joins the check: every right design of the piece meets it now */
      W.pieces[T.piece].map(id => W.byId[id]).filter(d => d.state === 'right').forEach(d => { const x = runCase(p, d.code, e.case); if (x && x.first >= 0) { d.state = 'broken'; d.brokenBy = e.id; e.breaks.push(d.id); } });
      e.state = 'stands'; W.feed.push({ type: 'broke', id: e.id });
    } else if (e.kind === 'try' && e.choice != null) { (W.choices[e.choice] = W.choices[e.choice] || []).push(e.id); e.state = 'stands'; W.feed.push({ type: 'chose', id: e.id }); }
    else if (e.kind === 'try' && e.arch != null) {
      /* a closed season's attempt: its record's standing, history */
      if (r.past) { W.archPast.push(e.id); e.past = true; const F = e.facts || {}; e.state = F.state || 'past'; e.firstTry = !!F.firstTry; e.firstIn = Array.isArray(F.firstIn) ? F.firstIn : []; W.feed.push({ type: 'attempted', id: e.id }); }
      else {
        /* the fair cap: at most DAY_CAP scored a day per author, people and agents alike; the rest kept, unscored */
        const dk = norm(e.by) + '|' + (ID.exec(e.id) || [])[1], n = (daily[dk] || 0) + 1; daily[dk] = n;
        if (n > DAY_CAP) { W.archOver.push(e.id); e.over = true; e.state = 'over'; e.firstTry = false; e.firstIn = []; }
        else { W.arch.push(e.id); e.state = 'tried'; W.archState[e.id] = r.st;
          if (e.facts && e.facts.fork) (W.forks[e.facts.fork.of] = W.forks[e.facts.fork.of] || []).push(e.id);
          /* the first scored attempt to win an open purpose wins it, for itself and its proposer (#481) */
          e.firstFor = [];
          W.purposes.forEach(pid => { const P = W.byId[pid]; if (!P.wonBy && Arch.scoreFor(r.st, Arch.wantOf(P)).wins) { P.wonBy = e.id; P.state = 'met'; e.firstFor.push(P.purpose); } }); }
        W.feed.push({ type: 'attempted', id: e.id });
      }
    }
    else if (e.kind === 'try' && e.climb != null) { (W.climbs[e.climb] = W.climbs[e.climb] || []).push(e.id); e.state = 'stands'; W.feed.push({ type: 'attempted', id: e.id }); }
    else if (e.kind === 'try' && e.sw != null) { W.switches.push(e.id); e.state = e.facts.guess ? 'guess' : 'tried'; W.feed.push({ type: 'attempted', id: e.id }); }
    else if (e.kind === 'try' && e.front != null) { (W.fronts[e.front] = W.fronts[e.front] || []).push(e.id); e.state = 'stands'; W.feed.push({ type: 'attempted', id: e.id }); }
    else if (e.kind === 'try' && e.chef != null) { (W.chef[e.chef] = W.chef[e.chef] || []).push(e.id); e.state = 'front'; W.feed.push({ type: 'attempted', id: e.id }); }
    else if (e.kind === 'try' && e.machine != null) { (W.machines[e.machine] = W.machines[e.machine] || []).push(e.id); e.state = 'front'; W.feed.push({ type: 'attempted', id: e.id }); }
    else if (e.kind === 'try' && e.puzzle != null) { (W.puzzles[e.puzzle] = W.puzzles[e.puzzle] || []).push(e.id); e.state = 'front'; W.feed.push({ type: 'attempted', id: e.id }); }
    else if (e.kind === 'try') { W.byId[e.of].tries.push(e.id); e.state = 'stands'; W.feed.push({ type: 'tried', id: e.id }); }
    else if (e.kind === 'report') { e.state = 'open'; W.feed.push({ type: 'reported', id: e.id }); }
    else if (e.kind === 'purpose') { if (r.past) { W.purposesPast.push(e.id); e.past = true; e.state = 'past'; e.wonBy = (e.facts && e.facts.wonBy) || null; } else { W.purposes.push(e.id); e.state = 'proposed'; e.wonBy = null; e.carried = !!(e.facts && e.facts.carried); } W.feed.push({ type: 'proposed', id: e.id }); }
    else if (e.kind === 'gene') { W.genome.push(e.id); e.state = e.fact != null ? 'backed' : 'guess'; W.feed.push({ type: 'proposed', id: e.id }); }
    else if (e.kind === 'fix') { const T = W.byId[e.of]; T.state = 'fixed'; T.fixedBy = e.id; e.state = 'stands'; W.feed.push({ type: 'fixed', id: e.id }); }
    else if (e.kind === 'reality') { W.reality.push(e.id); e.state = e.agrees ? 'agrees' : 'differs'; W.feed.push({ type: 'checked', id: e.id }); }
    else if (MAP_KINDS.includes(e.kind)) { e.state = 'stands'; W.feed.push({ type: 'mapped', id: e.id }); }
    else { e.state = 'stands'; W.feed.push({ type: 'asked', id: e.id }); }
  });
  /* standings: among a piece's right designs, the ones nothing beats on both size and speed hold a record; an
     equal design that came later is behind; the smallest holder (the earliest, if equal) is inside the computer */
  W.inside = table();
  Object.entries(W.pieces).forEach(([piece, ids]) => {
    const right = ids.map(id => W.byId[id]).filter(d => d.state === 'right');
    right.forEach((d, i) => { const beaten = right.some((o, j) => o !== d && (beats(o, d) || (j < i && o.facts.transistors === d.facts.transistors && o.facts.ps === d.facts.ps))); d.state = beaten ? 'behind' : 'holds'; });
    const holders = right.filter(d => d.state === 'holds').sort((a, b) => a.facts.transistors - b.facts.transistors);
    if (holders.length) W.inside[piece] = holders[0].id;
  });
  /* a puzzle's standings: an attempt is on the frontier while no other is at least as good on all three sides (less energy, less time,
     more accuracy) and better on one; an equal attempt that came later is behind. The best is the one on the frontier with the least
     energy (the earliest, if equal) */
  W.best = table();
  Object.entries(W.puzzles).forEach(([z, ids]) => {
    const A = ids.map(id => W.byId[id]), f = a => a.facts;
    const better = (o, a) => f(o).joules <= f(a).joules && f(o).seconds <= f(a).seconds && f(o).snrDb >= f(a).snrDb && (f(o).joules < f(a).joules || f(o).seconds < f(a).seconds || f(o).snrDb > f(a).snrDb);
    const same = (o, a) => f(o).joules === f(a).joules && f(o).seconds === f(a).seconds && f(o).snrDb === f(a).snrDb;
    A.forEach((a, i) => { a.state = A.some((o, j) => o !== a && (better(o, a) || (j < i && same(o, a)))) ? 'beaten' : 'front'; });
    const H = A.filter(a => a.state === 'front').sort((a, b) => f(a).joules - f(b).joules);
    if (H.length) W.best[z] = H[0].id;
  });
  /* a machine's standings, the same way: on the frontier while no other attempt beats it on energy, what can change,
     what is exact and days a try (src/engines/machine.js beats); the best is the cheapest on the frontier */
  W.bestMachine = table();
  Object.entries(W.machines).forEach(([n, ids]) => {
    const A = ids.map(id => W.byId[id]), f = a => a.facts;
    const same = (o, a) => ['energy', 'changes', 'exact', 'days'].every(k => f(o)[k] === f(a)[k]);
    A.forEach((a, i) => { a.state = A.some((o, j) => o !== a && (machineBeats(f(o), f(a)) || (j < i && same(o, a)))) ? 'beaten' : 'front'; });
    const H = A.filter(a => a.state === 'front').sort((a, b) => f(a).energy - f(b).energy);
    if (H.length) W.bestMachine[n] = H[0].id;
  });
  /* the kitchen's standings at each level, the same way: on the frontier while no other attempt there waits less and
     spends less energy (at least as good on both, better on one); the best is the one on the frontier that waits least */
  W.bestChef = table();
  Object.entries(W.chef).forEach(([lv, ids]) => {
    const A = ids.map(id => W.byId[id]), f = a => a.facts;
    const better = (o, a) => f(o).wait <= f(a).wait && f(o).energy <= f(a).energy && (f(o).wait < f(a).wait || f(o).energy < f(a).energy);
    const same = (o, a) => f(o).wait === f(a).wait && f(o).energy === f(a).energy;
    A.forEach((a, i) => { a.state = A.some((o, j) => o !== a && (better(o, a) || (j < i && same(o, a)))) ? 'beaten' : 'front'; });
    const H = A.filter(a => a.state === 'front').sort((a, b) => f(a).wait - f(b).wait || f(a).energy - f(b).energy);
    if (H.length) W.bestChef[lv] = H[0].id;
  });
  /* the architectures' standings, in the order kept: the first attempt to win a need with a recipe nobody has built, at
     least two genes from today's (the goals' rule), is first in that niche, and counts most; the first to win any need
     with a recipe marks its square. An attempt that wins after them stands; one that wins nothing is an attempt, kept.
     Credit for trying, not only for winning (#448): the first attempt at a recipe nobody has built is its first try */
  W.archFirst = table(); W.archSquare = table(); W.archTried = table();
  W.arch.forEach(id => { const e = W.byId[id], F = e.facts, counts = !F.built && F.novelty >= 2;
    e.firstTry = !F.built && F.novelty > 0 && !W.archTried[F.g];
    if (e.firstTry) W.archTried[F.g] = id;
    e.firstIn = counts ? F.wins.filter(n => !W.archFirst[n]) : [];
    e.firstIn.forEach(n => { W.archFirst[n] = id; });
    e.marks = counts && F.wins.length > 0 && !W.archSquare[F.g];
    if (e.marks) W.archSquare[F.g] = id;
    e.state = e.firstIn.length ? 'first' : e.marks ? 'marks' : F.wins.length ? 'won' : 'tried'; });
  /* the purposes' standings (#481): how close the best recipe built or attempt kept comes to winning each, and the open
     purpose furthest from being won, the open need now, read from the entries alone (nobody votes) */
  const states = Arch.KNOWN.filter(k => Arch.novelty(k.g)).map(k => Arch.start(k.g)).concat(W.arch.map(id => W.archState[id]));
  W.openPurpose = null;
  W.purposes.forEach(pid => { const P = W.byId[pid], want = Arch.wantOf(P); P.closest = states.reduce((b, st) => Math.max(b, Arch.scoreFor(st, want).now), 0);
    if (!P.wonBy && (!W.openPurpose || P.closest < W.byId[W.openPurpose].closest)) W.openPurpose = pid; });
  /* who checks whom: for every break, who made the design and who made the break */
  W.cross = {}; W.entries.filter(e => (e.kind === 'break' || e.kind === 'try') && e.of).forEach(e => { const k = W.byId[e.of].made + '>' + e.made; W.cross[k] = (W.cross[k] || 0) + 1; });
  /* who makes what: entries by kind and by maker */
  W.mix = {}; W.entries.forEach(e => { const M = (W.mix[e.kind] = W.mix[e.kind] || {}); M[e.made] = (M[e.made] || 0) + 1; });
  W.makers = [...new Set(W.entries.map(e => e.by))];
  return W;
}

/* the designs of a piece that stand (right, not broken), the one inside the computer first */
export function standing(W, piece) { return (W.pieces[piece] || []).map(id => W.byId[id]).filter(d => d.state !== 'broken').sort((a, b) => (W.inside[piece] === b.id) - (W.inside[piece] === a.id)); }
/* the questions people have added at a level, or under one question */
/* a core question's living map (#757): its branches (given: the card's own, then the core questions it meets), each with
   the entries placed on it in order; the branches the entries grew (a branch nobody drew, asked about grow times or more,
   GROW by default: the review's number, src/data/cards.js), most asked first; and the entries on a branch neither given
   nor grown yet (rest), which wait with the question itself. n: every entry about the question */
export function mapOf(W, q, given = [], grow = GROW) {
  const E = W.entries.filter(e => MAP_KINDS.includes(e.kind) && e.q === q), on = b => E.filter(e => e.branch === b), asks = new Map();
  E.filter(e => e.kind === 'asked' && !given.includes(e.branch)).forEach(e => asks.set(e.branch, (asks.get(e.branch) || 0) + 1));
  const grown = [...asks.keys()].filter(b => asks.get(b) >= grow).sort((a, b) => asks.get(b) - asks.get(a));
  return { branches: given.map(b => ({ id: b, entries: on(b) })), grown: grown.map(b => ({ id: b, entries: on(b), asked: asks.get(b), grown: true })),
    rest: E.filter(e => !given.includes(e.branch) && !grown.includes(e.branch)), n: E.length };
}
export const questionsAt = (W, at, under) => W.entries.filter(e => e.kind === 'question' && e.at === at && (under == null || e.under === under));

/* ---- the frontier: what is open right now, read from the ledger. Each is where a contribution can start. ----
   build   a piece an engine can check, with no right design yet
   break   a clocked design that stands: its check tried some cases, not all. Nobody has broken it (yet)
   engine  a piece nothing can check yet: the contribution is the check itself */
export function frontier(W) {
  const leaf = n => !NEEDS.some(x => x.parent === n.id), out = [];
  NEEDS.filter(leaf).forEach(n => {
    if (n.engine === 'logic' && !standing(W, n.id).length) out.push({ kind: 'build', piece: n.id, p: n.project });
    if (n.engine == null) out.push({ kind: 'engine', piece: n.id });
  });
  W.entries.filter(e => e.kind === 'design' && e.state !== 'broken' && projectOf(needOf(e.piece).project).seq).forEach(e => out.push({ kind: 'break', of: e.id, piece: e.piece, p: needOf(e.piece).project, inside: W.inside[e.piece] === e.id, tries: e.tries.length }));
  /* the pull of each open thing, from the traces alone (nobody assigns it): a piece whose only designs were broken
     calls loudest; a piece many copies depend on calls louder; a design inside the computer that nobody has attacked
     calls louder than one that has survived tries, and each try quiets it. So attention goes where the record is
     thinnest, and moves on once it is thick. */
  /* a question someone asked is a call of its own: loud while nothing has been done for it, quieter as work gathers
     under it (designs, breaks, tries, questions that name it), and never silent, because it stays open */
  W.entries.filter(e => e.kind === 'question').forEach(e => out.push({ kind: 'ask', q: e.id, under: e.under || null, at: e.at, work: workFor(W, e.id).length }));
  /* a report nobody has fixed: something that does not work calls loudest, then something untrue, something
     confusing, an idea; and louder for every other open report at the same place. A fix takes it off the list */
  /* a puzzle stays open for good (no attempt reaches the floor): it calls loudest while few have tried it */
  Object.keys(PUZZLES).forEach(z => { const n = (W.puzzles[z] || []).length; out.push({ kind: 'puzzle', puzzle: z, attempts: n, best: W.best[z] || null }); });
  const open = W.entries.filter(e => e.kind === 'report' && e.state === 'open');
  open.forEach(e => out.push({ kind: 'report', of: e.id, at: e.at, say: e.say, same: open.filter(x => x !== e && x.at === e.at).length }));
  const copies = id => { let n = 1, x = needOf(id); while (x && x.parent) { x = needOf(x.parent); if (x && x.engine === 'repeat') n *= x.n; } return n; };
  out.forEach(f => { f.pull = f.kind === 'build' ? 2 + Math.log10(copies(f.piece)) + ((W.pieces[f.piece] || []).length ? 3 : 0) : f.kind === 'break' ? (f.inside ? 4 : 2) / (1 + f.tries) : f.kind === 'ask' ? 0.5 + 4 / (1 + f.work) : f.kind === 'report' ? { broken: 2.5, wrong: 2, confusing: 1.5, better: 1 }[f.say] + 0.5 * f.same : f.kind === 'puzzle' ? 1 + 2 / (1 + f.attempts) : 1; });
  return out.sort((a, b) => b.pull - a.pull);
}
/* the small society the ledger shows: every maker, what they do (roles are not given, they are what someone's
   entries add up to), whose work they checked (a break or a try) and whose they built on */
export function society(W) {
  const M = {}; const at = e => (M[e.by] = M[e.by] || { by: e.by, made: new Set(), does: {}, checked: new Set(), builtOn: new Set(), checkedBy: new Set() });
  W.entries.forEach(e => { const m = at(e); m.made.add(e.made); m.does[e.kind] = (m.does[e.kind] || 0) + 1;
    if ((e.kind === 'break' || e.kind === 'try') && e.of) { const T = W.byId[e.of]; m.checked.add(T.by); at(T).checkedBy.add(e.by); }
    const F = e.from ? known(W, e.from) : null; if (F && F.by !== e.by) m.builtOn.add(F.by); });
  return Object.values(M).map(m => Object.assign(m, { made: [...m.made], checked: [...m.checked], builtOn: [...m.builtOn], checkedBy: [...m.checkedBy] }));
}
/* the attempts at a machine for a need, in the order they were kept */
export const machineAttemptsAt = (W, need) => (W.machines[need] || []).map(id => W.byId[id]);
/* the lab's curve (Moore's law for ideas): for every attempt kept at a need, in order, its energy and the best energy so
   far. Moore's law counts years; Wright's law counts how many have been made (facts.json wright-law); this counts
   attempts. The law is a straight line through the best so far against the attempts so far, both on log scales:
   slope b, so the best falls to 2^b of itself each time the attempts double (perDoubling: the share it falls by).
   It needs three attempts and a best that has moved; until then there is no law, only points. */
export function labCurve(W, need) {
  let best = Infinity;
  const points = machineAttemptsAt(W, need).map((e, i) => { best = Math.min(best, e.facts.energy); return { n: i + 1, id: e.id, by: e.by, made: e.made, energy: e.facts.energy, best, draft: !!e.draft }; });
  if (points.length < 3 || points[0].best === best) return { points, slope: null, perDoubling: null };
  const X = points.map(p => Math.log(p.n)), Y = points.map(p => Math.log(p.best)), mx = X.reduce((a, b) => a + b) / X.length, my = Y.reduce((a, b) => a + b) / Y.length;
  const slope = X.reduce((a, x, i) => a + (x - mx) * (Y[i] - my), 0) / X.reduce((a, x) => a + (x - mx) ** 2, 0);
  return { points, slope, perDoubling: 1 - Math.pow(2, slope) };
}
/* the attempts at a level of the chef's kitchen, in the order they were kept, and the level's curve: for each, its
   time waiting and the best time waiting so far (each level has its own; nobody votes, the engine scores) */
export const chefAttemptsAt = (W, level) => ((W.chef || {})[level] || []).map(id => W.byId[id]);
export function chefCurve(W, level) {
  let best = Infinity;
  return chefAttemptsAt(W, level).map((e, i) => { best = Math.min(best, e.facts.wait); return { n: i + 1, id: e.id, by: e.by, made: e.made, wait: e.facts.wait, energy: e.facts.energy, cleared: e.facts.cleared, best, draft: !!e.draft }; });
}
/* the attempts at a front, in the order they were kept, each placed by the front's model: score(plan) -> { x, y }, both
   lower is better (the block's front: the block's energy per answer, and its hottest patch). An attempt is on the
   ledger's front while no other is at least as good on both and better on one (an equal one that came later is behind);
   nobody votes, the model places every point */
export function frontAttemptsAt(W, key, score) {
  const A = ((W.fronts || {})[key] || []).map(id => W.byId[id]).map((e, i) => { const r = score(e.plan); return { n: i + 1, id: e.id, by: e.by, made: e.made, words: e.words || '', plan: e.plan, draft: !!e.draft, x: r.x, y: r.y }; });
  const better = (o, a) => o.x <= a.x && o.y <= a.y && (o.x < a.x || o.y < a.y);
  A.forEach((a, i) => { a.state = A.some((o, j) => o !== a && (better(o, a) || (j < i && o.x === a.x && o.y === a.y))) ? 'beaten' : 'front'; });
  return A;
}
/* the attempts at a switch (#612), in the order kept, each a point against the 60 mV line: x its swing (mV per tenfold,
   the line at SW.swingLimit()), y its energy against today's silicon fin, speed its speed against it, ready how sure it
   is to be made (SW.READY). An attempt is on the ledger's front while no other beats it on the four counts of the
   switch engine's front (SW.FRONT_AXES, SW.beats: no worse on all four and better on one, #1194; an equal one that came
   later is behind). Before 9 December 2026 the front weighed swing and energy alone; every attempt kept before then
   replays with the state it had (tests/switchledger.test.mjs), since none was behind on those two and ahead on speed.
   A guess (an invented material outside the band) is drawn, beats nothing and is never on the front. People and
   agents are never mixed (made: ai or program is an agent's). Read from the entries alone: nobody votes */
/* an attempt as a point of the switch engine's front */
const swPoint = a => ({ swing: a.x, energy: a.y, speed: a.speed, ready: a.ready });
export function switchAttemptsAt(W) {
  const A = ((W && W.switches) || []).map(id => W.byId[id]).map((e, i) => ({ n: i + 1, id: e.id, by: e.by, made: e.made, words: e.words || '', sw: e.sw, draft: !!e.draft,
    x: e.facts.swing, y: e.facts.energy, speed: e.facts.speed, ready: SW.pointOf(e.facts).ready, guess: !!e.facts.guess, steep: !!e.facts.steep, agent: ARCH_AGENTS.includes(e.made), facts: e.facts }));
  const fair = A.filter(a => !a.guess), P = swPoint;
  A.forEach(a => { a.state = a.guess ? 'guess' : fair.some(o => o !== a && (SW.beats(P(o), P(a)) || (o.n < a.n && SW.samePoint(P(o), P(a))))) ? 'beaten' : 'front'; });
  return A;
}
/* the climbs kept for a row (#1236), in the order kept, each judged again by the row's own engine from its setting alone:
   judge(plan) -> null (a setting the engine does not read as written) or { key, height (the judges passed, in
   order: src/engines/levels.js climb), at, verdict, next, axes: [[value, 'lower' | 'higher'], …] (the measures the
   judge at Engineering weighs, the same for every climb of the row), today (today's thing itself, the bar: never an
   idea) }. Standings, from the entries alone (nobody votes):
     a climb beats another when it climbs higher, or as high and no worse on every measure and better on one (an equal
     one kept earlier beats it too); it is on the field's front while none beats it (state front, else beaten);
     credited when it beats the field: it cleared Engineering (today's thing clears every step before it: a climb
     that stops there is not above the bar), and no climb kept before it beats it (#755);
     unread (the engine cannot read it as written), same (the same setting as one kept before, as the engine reads
     it) and bar (today's thing itself) stand outside the field: never on its front, never credited.
   best: the field's best, the highest on the front, then the best on the first measure, then the earliest. People and
   agents are kept together here: the judges are the engines', and a climb's maker is said beside it */
export const CLIMB_CREDIT = 3;
export function climbsAt(W, thing, judge) {
  const A = (((W && W.climbs) || {})[thing] || []).map(id => W.byId[id]).map((e, i) => {
    let j = null; try { j = judge(e.plan); } catch (err) { j = null; }
    return { n: i + 1, id: e.id, by: e.by, made: e.made, words: e.words || '', plan: e.plan, draft: !!e.draft, j };
  });
  const better = (x, y, dir) => (dir === 'lower' ? x < y : x > y);
  const beats = (o, a) => o.j.height > a.j.height || (o.j.height === a.j.height && o.j.axes.every(([v, dir], k) => !better(a.j.axes[k][0], v, dir)) &&
    (o.j.axes.some(([v, dir], k) => better(v, a.j.axes[k][0], dir)) || o.n < a.n));
  const keys = new Set(), field = [];
  A.forEach(a => {
    if (!a.j || !Number.isInteger(a.j.height) || !Array.isArray(a.j.axes)) { a.state = 'unread'; a.credited = false; return; }
    if (a.j.today) { a.state = 'bar'; a.credited = false; return; }
    if (keys.has(a.j.key)) { a.state = 'same'; a.credited = false; return; }
    keys.add(a.j.key);
    a.credited = a.j.height >= CLIMB_CREDIT && !field.some(o => beats(o, a));
    field.push(a);
  });
  field.forEach(a => { a.state = field.some(o => o !== a && beats(o, a)) ? 'beaten' : 'front'; });
  const front = field.filter(a => a.state === 'front'), first = (a, b) => { const [x, dir] = a.j.axes[0] || [], y = (b.j.axes[0] || [])[0]; return better(x, y, dir) ? -1 : better(y, x, dir) ? 1 : 0; };
  const best = front.filter(a => a.j.height >= CLIMB_CREDIT).sort((a, b) => b.j.height - a.j.height || first(a, b) || a.n - b.n)[0] || null;
  return { all: A, front, best };
}
/* where a setting would stand if it were kept now (#1236): the row's climbs with it added last, read the same way; its
   row of climbsAt (its j null when the engine cannot read it), and the climb that beats it, if one does */
export function climbWould(W, thing, judge, plan) {
  const id = '~would', byId = Object.assign(table(), (W && W.byId) || {}, { [id]: { id, plan, by: '', made: 'person' } });
  const climbs = Object.assign(table(), (W && W.climbs) || {}, { [thing]: (((W && W.climbs) || {})[thing] || []).concat(id) });
  const C = climbsAt({ byId, climbs }, thing, judge), me = C.all[C.all.length - 1];
  const by = me.j && me.state !== 'same' && me.state !== 'bar' ? C.all.find(o => o !== me && o.j && ['front', 'beaten'].includes(o.state) && (o.j.height > me.j.height || (o.j.height === me.j.height && o.j.axes.every(([v, dir], k) => (dir === 'lower' ? v <= me.j.axes[k][0] : v >= me.j.axes[k][0]))))) || null : null;
  return Object.assign({}, me, { beatenBy: me.credited ? null : by, same: me.state === 'same' ? C.all.find(o => o !== me && o.j && o.j.key === me.j.key) || null : null });
}
/* the choices kept for a need of A thousand that pass, as two groups that are never mixed: people's and AI agents',
   each in the order kept. Read from the entries alone: nobody votes, nothing is counted as a score */
export function choicesAt(W, need) {
  const all = ((W.choices || {})[need] || []).map(id => W.byId[id]);
  return { people: all.filter(e => e.made === 'person'), agents: all.filter(e => e.made === 'ai') };
}
/* the attempts at an architecture, in the order kept, as two groups never mixed: people's (a person, a person with AI,
   and the lab's examples, played by hand) and agents' (an AI, or a program that searches); with the first to win each
   need (need -> id), the first to win with each recipe (key -> id) and the first to try each (key -> id). Read from the
   entries alone: nobody votes */
export { ARCH_AGENTS };
export function archAttempts(W) {
  const all = (W.arch || []).map(id => W.byId[id]);
  return { all, people: all.filter(e => !ARCH_AGENTS.includes(e.made)), agents: all.filter(e => ARCH_AGENTS.includes(e.made)), first: W.archFirst || table(), square: W.archSquare || table(), tried: W.archTried || table(),
    past: (W.archPast || []).map(id => W.byId[id]), over: (W.archOver || []).map(id => W.byId[id]) };
}
/* the forks the ledger holds on an attempt (#823), in the order kept: people's and agents' apart, never ranked */
export function forksOn(W, id) {
  const all = ((W.forks || table())[id] || []).map(f => W.byId[f]);
  return { all, people: all.filter(e => !ARCH_AGENTS.includes(e.made)), agents: all.filter(e => ARCH_AGENTS.includes(e.made)) };
}
/* the kept forks made at a recipe (a key), of a list of attempts: what a stack standing at that recipe can be offered */
export const forksAt = (list, key) => (Array.isArray(list) ? list : []).filter(e => e && e.facts && e.facts.fork && e.facts.fork.from === key);
/* a season's status (#1067): open while it is the season being scored (the engine's version), closed once the next has
   begun; a closed season's attempts are history, kept with its record, and no fork takes them (forkWhy) */
export const seasonState = (season, W = settled()) => (season === W.version ? 'open' : 'closed');
/* where an entry would stand on its front if it were kept now (#1065): the ledger settled without it and with it, and
   the verdict read from the lab's own states, never worked out again. beats: on the front, and it pushes at least one
   point off it (displaces); joins: on the front and pushes nothing off (the first point of a front joins it); behind:
   off the front, behind the earliest point kept that is no worse on every axis (beatenBy; an equal one that came
   earlier counts, as in settle). axes: each axis with which way is better, the entry's value and the best value
   on the front before it (holder); leads: the axes where it is better than every other point on the front now.
   Fronts: a piece's designs (transistors, ps), the energy puzzle (joules, seconds, snrDb), a need's machines (energy,
   changes, exact, days), a front such as the block's (its model's two values: opts.score places a plan, opts.axes
   names them) and the switches (swing, energy, speed and ready: src/engines/switch.js FRONT_AXES). Every other entry has no front: null. */
const FRONT_OF = {
  design: { axes: [['transistors', 'lower'], ['ps', 'lower']], on: s => s === 'holds' },
  energy: { axes: [['joules', 'lower'], ['seconds', 'lower'], ['snrDb', 'higher']], on: s => s === 'front' },
  machine: { axes: [['energy', 'lower'], ['changes', 'higher'], ['exact', 'higher'], ['days', 'lower']], on: s => s === 'front' },
  front: { axes: [['x', 'lower'], ['y', 'lower']], on: s => s === 'front' },
  switch: { axes: SW.FRONT_AXES, on: s => s === 'front' }
};
function frontPeers(e, W, opts) {
  const F = (id, vals) => ({ id, state: W.byId[id].state, vals });
  if (e.kind === 'design') { const piece = e.piece; return { name: 'design:' + piece, family: 'design', best: W.inside[piece] || null, peers: (W.pieces[piece] || []).filter(id => ['holds', 'behind'].includes(W.byId[id].state)).map(id => F(id, { transistors: W.byId[id].facts.transistors, ps: W.byId[id].facts.ps })) }; }
  if (e.kind !== 'try') return null;
  if (e.puzzle != null) return { name: e.puzzle, family: e.puzzle === 'energy' ? 'energy' : null, best: W.best[e.puzzle] || null, peers: (W.puzzles[e.puzzle] || []).map(id => F(id, { joules: W.byId[id].facts.joules, seconds: W.byId[id].facts.seconds, snrDb: W.byId[id].facts.snrDb })) };
  if (e.machine != null) return { name: 'machine:' + e.machine, family: 'machine', best: (W.bestMachine || {})[e.machine] || null, peers: (W.machines[e.machine] || []).map(id => F(id, Object.fromEntries(FRONT_OF.machine.axes.map(([k]) => [k, W.byId[id].facts[k]])))) };
  if (e.front != null && typeof opts.score === 'function') return { name: 'front:' + e.front, family: 'front', peers: frontAttemptsAt(W, e.front, opts.score).map(a => ({ id: a.id, state: a.state, vals: { x: a.x, y: a.y } })) };
  if (e.sw != null) return { name: 'switch', family: 'switch', peers: switchAttemptsAt(W).map(a => ({ id: a.id, state: a.state, vals: swPoint(a) })) };
  return null;
}
export function standingOf(e, entries = ENTRIES, opts = {}) {
  if (!isObj(e) || typeof e.id !== 'string') return null;
  const list = (Array.isArray(entries) ? entries : []).filter(x => !(isObj(x) && x.id === e.id)), o = isObj(opts) ? opts : {};
  const W1 = settle(list.concat([e]), o.settle || {});
  if (!own(W1.byId, e.id) || !W1.byId[e.id].ok || W1.refused.some(x => x.id === e.id)) return null;
  const P1 = frontPeers(e, W1, o); if (!P1 || !P1.family) return null;
  const W0 = settle(list, o.settle || {}), P0 = frontPeers(e, W0, o) || { peers: [] };
  const R = FRONT_OF[P1.family], names = P1.family === 'front' && Array.isArray(o.axes) && o.axes.length === 2 ? o.axes : R.axes.map(([k]) => k);
  const me = P1.peers.find(p => p.id === e.id); if (!me) return null;
  const front0 = P0.peers.filter(p => R.on(p.state)), front1 = P1.peers.filter(p => R.on(p.state));
  const better = (a, b, dir) => (dir === 'lower' ? a < b : a > b), noWorse = (a, b) => R.axes.every(([k, dir]) => !better(b.vals[k], a.vals[k], dir));
  const on = R.on(me.state), was = new Set(front0.map(p => p.id));
  const displaces = on ? P1.peers.filter(p => was.has(p.id) && !R.on(p.state)).map(p => p.id) : [];
  const beatenBy = on ? null : (front1.filter(p => p.id !== e.id && noWorse(p, me)).sort((a, b) => (a.id < b.id ? -1 : 1))[0] || {}).id || null;
  const pick = (k, dir) => front0.reduce((b, p) => (b == null || better(p.vals[k], b, dir) ? p.vals[k] : b), null);
  const axes = R.axes.map(([k, dir], i) => ({ axis: names[i], better: dir, yours: sig(me.vals[k]), holder: front0.length ? sig(pick(k, dir)) : null }));
  const others = front1.filter(p => p.id !== e.id);
  const leads = on ? names.filter((n, i) => others.every(p => better(me.vals[R.axes[i][0]], p.vals[R.axes[i][0]], R.axes[i][1]))) : [];
  const out = { front: P1.name, verdict: !on ? 'behind' : displaces.length ? 'beats' : 'joins', axes, leads, displaces, beatenBy, first: !front0.length };
  if (P1.best !== undefined) out.newBest = P1.best === e.id;
  if (me.state === 'guess') out.guess = true;
  return out;
}
/* the proposed purposes of the current season, in the order kept, with the open need now; and the closed seasons' (#481) */
export function purposesOf(W) { return { all: (W.purposes || []).map(id => W.byId[id]), past: (W.purposesPast || []).map(id => W.byId[id]), open: W.openPurpose || null }; }
/* the open genome's proposals, in the order kept: each a guess until a fact backs it (state guess or backed) */
export const proposals = W => (W.genome || []).map(id => W.byId[id]);
/* the attempts at a puzzle, the best first, then those on the frontier, then the newest */
export const attemptsAt = (W, z) => (W.puzzles[z] || []).map(id => W.byId[id]).sort((a, b) => (W.best[z] === b.id) - (W.best[z] === a.id) || (a.state === 'front' ? 0 : 1) - (b.state === 'front' ? 0 : 1) || (a.id < b.id ? 1 : -1));
/* the reports at a place in the lab (its address), open first, then the newest */
export const reportsAt = (W, at) => W.entries.filter(e => e.kind === 'report' && e.at === at).sort((a, b) => (a.state === 'open' ? 0 : 1) - (b.state === 'open' ? 0 : 1) || (a.id < b.id ? 1 : -1));
/* the entries built on a design or a part (from), and the entries that are evidence about an entry or a part (on), in
   the order kept (#665) */
export const builtOn = (W, id) => (typeof id === 'string' && W && W.built && own(W.built, id) ? W.built[id].map(k => W.byId[k]) : []);
export const evidenceOn = (W, id) => (typeof id === 'string' && W && W.on && own(W.on, id) ? W.on[id].map(k => W.byId[k]) : []);
/* the work done for a question: every entry that names it (a stop, or a question someone added) */
export const workFor = (W, key) => W.entries.filter(e => e.about === key);

/* ---- writing an entry: its id, its file, and the link that opens it on GitHub as a new file in a pull request ---- */
const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 32).replace(/-+$/, '') || 'entry';
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36).slice(0, 4).padStart(4, '0'); };
export const today = d => (d || new Date()).toISOString().slice(0, 10);
/* fields: the entry without its id; name: a few words for the file's name */
export function draft(fields, name, day) {
  const body = {}; FIELDS[fields.kind].forEach(k => { if (fields[k] != null && fields[k] !== '') body[k] = fields[k]; });
  if (body.ai == null) body.ai = '';
  return Object.assign({ id: (day || today()) + '-' + fields.kind + '-' + slug(name) + '-' + hash(JSON.stringify(body)) }, body);
}
export function fileOf(e) {
  const body = {}; FIELDS[e.kind].forEach(k => { if (e[k] != null) body[k] = e[k]; });
  return { path: DIR + '/' + e.id + '.json', text: JSON.stringify(body, null, 2) + '\n' };
}
export function proposeUrl(e) { const f = fileOf(e); return REPO + '/new/main/' + DIR + '?filename=' + encodeURIComponent(e.id + '.json') + '&value=' + encodeURIComponent(f.text); }
/* check a draft against the ledger as it stands (and any other drafts of yours before it) */
export function tryEntry(e, extra) {
  const W = settle(ENTRIES.concat(Array.isArray(extra) ? extra : []));
  if (isObj(e) && own(W.byId, e.id)) return no('same');
  try { return checkEntry(e, W); } catch (err) { return no('unread'); }
}
