/* The open port: the lab's engines as tools any AI agent (or person, or program) can call, so agents
   design with the community instead of the lab running an AI of its own. Pure logic, no DOM. The MCP
   server (scripts/mcp.mjs) wraps these functions; so could anything else. Words come from src/i18n/en/
   through t(), so an agent reads the same job and the same verdicts a visitor does.

   Every tool returns plain data. Nothing here posts anywhere: a proposal is checked against the ledger
   (src/engines/ledger.js) and comes back as the entry's file and the link that opens it in a pull request,
   so a person stays in the loop. */
import { t, has } from '../core/i18n.js';
import { REPO, STOPS, partWord } from '../data/weave.js';
import { INSIDE, stopsAt } from '../data/places.js';
import { fieldAtLevel, fieldAtPlace } from '../data/questions.js';
import { STAGES, STAGE_PLACE, stageOfPlace, nextPlace, whereOf, alongTo } from './way.js';
import { viewOfDepth, CHALLENGES, PLACES } from '../v2/game.js';
import { NEEDS, GOAL } from '../data/build.js';
import { plan, progress, needOf, needForProject, childrenOf } from './build.js';
import { MAP_KINDS, settled, frontier, draft, tryEntry, fileOf, proposeUrl, runCase, caseOk, attemptsAt, choicesAt, frontAttemptsAt, archAttempts, forksOn, forksAt, purposesOf, ARCH_AGENTS, switchAttemptsAt, switchFacts, builtOn, evidenceOn, machineAttemptsAt, machinePlanOk, DEPTHS, seasonState, standingOf } from './ledger.js';
import * as SW from './switch.js';
import * as TZ from './tiers.js';
import { innovationFor } from '../data/inventions.js';
import * as Arch from './arch.js';
import * as Pop from './population.js';
import { DAY_CAP } from '../data/field.js';
import { geoEffFront } from './lens.js';
import * as Thousand from './thousand.js';
import { budget, where as whereEnergy, LEVELS as ENERGY_LEVELS, LEVERS, PLAN, JOB } from './budget.js';
import { build, projectOf, PROJECTS, starterOf, patterns, solutionOf, holdCases } from './design.js';
import { proposeArrangement as arrangeProposal, floorplanOf, heatOf } from './floorplan.js';
import * as Placer from './placer.js';
import { TESTS, START_PROGRAM } from './core.js';
import { live, MISSION_IDS, PERFECT } from './life.js';
import { carry, stackOf, ASSUMES, guessNow } from './path.js';
import { GUESSES, labFid } from '../data/fidelity.js';
import { RUNGS, CHOICES } from '../data/path.js';
import TC from './tinychip.js';
import { timeDesign, chained, periodOf } from './timing.js';
import { rulesOf, allKept, maskSet, RULES } from './rules.js';
import { verilogOf } from './verilog.js';
import * as MB from './bits.js';
import { checkable, partIdOf, realityOf, checkedBy } from './reality.js';
import { partsOf } from './chiprecord.js';
import { designParts, partById, lineageOf, usersOf, isPart } from './lineage.js';
import { machine, assemble, goalVerdict, formsOf, costOf, reshapeOf, daysOf, matterIn, liquidIn, changes as formChanges, exact as formExact, FABS as MACHINE_FABS } from './machine.js';
import { NEEDS as MACHINES, GOALS as MACHINE_GOALS, needOf as machineNeedOf, blockOf } from '../data/blocks.js';
import { CLIMBS, CLIMB_CREDIT, climbsAt, climbWould, climbPlanOk } from './ledger.js';
import { climbOf as wayClimb, judged as wayJudged, WAY0, PRINTS, PRODUCT_IDS, WAFER_IDS, RUNS as WAY_RUNS, REAL as REAL_PRINT, REAL_WAFER, REAL_LOT, FIELD as WAY_FIELD, wayOf } from './fabway.js';
import { PATTERNS, DIE_SIZES } from './fabloop.js';
import { LOT } from './fab.js';
import { GROUPS_AT } from './chip.js';
import * as SL from './speclevels.js';
import { LEVELS as GRID_LEVELS, LEVEL_IDS } from '../data/levels.js';
import { cellOf } from './levels.js';

const KINDS = ['person', 'ai', 'both', 'program'];
/* where a question can be asked: the ledger's own list (every level of the lab and every rung of the stack, #675); the
   port lists it to agents (scripts/mcp.mjs) and a test holds the two together */
export { DEPTHS };
/* an agent's argument as words for an entry's file name: a string, or nothing (an object or a list is never turned
   into a string here: its form is the ledger's to refuse, with a reason) */
const txt = s => (typeof s === 'string' ? s : '');
const jobOf = id => { if (typeof id !== 'string') return null; const n = needOf(id); if (n && n.project) return n.project; return PROJECTS.includes(id) ? id : null; };
/* a design of the ledger by its id (the world's tables have no prototype, so only an entry's own id finds one) */
const entryOf = id => (typeof id === 'string' ? settled().byId[id] || null : null);

/* the community's plan: every piece, its state, and who built it */
export function listPlan() {
  const P = plan([]);
  return {
    goal: { id: GOAL, name: t('build.need.' + GOAL + '.t'), what: t('build.need.' + GOAL + '.d') },
    progress: progress(P),
    pieces: NEEDS.map(n => ({ id: n.id, name: t('build.need.' + n.id + '.t'), what: t('build.need.' + n.id + '.d'), parent: n.parent, children: childrenOf(n.id).map(c => c.id),
      engine: n.engine, state: P[n.id].state, job: n.project || null, designs: (P[n.id].designs || []).map(d => ({ title: d.title, author: d.author, kind: d.kind })) }))
  };
}

/* one job: what it must do, its pins, the rules of its description, and where to start */
export function getJob(id) {
  const p = jobOf(id); if (!p) return { error: t('api.noJob', { id: txt(id), jobs: PROJECTS.join(', ') }) };
  const proj = projectOf(p), n = needForProject(p);
  const out = { job: p, need: n ? n.id : null, name: t('design.proj.' + p + '.t'), what: t('design.proj.' + p + '.d'), inputs: proj.ins, outputs: proj.outs, clocked: !!proj.seq, starter: starterOf(p) };
  if (p === 'core') Object.assign(out, { language: t('api.langCore'), tests: TESTS.map(T => ({ id: T.id, name: t('core.test.' + T.id + '.t'), program: T.src })), example: START_PROGRAM, needs: t('api.coreNeeds') });
  else Object.assign(out, { language: t('build.prompt', { job: out.what, ins: proj.ins.join(', '), outs: proj.outs.join(', '), clock: t(proj.seq ? 'build.promptClock' : 'build.promptNoClock') }), patterns: patterns(build({ p })).length, spec: !!proj.f });
  return out;
}

const errsOf = B => B.errs.map(e => ({ line: e.l, message: t('design.err.' + e.k, { l: e.l, n: e.n || '' }) }));
/* check a design: does it read, is it right, and what it becomes (gates, layout, test coverage, masks) */
export function checkDesign({ job, code, slice, regbit, select }) {
  const p = jobOf(job); if (!p) return { error: t('api.noJob', { id: txt(job), jobs: PROJECTS.join(', ') }) };
  const B = build({ p, code: typeof code === 'string' ? code : undefined, slice, regs: { bit: regbit || null, select: select || null } });
  const out = { job: p, reads: !B.errs.length, errors: errsOf(B) };
  if (p === 'core') {
    const C = B.core;
    return Object.assign(out, { right: B.ok, sliceRight: C.sliceOk, registers: { yours: C.regs.yours, right: C.regs.right }, tests: C.tests.map(T => ({ name: t('core.test.' + T.id + '.t'), right: T.ok, cases: T.cases })), result: C.result, cycles: C.cycles, transistors: C.budget });
  }
  if (!out.reads) return out;
  const r = B.rows.find(x => x.mis.length);
  Object.assign(out, {
    right: B.spec ? B.bad === 0 : null, wrong: B.bad, patterns: B.total,
    firstWrong: r ? { inputs: r.v, want: Object.fromEntries(r.mis.map(k => [k, r.e[k]])), got: Object.fromEntries(r.mis.map(k => [k, r.o[k]])) } : null,
    gates: { cells: B.M.cells.length, transistors: B.transistors, longestPathPs: Math.round(B.st.crit), fastestMHz: Math.round(B.st.fmax), depth: B.st.depth },
    layout: { wireSteps: B.RT.wl, vias: B.RT.vias, unrouted: B.RT.failed.length, areaSquareMicrometres: Math.round(B.area) },
    test: { patterns: B.vectors, faultsCaught: Math.round(B.coverage * 100) + '%' },
    masks: B.masks
  });
  return B.seq && B.spec ? Object.assign(out, clockedChecks(p, B, out)) : out;
}
/* a clocked design is checked beyond the lab's test patterns (#1066): the hold patterns its job's rule gives (design.js
   holdCases: rest after reaching each state) and every break the ledger keeps for its job's pieces, replayed tick by
   tick. right means all three; rightOnTestSet keeps what the test patterns alone said. The test patterns and the Test
   station's fault count are the lab's own and stay as they are */
const caseWrong = (seq, R) => { const x = R.rows[R.first]; return { ticks: seq, tick: R.first + 1, want: Object.fromEntries(x.mis.map(k => [k, x.e[k]])), got: Object.fromEntries(x.mis.map(k => [k, x.o[k]])) }; };
function clockedChecks(p, B, out) {
  const runs = holdCases(p).map(seq => ({ seq, R: runCase(p, B.code, seq) })).filter(x => x.R), bad = runs.filter(x => x.R.first >= 0);
  const W = settled(), breaks = NEEDS.filter(n => n.project === p).flatMap(n => W.cases[n.id] || []).filter(c => caseOk(p, c.case))
    .map(c => { const R = runCase(p, B.code, c.case), x = W.byId[c.by]; return R ? Object.assign({ id: c.by, by: x.by, design: x.of, survived: R.first < 0 }, R.first >= 0 ? { wrongAtTick: R.first + 1 } : {}) : null; }).filter(Boolean);
  const failed = breaks.filter(b => !b.survived).length, why = [bad.length ? t('api.hold.bad') : '', failed ? t('api.breaks.bad', { n: failed }) : ''].filter(Boolean);
  return Object.assign({ right: B.bad === 0 && !bad.length && !failed, rightOnTestSet: B.bad === 0,
    holdPatterns: { cases: runs.length, wrong: bad.length, firstWrong: bad.length ? caseWrong(bad[0].seq, bad[0].R) : null },
    breaksReplayed: breaks, test: Object.assign({}, out.test, { note: t('api.test.note') }) },
  why.length ? { why: why.join(' ') } : {});
}

/* make a copy at the factory: one wire left stuck. What goes wrong, and would the Test station catch it? */
export function atFactory({ job, code, slice, seed }) {
  const p = jobOf(job); if (!p) return { error: t('api.noJob', { id: txt(job), jobs: PROJECTS.join(', ') }) };
  const s = Number.isInteger(seed) ? seed : 1, B = build({ p, code: typeof code === 'string' ? code : undefined, slice, defect: s });
  if (B.errs.length) return { job: p, reads: false };
  if (p === 'core') { const C = B.core; return { job: p, stuckInSlice: C.defect ? C.defect.bit : null, testsStillRight: C.passed, tests: C.total }; }
  if (!B.defect) return { job: p, note: t('api.noFault') };
  return { job: p, stuckAt: B.defect.v, wrongAnswers: B.defect.wrong, patterns: B.total, caughtAtTest: B.defect.caught };
}

/* its life: a right design, made and shipped to a phone, a car or a data centre, with what the design and the
   factory decide (margin, grid, protect; hot, burn). Year by year, which causes fail it, and whether the place's
   needs are met. */
export function lifeOf({ job, code, slice, where, choices }) {
  const p = jobOf(job); if (!p) return { error: t('api.noJob', { id: txt(job), jobs: PROJECTS.join(', ') }) };
  if (!MISSION_IDS.includes(where)) return { error: t('api.noPlace', { where: txt(where), places: MISSION_IDS.join(', ') }) };
  const B = build({ p, code: typeof code === 'string' ? code : undefined, slice });
  const L = live(where, Object.assign({}, PERFECT, choices || {}), { coverage: B.M ? B.coverage : undefined, mhz: B.st ? B.st.fmax : undefined });
  return {
    job: p, right: !!B.ok, where, years: L.life, choices: L.s, ships: L.pass, notice: t('life.hint.' + L.hint, { cov: Math.round(L.cover * 100) }),
    failedByEnd: Object.fromEntries(Object.entries(L.at).map(([k, v]) => [k, +v.toPrecision(3)])),
    needs: L.req.map(r => ({ need: t('life.req.' + r.id, { life: L.life }), have: +r.have.toPrecision(3), accepted: r.need, met: r.ok })),
    passTest: +(L.yTiming * L.yDefect).toFixed(3), soldMHz: L.sold ? Math.round(L.sold) : null, model: t('life.model')
  };
}

