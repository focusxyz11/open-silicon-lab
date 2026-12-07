/* The map of the future (#867; docs/PATH.md, "The map of the future"; the owner's decision of 3 December 2026 in
   docs/DECISIONS.md): Every attempt seen as every architecture on one map. Across, the rungs a recipe keeps (all seven
   at the left, fewer to the right, towards the physics computing directly); up, when its structure is set (once by
   people, found by a search, changing itself in use). The framework's paths are families of routes on it; today's
   computer stands bottom left; your own recipe is a point among everyone's; the top right, physics-native and
   self-evolving, carries the seventeenth question (src/data/frame.js QUESTIONS, self) and says how empty it is.
   The coordinates are the architecture engine's (src/engines/arch.js routeOf, setOf, placeOf; src/engines/population.js
   mapOf, #866): this file only lays them out and draws them, one SVG with HTML words over it where words wrap, every
   word t('sk.map.…') in src/i18n/en/stack.json. A phone gets one picture and the list of routes under it
   (docs/PHONE.md). Mounted on the field by src/v2/stack/view.js. Written by Claude Opus 5.5 in the nightly build. */
import { t, fmtNum } from '../../core/i18n.js';
import { esc } from '../../core/esc.js';
import { QUESTIONS } from '../../data/frame.js';
import { A, F, rungName, recipeName } from './model.js';
import { landmarkNames, pointEv, holder } from './field.js';

/* the families of routes (docs/MACHINES.md, "Every architecture on one map"): the framework's paths, each a family of
   the routes its recipes take, read from what a recipe's carrier goes past (arch.js passedOf): nothing (all seven rungs:
   from logic to RISC-V and on to a next-generation computer), a layer its physics does directly, or a layer passed by
   learning (from matter to intelligent things). The fourth, from molecules to living logic, has no carrier in the engine
   yet: it is listed and never placed */
export const FAMILIES = ['riscv', 'physics', 'things', 'living'];
export const familyOf = g => (A.passedOf(g, 'direct').length ? 'physics' : A.passedOf(g, 'learns').length ? 'things' : 'riscv');
/* the seventeenth question, at the empty top right */
export const SELF = QUESTIONS.find(q => q.id === 'self');
/* at most this many points a cell draws; the rest it counts */
export const CAP = 24;
/* does a recipe stand in a row (the same rule as mapOf: set by search is any recipe not set in use, since search is who
   found it, not what it is) */
const inRow = (g, set) => (set === 'search' ? A.setOf(g, { made: 'ai' }) === 'search' : A.setOf(g, null) === set);

/* the map laid out, from the field's points (population.js: built and the ledger's, each with route and set) and yours
   ({ key, g, mine: true }, placed here as a person's: set in use only if it learns). Columns: every count of rungs kept
   any recipe reaches, most at the left, and one more past the fewest, where the physics computes directly and no
   recipe reaches yet (k 0); rows: use at the top, people at the bottom. Each cell its recipes, its points grouped by
   recipe (a group: the built point, the ledger's attempts, yours), today's computer marked; each family the cells its
   recipes stand in and what stands there */
