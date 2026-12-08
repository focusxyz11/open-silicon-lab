// AI · check after deploy: a vision model looks at screenshots of the live site (taken by shots.mjs) for real breaks.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { askJsonOr, MODELS, issue, openIssueTitles as open, ghJson, REPO, summary } from './lib.mjs';
const shots = readdirSync('shots').filter(f => f.endsWith('.png')).sort().map(f => ({ path: `shots/${f}`, label: f.replace('.png', '') }));
const errors = readdirSync('shots').filter(f => f.startsWith('errors')).map(f => `${f}: ${readFileSync(`shots/${f}`, 'utf8') || '(none)'}`).join('\n');
const r = await askJsonOr({ model: MODELS.sonnet, images: shots, maxTokens: 2500,
  system: 'You check the live site of Open Silicon Lab right after a deploy. Each picture is named with its width (1280 dark desktop, 390 light phone) and page, taken in a fresh browser after the page settled. Panels, cards and drawings that sit over the 3D picture are by design; the side panel can take a few more seconds to open on the island.',
  prompt: `Report only REAL breaks: blank or half-drawn pages, overlapping or cut-off text, content off-screen, a page that failed to load, console errors. Not taste. JSON only: {"breaks":[{"page":"name","size":"1280|390","what":"one sentence"}]} ([] if all is well).\n\nCONSOLE ERRORS:\n${errors}` });
if (!r) { summary(['Could not check: no readable answer (logged above).']); process.exit(0); }
// one issue per page and size: the key is in the title, and an open one, or one closed in the last 14 days (a false
// alarm), is never filed again (the first version's check never matched, so one card got four issues, #1041-#1052)
const since = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
const recent = ghJson('issue', 'list', '-R', REPO, '--state', 'all', '--search', `"Live site" in:title created:>=${since}`, '--limit', '100', '--json', 'title,state')
  .map(i => i.title.toLowerCase());
const titles = [...new Set([...open(), ...recent])]; const made = [];
for (const b of (r.breaks || []).slice(0, 3)) {
  const key = `${b.page} at ${b.size}`;
  const title = `[Task] Live site (${key}): ${b.what.slice(0, 70)}`;
  if (titles.some(t => t.includes(`live site (${key.toLowerCase()})`))) continue;
  titles.push(title.toLowerCase());
  made.push(issue(title, `**Touches:** the page \`${b.page}\` at ${b.size} px.\n\n**What and why:** ${b.what}\n\n**Done when:** the page draws correctly at ${b.size} px, dark and light.\n\n_Found by the check after deploy (${process.env.SHA || ''})._`, ['task', 'size:small']));
}
summary([`Breaks: ${(r.breaks || []).length}`, ...made]);
