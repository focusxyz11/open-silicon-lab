/* The last block of the first page's chip (src/v2/hold.js): the lab as one ladder, your stack (docs/PATH.md). Seven
   rungs from the atom up to the mind, each made of the one below, drawn in the page's own language (squares, straight
   lines, one red), the same ladder the page has just gone down: one transistor held into billions, a gate switched, a
   machine kept. A rung the page met says where; one the visitor tried here is red. Every rung is a way in to it in the
   stack (#/stack/<rung>), the lab's blue button the way into the whole (#/stack); the island and the Map are quieter
   ways on. The rungs are read from src/data/path.js, the stack's own list, here and never in the first page's closure:
   this is the page's last picture, so it is fetched once the page has drawn, not with it. */
import { w, h, S, K, fg, onChange, lab, bindHold, clamp } from './holdkit.js';
import { still } from '../core/ui.js';
import { at, put, out, glyph, seen } from './holdplates.js';
import { RUNGS } from '../data/path.js';
import { footLine } from './foot.js';

/* where on this page each rung was met, and what the visitor did there that makes it theirs (the atom and the mind are
   not on this page: they are new): the leak's dial tried, the gate and the chip's moments watched, an arrangement picked */
const TRIED = { switch: () => !!S.tried.switch, gate: () => seen('gate'), block: () => Object.keys(S.arrSeen).length > 0, chip: () => seen('job') || seen('bug'), machine: () => !!S.kept };
const met = r => r in TRIED, mine = r => met(r) && TRIED[r]();
/* the ladder in plate units: the mind at the top, the atom at the bottom; a rung's slab, its drawing at the left */
const N = RUNGS.length, X0 = 60, X1 = 940, GX = 128;
/* a desktop's ladder fills the plate; a phone's is shorter, its rungs one line each, so the way in and the quieter ways
   on stay above the picture's foot */
const GEO = { d: { y0: 30, p: 112, h: 86, go: 86, more: 94 }, p: { y0: 18, p: 100, h: 80, go: 77, more: 87 } };
let G = GEO.d, H = G.h;
const top = r => G.y0 + (N - 1 - RUNGS.indexOf(r)) * G.p;
let hov = null;

