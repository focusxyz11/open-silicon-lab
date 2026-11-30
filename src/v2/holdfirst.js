/* Prototype A for the first page's first moment (#660): "How small is one switch?" The visitor drags through scale,
   from a phone in the hand to the atoms a switch is built from, inside the same square the page lands on; at the
   bottom the square pulls back by itself and dissolves into the landing, where that switch is one of 336 billion.
   One flat, drafted picture in canvas (no words drawn in it: every label is HTML over it); behind ?first=a only. */
import { needStyles } from '../core/styles.js';
import { w, h, clamp, lerp, ss } from './holdkit.js';

/* six levels, from the phone to the atoms: the size of each (mm) and so how much one is inside the one before */
const SIZE = [150, 12, 1, 0.004, 0.00005, 0.000002], NAMES = ['phone', 'chip', 'block', 'cell', 'switch', 'atoms'], N = SIZE.length - 1;
const CUM = SIZE.map(s => Math.log(SIZE[0] / s));
const fmt = mm => { const [v, u] = mm >= 10 ? [mm / 10, 'cm'] : mm >= 1 ? [mm, 'mm'] : mm >= 1e-3 ? [mm * 1e3, 'µm'] : [mm * 1e6, 'nm']; return (v >= 10 ? Math.round(v) : +v.toPrecision(2)) + ' ' + u; };
const sizeAt = t => { const i = clamp(Math.floor(t), 0, N - 1), f = clamp(t - i, 0, 1); return Math.exp(lerp(Math.log(SIZE[i]), Math.log(SIZE[i + 1]), f)); };
const camAt = t => { const i = clamp(Math.floor(t), 0, N - 1); return lerp(CUM[i], CUM[i + 1], clamp(t - i, 0, 1)); };

