/* The transistor at five levels (#876): one thing, five levels by goal, the same five parts in each, and the Level move
   (docs/ONE-WORLD.md §3 and §4). Hold a part and change level; or start from what you are doing. */
import * as M from './model.js';
import * as Dr from './draw.js';

const LEVELS = [
  { id: 'principle', name: 'Principle', goal: 'the principle', gives: 'any shape of a chip', judge: 'a newcomer can say why', mark: 'closed form', site: ['Hold, card 01 (close: it draws a cross-section)', 'https://opensilicon.cc/#/hold/leak'] },
  { id: 'intuition', name: 'Intuition', goal: 'to see how it works', gives: 'true sizes and exact numbers', judge: 'a newcomer can explain how', mark: 'rough, marked so', site: ['the dive, Switch', 'https://opensilicon.cc/#/dive/switch'] },
  { id: 'engineering', name: 'Engineering', goal: 'to design and trade', gives: 'exactness: right in direction and ratio', judge: 'an engineer agrees with the directions and ratios', mark: "computed: the lab's switch engine", site: ['Invent a transistor', 'https://opensilicon.cc/#/do/transistor'] },
  { id: 'exact', name: 'Exact', goal: 'to build it for real', gives: 'simplicity', judge: 'someone who works on real devices: yes, that is how it is', mark: "a real tool: ngspice 42 on SkyWater's models", site: null },
  { id: 'ensemble', name: 'Ensemble', goal: 'to see many over time', gives: "any one copy's detail", judge: 'its patterns match history', mark: `how often: ${M.CHIPS} seeded chips`, site: ['Your stack, as made (twelve fins, never alike)', 'https://opensilicon.cc/#/stack'] }
];
const PARTS = [{ id: 'looks', name: 'Looks' }, { id: 'concept', name: 'Concept' }, { id: 'mechanism', name: 'Mechanism' }, { id: 'model', name: 'Model' }, { id: 'set', name: 'You set' }];
const SITUATIONS = [
  ['Why does it switch at all?', 'principle', 'concept'], ['Show me how it works', 'intuition', 'mechanism'], ['Try to beat silicon', 'engineering', 'model'],
  ['Check it for real', 'exact', 'model'], ['What happens to a billion of them?', 'ensemble', 'model']
];
const CAP = {
  principle: { looks: 'An energy hill: electrons wait on the left, a barrier stands between them and the right. No chip in sight.', concept: 'The whole idea in one move: the gate lowers the hill.', mechanism: 'Heat, not the gate, lifts each electron; the gate only decides how high it must go.', model: 'A closed form: tenfold current for every (kT/q)·ln 10 of gate voltage, about 60 mV at room temperature.' },
  intuition: { looks: 'A cutaway, larger than life: source, drain, the gate on its thin insulator.', concept: 'A valve: low gate, closed; high gate, open.', mechanism: 'The field pulls electrons under the gate; the drain pulls them across.', model: 'A toy: rough counts you could work out on paper, each rounded to one figure.' },
  engineering: { looks: 'The device in proportion, beside its curve.', concept: 'Every switch sits somewhere on energy against speed; today’s silicon fin is the cross.', mechanism: 'Swing, threshold, on-current and floor: compact physics, right in direction and ratio.', model: "The lab's switch engine, the same as Invent a transistor: your curve, the silicon fin, the 60 mV line, your point." },
  exact: { looks: 'Its layout to SkyWater 130 nm’s rules, every dimension a rule you can look up.', concept: 'The foundry’s promise: five corners that every transistor it makes falls inside.', mechanism: 'The process’s own model: a fitted card for each size, read by a real simulator.', model: 'ngspice 42 on the foundry’s models: current against gate voltage, at two drain voltages.' },
  ensemble: { looks: 'A chip’s worth of copies, no two alike.', concept: 'The worst copy, not the typical one, decides whether the chip works.', mechanism: 'More copies push the worst further out; years of use push every threshold up.', model: `${M.CHIPS} chips, each with its own worst copy, carried over the years against the wall your voltage sets.` }
};
const MAT = { si: 'Silicon', ge: 'Germanium', ingaas: 'Indium gallium arsenide', gan: 'Gallium nitride', mos2: 'Molybdenum disulfide', cnt: 'Carbon nanotubes', graphene: 'Graphene', oxide: 'Oxide (IGZO)' };
const SHP = { planar: 'Flat', fin: 'Fin', gaa: 'Gate all around', sheet: 'Sheet', cfet: 'Stacked pair' };
const MCH = { therm: 'Over a barrier', tunnel: 'Tunnelling', nc: 'A ferroelectric gate' };

