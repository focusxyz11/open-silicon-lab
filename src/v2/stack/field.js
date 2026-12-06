/* The field of every attempt in words (docs/PATH.md step 6; #448): who holds a point and the credit it carries, what
   changed since your last visit (kept in this browser), and how agents explore it: through the open port, never run by
   the lab. The census and its rules are the population engine's (src/engines/population.js); this file only says them, every word
   t('sk.…') in src/i18n/en/stack.json. Written by Claude Opus 5.5 in the nightly build. */
import { t, fmtNum, fmtDate, fmtList } from '../../core/i18n.js';
import { esc } from '../../core/esc.js';
import { REPO } from '../../data/weave.js';
import { A, F, times } from './model.js';
import { factsNow } from '../../core/facts.js';
import { DAY_CAP } from '../../data/field.js';

const SEEN = 'osl-stack-seen';
const need = n => t('ar.need.' + n);
const away = d => (d === 1 ? t('sk.field.away1') : t('sk.field.away', { d }));
/* the landmarks on a built point (#495), by name, each one: several may share a recipe */
export const landmarkNames = a => (a.landmarks || [{ id: a.id }]).map(k => t('ar.known.' + k.id)).join(' · ');
/* a fact by its id, once src/data/facts.json has arrived (src/core/facts.js); nothing before */
export const factOf = id => (factsNow() || {})[id];
/* the evidence behind a built point's numbers, drawn as its outline (arch.js pointEvidence: the weakest of its
   landmarks'), and in words */
export const pointEv = a => (a && a.built && A.novelty(a.g) ? A.pointEvidence(a.landmarks, factOf) : null);
export const evWords = ev => (ev ? t('sk.ev.' + ev) : t('sk.ev.none'));
/* measured against claimed (#700, src/engines/arch.js energyEvidence), one renderer for Your stack's row
   (src/v2/stack/view.js evRow) and the field's landmark cards (#931): an option's energy against today's computer as
   two numbers drawn apart, what was measured solid, what is claimed dashed (as a landmark's outline, #495), the model's
   guess dotted where nothing is measured; the one the scores run on marked (runs), each with its source beside it.
   short (a phone): the side the scores run on only */
export const xOf = v => '×' + (v >= 100 ? fmtNum(Math.round(v)) : v >= 10 ? v.toFixed(0) : v.toFixed(2).replace(/0$/, ''));
export const xRange = s => (s.hi / s.lo > 1.05 ? xOf(s.lo) + '–' + xOf(s.hi).slice(1) : xOf(s.lo));
export function evSpans(E, short) {
  const src = id => { const f = factOf(id); return f ? '<small title="' + esc(f.label) + '">' + esc(f.source) + '</small>' : ''; };
  const one = (cls, words, s) => '<span class="sk-ev' + cls + '">' + esc(words) + (s ? ' ' + src(s.fact) : '') + '</span>';
  return (E.measured ? one('m runs', t('sk.ev.measured', { x: xRange(E.measured) }), E.measured) : one('g runs', t('sk.ev.guess', { x: xOf(E.value) }))) +
    (E.claimed && !short ? one('c', t('sk.ev.claimed', { x: xRange(E.claimed) }) + (E.claimed.without ? ' · ' + t('sk.ev.without.' + E.claimed.without) : ''), E.claimed) : '');
}
/* how many times the claim stands above the measurement (0 where one is missing) */
export const evApart = E => (E.measured && E.claimed ? E.claimed.lo / E.measured.lo : 0);
/* a point's carrier and where it computes, each with its two numbers where its fork has a source (measured or claimed):
   a fork with only the model's guess, and today's own option, show nothing */
const EV_GENES = ['carrier', 'where'];
function landEv(gene, option, short) {
  const E = A.energyEvidence(gene, option); if (!E || !(E.measured || E.claimed)) return '';
  const apart = evApart(E);
  return '<span class="sk-land sk-landev" data-gene="' + esc(gene) + '"><span class="sk-evhd">' + esc(t('sk.land.ev', { opt: t('ar.opt.' + gene + '.' + option) })) + '</span>' +
    '<span class="sk-evs">' + evSpans(E, short) + '</span>' +
    (short ? '' : '<small class="sk-evsay">' + esc(t('sk.land.runs.' + E.runs) + (apart >= 2 ? ' ' + t('sk.ev.apart', { n: fmtNum(Math.round(apart)) }) : '')) + '</small>') + '</span>';
}
/* each landmark on a point, for the card that opens it: its name, how far along, its fact's figure, the evidence behind
   it and its source, and the season it counts in the scores from if that is still to come; then the point's forked
   carrier and where it computes with their two numbers, once (every landmark on a point makes the same choices) */
