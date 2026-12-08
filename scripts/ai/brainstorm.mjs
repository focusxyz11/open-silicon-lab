// AI · brainstorm new ideas (weekly): proposes ideas into docs/IDEAS.md as one pull request. Ideas are concept work:
// proposals only, never tasks, nothing built from them (owner, 6 December 2026).
import { readFileSync, appendFileSync, existsSync, readdirSync } from 'node:fs';
import { ask, MODELS, sh, pullRequest, today, summary } from './lib.mjs';
const read = (p, n) => existsSync(p) ? readFileSync(p, 'utf8').slice(0, n) : '';
// what the lab already has, so an idea is checked against it (the first run, 7 December 2026, proposed "follow one
// token" and "copy your mind", which the challenges token-energy and mortal already are, #1039)
const labs = readdirSync('src/data/labs').filter(f => f.endsWith('.js') && f !== 'index.js').map(f => f.replace('.js', ''));
const challenges = [...new Set((read('src/data/lattice.js', 200000).match(/ch:[a-z0-9-]+/g) || []).map(c => c.slice(3)))];
const exists = `LABS: ${labs.join(', ')}\nCHALLENGES: ${challenges.join(', ')}\nMACHINES (headings): ${(read('docs/MACHINES.md', 60000).match(/^#{2,3} .+$/gm) || []).join(' | ').slice(0, 4000)}`;
const ideas = await ask({ model: MODELS.opus, maxTokens: 5000,
  system: 'You brainstorm for Open Silicon Lab, an AI-native, challenge-based, visual-first lab whose highest priority is the next generation of computer architecture.',
  prompt: `Propose at most five NEW ideas (not already in IDEAS.md, and not something a lab or challenge in WHAT EXISTS already does, and not one the bank's last section says was not picked: if one is close, propose how to deepen that one instead and name it) that fit the lab's principles (first principles, challenge-based, visual-first, AI-native, self-organizing; connect, don't add; few and deep). For each: a bold title; one line of what; one of why it matters for the next generation of computer architecture; which core question and rung it connects to; what a visitor would do; a real recent research source if one grounds it (only sources you are sure exist); the kernel test, in one line: which turn of the main thread, rung or lens it changes or shows on the visitor's machine (an idea that names none is a perspective, not a world); and what it reuses (engines, labs, challenges). Markdown, no preamble.\n\nCONCEPT:\n${read('docs/CONCEPT.md', 15000)}\n\nROADMAP:\n${read('docs/ROADMAP.md', 20000)}\n\nWHAT EXISTS:\n${exists}\n\nIDEAS (already there):\n${read('docs/IDEAS.md', 60000)}\n\nTHIS WEEK:\n${sh('git', ['log', '--since=7 days ago', '--pretty=format:%s', '--no-merges']).slice(0, 8000)}` });
appendFileSync('docs/IDEAS.md', `\n\n## Ideas, week of ${today()} (proposed by the weekly AI brainstorm; for the owner)\n\n${ideas}\n`);
const url = pullRequest({ branch: `claude/ideas-${today()}`, title: `Ideas, week of ${today()}`, body: 'Weekly brainstorm, for the owner: proposals only, never tasks. Merge, edit or close.', add: ['docs/IDEAS.md'], ci: false });
summary([url || 'No change.']);