/* one thing, one state: temperature, length and width carry between the levels that share them */
const S = { level: 'principle', part: 'looks', T: 300, L: 0.15, W: 1, pr: { vg: 0.3 }, in: { vg: 1.2 }, en: { spec: { ...M.START_ENG }, V: 0.7 }, ex: { c: 'tt' }, es: { avt: M.AVT, years: 10, copies: 1e9, V: 1.1, wear: 30 }, best: null, tried: {} };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const snap = (v, list) => list.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
const Tc = () => S.T - 273.15;
const f = Dr.fmt;

/* each level's view of the shared state, at its own fidelity */
function view(id) {
  if (id === 'principle') return { vg: S.pr.vg, T: clamp(S.T, 77, 400) };
  if (id === 'intuition') return { vg: S.in.vg, L: S.L, r: M.intuition(S.in.vg, S.L) };
  if (id === 'engineering') { const T = clamp(S.T, 233, 400), E = M.engineering(S.en.spec, S.en.V, T), others = {};
    for (const m of M.MATERIALS) { try { if (M.shapesFor(m).includes(S.en.spec.shape)) others[m.id] = M.engineering({ mat: m.id, shape: S.en.spec.shape, mech: S.en.spec.mech }, 0.5, T).r; } catch (e) { /* not a switch */ } }
    return { ...E, spec: S.en.spec, T, others, names: MAT, matName: MAT[S.en.spec.mat], shapeName: SHP[S.en.spec.shape] }; }
  if (id === 'exact') { const tc = snap(Tc(), M.D.T); return { c: S.ex.c, T: tc, Tc: tc, W: snap(S.W, M.D.W), L: snap(S.L, M.D.L) }; }
  const W = snap(S.W, M.D.W), L = snap(S.L, M.D.L), tc = clamp(Tc(), -40, 125), es = S.es;
  return { ...es, W, L, Tc: tc, r: M.ensemble({ W, L, Tc: tc, avt: es.avt, years: es.years, copies: es.copies, V: es.V, wear: es.wear }) };
}
const DRAW = { principle: Dr.principle, intuition: Dr.intuition, engineering: Dr.engineering, exact: Dr.exact, ensemble: Dr.ensemble };
const drawOf = (lv, part) => DRAW[lv][part === 'set' ? 'model' : part](view(lv));

