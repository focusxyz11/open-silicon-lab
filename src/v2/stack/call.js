/* Predict, then reveal, on Your stack (#852, docs/ONE-WORLD.md §5; the prototype's option A, settled 6 December 2026):
   before the engine shows what your next change moves, you make your call, a mark on every energy rung (the gate, the
   chip, the mind: src/engines/calls.js CALLED), each dragged to the energy you think that rung will take after it. Then
   you make the change, any of them: a dial let go, a choice, the lab's dotted try (the ghost run). The engine's answer
   stands on the same track beside your mark, the gap drawn between them, and which rung moved most against the one you
   called. Nothing is scored right or wrong; the call is kept in your record (the optional calls of the chip record,
   src/engines/chiprecord.js). Named "call" because guess.js already means the dotted dials of the model's guesses.

   mountCall(root, { kept, keep }) -> { reveal(Ra, Rb, change), place(ctx), now(), close() }
     kept: the calls kept so far (none yet: the call opens by itself, the challenge before anything else); keep(c): one
     more call to keep. reveal is called by the view each time a change settles (view.js settle, never for a what-if):
     with a call made it shows the engine's answer, else it puts the last answer away. place puts the ladder at the foot
     of the picture, right of the card (on a phone, over the card's top edge), on your stack whole only.
   HTML over the canvas, words in the stack's area (sk.call.*), styles in src/styles/stack.css. */
import { t, fmtList } from '../../core/i18n.js';
import { esc } from '../../core/esc.js';
import { CALLED, SPAN, callFrom, callOf, keptOf } from '../../engines/calls.js';
import { rungName, fmtX } from './model.js';
import { howFar, WORD } from './diffs.js';

/* the dial: a hundred steps a decade, either way of no change */
const STEPS = 100, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const posOf = v => Math.round(clamp(STEPS * Math.log10(v) / SPAN, -STEPS, STEPS));
export const valueAt = x => 10 ** (SPAN * clamp(+x, -STEPS, STEPS) / STEPS);
const along = v => (50 + 50 * clamp(Math.log10(v) / SPAN, -1, 1)).toFixed(1);
/* how far, in the words of what moved most (diffs.js); no change said as such */
const far = v => (Math.abs(Math.log10(v)) < 0.002 ? t('sk.call.none') : howFar({ ratio: v }));
const LADDER = CALLED.slice().reverse();   /* drawn as the stack stands: the mind on top */