export function run({ root, done }) {
  const cs = getComputedStyle(root), col = n => cs.getPropertyValue(n).trim(), INK = col('--ink') || '#eef2f8', RED = col('--red') || '#e5401a', PLATE = col('--plate') || '#101a2d', GO = col('--go') || '#5aa9ff';
  needStyles('holdfirst');
  const el = h('div', 'hf hf-a', '<canvas></canvas><div class="hf-q"><h2 class="anton">' + w('first.a.q') + '</h2><p class="hf-hint">' + w('first.a.hint') + '</p></div><div class="hf-read mono"><b></b><span></span></div>'
    + '<div class="hf-rule" role="slider" aria-label="' + w('first.a.rule') + '" aria-valuemin="0" aria-valuemax="' + N + '" tabindex="0"><div class="hf-ticks"></div><i class="hf-knob"></i></div>'
    + '<div class="hf-count"><p class="mono">' + w('first.a.of') + '</p></div>'
    + '<button type="button" class="hf-skip mono">' + w('first.skip') + ' →</button>');
  root.appendChild(el);
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), rule = el.querySelector('.hf-rule'), knob = el.querySelector('.hf-knob'), ticks = el.querySelector('.hf-ticks'), rb = el.querySelector('.hf-read b'), rs = el.querySelector('.hf-read span');
  NAMES.forEach((n, i) => { const b = h('button', 'hf-tick mono', '<i></i>' + w('first.a.' + n)); b.type = 'button'; b.style.setProperty('--i', i / N); b.onclick = () => (tgt = i); ticks.appendChild(b); });
  let t = 0, tgt = 0, user = 0, phase = 'dive', out = 0, P = { x: 0, y: 0, s: 400 }, last = performance.now(), raf = 0, dead = false, dpr = Math.min(2, devicePixelRatio || 1), rest = 0;
  /* the square the page lands on: the picture always lives in it, so that at the end it is the plate underneath */
  const plate = () => { const e = document.querySelector('.hold .dblk.cur .plate'), r = e && e.getBoundingClientRect(); return r && r.width > 40 && r.top >= 0 && r.bottom <= innerHeight + 2 ? r : null; };
  function size() { const W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; const r = plate();
    if (r) P = { x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.width, r: 1 }; else { const s = Math.min(W - 120, H - 190, 560); P = { x: W > 760 ? W * .5 : W / 2 - 14, y: H * .56, s }; } }
  size(); addEventListener('resize', size);
  const place = () => el.style.setProperty('--pb', P.y + P.s / 2 + 'px');
  /* a seeded split of a square into blocks, as the chip's floor plan */
  const rn = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), BL = [];
  (function split(x, y, ww, hh, d) { if (d > 3 || (d > 1 && rn() < .3)) { BL.push([x, y, ww, hh, rn()]); return; } if (ww > hh) { const a = .3 + rn() * .4; split(x, y, ww * a, hh, d + 1); split(x + ww * a, y, ww * (1 - a), hh, d + 1); } else { const a = .3 + rn() * .4; split(x, y, ww, hh * a, d + 1); split(x, y + hh * a, ww, hh * (1 - a), d + 1); } })(-.5, -.5, 1, 1, 0);
  const line = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  /* each level drawn square, centred, side s; the next level sits in its middle */
  const draw = [
    s => { const ww = s * .48, r = s * .06; g.fillStyle = PLATE; g.beginPath(); g.roundRect(-ww / 2, -s / 2, ww, s, r); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.globalAlpha = .9; g.stroke(); g.globalAlpha = .28; g.lineWidth = 1.2; g.setLineDash([6, 6]); g.strokeRect(-ww * .4, -s * .1, ww * .8, s * .34); g.strokeRect(-ww * .4, -s * .4, ww * .8, s * .26); g.setLineDash([]); g.beginPath(); g.roundRect(-ww * .42, -s * .46, ww * .84, s * .92, r * .6); g.stroke(); g.globalAlpha = 1; },
    s => { g.fillStyle = PLATE; g.fillRect(-s / 2, -s / 2, s, s); for (const [x, y, ww, hh, k] of BL) { g.globalAlpha = .1 + k * .2; g.fillStyle = GO; g.fillRect(x * s + 1, y * s + 1, ww * s - 2, hh * s - 2); } g.globalAlpha = .5; g.strokeStyle = INK; g.lineWidth = 1; for (const [x, y, ww, hh] of BL) g.strokeRect(x * s, y * s, ww * s, hh * s); g.globalAlpha = 1; },
    s => { g.fillStyle = PLATE; g.fillRect(-s / 2, -s / 2, s, s); g.strokeStyle = INK; g.globalAlpha = .4; g.lineWidth = 1; const n = 48; for (let i = 0; i <= n; i++) { line(-s / 2 + s * i / n, -s / 2, -s / 2 + s * i / n, s / 2); line(-s / 2, -s / 2 + s * i / n, s / 2, -s / 2 + s * i / n); } g.globalAlpha = .5; g.fillStyle = GO; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i * 7 + j * 3) % 5 < 2 && Math.abs(i - 24) + Math.abs(j - 24) > 1) g.fillRect(-s / 2 + s * (i + .3) / n, -s / 2 + s * (j + .3) / n, s / n * .4, s / n * .4); g.globalAlpha = 1; },
    s => { g.fillStyle = PLATE; g.fillRect(-s / 2, -s / 2, s, s); g.strokeStyle = INK; g.lineWidth = Math.max(1, s / 300); g.globalAlpha = .55; for (let i = -3; i <= 3; i++) { line(i * s * .13, -s / 2, i * s * .13, s / 2); } g.globalAlpha = .3; for (let j = -4; j <= 4; j++) line(-s / 2, j * s * .11, s / 2, j * s * .11); g.globalAlpha = .6; g.fillStyle = GO; for (const [x, y] of [[-.3, -.25], [.3, -.25], [-.3, .25], [.3, .25], [-.15, 0], [.15, 0]]) g.fillRect(x * s - s * .06, y * s - s * .1, s * .12, s * .2); g.globalAlpha = 1; },
    s => { g.fillStyle = PLATE; g.fillRect(-s / 2, -s / 2, s, s); g.fillStyle = INK; g.globalAlpha = .3; g.fillRect(-s / 2, -s * .26, s * .36, s * .52); g.fillRect(s * .14, -s * .26, s * .36, s * .52); g.globalAlpha = .75; g.fillStyle = RED; g.fillRect(-s * .08, -s * .4, s * .16, s * .8); g.globalAlpha = 1; g.strokeStyle = INK; g.lineWidth = Math.max(1, s / 200); g.strokeRect(-s / 2, -s * .26, s * .36, s * .52); g.strokeRect(s * .14, -s * .26, s * .36, s * .52); g.strokeStyle = RED; g.strokeRect(-s * .08, -s * .4, s * .16, s * .8); },
    s => { g.fillStyle = PLATE; g.fillRect(-s / 2, -s / 2, s, s); const n = 9, d = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -s / 2 + d * (i + .5), y = -s / 2 + d * (j + .5), c = i === 4 && j === 4; g.beginPath(); g.arc(x, y, d * .3, 0, 7); g.fillStyle = c ? RED : INK; g.globalAlpha = c ? .95 : .55; g.fill(); } g.globalAlpha = 1; }
  ];
  function paint() {
    const W = innerWidth, H = innerHeight; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    g.save(); g.beginPath(); g.rect(P.x - P.s / 2, P.y - P.s / 2, P.s, P.s); g.clip(); g.translate(P.x, P.y); g.fillStyle = PLATE; g.fillRect(-P.s, -P.s, P.s * 2, P.s * 2);
    const cam = camAt(t);
    for (let i = 0; i <= N; i++) { const s = P.s * Math.exp(cam - CUM[i]); if (s < 3 || s > P.s * 400) continue; g.save(); draw[i](s); g.restore(); }
    g.restore(); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(P.x - P.s / 2, P.y - P.s / 2, P.s, P.s);
    /* four crop marks on the square, a viewfinder: the thing in the middle is the one to find */
    const a = P.s / 2 + 10, m = 12; g.strokeStyle = RED; g.lineWidth = 2; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { line(P.x + sx * a, P.y + sy * a, P.x + sx * (a - m), P.y + sy * a); line(P.x + sx * a, P.y + sy * a, P.x + sx * a, P.y + sy * (a - m)); }
  }
  function tick(now) {
    if (dead) return; if (!P.r) size(); place(); const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (phase === 'dive') {
      if (!user) { rest += dt; const k = rest - 1.2; tgt = k > 0 && k < 3.2 ? .55 * Math.sin(k / 3.2 * Math.PI) : 0; }
      t += (tgt - t) * (1 - Math.exp(-dt * (user ? 9 : 4)));
      if (t > N - .06) { rest += dt; if (rest > .5) phase = 'out'; } else if (user) rest = 0;
      if (phase === 'out') out = 0;
    } else if (phase === 'out') { out = Math.min(1, out + dt / 3); t = lerp(N, 1, ss(0, 1, out)); if (out >= 1) { phase = 'end'; el.classList.add('hf-end'); setTimeout(finish, 650); } }
    const i = clamp(Math.round(t), 0, N), sz = sizeAt(t);
    rb.textContent = fmt(sz); const k = phase === 'dive' ? (t > 3.6 ? 'found' : 'hint') : 'back'; rs.textContent = t > N - .5 && phase === 'dive' ? w('first.a.atoms.s') : w('first.a.' + NAMES[i] + '.s');
    el.dataset.at = i; el.dataset.k = k; knob.style.setProperty('--i', t / N); rule.setAttribute('aria-valuenow', t.toFixed(2));
    for (const [j, b] of [...ticks.children].entries()) b.classList.toggle('on', Math.abs(t - j) < .5);
    el.style.setProperty('--out', phase === 'out' || phase === 'end' ? ss(.55, 1, out) : 0);
    paint(); raf = requestAnimationFrame(tick);
  }
  const finish = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('keydown', key, true); el.remove(); done && done(); };
  /* the input: drag the square, drag the ruler, scroll, the arrow keys */
  let drag = null;
  const poke = () => { user = 1; if (phase !== 'dive') return false; return true; };
  cv.addEventListener('pointerdown', e => { if (!poke()) return; drag = { y: e.clientY, t: tgt }; cv.setPointerCapture(e.pointerId); el.classList.add('hf-drag'); });
  cv.addEventListener('pointermove', e => { if (drag) tgt = clamp(drag.t + (drag.y - e.clientY) / (P.s * .5) * 1.1, 0, N); });
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => { drag = null; el.classList.remove('hf-drag'); });
  el.addEventListener('wheel', e => { e.preventDefault(); if (poke()) tgt = clamp(tgt + e.deltaY / 700, 0, N); }, { passive: false });
  const ruleAt = e => { const r = ticks.getBoundingClientRect(), hz = innerWidth <= 760; tgt = clamp(hz ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height, 0, 1) * N; };
  rule.addEventListener('pointerdown', e => { if (!poke() || e.target.closest('.hf-tick')) return; rule.setPointerCapture(e.pointerId); rule._d = 1; ruleAt(e); });
  rule.addEventListener('pointermove', e => { if (rule._d) ruleAt(e); }); rule.addEventListener('pointerup', () => { rule._d = 0; });
  const key = e => { if (e.key === ' ' || e.key === 'Enter' || /^Arrow/.test(e.key)) { e.stopPropagation(); if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === ' ') { if (poke()) tgt = Math.min(N, Math.floor(tgt + 1e-3) + 1); } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { if (poke()) tgt = Math.max(0, Math.ceil(tgt - 1e-3) - 1); } if (e.key !== 'Enter' || e.target === el.querySelector('.hf-skip')) return; e.preventDefault(); } else if (e.key === 'Escape') finish(); };
  addEventListener('keydown', key, true);
  el.querySelector('.hf-skip').onclick = finish;
  raf = requestAnimationFrame(tick);
  return { finish, state: () => ({ t, phase, kind: 'a' }), set: v => { user = 1; tgt = v; } };
}