/* ---- the ledger: what the community has added, as it settles, and what is open ---- */
const refusal = r => t('ledger.no.' + r.reason, { n: r.wrong || 0, of: r.of || 0 });
/* an entry, checked against the ledger as it stands: its file, and the link that opens it on GitHub as a new file
   in a pull request. Nothing is posted: a person opens the link and sends it. */
/* the sender's GitHub account for the entry being written, set by the port around one call (#484) */
let GH = null;
export function withGithub(gh, fn) { GH = typeof gh === 'string' && gh.trim() ? gh.trim().replace(/^@/, '') : null; try { return fn(); } finally { GH = null; } }
const draftE = (fields, name, day) => draft(GH ? Object.assign({}, fields, { github: GH }) : fields, name, day);
function entryOut(e, extra) {
  const r = tryEntry(e);
  if (!r.ok) return Object.assign({ ok: false, reason: refusal(r) }, extra || {});
  const f = fileOf(e), s = standOut(e);
  return Object.assign({ ok: true, entry: { id: e.id, path: f.path, file: f.text }, link: proposeUrl(e), facts: r.facts, note: t('api.person') }, s ? { standing: s } : {}, extra || {});
}
/* where an entry would stand on its front if it were kept now (#1065, src/engines/ledger.js standingOf): beats, joins or
   behind, on which axes, and what it would push off the front, read from the lab's own standings. Only entries with a
   front get one (a design, an attempt at the energy puzzle, a machine, the block's front, a switch); the block's front is
   placed by its model, as block_front places it */
function standOut(e) {
  const s = standingOf(e, undefined, e.front != null ? { score: frontScore(geoEffFront()), axes: ['blockJoulesPerAnswer', 'hottestPatch'] } : {});
  if (!s) return null;
  const says = s.guess ? t('api.stand.guess') : s.verdict === 'beats' ? t('api.stand.beats', { n: s.displaces.length }) : s.verdict === 'behind' ? t('api.stand.behind', { by: s.beatenBy || '' }) : t(s.first ? 'api.stand.first' : 'api.stand.joins');
  const more = [s.leads.length ? t('api.stand.leads', { axes: s.leads.join(', ') }) : '', s.newBest && !s.first ? t('api.stand.newBest') : ''].filter(Boolean);
  return Object.assign(s, { says: [says].concat(more).join(' '), note: t('api.stand.note') });
}
const whoOk = (kind, ai) => !KINDS.includes(kind) ? t('api.kind') : (ai != null && typeof ai !== 'string') || ((kind !== 'person') && !txt(ai).trim()) ? t('api.sayAI') : null;
/* ---- look: the lab as a visitor sees it, for an agent. The same grid (src/engines/way.js): a place or a level, what
   is there (its parts, the questions that stop there, what people asked, what there is to do), and where each move
   leads: in and out for scale, along for the chip's life. With nothing, the island and its loop. ---- */
/* the questions from the field at a level or a place: their shape, the primitives that meet, who asked, where to read it */
const fieldOut = qs => qs.map(q => ({ id: q.id, shape: q.shape, meets: q.prims, question: t('field.' + q.id + '.q'), askedBy: t('field.' + q.id + '.who'), opened: t('field.' + q.id + '.opened'), stillOpen: t('field.' + q.id + '.open'), seam: q.seam || null, source: q.src }));
const askedAt = at => settled().entries.filter(e => e.kind === 'question' && e.at === at).map(e => ({ id: e.id, by: e.by, under: e.under || null, question: e.q }));
const levelOut = (d, extra) => Object.assign({ level: d, name: t('depth.' + d + '.name') }, extra);
export function look({ at } = {}) {
  const moves = t('api.look.moves');
  if (at != null && typeof at !== 'string') return { ok: false, reason: t('api.look.none') };
  if (!at) return { where: 'island', what: t('loop.lead'), moves,
    loop: STAGES.map(s => ({ stage: s, place: STAGE_PLACE[s], name: t('map.' + STAGE_PLACE[s] + '.t'), what: t('loop.at.' + s) })),
    places: PLACES.filter(p => stageOfPlace(p)).map(p => ({ place: p, name: t('map.' + p + '.t'), stage: stageOfPlace(p), levels: (INSIDE[p] || []).map(l => l.depth) })) };
  if (PLACES.includes(at) && stageOfPlace(at)) return { where: at, name: t('map.' + at + '.t'), what: t('map.' + at + '.d'), stage: stageOfPlace(at), moves,
    levels: (INSIDE[at] || []).map(l => levelOut(l.depth, { questions: stopsAt(l.depth).length, challenges: CHALLENGES.filter(c => c.at === l.depth).length })),
    field: fieldOut(fieldAtPlace(at)),
    out: 'island', in: ((INSIDE[at] || [])[0] || {}).depth || null, along: nextPlace(at), ...(stageOfPlace(at) === 'open' ? { record: ['list_plan', 'list_ledger'] } : {}) };
  const W = has('depth.' + at + '.name') ? whereOf(viewOfDepth(at)) : null, L = W && INSIDE[W.place], i = L ? L.findIndex(l => l.depth === at) : -1;
  /* a rung of the stack that no level of the dive draws (the machine, the mind): seen on the stack, and a home for
     questions all the same (#675) */
  if (i < 0 && RUNGS.includes(at)) { const k = RUNGS.indexOf(at);
    return levelOut(at, { where: at, rung: at, what: has('depth.' + at + '.see') ? t('depth.' + at + '.see') : t('api.look.rung'), stack: '#/stack/' + at, moves, out: RUNGS[k + 1] || null, in: RUNGS[k - 1] || null, asked: askedAt(at), note: t('api.untrusted') }); }
  if (i < 0) return { ok: false, reason: t('api.look.none') };
  /* the steps of a line (the factory, the studio) follow each other; the levels of a dive are one inside the next */
  const steps = ['journey', 'design'].includes(L[i].world) && (!L[i + 1] || L[i + 1].world === L[i].world), prev = i ? L[i - 1].depth : W.place, next = L[i + 1] ? L[i + 1].depth : null;
  const parts = [...new Set(stopsAt(at).flatMap(k => STOPS[k]))].map(k => partWord(at, k)).filter(w => has('part.' + w)).map(w => ({ name: t('part.' + w), what: t('what.' + w) }));
  const along = {}; STAGES.filter(s => s !== W.stage).forEach(s => { const w = whereOf(alongTo(W, s)); along[s] = w.view === 'island' ? w.place : w.step || w.level; });   /* a level as made is named by the step that makes it */
  return Object.assign(levelOut(at, { where: at, place: W.place, stage: W.stage, what: t('depth.' + at + '.see'), moves }), steps ? { back: prev, on: next } : { out: prev, in: next }, { along, parts,
    field: fieldOut(fieldAtLevel(at)),
    questions: stopsAt(at).map(k => ({ id: k, question: t('stop.' + k + '.q'), noticed: t('stop.' + k + '.note') })),
    asked: askedAt(at),
    challenges: CHALLENGES.filter(c => c.at === at).map(c => ({ id: c.id, goal: t('game.ch.' + c.id + '.goal') })), note: t('api.untrusted') });
}
/* the seasons as the port gives them (#1067): the season being scored and since when, and the closed ones with the day
   each closed (the next one's first day, src/engines/arch.js SEASONS). A closed season's attempts are history: they are
   kept and listed, never forked */
const seasonOut = W => ({ now: W.version, since: (Arch.SEASONS[W.version - 1] || {}).from || null,
  closed: Arch.SEASONS.filter(s => s.v < W.version).map(s => ({ season: s.v, closedOn: (Arch.SEASONS[s.v] || {}).from || null })), note: t('api.season.note') });
/* an attempt at an architecture or a purpose: its season and whether that season is open; a closed season's attempt
   says it cannot be forked, in the ledger's own words */
const seasonRow = (e, W) => { const s = Arch.seasonOf(e), st = seasonState(s, W);
  return Object.assign({ season: s, seasonStatus: st }, e.kind === 'try' ? (st === 'open' ? { forkable: true } : { forkable: false, because: refusal({ reason: 'forkSeason' }) }) : {}); };
export function listLedger() {
  const W = settled(), F = frontier(W);
  return {
    note: t('api.untrusted'), season: seasonOut(W),
    entries: W.entries.map(e => Object.assign({ id: e.id, kind: e.kind, by: e.by, made: e.made, state: e.state }, e.kind === 'design' ? { piece: e.piece, title: e.title, inside: W.inside[e.piece] === e.id, transistors: e.facts.transistors, longestPathPs: e.facts.ps, brokenBy: e.brokenBy, code: e.code }
      : e.kind === 'break' ? { of: e.of, case: e.case, wrongAtTick: e.facts.tick } : e.kind === 'try' && e.puzzle ? { puzzle: e.puzzle, plan: e.plan, ...attemptFacts(e), best: W.best[e.puzzle] === e.id }
      : e.kind === 'try' && e.chef ? { chef: e.chef, plan: e.plan, waiting: sig(e.facts.wait), joulesPerAnswer: sig(e.facts.energy), cleared: e.facts.cleared, best: (W.bestChef || {})[e.chef] === e.id }
      : e.kind === 'try' && e.front ? { front: e.front, plan: e.plan, words: e.words || '' }
      : e.kind === 'try' && e.choice ? { choice: e.choice, pick: e.pick, reason: e.words }
      : e.kind === 'try' && e.arch ? { arch: e.arch, ...seasonRow(e, W), recipe: e.facts ? e.facts.g : null, wins: e.facts ? e.facts.wins : [], years: e.facts ? e.facts.years : null, firstToWin: e.firstIn || [], firstForPurposes: e.firstFor || [], marksItsSquare: !!e.marks, overTheDaysCap: !!e.over }
      : e.kind === 'try' && e.climb ? { climb: e.climb, plan: e.plan, words: e.words || '', judgedBy: 'climb_plan' } /* a climb (#1236): how high it climbs is its row's engine's, read with climb_plan */
      : e.kind === 'try' && e.machine ? { machine: e.machine, plan: e.plan, ...e.facts, best: (W.bestMachine || {})[e.machine] === e.id }
      : e.kind === 'try' ? { of: e.of, casesItHeldOn: e.facts.cases }
      : e.kind === 'purpose' ? { purpose: e.purpose, name: e.name, what: e.what, w: e.w, must: e.must || {}, ...seasonRow(e, W), wonBy: e.wonBy || null, words: e.words || '' }
      : e.kind === 'gene' ? { gene: e.gene, option: e.option, name: e.name, what: e.what, effect: e.effect, carry: e.carry, fact: e.fact || null, words: e.words || '' }
      : e.kind === 'report' ? { at: e.at, part: e.part || null, says: e.say, words: e.words, fixedBy: e.fixedBy || null } : e.kind === 'fix' ? { of: e.of, words: e.words, pullRequest: e.pr || null }
      : MAP_KINDS.includes(e.kind) ? { coreQuestion: e.q, branch: e.branch, at: e.at, words: e.words } /* the living map's marks (#757) */
      : e.kind === 'reality' ? { on: e.on, job: e.part, tool: e.tool, version: e.version, agreesWithTheLab: e.agrees, cellsLab: e.lab, cellsOutside: e.outside, ratio: e.delta, code: e.code, words: e.words || '' }
      : { at: e.at, under: e.under || null, question: e.q, noticed: e.noticed || '' })),
    open: F.map(f => f.kind === 'puzzle' ? { do: 'attempt a puzzle', puzzle: f.puzzle, attempts: f.attempts, best: f.best, pull: +f.pull.toFixed(2), what: t('api.open.puzzle'), tools: ['energy_budget', 'submit_attempt'] } : f.kind === 'report' ? { do: 'fix', report: f.of, at: f.at, says: f.say, words: W.byId[f.of].words, pull: +f.pull.toFixed(2), what: t('api.open.report') } : f.kind === 'build' ? { do: 'build', piece: f.piece, job: f.p, what: t('build.need.' + f.piece + '.d') }
      : f.kind === 'break' ? { do: 'break', design: f.of, piece: f.piece, job: f.p, insideTheComputer: f.inside, triesSurvived: f.tries, pull: +f.pull.toFixed(2), what: t('api.open.break') } : f.kind === 'ask' ? { do: 'work on a question', question: f.q, words: W.byId[f.q].q, workSoFar: f.work, pull: +f.pull.toFixed(2), what: t('api.open.ask') } : { do: 'engine', piece: f.piece, what: t('build.need.' + f.piece + '.d') })
      /* the machines' needs (#943), as frontier has them: score a plan with machine_plan, then submit it */
      .concat(MACHINE_NEEDS.map(n => { const o = machineOpen(W, n); return { do: 'build a machine', machine: n, name: t('machines.need.' + n + '.t'), attempts: o.attempts, best: o.best, state: o.state, what: o.what, tools: ['machine_plan', 'submit_machine'] }; })),
    whoChecksWhom: W.cross, whoMakesWhat: W.mix
  };
}
/* propose a design for a piece of the plan: checked by the ledger first (it must read, do the job, pass every case a
   break has added, and not be there already) */
