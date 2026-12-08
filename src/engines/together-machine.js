/* Together at the machine (#1082): a machine's blocks acting as one for a need, judged by what the machine spends a
   sound at the accuracy the need asks. The machine's level of parts acting together (docs/TOGETHER.md), built on
   src/engines/together.js: each history is seeded, a fan is 100 of them, and nothing here calls Math.random. No view
   yet: it stands alone, as the chip's engine did (src/engines/together-chip.js, #1057).

   The machine engine (src/engines/machine.js) gives each part of a need one form. Here one part, the need's learner
   (the hearing aid's filter), is served by a team of up to three of its forms at once, each an agent. A seeded stream
   of SOUNDS sounds comes in, each easy or hard (the share of hard ones is given); every form that hears a sound
   either answers it or, when it is not sure enough, hands it on.

   What a form does with a sound:
     exact     a form the machine engine calls exact (software, a circuit, a liquid fabric: machine.js exact) computes
               what was asked, bit for bit: never unsure, never wrong
     inexact   new matter that is not exact (in-memory compute, spikes, light, ...) gives an answer and a confidence c in
               [0, 1]: on an easy sound c is 1 less up to EASY_DOUBT (plus DRIFT for every sound since it last saw an
               exact answer), on a hard sound anywhere from 0 to HARD_SURE. It is wrong with chance (1 - c) / 2: no
               confidence is a coin (a definition, not a guess)

   How the team acts (organization):
     handoff   the forms in order of what they cost: the cheapest hears the sound; if it is less sure than `trust`, it
               hands the sound on to the next, and so on; the last always answers
     vote      every form answers; a form less sure than `trust` abstains; the majority of the rest wins, a tie goes to
               the dearest; if all abstain, the dearest answers anyway

   Feedback: whenever an exact form answers a sound, every inexact form that heard it learns from that answer, and its
   drift starts again from nothing; every `check` sounds (0: never) the cheapest exact form answers anyway, a check.

   What it costs (counting only what is shown, as machine.js play does): a form's energy a sound is the machine's
   energy with that form in the part, read from goalVerdict (its figures' energy now), so a team of one form costs
   exactly what the machine engine says. A form that computes a sound pays its share of the machine; one that is
   powered but idle draws IDLE of it. The team's energy is the machine's with the part's share so split. Every figure
   here with no engine behind it is a guess in GUESSES (where it is set, its range), never hidden.

   The judge (#668: never one dial's position; #755: credited when it beats your own best or the field's):
     breaks   a form in the team breaks a rule of the machine: the grammar, the need's or the goal's own (goalVerdict's
              binding, read, never recomputed; an energy binding is not a break: the together energy replaces it)
     wrong    the fan's accuracy (its 95% range's low end, over every sound) is under the bar the need asks
     loses    at the bar, and the machine spends no less a sound than the team's best form alone at the bar
     pays     less than any of its forms alone, not less than the field's
     beats    less than the field's best: the cheapest single form of the part that keeps the rules and meets the bar,
              worked out by the engine (field)
   credited: not broken, at the bar, and less than the field's best or than `own` (your best energy), if given.
   The machine engine's own verdict (goalVerdict.won, within a millionth of the least energy) is shown for each form
   and never weighed here: a team never spends the least a single plan can (it pays for its dear form's wakes and
   idling), so judged that way acting together could never win; the bar here is the field's best at equal accuracy.

   The four dials of Emergence: scale (forms: the team), organization (rule), information exchange (trust: how sure a
   form must be to answer alone), feedback (check: sounds between checks). Given: hard (the share of hard sounds), bar
   (the accuracy the need asks), and the need and its goal (engine arguments, so another need switches by data).

   What it gives:
     RULES, SOUNDS, DIALS, GUESSES, PARTS
     partOf(need)              the part a team serves: the need's first learner
     dialsOf(o)                the dials with defaults filled in and held to their ranges (the team: up to three of the
                               part's forms, distinct, in order of cost)
     unitsOf(o)                each form's machine energy a sound (goalVerdict's), its verdict, and the rest of the machine
     model(o)                  the team in together.js's form { periods: SOUNDS, start, step, end }, sound by sound
     history(o, seed)          one stream { seed, sounds, right, wakes, checks, uses, energy }
     cost(o, { k, seed })      a fan { runs, right, sounds, accuracy { lo, mid, hi }, energy, uses }
     field(o)                  the field's best single form { form, energy, accuracy } or null (cached)
     judge(o, { own, k, seed }) { verdict, credited, beatsOwn, beatsField, energy, accuracy, alone, field, members,
                               binding, uses, k, dials }
   No English here: a view names the ids. */

