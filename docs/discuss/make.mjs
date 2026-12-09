/* Writes the seventeen discussion threads, docs/discuss/<id>.md (#663), in one shape: the title and the question, a
   picture from the lab, why it matters, the question map (Mermaid), where to meet it in the lab, its branches, where to
   start, the field's open threads, how to take part. The words are the lab's own (src/i18n/en/: the card's qc.<id>.*,
   the meetings' frame.meet.*, the field's field.<k>.*), its data (src/data/frame.js MEETS and FILED,
   src/data/questions.js), its branches and the questions under them from their one home (src/data/cards.js MAP and the
   words qc.map.<id>.b.*, which the card's living map reads too, #757), the addresses the card itself gave
   (docs/discuss/<id>/ways.json, from capture.mjs), and only the short title and the thing to try and to notice are the
   discussions' own (start.mjs). Never an answer.

   node docs/discuss/make.mjs     (after capture.mjs whenever the card changes; the output is committed)

   Written by Claude Opus 5.5 in the nightly build of 1 December 2026. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { useTexts, t, has } from '../../src/core/i18n.js';
import { readWords } from '../../scripts/words.mjs';
import { QUESTIONS, MEETS, FILED } from '../../src/data/frame.js';
import { FIELD } from '../../src/data/questions.js';
import { CARDS, MAP, mapKey } from '../../src/data/cards.js';
import { START } from './start.mjs';

useTexts(readWords());
const DIR = new URL('./', import.meta.url);
const REPO = 'https://github.com/focusxyz11/open-silicon-lab';
const SITE = 'https://opensilicon.cc/';
export const RAW = 'https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/';
export const threadOf = id => REPO + '/discussions?discussions_q=label%3Aq%3A' + id;
const site = h => SITE + h;
const name = id => t('frame.q.' + id);
const quoteMm = s => '"' + String(s).replace(/"/g, '#quot;') + '"';
/* a question's branches as the card's map draws them: each its name, its question and the questions under it */
export const branchesOf = id => (MAP[id] || []).map(b => ({ id: b, name: t(mapKey(id, b)), q: t(mapKey(id, b, '.q')),
  more: [1, 2, 3].map(i => mapKey(id, b, '.m' + i)).filter(k => has(k)).map(k => t(k)) }));

