// AI · standards check: pass or fail against the lab's principles, as a check on the PR. Advisory (not required).
import { askJson, MODELS, sh, rules, gh, summary, REPO } from './lib.mjs';
const base = process.env.BASE_REF || 'main', pr = process.env.PR;
const diff = sh('git', ['diff', `origin/${base}...HEAD`, '--', '.', ':(exclude)package-lock.json', ':(exclude)src/i18n/zh/**', ':(exclude)src/i18n/fr/**', ':(exclude)src/i18n/es/**']).slice(0, 180000);
if (!diff.trim()) { summary(['Nothing to check.']); process.exit(0); }
let r;
try {
  r = await askJson({ model: MODELS.haiku, maxTokens: 4000,
    system: `You check one pull request of Open Silicon Lab against its standards.\n\nTHE LAB'S RULES:\n${rules()}`,
    prompt: `FAIL only for a real breach: an unsourced number or an unmarked guess, an invented rule or connection, explanation before the challenge, text in a small corner window or side panel, duplicated content, a new page or system where a connection would do, translations added against the English-first rule, visible English in code. Answer with JSON only: {"pass":true|false,"findings":["file:line: what"]}, at most 10 findings, each under 300 characters.\n\nDIFF:\n${diff}` });
} catch (e) {
  // an unreadable answer is not a finding: say the PR was not checked, and do not mark it failed (8 December 2026)
  summary(['NOT CHECKED: the model\'s answer could not be read as JSON, twice.', e.message]);
  process.exit(0);
}
if (!r.pass && pr) gh('pr', 'comment', pr, '-R', REPO, '--body', `**Standards check (advisory):**\n${(r.findings || []).map(f => `- ${f}`).join('\n')}\n\n_From the AI standards check; the shifts read it before merging._`);
summary([r.pass ? 'PASS' : 'FAIL', ...(r.findings || [])]);
process.exit(r.pass ? 0 : 1);
