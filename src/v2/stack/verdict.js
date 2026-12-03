/* Tried or verified, on Your stack (#796, from the prototype #668 on the branch claude/proto-668; docs/PATH.md, "The
   verdict"). After a dial is let go, the engine's verdict (src/engines/verdict.js verdictOf: this file only words it and
   places it) is drawn both ways together, and stands until the stack changes again (a verdict is not a passing toast):
   - one line at the top of the picture: the verdict (aim met · the limit moved · moved, but the limit did not · no
     effect) and what happened to the limit; grey when the limit did not move, the lab's blue when it did. A dial's
     position never turns it blue;
   - the wall: the binding limit standing on the rung it binds (the machine for its links or its heat, the broken rung
     for a wreck), as far along the plate as the pace it leaves (59% of the plate at 59% of its pace), the part it takes
     off hatched red. A wall that gave way stays as a dashed ghost, its name struck through;
   - the cost: every figure more than 5% worse (the engine's trade-off) in red on its own rung, right of that rung's
     readouts; a chance as it now stands and what it was. The gains stay where what moved most says them (diffs.js).
   The phone keeps all three, simpler (docs/PHONE.md): the line under the atom, the wall's name over it, and each cost
   only as its change at the plate's corner. Drawn in HTML and an SVG over the canvas, never words in the scene. */
import { t } from '../../core/i18n.js';
import { esc } from '../../core/esc.js';
import { verdictOf, MOVED_LIMIT } from '../../engines/verdict.js';
import { RUNGS, oneIn, pct, P } from './model.js';
import { howFar, WORD } from './diffs.js';

