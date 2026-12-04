/* Your design at Exact (#879, docs/CHIP.md "Your design at Exact"): the step where a real tool, from outside the lab,
   checks what you made. The site is static and runs no tool, so the step goes through the ledger: the studio makes the
   entry of your design (the kind design: its piece, its code, who made it and how AI was used) and gives the one link
   that opens it on GitHub as a pull request, the way every entry joins (src/v2/commons.js); once merged, the Reality Port
   (scripts/reality.mjs --ledger: a maintainer, an agent through the open port, or the night) runs Yosys on it and keeps
   the verdict as a reality entry; the studio reads it back from the replayed ledger (exactOf in src/engines/reality.js)
   and draws it: agrees or not, the tool and its version, its cells beside the lab's. Nothing here computes a verdict.

   exactHtml(S, d) the panel for the design d ({ p, code }, as the studio draws it), folded under the card's ways;
   exactOfRecord(record) the same for the studio's picture, which names the verdict beside your block;
   exactClick(ev, S, d, done) its buttons, true when it handled the click (done(redraw) when your state changed: save it,
   and draw the card again); exactNow(S, d) where the design stands, for the checks. */
import { t } from '../../core/i18n.js';
import { esc } from '../../core/esc.js';
import { settled } from '../../engines/ledger.js';
import { exactOf, partIdOf } from '../../engines/reality.js';
import { mark } from '../fid.js';
import { signHtml, signOf, keep, refusal, slipHtml, slipClick } from '../commons.js';

/* open or folded, it stays so as the card is drawn again; the last refusal of the check, said once under the form */
let open = false, no = null;

/* a design entry of yours, not merged yet, that makes this part */
const draftFor = (S, X) => (S.drafts || []).find(e => e && e.kind === 'design' && e.piece === X.piece && partIdOf(X.p, e.code) === X.part) || null;

/* where your design stands, with your drafts: the engine's state, or drafted (sent from here, not merged), or lab (the
   lab's own answer with no verdict recorded: CI's port checks it on every full run; nothing of yours to send) */
export function exactNow(S, d) {
  const X = exactOf(settled(), d && d.p, d && d.code), draft = X.state === 'open' ? draftFor(S, X) : null;
  const state = draft ? 'drafted' : X.state === 'open' && X.lab ? 'lab' : X.state;
  return Object.assign({}, X, { state, draft });
}

/* what the picture says of your block at Exact (src/v2/studio/draw.js): the design the record holds, read against the
   ledger; null inside the line, where the die is as made */
export const exactOfRecord = record => { const d = record && record.designed && record.designed.design; return d ? exactOf(settled(), d.p, d.code) : null; };

/* the verdict, drawn: the tool's cells beside the lab's, each a bar to the larger of the two */
function cellsHtml(e) {
  const tool = t('fid.tool.' + e.tool), most = Math.max(1, e.lab, e.outside), bar = (who, n, k) => '<div class="sdx-row ' + k + '"><span class="sdx-who">' + esc(who) + '</span><span class="sdx-bar"><i style="width:' + Math.round(100 * n / most) + '%"></i></span><span class="sdx-n">' + n + '</span></div>';
  return '<div class="sdx-cells" role="img" aria-label="' + esc(t('sd.x.cellsAria', { tool, outside: e.outside, lab: e.lab })) + '"><p class="kicker">' + esc(t('sd.x.cells')) + '</p>' +
    bar(tool + ' ' + e.version, e.outside, 'out') + bar(t('sd.x.labWho'), e.lab, 'lab') + '</div><p class="sdnote">' + esc(t('sd.x.cellsNote', { delta: e.delta })) + '</p>';
}

export function exactHtml(S, d) {
  const X = exactNow(S, d), e = X.entry, tool = e ? t('fid.tool.' + e.tool) : '';
  let body = '';
  if (X.state === 'checked') body = '<p class="sdx-verdict ok"><span class="sdx-glyph" aria-hidden="true">✓</span> ' + esc(t('sd.x.agrees', { tool, version: e.version })) + ' ' +
    mark({ f: 'checked', by: 'design', reality: { id: e.id, tool: e.tool, version: e.version, lab: e.lab, outside: e.outside } }) + '</p>' + cellsHtml(e);
  else if (X.state === 'differs') body = '<p class="sdx-verdict bad"><span class="sdx-glyph" aria-hidden="true">✗</span> ' + esc(t('sd.x.differs', { tool, version: e.version })) + '</p>' + cellsHtml(e);
  else if (X.state === 'waiting') body = '<p>' + esc(t('sd.x.waiting')) + '</p><p class="mono small sdx-id">' + esc(X.design.id) + '</p>';
  else if (X.state === 'drafted') body = '<p>' + esc(t('sd.x.drafted')) + '</p>' + slipHtml(S, X.draft.id);
  else if (X.state === 'open') body = '<p>' + esc(t('sd.x.open')) + '</p><div class="keep" data-exbox>' + signHtml(S, 'person') + (no ? '<p class="small bad">' + esc(no) + '</p>' : '') +
    '<button type="button" class="btn primary" data-exsend>' + esc(t('sd.x.send')) + '</button></div>';
  else body = '<p>' + esc(t('sd.x.' + X.state)) + '</p>';
  /* where the verdict comes from: the ledger, never this page */
  if (e) body += '<p class="small muted sdx-from">' + esc(t('sd.x.recorded')) + ' <span class="mono">' + esc(e.id) + '</span></p>';
  return '<details class="sdexact s-' + X.state + '" data-exact="' + X.state + '" data-expart="' + esc(X.part || '') + '"' + (open ? ' open' : '') + '><summary data-exsum><span class="sdx-k">' + esc(t('sd.x.k')) + '</span>' +
    '<span class="sdx-state">' + esc(t('sd.x.state.' + X.state)) + '</span></summary><div class="sdx-body">' + body + '</div></details>';
}

export function exactClick(ev, S, d, done) {
  const q = s => ev.target.closest(s);
  if (q('[data-exsum]')) { open = !q('.sdexact').open; return false; }
  const send = q('[data-exsend]');
  if (send) {
    ev.preventDefault();
    const X = exactNow(S, d); if (X.state !== 'open') return true;
    const title = t('design.proj.' + X.p + '.t'), k = keep(S, { kind: 'design', piece: X.piece, title, words: '', code: d.code }, title, signOf(send.closest('[data-exbox]')));
    no = k.ok ? null : refusal(k.r); open = true; done(true);
    return true;
  }
  if (q('.sdexact') && slipClick(ev, S, redraw => done(redraw))) return true;
  return false;
}
