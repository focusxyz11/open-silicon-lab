// AI · check after deploy: a vision model looks at screenshots of the live site (taken by shots.mjs) for real breaks.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { ask, json, MODELS, issue, openIssueTitles, summary } from './lib.mjs';
const shots = readdirSync('shots').filter(f => f.endsWith('.png')).sort().map(f => ({ path: `shots/${f}`, label: f.replace('.png', '') }));
const errors = readdirSync('shots').filter(f => f.startsWith('errors')).map(f => `${f}: ${readFileSync(`shots/${f}`, 'utf8') || '(none)'}`).join('\n');
const r = json(await ask({ model: MODELS.sonnet, images: shots, maxTokens: 2500,
  system: 'You check the live site of Open Silicon Lab right after a deploy. Each picture is named with its width (1280 dark desktop, 390 light phone) and page.',
  prompt: `Report only REAL breaks: blank or half-drawn pages, overlapping or cut-off text, content off-screen, a page that failed to load, console errors. Not taste. JSON only: {"breaks":[{"page":"name","size":"1280|390","what":"one sentence"}]} ([] if all is well).\n\nCONSOLE ERRORS:\n${errors}` }));
const open = openIssueTitles(); const made = [];
for (const b of (r.breaks || []).slice(0, 3)) {
  const title = `[Task] Live site: ${b.what.slice(0, 80)}`;
  if (open.some(t => t.includes(b.page.toLowerCase()) && t.startsWith('[task] live site'))) continue;
  made.push(issue(title, `**Touches:** the page \`${b.page}\` at ${b.size} px.\n\n**What and why:** ${b.what}\n\n**Done when:** the page draws correctly at ${b.size} px, dark and light.\n\n_Found by the check after deploy (${process.env.SHA || ''})._`, ['task', 'size:small']));
}
summary([`Breaks: ${(r.breaks || []).length}`, ...made]);