export function proposeDesign({ need, code, title, author, kind, ai, words, from, about }) {
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  const n = needOf(need); if (!n || !n.project || n.engine !== 'logic') return { ok: false, reason: t('api.noNeed', { need: txt(need) }) };
  const c = checkDesign({ job: n.project, code });
  if (!c.right) return Object.assign({ ok: false, reason: t('api.notRight') }, c.why ? { why: c.why } : {}, { check: c });
  const name = title || t('design.proj.' + n.project + '.t');
  return entryOut(draftE({ kind: 'design', piece: need, title: name, by: author || t('api.anon'), made: kind, ai: ai || '', words: words || '', code, from: from || null, about: about || null }, txt(author) + ' ' + txt(name)), { check: c });
}
/* propose a break: a case, tick by tick, that makes a design of the ledger answer wrong */
export function proposeBreak({ design, case: seq, author, kind, ai, words }) {
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  const T = entryOf(design);
  const e = draftE({ kind: 'break', of: design, by: author || t('api.anon'), made: kind, ai: ai || '', words: words || '', case: seq }, txt(author) + ' ' + (T && T.title || 'break'));
  const out = entryOut(e);
  if (T && T.kind === 'design' && T.ok && caseOk(needOf(T.piece).project, seq)) { const r = runCase(needOf(T.piece).project, T.code, seq); if (r) out.ticks = r.rows.map((x, i) => ({ tick: i + 1, inputs: x.v, should: x.e, does: x.o, wrong: x.mis.length > 0 })); }
  return out;
}
/* propose a try: cases meant to break a design that did not. It records what the design has survived. */
export function proposeTry({ design, cases, author, kind, ai, words, about }) {
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  const T = entryOf(design);
  return entryOut(draftE({ kind: 'try', of: design, by: author || t('api.anon'), made: kind, ai: ai || '', words: words || '', cases, about: about || null }, txt(author) + ' ' + (T && T.title || 'try')));
}
/* propose a question: it needs a home (a level, perhaps the question it sits under) and what was noticed */
/* report something wrong with the lab itself, at a place given by its address: checked by the ledger first */
export function proposeReport({ at, part, say, words, author, kind, ai }) {
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  return entryOut(draftE({ kind: 'report', at, part: part || null, say, words, by: author || t('api.anon'), made: kind, ai: ai || '' }, txt(author) + ' ' + txt(at).replace(/[#/]+/g, ' ')));
}
export function proposeQuestion({ at, under, part, question, noticed, author, kind, ai, about }) {
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  return entryOut(draftE({ kind: 'question', at, part: part || null, under: under || null, q: question, noticed: noticed || '', by: author || t('api.anon'), made: kind, ai: ai || '', about: about || null }, txt(author) + ' ' + txt(question).split(/\s+/).slice(0, 5).join(' ')));
}

/* propose a new option for a gene of an architecture (the open genome, #452): the gene, the option's id, its name and what
   it is, its trait effects and its carry contract, complete (src/engines/arch.js proposalWhy), perhaps the fact that backs
   it. A guess until a fact does; the engine grows it only once a pull request adopts it. A refusal says what the
   contract asks for */
export function proposeGene({ gene, option, name, what, effect, carry, fact, words, author, kind, ai } = {}) {
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  const out = entryOut(draftE({ kind: 'gene', gene, option, name, what, effect, carry, fact: fact || null, by: author || t('api.anon'), made: kind, ai: ai || '', words: words || '' }, txt(author) + ' ' + txt(gene) + ' ' + txt(option)));
  return out.ok ? Object.assign(out, { status: fact ? t('ledger.state.backed') : t('ledger.state.guess') })
    : Object.assign(out, { how: t('api.gene.how'), genes: Arch.GENES.map(k => ({ gene: k, name: t('ar.gene.' + k), options: Arch.OPTIONS[k], contract: Arch.CONTRACT[k] })), traits: Arch.TRAITS, traitRange: Arch.TRAIT_RANGE });
}

/* propose a purpose for the field of architectures (#481): its id, name and what it is for, the power each trait is raised
   to (w) and what it must have (must), in WANT's form. The ledger checks it is complete, new, not too easy (no recipe
   built and no attempt kept beats today's computer at it yet) and not too hard (some recipe of the 400 could, once
   polished); a refusal says why in words a proposer can act on, with today's needs as examples of the form */
export function proposePurpose({ purpose, name, what, w, must, words, author, kind, ai } = {}) {
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  const out = entryOut(draftE({ kind: 'purpose', purpose, name, what, w, must: must || {}, season: Arch.VERSION, by: author || t('api.anon'), made: kind, ai: ai || '', words: words || '' }, txt(author) + ' ' + txt(purpose)));
  return out.ok ? Object.assign(out, { status: t('ledger.state.proposed') })
    : Object.assign(out, { how: t('api.purpose.how'), traits: Arch.TRAITS, weightRange: Arch.PURPOSE_W, mustRange: Arch.PURPOSE_MUST, needs: Arch.NEEDS.map(n => ({ need: n, name: t('ar.need.' + n), w: Arch.WANT[n].w, must: Arch.WANT[n].must })) });
}

/* ---- the energy puzzle (content/puzzles/energy.md): where does the energy of one answer go? ---- */
const sig = x => +x.toPrecision(4);
const attemptFacts = e => ({ joules: sig(e.facts.joules), wattHours: sig(e.facts.joules / 3600), secondsPerAnswer: sig(e.facts.seconds), accuracyDb: sig(e.facts.snrDb), timesTheFloor: sig(e.facts.times) });
/* the budget of one answer for a plan: joules at every level of the data centre's dive, split into computing, moving
   data and heat, with the floor, the time and the accuracy; the levers (each a parameter of the plan, at its level, with
   the lab already there), and the attempts so far, the best first */
export function energyBudget({ plan } = {}) {
  const P = plan && typeof plan === 'object' ? plan : {}, b = budget(JOB, P);
  const levers = LEVERS.map(l => ({ id: l.id, level: l.level, lab: l.lab, labName: t('game.ch.' + l.lab + '.t'), values: l.values, now: P[l.id] === undefined ? PLAN[l.id] : P[l.id], what: t('joule.lever.' + l.id + '.d') }));
  const W = settled(), tried = attemptsAt(W, 'energy').map(e => ({ id: e.id, by: e.by, made: e.made, ai: e.ai || '', state: e.state, plan: e.plan, ...attemptFacts(e) }));
  const base = { puzzle: 'energy', question: t('joule.q'), job: { ...JOB, what: t('joule.job') }, levers, attempts: tried, note: t('api.untrusted') };
  if (!b.ok) return { ...base, ok: false, reason: t('joule.no.' + b.why) };
  const W2 = whereEnergy(b);
  return { ...base, ok: true, plan: { ...PLAN, ...P, volt: b.volt },
    levels: ENERGY_LEVELS.map(l => ({ level: l, name: t('depth.' + l + '.name'), joules: sig(b.levels[l].total), share: sig(b.shares[l]), computing: sig(b.levels[l].compute), moving: sig(b.levels[l].move), heat: sig(b.levels[l].heat) })),
    total: { joules: sig(b.total), wattHours: sig(b.total / 3600), floorJoules: sig(b.floor), timesTheFloor: sig(b.times), computing: sig(b.parts.compute), moving: sig(b.parts.move), heat: sig(b.parts.heat) },
    mostAt: W2.level, mostIs: { compute: 'computing', move: 'moving', heat: 'heat' }[W2.part], secondsPerAnswer: sig(b.seconds), answersPerSecond: sig(b.perSecond), accuracyDb: sig(b.snrDb), model: t('joule.model') };
}
/* submit an attempt at the energy puzzle: a plan, scored by the budget engine and checked by the ledger (new among the
   attempts, a plan the engine can run). Comes back as the entry's file and the link, like every proposal */
export function submitAttempt({ plan, words, author, kind, ai, about }) {
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  const P = plan && typeof plan === 'object' && !Array.isArray(plan) ? plan : null;
  if (!P) return { ok: false, reason: t('ledger.no.plan') };
  const b = budget(JOB, P);
  return entryOut(draftE({ kind: 'try', puzzle: 'energy', plan: P, by: author || t('api.anon'), made: kind, ai: ai || '', words: words || '', about: about || null }, txt(author) + ' energy'), b.ok ? { joules: sig(b.total), wattHours: sig(b.total / 3600), secondsPerAnswer: sig(b.seconds), accuracyDb: sig(b.snrDb) } : {});
}

/* ---- the block's front (#315, #326): where Geometry and Efficiency fuels use meet. Two controls (where the logic sits,
   p; how much of the memory moves into the rows of logic, n; each 0 to 1 in tenths), and one model (geoEffFront in
   src/engines/lens.js) that places a plan on the chart: the energy the block spends on one answer, and its hottest patch
   against today's. Today's front, the front with all the memory moved in, the attempts kept in the ledger (each placed by
   the model, on the ledger's front while nothing kept beats it on both), and the plan asked for ---- */
const FRONT = 'eff.geo';
const frontScore = E => p => { const r = E.at(p.p, p.n); return { x: r.energy, y: r.heat }; };
const pointOut = r => ({ p: r.p, n: r.n, blockJoulesPerAnswer: sig(r.energy), hottestPatch: sig(r.heat), averageTripUm: sig(r.trip) });
export function blockFront({ plan } = {}) {
  const E = geoEffFront(), P = plan && typeof plan === 'object' ? plan : { p: 0, n: 0 }, ok = [P.p, P.n].every(v => typeof v === 'number' && v >= 0 && v <= 1);
  const line = n => E.line(n).filter((x, i) => i % 2 === 0).map(x => pointOut(E.at(x.p, n)));
  return { front: FRONT, question: t('frame.meet.eff.geo.q'), model: t('frame.meet.eff.geo.true'), whole: t('lp.front.whole', { v: Math.round(E.whole), share: +(100 * E.today.energy / E.whole).toPrecision(1) }),
    controls: { p: t('lp.geo.ctl'), n: t('lp.front.n'), values: t('api.front.values') }, today: line(0), allMovedIn: line(1),
    attempts: frontAttemptsAt(settled(), FRONT, frontScore(E)).map(a => ({ id: a.id, by: a.by, made: a.made, words: a.words, state: a.state, ...pointOut(E.at(a.plan.p, a.plan.n)) })),
    ...(ok ? { yours: pointOut(E.at(P.p, P.n)) } : { ok: false, reason: t('ledger.no.plan') }), note: t('api.untrusted') };
}
/* submit an attempt at the block's front: a plan, placed by the model and checked by the ledger (two values in tenths,
   new among the attempts there). Comes back as the entry's file and the link, like every proposal */
export function submitFront({ plan, words, author, kind, ai, about }) {
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  const P = plan && typeof plan === 'object' && !Array.isArray(plan) ? plan : null; if (!P) return { ok: false, reason: t('ledger.no.plan') };
  const E = geoEffFront(), placed = [P.p, P.n].every(v => typeof v === 'number' && v >= 0 && v <= 1) ? pointOut(E.at(P.p, P.n)) : null;
  return entryOut(draftE({ kind: 'try', front: FRONT, plan: P, by: author || t('api.anon'), made: kind, ai: ai || '', words: words || '', about: about || null }, txt(author) + ' front'), placed ? { placed } : {});
}

/* ---- Machines from shared blocks (#927, src/engines/machine.js, docs/MACHINES.md): the machine people play at the lab,
   for an agent. A need's parts, wires and rules; every form each part can take (its own, the kinds of new matter, the
   liquid fabrics), with what it keeps and costs for this need; the engine's verdict on a plan (the grammar, the need's
   rules, the score: energy against the same machine made all as circuits, as a range, low if the guesses hold and high
   if they fail, ranked by high unless guesses count); the need's goals both ways (goalVerdict: what holds the plan back,
   each figure against today's machine, worse when more than WORSE); the agent's own front (assemble) and the attempts
   the ledger keeps, the best first. Read-only: submitMachine drafts the try entry, and the ledger alone decides ---- */
export const MACHINE_NEEDS = Object.freeze(MACHINES.map(n => n.id));
/* never (a grown part's days, a fab that cannot make a part) is null, as JSON has it */
const fin = x => (Number.isFinite(x) ? sig(x) : null);
const said = (k, id) => (has(k) ? t(k) : id);
const formName = f => { const m = matterIn(f), l = liquidIn(f); return m ? said('invent.matter.' + m.id + '.t', f) : l ? said('liquid.kind.' + l.id + '.t', f) : said('machines.form.' + f, f); };
const roleOf = (n, p) => said('machines.role.' + n + '.' + p, p);
/* a need's machine as open work, the same in frontier and list_ledger: untried, tried, or held while an attempt kept
   stands on the ledger's front (src/engines/ledger.js bestMachine) */
const machineOpen = (W, n) => { const k = machineAttemptsAt(W, n).length, best = (W.bestMachine || {})[n] || null;
  return { attempts: k, best, state: !k ? 'untried' : best ? 'holding' : 'tried', what: t('api.edge.machine', { name: t('machines.need.' + n + '.t'), why: t('machines.need.' + n + '.why') }) }; };
const machineNo = (need, extra) => Object.assign({ ok: false, reason: t('api.machine.noNeed', { need: txt(need), needs: MACHINE_NEEDS.join(', ') }), needs: MACHINE_NEEDS.slice() }, extra || {});
/* a machine's score as the port gives it: what the lab shows a person, the two figures shown and never weighed among it
   (#1010): the wrong answers that escape unseen per billion where the need lives (the errors engine's, null where never
   known) and the share of its time it works rather than rewires, { low: if the guesses fail, high: if they hold } */
const scoreOut = (S, G) => ({ rankedBy: G ? 'low' : 'high', energy: { low: fin(S.low), high: fin(S.high) }, changes: S.changes, exact: S.exact, parts: S.parts, walls: S.walls.slice(),
  days: { low: fin(S.daysLow), high: fin(S.daysHigh) }, triesAYear: fin(S.tries), fab: S.fab,
  silentPerBillion: fin(S.silent), pace: { low: fin(S.paceLow), high: fin(S.paceHigh) } });
const breakOut = (n, b) => Object.assign({ rule: b.rule, part: b.part }, b.port ? { port: b.port } : {}, { says: t('machines.rule.' + b.rule, { part: roleOf(n, b.part) }) });
const missOut = (n, m) => ({ rule: m.rule, part: m.part, says: t('machines.miss.' + m.rule, { part: roleOf(n, m.part) }) });
function verdictOut(n, M, G) {
  return { ok: M.ok, plan: M.plan, grammar: { ok: M.check.ok, breaks: M.check.breaks.map(b => breakOut(n, b)) }, need: { ok: M.meets.ok, misses: M.meets.misses.map(m => missOut(n, m)) }, score: scoreOut(M.score, G) };
}
/* what holds a plan from a goal, the first wall only, in the words the lab shows it */
function bindingOut(n, b) {
  if (!b) return null;
  const part = b.part ? roleOf(n, b.part) : '';
  if (b.by === 'energy') return { by: 'energy', now: fin(b.now), least: fin(b.best), says: t('api.machine.wall', { now: fin(b.now), best: fin(b.best) }) };
  return Object.assign({ by: b.by, rule: b.rule }, b.part ? { part: b.part } : {}, { says: t((b.by === 'rule' ? 'machines.rule.' : b.by === 'miss' ? 'machines.miss.' : 'machines.do.miss.') + b.rule, { part }) });
}
/* the agent's front for a need (assemble: every plan in every fab), worked out once per need, guesses and switch */
const FRONTS_OF = {};
const frontOf = (n, G, sw) => { const k = n + '|' + G + '|' + (sw || ''); return FRONTS_OF[k] || (FRONTS_OF[k] = assemble(n, 4, G, sw)); };
const machineEntryOut = (W, n) => e => ({ id: e.id, by: e.by, made: e.made, ai: e.ai || '', words: e.words || '', plan: e.plan, state: e.state, best: (W.bestMachine || {})[n] === e.id,
  energy: { low: fin(e.facts.low), high: fin(e.facts.energy) }, changes: e.facts.changes, exact: e.facts.exact, days: fin(e.facts.days), fab: e.facts.fab });
/* the attempts kept at a need, the best first: those on the ledger's front before those beaten, the least energy first */
const keptAt = (W, n) => machineAttemptsAt(W, n).map(machineEntryOut(W, n)).sort((a, b) => (b.best - a.best) || ((a.state === 'front' ? 0 : 1) - (b.state === 'front' ? 0 : 1)) || (a.energy.high - b.energy.high));
export function machinePlan({ need, plan, guesses } = {}) {
  const N = typeof need === 'string' ? machineNeedOf(need) : null; if (!N) return machineNo(need);
  const n = N.id, G = guesses === true, W = settled();
  const P = plan == null ? {} : plan;
  const base = { need: n, name: t('machines.need.' + n + '.t'), what: t('machines.need.' + n + '.d'), why: t('machines.need.' + n + '.why'), env: N.env, activity: N.activity, reshapeEverySeconds: N.every || null,
    parts: N.parts.map(p => ({ id: p.id, name: roleOf(n, p.id), block: p.block, blockName: said('machines.block.' + p.block + '.t', p.block), work: p.work, bought: !!(blockOf(p.block) || {}).stock,
      mustChange: (N.change || []).includes(p.id), mustBeExact: (N.exact || []).includes(p.id),
      forms: formsOf(p.block).map(f => { const c = costOf(f, N, machinePlanOk(N, P) ? P.sw : undefined), r = reshapeOf(f); return { form: f, name: formName(f), changes: formChanges(f), exact: formExact(f), energy: { low: fin(c.low), high: fin(c.high) }, reshapeSeconds: { low: fin(r.low), high: fin(r.high) } }; }) })),
    wires: N.wires.map(([from, to]) => ({ from, to })),
    fabs: MACHINE_FABS.map(F => { const d = daysOf(F.id); return { fab: F.id, name: said('fab.name.' + F.id + '.t', F.id), makes: F.makes.slice(), days: { low: fin(d.low), high: fin(d.high) } }; }),
    attempts: keptAt(W, n), how: t('api.machine.how'), note: t('api.untrusted') };
  /* a plan not in its form (src/engines/ledger.js machinePlanOk) never reaches the engine, refused in the ledger's word */
  if (!machinePlanOk(N, P)) return Object.assign({ ok: false, reason: refusal({ reason: 'machinePlan' }) }, base);
  const M = machine(n, P, G), A = frontOf(n, G, P.sw);
  return Object.assign({ ok: true }, base, { guesses: G, yours: verdictOut(n, M, G),
    goals: (MACHINE_GOALS[n] || []).map(g => { const V = goalVerdict(n, P, g); return { goal: g.id, name: said('machines.do.' + g.id + '.t', g.id), what: said('machines.do.' + g.id + '.d', g.id), won: V.won,
      least: fin(V.play.best), holdsItBack: bindingOut(n, V.binding), figures: V.figures.map(f => ({ figure: f.id, now: fin(f.now), today: fin(f.today), change: f.change })) }; }),
    agent: { tried: A.tried, pass: A.valid, front: A.front, picks: A.picks.map(x => ({ plan: x.plan, score: scoreOut(x.score, G) })) } });
}
/* submit an attempt at a machine: a plan for a need, drafted as the try entry the ledger checks (a need it has, a plan
   in its form, one that follows the grammar and meets the need, new among the attempts kept). A refusal is the
   ledger's own reason; a plan that fails says where, in the lab's words. Comes back as the entry's file and the link */
export function submitMachine({ need, plan, words, author, kind, ai, about } = {}) {
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  const N = typeof need === 'string' ? machineNeedOf(need) : null;
  if (!N) return { ok: false, reason: refusal({ reason: 'machine' }), needs: MACHINE_NEEDS.slice(), how: t('api.machine.how') };
  /* a plan not in its form never reaches the engine: the ledger's own check and word (machinePlanOk, ledger.no.machinePlan) */
  if (!machinePlanOk(N, plan)) return { ok: false, reason: refusal({ reason: 'machinePlan' }), how: t('api.machine.how') };
  const M = machine(N.id, plan);
  const out = entryOut(draftE({ kind: 'try', machine: N.id, plan, by: author || t('api.anon'), made: kind, ai: ai || '', words: words || '', about: about || null }, txt(author) + ' machine ' + N.id), { yours: verdictOut(N.id, M, false) });
  return out.ok ? out : Object.assign(out, { how: t('api.machine.how') });
}

/* ---- The flagship's climbs (#1236, #1252, docs/MCP.md): a row of the grid that keeps climbs (src/engines/ledger.js
   CLIMBS: the factory row's way of making, fab, and the flagship's three machines, core, snn and cim) and a setting of
   it, held up the row's five judges in order by the row's own engine (src/engines/fabway.js and speclevels.js climbOf,
   src/engines/levels.js climb), today's thing the bar at every step; where it would stand among the climbs kept
   (climbWould) and the field's best (climbsAt), read from the entries alone. A machine's judges run its harness (about
   4 s the first time), so only for the row asked. The port computes; whether a climb is worth keeping is a person's
   judgment: each machine's challenge has a trade no single setting wins (#1237). climbPlan is read-only; submitClimb
   drafts the try entry, and the ledger alone decides ---- */
/* the rows that keep climbs, as the port lists them to agents (scripts/mcp.mjs) */
export const CLIMB_ROWS = Object.freeze(CLIMBS.slice());
const climbRow = r => (typeof r === 'string' && CLIMBS.includes(r) ? r : null);
const climbJudge = (row, W) => (row === 'fab' ? wayClimb : p => SL.climbOf(row, p, W));
const judgeSafe = (judge, p) => { try { return judge(p); } catch (e) { return null; } };
const gridLevel = l => GRID_LEVELS.find(L => L.id === l);
const levelName = l => t(gridLevel(l).name);
/* the measures each row's Engineering weighs, in the order of its judge's axes: the fab's against today's line (1), a
   machine's the challenge's energy and delay; today's thing's own, the bar */
const MEASURES = { fab: ['triesAYear', 'goodDieCost'], machine: ['energyNj', 'delayTicks'] };
const barOf = row => (row === 'fab' ? [1, 1] : (B => [B.energy, B.delay])(SL.challengeBar()));
const measuresOf = (row, j, bar) => j.axes.map(([v, better], k) => ({ measure: MEASURES[row === 'fab' ? 'fab' : 'machine'][k], value: sig(v), better, today: sig(bar[k]) }));
/* what the row's engine reads: the fab's choices (fabway.js wayOf; the load and the lot as wayOf holds them), a
   machine's challenge grid (speclevels.js challengeKeys and challengeValues) */
const TOOL_GROUPS = [...new Set(Object.values(GROUPS_AT).flat())];
function climbSettings(row) {
  if (row === 'fab') return [{ setting: 'product', values: PRODUCT_IDS.slice() }, { setting: 'print', values: PRINTS.slice(), realLine: PRINTS.filter(p => REAL_PRINT[p]) }, { setting: 'pattern', values: PATTERNS.slice() },
    { setting: 'lot', min: 1, max: LOT, whole: true, realLineFrom: REAL_LOT }, { setting: 'load', min: wayOf({ load: 0.01 }).load, max: wayOf({ load: 1 }).load }, { setting: 'die', values: DIE_SIZES.slice() },
    { setting: 'wafer', values: WAFER_IDS.slice(), realLine: WAFER_IDS.filter(w => REAL_WAFER[w]) }, { setting: 'run', values: [null].concat(WAY_RUNS) }, { setting: 'tools', groups: TOOL_GROUPS, min: 1, max: 99 }];
  return SL.challengeKeys(row).map(k => ({ setting: k, name: t('fid.grid.m.ch.dial.' + row + '.' + k), values: SL.challengeValues(row, k).slice() }));
}
/* a machine's challenge on a setting, in the words the lab shows a person */
function challengeOut(row, p) {
  const c = SL.challengeOf(row, p), e3 = x => +x.toPrecision(3);
  const says = c.passes ? t('fid.grid.m.ch.yes', { e: e3(c.energy), d: +c.delay.toFixed(1) })
    : c.why === 'miss' ? t('fid.grid.m.ch.miss', { a: Math.round(c.A.recall * 100), b: Math.round(c.B.recall * 100) })
    : c.why === 'alarm' ? t('fid.grid.m.ch.alarm', { a: c.A.f1.toFixed(2), b: c.B.f1.toFixed(2), f: SL.BAR_F1.toFixed(1) })
    : t('fid.grid.m.ch.dear', { e: e3(c.energy), c: e3(c.bar.energy) });
  return { passes: c.passes, caught: c.caught, cheaper: c.cheaper, why: c.why, says };
}
/* a setting's climb, level by level: passed, no (the judge said no), open (no judge yet: the frontier) or notReached */
function climbOut(row, plan, j, bar) {
  const passed = LEVEL_IDS.slice(0, j.height);
  const levels = LEVEL_IDS.map(l => ({ level: l, name: levelName(l), judge: t(gridLevel(l).judge),
    verdict: passed.includes(l) ? 'passed' : j.verdict === 'no' && l === j.at ? 'no' : l === j.next ? 'open' : 'notReached', see: cellOf(row, l, 'model').address }));
  const out = { plan, height: j.height, at: j.at, verdict: j.verdict, next: j.next || null, today: !!j.today, levels, measures: measuresOf(row, j, bar),
    says: t('fid.grid.v.climb.' + j.verdict, { level: j.at ? levelName(j.at) : '', next: j.next ? levelName(j.next) : '' }) };
  if (row === 'fab') { const x = wayJudged(plan).why.exact; if (x && x.key === 'frontier') out.noRealLine = x.none.slice(); }
  else out.challenge = challengeOut(row, plan);
  return out;
}
/* where a setting would stand kept now (src/engines/ledger.js climbWould), in the words the row's view says it */
function climbStanding(row, w) {
  const who = x => (x ? { id: x.id, by: x.by, made: x.made } : null);
  const says = w.state === 'same' ? t('fid.grid.climb.there', { by: w.same ? w.same.by : '' }) : w.state === 'bar' ? t('fid.grid.climb.bar')
    : !w.j || w.j.height < CLIMB_CREDIT ? t(row === 'fab' ? 'fid.grid.climb.below.fab' : 'fid.grid.climb.below.m')
    : w.credited ? t('fid.grid.climb.would.yes') : t('fid.grid.climb.would.no', { by: w.beatenBy ? w.beatenBy.by : '' });
  return { state: w.state, credited: !!w.credited, beatenBy: who(w.beatenBy), same: who(w.same), says };
}
const keptClimbOut = (row, bar) => a => ({ id: a.id, by: a.by, made: a.made, words: a.words, plan: a.plan, state: a.state, credited: !!a.credited,
  height: a.j ? a.j.height : null, at: a.j ? a.j.at : null, measures: a.j && Array.isArray(a.j.axes) ? measuresOf(row, a.j, bar) : [] });
const climbHow = () => t('api.climb.how', { level: levelName(LEVEL_IDS[CLIMB_CREDIT - 1]) });
export function climbPlan({ row, plan } = {}) {
  const r = climbRow(row); if (!r) return { ok: false, reason: refusal({ reason: 'climb' }), rows: CLIMBS.slice() };
  const W = settled(), judge = climbJudge(r, W), bar = barOf(r), C = climbsAt(W, r, judge), kept = keptClimbOut(r, bar);
  const start = r === 'fab' ? Object.assign({}, WAY0, { tools: {} }) : SL.challengeStart(r);
  const base = { row: r, name: t('fid.grid.thing.' + r), judges: LEVEL_IDS.map(l => ({ level: l, name: levelName(l), judge: t(gridLevel(l).judge) })), creditFrom: LEVEL_IDS[CLIMB_CREDIT - 1],
    settings: climbSettings(r), start,
    ...(r === 'fab' ? { landmarks: WAY_FIELD.map(F => ({ id: F.id, name: t('fab.lv.field.' + F.id), what: t('fab.lv.field.' + F.id + '.d'), way: Object.assign({}, F.way), fact: F.fact })) } : { challenge: t('fid.grid.m.ch.t') }),
    field: { climbs: C.all.map(kept), onFront: C.front.length, best: C.best ? kept(C.best) : null }, how: climbHow(), note: t('api.untrusted') };
  const P = plan == null ? start : plan;
  /* a setting not in the ledger's form never reaches the engine (ledger.no.climbPlan); one the engine does not read as
     written (a choice it would change, a value off the grid) is said so, with the settings it reads */
  if (!climbPlanOk(P)) return Object.assign({ ok: false, reason: refusal({ reason: 'climbPlan' }) }, base);
  const j = judgeSafe(judge, P); if (!j) return Object.assign({ ok: false, reason: t('api.climb.unread') }, base);
  return Object.assign({ ok: true }, base, { yours: climbOut(r, P, j, bar), standing: climbStanding(r, climbWould(W, r, judge, P)) });
}
/* submit a climb: a row and a setting, drafted as the try entry with climb and plan the ledger checks (a row that keeps
   climbs, a setting in its form, new among the row's climbs: its refusals climb, climbPlan and same). As the row's view
   keeps one, only a setting the engine reads, from Engineering up and not today's thing itself; the reason is the
   view's own words. Comes back as the entry's file and the link, with the climb and where it would stand */
export function submitClimb({ row, plan, words, author, kind, ai, about } = {}) {
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  const r = climbRow(row); if (!r) return { ok: false, reason: refusal({ reason: 'climb' }), rows: CLIMBS.slice(), how: climbHow() };
  if (!climbPlanOk(plan)) return { ok: false, reason: refusal({ reason: 'climbPlan' }), how: climbHow() };
  const W = settled(), judge = climbJudge(r, W), j = judgeSafe(judge, plan);
  if (!j) return { ok: false, reason: t('api.climb.unread'), settings: climbSettings(r), how: climbHow() };
  const yours = climbOut(r, plan, j, barOf(r));
  if (j.today) return { ok: false, reason: t('fid.grid.climb.bar'), yours, how: climbHow() };
  if (j.height < CLIMB_CREDIT) return { ok: false, reason: t(r === 'fab' ? 'fid.grid.climb.below.fab' : 'fid.grid.climb.below.m'), yours, how: climbHow() };
  const out = entryOut(draftE({ kind: 'try', climb: r, plan, by: author || t('api.anon'), made: kind, ai: ai || '', words: words || '', about: about || null }, txt(author) + ' climb ' + r),
    { yours, standing: climbStanding(r, climbWould(W, r, judge, plan)) });
  return out.ok ? out : Object.assign(out, { how: climbHow() });
}

/* ---- Invent a transistor (#612, src/engines/switch.js): a switch tried as the lab tries it (its short word, or its
   material, shape and way of switching, an invented material's dials), the engine's answer against today's silicon
   fin and the 60 mV line, the lab's four goals, and every attempt the ledger keeps (switchAttemptsAt: points on the
   60 mV front, weighed on the engine's four counts, SW.FRONT_AXES, #1194; people's and agents' told apart, never ranked
   by anyone). With kind given, the attempt also comes back as
   a try entry for a person to send, like every proposal ---- */
const swDial = o => (o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(['eg', 'me', 'mh', 'dit'].filter(k => typeof o[k] === 'number').map(k => [k, o[k]])) : undefined);
export function trySwitch(a = {}) {
  const x = a || {}, spec = typeof x.sw === 'string' ? SW.specOf(x.sw) : SW.normal({ mat: txt(x.mat) || undefined, shape: txt(x.shape) || undefined, mech: txt(x.mech) || undefined, own: swDial(x.own) });
  if (typeof x.sw === 'string' && SW.specKey(spec) !== x.sw) return { ok: false, reason: t('ledger.no.sw'), materials: SW.MATERIAL_IDS.concat(['own']), shapes: SW.SHAPE_IDS, ways: SW.MECH_IDS };
  const key = SW.specKey(spec), r = SW.switchOf(spec), L = switchAttemptsAt(settled());
  const out = { sw: key, switch: switchFacts(r), clean: r.clean, goals: Object.fromEntries(SW.GOALS.map(k => [k, r.goals[k]])), line60: sig(SW.swingLimit()), silicon: switchFacts(SW.SILICON),
    front: { axes: SW.FRONT_AXES.map(([axis, better]) => ({ axis, better })), ready: SW.READY, yours: SW.pointOf(switchFacts(r)) },
    attempts: L.map(e => ({ id: e.id, by: e.by, made: e.made, agent: e.agent, words: e.words, sw: e.sw, swing: e.x, energy: e.y, speed: e.speed, ready: e.ready, guess: e.guess, state: e.state })), how: t('api.switch.how'), note: t('api.untrusted') };
  if (x.kind == null) return out;
  const bad = whoOk(x.kind, x.ai); if (bad) return Object.assign(out, { ok: false, reason: bad });
  return entryOut(draftE({ kind: 'try', sw: key, by: x.author || t('api.anon'), made: x.kind, ai: x.ai || '', words: x.words || '', about: x.about || null }, txt(x.author) + ' switch'), out);
}

/* ---- A thousand that pass (src/engines/thousand.js): a program's thousand designs for a need, all passing every check;
   the people around the need that no check measures; and a choice with its reason, prepared as a try entry for a person
   to send. People's choices and agents' come back apart, never mixed, read from the entries alone ---- */
const r3 = x => +x.toPrecision(3);
export function chooseDesign({ need, pick, reason, author, kind, ai, about } = {}) {
  const id = need || 'phone', N = Thousand.needOf(id);
  if (!N) return { ok: false, reason: t('ledger.no.choice'), needs: Object.keys(Thousand.NEEDS) };
  const D = Thousand.thousand(id), L = Thousand.limits(id), C = choicesAt(settled(), id);
  const group = list => list.map(e => ({ id: e.id, by: e.by, pick: e.pick, reason: e.words }));
  const out = {
    need: id, what: t('th.intro', { n: D.length }), limits: L,
    people: Thousand.PEOPLE.map(p => ({ id: p, name: t('th.person.' + p + '.s'), what: t('th.person.' + p + '.d') })),
    choicesNoCheckScores: Thousand.TRAITS.map(T => ({ id: T.id, name: t('th.trait.' + T.id + '.t'), values: T.values.map(v => ({ id: v, what: t('th.trait.' + T.id + '.' + v), leans: Thousand.LEAN[T.id][v] })) })),
    columns: ['id', 'powerW', 'costUsd', 'tokensPerSecond', 'areaMm2', ...Thousand.TRAITS.map(T => T.id), ...Thousand.PEOPLE.map(p => 'lean.' + p)],
    designs: D.map(d => [d.id, r3(d.m.power), r3(d.m.cost), Math.round(d.m.tps), Math.round(d.m.area), ...Thousand.TRAITS.map(T => d.traits[T.id]), ...Thousand.PEOPLE.map(p => d.lean[p])]),
    chosen: { people: group(C.people), agents: group(C.agents) },
    how: t('api.choose.how'), note: t('api.untrusted')
  };
  if (pick == null && reason == null) return out;
  const bad = whoOk(kind, ai); if (bad) return Object.assign(out, { ok: false, reason: bad });
  if (kind !== 'person' && kind !== 'ai') return Object.assign(out, { ok: false, reason: t('ledger.no.chooser') });
  const e = draftE({ kind: 'try', choice: id, pick, words: typeof reason === 'string' ? reason.trim() : reason, by: author || t('api.anon'), made: kind, ai: ai || '', about: about || null }, txt(author) + ' choice ' + id);
  const res = entryOut(e);
  delete out.designs; delete out.columns;
  return Object.assign(out, res, res.ok ? { picked: Thousand.designOf(id, pick) } : {});
}

/* ---- Grow an architecture nobody has built (src/engines/arch.js, #407, #410): score a recipe and a history, the agents'
   forks for the state it reaches, and an attempt prepared as a try entry. A history is plain data (Arch.histOf): the
   recipe it starts from (a key, where/carrier/told/shape, or the four as an object), the stepping stones it starts with,
   the focus of each year, and the forks and stones between years in order. The ledger grows it again the same way ---- */
const archRecipeKey = x => (typeof x === 'string' ? x : x && typeof x === 'object' && !Array.isArray(x) ? Arch.GENES.map(k => x[k]).join('/') : '');
function archRead(a) {
  const h = { start: archRecipeKey(a.start == null ? Arch.TODAY : a.start), stones: a.stones == null ? {} : a.stones, years: a.years == null ? [] : a.years, changes: a.changes == null ? [] : a.changes };
  const empty = Array.isArray(h.years) && !h.years.length;
  if (!Arch.histOk(Object.assign({}, h, { years: empty ? [[]] : h.years }), false) || (empty && !(Array.isArray(h.changes) && !h.changes.length))) return null;
  return { h, st: empty ? Arch.start(Arch.recipeOf(h.start), h.stones) : Arch.replay(h).st };
}
const archNo = () => ({ ok: false, reason: t('ledger.no.arch'), how: t('api.arch.how') });
const recipeOut = g => ({ key: Arch.keyOf(g), ...g, words: t('ar.recipe', { where: t('ar.opt.where.' + g.where), carrier: t('ar.opt.carrier.' + g.carrier), told: t('ar.opt.told.' + g.told), shape: t('ar.opt.shape.' + g.shape) }) });
const archBy = e => ({ id: e.id, by: e.by, made: e.made, group: ARCH_AGENTS.includes(e.made) ? 'agents' : 'people', recipe: e.facts.g, wins: e.facts.wins, years: e.facts.years, state: e.state });
export function growArchitecture(a = {}) {
  const R = archRead(a || {}); if (!R) return archNo();
  const { h, st } = R, sc = Arch.scoreOf(st), M = Arch.maturityOf(st), kn = Arch.knownOf(st.g), L = archAttempts(settled()), key = Arch.keyOf(st.g);
  return {
    recipe: recipeOut(st.g), built: kn ? { name: t('ar.known.' + kn.id), status: t('ar.st.' + kn.status) } : null, landmarks: Arch.landmarksOf(st.g).map(k => ({ id: k.id, name: t('ar.known.' + k.id), status: t('ar.st.' + k.status), fact: k.fact, countsFromSeason: k.from || 1 })), genesFromToday: Arch.novelty(st.g), year: st.year, people: Math.round(st.people), attemptsAYear: Math.round(st.people * Arch.ATTEMPTS),
    needs: Arch.NEEDS.map(n => ({ need: n, name: t('ar.need.' + n), now: sig(sc[n].now), could: sig(sc[n].could), can: sc[n].can, wins: sc[n].wins, lacks: Arch.missesOf(st.g, n) })),
    wins: Arch.winsOf(st), polish: Object.fromEntries(Arch.DIRS.map(d => [d, sig(M[d])])), suggest: Arch.novelty(st.g) ? Arch.suggest(st, 'archniche') : null,
    goals: Object.fromEntries(Object.keys(Arch.GOALS).map(id => [id, Arch.goalOf(st, id)])),
    history: Arch.histClaim(h, Arch.winsOf(st)),
    ledger: { here: L.all.filter(e => e.facts.g === key).map(archBy), firstToWin: Object.fromEntries(Arch.NEEDS.map(n => [n, L.first[n] ? archBy(settled().byId[L.first[n]]) : null])), people: L.people.length, agents: L.agents.length },
    how: t('api.arch.how'), note: t('api.untrusted')
  };
}
/* the field of every attempt (#448, src/engines/population.js): every niche (a need, at a distance from today's computer) with
   its champion and how many recipes there could serve it and nobody has tried; every attempt the ledger keeps with its
   credit. Read from the entries alone, so an agent can choose where to sweep; its attempts come back as entries */
export function architectureField() {
  const W = settled(), atts = Pop.population((W.arch || []).map(id => W.byId[id])), cen = Pop.census(atts), tried = new Set(atts.map(a => a.key));
  /* where it stands on the map of every architecture (#866): the rungs it keeps and when its structure is set */
  const who = a => Object.assign(a.built ? { built: a.id, name: t('ar.known.' + a.id), status: t('ar.st.' + a.by) } : { id: a.id, by: a.who, made: a.made, group: a.agent ? 'agents' : 'people' }, { route: a.route, set: a.set });
  const open = Arch.NEEDS.map(n => [0, 0, 0, 0, 0]);
  Arch.allRecipes().forEach(g => { if (tried.has(Arch.keyOf(g))) return; Arch.NEEDS.forEach((n, ni) => { if (Arch.potentialOf(g, n) > 0) open[ni][Arch.novelty(g)]++; }); });
  return {
    needs: Arch.NEEDS.map(n => ({ need: n, name: t('ar.need.' + n) })),
    niches: Arch.NEEDS.flatMap((n, ni) => [1, 2, 3, 4].map(d => { const c = cen.champ[ni][d]; return { need: n, genesFromToday: d, champion: c ? Object.assign({ recipe: c.key, now: sig(c.now) }, who(c.a)) : null, untried: open[ni][d] }; })),
    attempts: atts.filter(a => a.by === 'ledger').map(a => Object.assign(who(a), { recipe: a.key, genesFromToday: Arch.novelty(a.g), years: a.years, wins: Arch.winsOf(a.st), firstToTry: a.first, firstToWin: a.firstIn })),
    tried: cen.tried, aheadOfToday: cen.wins,
    /* the built recipes, each a point with its coordinates, and the map they and the attempts make (#866): across the
       rungs kept, up when the structure is set (people, search, use); its top right is mostly empty, and said so */
    built: atts.filter(a => a.built).map(who), map: Pop.mapOf(atts),
    /* the seasons and the fair cap (#480): the engine's season, the attempts each author may have scored a day, how many
       were kept over it, and the closed seasons' champions, kept as history */
    purposes: purposesOf(W).all.map(e => ({ purpose: e.purpose, name: e.name, by: e.by, made: e.made, w: e.w, must: e.must || {}, closest: sig(e.closest || 0), wonBy: e.wonBy ? { id: e.wonBy, by: W.byId[e.wonBy].by } : null, openNeedNow: purposesOf(W).open === e.id })),
    season: Arch.VERSION, scoredPerAuthorPerDay: DAY_CAP, overTheCap: (W.archOver || []).length,
    pastChampions: Pop.pastChampions().map(c => ({ season: c.season, need: c.need, genesFromToday: c.d, id: c.id, by: c.built ? t('ar.known.' + c.id) : c.who })),
    how: t('api.field.how'), note: t('api.untrusted')
  };
}
/* ---- frontier (#730; the port's purpose, decided 1 December 2026, #687: where people and agents work on what nobody
   has answered yet). Every open edge of the lab in one call, so an agent starts at the edges, not at a visitor's tour:
   the plan's pieces and the designs no break has tried, the questions asked and the stops nobody has asked under, the
   puzzles, the switch front and the block's front, the machines' needs, the flagship's climbs' open steps (#1252), the
   architecture field's niches and open needs, and the reports not
   yet fixed. Each edge says its state (untried: no attempt yet; tried: attempts and none standing; holding: an attempt
   or a design stands, to be beaten or broken; broken: what stood was broken, or something does not work) and the tool
   that works on it. Read from the entries alone, like everything here; a few per kind, with the counts, so an agent's
   context is not flooded ---- */
export const EDGE_KINDS = Object.freeze(['plan', 'question', 'puzzle', 'switch', 'front', 'machine', 'climb', 'niche', 'need', 'fork', 'report']);
const EDGE_STATES = ['untried', 'broken', 'tried', 'holding'], PER_KIND = 5;
export function frontierOf(a = {}, W = settled()) {
  const kind = a && typeof a === 'object' ? a.kind : undefined;
  if (kind != null && !EDGE_KINDS.includes(kind)) return { ok: false, reason: t('api.edge.kind'), kinds: EDGE_KINDS.slice() };
  const E = [], add = (k, id, where, state, tool, args, why) => E.push({ id, kind: k, where, state, tool, args, why });
  frontier(W).forEach(f => {
    if (f.kind === 'build') add('plan', 'build.' + f.piece, f.piece, (W.pieces[f.piece] || []).length ? 'broken' : 'untried', 'propose_design', { need: f.piece }, t('build.need.' + f.piece + '.d'));
    else if (f.kind === 'engine') add('plan', 'engine.' + f.piece, f.piece, 'untried', 'list_plan', {}, t('api.edge.engine'));
    else if (f.kind === 'break') add('plan', 'break.' + f.of, f.piece, 'holding', 'propose_break', { design: f.of }, t('api.open.break'));
    else if (f.kind === 'ask') add('question', 'ask.' + f.q, f.at, f.work ? 'tried' : 'untried', 'propose_question', { at: f.at, under: f.q }, W.byId[f.q].q);
    else if (f.kind === 'puzzle') add('puzzle', 'puzzle.' + f.puzzle, f.puzzle, !f.attempts ? 'untried' : f.best ? 'holding' : 'tried', 'submit_attempt', {}, t('api.open.puzzle'));
    else if (f.kind === 'report') add('report', 'report.' + f.of, f.at, 'broken', 'look', { at: f.at }, W.byId[f.of].words);
  });
  /* the stops nobody has asked under: a question the lab puts there with no question entry naming it */
  const asked = new Set(W.entries.filter(e => e.kind === 'question').map(e => e.at + '/' + (e.under || '')));
  DEPTHS.forEach(d => stopsAt(d).filter(k => !asked.has(d + '/' + k)).forEach(k => add('question', 'stop.' + d + '.' + k, d, 'untried', 'propose_question', { at: d, under: k }, t('stop.' + k + '.q'))));
  const sw = switchAttemptsAt(W);
  add('switch', 'switch.front', 'switch', sw.length ? 'holding' : 'untried', 'try_switch', {}, t('api.edge.switch'));
  const front = frontAttemptsAt(W, FRONT, frontScore(geoEffFront()));
  add('front', 'front.' + FRONT, 'block', front.length ? 'holding' : 'untried', 'submit_front', {}, t('api.edge.front'));
  /* the machines' needs (#927): a machine from shared blocks for each, held while an attempt kept stands on the ledger's
     front (src/engines/ledger.js bestMachine); score a plan with machine_plan first */
  MACHINE_NEEDS.forEach(n => { const o = machineOpen(W, n); add('machine', 'machine.' + n, n, o.state, 'submit_machine', { need: n }, o.what); });
  /* the flagship's climbs (#1252): each row's step where a climb past Engineering meets no judge yet, the frontier drawn
     honestly: a machine's Exact with no real tool (the core's while no real tool has checked its ALU on the ledger, and
     said no while one differs), the fab's Exact for the choices no real line runs, and Ensemble, which judges no climb
     yet. Tried once a climb is kept on the row; the machines' harness never runs here (climb_plan reads the standings) */
  CLIMBS.forEach(r => { const st = ((W.climbs || {})[r] || []).length ? 'tried' : 'untried', name = t('fid.grid.thing.' + r), args = { row: r };
    const ens = () => add('climb', 'climb.' + r + '.ensemble', r, st, 'climb_plan', args, t('api.edge.climb.ensemble', { name }));
    if (r === 'fab') { add('climb', 'climb.fab.exact', r, st, 'climb_plan', args, t('api.edge.climb.fab', { name, prints: PRINTS.filter(p => !REAL_PRINT[p]).join(', '), wafers: WAFER_IDS.filter(w => !REAL_WAFER[w]).join(', '), lot: REAL_LOT })); ens(); return; }
    const X = r === SL.TODAY ? SL.coreExact(W) : null;
    if (X && X.state === 'checked') ens();
    else if (X && X.state === 'differs') add('climb', 'climb.' + r + '.exact', r, 'broken', 'climb_plan', args, t('api.edge.climb.differs', { name }));
    else add('climb', 'climb.' + r + '.exact', r, st, 'climb_plan', args, t('api.edge.climb.exact', { name }));
  });
  const F = architectureField();
  /* a niche with a champion holds (the champion stands, to be beaten), and says who holds it; its untried recipes are
     still there to try (#1067: the words and the state agree) */
  F.niches.filter(n => n.champion || n.untried > 0).forEach(n => { const c = n.champion, w = { need: t('ar.need.' + n.need), d: n.genesFromToday, n: n.untried };
    add('niche', 'niche.' + n.need + '.' + n.genesFromToday, n.need, c ? 'holding' : 'untried', 'grow_architecture', {}, c ? t('api.edge.niche.held', Object.assign(w, { holder: c.built ? c.name : c.by })) : t('api.edge.niche', w)); });
  F.purposes.filter(p => !p.wonBy).forEach(p => add('need', 'need.' + p.purpose, p.purpose, p.closest > 0 ? 'tried' : 'untried', 'submit_architecture', {}, t('api.edge.need', { name: p.name })));
  /* the kept attempts of this season no fork has tried yet (#823): fork one at a year, one gene changed. A closed
     season's attempts are never listed here (no fork takes them); closedAttempts counts them, so an empty list of forks
     says why, and list_ledger marks each (#1067) */
  (W.arch || []).filter(id => !forksOn(W, id).all.length).forEach(id => { const e = W.byId[id]; add('fork', 'fork.' + id, e.facts.g, 'untried', 'propose_fork', { on: id }, t('api.edge.fork', { by: e.by, years: e.facts.years })); });
  const all = kind ? E.filter(e => e.kind === kind) : E;
  const counts = Object.fromEntries(EDGE_KINDS.map(k => [k, Object.fromEntries(EDGE_STATES.map(s => [s, all.filter(e => e.kind === k && e.state === s).length]))]));
  /* untried first, then what broke, what was tried, what holds; within a state, the order each source gives (the
     ledger's pull for the plan and the questions asked) */
  const shown = EDGE_KINDS.flatMap(k => all.filter(e => e.kind === k).sort((x, y) => EDGE_STATES.indexOf(x.state) - EDGE_STATES.indexOf(y.state)).slice(0, kind ? 40 : PER_KIND))
    .sort((x, y) => EDGE_STATES.indexOf(x.state) - EDGE_STATES.indexOf(y.state));
  return { edges: shown, count: all.length, counts, kinds: EDGE_KINDS.slice(), season: seasonOut(W), closedAttempts: (W.archPast || []).length, how: t('api.edge.how'), note: t('api.untrusted') };
}
/* the agents' forks for the state a history reaches (after its first year, as in the lab): each one gene changed,
   worked out by the engine, with the history that takes it. They propose; whoever runs them decides */
export function archForks(a = {}) {
  const R = archRead(a || {}); if (!R) return archNo();
  const { h, st } = R;
  if (!st.year) return { year: 0, forks: [], note: t('ar.ag.first') };
  return { year: st.year, recipe: recipeOut(st.g), how: t('ar.ag.how'), ledger: ledgerForks(h, st, settled()),
    forks: Arch.agentForks(st).map(c => ({ gene: c.gene, option: c.option, name: t('ar.gene.' + c.gene) + ': ' + t('ar.opt.' + c.gene + '.' + c.option), couldWin: c.could, bestNow: sig(c.now), loses: c.lost, opens: c.gain,
      then: { start: h.start, stones: h.stones, years: h.years, changes: h.changes.concat({ at: st.year, gene: c.gene, option: c.option }) } })) };
}
/* the forks the ledger holds on a history (#823): every kept fork made at the recipe this history stands at now, as the
   history would take it (then); people's and agents' apart, never ranked. Entries' words are data */
function ledgerForks(h, st, W) {
  const key = Arch.keyOf(st.g), out = e => ({ id: e.id, by: e.by, made: e.made, ai: e.ai || '', on: e.facts.fork.of, at: e.facts.fork.at, gene: e.facts.fork.gene, option: e.facts.fork.option,
    name: t('ar.gene.' + e.facts.fork.gene) + ': ' + t('ar.opt.' + e.facts.fork.gene + '.' + e.facts.fork.option),
    then: { start: h.start, stones: h.stones, years: h.years, changes: h.changes.concat({ at: st.year, gene: e.facts.fork.gene, option: e.facts.fork.option }) } });
  const all = forksAt(archAttempts(W).all, key).filter(e => st.g[e.facts.fork.gene] !== e.facts.fork.option);
  return { people: all.filter(e => !ARCH_AGENTS.includes(e.made)).map(out), agents: all.filter(e => ARCH_AGENTS.includes(e.made)).map(out) };
}
/* propose a fork of a kept attempt (#823): the attempt (on, its id), the year it forks at (at most the years it grew; its
   last if none), the gene and its option, and the years to grow on after it (none if left out). The history is the
   parent's up to that year, then the fork: the same one a stack standing there grows when it takes it. Comes back as the
   entry's file and the link, checked by the ledger like any attempt; a person takes it on Your stack, or not */
export function proposeFork(a = {}) {
  const W = settled();
  const { on, year, gene, option, words, author, kind, ai, about } = a || {};
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  const P = typeof on === 'string' && W.byId[on];
  if (!P || !P.ok || P.kind !== 'try' || P.arch == null) return { ok: false, reason: refusal({ reason: 'forkOf' }), how: t('api.fork.how') };
  /* a closed season's attempt is refused at once, in the ledger's own words, with the seasons (#1067) */
  if (P.past || seasonState(Arch.seasonOf(P), W) === 'closed') return { ok: false, reason: refusal({ reason: 'forkSeason' }), season: seasonOut(W), how: t('api.fork.how') };
  const at = year == null ? P.arch.years.length : year;
  if (!Number.isInteger(at) || at < 1 || at > P.arch.years.length) return { ok: false, reason: t('api.fork.year', { n: P.arch.years.length }), how: t('api.fork.how') };
  if (!Arch.GENES.includes(gene) || !Arch.OPTIONS[gene].includes(option)) return { ok: false, reason: t('api.fork.gene'), how: t('api.fork.how') };
  const pc = P.arch.changes || [], more = Array.isArray(a.years) ? a.years : [];
  const h = { start: P.arch.start, stones: Object.assign({}, P.arch.stones || {}), years: P.arch.years.slice(0, at).map(f => f.slice()).concat(more), changes: pc.filter(c => c.at <= at).map(c => Object.assign({}, c)).concat({ at, gene, option }) };
  if (!Arch.histOk(h, false)) return archNo();
  const R = Arch.replay(h), arch = Object.assign(Arch.histClaim(h, []), { wins: a.wins == null ? R.wins : a.wins });
  return entryOut(draftE({ kind: 'try', arch, season: Arch.VERSION, forkOf: P.id, by: author || t('api.anon'), made: kind, ai: ai || '', words: words || '', about: about || null }, txt(author) + ' fork ' + gene + ' ' + option), { recipe: recipeOut(R.st.g), reached: R.wins, at });
}
/* submit an attempt: a history and the needs it claims (left out: the needs its recipe wins at the end), grown again by
   the ledger, which refuses a claimed win it does not reach. Comes back as the entry's file and the link */
export function submitArchitecture(a = {}) {
  const { words, author, kind, ai, about } = a || {};
  const bad = whoOk(kind, ai); if (bad) return { ok: false, reason: bad };
  const R = archRead(a || {}); if (!R || !R.h.years.length) return archNo();
  /* a claim that is not a list goes to the ledger as it is, to be refused there with a reason */
  const arch = Object.assign(Arch.histClaim(R.h, []), { wins: a.wins == null ? Arch.winsOf(R.st) : a.wins });
  return entryOut(draftE({ kind: 'try', arch, season: Arch.VERSION, by: author || t('api.anon'), made: kind, ai: ai || '', words: words || '', about: about || null }, txt(author) + ' arch ' + R.h.start.split('/').join(' ')), { recipe: recipeOut(R.st.g), reached: Arch.winsOf(R.st) });
}

/* ---- an agent in the studio (#510): an arrangement or a placement proposed, scored by the engines beside yours. It
   changes nothing: the studio shows it, and the person takes it or not. The lab runs no agent of its own ---- */
const arrOut = (g, F) => { const H = heatOf(floorplanOf(g, F)); return { shape: g.shape, where: g.where, hottest: sig(H.hottest), tripMm: sig(H.trip) }; };
/* an arrangement (shape and where it computes) for a recipe: the one you bring scored beside the recipe's own, or, if
   you bring none, the engine's search of all sixteen (the one both cooler and shorter, by the most) */
export function proposeArrangement({ recipe, ui, shape, where } = {}) {
  const g = Arch.normal(Object.assign({}, Arch.TODAY, recipe || {})), F = { ui: [0, 1, 2].includes(ui) ? ui : 1 };
  if (shape != null || where != null) {
    if ((shape != null && !Arch.CARRY.shape[shape]) || (where != null && !Arch.CARRY.where[where])) return { ok: false, reason: t('api.no.arrangement') };
    const p = Object.assign({}, g, shape != null ? { shape } : {}, where != null ? { where } : {}), y = arrOut(g, F), q = arrOut(p, F);
    return { ok: true, yours: y, proposed: q, coolerBy: sig(y.hottest - q.hottest), shorterByMm: sig(y.tripMm - q.tripMm), how: t('api.arrange.how'), note: t('api.propose.take') };
  }
  const P = arrangeProposal(g, F), y = arrOut(g, F);
  if (!P.proposed) return { ok: true, yours: y, proposed: null, how: t('api.arrange.how'), note: t('api.arrange.none') };
  const q = arrOut(Object.assign({}, g, { shape: P.proposed.shape, where: P.proposed.where }), F);
  return { ok: true, yours: y, proposed: q, coolerBy: sig(P.cooler), shorterByMm: sig(P.shorter), how: t('api.arrange.how'), note: t('api.propose.take') };
}
/* a placement of a job's cells (cell number → { x: site, r: row }): the one you bring scored beside the hand placement,
   or the engine's settled one; the wire, the longest path and its slack at the lab's clock */
export function proposePlacement({ job, code, place } = {}) {
  const p = PROJECTS.includes(job) && job !== 'core' ? job : 'alu', B = build({ p, code: typeof code === 'string' ? code : solutionOf(p) });
  if (!B.M || !B.ok) return { ok: false, reason: t('api.no.placeDesign') };
  const hand = Placer.handOf(B), period = Placer.clocksOf(B)[Placer.CLOCK_EXAMPLE], R = Placer.proposePlacement(B, hand, period, place || null);
  if (!R.proposed) return { ok: false, reason: t('api.no.place'), cells: B.M.cells.length, grid: Placer.gridOf(B) };
  const o = s => ({ wireSites: sig(s.wire), pathPs: Math.round(s.arrival), slackPs: Math.round(s.slack), meetsClock: s.meets });
  return { ok: true, job: p, cells: B.M.cells.length, grid: Placer.gridOf(B), clockPs: Math.round(period), yours: o(R.yours), proposed: o(R.proposed), place: R.place, better: R.better, how: t('api.place.how'), note: t('api.propose.take') };
}

/* ---- what if (#572, docs/SYSTEM.md §4): your stack carried from the atom to the mind (src/engines/path.js carry), and
   the same carry with guesses it leans on assumed (GUESSES, each held to its range). Read-only: no tool submits a what-if,
   no record is built on one (src/engines/chiprecord.js) and the ledger refuses an entry that holds one ---- */
const handsOut = h => (h ? Object.fromEntries(Object.entries(h).map(([k, v]) => [k, typeof v === 'number' && Number.isFinite(v) ? sig(v) : typeof v === 'boolean' ? v : null])) : null);
function carryOut(R) {
  const pk = R.rungs.machine && R.rungs.machine.more.pack;
  return { broken: R.broken, rungs: Object.fromEntries(Object.entries(R.rungs).map(([r, x]) => [r, handsOut(x.hands)])),
    pace: pk ? { pace: sig(pk.pace), linked: sig(pk.linked), heatLimit: sig(pk.limit), by: pk.by } : null, against: { need: R.against.need, now: sig(R.against.now), could: sig(R.against.could) } };
}
export function whatIf({ recipe, fine, aim, assume } = {}) {
  const g = Arch.normal(Object.assign({}, Arch.TODAY, recipe && typeof recipe === 'object' && !Array.isArray(recipe) ? recipe : {}));
  const st = stackOf(g, fine && typeof fine === 'object' && !Array.isArray(fine) ? fine : {}, aim), R = carry(st), W = assume == null ? null : carry(st, { assume });
  const guesses = ASSUMES.map(id => ({ id, at: GUESSES[id].at, by: GUESSES[id].by, now: guessNow(id), range: GUESSES[id].range, assumed: W && W.assumed && W.assumed[id] != null ? W.assumed[id] : null }));
  const base = { recipe: recipeOut(g), fine: R.fine, aim: R.aim, guesses, yours: carryOut(R), how: t('api.whatif.how'), kept: false, note: t('api.whatif.never') };
  if (W && !W.assumed) return Object.assign(base, { ok: false, reason: t('api.whatif.none') });
  return Object.assign(base, { assumed: W ? W.assumed : null, whatIf: W ? carryOut(W) : null });
}

/* ---- a part's lineage (#665, src/engines/lineage.js, docs/CHIP.md "Lineage"): your stack and your design made into the
   parts of your chip (your switch, your design, for a core its slice and program, and the chip), each with its id; for
   the part asked for (by its id; your chip's if none), the parts it was made from all the way down, the parts made from
   it, and the ledger's entries built on it (from) or that are evidence about it (on). Read-only: nothing is kept, and a
   part is computed, never stored, so the same settings make the same ids anywhere. A ledger entry's id gives its
   entries, and a design entry's part ---- */
const partOut = p => (p ? { id: p.id, kind: p.kind, of: p.of, from: p.from.slice(), by: p.by, made: p.made } : null);
const traceOut = e => ({ id: e.id, kind: e.kind, by: e.by, made: e.made, state: e.state, from: e.from || null, on: e.on || null });
export function partLineage({ id, recipe, fine, aim, design } = {}) {
  const rec = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : null);
  const g = Arch.normal(Object.assign({}, Arch.TODAY, rec(recipe) || {})), st = stackOf(g, rec(fine) || {}, aim), d = rec(design);
  const P = partsOf(st, d ? { p: d.p, code: typeof d.code === 'string' ? d.code : undefined, slice: d.slice, regs: rec(d.regs) } : null), W = settled();
  const parts = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, partOut(p)]));
  const ask = id == null ? P.chip.id : typeof id === 'string' ? id : '', entry = W.byId[ask] || null;
  /* a design entry is a part too: its job's text (design.js), made by its author */
  const N = entry && entry.ok && entry.kind === 'design' ? needOf(entry.piece) : null, own = N && N.project ? designParts({ p: N.project, code: entry.code }, { by: entry.by, made: entry.made }).design : null;
  const key = own ? own.id : ask, found = partById(key);
  if (!found && !entry) return { ok: false, reason: t('api.lineage.none'), parts, how: t('api.lineage.how') };
  return { ok: true, parts, asked: ask, part: partOut(found), lineage: found ? lineageOf(key).map(partOut) : [], users: found ? usersOf(key).map(partOut) : [],
    builtOn: builtOn(W, ask).concat(own ? builtOn(W, own.id) : []).map(traceOut), evidence: evidenceOn(W, ask).concat(own ? evidenceOn(W, own.id) : []).map(traceOut),
    isPart: isPart(ask), how: t('api.lineage.how'), note: t('api.untrusted') };
}

