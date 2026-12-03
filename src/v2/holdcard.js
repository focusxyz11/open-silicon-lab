/* A block's one card after the wall (#637; the owner chose form B of the prototype on 30 November 2026): what lights
   on its picture and the core question it earns. src/v2/hold.js builds each block's card (its name, the one thing true
   to notice in three short sentences, its thing to try, what people are trying) and fetches this with the first touch
   or once the camera is past the wall; its sheet is src/styles/holdcard.css.
   No numbers tie the card to the picture: the part a sentence is about lights on the picture while the pointer or the
   keyboard's focus is on that sentence (CARD_PARTS below: a rectangle in per cent of the plate, or a control of
   the plate by its selector). The core question is earned: it comes only once the block has been tried,
   as the lab's lens mark beside the part it is about, and it opens the question's card (#/q/<id>). Levels and eras have
   no question, so no mark. The question's words stand beside its mark for eight seconds as it is earned, then fold into
   it (as the lab's marks on a phone carry no words); the pointer or the keyboard's focus on the mark brings them back.
   The leak wall's card has two sides (#734): the ways past it, and what is ruled out (src/v2/holdruled.js, fetched when
   that side is first opened).
   cards({ secs, plates }) wires every block's card and picture; it returns once its sheet is in. */
import { needStyles } from '../core/styles.js';
import { t } from '../core/i18n.js';
import { w, h, S, PW, PHONE, onChange, ORDER, TICK } from './holdkit.js';
import { QUESTIONS } from '../data/frame.js';

/* ---- a block's one card after the wall (#637): the part of its picture each of its three
   sentences is about (1, 2, 3), its thing to try (try), and where its core question's mark stands once it is tried (q).
   A part is a rectangle in per cent of the plate, [left, top, width, height], where the picture stands at rest (as
   src/v2/holdplates.js and holdisle.js draw it), or one of the plate's controls by its selector; q is a point, beside
   the part the question is about (MARKS in src/data/frame.js), on the picture's free side. Levels and eras have no
   question ---- */
const CARD_PARTS = {
  leak: { 1: [32, 53.2, 36, 8.6], 2: [36.6, 42, 26.8, 14], 3: [5, 83.5, 90, 13.5], try: 'input.rng', q: [69, 49] },
  distance: { 1: [6.4, 15.4, 37.2, 35.2], 2: [56.4, 44.4, 37.2, 38.2], 3: [8, 82, 84, 9], try: '.seg', q: [50, 26] },
  power: { 1: [17, 62, 17, 21], 2: [34, 42, 32, 21], 3: [66, 42, 17, 41], try: '[tabindex="0"]', q: [93, 52] },
  price: { 1: [10, 52, 38, 40], 2: [11, 13, 77, 78], 3: [60, 13, 28, 12], try: '.seg', q: [94, 40] },
  next: { 1: [10, 35, 9, 54], 2: [20.5, 23, 9, 66], 3: [42, 21, 50, 69], try: '.pbtn', q: [36, 13] },
  levels: { 1: '.seg button:nth-child(1)', 2: '.seg button:nth-child(2)', 3: '.seg button:nth-child(4)', try: [12, 12, 76, 72] },
  eras: { 1: [10, 22, 80, 58], 2: [6, 2, 45, 14], 3: '.seg', try: '.seg' },
  arr: { 1: [8, 22, 84, 46], 2: [8, 3, 84, 11], 3: [25, 58, 50, 20], try: '.seg', q: [95, 45] },
  machine: { 1: '.seg', 2: [8, 26, 84, 30], 3: '.tri', try: [8, 26, 84, 30], q: [95, 62] },
  island: { 1: '.sk-r[data-rung=mind]', 2: '.sk-r[data-rung=chip]', 3: '.goin', try: '.sk-r[data-rung=atom]', q: [98, 52] }
};

/* when a block counts as tried: the four walls by their own dials; the next fifty years a rung down; the arrangements
   one picked; your machine a block's form changed or the agent asked; your stack a rung touched (kept for this visit) */
const touched = {};
const TRIED = {
  leak: () => S.tried.switch, distance: () => S.tried.memory, power: () => S.tried.power, price: () => S.tried.cost,
  next: () => S.next.at > 0, arr: () => Object.keys(S.arrSeen).length > 0, machine: () => !!S.agent || S.kept || Object.keys(S.forms).length > 0,
  island: () => touched.island
};