export function landmarksHtml(L, short) {
  /* a phone gets less: each landmark's name, status and evidence, without its figure (and so without its source) */
  const one = k => { const f = k.fact && !short ? factOf(k.fact) : null, ev = A.landmarkEvidence(k, factOf), wait = (k.from || 1) > A.VERSION;
    return '<span class="sk-land"><b>' + esc(t('ar.known.' + k.id)) + '</b>, ' + esc(t('ar.st.' + k.status)) + (f ? ': ' + esc(f.value) : '') + ' (' + esc(evWords(ev)) + ')' +
      (f && f.url ? ' · <a href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.source) + '</a>' : '') + (wait ? ' · ' + esc(t('sk.land.waits', { n: k.from })) : '') + '</span>'; };
  return L.map(one).join('') + (L.length ? EV_GENES.map(x => landEv(x, L[0].g[x], short)).join('') : '') +
    (L.length > 1 ? '<span class="sk-land">' + esc(t('sk.land.share', { n: L.length })) + '</span>' : '');
}
/* who stands on a point, in a few words: the built recipe's landmarks, the entry's author (an agent said so), or you */
export function holder(a) {
  if (!a) return '';
  if (a.mine) return t('sk.field.yours');
  if (a.built) return landmarkNames(a);
  return a.agent ? t('sk.field.byAgent', { who: a.who }) : a.who;
}
/* the credit a point carries, for the line under a plot: first to try its recipe, or kept on a day */
export function credit(a) {
  if (!a || a.by !== 'ledger') return '';
  const c = a.first ? t('sk.field.firstBy', { who: holder(a), date: fmtDate(a.day) }) : t('sk.field.by', { who: holder(a) });
  /* the first to win a proposed purpose shares the credit with its proposer (#481) */
  return (a.firstFor || []).length ? c + ' · ' + t('sk.field.firstFor', { needs: fmtList(a.firstFor) }) : c;
}
/* the card under another recipe's stack: where it came from */
export function plotCard(a) {
  if (!a || a.by !== 'ledger') return t('sk.plot.ledger');
  return t(a.first ? 'sk.plot.firstBy' : 'sk.plot.keptBy', { who: holder(a), date: fmtDate(a.day), y: fmtNum(a.years) });
}

/* what changed since your last visit: read what this browser kept, then keep this visit (once a page load) */
export function sinceVisit(POP, cen, today) {
  let prev = null;
  try { prev = JSON.parse(localStorage.getItem(SEEN) || 'null'); } catch (e) { /* nothing kept */ }
  const info = F.since(prev, POP, cen);
  try { localStorage.setItem(SEEN, JSON.stringify(F.snapOf(POP, cen, today))); } catch (e) { /* not kept */ }
  return info;
}
export function sinceLine(info, POP, cen) {
  const kept = POP.filter(a => a.by === 'ledger' && !a.draft).length;
  /* a season with no attempt kept yet: what holds the niches, and what is open (#480) */
  if (info.first) return kept ? t('sk.since.first', { n: kept, c: F.champions(cen).length }) : t('sk.since.empty', { season: A.VERSION });
  const parts = [];
  /* a visit kept in an earlier season: that season closed, its champions kept as history */
  if (info.season != null) parts.push(t('sk.since.season', { was: info.season, season: A.VERSION }));
  if (info.fresh.length) parts.push(t('sk.since.fresh', { n: info.fresh.length, a: info.fresh.filter(a => a.agent).length }));
  if (info.deposed.length === 1) { const x = info.deposed[0]; parts.push(t('sk.since.deposed', { need: need(x.need), away: away(x.d), who: holder(x.now) })); }
  else if (info.deposed.length) parts.push(t('sk.since.deposedN', { n: info.deposed.length }));
  const when = info.at ? fmtDate(info.at) : '';
  return parts.length ? t('sk.since.head', { date: when }) + ' ' + fmtList(parts) + '.' : t('sk.since.none', { date: when });
}

/* the seasons (#480): closed seasons' champions, kept as history, and the attempts over their authors' day's cap. short
   (a phone): the latest closed season's champions counted, not named */
export function seasonLine(over, short) {
  const P = F.pastChampions(), parts = [];
  /* the latest closed season's first, and of it the community's champions: the chips someone has built still stand on the
     field, so they are named only when no attempt held a niche */
  const L = P.filter(c => !c.built), shown = (L.length ? L : P).slice().sort((a, b) => b.season - a.season).slice(0, 3);
  if (P.length && short) parts.push(t('sk.season.pastShort', { s: shown[0].season }));
  else if (P.length) parts.push(t('sk.season.past', { list: fmtList(shown.map(c => t('sk.season.champ', { who: c.built ? t('ar.known.' + c.id) : c.who, n: c.season, need: need(c.need), away: away(c.d) }))) }));
  if (over > 0) parts.push(t('sk.season.over', { n: over, cap: DAY_CAP }));
  return parts.join(' ');
}

/* how agents explore: from their own machines, through the open port; what they try comes back as entries */
export function portCard(POP) {
  const L = POP.filter(a => a.by === 'ledger' && !a.draft), ag = L.filter(a => a.agent).length;
  return '<div class="sk-port"><p>' + esc(t('sk.port.head')) + '</p><p class="n">' + esc(t('sk.port.count', { n: ag, all: L.length })) + '</p>' +
    '<p>' + esc(t('sk.port.how')) + ' <a href="' + esc(REPO + '/blob/main/docs/MCP.md') + '" target="_blank" rel="noopener">' + esc(t('sk.port.doc')) + '</a> · <code>' + esc(t('sk.port.cmd')) + '</code></p>' +
    '<button type="button" class="btn" data-port="x">' + esc(t('sk.agent.dismiss')) + '</button></div>';
}
/* a champion's words on the sheet: who holds it and how far it has come */
export const champWords = c => holder(c.a) + '  ' + times(c.now);
