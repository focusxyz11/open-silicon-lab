// AI · ledger verdict (explain): the Reality Port's verdict on a visitor's ledger entry, in plain words on the PR.
import { readFileSync, existsSync } from 'node:fs';
import { ask, MODELS, gh, summary, REPO } from './lib.mjs';
const f = n => existsSync(`verdict/${n}`) ? readFileSync(`verdict/${n}`, 'utf8').slice(0, 30000) : '';
const pr = f('pr.txt').trim();
if (!/^\d+$/.test(pr)) { summary(['No PR number in the verdict.']); process.exit(0); }
const about = existsSync('scripts/reality.mjs') ? readFileSync('scripts/reality.mjs', 'utf8').slice(0, 3000) : '';
const text = await ask({ model: MODELS.haiku, maxTokens: 1500,
  system: 'You explain, for a newcomer, what the Reality Port of Open Silicon Lab found when it checked their ledger entry with a real tool (Yosys).',
  prompt: `Write ONE short, warm comment: what was checked, whether the real tool agreed with the entry and by how much, what that means, and the next step if it did not agree. Thank them for trying. Markdown, no headings.\n\nWHAT THE PORT IS (header of scripts/reality.mjs):\n${about}\n\nFILES CHANGED:\n${f('files.txt')}\n\nVERDICT (json):\n${f('verdict.json')}\n\nLOG:\n${f('log.txt')}` });
gh('pr', 'comment', pr, '-R', REPO, '--body', text + '\n\n_Explained by an AI job from the Reality Port\'s output._');
summary([`Commented on #${pr}`]);
