/* The level strip (#876, docs/ONE-WORLD.md §4, "The Level move"): on the thing, wherever a view shows a cell of the
   grid of levels (src/data/levels.js), its five levels in the order an idea climbs them. A level is a link to the same
   thing and the same part at that level (src/engines/levels.js moveLevel), so the part you hold stays: a view with no
   part of its own in its path says it after it (?lv=<level>.<part>, src/engines/focus.js). A level that draws no such
   cell yet is shown open, never filled with something near. Desktop: over the top of the picture; a phone: under the
   bar, above the picture (docs/PHONE.md). Its styles: src/styles/levelstrip.css.

   heldAt(address)        { thing, level, part } the address shows, or null where it is no cell of the grid
   hrefOf(cell)           the address the Level move lands on for a cell (its view's, the part held in its tail)
   stripHtml(held)        the strip's HTML
   mount(host)            a strip in host for the address now, kept to the address as it moves; on any view's frame
                          (src/v2/frame2.js attach), loaded only there, never with the first page
   The keys (#1008): [ one level down, ] one up, keeping the part, wherever a strip is shown (the strip's ‹ ›): the
   move is the frame's (src/engines/way.js gridMoves, GRID_KEYS), given the row of the thing held; a level that draws
   no such cell yet is not moved to, as its link is not there. */
import { esc } from '../core/esc.js';
import { t } from '../core/i18n.js';
import { needStyles } from '../core/styles.js';
import { LEVELS, LEVEL_IDS, PART_IDS, CELLS } from '../data/levels.js';
import { moveLevel, isLevel, isPart } from '../engines/levels.js';
import { gridMoves, GRID_KEYS } from '../engines/way.js';

const pathOf = h => String(h || '').split('?')[0];
const lvOf = h => { const i = String(h || '').indexOf('?'); if (i < 0) return null; const v = new URLSearchParams(String(h).slice(i + 1)).get('lv'); if (!v) return null; const [level, part] = v.split('.'); return isLevel(level) && isPart(part) ? { level, part } : null; };

/* the part held last: a view that writes its own address (the dive) may drop the tail; the part stays held where that
   view draws it */
let last = null;
const keep = c => (c ? (last = c) : c);
export function heldAt(address) {
  const p = pathOf(address), m = /^#\/level\/([a-z]+)\/([a-z]+)\/([a-z]+)$/.exec(p);
  if (m) return keep(CELLS[m[1]] && isLevel(m[2]) && isPart(m[3]) ? { thing: m[1], level: m[2], part: m[3] } : null);
  const lv = lvOf(address);
  for (const thing of Object.keys(CELLS)) {
    /* the part said in the tail, where this view draws it; else the part held last, where this view draws it */
    if (lv && CELLS[thing][lv.level][lv.part] === p) return keep({ thing, level: lv.level, part: lv.part });
    for (const level of LEVEL_IDS) {
      if (last && last.thing === thing && CELLS[thing][level][last.part] === p) return keep({ thing, level, part: last.part });
      const part = PART_IDS.find(q => CELLS[thing][level][q] === p); if (part) return keep({ thing, level, part });
    }
  }
  return null;
}

export const hrefOf = c => (!c || !c.address ? null : /^#\/level\//.test(c.address) ? c.address : c.address + (c.address.includes('?') ? '&' : '?') + 'lv=' + c.level + '.' + c.part);

export function stripHtml(held) {
  listenKeys();
  if (!held) return '';
  keep(held);
  const name = l => t(LEVELS.find(x => x.id === l).name), i = LEVEL_IDS.indexOf(held.level);
  /* a phone's frame shows the level held alone, between the levels below and above it (docs/PHONE.md) */
  const step = (d, cls, sym) => { const l = LEVEL_IDS[i + d], href = l && hrefOf(moveLevel(held, l));
    return href ? '<a class="' + cls + '" href="' + esc(href) + '" aria-label="' + esc(name(l)) + '">' + sym + '</a>' : '<span class="' + cls + '" aria-hidden="true">' + sym + '</span>'; };
  return '<nav class="lvstrip" aria-label="' + esc(t('fid.grid.strip.aria', { part: t('fid.grid.parts.' + held.part) })) + '"><span class="lvk" aria-hidden="true">' + esc(t('fid.grid.strip.k')) + '</span><ol>' +
    LEVEL_IDS.map((l, i) => {
      const c = moveLevel(held, l), at = l === held.level, href = hrefOf(c), n = '<span class="lvn">' + (i + 1) + '</span><span class="lvt">' + esc(name(l)) + '</span>';
      if (at) return '<li><a class="lvon" aria-current="page" href="' + esc(href || '#/') + '" data-lv="' + l + '">' + n + '</a></li>';
      if (!href) return '<li><span class="lvopen" aria-disabled="true" title="' + esc(t('fid.grid.strip.open', { level: name(l) })) + '" data-lv="' + l + '">' + n + '</span></li>';
      return '<li><a href="' + esc(href) + '" data-lv="' + l + '" title="' + esc(t(LEVELS[i].judge)) + '">' + n + '</a></li>';
    }).join('') + '</ol>' + step(-1, 'lvstep lvprev', '‹') + step(1, 'lvstep lvnext', '›') + '</nav>';
}

/* the address a key takes you to from an address: one level down (dir -1) or up (1), the part kept; null where the
   address holds no cell, or the next level shows nothing of the part yet */
export function keyTo(address, dir) {
  const held = heldAt(address), m = held && gridMoves(held, CELLS[held.thing], LEVEL_IDS), c = m && (dir < 0 ? m.down : m.up);
  return c ? hrefOf(c) : null;
}
let keys = false;
function listenKeys() {
  if (keys) return; keys = true;
  document.addEventListener('keydown', e => {
    const dir = GRID_KEYS[e.key];
    if (!dir || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]'))) return;   /* i18n-ok: a selector */
    if (![...document.querySelectorAll('.lvstrip')].some(n => n.offsetParent)) return;   /* only where a strip is shown */
    const to = keyTo(location.hash, dir); if (!to) return;
    e.preventDefault(); location.hash = to;
  });
}

/* one strip per host, redrawn as the address moves, gone where the address is no cell */
export function mount(host) {
  listenKeys();
  let el = host.querySelector(':scope > .lvhost');
  const draw = () => {
    const held = host.hidden ? null : heldAt(location.hash);
    if (!held) { if (el) el.hidden = true; return; }
    needStyles('levelstrip');
    if (!el) { el = document.createElement('div'); el.className = 'lvhost'; host.appendChild(el); }
    const key = held.thing + '|' + held.level + '|' + held.part;
    if (el.dataset.key !== key) { el.dataset.key = key; el.innerHTML = stripHtml(held); }
    el.hidden = false;
  };
  if (!host.lvStrip) { host.lvStrip = true; addEventListener('hashchange', draw); if (typeof MutationObserver === 'function') new MutationObserver(draw).observe(host, { attributes: true, attributeFilter: ['hidden'] }); }
  draw();
  return draw;
}
