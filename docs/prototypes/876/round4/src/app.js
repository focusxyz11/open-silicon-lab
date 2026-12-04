/* Round four of #876: one question, memory beside the chip or on the logic, at five complete levels. */
import { LEVELS, E_ADD, FAR, NEAR, concept, model, modelCurve, HEAT_LIMIT, REAL, factOf, system, PERIODS, GUESSED } from './model.js';

{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const S = { lv: 0, words: 0.1, far: 'dram', need: 3, V: 0.70, route: 'mono', sink: 'plate', N: 8e6, apart: false, niche: 0.02, follow: 1 };
const seg = (key, opts) => `<span class="seg" role="group">${opts.map(([v, l]) => `<button data-k="${key}" data-v="${v}" aria-pressed="${String(S[key]) === String(v)}">${l}</button>`).join('')}</span>`;
const sig = x => x >= 100 ? Math.round(x).toLocaleString('en') : x >= 10 ? x.toFixed(1) : x >= 1 ? x.toFixed(2) : x.toPrecision(2);
const ratioTxt = r => Math.abs(r - 1) < 0.03 ? 'same' : r < 1 ? (r > 0.6 ? '−' + Math.round((1 - r) * 100) + '%' : '×1/' + Math.round(1 / r)) : (r < 1.6 ? '+' + Math.round((r - 1) * 100) + '%' : '×' + (Math.round(r * 10) / 10));

/* ============ Concept: why it must be so. A diagram, closed forms on three sourced energies ============ */
function conceptPane(which, c) {
  const near = which === 'near', x = near ? c.near : c.beside, col = near ? 'var(--n)' : 'var(--b)', f = FAR[S.far];
  const pic = near
    ? `<rect x="125" y="28" width="110" height="56" fill="none" stroke="var(--ink)" stroke-width="1.4"/><text x="180" y="61" text-anchor="middle" class="t">memory</text>
       <rect x="125" y="112" width="110" height="56" fill="none" stroke="var(--ink)" stroke-width="1.4"/><text x="180" y="145" text-anchor="middle" class="t">logic</text>
       <path d="M168 84 V112 M192 84 V112" stroke="${col}" stroke-width="2.4"/><text x="246" y="102" class="m">a bond, microns</text>`
    : `<rect x="20" y="70" width="110" height="60" fill="none" stroke="var(--ink)" stroke-width="1.4"/><text x="75" y="105" text-anchor="middle" class="t">logic</text>
       <rect x="230" y="70" width="110" height="60" fill="none" stroke="var(--ink)" stroke-width="1.4"/><text x="285" y="105" text-anchor="middle" class="t">memory</text>
       <path d="M130 92 H230 M130 108 H230" stroke="${col}" stroke-width="2.4"/><text x="180" y="84" text-anchor="middle" class="m">${S.far === 'dram' ? 'across the board' : 'across the package'}</text>`;
  const share = x.compute / x.total;
  return `<div class="pane"><h2 style="color:${col}">${near ? 'On the logic' : 'Beside'}</h2>
    <svg viewBox="0 0 360 190" role="img" aria-label="${near ? 'Memory stacked on the logic' : 'Memory beside the logic'}"><style>.t{font:600 13px var(--sans);fill:var(--ink)}.m{font:400 11.5px var(--sans);fill:var(--muted)}</style>${pic}</svg>
    <p class="eq">one add <b>${E_ADD} pJ</b> + ${S.words} words × <b>${near ? NEAR.pj : f.pj} pJ</b> = <b>${sig(x.total)} pJ</b></p>
    <div class="bar" title="compute against moving"><i style="width:${(share * 100).toFixed(1)}%;background:var(--ink)"></i><i style="flex:1;background:${col}"></i></div>
    <p class="eq">moving: <b>${Math.round((1 - share) * 100)}%</b> of the energy</p></div>`;
}
function conceptLV() {
  const c = concept(S.words, S.far);
  return `<section class="lv lv-concept"><div class="panes">${conceptPane('beside', c)}${conceptPane('near', c)}</div>
  <div class="ctl"><label>words fetched for each add <input type="range" data-k="wordsI" min="0" max="6" step="1" value="${[0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1].indexOf(S.words)}"> <span class="out">${S.words}</span></label>
    <label>beside means ${seg('far', [['dram', 'DRAM on the board'], ['hbm', 'stacked beside it']])}</label></div>
  <p class="read">For each add, on the logic needs <b>${ratioTxt(1 / c.ratio)}</b> the energy. Moving stops being most of it below <b>${sig(c.crossBeside)}</b> words an add beside, and below <b>${sig(c.crossNear)}</b> on the logic.
  <small>Concept: a closed form, energy = compute + words moved × energy a word, on three sourced figures (${esc(factOf('energy-moving-data').source)}; ${esc(factOf(FAR[S.far].fact).source)}; ${esc(factOf(NEAR.fact).source)}). The memory’s own read is left out, the same for both.</small></p></section>`;
}

/* ============ Mechanism: how it works. A lit frame, a toy that is right in kind; no numbers ============ */
const MECH = { beside: { dist: 120 }, near: { dist: 22 } };
function mechPane(which) {
  const near = which === 'near', col = near ? '#46e0c9' : '#ffb347';
  const art = near
    ? `<ellipse cx="180" cy="190" rx="90" ry="8" fill="#000" opacity=".45"/>
       <circle id="halo-${which}" cx="180" cy="148" r="70" fill="url(#heat)" opacity=".5"/>
       <rect x="125" y="122" width="110" height="56" rx="10" fill="url(#die)" stroke="rgba(255,255,255,.2)"/><text x="180" y="156" text-anchor="middle" class="tl">logic</text>
       <rect x="138" y="70" width="84" height="44" rx="8" fill="#273752" stroke="rgba(255,255,255,.2)"/><text x="180" y="97" text-anchor="middle" class="tl">memory</text>
       <path id="path-${which}" d="M180 114 V122" stroke="${col}" stroke-width="2" opacity=".6"/>`
    : `<ellipse cx="180" cy="190" rx="150" ry="8" fill="#000" opacity=".45"/>
       <circle id="halo-${which}" cx="85" cy="148" r="60" fill="url(#heat)" opacity=".25"/>
       <rect x="30" y="122" width="110" height="56" rx="10" fill="url(#die)" stroke="rgba(255,255,255,.2)"/><text x="85" y="156" text-anchor="middle" class="tl">logic</text>
       <rect x="262" y="128" width="84" height="44" rx="8" fill="#273752" stroke="rgba(255,255,255,.2)"/><text x="304" y="155" text-anchor="middle" class="tl">memory</text>
       <path id="path-${which}" d="M262 150 H140" stroke="${col}" stroke-width="2" opacity=".6"/>`;
  return `<div class="pane"><h2 style="color:${col}">${near ? 'On the logic' : 'Beside'}</h2>
  <svg viewBox="0 0 360 236" role="img" aria-label="Words travelling from memory to the logic, and answers piling up">
  <defs><linearGradient id="die" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f6aa6"/><stop offset="1" stop-color="#182b4a"/></linearGradient>
  <radialGradient id="heat"><stop offset="0" stop-color="#ff8a3d" stop-opacity=".9"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient></defs>
  <style>.tl{font:600 12px var(--sans);fill:#e6eefb}</style>
  ${art}<circle id="pk-${which}" r="5" fill="${col}" opacity="0"/>
  <g id="tray-${which}"></g></svg></div>`;
}
function mechLV() {
  return `<section class="lv lv-mechanism"><div class="panes">${mechPane('beside')}${mechPane('near')}</div>
  <div class="ctl"><label style="color:#dfe7f3">each answer needs from memory ${seg('need', [[1, 'a word'], [3, 'a few'], [6, 'many']])}</label></div>
  <p class="read">The same logic doing the same work. Beside, every word crosses the board before the logic can go on; on the logic it hops up a few microns, so answers pile up faster, and the stack glows warmer: its heat has nowhere to go.
  <small>Mechanism: right in kind, not in size; drawn larger than life. The sizes are the Model level’s.</small></p></section>`;
}
/* the toy: the logic asks for a word, waits for it to travel, then thinks a moment; an answer needs S.need words */
const run = { beside: null, near: null }, SPEED = 140, THINK = 0.12, MAXA = 26;
function mechReset() { for (const w of ['beside', 'near']) run[w] = { t: 0, got: 0, answers: 0 }; }
function mechTick(dt) {
  for (const w of ['beside', 'near']) {
    const r = run[w], d = MECH[w].dist, leg = d / SPEED, cyc = leg + THINK; r.t += dt;
    while (r.t >= cyc) { r.t -= cyc; r.got++; if (r.got % S.need === 0) r.answers++; }
    const pk = document.getElementById('pk-' + w), p = document.getElementById('path-' + w);
    if (pk && p) { const L = p.getTotalLength(), u = Math.min(1, r.t / leg), pt = p.getPointAtLength(u * L); pk.setAttribute('cx', pt.x); pk.setAttribute('cy', pt.y); pk.setAttribute('opacity', u < 1 ? '1' : '0'); }
    const tray = document.getElementById('tray-' + w);
    if (tray && tray.childElementCount !== Math.min(r.answers, MAXA)) tray.innerHTML = Array.from({ length: Math.min(r.answers, MAXA) }, (_, i) => `<rect x="${18 + i * 12.5}" y="210" width="9" height="14" rx="3" fill="${w === 'near' ? '#46e0c9' : '#ffb347'}" opacity=".9"/>`).join('');
  }
  if (run.near.answers >= MAXA) mechReset();
}

/* ============ Model: what binds. An instrument: the lab's carry, both ways ============ */
function modelLV() {
  const C = modelCurve(S.route, S.sink), now = model(S.V, S.route, S.sink);
  const W = 720, H = 300, L = 56, R = 18, T = 18, B = 44, x = v => L + (v - 0.45) / 0.5 * (W - L - R), y = a => H - B - a / 1.8 * (H - T - B);
  const path = k => 'M' + C.map(c => x(c.V).toFixed(1) + ' ' + y(c[k].apsr).toFixed(1)).join(' L');
  const hot = k => { let s = '', on = false; C.forEach(c => { const p = x(c.V).toFixed(1) + ' ' + y(c[k].apsr).toFixed(1); if (c[k].pace < 0.999) { s += (on ? ' L' : ' M') + p; on = true; } else on = false; }); return s; };
  const onset = k => { const c = C.find(c => c[k].pace < 0.999); return c ? c.V : null; };
  const grid = [0.5, 1, 1.5].map(a => `<line x1="${L}" x2="${W - R}" y1="${y(a)}" y2="${y(a)}" stroke="var(--line)"/><text x="${L - 8}" y="${y(a) + 4}" text-anchor="end" class="ax">×${a}</text>`).join('') +
    [0.5, 0.6, 0.7, 0.8, 0.9].map(v => `<line y1="${T}" y2="${H - B}" x1="${x(v)}" x2="${x(v)}" stroke="var(--line)"/><text x="${x(v)}" y="${H - B + 18}" text-anchor="middle" class="ax">${v.toFixed(1)} V</text>`).join('');
  const last = C[C.length - 1], card = (k, name, col) => { const v = now[k], heatR = v.heat / HEAT_LIMIT;
    return `<div class="card"><b style="color:${col};font-size:15px">${name}</b>
      <div class="row">energy an answer <b>${ratioTxt(v.Er)}</b></div><div class="row">answers a second <b class="${v.pace < 0.999 ? 'bad' : ''}">${ratioTxt(v.apsr)}</b></div>
      <div class="row">heat, of what the cooling takes <b class="${heatR > 1 ? 'bad' : ''}">${Math.round(heatR * 100)}%</b></div>${k === 'near' && S.route === 'bond' ? `<div class="row">cost a chip <b>${ratioTxt(v.cost)}</b></div>` : ''}</div>`; };
  const ob = onset('beside'), on = onset('near');
  return `<section class="lv lv-model"><div class="fig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Answers a second against your voltage, both structures; where heat binds, red">
    <style>.ax{font:400 11.5px var(--mono);fill:var(--muted)}.lb{font:700 12.5px var(--sans)}</style>${grid}
    <text x="${L}" y="${T - 4}" class="ax">answers a second, against today</text>
    <path d="${path('beside')}" fill="none" stroke="var(--b)" stroke-width="2.4"/><path d="${path('near')}" fill="none" stroke="var(--n)" stroke-width="2.4"/>
    <path d="${hot('beside')}" fill="none" stroke="var(--bad)" stroke-width="4" stroke-dasharray="6 4" opacity=".85"/><path d="${hot('near')}" fill="none" stroke="var(--bad)" stroke-width="4" stroke-dasharray="6 4" opacity=".85"/>
    <circle cx="${x(0.7)}" cy="${y(1)}" r="6" fill="none" stroke="var(--muted)" stroke-width="1.5"/><text x="${x(0.7) + 10}" y="${y(1) + 16}" class="ax">today</text>
    <line x1="${x(S.V)}" x2="${x(S.V)}" y1="${T}" y2="${H - B}" stroke="var(--ink)" stroke-width="1" stroke-dasharray="3 3"/>
    <circle cx="${x(S.V)}" cy="${y(now.beside.apsr)}" r="6" fill="var(--b)"/><circle cx="${x(S.V)}" cy="${y(now.near.apsr)}" r="6" fill="var(--n)"/>
    <text x="${x(last.V) - 4}" y="${y(last.beside.apsr) - 8}" text-anchor="end" class="lb" style="fill:var(--b)">Beside</text>
    <text x="${x(0.6)}" y="${y(model(0.6, S.route, S.sink).near.apsr) - 10}" text-anchor="middle" class="lb" style="fill:var(--n)">On the logic</text>
    <text x="${W - R}" y="${T - 4}" text-anchor="end" class="ax" style="fill:var(--bad)">red: too hot, it slows</text></svg></div>
    <div class="cards">${card('beside', 'Beside', 'var(--b)')}${card('near', 'On the logic', 'var(--n)')}</div>
    <div class="ctl"><label>your voltage <input type="range" data-k="V" min="0.45" max="0.95" step="0.025" value="${S.V}"> <span class="out">${S.V.toFixed(3).replace(/0$/, '')} V</span></label>
      <label>the memory tier ${seg('route', [['mono', 'built in place'], ['bond', 'bonded on']])}</label>
      <label>cooling ${seg('sink', [['plate', 'cold plate'], ['direct', 'direct to silicon'], ['silicon', 'coolant in the silicon']])}</label></div>
    <p class="read">On the logic always saves energy (${ratioTxt(now.near.Er / now.beside.Er)} an answer here), but ${on ? `from <b>${on.toFixed(2)} V</b> it is too hot for its cooling and slows, while beside holds out ${ob ? `until <b>${ob.toFixed(2)} V</b>` : 'across the range'}` : 'with this cooling it never runs too hot in this range'}. What binds is heat, not distance.
    <small>Model: the lab’s carry() on today’s recipe, with an oxide tier of memory on the logic (built in place) or a bonded tier of silicon; ratios against today’s 0.70 V, memory beside.</small></p></section>`;
}

/* ============ Real: will it work as a chip. The tool's canvas: measured records only, exact arithmetic ============ */
const fmtJ = pj => { const j = pj * 1e-12; return j >= 1e-3 ? (j * 1e3).toPrecision(3) + ' mJ' : j >= 1e-6 ? (j * 1e6).toPrecision(3) + ' µJ' : (j * 1e9).toPrecision(3) + ' nJ'; };
function recHTML(r) {
  const f = factOf(r.fact), e = r.lo == null ? 'no figure' : r.lo === r.hi ? fmtJ(r.lo * S.N) : fmtJ(r.lo * S.N) + ' to ' + fmtJ(r.hi * S.N);
  return `<div class="rec${r.lo == null ? ' no' : ''}"><span class="v">${r.lo == null ? '—' : (r.approx ? '≈ ' : '') + (r.lo === r.hi ? r.lo : r.lo + '–' + r.hi) + ' pJ/bit'} · ${esc(e)}</span>
    <span>${esc(r.what)}</span><span class="s">${esc(f.kind)} · <a href="${esc(f.url)}">${esc(f.source)}</a> · checked ${esc(f.verified)}</span></div>`;
}
function realLV() {
  const b = REAL.beside.filter(r => r.lo != null), lo = Math.min(...b.map(r => r.lo)), hi = Math.max(...b.map(r => r.hi)), n = REAL.near[0].lo;
  const apart = REAL.apart.map(id => factOf(id)).filter(Boolean);
  return `<section class="lv lv-real"><div class="panes">
    <div class="pane"><h2 style="color:var(--b)">beside · measured</h2>${REAL.beside.map(recHTML).join('')}<div class="sum">for ${S.N.toLocaleString('en')} bits: ${fmtJ(lo * S.N)} to ${fmtJ(hi * S.N)}</div></div>
    <div class="pane"><h2 style="color:var(--n)">on the logic · measured</h2>${REAL.near.map(recHTML).join('')}<div class="sum">for ${S.N.toLocaleString('en')} bits: ${fmtJ(n * S.N)} to cross the bond</div></div></div>
    ${S.apart ? `<div class="ctl" style="display:block">${apart.map(f => `<div class="rec no"><span class="v">${esc(f.value)}</span><span class="s">not counted: ${esc(f.kind)}${f.id === 'mem-hbm-pim' ? ', one workload, sums inside the memory (another structure)' : ''} · ${esc(f.source)}</span></div>`).join('')}</div>` : ''}
    <div class="ctl"><label>bits an answer moves <input type="number" data-k="N" min="1" step="1000" value="${S.N}"></label>
      <label>claims and projections ${seg('apart', [[false, 'hidden'], [true, 'shown, not counted']])}</label></div>
    <p class="read">Measured, moving ${S.N.toLocaleString('en')} bits costs ${fmtJ(lo * S.N)} to ${fmtJ(hi * S.N)} beside, and ${fmtJ(n * S.N)} to cross a hybrid bond: ${Math.round(lo / n)} to ${Math.round(hi / n)} times less.
    <small>Real: only what was measured, each record with its source and the date it was checked; arithmetic on them, nothing modelled. The bond figure is the crossing alone, without the memory’s own read, so it bounds the moving, not the whole answer. No measured energy is published yet for a whole memory tier on logic.</small></p></section>`;
}

/* ============ System: how the whole evolves. An ensemble: 100 histories of a newcomer against an incumbent ============ */
function systemLV() {
  const s0 = system(S.niche, S.follow), W = 720, H = 300, L = 52, R = 18, T = 20, B = 44;
  /* for the eye only: each history smoothed over a year (four quarters); survival and wins are the engine's own counts */
  const smooth = c => c.map((_, i) => { const a = c.slice(Math.max(0, i - 3), i + 1); return a.reduce((p, q) => p + q, 0) / a.length; });
  const s = { ...s0, curves: s0.curves.map(smooth), median: smooth(s0.median) };
  const peak = Math.max(...s.curves.map(c => Math.max(...c))), top = peak > 0.6 ? 1 : peak > 0.3 ? 0.6 : peak > 0.12 ? 0.3 : 0.12;
  const x = q => L + q / (PERIODS - 1) * (W - L - R), y = v => H - B - Math.min(v, top) / top * (H - T - B), pl = arr => arr.map((v, i) => x(i).toFixed(1) + ',' + y(v).toFixed(1)).join(' ');
  const grid = [0, top / 2, top].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" class="ax">${Math.round(v * 100)}%</text>`).join('') + `<line x1="${L}" x2="${W - R}" y1="${y(0.02)}" y2="${y(0.02)}" stroke="var(--n)" stroke-dasharray="2 4" opacity=".6"/><text x="${L + 6}" y="${y(0.02) - 5}" class="ax" style="fill:var(--n)">2%: alive</text>` +
    [0, 10, 20, 30].map(yr => `<text x="${x(Math.min(PERIODS - 1, yr * 4))}" y="${H - B + 18}" text-anchor="${yr === 0 ? 'start' : yr === 30 ? 'end' : 'middle'}" class="ax">${yr} years</text>`).join('');
  return `<section class="lv lv-system"><div class="fig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="A hundred histories of the newcomer's share of the market over thirty years">
    <style>.ax{font:400 11.5px var(--mono);fill:var(--muted)}</style>${grid}
    <text x="${L}" y="${T - 6}" class="ax">share of the market taking memory on the logic (axis to ${Math.round(top * 100)}%)</text>
    ${s.curves.map(c => `<polyline points="${pl(c)}" fill="none" stroke="var(--n)" stroke-width="1" opacity=".16"/>`).join('')}
    <polyline points="${pl(s.median)}" fill="none" stroke="var(--n)" stroke-width="3"/>
    <text x="${L + 8}" y="${T + 14}" style="font:700 12.5px var(--sans);fill:var(--b)">Beside takes the rest: ${Math.round((1 - s.median[s.median.length - 1]) * 100)}% in the middle history, after 30 years</text></svg></div>
    <div class="ctl"><label>its first market of its own <input type="range" data-k="niche" min="0" max="0.08" step="0.005" value="${S.niche}"> <span class="out">${Math.round(S.niche * 1000) / 10}%</span></label>
      <label>how much buyers follow each other <input type="range" data-k="follow" min="0" max="3" step="0.25" value="${S.follow}"> <span class="out">${S.follow}</span></label></div>
    <p class="read">Memory on the logic survives in <b>${Math.round(s.survived * 100)} of 100</b> histories and takes the market in <b>${Math.round(s.won * 100)}</b>. A first market of its own teaches it faster; buyers who follow each other can lock the old way in.
    <small>System: the world model (#731), seeded, a fan of histories that says how often, never what will happen; each history drawn smoothed over a year. Its other guesses are generic, not measured for memory on the logic: dearer ×${GUESSED.gap} at the start, each doubling of what is made leaves ${Math.round(GUESSED.learn * 100)}% of the cost above its limit.</small></p></section>`;
}

/* ============ the level move, and the wiring ============ */
const LV = [conceptLV, mechLV, modelLV, realLV, systemLV];
function render() {
  $('#levels').innerHTML = LEVELS.map((l, i) => `<button role="tab" aria-selected="${i === S.lv}" data-i="${i}">${l.name}</button>`).join('');
  $('#levels').querySelectorAll('button').forEach(b => b.onclick = () => { S.lv = +b.dataset.i; history.replaceState(null, '', '#' + LEVELS[S.lv].id); render(); });
  $('#goal').textContent = LEVELS[S.lv].goal;
  $('#stage').innerHTML = LV[S.lv]();
  $('#stage').querySelectorAll('.seg button').forEach(b => b.onclick = () => { const k = b.dataset.k, v = b.dataset.v; S[k] = k === 'need' ? +v : k === 'apart' ? v === 'true' : v; if (k === 'need') mechReset(); render(); });
  $('#stage').querySelectorAll('input[data-k]').forEach(inp => inp.oninput = () => {
    const k = inp.dataset.k;
    if (k === 'wordsI') S.words = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1][+inp.value];
    else if (k === 'N') { const v = Math.max(1, Math.round(+inp.value || 1)); S.N = v; }
    else S[k] = +inp.value;
    const id = inp.dataset.k; render(); const again = $('#stage').querySelector(`input[data-k="${id}"]`); if (again) { again.focus(); if (again.type === 'number') again.setSelectionRange && null; }
  });
}
addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input')) return; const n = +e.key; if (n >= 1 && n <= 5) { S.lv = n - 1; render(); } });
const at = LEVELS.findIndex(l => '#' + l.id === location.hash); if (at >= 0) S.lv = at;
mechReset(); render();
let last = performance.now();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
(function loop(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (S.lv === 1) mechTick(reduce ? 0.05 : dt); requestAnimationFrame(loop); })(last);
}
