/* The first page's first moment (#685; option A of #660, the owner's choice on 1 December 2026, from the prototype
   branch claude/proto-landing-a): a drag down through scale, inside the square the page lands on, from a phone in the
   hand to the atoms a switch is built from, with a ruler beside it. Its one question (hd.first.a.q, one line for the
   owner to change) is answered by what the drag shows, never told. At the atoms the square pulls back by itself and
   dissolves into the landing, where that switch is one of 336 billion. Its first move is scale, the lab's dive axis;
   the fifty years after it are time, so it does not repeat them, and it hands over to the dive and your stack in the
   same language (down is in, a ruler of levels at the side).
   One flat, drafted picture in canvas, no words drawn in it: every label is HTML over it. The ruler names the levels
   and says no sizes (they would need a source each in src/data/facts.json). Fetched by src/v2/hold.js once the page
   has drawn (after the first paint, outside its budget), with its sheet src/styles/holdfirst.css.
   run({ root, done, still }) → { finish(), state(), set(t) }: done() once it has ended, skipped or finished. */
import { needStyles } from '../core/styles.js';
import { w, h, clamp, lerp, ss } from './holdkit.js';

/* six levels, from the phone to the atoms, and how much each is inside the one before (in steps of e: drawn sizes,
   for the picture only; no number is shown) */
const NAMES = ['phone', 'chip', 'block', 'cell', 'switch', 'atoms'], N = NAMES.length - 1, STEP = [0, 2.5, 2.5, 5.5, 4.4, 3.2];
const CUM = STEP.map((s, i) => STEP.slice(0, i + 1).reduce((a, b) => a + b, 0));
const camAt = t => { const i = clamp(Math.floor(t), 0, N - 1); return lerp(CUM[i], CUM[i + 1], clamp(t - i, 0, 1)); };

