/* The four fronts of the first page (#755), met on its own picture, never in a window of their own (src/v2/hold.js
   loads this with the page, the whole chip one hold from where it lands, #632; styles: src/styles/holdnotes.css, asked
   for by the shell once the page has drawn, the marks hidden until then by src/styles/hold.css). On the whole chip each
   of the four walls wears its front as a mark on its lower edge: filled once moved, the next one ringed, with the name of
   its real challenge; a tap flies to the wall (go, the page's own goChallenge), whose card leads into the challenge. In
   the rail at the left the walls' chapter carries how many are moved beside its name. Whether a front moved is the
   engines' (src/v2/holdfronts.js), never a box ticked here.
   marks({ blks, rail, go }): blks, the chip's blocks by id; rail, the chapters' nav; go(id) flies to a wall. */
import { w, h, S, PW, onChange } from './holdkit.js';
import { CHALS } from '../data/hold.js';

let made = false;
export function marks({ blks, rail, go }) {
  if (made) return; made = true;
  const ticks = CHALS.filter(id => blks[id]).map(id => { const g = h('div', 'h-chm', '<button type="button" class="hc-t" data-ch="' + id + '"><i></i><span>' + w('ch.' + id) + '</span></button>'); g.dataset.blk = id; blks[id].appendChild(g);
    g.addEventListener('click', e => { if (e.target.closest('.hc-t')) { e.stopPropagation(); go(id); } }); return g.firstChild; });
  /* the rail: beside the walls' chapter, how many fronts are moved, quietly (the marks themselves are on the chip) */
  const b = rail && [...rail.children].find(x => x.dataset.ch === PW[CHALS[0]].ch), s = b && b.querySelector('span'), r = s ? s.appendChild(h('em', 'hc-r mono')) : null;
  if (r) r.setAttribute('aria-hidden', 'true');
  function paint() {
    const next = CHALS.find(id => !S.done[id]), n = CHALS.filter(id => S.done[id]).length;
    ticks.forEach(t => { const id = t.dataset.ch, d = !!S.done[id]; t.classList.toggle('on', d); t.classList.toggle('nx', id === next); t.classList.toggle('bn', id === next);
      t.setAttribute('aria-label', w('ch.' + id) + (d ? ', ' + w('chm.moved') : id === next ? ', ' + w('chm.next') : '')); });
    if (r) { r.textContent = n + '/' + CHALS.length; r.classList.toggle('all', n === CHALS.length); }
  }
  paint(); onChange(paint);
}