import { run, fan, range, HISTORIES } from './together.js';
import { formsOf, exact, costOf, goalVerdict, startPlan, made, lineFactor, START_FAB } from './machine.js';
import { needOf, GOALS } from '../data/blocks.js';

export const RULES = ['handoff', 'vote'];
export const SOUNDS = 240;                   // sounds in one history (a period is a sound)
export const TEAM = 3;                       // forms a team may hold at most

export const DIALS = {
  forms: { max: TEAM },                         // scale: the forms serving the part (default: defaultTeam)
  rule:  { ids: RULES, def: 'vote' },           // organization: how the forms share a sound
  trust: { min: 0, max: 1, def: 0.8 },          // information exchange: how sure a form must be to answer alone
  check: { min: 0, max: SOUNDS, def: 0 },       // feedback: sounds between checks by an exact form (0: never)
  hard:  { min: 0, max: 1, def: 0.2 },          // given: the share of hard sounds
  bar:   { min: 0.9, max: 0.999, def: 0.99 }    // given: the accuracy the need asks
};

/* ---- the guesses (a registry, as src/data/fidelity.js keeps them: each where it is set and its range) ---- */
export const EASY_DOUBT = 0.01;       // how far an inexact form's confidence can fall on an easy sound
export const HARD_SURE = 1;           // the most an inexact form can be sure of a hard sound
export const DRIFT = 5e-4;            // how much more doubt an inexact form gathers each sound it sees no exact answer
export const IDLE = 0.1;              // the share of its energy a form draws while powered and not computing a sound
const GUESS = (at, range) => ({ f: 'idea', status: 'guess', by: 'together-machine', at, range });
export const GUESSES = {
  /* from a well-trained analog filter (a tenth of a percent wrong on easy sounds) to a poor one (more than one in a hundred) */
  'machine-easy-doubt': GUESS('EASY_DOUBT', [0.001, 0.05]),
  /* from a form that knows a hard sound when it hears one (never sure of it) to one as sure of hard sounds as easy ones */
  'machine-hard-sure': GUESS('HARD_SURE', [0.5, 1]),
  /* from no drift (a digital form) to an analog memory's conductance drifting fast between calibrations */
  'machine-drift': GUESS('DRIFT', [0, 2e-3]),
  /* from a form whose supply is gated while it waits to one that only stops switching */
  'machine-idle': GUESS('IDLE', [0.01, 0.5])
};
/* the guesses each side of the judge leans on (each form's energy is the machine engine's, computed or marked there) */
export const PARTS = {
  accuracy: ['machine-easy-doubt', 'machine-hard-sure', 'machine-drift'],
  energy: ['machine-idle']
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const num = (v, d) => (v == null || v === '' || isNaN(+v) ? d : +v);
const real = (v, D) => clamp(num(v, D.def), D.min, D.max);

/* the part a team serves: the need's first learner (the hearing aid's filter) */
export const partOf = need => need.parts.find(p => p.block === 'learner') || need.parts[0];
const needIdOf = o => (o.need && needOf(o.need) ? o.need : 'hearing');
const goalOf = (id, g) => { const G = GOALS[id] || []; return G.find(x => x.id === g) || G[0] || { id: 'least' }; };

/* each form's machine energy a sound and its verdict (goalVerdict, read), and the rest of the machine (the machine's
   energy with the part costing nothing). Cached by need, goal and plan */
const UNITS = new Map();
export function unitsOf(o = {}) {
  const id = needIdOf(o), goal = goalOf(id, o.goal), need = needOf(id), part = partOf(need), base = Object.assign(startPlan(id), o.plan || {});
  const key = id + '|' + goal.id + '|' + JSON.stringify(base);
  if (UNITS.has(key)) return UNITS.get(key);
  const share = part.work / need.parts.reduce((a, p) => a + p.work, 0), forms = {};
  let rest = null;
  for (const f of formsOf(part.block)) {
    const plan = Object.assign({}, base, { [part.id]: f }), v = goalVerdict(id, plan, goal), energy = v.figures.find(x => x.id === 'energy').now;
    const k = made(need, plan).includes(part.id) ? lineFactor(plan.fab || START_FAB).high : 1, own = costOf(f, need, plan.sw).high * k;
    if (rest == null && Number.isFinite(own)) rest = energy - share * own;
    forms[f] = { form: f, exact: exact(f), energy, won: v.won, binding: v.binding, keeps: !v.binding || v.binding.by === 'energy' };
  }
  const U = { need: id, goal: goal.id, part: part.id, share, rest, forms };
  UNITS.set(key, U); return U;
}

/* the team a need opens with: its cheapest form that keeps the rules, and its cheapest exact one */
function defaultTeam(U) {
  const keep = Object.values(U.forms).filter(x => x.keeps && Number.isFinite(x.energy)).sort((a, b) => a.energy - b.energy);
  const a = keep[0], b = keep.find(x => x.exact);
  return [...new Set([a, b].filter(Boolean).map(x => x.form))];
}

export function dialsOf(o = {}) {
  const U = unitsOf(o), list = Array.isArray(o.forms) ? o.forms : typeof o.forms === 'string' ? o.forms.split(',') : null;
  let forms = list ? [...new Set(list.filter(f => U.forms[f]))].slice(0, TEAM) : [];
  if (!forms.length) forms = defaultTeam(U);
  forms = forms.map((f, i) => [f, i]).sort((a, b) => U.forms[a[0]].energy - U.forms[b[0]].energy || a[1] - b[1]).map(x => x[0]);
  return Object.assign(o.plan ? { plan: o.plan } : {}, { need: U.need, goal: U.goal, forms, rule: RULES.includes(o.rule) ? o.rule : DIALS.rule.def,
    trust: real(o.trust, DIALS.trust), check: Math.round(real(o.check, DIALS.check)), hard: real(o.hard, DIALS.hard), bar: real(o.bar, DIALS.bar) });
}

/* the team in together.js's form: a period is a sound. Every sound draws, in order, whether it is hard, then for each
   form a confidence and a chance of being wrong, whether used or not, so every rule hears the same sounds on a seed */
export function model(o = {}) {
  const d = dialsOf(o), U = unitsOf(d), F = d.forms.map(f => U.forms[f]), n = F.length, firstExact = F.findIndex(x => x.exact);
  return {
    periods: SOUNDS,
    start(seed) { return { seed, t: 0, right: 0, wakes: 0, checks: 0, since: new Array(n).fill(0), done: new Array(n).fill(0), last: null }; },
    step(st, t, r) {
      const hard = r() < d.hard, conf = [], wrong = [];
      for (let i = 0; i < n; i++) {
        const u = r(), v = r();
        if (F[i].exact) { conf.push(1); wrong.push(false); continue; }
        const c = hard ? u * HARD_SURE : 1 - u * Math.min(1, EASY_DOUBT + DRIFT * st.since[i]);
        conf.push(c); wrong.push(v < (1 - c) / 2);
      }
      const by = new Array(n).fill(false);
      let ok;
      if (d.rule === 'handoff') {
        for (let i = 0; i < n; i++) {
          by[i] = true;
          if (i === n - 1 || conf[i] >= d.trust) { ok = !wrong[i]; break; }
        }
        if (by.filter(Boolean).length > 1) st.wakes++;
      } else {
        let yes = 0, no = 0;
        for (let i = 0; i < n; i++) { by[i] = true; if (conf[i] >= d.trust) { if (wrong[i]) no++; else yes++; } }
        ok = yes > no ? true : no > yes ? false : !wrong[n - 1];
      }
      /* a check: the cheapest exact form answers anyway, every `check` sounds */
      if (d.check > 0 && firstExact >= 0 && (t + 1) % d.check === 0 && !by[firstExact]) { by[firstExact] = true; st.checks++; }
      const taught = F.some((x, i) => x.exact && by[i]);
      for (let i = 0; i < n; i++) { if (by[i]) st.done[i]++; if (!F[i].exact) st.since[i] = taught && by[i] ? 0 : st.since[i] + 1; }
      if (ok) st.right++;
      st.t++; st.last = { hard, by, ok, conf };
    },
    end(st) {
      /* the machine's energy a sound: the rest of it, and the part's share split by who computed each sound and who idled */
      const uses = {}; let e = U.rest;
      F.forEach((x, i) => { const a = st.done[i] / st.t, w = n === 1 ? 1 : a + IDLE * (1 - a); uses[x.form] = a; e += w * (x.energy - U.rest); });
      return { seed: st.seed, sounds: st.t, right: st.right, wakes: st.wakes, checks: st.checks, uses, energy: e };
    }
  };
}

export const history = (o = {}, seed = 1) => run(model(o), seed);

export function cost(o = {}, { k = HISTORIES, seed = 1 } = {}) {
  const runs = fan(model(o), k, seed), right = runs.reduce((a, h) => a + h.right, 0), sounds = runs.reduce((a, h) => a + h.sounds, 0);
  const uses = {}; for (const f of Object.keys(runs[0].uses)) uses[f] = runs.reduce((a, h) => a + h.uses[f], 0) / runs.length;
  return { runs, right, sounds, accuracy: range(right, sounds), energy: runs.reduce((a, h) => a + h.energy, 0) / runs.length, uses };
}

/* the field's best: the cheapest single form of the part that keeps the rules and meets the bar */
const FIELD = new Map();
export function field(o = {}, { k = HISTORIES, seed = 1 } = {}) {
  const d = dialsOf(o), U = unitsOf(d), key = [d.need, d.goal, d.hard, d.bar, JSON.stringify(d.plan || {}), k, seed].join(':');
  if (FIELD.has(key)) return FIELD.get(key);
  let best = null;
  for (const x of Object.values(U.forms)) {
    if (!x.keeps || !Number.isFinite(x.energy)) continue;
    const c = cost(Object.assign({}, d, { forms: [x.form] }), { k, seed });
    if (c.accuracy.lo >= d.bar && (!best || c.energy < best.energy)) best = { form: x.form, energy: c.energy, accuracy: c.accuracy };
  }
  FIELD.set(key, best); return best;
}

export function judge(o = {}, { own = null, k = HISTORIES, seed = 1 } = {}) {
  const d = dialsOf(o), U = unitsOf(d), c = cost(d, { k, seed });
  const members = d.forms.map(f => { const x = U.forms[f]; return { form: f, exact: x.exact, energy: x.energy, won: x.won, binding: x.binding }; });
  const broken = members.find(m => m.binding && m.binding.by !== 'energy') || null;
  let alone = null;
  for (const f of d.forms) {
    const a = d.forms.length === 1 ? c : cost(Object.assign({}, d, { forms: [f] }), { k, seed });
    if (a.accuracy.lo >= d.bar && (!alone || a.energy < alone.energy)) alone = { form: f, energy: a.energy, accuracy: a.accuracy };
  }
  const best = field(d, { k, seed }), atBar = c.accuracy.lo >= d.bar, fair = !broken && atBar;
  const beatsField = fair && !!best && c.energy < best.energy, beatsOwn = fair && Number.isFinite(own) && c.energy < own;
  const verdict = broken ? 'breaks' : !atBar ? 'wrong' : beatsField ? 'beats' : !alone || c.energy < alone.energy ? 'pays' : 'loses';
  return { verdict, credited: beatsField || beatsOwn, beatsOwn, beatsField, energy: c.energy, accuracy: c.accuracy, alone, field: best,
    members, binding: broken ? Object.assign({ form: broken.form }, broken.binding) : null, uses: c.uses, k: c.runs.length, dials: d };
}
