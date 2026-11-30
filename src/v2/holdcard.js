/* A prototype for #637 (needs-owner; the night of 30 November 2026 took the default, option 2): after the wall, one
   card per block instead of three panels with numbered badges. Only the leak, and only with ?card=1 in the address, so
   today's form (A) and this one (B) can be compared on the same build; every other block is unchanged. Fetched by
   src/v2/hold.js only with ?card=1, with its own sheet (src/styles/holdcard.css), so the first page's budgets are
   untouched.
   Form B: one glass card over the picture's free side (hold.js moves the picture aside to give it room): the block's
   name in the display face, the one thing true to notice in three short sentences, the thing to try (its control
   stays on the picture), where it is played for real, and what people are trying as one line of chips at its foot.
   No numbers tie the card to the picture: the part a sentence is about lights on the picture while the pointer is on
   that sentence (with the keyboard, focus in the card lights the leak itself). The core question is earned: it comes
   only after a try (S.tried), as the lens mark the lab uses elsewhere, beside the part it is about (MARKS in
   src/data/frame.js: at the switch, physics is about the gate), and it opens the question's card (#/q/<id>).
   oneCard({ sec, plate }) replaces the leak section's cards with the one card and puts the light and the mark on the
   plate; it returns a promise that resolves once its sheet is in. Words: hd.card.* (English only in this prototype; the other languages carry the English for now). */
import { t } from '../core/i18n.js';
import { needStyles } from '../core/styles.js';
import { w, h, S, nf, lab, onChange, fillWays, PHONE } from './holdkit.js';
import { QUESTIONS, MARKS } from '../data/frame.js';
import { CARDS2 } from '../core/cards2.js';

/* the leak's picture, the parts its card speaks of, in per cent of the plate (the transistor seen from the side as
   src/v2/holdplates.js bigT draws it: its channel, its gate, the row of transistors at 0 under it; and the control) */
const PARTS = { leak: [32, 53.2, 36, 8.6], gate: [36.6, 42, 26.8, 14], row: [5, 83.5, 90, 13.5], knob: [6, 2, 88, 14.5] };
/* the leak is met at the switch, and its core question, physics, is about the gate there (MARKS.switch.physics) */
const LEVEL = 'switch', Q = 'physics', TRIED = 'switch';

export function oneCard({ sec, plate }) {
  const styled = needStyles('holdcard');
  const kick = CARDS2 ? '<div class="w-k mono c2-kk"><b>' + w('card.kind') + '</b>' + w('walls.n', { n: 1 }) + '</div>' : '<div class="w-k mono viol">✕ 01 · ' + w('walls.n', { n: 1 }) + '</div>';
  const card = h('div', 'card l one', '<div class="w-head">' + kick + '<h2 class="w-h anton">' + w('wall.switch.t') + '</h2></div>' +
    '<p class="w-d one-d">' + ['leak', 'gate', 'row'].map((p, i) => '<span data-pt="' + p + '">' + w('card.leak.' + (i + 1)) + '</span>').join(' ') + '</p>' +
    '<div class="one-try" data-pt="knob"><div class="w-k mono"><i></i>' + w('try.k') + '</div><p class="w-p">' + w('card.leak.try') + '</p><p class="one-out" aria-live="polite"></p></div>' +
    (CARDS2 ? '<p class="c2-src"><span class="mono">' + w('card.src') + '</span> ' + w('wall.switch.phys') + '</p>' : '') +
    lab(w('play') + ': ' + w('w.switch.lab'), '#/dive/switch') +
    '<div class="w-ways one-ways"><span class="mono">' + w('card.ways') + '</span><div class="chips">' +
    [['switches', 'lab'], ['pbits', 'lab']].map(([id, st]) => '<button type="button" data-way="' + id + '" data-st="' + st + '" aria-expanded="false" hidden><small class="' + st + '">' + w('status.' + st) + '</small><b></b><span></span></button>').join('') +
    '</div><p class="chip-d" hidden></p></div>');
  sec.replaceChildren(card, h('div', 'tail'));
  sec._c = [card, card, null]; sec._one = 1;
  /* the chips: one line; a tap says what that one is, under them */
  const cd = card.querySelector('.chip-d');
  card.querySelector('.chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; const on = b.getAttribute('aria-expanded') !== 'true';
    card.querySelectorAll('.chips button').forEach(x => x.setAttribute('aria-expanded', String(x === b && on)));
    cd.hidden = !on; if (on) cd.innerHTML = '<small class="mono">' + w('status.' + b.dataset.st) + '</small> ' + b.querySelector('span').innerHTML; };
  fillWays();

  /* the light: the part a sentence is about, lit on the picture */
  const lit = h('div', 'pl-lit'); plate.ui.appendChild(lit);
  const light = p => { const r = p && PARTS[p]; lit.classList.toggle('on', !!r); if (r) { lit.style.left = r[0] + '%'; lit.style.top = r[1] + '%'; lit.style.width = r[2] + '%'; lit.style.height = r[3] + '%'; } };
  card.addEventListener('mouseover', e => { const s = e.target.closest('[data-pt]'); light(s ? s.dataset.pt : null); });
  card.addEventListener('mouseleave', () => light(null));
  card.addEventListener('focusin', e => { const s = e.target.closest('[data-pt]'); light(s ? s.dataset.pt : 'leak'); });
  card.addEventListener('focusout', () => light(null));

  /* the question, earned: its mark beside its part once the leak has been tried, opening its card */
  const qd = QUESTIONS.find(q => q.id === Q), part = PARTS[MARKS[LEVEL][Q]];
  const mk = h('a', 'hq-mk', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + qd.icon + '"/></svg><span class="tip">' + t(qd.word) + '</span>');
  mk.href = '#/q/' + Q; mk.setAttribute('aria-label', t(qd.word)); mk.style.left = part[0] + part[2] + 5.4 + '%'; mk.style.top = part[1] + part[3] / 2 + '%'; plate.ui.appendChild(mk);
  const out = card.querySelector('.one-out');
  /* on a phone, where the lab's marks carry no words, the question's words show for a few seconds as it is earned */
  let was = !!S.tried[TRIED], sayTm = 0;
  const sync = () => { const on = !!S.tried[TRIED]; if (on && !was) { mk.classList.add('say'); clearTimeout(sayTm); sayTm = setTimeout(() => mk.classList.remove('say'), 8000); } was = on; mk.classList.toggle('on', on); mk.tabIndex = on ? 0 : -1; mk.setAttribute('aria-hidden', String(!on)); card.classList.toggle('tried', on); mk.classList.toggle('ph', PHONE());
    out.innerHTML = S.leak ? w('card.leak.out', { n: nf(Math.pow(10, S.leak / 60)), mv: S.leak }) : ''; };
  onChange(sync); sync();
  plate.ui.querySelector('input.rng').addEventListener('input', sync);
  /* the page lays itself out again once the card's sheet is in (its headline is fitted to the card's width) */
  return styled;
}
