// AI · compare Actions with sessions (monthly): each AI job's runs, results and cost against the shifts' same work.
import { ask, MODELS, gh, ghJson, issue, month, summary, REPO } from './lib.mjs';
const since = new Date(Date.now() - 31 * 864e5).toISOString();
const runs = ghJson('run', 'list', '-R', REPO, '--limit', '500', '--json', 'workflowName,conclusion,createdAt,updatedAt,databaseId,event')
  .filter(r => r.workflowName.startsWith('AI ·') && r.createdAt >= since);
const costs = {};
for (const r of runs.filter(r => r.conclusion === 'success').slice(0, 120)) {
  try { const m = gh('run', 'view', String(r.databaseId), '-R', REPO, '--log').match(/Estimated API cost of this run: \$([\d.]+)/); if (m) costs[r.workflowName] = (costs[r.workflowName] || 0) + Number(m[1]); } catch {}
}
const table = Object.entries(runs.reduce((a, r) => { const k = r.workflowName; a[k] ??= { runs: 0, ok: 0, failed: 0, skipped: 0, minutes: 0 }; a[k].runs++; a[k][r.conclusion === 'success' ? 'ok' : r.conclusion === 'skipped' ? 'skipped' : 'failed']++; a[k].minutes += (new Date(r.updatedAt) - new Date(r.createdAt)) / 6e4; return a; }, {}))
  .map(([k, v]) => `${k}: ${v.runs} runs, ${v.ok} ok, ${v.failed} failed, ${v.skipped} skipped, ${v.minutes.toFixed(0)} min, cost $${(costs[k] || 0).toFixed(2)}`).join('\n');
const made = gh('search', 'issues', '--repo', REPO, '--created', `>=${since.slice(0, 10)}`, '--limit', '100', '--json', 'title,state,author', '--jq', '.[] | select(.author.login|test("bot")) | .state + " " + .title').slice(0, 15000);
const plans = gh('issue', 'list', '-R', REPO, '--label', 'plan', '--state', 'all', '--limit', '8', '--json', 'title,body', '--jq', '.[] | .title + "\\n" + (.body|.[0:2500])').slice(0, 25000);
const report = await ask({ model: MODELS.sonnet, maxTokens: 5000,
  system: 'You review a month of Open Silicon Lab\'s AI jobs on GitHub Actions (paid by a $100 monthly API credit) against the evening and night sessions doing the same kind of work.',
  prompt: `Write a Markdown report: a table per job (cost, runs, useful results, cost per useful result) and a recommendation each: keep, tune (how), move to a session, or stop. Compare with the sessions where the plans show the same kind of work (red PRs fixed, problems found, facts updated). End with the month's total cost against $100.\n\nRUNS:\n${table}\n\nISSUES AND PRS OPENED BY BOTS:\n${made}\n\nTHE SHIFTS' PLANS:\n${plans}` });
const url = issue(`[Report] AI jobs vs sessions, ${month()}`, report, ['to-discuss']);
summary([url]);
