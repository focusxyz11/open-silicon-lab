/* Prototype B for the first page's first moment (#660): "Why does a phone slow down when it gets hot?" A phone lies
   on the page. The visitor opens it (a tap, or drag it up), and the layers lift apart; then a thermal lens follows the
   pointer over the board, and the visitor finds what is running hot. Found, that chip rises out of the phone and
   becomes the square the page lands on. One drafted picture in canvas, tilted like a plan seen from above, no words
   drawn in it (the one tag is HTML over a projected point); behind ?first=b only. */
import { needStyles } from '../core/styles.js';
import { w, h, clamp, lerp, ss } from './holdkit.js';

/* the parts of the board, in the phone's own units (its height is 1, its width .5), and how hot each runs */
const PARTS = [{ id: 'soc', x: 0, y: -.2, w: .15, h: .15, heat: 1 }, { id: 'mem', x: -.14, y: -.34, w: .1, h: .07, heat: .36 }, { id: 'radio', x: .13, y: -.31, w: .09, h: .09, heat: .5 },
  { id: 'pwr', x: .12, y: -.08, w: .08, h: .06, heat: .55 }, { id: 'cam', x: -.12, y: -.07, w: .07, h: .07, heat: .16 }], SOC = PARTS[0], DIE = .085;

export function run({ root, done }) {
  const cs = getComputedStyle(root), col = n => cs.getPropertyValue(n).trim(), INK = col('--ink') || '#eef2f8', RED = col('--red') || '#e5401a', PLATE = col('--plate') || '#101a2d', GO = col('--go') || '#5aa9ff';
  const rgb = hex => { const m = /^#?(\w\w)(\w\w)(\w\w)$/.exec(hex); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [229, 64, 26]; }, RR = rgb(RED);
  needStyles('holdfirst');
  const el = h('div', 'hf hf-b', '<canvas></canvas><div class="hf-q"><h2 class="anton">' + w('first.b.q') + '</h2><p class="hf-hint"></p></div><div class="hf-tag mono">' + w('first.b.tag') + '</div>'
    + '<button type="button" class="hf-skip mono">' + w('first.skip') + ' →</button>');
  root.appendChild(el);
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), hint = el.querySelector('.hf-hint'), tag = el.querySelector('.hf-tag');
  let open = 0, openT = 0, found = 0, rise = 0, phase = 'closed', ptr = null, user = 0, last = performance.now(), raf = 0, dead = false, clock = 0, P = { x: 0, y: 0, s: 400 }, dpr = Math.min(2, devicePixelRatio || 1), lens = { x: 0, y: 0 }, drag = null, SC = 1, mat = null;
  const plate = () => { const e = document.querySelector('.hold .dblk.cur .plate'), r = e && e.getBoundingClientRect(); return r && r.width > 40 && r.top >= 0 && r.bottom <= innerHeight + 2 ? r : null; };
  function size() { const W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; const r = plate();
    if (r) P = { x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.width, r: 1 }; else { const s = Math.min(W - 120, H - 190, 560); P = { x: W > 760 ? W * .5 : W / 2, y: H * .56, s }; } SC = P.s * (innerWidth > 760 ? 1.12 : .98); }
  size(); addEventListener('resize', size);
  const rn = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), BL = [];
  (function split(x, y, ww, hh, d) { if (d > 3 || (d > 1 && rn() < .3)) { BL.push([x, y, ww, hh, rn()]); return; } if (ww > hh) { const a = .3 + rn() * .4; split(x, y, ww * a, hh, d + 1); split(x + ww * a, y, ww * (1 - a), hh, d + 1); } else { const a = .3 + rn() * .4; split(x, y, ww, hh * a, d + 1); split(x, y + hh * a, ww, hh * (1 - a), d + 1); } })(-.5, -.5, 1, 1, 0);
  const rr = (x, y, ww, hh, r) => { g.beginPath(); g.roundRect(x, y, ww, hh, r); };
  const die = (cx, cy, s) => { g.fillStyle = PLATE; g.fillRect(cx - s / 2, cy - s / 2, s, s); for (const [x, y, ww, hh, k] of BL) { g.globalAlpha *= 1; const a = g.globalAlpha; g.globalAlpha = a * (.12 + k * .26); g.fillStyle = GO; g.fillRect(cx + x * s, cy + y * s, ww * s, hh * s); g.globalAlpha = a * .55; g.strokeStyle = INK; g.lineWidth = s / 260; g.strokeRect(cx + x * s, cy + y * s, ww * s, hh * s); g.globalAlpha = a; } g.strokeStyle = INK; g.lineWidth = s / 120; g.strokeRect(cx - s / 2, cy - s / 2, s, s); };
  const T = (flat, f) => { /* the plane: seen from above and a little aside, flattening as the chip is brought to the front */
    const c = { x: lerp(0, SOC.x, f), y: lerp(-.02, SOC.y, f) }, z = lerp(1, P.s / (DIE * SC), f) * SC; g.translate(P.x, P.y); g.transform(1, 0, lerp(-.34, 0, flat), lerp(.52, 1, flat), 0, 0); g.scale(z, z); g.translate(-c.x, -c.y); return z; };
  function layer(i, k, alpha, fn) { const up = k * i * .075 * (1 - rise); g.save(); g.globalAlpha = alpha; g.translate(0, -up); fn(); g.restore(); }
  const phoneShape = () => rr(-.25, -.5, .5, 1, .045);
  function paint() {
    const W = innerWidth, H = innerHeight; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const flat = ss(0, 1, rise), f = ss(0, 1, rise), k = ss(0, 1, open);
    g.save(); const z = T(flat, f); const lw = 1.6 / z; g.lineWidth = lw; g.strokeStyle = INK;
    const fade = 1 - ss(.1, .7, rise); mat = g.getTransform();
    /* back, battery, board, glass: bottom to top */
    layer(0, k, fade, () => { phoneShape(); g.fillStyle = PLATE; g.fill(); g.globalAlpha *= .8; g.stroke(); });
    layer(1, k, fade, () => { g.fillStyle = PLATE; rr(-.2, .02, .4, .44, .02); g.fill(); g.stroke(); g.globalAlpha *= .4; g.fillStyle = GO; for (let r = 0; r < 4; r++) g.fillRect(-.17, .05 + r * .1, .34, .075); });
    layer(2, k, 1, () => { const a = fade; g.globalAlpha = a; g.fillStyle = PLATE; rr(-.22, -.47, .44, .47, .02); g.fill(); g.stroke(); g.globalAlpha = a * .35; g.lineWidth = lw * .8; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-.2, -.44 + i * .05); g.lineTo(-.2 + .1 + (i % 3) * .06, -.44 + i * .05); g.lineTo(.2, -.4 + i * .047); g.stroke(); } g.lineWidth = lw;
      for (const p of PARTS) { if (p === SOC) continue; g.globalAlpha = a; g.fillStyle = PLATE; g.fillRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h); g.strokeRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h); g.globalAlpha = a * .5; g.fillStyle = INK; g.fillRect(p.x - p.w * .3, p.y - p.h * .3, p.w * .6, p.h * .6); }
      g.globalAlpha = 1; g.fillStyle = PLATE; g.fillRect(SOC.x - SOC.w / 2, SOC.y - SOC.h / 2, SOC.w, SOC.h); g.strokeRect(SOC.x - SOC.w / 2, SOC.y - SOC.h / 2, SOC.w, SOC.h); die(SOC.x, SOC.y, DIE); });
    layer(3, k, fade * lerp(1, .55, k), () => { phoneShape(); g.fillStyle = PLATE; g.globalAlpha *= lerp(.96, .12, k); g.fill(); g.globalAlpha = fade * lerp(1, .6, k); g.lineWidth = lw * 1.4; g.stroke(); const ga = fade * (1 - k);
      if (ga > .01) { g.globalAlpha = ga * .22; g.fillStyle = INK; rr(-.225, -.475, .45, .95, .03); g.fill(); g.globalAlpha = ga * .5; g.fillStyle = GO; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { rr(-.17 + c * .12, -.36 + r * .12, .08, .08, .02); g.fill(); } g.globalAlpha = ga * .12; g.fillStyle = INK; g.beginPath(); g.moveTo(-.25, -.5); g.lineTo(.0, -.5); g.lineTo(-.25, .3); g.fill(); } });
    g.restore();
    const m = g.getTransform(); void m;
    /* the thermal lens: heat of the parts seen through a circle that follows the pointer */
    const lensOn = open > .96 && !rise ? 1 : 0, lr = Math.max(64, P.s * .15);
    if (lensOn) { const lift = .075 * 2 * k; g.save(); g.beginPath(); g.arc(lens.x, lens.y, lr, 0, 7); g.clip(); g.fillStyle = PLATE; g.globalAlpha = .55; g.fillRect(lens.x - lr, lens.y - lr, lr * 2, lr * 2); g.globalAlpha = 1;
      g.save(); T(0, 0); g.translate(0, -lift); for (const p of PARTS) { const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(p.w, p.h) * (.6 + p.heat * .9)); gr.addColorStop(0, 'rgba(' + RR + ',' + (.25 + p.heat * .7) + ')'); gr.addColorStop(1, 'rgba(' + RR + ',0)'); g.fillStyle = gr; g.fillRect(p.x - .3, p.y - .3, .6, .6); } g.restore(); g.restore();
      g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.arc(lens.x, lens.y, lr, 0, 7); g.stroke(); g.globalAlpha = .5; g.beginPath(); g.moveTo(lens.x - lr - 8, lens.y); g.lineTo(lens.x - lr + 12, lens.y); g.moveTo(lens.x + lr - 12, lens.y); g.lineTo(lens.x + lr + 8, lens.y); g.moveTo(lens.x, lens.y - lr - 8); g.lineTo(lens.x, lens.y - lr + 12); g.moveTo(lens.x, lens.y + lr - 12); g.lineTo(lens.x, lens.y + lr + 8); g.stroke(); g.globalAlpha = 1; }
    /* the found chip: a red frame that breathes, then holds */
    if (found > 0 && !rise) { g.save(); const z2 = T(0, 0); g.translate(0, -.075 * 2 * k); g.strokeStyle = RED; g.lineWidth = 2.5 / z2; g.globalAlpha = .55 + .45 * Math.sin(clock * 6) * (found < 1 ? 1 : .3); const e = found * .02; g.strokeRect(SOC.x - SOC.w / 2 - e, SOC.y - SOC.h / 2 - e, SOC.w + e * 2, SOC.h + e * 2); g.restore(); }
    if (rise > 0) { g.strokeStyle = INK; g.globalAlpha = ss(.7, 1, rise); g.lineWidth = 1.5; g.strokeRect(P.x - P.s / 2, P.y - P.s / 2, P.s, P.s); g.globalAlpha = 1; }
    g.globalAlpha = 1;
  }
  /* where the chip is on the screen now, for the one tag and for the lens to find it */
  const socAt = () => { g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); T(0, 0); const lift = .075 * 2 * ss(0, 1, open); g.translate(0, -lift); const m = g.getTransform(); g.restore(); const p = m.transformPoint({ x: SOC.x, y: SOC.y }); return { x: p.x / dpr * dpr, y: p.y }; };
  function tick(now) {
    if (dead) return; if (!P.r) size(); const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
    openT = phase === 'closed' ? (user === 'tap' ? 1 : openT) : openT; open += (openT - open) * (1 - Math.exp(-dt * 5)); if (Math.abs(openT - open) < .002) open = openT;
    if (phase === 'closed' && open > .55) phase = 'open'; if (phase === 'open' && open > .96) phase = 'scan';
    const s = socAt(), lr = Math.max(64, P.s * .15);
    if (phase === 'scan' || phase === 'found') {
      if (!ptr) { /* until the visitor moves, the lens looks around by itself, over the board and never on the hot chip for long */ const a = clock * .9; lens.x += (P.x + Math.cos(a) * P.s * .3 - lens.x) * .08; lens.y += (P.y - P.s * .06 + Math.sin(a * 1.3) * P.s * .12 - lens.y) * .08; }
      else { lens.x += (ptr.x - lens.x) * .35; lens.y += (ptr.y - lens.y) * .35; }
    }
    if (phase === 'scan') { const d = Math.hypot(lens.x - s.x, lens.y - s.y); found = clamp(found + (ptr && d < lr * .55 ? dt / .7 : -dt * 1.2), 0, 1); if (found >= 1) { phase = 'found'; rise = 0; setTimeout(() => { if (phase === 'found') phase = 'rise'; }, 1100); } }
    if (phase === 'rise') { rise = Math.min(1, rise + dt / 1.7); if (rise >= 1) { phase = 'end'; el.classList.add('hf-end'); setTimeout(finish, 700); } }
    el.dataset.k = phase === 'closed' || phase === 'open' ? 'closed' : phase; hint.innerHTML = phase === 'closed' || phase === 'open' ? w('first.b.open') : phase === 'scan' ? w('first.b.scan') : '';
    tag.style.left = s.x + 'px'; tag.style.top = s.y + 'px'; tag.classList.toggle('on', phase === 'found'); el.style.setProperty('--pb', P.y + P.s / 2 + 'px');
    paint(); raf = requestAnimationFrame(tick);
  }
  const finish = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('keydown', key, true); el.remove(); done && done(); };
  /* input: tap or drag the phone open, then move over it (a finger drags the lens) */
  cv.addEventListener('pointerdown', e => { ptr = { x: e.clientX, y: e.clientY }; if (phase === 'closed') { drag = { y: e.clientY, o: open, moved: 0 }; } cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (phase === 'scan' || e.pointerType === 'mouse') ptr = { x: e.clientX, y: e.clientY }; if (drag) { const d = drag.y - e.clientY; drag.moved = Math.max(drag.moved, Math.abs(d)); if (phase === 'closed') { openT = clamp(drag.o + d / (P.s * .5), 0, 1); open = openT; } } });
  const up = () => { if (drag) { if (phase === 'closed') { if (drag.moved < 8 || openT > .35) { user = 'tap'; openT = 1; } else openT = 0; } drag = null; } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') ptr = null; });
  const key = e => { if (e.key === ' ' || e.key === 'Enter' || /^Arrow/.test(e.key)) { e.stopPropagation(); if (phase === 'closed') { user = 'tap'; openT = 1; } if (e.target === el.querySelector('.hf-skip')) return; e.preventDefault(); if (phase === 'scan') { ptr = { x: socAt().x, y: socAt().y }; } } else if (e.key === 'Escape') finish(); };
  addEventListener('keydown', key, true);
  el.querySelector('.hf-skip').onclick = finish;
  raf = requestAnimationFrame(tick);
  return { finish, state: () => ({ phase, open, found, rise, kind: 'b' }), soc: socAt, point: (x, y) => { ptr = { x, y }; }, tap: () => { user = 'tap'; openT = 1; } };
}