/* ---------- what you set, per level ---------- */
const range = (label, get, set, min, max, step, show, opts = {}) => ({ t: 'range', label, get, set, min, max, step, show, ...opts });
const choice = (label, get, set, options) => ({ t: 'choice', label, get, set, options });
function dials(lv) {
  const T = (min, max) => range('Temperature', () => clamp(S.T, min, max), v => { S.T = v; }, min, max, 1, v => `${Math.round(v)} K · ${Math.round(v - 273.15)} °C`);
  if (lv === 'principle') return [range('Gate voltage', () => S.pr.vg, v => { S.pr.vg = v; }, 0, 0.6, 0.005, v => `${v.toFixed(2)} V`), T(77, 400)];
  if (lv === 'intuition') return [range('Gate voltage', () => S.in.vg, v => { S.in.vg = v; }, 0, 1.8, 0.01, v => `${v.toFixed(2)} V`), range('Channel length', () => S.L, v => { S.L = v; }, 0.15, 1, 0.01, v => `${v.toFixed(2)} µm`)];
  if (lv === 'engineering') { const sp = S.en.spec, mat = M.materialOf(sp.mat), ok = M.shapesFor(mat);
    return [choice('What it is made of', () => sp.mat, v => { sp.mat = v; const allow = M.shapesFor(M.materialOf(v)); if (!allow.includes(sp.shape)) sp.shape = allow[0]; }, M.MATERIALS.map(m => [m.id, MAT[m.id]])),
      choice('Its shape', () => sp.shape, v => { sp.shape = v; }, M.SHAPES.map(s => [s.id, SHP[s.id], !ok.includes(s.id)])),
      choice('How it switches', () => sp.mech, v => { sp.mech = v; }, M.MECHS.map(m => [m.id, MCH[m.id]])),
      range('Your voltage', () => S.en.V, v => { S.en.V = v; }, 0.1, 1, 0.01, v => `${v.toFixed(2)} V`), T(233, 400)]; }
  if (lv === 'exact') return [choice('Width W', () => snap(S.W, M.D.W), v => { S.W = +v; }, M.D.W.map(w => [w, `${w} µm`])), choice('Length L', () => snap(S.L, M.D.L), v => { S.L = +v; }, M.D.L.map(l => [l, `${l} µm`])),
    choice('Process corner', () => S.ex.c, v => { S.ex.c = v; }, M.D.corners.map(c => [c, c])), choice('Temperature', () => snap(Tc(), M.D.T), v => { S.T = +v + 273.15; }, M.D.T.map(t => [t, `${t} °C`]))];
  const es = S.es;
  return [range('Your voltage', () => es.V, v => { es.V = v; }, 0.8, 1.8, 0.01, v => `${v.toFixed(2)} V`),
    range('Copies on a chip', () => Math.log10(es.copies), v => { es.copies = Math.pow(10, v); }, 1, 10, 0.1, v => Dr.fmtCopies(Math.pow(10, v))),
    range('Spread', () => es.avt, v => { es.avt = v; }, 2, 14, 0.1, v => `${v.toFixed(1)} mV·µm`, { tick: M.AVT, tickLabel: `SkyWater, measured: ${M.AVT.toFixed(1)}` }),
    range('Years in use', () => es.years, v => { es.years = v; }, 0, 20, 0.5, v => `${v} years`),
    range('Temperature', () => clamp(Tc(), -40, 125), v => { S.T = v + 273.15; }, -40, 125, 1, v => `${Math.round(v)} °C`),
    range('Wear after ten years', () => es.wear, v => { es.wear = v; }, 0, 80, 1, v => `${Math.round(v)} mV`, { guess: true, rest: 30 })];
}

