/* Registers and the thread: the day session's prototype for #876 (the register move, on the switch and on Your stack)
   and #852 (the thread line on the bar; predict, then reveal). Every figure is the lab's engines' (model.js). */
import { REGS, TURNS, GHOST_REACH, RUNG_IDS, RUNG_NAME, HANDS, V0, V_RANGE, PINS, factOf, MODEL_SWING,
  switchTrade, stackTrade, energyKept, moveShareAt, systemAt } from './model.js';

{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const store = { get(k, d) { try { const v = localStorage.getItem('osl-876-' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('osl-876-' + k, JSON.stringify(v)); } catch {} } };
const LOW = 0.40;                                   // the change to predict: 0.70 V down to 0.40 V (the ghost run's first link)
const S = {
  scene: 'switch', reg: 0, move: 'strip', stackOpt: 'two', predict: 'rungs', thread: 'ticks', mock: 'auto',
  V: V0, sV: V0, phase: 'guess', touched: false, pin: null,
  guess: { gate: 1, block: 1, chip: 1, machine: 1, mind: 1 }, hx: 100, px: 0
};
const record = store.get('record', []);

/* ---- which registers each object is drawn in, in this prototype ---- */
const avail = () => S.scene === 'switch' ? [0, 1, 2, 3, 4] : S.stackOpt === 'two' ? [1, 2] : [1];
const turnNow = () => S.mock !== 'auto' ? +S.mock : S.touched ? 2 : 1;

/* ================= the switch, in five registers (one viewBox, one footprint: the object stays) ================= */
const VB = 'viewBox="0 0 720 440" preserveAspectRatio="xMidYMid meet"';
const FOOT = '<rect x="200" y="150" width="320" height="170" rx="16" fill="none" stroke="var(--line)" stroke-dasharray="3 5"/>';
const xV = V => 230 + (V - V_RANGE[0]) / (V_RANGE[1] - V_RANGE[0]) * 260;

function explainSVG() {
  return `<svg ${VB} role="img" aria-label="A switch in cross-section: source, gate, channel, drain">${FOOT}
  <rect x="150" y="250" width="420" height="118" rx="14" fill="var(--sub)"/>
  <rect x="170" y="250" width="122" height="48" rx="10" fill="var(--well)"/><rect x="428" y="250" width="122" height="48" rx="10" fill="var(--well)"/>
  <rect id="chan" x="292" y="250" width="136" height="10" fill="var(--accent)" opacity=".15"/>
  <rect x="282" y="238" width="156" height="12" rx="2" fill="var(--metal)" opacity=".35"/>
  <rect id="gateR" x="292" y="180" width="136" height="58" rx="8" fill="var(--metal)"/>
  <rect x="206" y="198" width="48" height="52" rx="6" fill="var(--metal)" opacity=".8"/><rect x="466" y="198" width="48" height="52" rx="6" fill="var(--metal)" opacity=".8"/>
  <g id="push" opacity="0"><line x1="360" y1="96" x2="360" y2="150" stroke="var(--accent)" stroke-width="2.5"/><path d="M350 140L360 152L370 140" fill="none" stroke="var(--accent)" stroke-width="2.5"/><text class="lbl" x="372" y="112">a voltage on the gate</text></g>
  <g id="els">${Array.from({ length: 10 }, () => '<circle r="5" fill="var(--accent)"/>').join('')}</g>
  <text class="lbl" x="230" y="188" text-anchor="middle">source</text><text class="lbl" x="490" y="188" text-anchor="middle">drain</text>
  <text class="lbl-b" x="360" y="168" text-anchor="middle">gate</text>
  <line x1="360" y1="266" x2="360" y2="392" stroke="var(--muted)" stroke-dasharray="2 3" opacity=".6"/>
  <text class="lbl" x="372" y="392">channel</text>
  <text class="lbl" x="560" y="424" text-anchor="end" opacity=".75">drawn larger than life</text></svg>`;
}
function structureSVG() {
  const arrow = (y1, y2) => `<line x1="360" y1="${y1}" x2="360" y2="${y2}" stroke="var(--accent)" stroke-width="1.5"/><path d="M354 ${y2 + 8}L360 ${y2}L366 ${y2 + 8}" fill="none" stroke="var(--accent)" stroke-width="1.5"/>`;
  return `<svg ${VB} role="img" aria-label="The switch as a rung: made of the atom, handing its contract up to the gate">
  <rect x="150" y="58" width="420" height="56" rx="12" fill="var(--panel-solid)" stroke="var(--line)"/>
  <text class="lbl-b" x="172" y="91">Gate</text><text class="lbl" x="548" y="91" text-anchor="end">made of switches</text>
  ${arrow(148, 118)}
  <rect x="200" y="150" width="320" height="170" rx="16" fill="color-mix(in srgb, var(--accent) 10%, var(--panel-solid))" stroke="var(--accent)"/>
  <text x="360" y="186" text-anchor="middle" style="font:600 22px var(--serif);fill:var(--ink)">Switch</text>
  <text class="lbl" x="360" y="218" text-anchor="middle">hands up to the gate</text>
  <text class="lbl-b" x="360" y="246" text-anchor="middle" style="font-size:14px">lowest clean voltage · threshold</text>
  <text class="lbl-b" x="360" y="268" text-anchor="middle" style="font-size:14px">swing · spread of the copies</text>
  <text class="lbl-b" x="360" y="290" text-anchor="middle" style="font-size:14px">on-current · both carriers</text>
  ${arrow(354, 324)}
  <rect x="150" y="356" width="420" height="56" rx="12" fill="var(--panel-solid)" stroke="var(--line)"/>
  <text class="lbl-b" x="172" y="389">Atom</text><text class="lbl" x="548" y="389" text-anchor="end">hands up: gap · electrons and holes · traps</text></svg>`;
}
function tradeSVG() {
  const t = switchTrade(S.V), card = (x, v, tone, lab) => `<text x="${x}" y="92" text-anchor="middle" class="num ${tone}" style="font-size:28px">${esc(v)}</text><text class="lbl" x="${x}" y="118" text-anchor="middle">${lab}</text>`;
  const xw = xV(t.vmin), xk = xV(S.V), x0 = xV(V0);
  return `<svg ${VB} role="img" aria-label="The switch in trade-off: a voltage dial, the lowest clean voltage as a wall, ratios against today">
  ${card(170, t.energy.txt, t.energy.tone, 'energy a switch')}${card(360, t.speed.txt, t.speed.tone, 'speed')}${card(550, t.failTxt, t.failBad ? 'bad' : 'same', 'copies failing')}
  <rect x="200" y="150" width="320" height="170" rx="16" fill="color-mix(in srgb, var(--accent) 10%, var(--panel-solid))" stroke="var(--accent)"/>
  <text class="lbl-b" x="218" y="178">Switch</text><text class="lbl" x="502" y="178" text-anchor="end">your voltage</text>
  <rect x="230" y="226" width="${xw - 230}" height="12" rx="6" fill="var(--bad)" opacity=".18"/>
  <rect x="230" y="229" width="260" height="6" rx="3" fill="var(--line)"/>
  <rect x="${xw - 1.5}" y="210" width="3" height="44" fill="var(--bad)"/>
  <text class="lbl" x="${xw}" y="204" text-anchor="middle" style="fill:var(--bad);font-size:12px">lowest clean voltage</text>
  <line x1="${x0}" y1="242" x2="${x0}" y2="252" stroke="var(--muted)"/><text class="lbl" x="${x0}" y="300" text-anchor="middle" style="font-size:11.5px">today’s example</text>
  <line x1="${x0}" y1="254" x2="${x0}" y2="286" stroke="var(--muted)" stroke-dasharray="2 3" opacity=".6"/>
  <g id="knobG" tabindex="0" role="slider" aria-label="Your voltage" aria-valuemin="${V_RANGE[0]}" aria-valuemax="${V_RANGE[1]}" aria-valuenow="${S.V.toFixed(2)}" style="cursor:ew-resize;outline:none">
    <rect x="220" y="206" width="280" height="56" fill="transparent"/>
    <circle cx="${xk}" cy="232" r="12" fill="var(--accent)" stroke="var(--bg)" stroke-width="3"/>
    <text x="${xk}" y="270" text-anchor="middle" class="num same" style="font-size:13px">${S.V.toFixed(2)} V</text></g>
  <text class="lbl" x="360" y="356" text-anchor="middle">what binds now: <tspan style="fill:var(--ink);font-weight:600">${esc(t.binds)}</tspan></text>
  <text class="lbl" x="360" y="380" text-anchor="middle" style="font-size:12px">ratios against the lab’s example at 0.70 V</text></svg>`;
}
const xS = mv => 170 + (mv - 20) / 80 * 380;
function buildSVG() {
  const p60 = PINS[0], pT = PINS[1], ms = MODEL_SWING();
  const ticks = [20, 40, 60, 80, 100].map(v => `<line x1="${xS(v)}" y1="250" x2="${xS(v)}" y2="256" stroke="var(--muted)"/><text class="lbl" x="${xS(v)}" y="274" text-anchor="middle" style="font-size:12px">${v} mV</text>`).join('');
  return `<svg ${VB} role="img" aria-label="Build: measured figures on a scale of millivolts per tenfold, each with its source">${FOOT}
  <line x1="170" y1="250" x2="550" y2="250" stroke="var(--ink)" opacity=".6"/>${ticks}
  <g class="pin" tabindex="0" data-pin="${p60.id}"><line x1="${xS(60)}" y1="196" x2="${xS(60)}" y2="250" stroke="var(--ink)" stroke-width="2"/><circle cx="${xS(60)}" cy="196" r="6" fill="var(--ink)" stroke="var(--ink)"/>
    <text class="lbl-b" x="${xS(60) + 12}" y="192" style="font-size:13.5px">60 mV · the limit over a barrier</text></g>
  <g class="pin" tabindex="0" data-pin="${pT.id}"><line x1="${xS(31.1)}" y1="136" x2="${xS(31.1)}" y2="250" stroke="var(--ink)" stroke-width="2"/><circle cx="${xS(31.1)}" cy="136" r="6" fill="var(--ink)" stroke="var(--ink)"/>
    <text class="lbl-b" x="${xS(31.1) - 8}" y="118" style="font-size:13.5px">31.1 mV · a tunnelling switch, in a lab (2015)</text></g>
  <circle cx="${xS(ms)}" cy="232" r="6" fill="none" stroke="var(--muted)" stroke-dasharray="2 2"/>
  <text class="lbl" x="${xS(ms) + 12}" y="236" style="font-size:12px">${Math.round(ms)} mV: a model’s figure, refused here</text>
  <line x1="170" y1="292" x2="${xS(60)}" y2="292" stroke="var(--muted)" stroke-dasharray="4 4"/>
  <text class="lbl" x="170" y="312" style="font-size:12px">steeper than 60 mV, in a lab (2018): no single figure, so no pin</text>
  <text class="lbl" x="360" y="346" text-anchor="middle" style="font-size:12.5px">millivolts of gate voltage for each tenfold more current: lower is steeper</text>
  <rect x="170" y="370" width="380" height="40" rx="12" fill="none" stroke="var(--line)"/>
  <text class="lbl" x="360" y="395" text-anchor="middle" style="font-size:13px">your cell, through a real tool: not sent yet (#879)</text></svg>`;
}
/* System: a thousand copies, each its own threshold (the engine's spread); how often, from the carry */
let DOTS = null;
function dots() {
  if (DOTS) return DOTS;
  let a = 7; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  DOTS = Array.from({ length: 900 }, () => { const z = Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd()); return [360 + z * 46, 170 + rnd() * 130]; });
  return DOTS;
}
function systemSVG() {
  const s = systemAt(S.V), card = (x, v, tone, lab) => `<text x="${x}" y="88" text-anchor="middle" class="num ${tone}" style="font-size:22px">${esc(v)}</text><text class="lbl" x="${x}" y="114" text-anchor="middle">${lab}</text>`;
  return `<svg ${VB} role="img" aria-label="A thousand copies of the switch, each a little different, and how often things go wrong">
  ${card(170, s.gateFail, s.gateFail === 'never' ? 'same' : 'bad', 'copies of a gate that fail')}${card(360, s.chipWrong, s.chipWrong === 'never' ? 'same' : 'bad', 'instructions that go wrong')}${card(550, Math.round(100 * s.right) + '%', s.right < 0.9 ? 'bad' : 'same', 'answers right')}
  ${FOOT}<g fill="var(--accent)" opacity=".55">${dots().map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2"/>`).join('')}</g>
  <line x1="200" y1="326" x2="520" y2="326" stroke="var(--muted)" opacity=".5"/>
  <text class="lbl" x="214" y="346" style="font-size:12px">lower threshold</text><text class="lbl" x="506" y="346" text-anchor="end" style="font-size:12px">higher threshold</text>
  <text class="lbl" x="360" y="384" text-anchor="middle">each dot one copy of the switch: no two alike · at your voltage, ${S.V.toFixed(2)} V</text></svg>`;
}

/* ================= your stack: the ladder (Structure) and the verdict (Trade-off) ================= */
function keptBar(k, kept, showFill, guessable) {
  const g = S.predict === 'number' && k !== 'mind' ? null : S.guess[k];
  const showG = g != null && (S.phase === 'guess' ? guessable : true);
  const w = showFill ? kept * 100 : 100, gtxt = showG ? `<span class="g">${Math.round(g * 100)}%</span> · ` : '';
  return `<div class="kept-row"><div class="kept" data-k="${k}"><div class="fill" style="width:${w.toFixed(1)}%;${showFill ? '' : 'opacity:.25'}"></div>
    ${showG ? `<div class="guess" style="left:${(g * 100).toFixed(1)}%"></div>` : ''}
    ${S.phase === 'guess' && guessable && g != null ? `<input type="range" min="0" max="100" value="${Math.round(g * 100)}" aria-label="Your guess: how much of its energy the ${k} keeps">` : ''}</div>
    <em>${gtxt}${showFill ? Math.round(kept * 100) + '%' : '?'}</em></div>`;
}
function ladderHTML(reg) {
  const V = S.sV, T = reg === 2 ? stackTrade(V) : null, kept = reg === 2 ? Object.fromEntries(energyKept(V).map(e => [e.rung, e.kept])) : {};
  const shown = S.phase === 'revealed';
  return `<div class="ladder">${RUNG_IDS.map(k => {
    let body;
    if (reg === 1) body = `<div class="hands">${HANDS[k]}</div>`;
    else if (k === 'switch') body = `<div class="figs">${S.phase === 'guess'
      ? `<button class="go" id="lower">Lower it to ${LOW.toFixed(2)} V</button><span class="fig">from ${V0.toFixed(2)} V, today’s example</span>`
      : `<span class="dial"><input type="range" id="sdial" min="${V_RANGE[0]}" max="${V_RANGE[1]}" step="0.01" value="${V}" aria-label="Your voltage"><output>${V.toFixed(2)} V</output></span>`}</div>`;
    else if (kept[k] != null) body = `${keptBar(k, kept[k], shown, true)}${shown ? `<div class="figs">${T.figs[k].map(([l, v, tone]) => `<span class="fig">${l} <b class="${tone}">${esc(v)}</b></span>`).join('')}</div>` : ''}`;
    else body = `<div class="figs">${T.figs[k].map(([l, v, tone]) => `<span class="fig">${l} <b class="${tone}">${esc(v)}</b></span>`).join('')}</div>`;
    const wall = T && shown && T.wall && T.wall.rung === k;
    return `<div class="plate${wall ? ' wall' : ''}"><h3>${RUNG_NAME[k]}</h3><div>${body}</div>${wall ? `<div class="wallw">${esc(T.wall.why)}</div>` : ''}</div>`;
  }).join('')}</div>`;
}
/* option B: the verdict apart from the ladder */
function apartHTML() {
  const V = S.sV, T = stackTrade(V), kept = energyKept(V), shown = S.phase === 'revealed';
  return `<h2>The verdict, apart from the ladder</h2>
  <div class="row"><b>Switch</b><div class="figs">${S.phase === 'guess' ? `<button class="go" id="lower">Lower it to ${LOW.toFixed(2)} V</button>` :
    `<span class="dial"><input type="range" id="sdial" min="${V_RANGE[0]}" max="${V_RANGE[1]}" step="0.01" value="${V}" aria-label="Your voltage"><output>${V.toFixed(2)} V</output></span>`}</div></div>
  ${kept.map(e => `<div class="row"><b>${RUNG_NAME[e.rung]}</b><div>${keptBar(e.rung, e.kept, shown, true)}</div></div>`).join('')}
  ${shown && T.wall ? `<div class="row"><b class="bad">Wall</b><div class="bad">${RUNG_NAME[T.wall.rung]}: ${esc(T.wall.why)}</div></div>` : ''}`;
}

/* ================= captions: one register's words, never two ================= */
function caption() {
  if (S.scene === 'switch') {
    const r = REGS[S.reg].id;
    if (r === 'explain') return 'The gate pushes on the channel. Push, and electrons cross from source to drain; let go, and they stop. <small>Explain: no numbers, scale drawn larger than life.</small>';
    if (r === 'structure') return 'The switch is made of the atom’s matter and hands a contract up to the gate. <small>Structure: names only, every link one the engines compute.</small>';
    if (r === 'tradeoff') { const t = switchTrade(S.V); return `Drag your voltage. Energy falls with the square of it, speed falls faster, and below ${t.vmin.toFixed(2)} V copies start to fail. <small>Trade-off: ratios and the binding limit, never more digits than the model can back.</small>`; }
    if (r === 'build') { const f = S.pin && factOf(S.pin); return f ? `${esc(f.value)}. <small class="src">${esc(f.label)} · <a href="${esc(f.url)}">${esc(f.source)}</a> · checked ${esc(f.verified)}</small>`
      : 'Only what real devices measured, or a real tool returned. Tap a pin for its source. <small>Build: exact, each with its source. The model’s own figure is refused here; it belongs to Trade-off.</small>'; }
    const s = systemAt(S.V); return `A billion copies, each a little different. At ${S.V.toFixed(2)} V, a chip of ${s.gates.toLocaleString('en')} gates is right ${Math.round(100 * s.right)}% of the time. <small>System: how often, never one story. Change your voltage in Trade-off and come back.</small>`;
  }
  if (S.stackOpt === 'two' && S.reg === 1) return 'Your stack, rung by rung: each made of the one below, each handing its contract up. <small>Structure: names only. Move to Trade-off to change it and judge.</small>';
  if (S.phase === 'guess') return S.predict === 'rungs'
    ? `Before the engine shows it: you’ll lower your voltage from ${V0.toFixed(2)} to ${LOW.toFixed(2)} V. Drag the orange mark on each rung to how much of its energy you think it keeps. <small>Then press Lower it. Your guess and the engine’s answer go in your record.</small>`
    : `Before the engine shows it: you’ll lower your voltage from ${V0.toFixed(2)} to ${LOW.toFixed(2)} V. How much of an answer’s energy does the mind keep? Drag its orange mark. <small>Then press Lower it. Your guess and the engine’s answer go in your record.</small>`;
  const k = Object.fromEntries(energyKept(LOW).map(e => [e.rung, e.kept])), mv = Math.round(100 * moveShareAt(LOW));
  const g = S.guess.mind, gap = Math.round(Math.abs(g - k.mind) * 100);
  return `The switch, the sums and the chip keep about ${Math.round(100 * k.chip)}% of their energy; the machine keeps ${Math.round(100 * k.machine)}% and an answer ${Math.round(100 * k.mind)}%. ${mv}% of an answer’s energy moves data, and a lower voltage on the logic does not make moving it cheaper. <small>You guessed the answer keeps ${Math.round(g * 100)}%: ${gap <= 5 ? 'close' : gap + ' points away'}. Now drag your voltage freely.</small>`;
}

/* ================= render ================= */
function layerHTML(i) {
  if (S.scene === 'switch') return [explainSVG, structureSVG, tradeSVG, buildSVG, systemSVG][i]();
  if (S.stackOpt === 'apart') return ladderHTML(1);
  return ladderHTML(i);
}
function renderLayers() {
  const L = $('#layers'), av = avail();
  L.innerHTML = av.map(i => `<div class="layer${i === S.reg ? ' on' : ''}" data-i="${i}">${layerHTML(i)}</div>`).join('');
  $('#view').classList.toggle('tall', S.scene === 'stack');
  wireLayer();
}
function renderRegs() {
  const av = avail(), R = $('#regs');
  R.innerHTML = REGS.map((r, i) => `<button role="tab" aria-selected="${i === S.reg}" ${av.includes(i) ? '' : 'disabled title="Not drawn for this object in the prototype"'} data-i="${i}">${r.name}</button>`).join('');
  R.classList.toggle('dim', S.move === 'horizon');
  R.querySelectorAll('button').forEach(b => b.onclick = () => setReg(+b.dataset.i));
}
function renderHead() {
  $('#title').textContent = S.scene === 'switch' ? 'The switch' : 'Your stack';
  $('#asks').textContent = S.scene === 'stack' && S.stackOpt === 'apart' ? 'What is it made of, and what does a change do?' : REGS[S.reg].asks;
  $('#caption').innerHTML = caption();
  const ap = $('#apart'); ap.hidden = !(S.scene === 'stack' && S.stackOpt === 'apart');
  if (!ap.hidden) { ap.innerHTML = apartHTML(); wireStack(ap); }
}
function renderThread() {
  const n = turnNow(), T = $('#thread');
  if (S.thread === 'ticks') {
    T.innerHTML = `<div class="ticks">${TURNS.map((t, i) => `<button class="tk ${t.kind === 'story' ? 'story' : ''} ${i < n ? 'past' : ''} ${i === n ? 'now' : ''}" data-i="${i}" aria-label="${t.name}${i === n ? ', your turn' : ''}"><i></i><b>${t.name}</b></button>`).join('')}</div>`;
  } else {
    const W = Math.min(520, T.clientWidth || 520), x = i => 28 + i * (W - 56) / 6, y = 15;
    const solid = `M${x(0)} ${y} L${x(n)} ${y}`, ghost = GHOST_REACH > n ? `M${x(n)} ${y} L${x(GHOST_REACH)} ${y}` : '';
    T.innerHTML = `<div class="trail"><svg viewBox="0 0 ${W} 34"><path d="${solid}" stroke="var(--accent)" stroke-width="2.5" fill="none"/>
      ${ghost ? `<path d="${ghost}" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="2 4" fill="none"/>` : ''}
      ${TURNS.map((t, i) => i <= n ? `<circle cx="${x(i)}" cy="${y}" r="${i === n ? 7 : 4}" fill="${i === n ? 'var(--accent)' : 'var(--ink)'}" ${t.kind === 'story' && i !== n ? 'opacity=".55"' : ''}/>` : `<circle cx="${x(i)}" cy="${y}" r="2.5" fill="var(--muted)" opacity=".5"/>`).join('')}</svg>
      ${TURNS.map((t, i) => `<button class="tt ${i === n ? 'now' : ''}" style="left:${(x(i) / W * 100).toFixed(2)}%" data-i="${i}" aria-label="${t.name}"><b>${t.name}</b></button>`).join('')}</div>`;
  }
  T.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    const i = +b.dataset.i, t = TURNS[i];
    toast(`<b>${t.name}.</b> ${t.judge} ${i > n ? '<br><span style="color:var(--muted)">Not reached yet: tapping goes to where it is played, on its working default.</span>' : i === n ? '<br><span style="color:var(--muted)">Your machine is here.</span>' : ''}`);
  });
}
function renderProto() {
  document.querySelectorAll('.opt').forEach(o => o.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(S[o.dataset.k] === b.dataset.v))));
  document.querySelector('.opt[data-k=stackOpt]').style.display = document.querySelector('.opt[data-k=predict]').style.display = S.scene === 'stack' ? '' : 'none';
}
function renderHorizon() {
  const H = $('#horizon'), av = avail(), at = av.indexOf(S.reg);
  H.hidden = S.move !== 'horizon' || av.length < 2;
  if (H.hidden) return;
  const nx = av[at + 1], pv = av[at - 1], N = $('#hzNext'), P = $('#hzPrev');
  N.hidden = nx == null; P.hidden = pv == null;
  if (nx != null) { N.style.left = S.hx + '%'; N.querySelector('span').textContent = REGS[nx].name + ' ›'; }
  if (pv != null) { P.style.left = S.px + '%'; P.querySelector('span').textContent = '‹ ' + REGS[pv].name; }
  document.querySelectorAll('.layer').forEach(l => {
    const i = +l.dataset.i; l.classList.remove('peek'); l.style.clipPath = '';
    if (i === nx && S.hx < 100) { l.classList.add('peek'); l.style.clipPath = `inset(0 0 0 ${S.hx}%)`; }
    if (i === pv && S.px > 0) { l.classList.add('peek'); l.style.clipPath = `inset(0 ${100 - S.px}% 0 0)`; }
  });
}
function render() { renderLayers(); renderRegs(); renderHead(); renderThread(); renderProto(); renderHorizon(); }
function refresh() { /* a value changed: redraw what shows it, keep the rest */
  const on = document.querySelector('.layer.on');
  if (on) { on.innerHTML = layerHTML(S.reg); wireLayer(); }
  renderHead(); renderThread();
}

/* ================= moves ================= */
function setReg(i) {
  if (!avail().includes(i) || i === S.reg) return;
  S.reg = i; S.hx = 100; S.px = 0; S.pin = null;
  document.querySelectorAll('.layer').forEach(l => { l.classList.toggle('on', +l.dataset.i === i); l.classList.remove('peek'); l.style.clipPath = ''; });
  const on = document.querySelector('.layer.on'); if (on) { on.innerHTML = layerHTML(i); wireLayer(); }
  renderRegs(); renderHead(); renderHorizon();
}
function dragHandle(el, which) {
  el.onpointerdown = e => {
    el.setPointerCapture(e.pointerId); const box = $('#view').getBoundingClientRect();
    const mv = ev => { const p = Math.max(0, Math.min(100, (ev.clientX - box.left) / box.width * 100)); if (which === 'next') S.hx = p; else S.px = p; renderHorizon(); };
    const up = () => { el.onpointermove = null; el.onpointerup = null; const av = avail(), at = av.indexOf(S.reg);
      if (which === 'next' && S.hx < 45) setReg(av[at + 1]); else if (which === 'prev' && S.px > 55) setReg(av[at - 1]); else { S.hx = 100; S.px = 0; renderHorizon(); } };
    el.onpointermove = mv; el.onpointerup = up; el.onpointercancel = up;
  };
  el.onkeydown = e => { const av = avail(), at = av.indexOf(S.reg); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setReg(av[at + (which === 'next' ? 1 : -1)]); } };
}
function wireLayer() {
  const knob = document.querySelector('.layer.on #knobG');
  if (knob) {
    const svg = knob.ownerSVGElement, set = cx => { const pt = svg.createSVGPoint(); pt.x = cx; pt.y = 0; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      S.V = Math.round(Math.max(V_RANGE[0], Math.min(V_RANGE[1], V_RANGE[0] + (p.x - 230) / 260 * (V_RANGE[1] - V_RANGE[0]))) * 100) / 100; S.touched = true; refresh(); document.querySelector('.layer.on #knobG')?.focus(); };
    knob.onpointerdown = e => { knob.setPointerCapture(e.pointerId); set(e.clientX); knob.onpointermove = ev => set(ev.clientX); knob.onpointerup = () => { knob.onpointermove = null; }; };
    knob.onkeydown = e => { const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.01 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.01 : 0; if (d) { e.preventDefault(); S.V = Math.round(Math.max(V_RANGE[0], Math.min(V_RANGE[1], S.V + d)) * 100) / 100; S.touched = true; refresh(); document.querySelector('.layer.on #knobG')?.focus(); } };
  }
  document.querySelectorAll('.layer.on .pin').forEach(p => { const go = () => { S.pin = p.dataset.pin; renderHead(); }; p.onclick = go; p.onkeydown = e => { if (e.key === 'Enter') go(); }; });
  const on = document.querySelector('.layer.on'); if (on) wireStack(on);
}
function wireStack(root) {
  root.querySelectorAll('.kept input').forEach(inp => inp.oninput = () => {
    const k = inp.closest('.kept').dataset.k; S.guess[k] = inp.value / 100;
    inp.parentElement.querySelector('.guess').style.left = inp.value + '%';
    inp.closest('.kept-row').querySelector('em').innerHTML = `<span class="g">${inp.value}%</span> · ?`;
  });
  const lower = root.querySelector('#lower');
  if (lower) lower.onclick = () => {
    S.phase = 'revealed'; S.sV = LOW; S.touched = true;
    const k = energyKept(LOW); record.push({ at: new Date().toISOString(), guess: { ...S.guess }, predict: S.predict, engine: Object.fromEntries(k.map(e => [e.rung, +e.kept.toFixed(3)])) }); store.set('record', record);
    /* the carry climbs: draw the bars at today's 100%, then let each rung fall to what it keeps, bottom up */
    refresh(); if (S.stackOpt === 'apart') renderHead();
    document.querySelectorAll('.kept .fill').forEach(f => { const w = f.style.width; f.style.transition = 'none'; f.style.width = '100%'; void f.offsetWidth; f.style.transition = ''; });
    const fills = [...document.querySelectorAll('.kept')];
    fills.forEach((el, i) => setTimeout(() => { const kk = k.find(e => e.rung === el.dataset.k); if (kk) el.querySelector('.fill').style.width = (kk.kept * 100).toFixed(1) + '%'; }, 250 + i * 260));
  };
  const dial = root.querySelector('#sdial');
  if (dial) dial.oninput = () => { S.sV = +dial.value; const keep = dial.value; refresh(); if (S.stackOpt === 'apart') { $('#apart').innerHTML = apartHTML(); wireStack($('#apart')); } const d = document.querySelector('#sdial'); if (d) { d.value = keep; d.focus(); } };
}

/* ================= Explain: watch it work (the only motion, and only what really moves) ================= */
let t0 = performance.now();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function tick(now) {
  const L = document.querySelector('.layer.on #els');
  if (L && S.scene === 'switch' && S.reg === 0) {
    const t = ((now - t0) / 1000) % 4, on = reduce ? true : t < 2.4, cs = L.children;
    document.querySelector('.layer.on #gateR').setAttribute('fill', on ? 'var(--accent)' : 'var(--metal)');
    document.querySelector('.layer.on #chan').setAttribute('opacity', on ? '.85' : '.12');
    document.querySelector('.layer.on #push').setAttribute('opacity', on ? '1' : '0');
    for (let i = 0; i < cs.length; i++) {
      const ph = (i / cs.length + (now / 2600)) % 1;
      if (on) { cs[i].setAttribute('cx', (240 + ph * 240).toFixed(1)); cs[i].setAttribute('cy', (255 + Math.sin(i * 1.7) * 2).toFixed(1)); }
      else { cs[i].setAttribute('cx', (185 + ((i * 37) % 95) + Math.sin(now / 400 + i) * 3).toFixed(1)); cs[i].setAttribute('cy', (266 + ((i * 13) % 26) + Math.cos(now / 500 + i) * 2).toFixed(1)); }
    }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

/* ================= the prototype's own controls ================= */
let tt;
function toast(html) { const T = $('#toast'); T.innerHTML = html; T.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => T.classList.remove('show'), 3800); }
document.querySelectorAll('.opt').forEach(o => o.querySelectorAll('button').forEach(b => b.onclick = () => {
  const k = o.dataset.k; S[k] = b.dataset.v;
  if (k === 'scene') { S.reg = S.scene === 'switch' ? 0 : 1; }
  if (k === 'stackOpt' && S.stackOpt === 'apart') S.reg = 1;
  if (k === 'predict' && S.phase === 'guess') S.guess = { gate: 1, block: 1, chip: 1, machine: 1, mind: 1 };
  S.hx = 100; S.px = 0; render();
}));
$('#reset').onclick = () => { Object.assign(S, { V: V0, sV: V0, phase: 'guess', touched: false, pin: null, guess: { gate: 1, block: 1, chip: 1, machine: 1, mind: 1 }, hx: 100, px: 0, mock: 'auto' }); render(); };
$('#protoTog').onclick = () => { const p = $('#proto'), c = p.toggleAttribute('data-closed'); $('#protoTog').setAttribute('aria-expanded', String(!c)); };
if (matchMedia('(max-width: 760px)').matches) { $('#proto').setAttribute('data-closed', ''); $('#protoTog').setAttribute('aria-expanded', 'false'); }
dragHandle($('#hzNext'), 'next'); dragHandle($('#hzPrev'), 'prev');
addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input, [role=slider]')) return; const n = +e.key; if (n >= 1 && n <= 5) setReg(n - 1); });
addEventListener('resize', () => { if (S.thread === 'trail') renderThread(); });
/* the start: the address may name a scene (#stack) */
if (location.hash === '#stack') { S.scene = 'stack'; S.reg = 2; }
render();
}
