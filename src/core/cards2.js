/* #661's prototype (needs-owner): one card language for every card (docs/prototypes/cards2/DESIGN.md), only with
   ?cards=2 in the address, so today's cards and these can be compared on the same build. FORM: the core-question card
   in two directions, 'pic' (picture first, the default) and 'read' (reading first: ?cards=2&form=read). The sheet is
   src/styles/cards2.css, asked for by src/v2/app.js only then. Nothing here is part of the first page's budgets. */
const S = typeof location === 'undefined' ? '' : location.search;
export const CARDS2 = /[?&]cards=2(&|$)/.test(S);
export const FORM = /[?&]form=read(&|$)/.test(S) ? 'read' : 'pic';
if (CARDS2 && typeof document !== 'undefined') document.documentElement.classList.add('cards2', 'c2-' + FORM);