export function run({ root, done, still }) {
  const cs = getComputedStyle(root), col = n => cs.getPropertyValue(n).trim(), INK = col('--ink') || '#eef2f8', RED = col('--red') || '#e5401a', PLATE = col('--plate') || '#101a2d', GO = col('--go') || '#5aa9ff';
  needStyles('holdfirst');
  const el = h('div', 'hf', '<canvas></canvas><div class="hf-q"><h2 class="anton">' + w('first.a.q') + '</h2><p class="hf-hint">' + w('first.a.hint') + '</p></div><div class="hf-read"><b class="anton"></b><span aria-live="polite"></span></div>'
    + '<div class="hf-rule" role="slider" aria-label="' + w('first.a.rule') + '" aria-valuemin="0" aria-valuemax="' + N + '" tabindex="0"><div class="hf-ticks"></div><i class="hf-knob"></i></div>'
    + '<div class="hf-count"><p class="mono">' + w('first.a.of') + '</p></div>'
    + '<button type="button" class="hf-skip mono">' + w('first.skip') + ' →</button>');
  root.appendChild(el);
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), rule = el.querySelector('.hf-rule'), knob = el.querySelector('.hf-knob'), ticks = el.querySelector('.hf-ticks'), rb = el.querySelector('.hf-read b'), rs = el.querySelector('.hf-read span');
  NAMES.forEach((n, i) => { const b = h('button', 'hf-tick mono', '<i></i>' + w('first.a.' + n)); b.type = 'button'; b.style.setProperty('--i', i / N); b.onclick = () => { if (poke()) tgt = i; }; ticks.appendChild(b); });
  let t = 0, tgt = 0, user = 0, phase = 'dive', out = 0, P = { x: 0, y: 0, s: 400 }, last = performance.now(), raf = 0, dead = false, rest = 0, said = '';
  const dpr = Math.min(2, devicePixelRatio || 1);
  /* the square the page lands on: the picture lives in it, so that at the end it is the plate underneath */
  const plate = () => { const e = document.querySelector('.hold .dblk.cur .plate'), r = e && e.getBoundingClientRect(); return r && r.width > 40 && r.top >= 0 && r.bottom <= innerHeight + 2 ? r : null; };
  function size() { const W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; const r = plate();
    if (r) P = { x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.width, r: 1 }; else { const s = Math.min(W - 120, H - 190, 560); P = { x: W / 2, y: H * .56, s }; } }
  size(); addEventListener('resize', size);
  const place = () => el.style.setProperty('--pb', P.y + P.s / 2 + 'px');
  /* a seeded split of a square into blocks, as the chip's floor plan */
  const rn = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), BL = [];
  (function split(x, y, ww, hh, d) { if (d > 3 || (d > 1 && rn() < .3)) { BL.push([x, y, ww, hh, rn()]); return; } const a = .3 + rn() * .4; if (ww > hh) { split(x, y, ww * a, hh, d + 1); split(x + ww * a, y, ww * (1 - a), hh, d + 1); } else { split(x, y, ww, hh * a, d + 1); split(x, y + hh * a, ww, hh * (1 - a), d + 1); } })(-.5, -.5, 1, 1, 0);
  const line = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  /* each level drawn square, centred, side s; the next level sits in its middle */
  const draw = [
    /* a phone seen through: its body and screen, the board under the glass with its parts, the chip in the middle */
    s => { const ww = s * .5, hh = s * .96, r = s * .07; g.fillStyle = PLATE; g.beginPath(); g.roundRect(-ww / 2, -hh / 2, ww, hh, r); g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(1.5, s / 260); g.stroke();
      g.globalAlpha = .35; g.lineWidth = 1; g.beginPath(); g.roundRect(-ww * .44, -hh * .46, ww * .88, hh * .92, r * .7); g.stroke(); g.globalAlpha = .6; g.beginPath(); g.roundRect(-ww * .1, -hh * .44, ww * .2, hh * .025, hh * .012); g.stroke();
      g.globalAlpha = .45; g.setLineDash([5, 5]); g.strokeRect(-ww * .36, -hh * .2, ww * .72, hh * .4); g.setLineDash([]);
      g.globalAlpha = .3; g.fillStyle = INK; for (const [x, y, a, b] of [[-.3, -.15, .14, .07], [.16, -.15, .14, .1], [-.3, .08, .1, .1], [.2, .06, .1, .12], [-.06, -.17, .12, .05], [-.05, .13, .1, .05]]) g.fillRect(ww * x, hh * y, ww * a, hh * b);
      g.globalAlpha = .5; g.fillStyle = INK; g.fillRect(-ww * .34, hh * .26, ww * .68, hh * .14); g.globalAlpha = 1;
      const c = s * Math.exp(-STEP[1]) * 1.25; g.strokeStyle = RED; g.lineWidth = Math.max(1.5, s / 300); g.strokeRect(-c / 2, -c / 2, c, c); },
    s => { g.fillStyle = PLATE; g.fillRect(-s / 2, -s / 2, s, s); for (const [x, y, ww, hh, k] of BL) { g.globalAlpha = .1 + k * .2; g.fillStyle = GO; g.fillRect(x * s + 1, y * s + 1, ww * s - 2, hh * s - 2); } g.globalAlpha = .5; g.strokeStyle = INK; g.lineWidth = 1; for (const [x, y, ww, hh] of BL) g.strokeRect(x * s, y * s, ww * s, hh * s); g.globalAlpha = 1; },
    s => { g.fillStyle = PLATE; g.fillRect(-s / 2, -s / 2, s, s); g.strokeStyle = INK; g.globalAlpha = .4; g.lineWidth = 1; const n = 48; for (let i = 0; i <= n; i++) { line(-s / 2 + s * i / n, -s / 2, -s / 2 + s * i / n, s / 2); line(-s / 2, -s / 2 + s * i / n, s / 2, -s / 2 + s * i / n); } g.globalAlpha = .5; g.fillStyle = GO; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i * 7 + j * 3) % 5 < 2 && Math.abs(i - 24) + Math.abs(j - 24) > 1) g.fillRect(-s / 2 + s * (i + .3) / n, -s / 2 + s * (j + .3) / n, s / n * .4, s / n * .4); g.globalAlpha = 1; },
    s => { g.fillStyle = PLATE; g.fillRect(-s / 2, -s / 2, s, s); g.strokeStyle = INK; g.lineWidth = Math.max(1, s / 300); g.globalAlpha = .55; for (let i = -3; i <= 3; i++) line(i * s * .13, -s / 2, i * s * .13, s / 2); g.globalAlpha = .3; for (let j = -4; j <= 4; j++) line(-s / 2, j * s * .11, s / 2, j * s * .11); g.globalAlpha = .6; g.fillStyle = GO; for (const [x, y] of [[-.3, -.25], [.3, -.25], [-.3, .25], [.3, .25], [-.15, 0], [.15, 0]]) g.fillRect(x * s - s * .06, y * s - s * .1, s * .12, s * .2); g.globalAlpha = 1; },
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
    if (dead) return; if (!P.r) size(); place(); const dt = Math.min(.05, (now - last) / 1000), calm = !!(still && still()); last = now;
    if (phase === 'dive') {
      /* untouched, it leans in a little once, to show that it moves */
      if (!user && !calm) { rest += dt; const k = rest - 1.2; tgt = k > 0 && k < 3.2 ? .55 * Math.sin(k / 3.2 * Math.PI) : 0; }
      t = calm ? tgt : t + (tgt - t) * (1 - Math.exp(-dt * (user ? 9 : 4)));
      if (t > N - .06) { rest += dt; if (rest > .5) { phase = 'out'; out = 0; } } else if (user) rest = 0;
    } else if (phase === 'out') { out = calm ? 1 : Math.min(1, out + dt / 3); t = lerp(N, 1, ss(0, 1, out)); if (out >= 1) { phase = 'end'; el.classList.add('hf-end'); setTimeout(finish, calm ? 0 : 650); } }
    const i = clamp(Math.round(t), 0, N), say = t > N - .5 && phase === 'dive' ? w('first.a.atoms.s') : w('first.a.' + NAMES[i] + '.s');
    if (say !== said) { said = say; rs.innerHTML = say; rb.innerHTML = w('first.a.' + NAMES[i]); }
    el.dataset.at = i; el.dataset.k = phase === 'dive' ? (t > 3.6 ? 'found' : 'hint') : 'back'; knob.style.setProperty('--i', t / N); rule.setAttribute('aria-valuenow', t.toFixed(2)); rule.setAttribute('aria-valuetext', w('first.a.' + NAMES[i]));
    for (const [j, b] of [...ticks.children].entries()) b.classList.toggle('on', Math.abs(t - j) < .5);
    el.style.setProperty('--out', phase === 'dive' ? 0 : ss(.55, 1, out));
    paint(); raf = requestAnimationFrame(tick);
  }
  const finish = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('keydown', key, true); el.remove(); if (done) done(); };
  /* the input: drag the square, drag the ruler or tap one of its levels, scroll, the arrow keys */
  let drag = null;
  const poke = () => { user = 1; return phase === 'dive'; };
  cv.addEventListener('pointerdown', e => { if (!poke()) return; drag = { y: e.clientY, t: tgt }; cv.setPointerCapture(e.pointerId); el.classList.add('hf-drag'); });
  cv.addEventListener('pointermove', e => { if (drag) tgt = clamp(drag.t + (drag.y - e.clientY) / (P.s * .5) * 1.1, 0, N); });
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => { drag = null; el.classList.remove('hf-drag'); });
  el.addEventListener('wheel', e => { e.preventDefault(); if (poke()) tgt = clamp(tgt + e.deltaY / 700, 0, N); }, { passive: false });
  const ruleAt = e => { const r = ticks.getBoundingClientRect(), hz = innerWidth <= 760; tgt = clamp(hz ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height, 0, 1) * N; };
  rule.addEventListener('pointerdown', e => { if (!poke() || e.target.closest('.hf-tick')) return; rule.setPointerCapture(e.pointerId); rule._d = 1; ruleAt(e); });
  rule.addEventListener('pointermove', e => { if (rule._d) ruleAt(e); }); rule.addEventListener('pointerup', () => { rule._d = 0; });
  /* the keys: down (or Space) a level in, up a level out, Esc skips; the lab's bar keeps its own keys */
  const key = e => { if (e.target.closest && e.target.closest('.bar')) return;
    if (e.key === 'Escape') { finish(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (poke()) tgt = Math.min(N, Math.floor(tgt + 1e-3) + 1); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); if (poke()) tgt = Math.max(0, Math.ceil(tgt - 1e-3) - 1); } };
  addEventListener('keydown', key, true);
  el.querySelector('.hf-skip').onclick = finish;
  raf = requestAnimationFrame(tick);
  return { finish, state: () => ({ t, phase }), set: v => { user = 1; tgt = clamp(v, 0, N); } };
}
