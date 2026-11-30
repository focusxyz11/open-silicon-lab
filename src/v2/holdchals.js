/* The twelve challenges of the first page, met on its own picture, never in a window of their own (src/v2/hold.js
   loads this with the page, the whole chip one hold from where it lands, #632; styles: src/styles/holdnotes.css, asked for by the
   shell once the page has drawn, the marks hidden until then by src/styles/hold.css). On the whole chip each block
   wears the challenges played on it as marks on its lower edge: square where one is played on the picture, round where
   on Moore's law, filled once done, the next one not yet done ringed, each with its short name (the fifty years carry
   seven: their ticks in a row and one name at a time; on a phone, the next of them and how many are done). A tap flies there (go, the page's own goChallenge). Only the four walls are loud: on the other blocks the marks come up under the pointer or the keyboard's focus (src/styles/hold.css, #632). In the rail
   at the left each chapter carries its ticks beside its name. What a challenge asks, its question and its lab are on
   its block's cards already, so they are not said again here.
   marks({ blks, rail, go }): blks, the chip's blocks by id; rail, the chapters' nav; go(id) flies to a challenge. */
import { w, h, S, PW, ORDER, onChange } from './holdkit.js';
import { CHALS, CH_AT, DWALL, MOMENTS } from '../data/hold.js';

/* the twelve in the order the story meets them: through the fifty years by the count, then block by block */
const along = id => { const [pid, d] = CH_AT[id]; return pid === 'years' ? d : DWALL + 1 + ORDER.indexOf(pid); };
const LINE = CHALS.slice().sort((a, b) => along(a) - along(b));
/* round: played on Moore's law (the years' challenges that are not a moment on the square) */
const curve = id => CH_AT[id][0] === 'years' && !MOMENTS.some(m => m.id === id);

let made = false;
export function marks({ blks, rail, go }) {
  if (made) return; made = true;
  const on = {}; LINE.forEach(id => (on[CH_AT[id][0]] = on[CH_AT[id][0]] || []).push(id));
  const tick = id => '<button type="button" class="hc-t' + (curve(id) ? ' cv' : '') + '" data-ch="' + id + '"><i></i><span>' + w('ch.' + id) + '</span></button>';
  const groups = Object.keys(on).filter(b => blks[b]).map(b => { const g = h('div', 'h-chm' + (on[b].length > 1 ? ' many' : ''), on[b].map(tick).join('') + (on[b].length > 1 ? '<b class="hc-n mono" aria-hidden="true"></b>' : '')); g.dataset.blk = b; blks[b].appendChild(g); return g; });
  groups.forEach(g => g.addEventListener('click', e => { const t = e.target.closest('.hc-t'); if (t) { e.stopPropagation(); go(t.dataset.ch); } }));
  /* the rail: beside each chapter's name, how many of its challenges are done, quietly (the marks themselves are on the chip) */
  const RC = rail ? [...rail.children].map(b => { const ids = LINE.filter(id => PW[CH_AT[id][0]].ch === b.dataset.ch), s = b.querySelector('span');
    if (!ids.length || !s) return null; const r = h('em', 'hc-r mono'); r.setAttribute('aria-hidden', 'true'); s.appendChild(r); return [r, ids]; }).filter(Boolean) : [];
  function paint() {
    const next = LINE.find(id => !S.done[id]);
    groups.forEach(g => { const ts = [...g.querySelectorAll('.hc-t')], n = g.querySelector('.hc-n'), bn = ts.find(t => !S.done[t.dataset.ch]);
      ts.forEach(t => { const id = t.dataset.ch, d = !!S.done[id]; t.classList.toggle('on', d); t.classList.toggle('nx', id === next); t.classList.toggle('bn', t === bn);
        t.setAttribute('aria-label', w('ch.' + id) + (d ? ', ' + w('chm.done') : id === next ? ', ' + w('chm.next') : '')); });
      if (n) n.textContent = ts.filter(t => S.done[t.dataset.ch]).length + '/' + ts.length; });
    for (const [r, ids] of RC) { const n = ids.filter(id => S.done[id]).length; r.textContent = n + '/' + ids.length; r.classList.toggle('all', n === ids.length); }
  }
  paint(); onChange(paint);
}