export function mapModel(POP, mine) {
  const M = F.mapOf(POP), today = A.keyOf(A.TODAY), rows = A.SETS.slice().reverse(), cols = M.kept.map(k => ({ k }));
  if (Math.min(...M.kept) > 1) cols.push({ k: 0 });
  const ci = k => cols.findIndex(c => c.k === k), ri = s => rows.indexOf(s), cells = [];
  cols.forEach((col, c) => rows.forEach((set, r) => { const m = M.cells.find(x => x.kept === col.k && x.set === set);
    cells.push({ c, r, k: col.k, set, recipes: m ? m.recipes : 0, built: m ? m.built : 0, attempts: m ? m.attempts : 0, groups: [] }); }));
  const cellAt = (c, r) => cells[c * rows.length + r], groups = new Map();
  const you = mine ? Object.assign({}, mine, A.placeOf(mine.g, null)) : null;
  for (const a of POP.concat(you ? [you] : [])) {
    const c = ci(a.route.length), r = ri(a.set); if (c < 0 || r < 0) continue;
    const id = a.key + '|' + a.set; let G = groups.get(id);
    if (!G) { G = { key: a.key, g: a.g, set: a.set, kept: a.route.length, c, r, built: null, ledger: [], mine: false, today: false }; groups.set(id, G); cellAt(c, r).groups.push(G); }
    if (a.mine) G.mine = true; else if (a.built) { G.built = a; G.today = a.key === today; } else G.ledger.push(a);
  }
  const rank = G => (G.today ? 0 : G.mine ? 1 : G.built ? 2 : 3);
  for (const cell of cells) cell.groups.sort((a, b) => rank(a) - rank(b) || b.ledger.length - a.ledger.length);
  const fam = Object.fromEntries(FAMILIES.map(f => [f, { id: f, c0: 1e9, c1: -1, r0: 1e9, r1: -1, recipes: 0, built: 0, attempts: 0, kept: [] }]));
  for (const g of A.allRecipes()) {
    const f = fam[familyOf(g)], k = A.routeOf(g).length, c = ci(k); f.recipes++; if (!f.kept.includes(k)) f.kept.push(k);
    for (const s of A.SETS) if (inRow(g, s)) { const r = ri(s); f.c0 = Math.min(f.c0, c); f.c1 = Math.max(f.c1, c); f.r0 = Math.min(f.r0, r); f.r1 = Math.max(f.r1, r); }
  }
  for (const a of POP) { const f = fam[familyOf(a.g)]; if (a.built) f.built++; else f.attempts++; }
  for (const f of Object.values(fam)) f.kept.sort((a, b) => b - a);
  return { full: M.full, cols, rows, cells, groups: [...groups.values()], fams: FAMILIES.map(f => fam[f]), top: M.topRight, today,
    mine: you ? { key: you.key, c: ci(you.route.length), r: ri(you.set), route: you.route, set: you.set } : null };
}

/* words for a point: who stands on it, and its place */
const keptWords = (k, full) => (k === full ? t('sk.map.keptAll', { full }) : k ? t('sk.map.kept', { n: k, full }) : t('sk.map.keptFew'));
function whoOf(G) {
  const w = G.built ? landmarkNames(G.built) : G.ledger.length ? G.ledger.map(holder).filter(Boolean).slice(0, 3).join(' · ') || recipeName(G.g) : recipeName(G.g);
  return G.mine ? t('sk.field.yours') + ' · ' + w : w;
}
export function pointWords(G, full) {
  const route = A.routeOf(G.g);
  return t('sk.map.place', { who: whoOf(G), n: route.length, full, rungs: route.map(r => rungName(r).toLowerCase()).join(', '), set: t('sk.map.by.' + G.set) }) +
    (G.ledger.length ? ' · ' + t('sk.map.tries', { n: G.ledger.length }) : '');
}
const famKept = (f, full) => (f.kept.length ? f.kept.map(k => keptWords(k, full)).join(' · ') : '');
const iconSvg = cls => '<svg class="' + cls + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + esc(SELF.icon) + '"/></svg>';
const f1 = v => Math.round(v * 10) / 10;