/* ---------- the numbers, at the level's own fidelity ---------- */
function numbers(lv) {
  const v = view(lv), row = (big, small, cls = '') => `<div class="num ${cls}"><b>${big}</b><span>${small}</span></div>`;
  if (lv === 'principle') { const r = M.principle(v.vg, v.T), n = (0.6 - v.vg) * 1000 / r.S;
    return row(`${f(r.S, 3)} mV`, 'of gate voltage for each tenfold more current') + row(`×${Dr.sup ? '10' + Dr.sup(Math.round(r.decades)) : ''}`, 'current against 0 V') + row(n > 0.05 ? `1 in 10${Dr.sup(Math.round(n))}` : 'nearly all', 'electrons with enough heat to clear the top'); }
  if (lv === 'intuition') { const r = v.r; return r.open ? row(`about ${M.about(r.electrons).toLocaleString('en')}`, 'electrons in the channel') + row(`about ${f(M.about(r.t * 1e12), 1)} ps`, 'to cross') + row(`about ${f(M.about(r.amps * 1e3), 1)} mA`, 'flowing') : row('closed', `below about ${r.VT_ABOUT} V there is no channel`); }
  if (lv === 'engineering') { const r = v.r;
    let s = row(`${Math.round(r.swing)} mV`, `swing, per tenfold (the line: ${Math.round(v.limit)} mV)`);
    s += r.clean ? row(`${f(r.vmin, 2)} V`, 'its lowest clean voltage') + row(`×${f(r.energy, 2)}`, 'energy a switch, against the silicon fin') + row(`×${f(r.speed, 2)}`, 'speed, against the silicon fin') : row('never off', 'no band gap: it cannot switch cleanly', 'warn');
    if (S.en.spec.mat === 'si' && S.en.spec.shape === 'planar' && S.en.spec.mech === 'therm') { const x = M.exact('tt', 27, 1, 1); s += `<p class="cross">One level down: a real flat silicon switch, 1 µm long (SkyWater 130 nm in ngspice), turns on at <b>${Math.round(x.ss)} mV</b> a tenfold. This model says ${Math.round(r.swing)}: the same direction, both above the line. Compare swings, not voltages: this engine models a switch of today's scale (threshold about ${f(r.vt, 2)} V), the real one is an older, open 130 nm process (about 0.6 V).</p>`; }
    return s; }
  if (lv === 'exact') { const e = M.exact(v.c, v.T, v.W, v.L);
    return `<table class="xt"><tr><td>on-current</td><td>${f(e.ion * 1e6)} µA/µm</td></tr><tr><td>off-current</td><td>${f(e.ioff * 1e12)} pA/µm</td></tr><tr><td>threshold, drain 0.05 V</td><td>${e.vtLin.toFixed(3)} V</td></tr><tr><td>threshold, drain 1.8 V</td><td>${e.vtSat.toFixed(3)} V</td></tr><tr><td>swing</td><td>${f(e.ss)} mV/dec</td></tr><tr><td>drain-induced lowering</td><td>${f(e.dibl)} mV/V</td></tr></table><p class="src">ngspice ${M.D.tool.version} · ${M.D.models.device} · ${M.D.models.repo} ${M.D.models.commit.slice(0, 7)}</p>`; }
  const r = v.r, pct = x => `${(x * 100).toFixed(x > 0 && x < 0.01 ? 1 : 0)}%`;
  return row(pct(r.dead), 'of chips never work: dead from the start') + row(pct(r.failed), `have failed by year ${v.years}`) + (r.median != null ? row(`${f(r.median, 2)} years`, 'the middle of the later failures') : '') +
    row(`${f(r.sigma * 1000, 2)} mV`, `one spread within a chip, at W ${v.W} · L ${v.L} µm`) + `<p class="src">The spread is ngspice's, from ${M.MC_N} copies; the chip-to-chip spread assumes the corners sit three spreads out; wear is a guess.</p>`;
}

const GOALS = ['off', 'energy', 'steep', 'factory'];
const GOAL_NAME = { off: 'turns off', energy: 'less energy than silicon', steep: 'past the 60 mV line', factory: 'a factory could make it' };
/* one question at every level: how steeply does it turn on? Each answers at its own fidelity, live */
function thread() {
  const p = view('principle'), e = view('engineering'), x = view('exact'), n = view('ensemble'), ex = M.exact(x.c, x.T, x.W, x.L);
  const cells = [
    ['principle', `${f(M.principle(0, p.T).S, 3)} mV`, `the floor, at ${Math.round(p.T)} K: nothing over a barrier is steeper`],
    ['intuition', 'about 100 mV', 'it opens gradually: about ten times more for each tenth of a volt (rough)'],
    ['engineering', e.r.clean ? `${Math.round(e.r.swing)} mV` : 'never off', `${MAT[S.en.spec.mat].toLowerCase()}, ${SHP[S.en.spec.shape].toLowerCase()}: the engine's compact physics`],
    ['exact', `${f(ex.ss, 3)} mV`, `ngspice, ${x.c}, ${x.Tc} °C, L ${x.L} µm`],
    ['ensemble', `${f(n.r.ss * 1000, 2)} mV`, `in every copy alike; what spreads is the threshold (${f(n.r.sigma * 1000, 2)} mV)`]];
  return `<span class="tq">One question at every level: <b>how steeply does it turn on?</b> <i>mV of gate for each tenfold more current</i></span><div class="tcells">${cells.map(([lv, big, small]) => `<button data-level="${lv}" class="tc ${lv === S.level ? 'on' : ''}"><i>${LEVELS.find(l => l.id === lv).name}</i><b>${big}</b><span>${small}</span></button>`).join('')}</div>`;
}