/* each rung's drawing, in a box about 70 units across centred on (x, y) */
const DRAW = {
  atom(c, x, y, T, lit) { c.strokeStyle = fg(.5); c.lineWidth = 2; c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(x - 30, y + i * 22); c.lineTo(x + 30, y + i * 22); c.moveTo(x + i * 22, y - 30); c.lineTo(x + i * 22, y + 30); } c.stroke();
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { c.fillStyle = K.plate; c.strokeStyle = K.ink; c.lineWidth = 2.5; c.beginPath(); c.arc(x + i * 22, y + j * 22, 6.5, 0, 7); c.fill(); c.stroke(); }
    const f = (T * .35) % 1, e = [x - 22 + 44 * f, y + 11]; c.fillStyle = lit ? K.red : K.ink; c.fillRect(e[0] - 4, e[1] - 4, 8, 8); },
  switch(c, x, y, T, lit) { glyph(c, x, y + 4, 21, lit && Math.floor(T / 1.6) % 2 ? 1 : 0, 1, 3, 'planar'); c.globalAlpha = 1; },
  gate(c, x, y, T, lit) { const o = lit ? K.red : K.ink; c.strokeStyle = K.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 36, y - 12); c.lineTo(x - 16, y - 12); c.moveTo(x - 36, y + 12); c.lineTo(x - 16, y + 12); c.stroke();
    c.fillStyle = K.plate; c.beginPath(); c.moveTo(x - 16, y - 24); c.lineTo(x + 4, y - 24); c.arc(x + 4, y, 24, -Math.PI / 2, Math.PI / 2); c.lineTo(x - 16, y + 24); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = o; c.beginPath(); c.arc(x + 33, y, 5, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x + 38, y); c.lineTo(x + 44, y); c.stroke(); },
  block(c, x, y, T, lit) { c.strokeStyle = K.ink; c.lineWidth = 2.5; c.strokeRect(x - 36, y - 26, 72, 52); c.beginPath(); c.moveTo(x + 2, y - 26); c.lineTo(x + 2, y + 26); c.stroke();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { c.fillStyle = fg(.55); c.fillRect(x - 30 + i * 11, y - 19 + j * 11, 6, 6); }
    c.fillStyle = lit ? K.red : fg(.5); for (let j = 0; j < 3; j++) c.fillRect(x + 10, y - 16 + j * 13, 18 - (j % 2) * 6, 6); },
  chip(c, x, y, T, lit) { c.strokeStyle = K.ink; c.lineWidth = 2; c.beginPath(); for (let i = -2; i <= 2; i++) { const q = i * 11; c.moveTo(x + q, y - 36); c.lineTo(x + q, y - 28); c.moveTo(x + q, y + 28); c.lineTo(x + q, y + 36); c.moveTo(x - 36, y + q); c.lineTo(x - 28, y + q); c.moveTo(x + 28, y + q); c.lineTo(x + 36, y + q); } c.stroke();
    c.fillStyle = K.plate; c.fillRect(x - 28, y - 28, 56, 56); c.lineWidth = 3; c.strokeRect(x - 28, y - 28, 56, 56);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const on = lit && (Math.floor(T * 1.2) % 4) === i * 2 + j; c.fillStyle = on ? K.red : fg(.32); c.fillRect(x - 19 + i * 20, y - 19 + j * 20, 17, 17); } },
  machine(c, x, y, T, lit) { c.strokeStyle = K.ink; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 26, y - 14); c.lineTo(x + 26, y - 14); c.moveTo(x, y - 14); c.lineTo(x, y + 14); c.stroke();
    for (const [px, py] of [[x - 26, y - 14], [x + 26, y - 14]]) { c.fillStyle = K.plate; c.fillRect(px - 13, py - 13, 26, 26); c.strokeRect(px - 13, py - 13, 26, 26); }
    c.fillStyle = K.plate; c.fillRect(x - 24, y + 14, 48, 18); c.strokeRect(x - 24, y + 14, 48, 18); c.fillStyle = fg(.5); for (let i = 0; i < 5; i++) c.fillRect(x - 19 + i * 9, y + 20, 5, 6);
    if (lit) { const f = (T * .6) % 1, px = x - 26 + 52 * f; c.fillStyle = K.red; c.fillRect(px - 4, y - 18, 8, 8); } },
  mind(c, x, y, T, lit) { const L = [[-30, [-16, 16]], [0, [-24, 0, 24]], [30, [0]]], P2 = L.map(([dx, ys]) => ys.map(dy => [x + dx, y + dy]));
    c.strokeStyle = fg(.45); c.lineWidth = 1.8; c.beginPath(); for (let k = 0; k < 2; k++) for (const a of P2[k]) for (const b of P2[k + 1]) { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke();
    const hot = Math.floor(T * 1.5) % 6; P2.flat().forEach((p, i) => { const on = lit && i === hot; c.fillStyle = on ? K.red : K.plate; c.strokeStyle = on ? K.red : K.ink; c.lineWidth = 2.5; c.beginPath(); c.arc(p[0], p[1], 7.5, 0, 7); c.fill(); c.stroke(); }); }
};