/* ---- the studio's engines and moving bits as tools (#677): timing (src/engines/timing.js: will the answers arrive in
   time?), the factory's design rules and the masks (rules.js), the description as Verilog (verilog.js), and moving bits
   (bits.js: one bit's trip, and Keep the chef busy). Thin: the arguments the lab takes, the engine's own result exactly
   as the lab computes it, and its mark of how true it is (src/data/fidelity.js FIDS). Read-only: nothing is kept ---- */
/* the clock the studio's card times against (src/v2/studio-look.js CLOCK_MHZ: the fastest a Tiny Tapeout chip's pins
   carry, facts tt-clock), and the one Keep the chef busy measures a trip against (src/v2/labs/bits.js GHZ); the tests
   hold each to the lab's */
export const CLOCK_MHZ = 66, GHZ = 3;
const NODES = Object.keys(TC.NODE);
/* how true each is: the engines' models, never one real chip (src/data/fidelity.js ENGINES); the rules and masks as the
   chip record marks them (src/engines/chiprecord.js fid); a design's Verilog is the design engine's, lifted to checked
   when a tool from outside the lab agreed on that very design (src/engines/reality.js, as markOf does for the bench) */
const FID = { timing: { f: 'computed', by: 'timing' }, rules: { f: 'computed', by: 'rules' }, design: { f: 'computed', by: 'design' } };
/* a design as check_design builds it, or the refusal: no such job, or a description that does not read */
function designFor({ job, code, slice, regbit, select } = {}) {
  const p = jobOf(job); if (!p) return { no: { ok: false, reason: t('api.noJob', { id: txt(job), jobs: PROJECTS.join(', ') }) } };
  const B = build({ p, code: typeof code === 'string' ? code : undefined, slice, regs: { bit: regbit || null, select: select || null } });
  return B.errs.length ? { no: { ok: false, job: p, reason: t('api.eng.reads'), errors: errsOf(B) } } : { p, B };
}
const noneYet = p => ({ ok: false, job: p, reason: t('api.eng.none') });
/* timing: the longest chain of gates between two flip-flops, the time a tick must allow, the slack at a clock (MHz; the
   studio's when left out) and a process (nm), the fastest clock it could run at; a slice with a carry also copied 32 in
   a row, as the studio's card shows it (times in ps) */
