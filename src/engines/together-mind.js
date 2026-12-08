/* Together at the mind (#1083): many small models and one big one answering the same questions, judged by accuracy
   and the energy of a right answer together, never accuracy alone (#1063). The mind's level of parts acting together
   (docs/TOGETHER.md), built on src/engines/together.js: each history is seeded, a fan is 100 of them, and nothing here
   calls Math.random. No view yet: it stands alone, as the chip's engine does (src/engines/together-chip.js).

   The questions: a history is QUESTIONS questions of OPTIONS choices each (one right), each with a difficulty d in
   (0, 1): a share `hard` of them (what the level is given) drawn evenly from (EASY_TOP, 1), the rest from (0, EASY_TOP).
   A model of `p` parameters has a capacity c(p) = CAP_SLOPE x log10(p / CAP_FLOOR); it answers right with a chance that
   falls as d passes c (a logistic of width WIDTH, above the chance of a guess, 1 / OPTIONS), and when wrong it picks one
   of the wrong choices evenly. Nothing in the lab measures how often a small model or a big one is right: the curve and
   its three constants are marked guesses (GUESSES, below), never hidden; only the energy is computed.

   Every random number a question needs is drawn from the history's question stream, the same count whatever the dials
   (its difficulty, then each model's coin and its wrong pick), so every organization answers the same questions with
   the same coins: the big model's answer to a question is the same whether it answers alone or is asked by a cascade.
   The history's own generator (together.js run) is not drawn from.

   How the models act together (organization):
     vote     the small models are asked one by one; once one answer is held by `need` of them it stands (the rest are
              not asked), else every one answers and the answer most of them gave wins (the first to reach it, on a tie).
     cascade  the same poll, but when no answer can reach `need` the question goes to the big model, whose answer
              stands (the way routers send what the small model is unsure of to a big one).
     alone    the big model alone: the bar.
   need = ceil(agree x k) of the k small models, at least one.

   The dials: scale (k, the small models), organization (vote, cascade, alone), information exchange (exchange: the
   chance a small model reads the answers before it and gives the one most of them gave, instead of its own: agreement
   comes sooner, so a vote stops earlier and a cascade asks the big model less, but their errors copy each other), feedback (agree: the share that must agree for
   an answer to stand without asking more). Given: hard (the share of hard questions), small (a small model's size).

   What it costs: every model that ran answers with the energy of one answer of src/engines/budget.js (500 tokens,
   every weight read once and used once a token), its job scaled from the budget's 70-billion-parameter model to the
   model's parameters (ops and bytes both); the plan is the budget's, or yours as `plan`. The budget's energies are
   those of a 45 nm chip (its own header): absolute joules are high, shares and ratios hold. score() is run once per
   model size and plan, and cached. A plan's precision changes the energy only: what it costs in accuracy is the
   quantization lab's (aiserve.js quantize), not modelled here.

   The judge (#668: never one dial's position; #755: credited when it beats your own best or the field's):
     worse    fewer right answers than the big model alone on the same questions
     loses    as many right or more, and joules a right answer no lower than the big model alone's: it does not pay
     pays     lower, not lower than the field's best
     beats    lower than the field's best: the cheapest of the big model alone and the routers' cascade (exchange 0,
              every small model agreeing) over 1 to 5 small models of every size, among those as right as the big
              model alone, worked out by the engine (field)
   credited: as many right as the big model alone, and lower joules a right answer than the field's best or than `own`
   (your best), if given. How often right is also given as a range (the Wilson interval, together.js range).

   What it gives:
     ORGS, SIZES, BIG, TOKENS, OPTIONS, QUESTIONS, DIALS, FIELD_K, GUESSES, PARTS, CAP_SLOPE, CAP_FLOOR, WIDTH, EASY_TOP
     dialsOf(o)                the dials with defaults filled in and held to their ranges
     capacity(p)               a model's capacity from its parameters (a guess)
     chance(c, d)              how often a model of capacity c is right on a question of difficulty d (a guess)
     jobOf(p)                  the budget's job for a model of p parameters
     joulesOf(p, plan)         the energy of one answer from it (budget.js score, cached)
     need(d)                   how many small models must agree
     model(o)                  the history in together.js's form { periods: questions, start, step, end }
     history(o, seed)          one history { seed, asked, right, bigRight, joules, bigJoules, ran: { small, big }, up }
     cost(o, { k, seed })      a fan { runs, asked, right, bigRight, joules, bigJoules, perRight, bigPerRight, often,
                               ran, up }
     field(o)                  the field's best { perRight, org, k, small } (cached)
     judge(o, { own, k, seed }) { verdict, credited, beatsOwn, beatsField, holds, perRight, big, field, right, ... }
   No English here: a view names the ids. */

import { run, fan, HISTORIES, rng, range } from './together.js';
import { score, JOB, PLAN } from './budget.js';

export const ORGS = ['vote', 'cascade', 'alone'];
export const BIG = 70e9;                      // the big model: the budget's job is a 70-billion-parameter model's answer
export const TOKENS = JOB.ops / BIG;          // its answer's tokens (500): ops are a multiply-add a weight a token
export const SIZES = [1e9, 3e9, 8e9, 13e9];   // the small model's sizes, in parameters
export const OPTIONS = 4;                     // choices a question offers, one right
export const QUESTIONS = 40;                  // questions a history asks
export const MAX_K = 15;