/* ---------- the challenge comes first, where a level has one (judged by its engine, never by a dial's position) ---------- */
function challenge(lv) {
  const v = view(lv), pct = x => `${(x * 100).toFixed(x > 0 && x < 0.01 ? 1 : 0)}%`;
  if (lv === 'engineering') { const r = v.r; for (const k of GOALS) if (r.goals[k]) S.tried[k] = true; return `<div class="chal"><b>The challenge</b> (Invent a transistor's four goals, judged by the engine): ${GOALS.map(k => `<span class="goal ${r.goals[k] ? 'met' : ''} ${S.tried[k] ? 'ever' : ''}">${r.goals[k] ? '✓' : '·'} ${GOAL_NAME[k]}</span>`).join('')}<small>${GOALS.filter(k => S.tried[k]).length} of 4 met by a switch you tried${GOALS.every(k => S.tried[k]) ? ': won' : ''}</small></div>`; }
  if (lv === 'ensemble') {
  const ch = M.ensemble({ W: v.W, L: v.L, Tc: v.Tc, avt: v.avt, years: 10, copies: 1e9, V: v.V, wear: 30 }), met = ch.failed <= 0.01;
  if (met && (S.best == null || v.V < S.best.V - 1e-9)) S.best = { V: v.V, avt: v.avt, Tc: v.Tc };
  const chal = `<div class="chal"><b>The challenge:</b> a chip of a billion copies, alive in 99 of 100 after ten years, at the lowest voltage you can. Change the voltage, the spread (a better process) or the temperature.<span class="goal ${met ? 'met' : ''}">${met ? '✓ met' : '· not yet'} at ${v.V.toFixed(2)} V: ${pct(ch.failed)} fail</span><small>${S.best ? `your lowest that met it: ${S.best.V.toFixed(2)} V (spread ${S.best.avt.toFixed(1)} mV·µm, ${Math.round(S.best.Tc)} °C)` : 'judged by the model with a billion copies, ten years and wear at its guess, whatever the dials show'}</small></div>`;
    return chal; }
  return '';
}