/* a way into the stack from here is marked, so the stack opens as reached from the first page (src/v2/stack/card.js, #524) */
const fromHere = () => { try { sessionStorage.setItem('osl-stack-from', 'first'); } catch (e) { /* no storage */ } };
export const ISLAND = {
  frame: () => [w('pl.island'), w('isle.lit', { n: RUNGS.filter(mine).length, of: N })],
  paint(c, T) {
    /* the carry: each rung hands up to the one above, a mark climbing the gaps one rung at a time */
    const up = Math.floor(T * 1.4) % (N - 1);
    for (let i = 0; i < N - 1; i++) { const y = top(RUNGS[i]) - (G.p - H) / 2, on = i === up; c.strokeStyle = on ? K.red : fg(.4); c.lineWidth = on ? 3.5 : 2.5;
      c.beginPath(); c.moveTo(GX, y + 9); c.lineTo(GX, y - 9); c.moveTo(GX - 7, y - 2); c.lineTo(GX, y - 9); c.lineTo(GX + 7, y - 2); c.stroke(); }
    RUNGS.forEach(r => { const y = top(r), m = met(r), lit = mine(r), hv = hov === r;
      c.fillStyle = K.plate; c.fillRect(X0, y, X1 - X0, H);
      c.strokeStyle = hv ? K.go : m ? K.ink : fg(.38); c.lineWidth = hv ? 4.5 : m ? 3.5 : 2.5; c.setLineDash(m || hv ? [] : [10, 8]); c.strokeRect(X0, y, X1 - X0, H); c.setLineDash([]);
      if (lit) { c.fillStyle = K.red; c.fillRect(X0, y, 12, H); }
      c.save(); c.translate(GX, y + H / 2); c.scale(.92, .92); c.translate(-GX, -(y + H / 2)); DRAW[r](c, GX, y + H / 2, T, lit); c.restore(); c.globalAlpha = 1; }); },
  ui(host, pl) {
    const rows = RUNGS.map(r => { const a = h('a', 'sk-r' + (met(r) ? ' met' : '')); a.href = '#/stack/' + r; a.dataset.rung = r;
      a.innerHTML = '<span class="nm"><b>' + w('sk.' + r + '.t') + '</b><span class="tg mono"></span><small>' + w('sk.' + r + '.d') + '</small></span><i class="ar" aria-hidden="true">→</i>';
      a.onpointerenter = () => { hov = r; }; a.onpointerleave = () => { if (hov === r) hov = null; }; a.onfocus = a.onpointerenter; a.onblur = a.onpointerleave; host.appendChild(a); return a; });
    /* the way in, as the lab draws it everywhere; and quieter, the island and the Map */
    const go = h('a', 'goin'); go.href = '#/stack'; go.dataset.go = 'stack'; go.innerHTML = '<span class="wia" aria-hidden="true">↑</span><b>' + w('isle.go') + '</b>'; host.appendChild(go);
    host.addEventListener('click', e => { if (e.target.closest('a[href^="#/stack"]')) fromHere(); });
    /* hold means carry (#579): holding the picture carries the square into your stack; the way in plays the same carry */
    const hint = h('div', 'sk-hold mono', w('carry.hint')); host.appendChild(hint);
    bindHold(pl.el, () => carryIn(false), () => carryOff());
    go.addEventListener('click', e => { if (e.button || e.metaKey || e.ctrlKey) return; e.preventDefault(); carryIn(true); });
    const more = h('div', 'sk-more mono', '<a href="#/island">' + w('isle.walk') + '</a><a href="#/log">' + w('isle.map') + '</a>'); at(more, 50, 96); host.appendChild(more); let geo = '';
    const lay = () => { const k = innerWidth <= 760 ? 'p' : 'd'; if (k === geo) return; geo = k; G = GEO[k]; H = G.h; rows.forEach(a => at(a, X0 / 10, top(a.dataset.rung) / 10, (X1 - X0) / 10, H / 10)); at(go, 50, G.go); at(hint, 50, G.more + 3.8); at(more, 50, G.more); };
    pl.sync = () => { lay(); rows.forEach(a => { const r = a.dataset.rung, lit = mine(r); a.classList.toggle('lit', lit); put(a.querySelector('.tg'), met(r) ? '<i></i>' + w('sk.' + r + '.m') : ''); }); };
    onChange(() => out('island')); },
  /* what the card says: how many rungs are already the visitor's, and the question to take inside */
  out: () => w('sk.out', { n: RUNGS.filter(mine).length, of: N })
};

/* the foot of the page: the lab's footer as one line (src/v2/foot.js: the sources, Your log, the lab's home, how to
   join, the licence), since the picture is the camera here. It returns the page's last step, the way in: plain
   navigation to your stack */
export function landing(end, sources) {
  if (end) { const f = h('footer', '', footLine(true)); f.querySelector('[data-foot-src]').onclick = sources; end.appendChild(f); }
  return () => carryIn(true);
}