/* the picture: W x H pixels; ph, a phone (one picture, the list of routes under it) */
export function mapHtml(Mo, W, H, ph) {
  const full = Mo.full, nc = Mo.cols.length, nr = Mo.rows.length, PH = ph ? Math.round(Math.max(220, Math.min(300, H * 0.56))) : H;
  const last = nc - 1, frontier = Mo.cols[last].k === 0;
  /* a desktop gives the empty column a little more room: the question's box stands in it */
  const L = ph ? 2 : 176, R = ph ? 2 : 10, T = ph ? 18 : 30, B = ph ? 24 : 52, wide = frontier && !ph ? 1.25 : 1, cw = (W - L - R) / (nc - 1 + wide), rh = (PH - T - B) / nr, gap = ph ? 2 : 3;
  const cwOf = c => (c === last ? cw * wide : cw), box = (c, r) => ({ x: L + c * cw + gap, y: T + r * rh + gap, w: cwOf(c) - 2 * gap, h: rh - 2 * gap });
  let back = '', mid = '', front = '', words = '';
  /* the families: a soft band round the cells their recipes stand in, named over it on a desktop */
  const F0 = Mo.fams.filter(f => f.c1 >= 0);
  for (const f of F0) { const a = box(f.c0, f.r0), b = box(f.c1, f.r1);
    back += '<rect class="fam f-' + f.id + '" x="' + f1(a.x - gap) + '" y="' + f1(a.y - gap) + '" width="' + f1(b.x + b.w - a.x + 2 * gap) + '" height="' + f1(b.y + b.h - a.y + 2 * gap) + '" rx="' + (ph ? 6 : 10) + '"/>';
    if (!ph) words += '<span class="sk-mapfam f-' + f.id + '" style="left:' + f1(a.x) + 'px;top:' + f1(a.y - gap - 22) + 'px;width:' + f1(b.x + b.w - a.x) + 'px">' + esc(t('sk.map.fam.' + f.id)) + '</span>'; }
  /* the cells: how many recipes could stand there, what stands there */
  const pts = [];
  for (const cell of Mo.cells) {
    const b = box(cell.c, cell.r), none = !cell.recipes;
    back += '<rect class="cell' + (none ? ' none' : '') + (cell.k === 0 ? ' few' + (ph ? '' : ' under') : '') + '" data-cell="' + cell.c + ',' + cell.r + '" x="' + f1(b.x) + '" y="' + f1(b.y) + '" width="' + f1(b.w) + '" height="' + f1(b.h) + '" rx="' + (ph ? 4 : 6) + '"/>';
    const head = ph ? (cell.recipes ? fmtNum(cell.recipes) : '–') : none ? (cell.k === 0 ? t('sk.map.cellFew') : t('sk.map.cellNone')) : cw < 250 ? t('sk.map.cellShort', { r: fmtNum(cell.recipes) }) : t('sk.map.cell', { r: fmtNum(cell.recipes), b: cell.built, a: cell.attempts });
    if (!(frontier && cell.c === last && !ph)) mid += '<text class="ch' + (none ? ' none' : '') + '" x="' + f1(ph ? b.x + b.w - 4 : b.x + 8) + '" y="' + f1(b.y + (ph ? 11 : b.h < 60 ? 12 : 15)) + '"' + (ph ? ' text-anchor="end"' : '') + '>' + esc(head) + '</text>';
    if (ph && cell.c === 0) mid += '<text class="rl" x="' + f1(b.x + 4) + '" y="' + f1(b.y + 11) + '">' + esc(t('sk.map.short.' + cell.set)) + '</text>';
    /* the points, from the bottom left; today's computer alone on the bottom line of its cell, with its name */
    const top = ph ? 16 : 22, s = ph ? 15 : Math.max(14, Math.min(22, (b.h - top - 12) / 2)), x0 = b.x + (ph ? 9 : 14), y0 = b.y + b.h - (ph ? 9 : 13), nx = Math.max(1, Math.floor((b.w - (ph ? 10 : 20)) / s) + 1), ny = Math.max(1, Math.floor((b.h - top - (ph ? 8 : 12)) / s) + 1);
    const G = cell.groups, td = G.find(g => g.today), rest = G.filter(g => !g.today), lines = td && ny > 1 ? 1 : 0, room = nx * (ny - lines);
    /* few in a cell (a desktop): one a line, each named beside it */
    const named = !ph && rest.length && rest.length <= ny - lines;
    const shown = rest.length > room ? rest.slice(0, Math.max(0, room - 2)) : rest, more = rest.length - shown.length;   /* the count takes two places */
    if (td) pts.push({ G: td, x: x0, y: y0, label: ph ? t('sk.map.todayShort') : t('sk.map.today'), cls: 'tl', max: b.w - 30, sp: s });
    shown.forEach((g, i) => { const col = named ? 0 : i % nx, row = (named ? i : Math.floor(i / nx)) + lines; pts.push({ G: g, x: x0 + col * s, y: y0 - row * s, label: named ? whoOf(g) : '', max: b.w - 34, sp: s }); });
    if (more > 0) { const i = shown.length, col = i % nx, row = Math.floor(i / nx) + lines; mid += '<text class="more" x="' + f1(x0 + col * s - 5) + '" y="' + f1(y0 - row * s + 4) + '">' + esc(t('sk.map.more', { n: more })) + '</text>'; }
  }
  /* the next big question: from today's computer up and to the right, to the corner nobody reaches */
  /* (a desktop: the question's box stands the height of the empty column, its words at the top) */
  const q = box(last, 0), q2 = frontier && !ph ? box(last, nr - 1) : q, td = pts.find(p => p.G.today), qx = q.x + (ph ? q.w / 2 : 0), qy = ph ? q.y + q.h / 2 + 10 : q.y + q.h;
  if (td) { const ax = td.x + 10, ay = td.y - 10, mx = (ax + qx) / 2 + (qy - ay) * 0.12, my = (ay + qy) / 2 + (qx - ax) * 0.12;
    back += '<path class="next" d="M' + f1(ax) + ',' + f1(ay) + ' Q' + f1(mx) + ',' + f1(my) + ' ' + f1(qx) + ',' + f1(qy) + '"/>'; }
  if (frontier && !ph) words += '<a class="sk-mapq" href="#/q/' + SELF.id + '" style="left:' + f1(q.x) + 'px;top:' + f1(q.y) + 'px;width:' + f1(q.w) + 'px;height:' + f1(q2.y + q2.h - q.y) + 'px">' +
    '<span class="k">' + iconSvg('qi') + esc(t('sk.map.next')) + '</span><b>' + esc(t(SELF.word)) + '</b><small>' + esc(t('sk.map.top', { r: fmtNum(Mo.top.recipes), b: Mo.top.built, a: Mo.top.attempts })) + (q2.y + q2.h - q.y < 190 ? '' : ' ' + esc(t('sk.map.corner'))) + '</small></a>';   /* a short box (a narrow desktop): how empty, without the corner's own line */
  else words += '<a class="sk-mapq ph" href="#/q/' + SELF.id + '" style="left:' + f1(q.x + q.w / 2 - 15) + 'px;top:' + f1(q.y + q.h / 2 - 15) + 'px" aria-label="' + esc(t('sk.map.next') + ': ' + t(SELF.word)) + '">' + iconSvg('qi') + '</a>';
  /* the points: built filled, its outline the evidence behind it (field.js pointEv); an attempt kept in the ledger open,
     an agent's a diamond; yours in the lab's blue */
  for (const p of pts) { const G = p.G, r0 = ph ? 3.6 : p.sp < 18 ? 4 : 5, ev = G.built ? pointEv(G.built) : null, agent = !G.built && G.ledger.some(a => a.agent);
    let g = '<circle class="hit" cx="' + f1(p.x) + '" cy="' + f1(p.y) + '" r="' + (ph ? 8 : 10) + '"/>';
    if (G.built) g += '<circle class="b" cx="' + f1(p.x) + '" cy="' + f1(p.y) + '" r="' + r0 + '"/>' + (ev ? '<circle class="ev ' + ev + '" cx="' + f1(p.x) + '" cy="' + f1(p.y) + '" r="' + (r0 + 2.6) + '"/>' : '');
    else if (G.ledger.length) g += agent ? '<rect class="l a" x="' + f1(p.x - r0 * 0.8) + '" y="' + f1(p.y - r0 * 0.8) + '" width="' + f1(r0 * 1.6) + '" height="' + f1(r0 * 1.6) + '" transform="rotate(45 ' + f1(p.x) + ' ' + f1(p.y) + ')"/>' : '<circle class="l" cx="' + f1(p.x) + '" cy="' + f1(p.y) + '" r="' + (r0 - 0.6) + '"/>';
    if (G.mine) g += G.built || G.ledger.length ? '<circle class="me ring" cx="' + f1(p.x) + '" cy="' + f1(p.y) + '" r="' + (r0 + (ev ? 6 : 4.5)) + '"/>' : '<circle class="me" cx="' + f1(p.x) + '" cy="' + f1(p.y) + '" r="' + (r0 + 1) + '"/>';
    /* today's computer and yours on it: one line, yours in blue (a phone: its blue ring alone, the key under the picture says it) */
    if (p.label) { const w = p.max ? Math.max(4, Math.floor(p.max / 6.6)) : 40, s = p.label.length > w ? p.label.slice(0, w - 1) + '…' : p.label, yt = ' · ' + t('sk.field.yours'), you = G.today && G.mine && !ph && s.length + yt.length <= w;
      g += '<text class="pl' + (p.cls ? ' ' + p.cls : '') + '" x="' + f1(p.x + (G.mine ? 13 : 11)) + '" y="' + f1(p.y + 4) + '">' + esc(s) + (you ? '<tspan class="yt">' + esc(yt) + '</tspan>' : '') + '</text>'; }
    if (G.mine && !p.label) g += '<text class="yl" x="' + f1(p.x) + '" y="' + f1(p.y - r0 - (ph ? 6 : 9)) + '" text-anchor="middle">' + esc(t('sk.field.yours')) + '</text>';
    front += '<g class="pt" role="button" tabindex="0" data-pt="' + esc(G.key) + '" data-cell="' + G.c + ',' + G.r + '"' + (G.built ? ' data-built=""' : '') + (G.mine ? ' data-mine=""' : '') + (G.today ? ' data-today=""' : '') +
      ' aria-label="' + esc(pointWords(G, full)) + '">' + g + '</g>'; }
  /* the axes: across, the rungs kept; up, when the structure is set (row names at the left on a desktop) */
  const y1 = T + nr * rh, x1 = W - R;
  mid += '<path class="ax" d="M' + f1(L) + ',' + f1(y1 + 3) + 'H' + f1(x1 - 2) + 'm-6,-4l6,4l-6,4"/>';
  Mo.cols.forEach((col, c) => { mid += '<text class="cl" x="' + f1(L + c * cw + cwOf(c) / 2) + '" y="' + f1(y1 + (ph ? 16 : 19)) + '" text-anchor="middle">' + esc(ph ? (col.k ? t('sk.map.keptShort', { n: col.k }) : t('sk.map.fewShort')) : keptWords(col.k, full)) + '</text>'; });
  if (!ph) {
    mid += '<path class="ax" d="M' + f1(L - 3) + ',' + f1(y1 + 3) + 'V' + f1(T + 2) + 'm-4,6l4,-6l4,6"/>';
    Mo.rows.forEach((set, r) => { const y = T + r * rh + rh / 2; mid += '<text class="rl" x="' + f1(L - 12) + '" y="' + f1(y - 2) + '" text-anchor="end">' + esc(t('sk.map.set.' + set)) + '</text><text class="rs" x="' + f1(L - 12) + '" y="' + f1(y + 13) + '" text-anchor="end">' + esc(t('sk.map.sub.' + set)) + '</text>'; });
    mid += '<text class="at" x="' + f1(L - 12) + '" y="' + f1(T - 10) + '" text-anchor="end">' + esc(t('sk.map.up')) + '</text><text class="at" x="' + f1(L - 12) + '" y="' + f1(y1 + 19) + '" text-anchor="end">' + esc(t('sk.map.across')) + '</text>';
  } else mid += '<text class="at" x="' + f1(L + 2) + '" y="' + f1(T - 6) + '">' + esc(t('sk.map.upShort')) + '</text>';
  const svg = '<svg class="sk-mapsvg" width="' + f1(W) + '" height="' + PH + '" viewBox="0 0 ' + f1(W) + ' ' + PH + '" role="group" aria-label="' + esc(t('sk.map.aria')) + '">' + back + mid + front + '</svg>';
  const pic = '<div class="sk-mappic" style="height:' + PH + 'px">' + svg + words + '</div>';
  /* under it on a desktop, the key and the family not on the map; on a phone, the list of routes */
  const key = '<span class="kb">' + esc(t('sk.map.key.built')) + '</span><span class="kl">' + esc(t('sk.map.key.ledger')) + '</span><span class="ka">' + esc(t('sk.map.key.agent')) + '</span><span class="km">' + esc(t('sk.field.yours')) + '</span>';
  const off = Mo.fams.filter(f => f.c1 < 0);
  if (!ph) return pic + '<p class="sk-mapkey" style="left:' + L + 'px">' + key + off.map(f => '<span class="kf">' + esc(t('sk.map.fam.' + f.id) + ': ' + t('sk.map.famNone')) + '</span>').join('') + '</p><p class="sk-mapsay" style="left:' + L + 'px" aria-live="polite" hidden></p>';
  const li = f => '<li class="f-' + f.id + (f.c1 < 0 ? ' off' : '') + '"><i></i><b>' + esc(t('sk.map.fam.' + f.id)) + '</b><span>' + esc(f.c1 < 0 ? t('sk.map.famNone') : t('sk.map.route', { kept: famKept(f, full), r: fmtNum(f.recipes), b: f.built, a: f.attempts })) + '</span></li>';
  return pic + '<p class="sk-mapkey ph">' + key + '</p><p class="sk-mapsay" aria-live="polite" hidden></p><ol class="sk-maproutes"><li class="q"><a href="#/q/' + SELF.id + '">' + iconSvg('qi') + '<b>' + esc(t('sk.map.next')) + '</b><span>' + esc(t(SELF.word)) + '</span></a><small>' + esc(t('sk.map.top', { r: fmtNum(Mo.top.recipes), b: Mo.top.built, a: Mo.top.attempts }) + ' ' + t('sk.map.corner')) + '</small></li>' +
    Mo.fams.map(li).join('') + '</ol>';
}