export function thread(id) {
  const B = Object.assign({ branches: branchesOf(id) }, START[id]), C = CARDS[id], q = QUESTIONS.find(x => x.id === id);
  const meets = MEETS.filter(m => m.a === id || m.b === id).map(m => ({ id: m.a === id ? m.b : m.a, key: m.a + '.' + m.b }));
  const field = Object.entries(FILED.field).filter(([, v]) => v[0] === id).map(([k]) => k);
  const ways = existsSync(new URL(id + '/ways.json', DIR)) ? JSON.parse(readFileSync(new URL(id + '/ways.json', DIR), 'utf8')) : { card: '#/q/' + id };
  const pic = f => existsSync(new URL(id + '/' + f, DIR));
  const L = [];
  L.push('---', 'title: ' + name(id) + ': ' + B.short, 'label: q:' + id, '---', '');
  L.push('> **' + t(q.word) + '**', '');
  if (pic('before.png')) L.push('<p><img src="' + RAW + id + '/before.png" width="49%" alt="' + t('frame.q.' + id) + ', before"> <img src="' + RAW + id + '/card.png" width="49%" alt="' + t('frame.q.' + id) + ', after"></p>', '');
  else if (pic('card.png')) L.push('![' + name(id) + ': the picture on its card in the lab](' + RAW + id + '/card.png)', '');
  L.push('<sub>From the lab: the picture on this question\'s card, <a href="' + site(ways.card) + '">opensilicon.cc/' + ways.card + '</a>. ' + (pic('before.png') ? 'Left and right: the same field, a moment apart. ' : '') + 'Open it there and move it yourself.</sub>', '');
  L.push('*This thread is the lab\'s inbox for one of its seventeen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question\'s map.*', '');

  L.push('## Why it matters', '', t('qc.' + id + '.stand'), '');
  for (const k of ['chip', 'ai', 'beyond']) L.push('- **' + t('qc.ui.why.' + k) + ':** ' + t('qc.' + id + '.why.' + k));
  L.push('', '**Still open:** *' + (C.open ? t(C.open) : t('qc.' + id + '.open')) + '*', '');

  L.push('## The question map', '', 'The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.', '');
  L.push('```mermaid', 'flowchart LR');
  L.push('  Q((' + quoteMm(name(id)) + '))');
  B.branches.forEach((b, i) => L.push('  Q --> B' + i + '[' + quoteMm(b.name) + ']'));
  meets.forEach((m, i) => L.push('  Q -.-|' + quoteMm(t('frame.meet.' + m.key)) + '| R' + i + '([' + quoteMm(name(m.id)) + '])'));
  L.push('  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206', '  classDef r fill:transparent,stroke-dasharray:4 3', '  class Q q');
  if (meets.length) L.push('  class ' + meets.map((m, i) => 'R' + i).join(',') + ' r');
  L.push('```', '');
  if (meets.length) {
    L.push('**It meets** (each opens that question\'s thread):', '');
    for (const m of meets) L.push('- [' + name(m.id) + '](' + threadOf(m.id) + '): ' + t('frame.meet.' + m.key) + (has('frame.meet.' + m.key + '.q') ? '. *' + t('frame.meet.' + m.key + '.q') + '*' : ''));
    L.push('');
  }

  L.push('## Meet it in the lab', '');
  const thumbs = [['card', ways.card, 'This question\'s card'], ['level', ways.level && ways.level.href, ways.level && (ways.level.name + ', ' + ways.level.place + ', looking through this question')], ['stack', ways.rung && ways.rung.href, ways.rung && ('Your stack: ' + ways.rung.name)]];
  const small = thumbs.filter(([k, h]) => h && k !== 'card' && pic(k + '.png'));
  if (small.length) { L.push('<p>' + small.map(([k, h, s]) => '<a href="' + site(h) + '"><img src="' + RAW + id + '/' + k + '.png" width="' + (small.length > 2 ? 32 : 49) + '%" alt="' + s + '"></a>').join(' ') + '</p>', ''); }
  for (const [, h, s] of thumbs) if (h) L.push('- [' + s + '](' + site(h) + ')');
  L.push('');

  L.push('## Its branches', '', 'Each branch is a sub-question. Open one for the questions under it; none of them is answered here.', '');
  for (const b of B.branches) {
    L.push('<details><summary><b>' + b.name + ':</b> ' + b.q + '</summary>', '');
    for (const m of b.more) L.push('- ' + m);
    L.push('', '</details>', '');
  }

  L.push('## Start here', '', '- **Try:** ' + B.try + ' ([open the card](' + site(ways.card) + '))', '- **Notice:** ' + B.notice, '');

  L.push('## Open threads from the field', '');
  if (!field.length) L.push('The lab has filed no question from the field under this one yet. If you know who has asked it in their own words, and where, post it as a question behind this question.', '');
  else {
    L.push('Others have asked it in their own words. Each is still open somewhere:', '');
    for (const k of field) {
      const F = FIELD.find(f => f.id === k), src = F && F.src;
      L.push('- **' + (src ? '[' + t('field.' + k + '.q') + '](' + src + ')' : t('field.' + k + '.q')) + '**' + (has('field.' + k + '.who') ? ' (' + t('field.' + k + '.who') + ')' : '') + (has('field.' + k + '.open') ? '  \n  *' + t('field.' + k + '.open') + '*' : ''));
    }
    L.push('');
  }

  L.push('## How to take part', '');
  L.push('Reply in one of three ways, and say which branch it touches (or that it starts a new one):', '');
  L.push('1. **Something I noticed:** where in the lab or in the world, and what surprised you.');
  L.push('2. **Something I tried:** what you tried, what happened, and what would change your mind.');
  L.push('3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.');
  L.push('', 'An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.', '');
  L.push('Twice a month the lab\'s review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.', '');
  return L.join('\n');
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  for (const q of QUESTIONS) writeFileSync(new URL(q.id + '.md', DIR), thread(q.id));
  console.log('wrote', QUESTIONS.length, 'threads');
}