export const DIALS = {
  k:        { min: 1, max: MAX_K, def: 5 },          // scale: how many small models
  org:      { ids: ORGS, def: 'vote' },              // organization: how they answer together
  exchange: { min: 0, max: 0.9, def: 0 },            // information exchange: the chance a model gives the answer most before it gave
  agree:    { min: 0.5, max: 1, def: 0.5 },          // feedback: the share that must agree for an answer to stand
  hard:     { min: 0, max: 1, def: 0.3 },            // given: the share of hard questions
  small:    { ids: SIZES, def: 8e9 }                 // given: a small model's parameters
};
/* the field's cascades: the routers' (exchange 0, every small model agreeing) at each of these counts, every size */
export const FIELD_K = [1, 2, 3, 4, 5];

/* ---- the guesses (a registry, as src/data/fidelity.js keeps them: each where it is set and its range) ---- */
export const CAP_SLOPE = 0.3;     // capacity gained for each tenfold of parameters
export const CAP_FLOOR = 1e8;     // the parameters at which a model's capacity is nothing
export const WIDTH = 0.08;        // how sharply the chance of a right answer falls as a question passes a model's capacity
export const EASY_TOP = 0.5;      // the difficulty that parts easy questions from hard ones
const GUESS = (at, range) => ({ f: 'idea', status: 'guess', by: 'together-mind', at, range });
export const GUESSES = {
  /* from models that gain little from size to ones whose capacity climbs steeply with it */
  'mind-cap-slope': GUESS('CAP_SLOPE', [0.15, 0.45]),
  /* the size below which a model only guesses, from ten million parameters to a billion */
  'mind-cap-floor': GUESS('CAP_FLOOR', [1e7, 1e9]),
  /* from a cliff (a model knows a question or does not) to a slow slope (it is often lucky past its depth) */
  'mind-width': GUESS('WIDTH', [0.02, 0.2]),
  /* where a question counts as hard: the same scale as a capacity */
  'mind-easy-top': GUESS('EASY_TOP', [0.3, 0.7])
};
/* the guesses each side of the judge leans on (the energy is budget.js's, computed there) */
export const PARTS = {
  accuracy: ['mind-cap-slope', 'mind-cap-floor', 'mind-width', 'mind-easy-top'],
  energy: []
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const num = (v, d) => (v == null || v === '' || isNaN(+v) ? d : +v);

export function dialsOf(o = {}) {
  const D = DIALS, real = (v, d) => clamp(num(v, d.def), d.min, d.max);
  return {
    k: Math.round(real(o.k, D.k)),
    org: ORGS.includes(o.org) ? o.org : D.org.def,
    exchange: real(o.exchange, D.exchange),
    agree: real(o.agree, D.agree),
    hard: real(o.hard, D.hard),
    small: SIZES.includes(+o.small) ? +o.small : D.small.def
  };
}

export const capacity = p => CAP_SLOPE * Math.log10(p / CAP_FLOOR);
export const chance = (c, d) => 1 / OPTIONS + (1 - 1 / OPTIONS) / (1 + Math.exp((d - c) / WIDTH));
export const need = d => Math.max(1, Math.ceil(d.agree * d.k - 1e-9));

/* the energy side: the budget's job scaled to a model's parameters, one answer's joules (cached by size and plan) */
export const jobOf = p => ({ ops: p * TOKENS, bytes: p * TOKENS * (JOB.bytes / JOB.ops), reuse: JOB.reuse });
const JOULES = new Map();
export function joulesOf(p, plan = PLAN) {
  const key = p + ':' + JSON.stringify(plan);
  if (!JOULES.has(key)) { const s = score(jobOf(p), plan); JOULES.set(key, s.ok ? s.joules : NaN); }
  return JOULES.get(key);
}

/* a question's draws, always the same count: its difficulty (2), the big model's coin and wrong pick (2), and each
   small model's coin, wrong pick and whether it copies (3 each) */
const DRAWS = 4 + 3 * MAX_K;
const questionRng = seed => rng(Math.imul(seed, 2246822519) + 7919);
const answerOf = (c, d, u, w) => (u < chance(c, d) ? 0 : 1 + Math.floor(w * (OPTIONS - 1)));   // 0 is the right choice

/* one question, answered by the organization: { answer, small (how many small models ran), big (0 or 1), up (asked the
   big one), bigAnswer (the big model's answer on its own coins, the bar), hard (a hard question), answers and copied (each
   small model's answer in the order asked, and whether it copied the answers before it: the view's picture, #1063) } */
function ask(d, x, capS, capB) {
  const q = x[0] < d.hard ? EASY_TOP + x[1] * (1 - EASY_TOP) : x[1] * EASY_TOP;
  const bigAnswer = answerOf(capB, q, x[2], x[3]);
  const hard = x[0] < d.hard, answers = [], copied = [];
  if (d.org === 'alone') return { answer: bigAnswer, small: 0, big: 1, up: false, bigAnswer, hard, answers, copied };
  const n = need(d), tally = new Array(OPTIONS).fill(0);
  let lead = -1, ran = 0;
  for (let i = 0; i < d.k; i++) {
    const u = x[4 + 3 * i], w = x[5 + 3 * i], h = x[6 + 3 * i], copy = i > 0 && h < d.exchange;
    const a = copy ? lead : answerOf(capS, q, u, w);
    tally[a]++; ran++; answers.push(a); copied.push(copy);
    if (lead < 0 || tally[a] > tally[lead]) lead = a;
    if (tally[lead] >= n) return { answer: lead, small: ran, big: 0, up: false, bigAnswer, hard, answers, copied };
    if (d.org === 'cascade' && tally[lead] + (d.k - ran) < n) break;
  }
  if (d.org === 'cascade') return { answer: bigAnswer, small: ran, big: 1, up: true, bigAnswer, hard, answers, copied };
  return { answer: lead, small: ran, big: 0, up: false, bigAnswer, hard, answers, copied };
}

/* the history in together.js's form: a period is a question */
export function model(o = {}) {
  const d = dialsOf(o), capS = capacity(d.small), capB = capacity(BIG);
  const eS = joulesOf(d.small, o.plan), eB = joulesOf(BIG, o.plan);
  return {
    periods: QUESTIONS,
    start(seed) { return { seed, qr: questionRng(seed), asked: 0, right: 0, bigRight: 0, small: 0, big: 0, up: 0, last: null }; },
    step(st) {
      const x = new Array(DRAWS); for (let i = 0; i < DRAWS; i++) x[i] = st.qr();
      const a = ask(d, x, capS, capB);
      st.asked++; st.right += a.answer === 0; st.bigRight += a.bigAnswer === 0;
      st.small += a.small; st.big += a.big; st.up += a.up; st.last = a;
    },
    end: st => ({
      seed: st.seed, asked: st.asked, right: st.right, bigRight: st.bigRight,
      joules: st.small * eS + st.big * eB, bigJoules: st.asked * eB,
      ran: { small: st.small, big: st.big }, up: st.up
    })
  };
}

export const history = (o = {}, seed = 1) => run(model(o), seed);

export function cost(o = {}, { k = HISTORIES, seed = 1 } = {}) {
  const runs = fan(model(o), k, seed), s = f => runs.reduce((a, h) => a + f(h), 0);
  const asked = s(h => h.asked), right = s(h => h.right), bigRight = s(h => h.bigRight);
  const joules = s(h => h.joules), bigJoules = s(h => h.bigJoules);
  return {
    runs, asked, right, bigRight, joules, bigJoules,
    perRight: right > 0 ? joules / right : Infinity, bigPerRight: bigRight > 0 ? bigJoules / bigRight : Infinity,
    often: range(right, asked), bigOften: range(bigRight, asked),
    ran: { small: s(h => h.ran.small), big: s(h => h.ran.big) }, up: s(h => h.up)
  };
}

/* the field's best: the big model alone or the routers' cascade, the cheapest a right answer among those as right as
   the big model alone, on the questions given (hard) and the plan */
const FIELD = new Map();
export function field(o = {}, { k = HISTORIES, seed = 1 } = {}) {
  const hard = dialsOf(o).hard, key = [hard, JSON.stringify(o.plan || null), k, seed].join(':');
  if (FIELD.has(key)) return FIELD.get(key);
  const alone = cost({ org: 'alone', hard, plan: o.plan }, { k, seed });
  let best = { perRight: alone.perRight, org: 'alone', k: 0, small: null, right: alone.right };
  for (const small of SIZES) for (const n of FIELD_K) {
    const f = cost({ org: 'cascade', k: n, small, exchange: 0, agree: 1, hard, plan: o.plan }, { k, seed });
    if (f.right >= alone.right && f.perRight < best.perRight) best = { perRight: f.perRight, org: 'cascade', k: n, small, right: f.right };
  }
  FIELD.set(key, best); return best;
}

export function judge(o = {}, { own = null, k = HISTORIES, seed = 1 } = {}) {
  const d = dialsOf(o), f = cost(Object.assign({}, d, { plan: o.plan }), { k, seed }), best = field(Object.assign({}, d, { plan: o.plan }), { k, seed });
  const holds = f.right >= f.bigRight, cheaper = f.perRight < f.bigPerRight;
  const beatsField = holds && f.perRight < best.perRight, beatsOwn = holds && Number.isFinite(own) && f.perRight < own;
  const verdict = !holds ? 'worse' : beatsField ? 'beats' : cheaper ? 'pays' : 'loses';
  return {
    verdict, credited: beatsField || beatsOwn, beatsOwn, beatsField, holds,
    perRight: f.perRight, big: f.bigPerRight, field: best, right: f.right, bigRight: f.bigRight, asked: f.asked,
    often: f.often, bigOften: f.bigOften, joules: f.joules, bigJoules: f.bigJoules, ran: f.ran, up: f.up,
    k: f.runs.length, dials: d
  };
}