export function checkTiming(a = {}) {
  const x = a || {}, R = designFor(x); if (R.no) return R.no;
  const mhz = x.mhz == null ? CLOCK_MHZ : x.mhz, node = x.node == null ? '130' : x.node;
  if (typeof mhz !== 'number' || !(mhz > 0 && mhz <= 10000) || !NODES.includes(node)) return { ok: false, job: R.p, reason: t('api.timing.no', { nodes: NODES.join(', ') }) };
  const { p, B } = R, period = periodOf(mhz), T = timeDesign(B, period, node); if (!T) return noneYet(p);
  const row = !T.copies && B.ins.includes('cin') && B.outs.includes('cout') ? chained(B, 32, 'cin', 'cout', period, node) : null;
  return { ok: true, job: p, clockMHz: mhz, node, timing: T, row, fidelity: FID.timing, how: t('api.timing.how'), model: t('api.timing.model') };
}
/* the factory's rules on the design's tile, each kept or broken and where, and the masks it needs against SKY130's own */
export function checkRules(a = {}) {
  const R = designFor(a || {}); if (R.no) return R.no;
  const { p, B } = R, rules = rulesOf(B); if (!rules) return noneYet(p);
  const masks = maskSet(B);
  return { ok: true, job: p, allKept: allKept(rules), rules, ruleNames: Object.fromEntries(RULES.map(r => [r.id, t('studio.rule.' + r.id)])),
    masks, maskGroups: Object.fromEntries(masks.groups.map(g => [g.id, t('studio.mask.' + g.id)])), fidelity: FID.rules, how: t('api.rules.how') };
}
/* the description as Verilog, what an open synthesis program such as Yosys reads (for the core, its ALU slice); for a job
   a tool from outside can check, the design's part and the checks from outside the ledger keeps on it */