/* ---- the carry (#579, docs/ONE-WORLD.md §3 and §5): hold means carry. From the last block, holding the picture (or the
   way in, or the step on, which play it through) carries the square you held through fifty years into your stack. It
   rises from the chip's rung of the ladder, lies down as the chip's plate while the other six rungs unfold above and
   below it, in one camera, and the stack opens under it (the hold-stack route, src/engines/focus.js), told what it
   carries (?thing=square); the stack then settles it onto your chip's plate (src/v2/stack/view.js takeCarry). The square
   never leaves the screen and nothing is cut. Let go before it is down and it goes back. */
let CA = null;
const ease = x => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
function sqDraw(cv, n) { const c = cv.getContext('2d'), s = cv.width, k = s / 12; c.fillStyle = K.plate; c.fillRect(0, 0, s, s);
  c.strokeStyle = fg(.28); c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 12; i++) { c.moveTo(i * k, 0); c.lineTo(i * k, s); c.moveTo(0, i * k); c.lineTo(s, i * k); } c.stroke();
  /* fifty years of doubling inside it, as the die's plan: the sums, the memory, the control */
  c.strokeStyle = K.ink; c.lineWidth = s * .008; for (const [x, y, ww, hh] of [[1, 1, 6, 4], [1, 6, 6, 5], [8, 1, 3, 10]]) c.strokeRect(x * k, y * k, ww * k, hh * k);
  c.fillStyle = fg(.18); for (let i = 0; i < n; i++) c.fillRect((1 + i % 6) * k + 3, (6 + (i * 5 % 5)) * k + 3, k - 6, k - 6);
  c.fillStyle = K.red; c.fillRect(11 * k, 0, k, k); c.strokeStyle = K.ink; c.lineWidth = s * .018; c.strokeRect(0, 0, s, s); }
function mkCarry() {
  const ov = h('div', 'hcarry'), st = h('div', 'hc-st'); ov.id = 'hd-carry'; ov.setAttribute('aria-hidden', 'true'); ov.appendChild(h('div', 'hc-bg')); ov.appendChild(st);
  const ps = RUNGS.slice().reverse().map(r => { const e = h('div', 'hc-p' + (r === 'chip' ? ' ch' : ''), r === 'chip' ? '<canvas width="480" height="480"></canvas>' : '<span class="mono">' + w('sk.' + r + '.t') + '</span>'); e.dataset.rung = r; st.appendChild(e); return e; });
  sqDraw(ps.find(e => e.dataset.rung === 'chip').firstChild, 9);
  document.body.appendChild(ov);
  return { ov, st, ps, p: 0, on: false, auto: false, gone: false, raf: 0, t: 0, from: null };
}
function frame(now) { const C = CA; if (!C) return; const dt = Math.min(.05, (now - (C.t || now)) / 1000); C.t = now;
  C.p = clamp(C.p + (C.on || C.auto ? dt / (C.auto ? 1.5 : 1.7) : -dt * 1.6), 0, 1);
  const vw = innerWidth, vh = innerHeight, side = Math.min(vw * .62, vh * .36), f = C.from, e1 = ease(clamp(C.p / .4, 0, 1)), e2 = ease(clamp((C.p - .3) / .7, 0, 1));
  const s0 = f ? f.width : side * .2, x0 = f ? f.left + f.width / 2 : vw / 2, y0 = f ? f.top + f.height / 2 : vh / 2, sz = s0 + (side - s0) * e1;
  const x = x0 + (vw / 2 - x0) * e1, y = y0 + (vh * .56 - y0) * e1, gap = side * .34 * e2;
  C.st.style.transform = 'translate(' + x + 'px,' + y + 'px) rotateX(' + 62 * e2 + 'deg) rotateZ(' + -18 * e2 + 'deg)';
  C.st.style.setProperty('--sz', sz + 'px'); C.ov.style.setProperty('--k', Math.min(1, C.p * 1.6));
  const ci = C.ps.findIndex(e => e.dataset.rung === 'chip');
  C.ps.forEach((e, i) => { if (i !== ci) { e.style.transform = 'translateZ(' + (ci - i) * gap + 'px)'; e.style.opacity = e2; } });
  if (C.p >= 1 && !C.gone) { C.gone = true; C.ov.classList.add('down'); fromHere(); location.hash = carryTo();
    /* the stack takes it within a few seconds (it says where your chip's plate is); if it never does, it is put down here */
    C.tm = setTimeout(() => endCarry(), 8000); }
  if (C.p <= 0 && !C.on && !C.auto) { endCarry(); return; }
  if (!C.gone) C.raf = requestAnimationFrame(frame); }
