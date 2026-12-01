/* Prototype for #668 (branch claude/proto-668 only, never main): how the engine's verdict (src/engines/verdict.js) looks
   on Your stack, in two options for the owner to choose from. Loaded by src/v2/stack/view.js only with ?verdict=wall or
   ?verdict=cost; without it nothing here runs. Written by Claude Opus 5.5 in the nightly build of 1 December 2026.

   Both options show one line at the top of the picture after a dial is let go: the verdict (aim met · the limit moved ·
   moved, but the limit did not · no effect) and what happened to the limit. It stays until the next change: a verdict
   is not a passing toast. Then:
   A, the wall (?verdict=wall): the binding limit drawn as a wall standing on the rung it binds (the machine for its
     links or its heat, the broken rung for a wreck), as far along the plate as the pace it leaves (59% of the plate at
     59% of its pace), the part it takes off hatched red. A wall that gave way stays a moment as a dashed ghost.
   B, the cost (?verdict=cost): every figure more than 5% worse drawn on its own rung, where it is felt, beside that
     rung's readouts, in red; the gains stay what moved most says (src/v2/stack/diffs.js). */
import { t } from '../../../src/core/i18n.js';
import { esc } from '../../../src/core/esc.js';
import { verdictOf } from '../../../src/engines/verdict.js';
import { RUNGS } from '../../../src/data/path.js';
import { howFar } from '../../../src/v2/stack/diffs.js';
import { oneIn, pct } from '../../../src/v2/stack/model.js';

const WORD = { 'gate.delay': 'sk.f.delay', 'gate.energy': 'sk.f.energy', 'gate.fail': 'sk.f.wrong', 'chip.clock': 'sk.f.clock', 'chip.energy': 'sk.f.perInstr',
  'machine.ips': 'sk.f.ips', 'machine.power': 'sk.f.power', 'mind.right': 'sk.f.right', 'mind.energy': 'sk.f.perAnswer', 'mind.aps': 'sk.f.aps' };
const SVG = 'http://www.w3.org/2000/svg';

