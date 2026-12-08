// AI · review each batch: after a batch merges, an independent check of the change against the lab's standards.
// Haiku reads the whole diff; Sonnet confirms only what Haiku flagged. Files at most three task issues.
import { askJsonOr, MODELS, sh, rules, issue, openIssueTitles, summary } from './lib.mjs';
const sha = process.env.SHA || 'HEAD';
const diff = sh('git', ['diff', `${sha}~1`, sha, '--', '.', ':(exclude)package-lock.json', ':(exclude)src/i18n/zh/**', ':(exclude)src/i18n/fr/**', ':(exclude)src/i18n/es/**']).slice(0, 180000);
const system = `You review one merged batch of Open Silicon Lab against its own standards.\n\nTHE LAB'S RULES:\n${rules()}`;
const ASK = `Find only REAL breaches of the rules in this diff: a number with no source or a guess not marked as one, a rule or connection the lab invented, explanation placed before the challenge, text in a small corner window or side panel, duplicated content, a new page or system where a connection would do, visible English written in code, broken or contradictory words. Ignore style and taste. Answer with JSON only: {"problems":[{"title":"short","file":"path","line":123,"why":"one or two sentences, quoting the line","size":"size:small|size:medium"}]} (at most 3; [] if none).\n\nDIFF of ${sha}:\n`;
const first = await askJsonOr({ model: MODELS.haiku, system, prompt: ASK + diff, maxTokens: 4000 });
if (!first) { summary(['Could not review: no readable answer (logged above).']); process.exit(0); }
let found = first.problems || [];
if (found.length) found = (await askJsonOr({ model: MODELS.sonnet, system, prompt: `A first reviewer flagged these. Keep only the ones that are real, and fix their wording. Same JSON shape.\n\nFLAGGED:\n${JSON.stringify(found, null, 1)}\n\n` + ASK + diff.slice(0, 120000), maxTokens: 4000 }))?.problems || [];
const open = openIssueTitles(); const made = [];
for (const p of found.slice(0, 3)) {
  const title = `[Task] ${p.title}`;
  if (open.includes(title.toLowerCase())) continue;
  made.push(issue(title, `**Touches:** \`${p.file}\`${p.line ? ` (line ${p.line})` : ''}\n\n**What and why:** ${p.why}\n\n**Done when:** the line meets the lab's standards (CLAUDE.md) and \`npm test\` passes.\n\n**Waits for:** nothing\n\n_Found by the batch review of ${sha}._`, ['task', p.size || 'size:small']));
}
summary([`Problems confirmed: ${found.length}`, ...made]);
