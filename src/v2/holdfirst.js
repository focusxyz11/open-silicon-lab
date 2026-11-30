/* Prototype C for the first page's first moment (#660): a bet. "How many switches fit on one chip, today?" The visitor
   drags a log ruler (a thousand to a quadrillion) and watches their own square grow, area for count, against a dashed
   frame, the square the page lands on; locking the bet fills the frame with the real chip and says how many doublings
   the bet was off by (the page's own unit). The wall's number is the answer and the landing is the frame itself.
   One picture in canvas, every word HTML over it; behind ?first=c only. */
import { needStyles } from '../core/styles.js';
import { w, h, clamp, lerp, ss, sig } from './holdkit.js';
import { DWALL } from '../data/hold.js';

const LO = Math.log10(1e3), HI = Math.log10(1e15), TRUTH = 336e9, TICKS = [3, 6, 9, 12, 15];

export function run({ root, done }) {
  const cs = getComputedStyle(root), col = n => cs.getPropertyValue(n).trim(), INK = col('--ink') || '#eef2f8', RED = col('--red') || '#e5401a', PLATE = col('--plate') || '#101a2d', GO = col('--go') || '#5aa9ff';
  needStyles('holdfirst');
  const el = h('div', 'hf hf-c', '<canvas></canvas><div class="hf-q"><h2 class="anton">' + w('first.c.q') + '</h2><p class="hf-hint">' + w('first.c.hint') + '</p></div>'
    + '<div class="hf-bet"><p class="mono">' + w('first.c.bet') + '</p><b class="anton"></b><button type="button" class="hf-lock mono">' + w('first.c.lock') + '</button><p class="hf-res"></p></div>'
    + '<div class="hf-rule" role="slider" tabindex="0" aria-label="' + w('first.c.bet') + '"><div class="hf-ticks"></div><i class="hf-knob"></i><i class="hf-mark"></i></div>'
    + '<button type="button" class="hf-go mono">' + w('first.c.go') + ' →</button><button type="button" class="hf-skip mono">' + w('first.skip') + ' →</button>');
  root.appendChild(el);
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), rule = el.querySelector('.hf-rule'), ticks = el.querySelector('.hf-ticks'), knob = el.querySelector('.hf-knob'), mark = el.querySelector('.hf-mark'), num = el.querySelector('.hf-bet b'), res = el.querySelector('.hf-res'), lock = el.querySelector('.hf-lock'), go = el.querySelector('.hf-go');
  TICKS.forEach(k => { const b = h('span', 'hf-tick mono', '<i></i>' + sig(10 ** k, 1)); b.style.setProperty('--i', (k - LO) / (HI - LO)); ticks.appendChild(b); });
  let x = .5, shown = x, locked = 0, reveal = 0, user = 0, P = { x: 0, y: 0, s: 400 }, last = performance.now(), raf = 0, dead = false, dpr = Math.min(2, devicePixelRatio || 1), clock = 0;
  const guess = () => 10 ** lerp(LO, HI, x), tx = (Math.log10(TRUTH) - LO) / (HI - LO);
  const plate = () => { const e = document.querySelector('.hold .dblk.cur .plate'), r = e && e.getBoundingClientRect(); return r && r.width > 40 && r.top >= 0 && r.bottom <= innerHeight + 2 ? r : null; };
  function size() { const W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; const r = plate();
    if (r) P = { x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.width, r: 1 }; else { const s = Math.min(W - 120, H - 190, 560); P = { x: W > 760 ? W * .5 : W / 2, y: H * .5, s }; } el.style.setProperty('--pb', P.y + P.s / 2 + 'px'); el.style.setProperty('--pl', P.x - P.s / 2 + 'px'); el.style.setProperty('--ps', P.s + 'px'); }
  size(); addEventListener('resize', size);
  const rn = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), BL = [];
  (function split(x0, y0, ww, hh, d) { if (d > 3 || (d > 1 && rn() < .3)) { BL.push([x0, y0, ww, hh, rn()]); return; } if (ww > hh) { const a = .3 + rn() * .4; split(x0, y0, ww * a, hh, d + 1); split(x0 + ww * a, y0, ww * (1 - a), hh, d + 1); } else { const a = .3 + rn() * .4; split(x0, y0, ww, hh * a, d + 1); split(x0, y0 + hh * a, ww, hh * (1 - a), d + 1); } })(0, 0, 1, 1, 0);
  const chip = (x0, y0, s, a) => { g.fillStyle = PLATE; g.globalAlpha = a; g.fillRect(x0, y0, s, s); for (const [bx, by, bw, bh, k] of BL) { g.globalAlpha = a * (.1 + k * .24); g.fillStyle = GO; g.fillRect(x0 + bx * s, y0 + by * s, bw * s, bh * s); g.globalAlpha = a * .5; g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(x0 + bx * s, y0 + by * s, bw * s, bh * s); } g.globalAlpha = 1; };
  function paint() {
    const W = innerWidth, H = innerHeight; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const x0 = P.x - P.s / 2, y0 = P.y - P.s / 2, r = ss(0, 1, reveal);
    /* the frame: the square of the real chip, empty until the bet is locked, then filled */
    g.strokeStyle = INK; g.lineWidth = 1.5; g.setLineDash(r < 1 ? [7, 7] : []); g.globalAlpha = .5 + .5 * r; g.strokeRect(x0, y0, P.s, P.s); g.setLineDash([]); g.globalAlpha = 1;
    if (r > 0) { g.save(); g.beginPath(); g.rect(x0, y0, P.s, P.s); g.clip(); const c = lerp(.5, 0, r); chip(x0 + P.s * c * (1 - r) * 0, y0, P.s, r); g.restore(); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(x0, y0, P.s, P.s); }
    /* your square: its area is your count, against the frame's, which is the truth */
    const gs = P.s * Math.sqrt(10 ** lerp(LO, HI, shown) / TRUTH), gx = P.x - gs / 2, gy = P.y - gs / 2;
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    if (gs < 3) { g.fillStyle = RED; g.beginPath(); g.arc(P.x, P.y, 3 + (Math.sin(clock * 4) + 1), 0, 7); g.fill(); }
    else { g.globalAlpha = (gs > P.s ? .1 : .3) * (1 - r * .6); g.fillStyle = RED; g.fillRect(gx, gy, gs, gs); g.globalAlpha = 1; g.strokeStyle = RED; g.lineWidth = 2.5; g.strokeRect(gx, gy, gs, gs); if (gs < P.s * .9) { /* dots, one per ten thousand of what you said, while they can be told apart */ } }
    g.restore();
    /* four crop marks at the frame, as the other options */
    const a = P.s / 2 + 10, m = 12; g.strokeStyle = RED; g.lineWidth = 2; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(P.x + sx * a, P.y + sy * a); g.lineTo(P.x + sx * (a - m), P.y + sy * a); g.moveTo(P.x + sx * a, P.y + sy * a); g.lineTo(P.x + sx * a, P.y + sy * (a - m)); g.stroke(); }
  }
  const doubl = () => Math.abs(Math.log2(guess() / TRUTH));
  function tick(now) {
    if (dead) return; if (!P.r) size(); const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
    if (!user) { const k = clock - 1; if (k > 0 && k < 2.6) x = .5 + .09 * Math.sin(k / 2.6 * Math.PI * 2); else if (k >= 2.6) x = .5; }
    shown += (x - shown) * (1 - Math.exp(-dt * 12)); if (locked) reveal = Math.min(1, reveal + dt / 1.4);
    num.textContent = sig(guess(), 2); knob.style.setProperty('--i', x); mark.style.setProperty('--i', tx); el.classList.toggle('hf-locked', !!locked); mark.style.opacity = reveal;
    if (locked) { const n = Math.round(doubl()); res.innerHTML = reveal > .7 ? w(n <= 1 ? 'first.c.close' : 'first.c.off', { n, you: sig(guess(), 2), real: sig(TRUTH, 3) }) + '<br><span>' + w('first.c.then', { k: Math.round(DWALL - Math.log2(2300)) }) + '</span>' : ''; go.classList.toggle('on', reveal > .9); }
    paint(); raf = requestAnimationFrame(tick);
  }
  const finish = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('keydown', key, true); el.remove(); done && done(); };
  const lockIt = () => { if (locked) return; user = 1; locked = 1; };
  const out = () => { el.classList.add('hf-end'); setTimeout(finish, 700); };
  const ruleAt = e => { const r = ticks.getBoundingClientRect(), hz = innerWidth <= 760 || 1; x = clamp(hz ? (e.clientX - r.left) / r.width : 0, 0, 1); };
  rule.addEventListener('pointerdown', e => { if (locked) return; user = 1; rule.setPointerCapture(e.pointerId); rule._d = 1; ruleAt(e); });
  rule.addEventListener('pointermove', e => { if (rule._d && !locked) ruleAt(e); }); rule.addEventListener('pointerup', () => { rule._d = 0; });
  cv.addEventListener('pointerdown', e => { if (locked) return; user = 1; cv._d = { y: e.clientY, x: x }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (cv._d && !locked) x = clamp(cv._d.x + (cv._d.y - e.clientY) / 500, 0, 1); }); cv.addEventListener('pointerup', () => { cv._d = 0; });
  el.addEventListener('wheel', e => { e.preventDefault(); if (!locked) { user = 1; x = clamp(x - e.deltaY / 1500, 0, 1); } }, { passive: false });
  const key = e => { if (/^Arrow/.test(e.key) || e.key === ' ' || e.key === 'Enter') { e.stopPropagation(); if (e.target.closest && e.target.closest('button')) return; e.preventDefault(); if (e.key === 'Enter' || e.key === ' ') { if (locked && reveal > .9) out(); else lockIt(); } else if (!locked) { user = 1; x = clamp(x + (e.key === 'ArrowRight' || e.key === 'ArrowUp' ? .02 : -.02), 0, 1); } } else if (e.key === 'Escape') finish(); };
  addEventListener('keydown', key, true);
  lock.onclick = lockIt; go.onclick = out; el.querySelector('.hf-skip').onclick = finish;
  raf = requestAnimationFrame(tick);
  return { finish, state: () => ({ x, locked, reveal, kind: 'c' }), set: v => { user = 1; x = v; }, lock: lockIt, go: out };
}