export function mount(root, mode) {
  if (!document.querySelector('link[data-css="proto-verdict"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'docs/prototypes/verdict/verdict.css'; l.dataset.css = 'proto-verdict'; document.head.appendChild(l); }
  const box = document.createElement('div'); box.className = 'vd vd-m-' + mode; box.setAttribute('aria-live', 'polite');
  box.innerHTML = '<svg class="vd-svg" aria-hidden="true"></svg><div class="vd-line" role="status"></div><div class="vd-tags"></div>';
  root.appendChild(box);
  const svg = box.querySelector('svg'), line = box.querySelector('.vd-line'), tags = box.querySelector('.vd-tags');
  let V = null;
  const wallWord = b => t('sk.verdict.by.' + b.by);
  function sentence(v) {
    const L = v.limit, c = L.change;
    if (c === 'same') return L.after ? t('sk.verdict.change.still', { wall: wallWord(L.after) }) : t('sk.verdict.change.free');
    return t('sk.verdict.change.' + c, { wall: L.after ? wallWord(L.after) : '', was: L.before ? wallWord(L.before) : '' });
  }
  function judge(before, after, aim) {
    V = before && after && before !== after ? verdictOf(before, after, aim) : null;
    box.classList.toggle('on', !!V);
    if (!V) { line.innerHTML = ''; tags.innerHTML = ''; svg.innerHTML = ''; return; }
    line.className = 'vd-line v-' + V.verdict;
    line.innerHTML = '<em>' + esc(t('sk.verdict.eyebrow')) + '</em><b>' + esc(t('sk.verdict.' + V.verdict)) + '</b><span>' + esc(sentence(V)) + '</span>' + (V.assumed ? '<i>' + esc(t('sk.verdict.assumed')) + '</i>' : '');
    if (mode === 'wall') {
      const walls = [];
      if (V.limit.after) walls.push({ b: V.limit.after, now: true });
      if (V.limit.before && ['gone', 'other', 'eased'].includes(V.limit.change)) walls.push({ b: V.limit.before, now: false });
      tags.innerHTML = walls.map(w => '<div class="vd-tag vd-wall' + (w.now ? '' : ' was') + '" data-rung="' + esc(w.b.rung) + '" data-pace="' + (w.b.pace || 0) + '"><b>' + esc(t('sk.verdict.wall.' + w.b.by)) + '</b><span>' +
        esc(w.now ? (w.b.by === 'clean' ? t('sk.verdict.wreck') : t('sk.verdict.pace', { p: pct(w.b.pace) })) : t('sk.verdict.gave')) + '</span></div>').join('');
    } else {
      tags.innerHTML = V.worse.length ? V.worse.map(m => '<div class="vd-tag vd-cost" data-rung="' + esc(m.rung) + '"><b>' + esc(m.chance ? oneIn(m.to) : howFar({ chance: false, ratio: m.to / m.from })) + '</b><span>' + esc(t(WORD[m.rung + '.' + m.field])) + '</span>' +
        (m.chance ? '<small>' + esc(t('sk.diff.was', { v: oneIn(m.from) })) + '</small>' : '') + '</div>').join('')
        : '<div class="vd-tag vd-cost none" data-rung="mind"><span>' + esc(t('sk.verdict.noCost')) + '</span></div>';
    }
  }
  /* where it stands: each frame, from the plates the view drew (PL: front-left corner x, y; front width w; depth d; the
     back edge shifted by skew) and the right edge of each rung's readouts (FR) */
  function place({ PL, FR, ph, vw, ok, lvl, top, right }) {
    const show = !!(V && ok && lvl !== 'field' && PL[RUNGS.length - 1]);
    box.classList.toggle('away', !show); if (!show) { root.classList.remove('vd-aside'); return; }
    const tp = PL[RUNGS.length - 1];
    line.style.left = (ph ? vw / 2 : tp.x + (tp.w + tp.skew) / 2) + 'px'; line.style.top = (ph ? PL[0].y + 14 : top - 4) + 'px'; line.style.maxWidth = (ph ? vw - 32 : Math.min(720, vw - 64)) + 'px';
    svg.innerHTML = ''; let aside = false;
    tags.querySelectorAll('.vd-tag').forEach(el => {
      const i = RUNGS.indexOf(el.dataset.rung), p = PL[i]; if (!p) return;
      if (el.classList.contains('vd-wall')) {
        const f = Math.max(0, Math.min(1, +el.dataset.pace)), was = el.classList.contains('was'), H = Math.max(18, p.d * 0.9);
        const fx = p.x + f * p.w, bx = fx + p.skew, by = p.y - p.d;
        /* the part the wall takes off, hatched; the wall standing on the plate */
        if (!was) { const cut = document.createElementNS(SVG, 'polygon'); cut.setAttribute('points', [[fx, p.y], [p.x + p.w, p.y], [p.x + p.w + p.skew, by], [bx, by]].map(q => q.join(',')).join(' ')); cut.setAttribute('class', 'vd-cut'); svg.appendChild(cut); }
        const w = document.createElementNS(SVG, 'polygon'); w.setAttribute('points', [[fx, p.y], [bx, by], [bx, by - H], [fx, p.y - H]].map(q => q.join(',')).join(' ')); w.setAttribute('class', was ? 'vd-wallp was' : 'vd-wallp'); svg.appendChild(w);
        el.style.left = (ph ? Math.min(Math.max(fx, 90), vw - 90) : bx + 10) + 'px'; el.style.top = (ph ? p.y - H - 14 : by - H + 8) + 'px'; el.classList.toggle('ph', ph);
      } else {
        const x = ph ? p.x + p.w + p.skew - 2 : (FR[i] || p.x + p.w + Math.max(p.skew, 0) + 140) + 14, y = ph ? p.y - p.d + 4 : p.y - p.d / 2;
        el.classList.toggle('ph', ph); el.style.left = (ph ? x : Math.min(x, vw - right - 8 - el.offsetWidth)) + 'px'; el.style.top = y + 'px';
        /* the ghost run's dial on the same row steps aside while the verdict stands (it comes back with the next change) */
        const g = root.querySelector('.sk-ghost'); if (g && !g.hidden && !g.classList.contains('away') && !ph) { const a = g.getBoundingClientRect(), b = el.getBoundingClientRect();
          if (a.width && b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top) aside = true; }
      }
    });
    root.classList.toggle('vd-aside', aside);
  }
  return { judge, place, now: () => V };
}
