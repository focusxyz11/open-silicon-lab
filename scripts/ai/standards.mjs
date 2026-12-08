// AI · standards check: pass or fail against the lab's principles, as a check on the PR. Advisory (not required).
import { ask, json, MODELS, sh, rules, gh, summary, REPO } from './lib.mjs';
const base = process.env.BASE_REF || 'main', pr = process.env.PR;
const diff = sh('git', ['diff', `origin/${base}...HEAD`, '--', '.', ':(exclude)package-lock.json', ':(exclude)src/i18n/zh/**', ':(exclude)src/i18n/fr/**', ':(exclude)src/i18n/es/**']).slice(0, 180000);
if (!diff.trim()) { summary(['Nothing to check.']); process.exit(0); }
const r = json(await ask({ model: MODELS.haiku, maxTokens: 2500,
  system: `You check one pull request of Open Silicon Lab against its standards.\n\nTHE LAB'S RULES:\n${rules()}`,
  prompt: `FAIL only for a real breach: an unsourced number or an unmarked guess, an invented rule or connection, explanation before the challenge, text in a small corner window or side panel, duplicated content, a new page or system where a connection would do, translations added against the English-first rule, visible English in code. Answer with JSON only: {"pass":true|false,"findings":["file:line: what"]}.\n\nDIFF:\n${diff}` }));
if (!r.pass && pr) gh('pr', 'comment', pr, '-R', REPO, '--body', `**Standards check (advisory):**\n${(r.findings || []).map(f => `- ${f}`).join('\n')}\n\n_From the AI standards check; the shifts read it before merging._`);
summary([r.pass ? 'PASS' : 'FAIL', ...(r.findings || [])]);
process.exit(r.pass ? 0 : 1);