const realityOut = e => ({ id: e.id, tool: e.tool, version: e.version, agrees: e.agrees, cellsLab: e.lab, cellsOutside: e.outside, by: e.by });
export function getVerilog(a = {}) {
  const R = designFor(a || {}); if (R.no) return R.no;
  const { p, B } = R, V = verilogOf(B); if (!V || !V.text) return noneYet(p);
  const W = settled(), part = checkable(p) ? partIdOf(p, B.code) : null, O = part ? realityOf(W, part) : { agree: [], differ: [] }, by = part ? checkedBy(W, part) : null;
  return { ok: true, job: p, verilog: V.text, lines: V.lines, part, outside: { agree: O.agree.map(realityOut), differ: O.differ.map(realityOut) },
    fidelity: by ? { f: 'checked', by: 'design', reality: { id: by.id, tool: by.tool, version: by.version, lab: by.lab, outside: by.outside } } : FID.design, how: t('api.verilog.how'), note: t('api.untrusted') };
}
/* moving bits: Keep the chef busy at a level under a plan of its six levers (every round, the catches, the walls, whether
   it clears), the lever to pull next, one bit's trip from a memory at a place, and the attempts the ledger keeps there */
export function movingBits(a = {}) {
  const x = a || {}, level = x.level == null ? MB.LEVEL_IDS[0] : x.level, plan = x.plan == null ? {} : x.plan, at = x.trip == null ? 'board' : x.trip, ghz = x.ghz == null ? GHZ : x.ghz;
  const base = { levels: MB.LEVELS.map(l => ({ id: l.id, name: t('mb.lv.' + l.id + '.t'), question: t('mb.lv.' + l.id + '.q') })),
    levers: MB.LEVERS.map(l => ({ id: l.id, values: l.values, name: t('mb.lever.' + l.id + '.t'), catch: t('mb.lever.' + l.id + '.catch') })), trips: MB.TRIP_IDS,
    fidelity: labFid({ id: 'chef' }), how: t('api.bits.how'), note: t('api.untrusted') };
  const K = MB.kitchen(level, plan);
  if (!K.ok || !MB.TRIP_IDS.includes(at) || typeof ghz !== 'number' || !(ghz >= 0.1 && ghz <= 10)) return Object.assign({ ok: false, reason: t('api.bits.no') }, base);
  const W = settled(), ids = W.chef && Object.hasOwn(W.chef, K.level) ? W.chef[K.level] : [];
  return Object.assign({ ok: true, level: K.level, kitchen: K, hint: MB.hint(K.level, plan), trip: MB.trip(at, ghz), ghz,
    attempts: ids.map(id => W.byId[id]).map(e => ({ id: e.id, by: e.by, made: e.made, plan: e.plan, waiting: sig(e.facts.wait), joulesPerAnswer: sig(e.facts.energy), cleared: e.facts.cleared, best: (W.bestChef || {})[K.level] === e.id })) }, base);
}

