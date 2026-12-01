/* A block's one card after the wall (#637; the owner chose form B of the prototype on 30 November 2026): what lights
   on its picture and the core question it earns. src/v2/hold.js builds each block's card (its name, the one thing true
   to notice in three short sentences, its thing to try, what people are trying) and fetches this with the first touch
   or once the camera is past the wall; its sheet is src/styles/holdcard.css.
   No numbers tie the card to the picture: the part a sentence is about lights on the picture while the pointer or the
   keyboard's focus is on that sentence (CARD_PARTS in src/data/hold.js: a rectangle in per cent of the plate, or a
   control of the plate by its selector). The core question is earned: it comes only once the block has been tried,
   as the lab's lens mark beside the part it is about, and it opens the question's card (#/q/<id>). Levels and eras have
   no question, so no mark. The question's words stand beside its mark for eight seconds as it is earned, then fold into
   it (as the lab's marks on a phone carry no words); the pointer or the keyboard's focus on the mark brings them back.
   cards({ secs, plates }) wires every block's card and picture; it returns once its sheet is in. */
import { needStyles } from '../core/styles.js';
import { t } from '../core/i18n.js';
import { h, S, PW, PHONE, onChange, ORDER, TICK } from './holdkit.js';
import { QUESTIONS } from '../data/frame.js';
import { CARD_PARTS } from '../data/hold.js';

/* when a block counts as tried: the four walls by their own dials; the next fifty years a rung down; the arrangements
   one picked; your machine a block's form changed or the agent asked; your stack a rung touched (kept for this visit) */
const touched = {};
const TRIED = {
  leak: () => S.tried.switch, distance: () => S.tried.memory, power: () => S.tried.power, price: () => S.tried.cost,
  next: () => S.next.at > 0 || S.done.floor, arr: () => Object.keys(S.arrSeen).length > 0, machine: () => !!S.agent || S.kept || Object.keys(S.forms).length > 0,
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
  function sync() { syncs.forEach(f => f()); }
  /* a try does not always say so (a rung stepped down over time, an arrangement picked): looked at a few times a second */
  let n = 0; onChange(sync); TICK.push(() => { if (++n % 15 === 0) sync(); });
  return styled;
}
