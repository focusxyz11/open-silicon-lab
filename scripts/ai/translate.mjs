// AI · translate a stable page: when the owner labels an issue `stable`, translate that page's English words into
// zh, fr and es in one batch (the owner's English-first rule, 2 December 2026) and open a pull request.
import { readFileSync } from 'node:fs';
import { agent, MODELS, pullRequest, summary } from './lib.mjs';
const ev = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const n = ev.issue.number;
const out = await agent({ model: MODELS.sonnet, maxTurns: 40, maxTokens: 16000, tools: ['read_file', 'list_files', 'search', 'write_file', 'run'], allow: ['node scripts/i18n-check.mjs', 'npm test'],
  system: 'You translate one stable page of Open Silicon Lab. Words live in src/i18n/en/<area>.json; other languages in src/i18n/<lang>/ with the same keys (see src/core/i18n.js, AREAS and TRANSLATED, and docs/WORKFLOW.md on languages). Keep terms, numbers and units exact and the plain voice.',
  task: `The owner marked a page stable on issue #${n}: "${ev.issue.title}"\n\n${(ev.issue.body || '').slice(0, 6000)}\n\nFind which areas of words that page uses, translate every English key of those areas into zh, fr and es (keep existing good translations), then run node scripts/i18n-check.mjs and npm test and fix what they report. Finish with a one-paragraph summary.` });
const url = pullRequest({ branch: `claude/translate-${n}`, title: `Translate the stable page of #${n} (zh, fr, es)`, body: `Closes #${n}.\n\n${out.slice(0, 3000)}` });
summary([url || 'No change made.', out.slice(0, 1500)]);
