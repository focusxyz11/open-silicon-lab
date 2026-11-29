/* What moved most (#576, docs/ONE-WORLD.md §5): after a dial is let go, the two figures of your stack that moved most,
   each beside its rung, for a few seconds, then they fade (still: they show and go without fading). The engine compares
   the two carries (src/engines/path.js movedMost, stillOf); this file only words them and places them. A large rise
   reads as times (×281), a fall as a percentage, a chance in its own words (1 in 10⁵, was never); a figure that a
   visitor would expect to move and that barely did is named instead, with why. Never more than two. */
import { t } from '../../core/i18n.js';
import { esc } from '../../core/esc.js';
import { P, oneIn, fmtX, rungName } from './model.js';

/* the figure's own words, as the rung shows it (src/v2/stack/model.js see) */
const WORD = { 'gate.delay': 'sk.f.delay', 'gate.energy': 'sk.f.energy', 'gate.fail': 'sk.f.wrong', 'chip.clock': 'sk.f.clock', 'chip.energy': 'sk.f.perInstr',
  'machine.ips': 'sk.f.ips', 'machine.power': 'sk.f.power', 'mind.right': 'sk.f.right', 'mind.energy': 'sk.f.perAnswer', 'mind.aps': 'sk.f.aps' };
export const SHOW_MS = 4600;

/* how far, in words: a chance as it now stands; a rise of twice or more as times; a smaller rise or a fall as a share */
export function howFar(m) {
  if (m.chance) return oneIn(m.to);
  const r = m.ratio;
  if (r >= 2) return t('sk.diff.times', { x: fmtX(r) });
  if (r >= 1) return t('sk.diff.rise', { p: Math.max(1, Math.round((r - 1) * 100)) });
  const p = (1 - r) * 100;
  return t('sk.diff.fall', { p: p < 1 ? '<1' : p < 99 ? Math.round(p) : Math.min(99.9, Math.floor(p * 10) / 10) });
}
/* the two carries compared: the items to show, each { rung, field, b, word, tag, sub, still } */
export function diffsOf(Ra, Rb) {
  if (!Ra || !Rb || Ra === Rb) return [];
  const one = (m, tag, sub, still) => ({ rung: m.rung, field: m.field, b: howFar(m), word: t(WORD[m.rung + '.' + m.field]), tag, sub, still: !!still });
  const s = P.stillOf(Ra, Rb);
  if (s) return [one(s.moved, t('sk.diff.most'), ''), one(s.still, t('sk.diff.still'), t('sk.diff.why.' + s.why, { p: Math.round(100 * s.share) + '%' }), true)];
  return P.movedMost(Ra, Rb, 2).map((m, k) => one(m, k === 0 ? t('sk.diff.most') : '', m.chance ? t('sk.diff.was', { v: oneIn(m.from) }) : ''));
}
export function diffHtml(d) {
  return '<div class="sk-diff' + (d.still ? ' still' : '') + '" data-rung="' + esc(d.rung) + '"><i>' + esc(rungName(d.rung)) + '</i><b>' + esc(d.b) + '</b><span>' + esc(d.word) + '</span>' +
    (d.sub ? '<small>' + esc(d.sub) + '</small>' : '') + (d.tag ? '<em>' + esc(d.tag) + '</em>' : '') + '</div>';
}