/* the map on the field: drawn again only when your recipe or the room changes. hooks: open(key) a point's recipe,
   inward() the wheel turned in (to your niche on the sheet) */
export function createMap(el, hooks = {}) {
  let Mo = null, mk = null, key = '';
  const say = s => { const p = el.querySelector('.sk-mapsay'), k = el.querySelector('.sk-mapkey:not(.ph)'); if (!p) return; p.hidden = !s; p.textContent = s || ''; if (k) k.hidden = !!s; };
  const ptOf = e => (e.target && e.target.closest ? e.target.closest('[data-pt]') : null);
  el.addEventListener('click', e => { const p = ptOf(e); if (p && hooks.open) hooks.open(p.dataset.pt); });
  el.addEventListener('keydown', e => { const p = ptOf(e); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (hooks.open) hooks.open(p.dataset.pt); } });
  el.addEventListener('pointerover', e => { const p = ptOf(e); say(p ? p.getAttribute('aria-label') : ''); });
  el.addEventListener('pointerleave', () => say(''));
  el.addEventListener('focusin', e => { const p = ptOf(e); say(p ? p.getAttribute('aria-label') : ''); });
  el.addEventListener('focusout', () => say(''));
  el.addEventListener('wheel', e => { if (e.deltaY < 0 && hooks.inward) { e.preventDefault(); hooks.inward(); } }, { passive: false });
  return {
    draw(POP, mine, W, H, ph) {
      if (!(W > 0 && H > 0)) return;
      const m = mine ? mine.key : ''; if (m !== mk || !Mo) { Mo = mapModel(POP, mine); mk = m; key = ''; }
      const k = [Math.round(W), Math.round(H), ph].join(); if (k === key) return; key = k; el.innerHTML = mapHtml(Mo, W, H, ph);
    },
    model: () => Mo
  };
}
