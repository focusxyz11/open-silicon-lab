/* The climb's keep step, written once for every row that climbs (#1236, #1253): the field's best, the line for your own
   setting (kept and credited, already there, below the bar, or what keeping it would do) and the signed keep button;
   then the click that keeps it and the slip's own buttons. A row gives only its own measure words and its own bar
   branch; the engine's judgment is src/engines/ledger.js (climbsAt, climbWould), the entry and its slip src/v2/commons.js. */
import { esc } from '../core/esc.js';
import { t, fmtNum } from '../core/i18n.js';
import { LEVELS } from '../data/levels.js';
import { climbsAt, climbWould, CLIMB_CREDIT } from '../engines/ledger.js';
import { world } from './game.js';
import { signHtml, signOf, keep, refusal, slipHtml, slipClick } from './commons.js';

/* c: { S, row, judge, plan, measure(j), below (word), bar (word, optional: a row whose way can fall short of the bar), no (the last refusal), cls (the row's own class) } */
const n = (v, d = 0) => fmtNum(+v, { maximumFractionDigits: d, minimumFractionDigits: d });

export function climbKeepHtml(c) {
  const Wd = world(c.S), F = climbsAt(Wd, c.row, c.judge), B = F.best, me = climbWould(Wd, c.row, c.judge, c.plan);
  let h = '<div class="lvkeep' + (c.cls ? ' ' + c.cls : '') + '" data-lvfield="' + c.row + '"><p class="kicker">' + esc(t('fid.grid.climb.k')) + '</p><p class="small">' +
    esc(B ? t('fid.grid.climb.best', { by: B.by, level: t(LEVELS.find(L => L.id === B.j.at).name), m: c.measure(B.j) }) : t('fid.grid.climb.none')) + (F.all.length ? ' ' + esc(t('fid.grid.climb.n', { n: n(F.all.length), f: n(F.front.length) })) : '') + '</p>';
  const kept = me.same, mine = kept && kept.draft;
  if (mine) return h + '<p class="small' + (kept.credited ? ' good' : '') + '" data-lvkept="' + (kept.credited ? 'yes' : 'no') + '">' + esc(t(kept.credited ? 'fid.grid.climb.yes' : 'fid.grid.climb.no')) + '</p>' + slipHtml(c.S, kept.id) + '</div>';
  if (kept) return h + '<p class="small muted">' + esc(t('fid.grid.climb.there', { by: kept.by })) + '</p></div>';
  if (c.bar && me.state === 'bar') return h + '<p class="small muted">' + esc(t(c.bar)) + '</p></div>';
  if (!me.j || me.j.height < CLIMB_CREDIT) return h + '<p class="small muted">' + esc(t(c.below)) + '</p></div>';
  return h + '<p class="small" data-lvwould="' + (me.credited ? 'yes' : 'no') + '">' + esc(me.credited ? t('fid.grid.climb.would.yes') : t('fid.grid.climb.would.no', { by: me.beatenBy ? me.beatenBy.by : '' })) + '</p>' +
    '<div class="keep">' + signHtml(c.S) + (c.no ? '<p class="small bad">' + esc(c.no) + '</p>' : '') + '<button type="button" class="btn primary" data-lvkeep>' + esc(t('fid.grid.climb.keep')) + '</button></div></div>';
}

/* the click: the keep button (your setting as it stands, signed) or the slip's own buttons; true when it was the keep step's.
   c: { S, row, plan, save, redraw, no(refusal or null) } */
export function climbKeepClick(e, c) {
  const kb = e.target.closest('[data-lvkeep]');
  if (kb && c.S) { const r = keep(c.S, { kind: 'try', climb: c.row, plan: c.plan, words: '' }, 'climb ' + c.row, signOf(kb.closest('.lvkeep')));
    c.no(r.ok ? null : refusal(r.r)); if (r.ok && c.save) c.save(); c.redraw(); return true; }
  return !!(c.S && e.target.closest('.lvkeep') && slipClick(e, c.S, () => { if (c.save) c.save(); c.redraw(); }));
}