/* where the carry lands: your chip's rung, the square in hand, and the question open on the page as you held (#616): the
   core question of a block whose card stands on the screen, read from the page itself (its link to the question's card,
   #/q/<id>), so the stack opens with that lens on (?q=) */
function qOpen() {
  for (const a of document.querySelectorAll('#hd-root .w-q a[href^="#/q/"]')) { const c = a.closest('.card') || a, r = c.getBoundingClientRect();
    if (r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && !c.closest('[inert]') && +getComputedStyle(c).opacity > 0.5) return a.getAttribute('href').slice(4); }
  return null;
}
const carryTo = () => { const q = qOpen(); return '#/stack/chip?thing=square' + (q ? '&q=' + encodeURIComponent(q) : ''); };
function endCarry() { const C = CA; if (!C) return; CA = null; cancelAnimationFrame(C.raf); clearTimeout(C.tm); C.ov.remove(); }
/* the stack has opened under the square and says where your chip's plate is: the square settles onto it and goes */
function landOn(C, P) { clearTimeout(C.tm); if (!P) { endCarry(); return; }
  const r = C.ps.find(e => e.dataset.rung === 'chip').getBoundingClientRect(), dx = P.x + (P.w + P.skew) / 2 - (r.left + r.width / 2), dy = P.y - P.d / 2 - (r.top + r.height / 2);
  C.ov.classList.add('land'); C.ov.style.setProperty('--dx', dx + 'px'); C.ov.style.setProperty('--dy', dy + 'px'); setTimeout(endCarry, 900); }
export function carryIn(auto) {
  if (still()) { fromHere(); location.hash = carryTo(); return; }
  if (CA && CA.gone) return;
  if (!CA) { CA = mkCarry(); const rw = document.querySelector('#hd-root .sk-r[data-rung=chip]'); C0(rw); CA.ov.addEventListener('land', e => landOn(CA, e.detail)); }
  CA.on = true; CA.auto = CA.auto || auto; cancelAnimationFrame(CA.raf); CA.t = 0; frame(performance.now()); /* laid out at once, so the square is never on the screen unsized */
}
/* where it rises from: the chip's rung on the ladder, its drawing at the left of the row */
function C0(rw) { if (!rw) return; const r = rw.getBoundingClientRect(); if (!r.width) return; const s = Math.min(r.height * .8, r.width * .2); CA.from = { left: r.left + r.height * .1, top: r.top + r.height * .1, width: s, height: s }; }
export function carryOff() { if (CA && !CA.auto && !CA.gone) CA.on = false; }

/* the field of every attempt at an architecture in one line, on the arrangements block (#480): how many of the recipes
   have been tried and how many beat today's computer somewhere, read from the community's ledger by the population
   engine (ctx.field in src/v2/hold.js). It comes with the shell's idle preload, never with the first page's own load */
export function fillField(sum) {
  if (!sum || !Number.isFinite(sum.tried)) return;
  /* it comes late: where it appears above what you are reading, the page keeps your place (nothing jumps) */
  const box = document.getElementById('home');
  document.querySelectorAll('#hd-root [data-field]').forEach(e => { const above = box && e.getBoundingClientRect().top < box.getBoundingClientRect().top, h0 = box ? box.scrollHeight : 0;
    e.innerHTML = w('field.line', { tried: sum.tried, of: sum.of, beat: sum.beat }) + ' ' + lab(w('field.go'), '#/stack/field'); e.hidden = false;
    if (above) box.scrollTop += box.scrollHeight - h0; });
}