export function mountCall(root, { kept = [], keep = () => {} } = {}) {
  const box = document.createElement('section'); box.className = 'sk-call away';
  box.setAttribute('aria-label', t('sk.call.k'));
  root.appendChild(box);
  /* none kept yet: the call stands open by itself on a desktop, before anything else (on a phone, where it would cover
     the plates, its button waits under the atom: docs/PHONE.md), until a hand opens or closes it */
  let st = kept.length ? 'closed' : 'open', guess = callFrom(null), C = null, auto = !kept.length;
  const name = r => rungName(r), word = r => t(WORD[r + '.energy']);
  function rowOpen(r) {
    return '<div class="sk-crow" data-rung="' + r + '"><span class="sk-cname"><b>' + esc(name(r)) + '</b><small>' + esc(word(r)) + '</small></span>' +
      '<span class="sk-ctrack"><i class="one" aria-hidden="true"></i><input type="range" class="sk-cin" data-rung="' + r + '" min="' + -STEPS + '" max="' + STEPS + '" step="1" value="' + posOf(guess[r]) + '"' +
      ' aria-label="' + esc(t('sk.call.aria', { rung: name(r).toLowerCase() })) + '" aria-valuetext="' + esc(far(guess[r])) + '"></span><output>' + esc(far(guess[r])) + '</output></div>';
  }
  function rowShown(x) {
    const a = +along(x.guess), b = +along(x.ratio), apart = t('sk.call.gap', { x: fmtX(10 ** Math.abs(x.gap)) }), pair = t('sk.call.pair', { you: far(x.guess), it: far(x.ratio) });
    return '<div class="sk-crow shown' + (C.top.includes(x.rung) ? ' most' : '') + '" data-rung="' + x.rung + '" data-gap="' + x.gap.toFixed(3) + '" role="group" aria-label="' + esc(name(x.rung) + ': ' + pair + ' · ' + apart) + '">' +
      '<span class="sk-cname"><b>' + esc(name(x.rung)) + '</b><small>' + esc(word(x.rung)) + '</small></span>' +
      '<span class="sk-ctrack" aria-hidden="true"><i class="one"></i><u style="left:' + Math.min(a, b) + '%;width:' + Math.abs(a - b).toFixed(1) + '%"></u><i class="you" style="left:' + a + '%"></i><i class="it" style="left:' + b + '%"></i></span>' +
      '<output aria-hidden="true">' + esc(pair) + '</output></div>';
  }
  function render() {
    box.dataset.state = st;
    if (st === 'closed') { box.innerHTML = '<button type="button" class="sk-cbtn" data-call="open">' + esc(t('sk.call.open')) + '</button>'; return; }
    const head = '<div class="sk-chead"><b>' + esc(t(st === 'shown' ? 'sk.call.shownK' : 'sk.call.k')) + '</b>' + (st === 'shown' ? '<button type="button" class="sk-cbtn sk-cnext" data-call="next">' + esc(t('sk.call.next')) + '</button>' : '') +
      '<button type="button" class="sk-cx" data-call="x" aria-label="' + esc(t('sk.call.close')) + '">×</button></div>';
    if (st === 'open') { box.innerHTML = head + '<p class="sk-clead">' + esc(t('sk.call.lead')) + '</p>' + LADDER.map(rowOpen).join(''); return; }
    const the = r => t('sk.call.the', { rung: name(r).toLowerCase() }), most = fmtList(C.top.map(the)), say = C.same ? t('sk.call.same', { rung: most }) : C.yours ? t('sk.call.most', { rung: most, yours: the(C.yours) }) : t('sk.call.mostNone', { rung: most });
    box.innerHTML = head + LADDER.map(r => C.rungs.find(x => x.rung === r)).filter(Boolean).map(rowShown).join('') +
      '<p class="sk-csay" role="status">' + esc(say) + ' <small>' + esc(t('sk.call.kept')) + '</small></p>';
  }
  box.addEventListener('input', e => { const el = e.target; if (!el.classList.contains('sk-cin')) return; const r = el.dataset.rung; auto = false; guess[r] = valueAt(el.value);
    const o = el.closest('.sk-crow').querySelector('output'); o.textContent = far(guess[r]); el.setAttribute('aria-valuetext', far(guess[r])); });
  box.addEventListener('click', e => { const b = e.target.closest('[data-call]'); if (!b) return; e.stopPropagation(); auto = false;
    const k = b.dataset.call; if (k === 'x') st = 'closed'; else { st = 'open'; guess = callFrom(null); C = null; }
    render(); const f = box.querySelector(st === 'open' ? '.sk-cin' : '.sk-cbtn'); if (f && k !== 'x') f.focus(); });
  /* a change settled: with a call made, the engine's answer beside it (a change that moved no energy leaves the call
     waiting); with an answer standing, the next change puts it away */
  function reveal(Ra, Rb, change) {
    if (st === 'shown') { st = 'closed'; C = null; auto = false; render(); return null; }
    if (st !== 'open') return null;
    const c = callOf(guess, Ra, Rb); if (!c) return null;
    C = c; st = 'shown'; render();
    const k = keptOf(c, change, new Date().toISOString()); if (k) keep(k);
    return c;
  }
  /* where it stands: your stack whole, at the foot of the picture right of the card (top: the window's edges the
     view leaves free; right: the card's side panel) */
  function place({ ok, lvl, mine, ph, vw, bot, right, top, vh, floor }) {
    const show = !!(ok && lvl === 'stack' && mine);
    if (auto && st !== 'shown' && (st === 'open') === !!ph) { st = ph ? 'closed' : 'open'; render(); }
    box.classList.toggle('away', !show); box.classList.toggle('ph', !!ph); if (!show) return;
    if (ph && st === 'closed') { box.style.right = 'auto'; box.style.left = '10px'; box.style.bottom = 'auto'; box.style.top = ((floor || top) + 8) + 'px'; box.style.maxHeight = ''; return; }
    box.style.top = 'auto';
    if (ph) { box.style.right = ''; box.style.left = ''; box.style.bottom = (bot + 6) + 'px'; box.style.maxHeight = Math.max(120, vh - bot - top - 12) + 'px'; return; }
    /* under the atom's plate (floor), over the line at the foot of the picture that says what happened */
    box.style.left = ''; box.style.right = (right + 18) + 'px'; box.style.bottom = '56px'; box.style.maxWidth = Math.max(260, vw - right - 36) + 'px'; box.style.maxHeight = Math.max(150, vh - 56 - (floor || top) - 10) + 'px';
  }
  /* for the smoke test: the state, your call and the engine's answer, each mark where it is drawn */
  function now() {
    const at = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    return { state: st, on: !box.classList.contains('away'), guess: Object.assign({}, guess), call: C ? { most: C.most, top: C.top.slice(), yours: C.yours, same: C.same, rungs: C.rungs.map(x => Object.assign({}, x)) } : null,
      rows: [...box.querySelectorAll('.sk-crow')].map(el => ({ rung: el.dataset.rung, text: el.textContent, you: el.querySelector('.you') ? at(el.querySelector('.you')) : null, it: el.querySelector('.it') ? at(el.querySelector('.it')) : null })) };
  }
  const close = () => { st = 'closed'; C = null; auto = false; render(); };
  render();
  return { reveal, place, now, close, open: () => { st = 'open'; auto = false; guess = callFrom(null); C = null; render(); }, set: (r, v) => { if (CALLED.includes(r)) { guess[r] = callFrom({ [r]: v })[r]; if (st === 'open') render(); } } };
}

/* what a change changed, from the two carries: each fine setting and gene that differs, [before, after] */
export function changeOf(Ra, Rb) {
  const o = {}, put = (pre, a, b) => { if (!a || !b) return; for (const k of Object.keys(b)) if (typeof b[k] !== 'object' && a[k] !== b[k]) o[pre + k] = [a[k], b[k]]; };
  if (Ra && Rb) { put('', Ra.fine, Rb.fine); put('g:', Ra.recipe, Rb.recipe); }
  return o;
}
