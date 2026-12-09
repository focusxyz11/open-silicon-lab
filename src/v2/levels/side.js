/* The level view's side panel, one language for every row it draws (#876, #1201): the head (the thing and the level,
   its mark, its goal and its judge), the five parts, and the climb (src/engines/levels.js climb). The transistor's view
   (./view.js) and the flagship's machines (./machines.js) both build their panel from these, so the panel is written
   once; each passes what is its own (the mark, where a part or a judge leads, the climb's kicker).

   headHtml(thing, level, markHtml)        the kicker, the level's name with its mark, its goal and its judge
   partsHtml(part, hrefOf)                 the five parts, the one you hold current; hrefOf(partId) its address
   climbHtml(kicker, verdicts, hrefOf, openWord)
                                           the five judges in order with their verdicts, and where the climb stands;
                                           hrefOf(levelId) the level's address, or null where the row leaves it open
                                           (the frontier: drawn as such, with openWord's words, never as a link) */
import { esc } from '../../core/esc.js';
import { t } from '../../core/i18n.js';
import { LEVELS, PARTS } from '../../data/levels.js';
import { climb } from '../../engines/levels.js';

export function headHtml(thing, level, markHtml) {
  const L = LEVELS.find(x => x.id === level), i = LEVELS.indexOf(L);
  return '<p class="kicker">' + esc(t('fid.grid.v.k', { thing: t('fid.grid.thing.' + thing), i: i + 1 })) + '</p>' +
    '<h2 class="lvt">' + esc(t(L.name)) + ' ' + markHtml + '</h2>' +
    '<p class="lvgoal">' + esc(t('fid.grid.v.goal', { goal: t(L.goal), gives: t(L.gives) })) + '</p>' +
    '<p class="lvjudge"><span>' + esc(t('fid.grid.v.judge')) + '</span> ' + esc(t(L.judge)) + '</p>';
}

export const partsHtml = (part, hrefOf) => '<nav class="lvparts" aria-label="' + esc(t('fid.grid.v.parts')) + '">' +
  PARTS.map(P => '<a href="' + esc(hrefOf(P.id)) + '"' + (P.id === part ? ' aria-current="page"' : '') + '>' + esc(t(P.name)) + '</a>').join('') + '</nav>';

export function climbHtml(kicker, v, hrefOf, openWord) {
  const c = climb(v);
  return '<div class="lvclimb"><p class="kicker">' + esc(kicker) + '</p><ol>' + LEVELS.map(L => {
    const s = v[L.id] === true ? 'yes' : v[L.id] === false ? 'no' : 'open', a = hrefOf(L.id);
    return '<li class="' + s + (c.at === L.id ? ' at' : '') + '">' + (a ? '<a href="' + esc(a) + '">' + esc(t(L.judge)) + '</a>' : '<span class="lvm-front" title="' + esc(t(openWord.title)) + '">' + esc(t(L.judge)) + '</span>') +
      '<span>' + esc(t(a ? 'fid.grid.v.verdict.' + s : openWord.short)) + '</span></li>';
  }).join('') + '</ol><p class="small muted">' + esc(t('fid.grid.v.climb.' + c.verdict, { level: c.at ? t(LEVELS.find(L => L.id === c.at).name) : '', next: c.next ? t(LEVELS.find(L => L.id === c.next).name) : '' })) + '</p></div>';
}
