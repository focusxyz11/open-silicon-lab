/* Registers and the thread: the day session's prototype for #876 (the register move, on the gate and on Your stack)
   and #852 (the thread line on the bar; predict, then reveal). Every figure is the lab's engines' (model.js). */
import { REGS, TURNS, GHOST_REACH, RUNG_IDS, RUNG_NAME, HANDS, V0, V_RANGE,
  gateTrade, gateSystem, REALITY, TRUTH, oneIn, stackTrade, energyKept, moveShareAt } from './model.js';

{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const store = { get(k, d) { try { const v = localStorage.getItem('osl-876-' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('osl-876-' + k, JSON.stringify(v)); } catch {} } };
const LOW = 0.40;                                   // the change to predict: 0.70 V down to 0.40 V (the ghost run's first link)
const S = {
  scene: 'gate', reg: 0, copies: 5, move: 'strip', stackOpt: 'two', predict: 'rungs', thread: 'ticks', mock: 'auto',
  V: V0, sV: V0, phase: 'guess', touched: false, pin: null,
  guess: { gate: 1, block: 1, chip: 1, machine: 1, mind: 1 }, hx: 100, px: 0
};
const record = store.get('record', []);

/* ---- which registers each object is drawn in, in this prototype ---- */
const avail = () => S.scene === 'gate' ? [0, 1, 2, 3, 4] : S.stackOpt === 'two' ? [1, 2] : [1];
const turnNow = () => S.mock !== 'auto' ? +S.mock : S.touched ? 2 : 1;

/* ================= the gate: ONE drawing, read in five registers =================
   The drawing is the same in every register, line for line; a register only adds what it may say on it (names,
   ratios, a tool's verdict, copies) and what moves. So the registers compare: the object never changes. */
const VB = 'viewBox="0 0 720 440" preserveAspectRatio="xMidYMid meet"';
const RX0 = 240, RX1 = 480, xR = V => RX0 + (V - V_RANGE[0]) / (V_RANGE[1] - V_RANGE[0]) * (RX1 - RX0);
const SW = [['P1', 250, 126, 'A'], ['P2', 390, 126, 'B'], ['N1', 320, 222, 'A'], ['N2', 320, 282, 'B']];
function gateBase({ outLabel = true, bad = false } = {}) {
  const w = 'stroke="var(--muted)" stroke-width="1.6"';
  return `<rect x="210" y="64" width="300" height="300" rx="18" fill="var(--panel-solid)" stroke="var(--line)" stroke-width="1.2"/>
  <text class="lbl" x="226" y="358" style="font-size:12px">NAND gate</text>
  <line x1="${RX0}" y1="100" x2="${RX1}" y2="100" stroke="var(--muted)" stroke-width="2.6"/><text class="lbl" x="228" y="104" text-anchor="end" style="font-size:12px">supply</text>
  <line x1="${RX0}" y1="340" x2="${RX1}" y2="340" stroke="var(--muted)" stroke-width="2.6"/><text class="lbl" x="228" y="344" text-anchor="end" style="font-size:12px">ground</text>
  <line x1="290" y1="100" x2="290" y2="126" ${w}/><line x1="430" y1="100" x2="430" y2="126" ${w}/><line x1="290" y1="166" x2="290" y2="206" ${w}/><line x1="430" y1="166" x2="430" y2="206" ${w}/>
  <line x1="290" y1="206" x2="430" y2="206" ${w}/><line x1="360" y1="206" x2="360" y2="222" ${w}/><line x1="360" y1="260" x2="360" y2="282" ${w}/><line x1="360" y1="320" x2="360" y2="340" ${w}/>
  <line x1="430" y1="206" x2="610" y2="206" ${w}/>
  ${SW.map(([id, x, y, inp]) => `<rect class="swr" data-s="${id}" x="${x}" y="${y}" width="80" height="${id[0] === 'P' ? 40 : 38}" rx="9" fill="var(--bg)" stroke="${bad ? 'var(--bad)' : 'var(--line)'}" stroke-width="${bad ? 2 : 1.2}"/>
    <text class="lbl-b" x="${x + 40}" y="${y + (id[0] === 'P' ? 25 : 24)}" text-anchor="middle">${inp}</text>`).join('')}
  ${outLabel ? '<text class="lbl" x="606" y="194" text-anchor="end" style="font-size:12px">out</text>' : ''}`;
}
const svg = (label, body) => `<svg ${VB} role="img" aria-label="${label}">${body}</svg>`;
function explainSVG() {
  return svg('A NAND gate of four switches: watch which switches open for each pair of inputs', `${gateBase()}
  <g id="els">${Array.from({ length: 8 }, () => '<circle r="5" fill="var(--accent)"/>').join('')}</g>
  <circle id="inA" cx="150" cy="146" r="11" fill="none" stroke="var(--muted)" stroke-width="1.5"/><text class="lbl-b" x="150" y="126" text-anchor="middle">A</text>
  <circle id="inB" cx="150" cy="301" r="11" fill="none" stroke="var(--muted)" stroke-width="1.5"/><text class="lbl-b" x="150" y="281" text-anchor="middle">B</text>
  <circle id="outC" cx="636" cy="206" r="11" fill="none" stroke="var(--muted)" stroke-width="1.5"/>
  <text class="lbl" x="150" y="404" text-anchor="middle" style="font-size:12px">lit: 1 · dark: 0</text>`);
}
function structureSVG() {
  const up = (y1, y2) => `<line x1="360" y1="${y1}" x2="360" y2="${y2}" stroke="var(--accent)" stroke-width="1.6"/><path d="M353 ${y2 + 8}L360 ${y2}L367 ${y2 + 8}" fill="none" stroke="var(--accent)" stroke-width="1.6"/>`;
  return svg('The same gate as structure: four switches from the rung below, a contract handed up', `${gateBase()}
  <rect x="240" y="116" width="250" height="214" rx="12" fill="none" stroke="var(--accent)" stroke-dasharray="5 5"/>
  ${up(62, 26)}<text class="lbl-b" x="376" y="40" style="font-size:14px">hands up: delay · energy · chance a copy fails</text>
  ${up(414, 372)}<text class="lbl-b" x="376" y="408" style="font-size:14px">from the switch: threshold · swing · spread</text>
  <text class="lbl" x="528" y="140">2 switches pull</text><text class="lbl" x="528" y="158">the output up</text>
  <text class="lbl" x="528" y="286">2 switches in a row</text><text class="lbl" x="528" y="304">pull it down</text>
  <text class="lbl" x="40" y="230">made of 4 switches</text><text class="lbl" x="40" y="248">of the rung below</text>`);
}
function tradeSVG() {
  const t = gateTrade(S.V), fig = (y, v, tone, lab) => `<text x="110" y="${y}" text-anchor="middle" class="num ${tone}" style="font-size:24px">${esc(v)}</text><text class="lbl" x="110" y="${y + 22}" text-anchor="middle">${lab}</text>`;
  const xw = xR(t.vmin), xk = xR(S.V), x0 = xR(V0);
  return svg('The same gate in trade-off: your voltage on its supply, ratios against today', `${gateBase({ bad: t.failBad })}
  <rect x="${RX0}" y="95" width="${Math.max(0, xw - RX0)}" height="10" rx="5" fill="var(--bad)" opacity=".22"/>
  <rect x="${xw - 1.5}" y="84" width="3" height="32" fill="var(--bad)"/><text class="lbl" x="${xw}" y="78" text-anchor="middle" style="fill:var(--bad);font-size:11.5px">lowest clean voltage</text>
  <line x1="${x0}" y1="108" x2="${x0}" y2="118" stroke="var(--muted)"/>
  <g id="knobG" tabindex="0" role="slider" aria-label="Your voltage, on the gate's supply" aria-valuemin="${V_RANGE[0]}" aria-valuemax="${V_RANGE[1]}" aria-valuenow="${S.V.toFixed(2)}" style="cursor:ew-resize;outline:none">
    <rect x="${RX0 - 12}" y="76" width="${RX1 - RX0 + 24}" height="48" fill="transparent"/>
    <circle cx="${xk}" cy="100" r="12" fill="var(--accent)" stroke="var(--bg)" stroke-width="3"/>
    </g>
  <text x="${RX1 + 14}" y="105" class="num same" style="font-size:14px">${S.V.toFixed(2)} V</text>
  ${fig(150, t.speed.txt, t.speed.tone, 'speed')}${fig(225, t.energy.txt, t.energy.tone, 'energy')}${fig(300, t.failTxt, t.failBad ? 'bad' : 'same', 'copies failing')}
  <text class="lbl" x="580" y="300" text-anchor="middle">what binds:</text><text class="lbl-b" x="580" y="322" text-anchor="middle">${esc(t.binds)}</text>
  <text class="lbl" x="360" y="406" text-anchor="middle" style="font-size:12.5px">ratios against today’s 0.70 V (the tick on the supply), from the lab’s carry()</text>`);
}
function buildSVG() {
  const R = REALITY;
  return svg('The same gate in build: a real tool synthesized it and proved its truth table', `${gateBase()}
  <rect x="524" y="34" width="190" height="142" rx="12" fill="color-mix(in srgb, var(--good) 8%, var(--panel-solid))" stroke="var(--good)"/>
  <text class="lbl-b" x="540" y="60" style="fill:var(--good)">Checked by ${R.tool}</text>
  <text class="lbl" x="540" y="82" style="font-size:12.5px">version ${R.version}</text>
  <text class="lbl-b" x="540" y="108" style="font-size:14px">${R.cells} cell: <tspan class="num" style="font-size:13px">${R.type}</tspan></text>
  <text class="lbl-b" x="540" y="134" style="font-size:14px">truth table proved</text>
  <text class="lbl" x="540" y="154" style="font-size:12.5px">on every input (SAT)</text>
  <g><text class="lbl" x="44" y="150" style="font-size:12.5px">A  B  →  out</text>
  ${TRUTH.map(([a, b, y], i) => `<text class="num same" x="44" y="${178 + i * 26}" style="font-size:14px">${a}  ${b}  →  ${y}</text>`).join('')}</g>
  <text class="lbl" x="360" y="406" text-anchor="middle" style="font-size:12.5px">speed and energy are a model’s figures: not here, they live in Trade-off</text>`);
}
function systemSVG() {
  const g = gateSystem(S.V, S.copies), fig = (y, v, tone, lab) => `<text x="110" y="${y}" text-anchor="middle" class="num ${tone}" style="font-size:22px">${esc(v)}</text><text class="lbl" x="110" y="${y + 22}" text-anchor="middle" style="font-size:12.5px">${lab}</text>`;
  const copies = Math.min(S.copies, 9), behind = Array.from({ length: Math.min(copies - 1, 4) }, (_, i) => 4 - i).map(k => `<rect class="cpy" x="${210 + k * 10}" y="${64 + k * 10}" width="300" height="300" rx="18" fill="var(--panel-solid)" stroke="var(--line)" opacity="${0.35 + 0.12 * (4 - k)}"/>`).join('');
  return svg('The same gate, copied: copies vote, and a fan of histories says how often the chain is right', `${behind}${gateBase({ outLabel: false })}
  <rect x="612" y="184" width="74" height="44" rx="10" fill="var(--panel-solid)" stroke="var(--accent)"/><text class="lbl-b" x="649" y="211" text-anchor="middle">vote</text>
  ${g.quiet ? `<text class="lbl" x="110" y="200" text-anchor="middle">at ${S.V.toFixed(2)} V a copy</text><text class="lbl" x="110" y="220" text-anchor="middle">almost never fails</text><text class="lbl" x="110" y="248" text-anchor="middle" style="font-size:12px">lower it to see copies earn their keep</text>`
    : `${fig(150, g.right + ' in ' + g.k, g.right >= 90 ? 'good' : 'bad', copies > 1 ? copies + ' copies, voting' : 'one copy')}${copies > 1 ? fig(225, g.bareRight + ' in ' + g.k, g.bareRight >= 90 ? 'same' : 'bad', 'one copy') : ''}${fig(300, '×' + (Math.round(g.uses * 10) / 10), g.uses > 1.05 ? 'bad' : 'same', 'gate uses')}`}
  <text class="lbl" x="360" y="406" text-anchor="middle" style="font-size:12.5px">a chain of 50 gates, 100 seeded histories (vote.js) · a copy fails ${esc(oneIn(g.p))} at ${S.V.toFixed(2)} V (carry)</text>`);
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
  if (S.scene === 'gate') {
    const r = REGS[S.reg].id;
    if (r === 'explain') return 'Watch the four switches. An input at 0 opens a switch at the top and the output is 1; only when both inputs are 1 do the two at the bottom pull it down. <small>Explain: the mechanism, no numbers.</small>';
    if (r === 'structure') return 'The same gate: four switches from the rung below, two pulling up and two in a row pulling down, and the contract it hands up to the block. <small>Structure: names only, every link one the engines compute.</small>';
    if (r === 'tradeoff') { const t = gateTrade(S.V); return `Drag your voltage along the gate’s supply. Energy falls with its square, speed falls faster, and below ${t.vmin.toFixed(2)} V copies of the gate start to fail. <small>Trade-off: ratios and the binding limit, never more digits than the model can back.</small>`; }
    if (r === 'build') return `A real tool read this gate: Yosys ${REALITY.version} made it one cell and proved it gives the truth table on every input. <small>Build: exact, only what the tool returned (run on ${REALITY.ran} by docs/prototypes/876/reality-nand.mjs). The model’s figures are refused here.</small>`;
    const g = gateSystem(S.V, S.copies);
    return g.quiet ? `Copies only matter when a copy can fail. At ${S.V.toFixed(2)} V it almost never does. <small>System: how often, never one story. Try a lower voltage.</small>`
      : `At ${S.V.toFixed(2)} V one copy of the gate fails ${oneIn(g.p)}. Through a chain of 50 gates, ${S.copies > 1 ? `bundles of ${S.copies} copies voting are right in ${g.right} of ${g.k} histories, against ${g.bareRight} for one copy, for ×${Math.round(g.uses * 10) / 10} the gate uses.` : `one copy is right in ${g.right} of ${g.k} histories.`} Is it worth it? <small>System: a fan of histories says how often. Your call: the energy the low voltage saved, against the copies it now needs.</small>`;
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
  if (S.scene === 'gate') return [explainSVG, structureSVG, tradeSVG, buildSVG, systemSVG][i]();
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
function renderCtl() {
  const C = $('#ctl'), on = S.scene === 'gate' && REGS[S.reg].id === 'system';
  C.hidden = !on; if (!on) return;
  C.innerHTML = `<span>copies of each gate</span>${[1, 3, 5, 9].map(n => `<button aria-pressed="${S.copies === n}" data-n="${n}">${n}</button>`).join('')}
    <span class="ctl-gap"></span><span>your voltage</span>${[0.30, 0.32, 0.70].map(v => `<button aria-pressed="${Math.abs(S.V - v) < 0.001}" data-v="${v}">${v.toFixed(2)} V</button>`).join('')}`;
  C.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { S.copies = +b.dataset.n; refresh(); });
  C.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { S.V = +b.dataset.v; S.touched = true; refresh(); });
}
function renderHead() {
  $('#title').textContent = S.scene === 'gate' ? 'The gate' : 'Your stack';
  $('#asks').textContent = S.scene === 'stack' && S.stackOpt === 'apart' ? 'What is it made of, and what does a change do?' : REGS[S.reg].asks;
  $('#caption').innerHTML = caption(); renderCtl();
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
      S.V = Math.round(Math.max(V_RANGE[0], Math.min(V_RANGE[1], V_RANGE[0] + (p.x - RX0) / (RX1 - RX0) * (V_RANGE[1] - V_RANGE[0]))) * 100) / 100; S.touched = true; refresh(); document.querySelector('.layer.on #knobG')?.focus(); };
    knob.onpointerdown = e => { knob.setPointerCapture(e.pointerId); set(e.clientX); knob.onpointermove = ev => set(ev.clientX); knob.onpointerup = () => { knob.onpointermove = null; }; };
    knob.onkeydown = e => { const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.01 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.01 : 0; if (d) { e.preventDefault(); S.V = Math.round(Math.max(V_RANGE[0], Math.min(V_RANGE[1], S.V + d)) * 100) / 100; S.touched = true; refresh(); document.querySelector('.layer.on #knobG')?.focus(); } };
  }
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
  if (L && S.scene === 'gate' && S.reg === 0) {
    const st = reduce ? 1 : Math.floor((now - t0) / 1800) % 4, A = st >> 1 & 1, B = st & 1, out = !(A && B);
    const open = { P1: !A, P2: !B, N1: !!A, N2: !!B }, lay = document.querySelector('.layer.on');
    lay.querySelectorAll('.swr').forEach(r => { const o = open[r.dataset.s]; r.setAttribute('fill', o ? 'color-mix(in srgb, var(--accent) 35%, var(--bg))' : 'var(--bg)'); r.setAttribute('stroke', o ? 'var(--accent)' : 'var(--line)'); });
    lay.querySelector('#inA').setAttribute('fill', A ? 'var(--accent)' : 'none'); lay.querySelector('#inB').setAttribute('fill', B ? 'var(--accent)' : 'none');
    lay.querySelector('#outC').setAttribute('fill', out ? 'var(--accent)' : 'none');
    const ph = ((now - t0) % 1800) / 1800, cs = L.children, lx = !A ? 290 : 430;
    for (let i = 0; i < cs.length; i++) {
      const p = (ph + i / cs.length) % 1; let x, y;
      if (out) { if (p < 0.4) { x = lx; y = 100 + p / 0.4 * 106; } else { x = lx + (p - 0.4) / 0.6 * (610 - lx); y = 206; } }
      else { if (p < 0.35) { x = 610 - p / 0.35 * 250; y = 206; } else { x = 360; y = 206 + (p - 0.35) / 0.65 * 134; } }
      cs[i].setAttribute('cx', x.toFixed(1)); cs[i].setAttribute('cy', y.toFixed(1));
    }
  }
  const sysOn = document.querySelector('.layer.on .cpy');
  if (sysOn && S.scene === 'gate' && REGS[S.reg].id === 'system') {
    /* a copy flickers red now and then only where copies really fail */
    document.querySelectorAll('.layer.on .cpy').forEach((r, j) => r.setAttribute('stroke', S.V < 0.315 && Math.sin(now / 650 + j * 2.3) > 0.94 ? 'var(--bad)' : 'var(--line)'));
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

/* ================= the prototype's own controls ================= */
let tt;
function toast(html) { const T = $('#toast'); T.innerHTML = html; T.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => T.classList.remove('show'), 3800); }
document.querySelectorAll('.opt').forEach(o => o.querySelectorAll('button').forEach(b => b.onclick = () => {
  const k = o.dataset.k; S[k] = b.dataset.v;
  if (k === 'scene') { S.reg = S.scene === 'gate' ? 0 : 1; }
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