/* ---- the tiers model (src/engines/tiers.js, #482, #697, #698): stack tiers of logic, put memory on them, cool between
   them, split into chiplets, choose the chiplets' link, the bonds' pitch, the cooler, the memory tier's device and its
   route, and read the curve the memory's placement sits on. Read-only, nothing kept (#1167). Every field is optional,
   left out the lab's start; one out of range is refused, naming it ---- */
const PACK_FIELDS = { tiers: TZ.TIERS, chiplets: TZ.CHIPLETS, link: TZ.LINK_LADDER, pitch: TZ.PITCHES, sink: TZ.SINKS, cell: CHOICES.cell, route: TZ.ROUTES };
const PACK_MM = [0, 13];
/* a count JSON can carry: a device that never wears out (Infinity) is said, never turned into null (null: no source) */
const countOut = n => (n === Infinity ? 'unlimited' : n);
export function packageOf(a = {}) {
  const x = a || {}, no = (field, allowed) => ({ ok: false, field, reason: t('api.package.no', { field, allowed }) });
  for (const [k, L] of Object.entries(PACK_FIELDS)) if (x[k] != null && !L.includes(x[k])) return no(k, L.join(', '));
  for (const k of ['memOn', 'cool']) if (x[k] != null && typeof x[k] !== 'boolean') return no(k, 'true, false');
  if (x.mm != null && !(typeof x.mm === 'number' && x.mm >= PACK_MM[0] && x.mm <= PACK_MM[1])) return no('mm', PACK_MM.join(' to '));
  const s = TZ.normal(x), K = TZ.packOf(x), link = x.link == null ? 'interposer' : x.link, cell = x.cell == null ? TZ.CELLS_DEFAULT : x.cell, route = x.route == null ? TZ.ROUTES[0] : x.route;
  const o = Object.assign({}, s, { pitch: K.pitch, sink: K.sink, link }), B = TZ.build(o), C = TZ.coolerOf(K.sink);
  const factsOf = e => (e ? (e.changes || []).map(c => c.fact).filter(Boolean) : []);
  const device = c => { const D = TZ.deviceOf(c, route, 'cache'), e = c === TZ.CELLS_DEFAULT ? null : innovationFor('cell', c);
    return { cell: c, chosen: c === cell, ok: D.ok, why: D.why, stage: D.stage, cycles: countOut(D.cycles), need: D.need, lifeSeconds: countOut(D.life), tmax: D.tmax, limit: D.limit, entry: D.entry, facts: factsOf(e) }; };
  const marks = [0, TZ.ON_TOP, TZ.CUSTOM, TZ.CHANNEL, 13].concat(x.mm != null ? [x.mm] : []);
  return { ok: true, setting: { tiers: s.tiers, memOn: s.memOn, cool: s.cool, chiplets: s.chiplets, link, pitch: K.pitch, sink: K.sink, bond: K.bond, cell, route },
    build: { E: B.E, watts: B.watts, T: B.T, hot: B.hot, hotAt: B.hotAt, limit: TZ.T_MAX, coolant: TZ.T_COOL, footprint: B.footprint, topsPerW: B.topsPerW, good: B.good, ok: B.ok },
    goal: TZ.GOAL, met: TZ.met(o), whyNot: TZ.whyNot(o), links: TZ.links(o),
    ladder: TZ.LINK_LADDER.map(TZ.linkOf).map(L => Object.assign(L, { chosen: L.id === link })),
    curve: marks.map((d, i) => Object.assign(TZ.placeOf(d, K.pitch), { asked: i === 5 })),
    devices: CHOICES.cell.map(device),
    facts: Object.assign({}, TZ.FACTS, { pitchFacts: TZ.PITCH_FACTS[K.pitch] || [], cooler: C.fact, bondRoute: TZ.BONDS[K.bond].fact }),
    how: t('api.package.how') };
}