export function cards({ secs, plates }) {
  const styled = needStyles('holdcard'), syncs = [];
  for (const id of ORDER.slice(1)) {
    const P = CARD_PARTS[id], card = secs[id]._c[0], pl = plates[id]; if (!P || !card || !pl) continue;
    /* the light: the part a sentence is about, lit on the picture; no number, no line */
    const lit = h('div', 'pl-lit'); pl.ui.appendChild(lit);
    const light = k => { let r = k && P[k]; if (typeof r === 'string') { const e = pl.ui.querySelector(r), W = pl.ui.clientWidth, H = pl.ui.clientHeight; r = e && W && e.offsetWidth ? [e.offsetLeft / W * 100 - 1, e.offsetTop / H * 100 - 1, e.offsetWidth / W * 100 + 2, e.offsetHeight / H * 100 + 2] : null; }
      lit.classList.toggle('on', !!r); if (r) ['left', 'top', 'width', 'height'].forEach((p, i) => { lit.style[p] = r[i] + '%'; }); };
    const pt = e => { const s = e.target.closest && e.target.closest('[data-pt]'); return s && card.contains(s) ? s.dataset.pt : null; };
    card.addEventListener('mouseover', e => light(pt(e)));
    card.addEventListener('mouseleave', () => light(null));
    card.addEventListener('focusin', e => light(pt(e) || '1'));
    card.addEventListener('focusout', () => light(null));
    /* your stack is tried when a rung is touched */
    if (id === 'island') { const on = e => { if (!touched.island && e.target.closest && e.target.closest('.sk-r, .goin')) { touched.island = 1; sync(); } }; pl.ui.addEventListener('pointerover', on); pl.ui.addEventListener('focusin', on); }
    /* the question, earned: its mark beside its part once the block has been tried, opening its card. It stands in a
       .w-q, as the question on the page always has, so carrying the square into your stack takes it along (holdisle.js) */
    const q = PW[id].q, qd = q && QUESTIONS.find(x => x.id === q);
    if (!qd || !P.q) continue;
    const box = h('div', 'w-q'), mk = h('a', 'hq-mk', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + qd.icon + '"/></svg><span class="tip">' + t('home.q.' + q) + '</span>');
    mk.href = '#/q/' + q; mk.setAttribute('aria-label', t('home.q.' + q)); mk.style.left = P.q[0] + '%'; mk.style.top = P.q[1] + '%'; if (P.q[0] > 60) mk.classList.add('lt'); box.appendChild(mk); pl.ui.appendChild(box);
    let was = !!TRIED[id](), tm = 0;
    const paint = () => { const on = !!TRIED[id](); if (on && !was) { mk.classList.add('say'); clearTimeout(tm); tm = setTimeout(() => mk.classList.remove('say'), 8000); } was = on;
      mk.classList.toggle('on', on); mk.tabIndex = on ? 0 : -1; mk.setAttribute('aria-hidden', String(!on)); mk.classList.toggle('ph', PHONE()); card.classList.toggle('tried', on); };
    syncs.push(paint); paint();
  }
  /* the leak wall's two sides (#734): what people are trying to get past it, and what is ruled out, a press apart */
  const lw = secs.leak && secs.leak._c[0].querySelector('.w-ways');
  if (lw && lw.firstElementChild) { const sd = h('div', 'w-sd mono', '<button type="button" aria-pressed="true">' + w('card.past') + '</button><button type="button" aria-pressed="false" data-ruled>' + w('ruled.k') + '</button>'), rp = h('div', 'w-rl');
    rp.hidden = true; lw.firstElementChild.replaceWith(sd); lw.appendChild(rp);
    sd.onclick = e => { const b = e.target.closest('button'); if (!b) return; const r = b.hasAttribute('data-ruled'); [...sd.children].forEach(x => x.setAttribute('aria-pressed', String(x === b))); lw.classList.toggle('ruled', r); rp.hidden = !r;
      if (r && !rp.firstChild) import('./holdruled.js').then(m => m.show(rp)); }; }
  function sync() { syncs.forEach(f => f()); }
  /* a try does not always say so (a rung stepped down over time, an arrangement picked): looked at a few times a second */
  let n = 0; onChange(sync); TICK.push(() => { if (++n % 15 === 0) sync(); });
  return styled;
}