/* ---------- the page ---------- */
const $ = s => document.querySelector(s);
function renderStrips() {
  $('#levels').innerHTML = LEVELS.map(l => `<button role="tab" aria-selected="${l.id === S.level}" data-level="${l.id}"><b>${l.name}</b><span>${l.goal}</span></button>`).join('');
  $('#parts').innerHTML = PARTS.map(p => `<button aria-pressed="${p.id === S.part}" data-part="${p.id}">${p.name}</button>`).join('');
  const L = LEVELS.find(l => l.id === S.level);
  $('#meta').innerHTML = `<span><i>gives up</i> ${L.gives}</span><span><i>judged by</i> ${L.judge}</span><span class="mk lv-${L.id}"><i>its numbers</i> ${L.mark}</span><span><i>on the site today</i> ${L.site ? `<a href="${L.site[1]}">${L.site[0]}</a>` : 'nowhere yet: new here'}</span>`;
  document.body.dataset.level = S.level;
}
function renderDials() {
  const box = $('#dials'), ds = dials(S.level);
  box.innerHTML = ds.map((d, i) => d.t === 'range'
    ? `<label class="dial ${d.guess ? 'guess' : ''}"><span class="dl">${d.label}${d.guess ? ' <em>a guess: springs back when you let go</em>' : ''}</span><input type="range" min="${d.min}" max="${d.max}" step="${d.step}" value="${d.get()}" data-i="${i}"><span class="dv" id="dv${i}">${d.show(d.get())}</span>${d.tick != null ? `<span class="tick" style="left:${(100 * (d.tick - d.min) / (d.max - d.min)).toFixed(1)}%" title="${d.tickLabel}"></span><span class="tl">${d.tickLabel}</span>` : ''}</label>`
    : `<div class="dial"><span class="dl">${d.label}</span><div class="opts">${d.options.map(([v, n, off]) => `<button data-i="${i}" data-v="${v}" aria-pressed="${String(d.get()) === String(v)}" ${off ? 'disabled' : ''}>${n}</button>`).join('')}</div></div>`).join('');
  box.classList.toggle('held', S.part === 'set');
}
let fadeT = 0;
function renderStage(fade) {
  const st = $('#stage'), html = drawOf(S.level, S.part).replace('role="img"', `role="img" aria-label="${(S.part === 'set' ? CAP[S.level].model : CAP[S.level][S.part]).replace(/"/g, '&quot;')}"`);
  if (fade) { st.classList.add('fade'); clearTimeout(fadeT); fadeT = setTimeout(() => st.classList.remove('fade'), 30); }
  st.innerHTML = html;
  $('#cap').textContent = S.part === 'set' ? 'What you set, and the model answering: move a dial on the right.' : CAP[S.level][S.part];
  $('#nums').innerHTML = numbers(S.level);
  const c = challenge(S.level); $('#chal').innerHTML = c; $('#chal').hidden = !c;
  $('#thread').innerHTML = thread();
  const others = ['looks', 'concept', 'mechanism', 'model'].filter(p => p !== (S.part === 'set' ? 'model' : S.part));
  $('#thumbs').innerHTML = others.map(p => `<button class="thumb" data-part="${p}" aria-label="${PARTS.find(x => x.id === p).name}">${drawOf(S.level, p)}<span>${PARTS.find(x => x.id === p).name}</span></button>`).join('');
  anim.start();
}
function render(fade) { renderStrips(); renderDials(); renderStage(fade); try { history.replaceState(null, '', `#${S.level}-${S.part}`); } catch (e) { /* the frame may refuse */ } }

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.level) { const changed = b.dataset.level !== S.level; S.level = b.dataset.level; render(changed); if (changed) note(`Holding ${PARTS.find(p => p.id === S.part).name}: now at ${LEVELS.find(l => l.id === S.level).name}`); }
  else if (b.dataset.part) { S.part = b.dataset.part; render(false); }
  else if (b.dataset.situ != null) { const [, lv, pt] = SITUATIONS[+b.dataset.situ]; S.level = lv; S.part = pt; render(true); }
  else if (b.dataset.v != null) { const d = dials(S.level)[+b.dataset.i]; d.set(b.dataset.v); renderDials(); renderStage(false); }
});
document.addEventListener('input', e => {
  const el = e.target; if (el.type !== 'range') return;
  const d = dials(S.level)[+el.dataset.i]; d.set(+el.value); const dv = document.getElementById('dv' + el.dataset.i); if (dv) dv.textContent = d.show(+el.value); renderStage(false);
});
/* a guess springs back when you let go: it is a what-if, never a setting (docs/ONE-WORLD.md §4, pins, dials and guesses) */
const letGo = e => { const el = e.target; if (!el || el.type !== 'range') return; const d = dials(S.level)[+el.dataset.i]; if (d && d.guess && d.get() !== d.rest) { d.set(d.rest); el.value = d.rest; const dv = document.getElementById('dv' + el.dataset.i); if (dv) dv.textContent = d.show(d.rest); renderStage(false); } };
/* let go: the pointer lifted, the focus gone, or Escape (held by a drag or by the keyboard, as on Your stack) */
document.addEventListener('pointerup', letGo); document.addEventListener('focusout', letGo);
document.addEventListener('keydown', e => { if (e.key === 'Escape') letGo(e); });
document.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (e.target.type === 'range') return; const i = LEVELS.findIndex(l => l.id === S.level), j = clamp(i + (e.key === 'ArrowRight' ? 1 : -1), 0, 4); if (j !== i) { S.level = LEVELS[j].id; render(true); } } });
let noteT = 0;
function note(s) { const n = $('#note'); n.textContent = s; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), 1800); }