const SVG = 'http://www.w3.org/2000/svg', clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function mountVerdict(root) {
  const box = document.createElement('div'); box.className = 'sk-vd';
  box.innerHTML = '<svg class="sk-vd-svg" aria-hidden="true"></svg><div class="sk-vd-line" role="status" aria-live="polite"></div><div class="sk-vd-tags"></div>';
  root.appendChild(box);
  const svg = box.querySelector('svg'), line = box.querySelector('.sk-vd-line'), tags = box.querySelector('.sk-vd-tags');
  let V = null, AFTER = null, LP = [];
  const wallWord = b => t('sk.verdict.by.' + b.by);
  function sentence(v) {
    const L = v.limit, c = L.change;
    if (c === 'same') return L.after ? t('sk.verdict.change.still', { wall: wallWord(L.after) }) : t('sk.verdict.change.free');
    return t('sk.verdict.change.' + c, { wall: L.after ? wallWord(L.after) : '', was: L.before ? wallWord(L.before) : '' });
  }
  function clear() { V = null; AFTER = null; box.classList.remove('on'); line.innerHTML = ''; tags.innerHTML = ''; svg.innerHTML = ''; root.classList.remove('sk-vd-aside'); }
  /* a dial let go: the two carries compared */
  function judge(before, after, aim) {
    const v = before && after && before !== after ? verdictOf(before, after, aim) : null;
    if (!v) { clear(); return; }
    V = v; AFTER = after; box.classList.add('on');
    /* the print route or the resist let go (#824): the line moved what the rungs' contract does not hold (the copies'
       spread, the cost of a billion transistors, path.js madeMoves); it moved, and a dearer transistor is a cost */
    const lineSet = before.fine && after.fine && (before.fine.print !== after.fine.print || before.fine.resist !== after.fine.resist), made = lineSet ? P.madeMoves(before, after) : [];
    const word = V.verdict === 'none' && made.length ? 'moved' : V.verdict, madeWorse = made.filter(m => !m.better && m.ratio > 1.05).map(m => ({ rung: m.rung, field: m.field, chance: false, from: m.from, to: m.to }));
    const worse = V.worse.concat(madeWorse); V.shown = word;
    line.className = 'sk-vd-line v-' + word;
    line.innerHTML = '<em>' + esc(t('sk.verdict.eyebrow')) + '</em><b>' + esc(t('sk.verdict.' + word)) + '</b><span>' + esc(sentence(V)) + '</span>' + (V.assumed ? '<i>' + esc(t('sk.verdict.assumed')) + '</i>' : '');
    const walls = [];
    if (V.limit.after) walls.push({ b: V.limit.after, now: true });
    if (V.limit.before && MOVED_LIMIT.includes(V.limit.change) && V.limit.change !== 'eased') walls.push({ b: V.limit.before, now: false });
    const wallHtml = walls.map(w => '<div class="sk-vd-tag sk-vd-wall' + (w.now ? '' : ' was') + '" data-rung="' + esc(w.b.rung) + '" data-by="' + esc(w.b.by) + '" data-pace="' + (w.b.pace || 0) + '"><b>' + esc(t('sk.verdict.wall.' + w.b.by)) + '</b><span>' +
      esc(w.now ? (w.b.by === 'clean' ? t('sk.verdict.wreck') : t('sk.verdict.pace', { p: pct(w.b.pace) })) : t('sk.verdict.gave')) + '</span></div>').join('');
    const costHtml = worse.length ? worse.map(m => '<div class="sk-vd-tag sk-vd-cost" data-rung="' + esc(m.rung) + '" data-field="' + esc(m.field) + '"><b>' + esc(m.chance ? oneIn(m.to) : howFar({ chance: false, ratio: m.to / m.from })) + '</b><span>' + esc(t(WORD[m.rung + '.' + m.field])) + '</span>' +
      (m.chance ? '<small>' + esc(t('sk.diff.was', { v: oneIn(m.from) })) + '</small>' : '') + '</div>').join('')
      : '<div class="sk-vd-tag sk-vd-cost none" data-rung="mind"><span>' + esc(t('sk.verdict.noCost')) + '</span></div>';
    tags.innerHTML = wallHtml + costHtml;
  }
  /* where it stands, each frame, from the plates the view drew (PL: front-left corner x, y; front width w; depth d; the
     back edge shifted by skew) and the right edge of each rung's readouts (FR). The stack changed some other way (a
     gene, a recipe from the field, a step back): the verdict is of a stack no longer shown, so it goes */
  function place({ R, PL, FR, ph, vw, vh, ok, lvl, at, top, bot, right }) {
    if (V && R !== AFTER) clear();
    const show = !!(V && ok && lvl !== 'field' && PL[RUNGS.length - 1]);
    box.classList.toggle('away', !show); if (!show) { root.classList.remove('sk-vd-aside'); return; }
    /* the line: over the top plate, kept whole in the picture left of the card's panel; with a rung open, under its plate,
       where the dial was let go (on a phone, under the atom) */
    const op = lvl === 'rung' && !ph ? PL[at] : null, tp = op || PL[RUNGS.length - 1], room = vw - right, lw = line.offsetWidth || 0;
    line.style.maxWidth = (ph ? vw - 32 : Math.min(720, room - 32)) + 'px';
    line.style.left = (ph ? vw / 2 : clamp(tp.x + (tp.w + tp.skew) / 2, 16 + lw / 2, room - 16 - lw / 2)) + 'px';
    line.style.top = (ph ? PL[0].y + 8 : op ? Math.min(op.y + 26, vh - bot - 30) : top - 4) + 'px';
    /* a rung out of the picture holds its wall's name and its cost at the edge it lies beyond, an arrow saying which (on a
       phone they wait until the rung is back in the picture) */
    const lo = top + (ph || op ? 4 : 34), hi = vh - bot - 6, edge = (el, y) => { const off = y < lo ? 'up' : y > hi ? 'down' : ''; el.dataset.off = off; return clamp(y, lo, hi); };
    svg.innerHTML = ''; LP = PL; let aside = false; const used = [];
    tags.querySelectorAll('.sk-vd-tag').forEach(el => {
      const i = RUNGS.indexOf(el.dataset.rung), p = PL[i]; if (!p) return;
      if (el.classList.contains('sk-vd-wall')) {
        const up = ph && PL[i + 1], f = Math.max(0, Math.min(1, +el.dataset.pace)), was = el.classList.contains('was'), H = Math.max(18, p.d * 0.9);
        const fx = p.x + f * p.w, bx = fx + p.skew, by = p.y - p.d;
        /* the part the wall takes off, hatched; the wall standing on the plate */
        if (!was) { const cut = document.createElementNS(SVG, 'polygon'); cut.setAttribute('points', [[fx, p.y], [p.x + p.w, p.y], [p.x + p.w + p.skew, by], [bx, by]].map(q => q.join(',')).join(' ')); cut.setAttribute('class', 'sk-vd-cut'); svg.appendChild(cut); }
        const w = document.createElementNS(SVG, 'polygon'); w.setAttribute('points', [[fx, p.y], [bx, by], [bx, by - H], [fx, p.y - H]].map(q => q.join(',')).join(' ')); w.setAttribute('class', 'sk-vd-wallp'); if (was) w.classList.add('was'); w.dataset.rung = el.dataset.rung; svg.appendChild(w);
        el.classList.toggle('ph', ph);
        el.style.left = (ph ? Math.min(Math.max(fx + p.skew / 2, 70), vw - 70) : bx + 10) + 'px'; el.style.top = edge(el, ph ? Math.max(p.y - H - 12, up ? up.y + 6 + (el.offsetHeight || 20) / 2 : 0) : by - H + 8) + 'px';
        el.style.visibility = ph && el.dataset.off ? 'hidden' : '';
      } else {
        el.classList.toggle('ph', ph);
        if (ph && el.classList.contains('none')) { el.style.display = 'none'; return; } el.style.display = '';
        let x = ph ? p.x + p.w + p.skew - 2 : (FR[i] || p.x + p.w + Math.max(p.skew, 0) + 140) + 14, y = ph ? p.y - p.d + 4 : p.y - p.d / 2;
        /* too little room right of the readouts: the change alone, its words left to the readout beside it */
        if (!ph) { el.classList.remove('short'); if (x + el.offsetWidth > vw - right - 8) el.classList.add('short'); }
        el.style.left = (ph ? x : Math.min(x, vw - right - 8 - el.offsetWidth)) + 'px';
        /* two costs at one height (two on a rung, or held at the same edge): the later one steps away from the first */
        y = edge(el, y); const dy = ph ? 20 : 26, up = el.dataset.off !== 'down';
        while (used.some(u => Math.abs(u - y) < dy - 1)) y += up ? dy : -dy;
        used.push(y); el.style.top = y + 'px'; el.style.visibility = ph && el.dataset.off ? 'hidden' : '';
        /* the ghost run's dial on the same row steps aside while the verdict stands (it comes back with the next change) */
        const g = root.querySelector('.sk-ghost'); if (g && !g.hidden && !g.classList.contains('away') && !ph) { const a = g.getBoundingClientRect(), b = el.getBoundingClientRect();
          if (a.width && b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top) aside = true; }
      }
    });
    root.classList.toggle('sk-vd-aside', aside);
  }
  /* for the smoke test and agents: the verdict standing, and where its wall and costs are drawn (page coordinates) */
  function now() {
    if (!V) return null; const b = root.getBoundingClientRect(), on = box.classList.contains('on') && !box.classList.contains('away');
    const at = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; };
    return { verdict: V.verdict, shown: V.shown, change: V.limit.change, on, line: line.textContent,
      walls: [...tags.querySelectorAll('.sk-vd-wall')].map(el => Object.assign({ rung: el.dataset.rung, by: el.dataset.by, was: el.classList.contains('was'), text: el.textContent, color: getComputedStyle(el.querySelector('b')).color }, at(el))),
      /* each wall as drawn, and the plate of its rung (front edge, back edge), to see that it stands on it */
      drawn: [...svg.querySelectorAll('.sk-vd-wallp')].map(w => { const r = w.getBoundingClientRect(), p = LP[RUNGS.indexOf(w.dataset.rung)];
        return { rung: w.dataset.rung, was: w.classList.contains('was'), x0: r.left, x1: r.right, y0: r.top, y1: r.bottom, fill: getComputedStyle(w).fill,
          plate: p ? { x0: p.x + b.left, x1: p.x + p.w + Math.max(0, p.skew) + b.left, front: p.y + b.top, back: p.y - p.d + b.top } : null }; }),
      costs: [...tags.querySelectorAll('.sk-vd-cost:not(.none)')].map(el => Object.assign({ rung: el.dataset.rung, field: el.dataset.field, text: el.textContent, color: getComputedStyle(el.querySelector('b')).color }, at(el))) };
  }
  return { judge, place, now, clear };
}