/* ---------- what really moves: electrons (Principle, Intuition) ---------- */
const anim = (() => {
  let raf = 0, dots = [], hops = [], last = 0, acc = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function start() { cancelAnimationFrame(raf); dots = []; hops = []; const g = document.querySelector('#stage #dots'); if (!g || reduce) return;
    const lv = S.level, part = S.part === 'set' ? 'model' : S.part; if (!((lv === 'principle' && part === 'mechanism') || (lv === 'intuition' && part !== 'concept'))) return;
    last = performance.now(); acc = 0; raf = requestAnimationFrame(t => step(t, g)); }
  function step(t, g) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; let html = '';
    if (S.level === 'principle') {
      const path = document.querySelector('#stage path.thick'); if (!path) return;
      if (!dots.length) for (let i = 0; i < 36; i++) dots.push({ x: 70 + Math.random() * 210, y: 296 - Math.random() * 10 });
      const r = M.principle(S.pr.vg, clamp(S.T, 77, 400)), n = (0.6 - S.pr.vg) * 1000 / r.S;
      const rate = 8 * Math.pow(10, -n / 4);   // drawn slower than real, so each step still shows: tenfold fewer hops for each four steps
      acc += rate * dt; while (acc > 1) { acc -= 1; hops.push({ s: 0, len: path.getTotalLength() }); }
      for (const d of dots) { d.x += (Math.random() - 0.5) * 3; d.x = clamp(d.x, 66, 284); d.y = 296 - Math.abs(Math.sin(t / 300 + d.x)) * 8; html += `<circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="4" class="e"/>`; }
      hops = hops.filter(h => h.s < 1); for (const h of hops) { h.s += dt / 1.4; const p = path.getPointAtLength(h.len * (0.33 + 0.6 * h.s)); html += `<circle cx="${p.x.toFixed(1)}" cy="${(p.y - 5).toFixed(1)}" r="5" class="e hop"/>`; }
    } else {
      const r = M.intuition(S.in.vg, S.L), gw = 120 + 240 * (S.L - 0.15) / 0.85, gx = 400 - gw / 2;
      if (!dots.length) for (let i = 0; i < 26; i++) dots.push({ x: 150 + Math.random() * (gx - 170), y: 250 + Math.random() * 60, side: 0 });
      const n = r.open ? Math.round(clamp(r.electrons / 1000, 2, 26)) : 0, speed = r.open ? clamp(1.5e-12 / r.t, 0.08, 1) * 260 : 0;
      while (hops.length < n) hops.push({ x: gx - 6 + Math.random() * (gw + 12), y: 234 + Math.random() * 6 });
      hops.length = n;
      for (const d of dots) { d.x += (Math.random() - 0.5) * 1.2; d.y += (Math.random() - 0.5) * 1.2; d.y = clamp(d.y, 246, 312); html += `<circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="7" fill="url(#glow)"/><circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="1.8" fill="#fff6d0"/>`; }
      for (const h of hops) { h.x += speed * dt; if (h.x > gx + gw + 6) h.x = gx - 6; html += `<circle cx="${h.x.toFixed(1)}" cy="${h.y.toFixed(1)}" r="8" fill="url(#glow)"/><circle cx="${h.x.toFixed(1)}" cy="${h.y.toFixed(1)}" r="2" fill="#fffbe8"/>`; }
    }
    g.innerHTML = html; raf = requestAnimationFrame(t2 => step(t2, g));
  }
  return { start };
})();

/* ---------- start ---------- */
$('#situ').innerHTML = `<span>Or start from what you are doing:</span>${SITUATIONS.map(([q], i) => `<button data-situ="${i}">${q}</button>`).join('')}`;
const h = (location.hash || '').slice(1).split('-');
if (LEVELS.some(l => l.id === h[0])) S.level = h[0];
if (PARTS.some(p => p.id === h[1])) S.part = h[1];
render(false);
addEventListener('hashchange', () => { const k = location.hash.slice(1).split('-'); if (LEVELS.some(l => l.id === k[0]) && PARTS.some(p => p.id === k[1]) && (k[0] !== S.level || k[1] !== S.part)) { S.level = k[0]; S.part = k[1]; render(true); } });
