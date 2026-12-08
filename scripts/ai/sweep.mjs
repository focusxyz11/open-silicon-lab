// AI · sweep red checks: between the shifts, fix claude/* PRs a shift left red (no push for 45 minutes). At most two a
// run. Pushes one commit to the same branch, comments, and starts CI by hand (pushes made with GitHub's own token
// start no workflow, but a workflow_dispatch does). Never merges, never edits .github/.
import { agent, MODELS, sh, gh, ghJson, summary, REPO } from './lib.mjs';
const prs = ghJson('pr', 'list', '-R', REPO, '--state', 'open', '--json', 'number,headRefName,updatedAt,statusCheckRollup')
  .filter(p => p.headRefName.startsWith('claude/') && Date.now() - new Date(p.updatedAt) > 45 * 6e4
    && (p.statusCheckRollup || []).some(c => c.name === 'test' && c.conclusion === 'FAILURE'))
  .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt)).slice(0, 2);
const done = [];
sh('git', ['config', 'user.name', 'github-actions[bot]']); sh('git', ['config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com']);
for (const p of prs) {
  sh('git', ['fetch', '-q', 'origin', p.headRefName]); sh('git', ['checkout', '-q', '-B', p.headRefName, `origin/${p.headRefName}`]);
  const failed = (p.statusCheckRollup || []).filter(c => c.conclusion === 'FAILURE' && c.detailsUrl).map(c => c.detailsUrl.match(/runs\/(\d+)/)?.[1]).filter(Boolean);
  let log = ''; for (const id of [...new Set(failed)].slice(0, 2)) { try { log += gh('run', 'view', id, '-R', REPO, '--log-failed').slice(-25000); } catch {} }
  const body = gh('pr', 'view', String(p.number), '-R', REPO, '--json', 'title,body', '--jq', '.title + "\\n" + (.body|.[0:4000])');
  const out = await agent({ model: MODELS.sonnet, maxTurns: 30, maxTokens: 10000, tools: ['read_file', 'list_files', 'search', 'write_file', 'run'],
    allow: ['npm test', 'node --check', 'npm run test:browser -- --only', 'npm run check', 'git diff', 'git log'],
    system: 'You fix one red pull request of Open Silicon Lab. Read CLAUDE.md first. Fix the cause, never the test: never skip, weaken or delete a check. If the cause is outside this PR (main is red, a flaky runner, a workflow file), change nothing and say so.',
    task: `PR #${p.number} (${p.headRefName}):\n${body}\n\nFAILED LOG (end):\n${log}\n\nFind the cause, fix it, and run the failing check locally (npm test, and npm run test:browser -- --only <section> for a browser section). Finish with one paragraph: what failed and what you changed, or why you changed nothing.` });
  if (sh('git', ['status', '--porcelain']).trim()) {
    sh('git', ['add', '-A']); sh('git', ['reset', '-q', '--', '.github', 'community/ledger']);
    if (sh('git', ['diff', '--cached', '--name-only']).trim()) {
      sh('git', ['commit', '-qm', `Fix between shifts (sweep): #${p.number}`]); sh('git', ['push', '-q', 'origin', p.headRefName]);
      gh('workflow', 'run', 'ci.yml', '-R', REPO, '--ref', p.headRefName);
    }
  }
  gh('pr', 'comment', String(p.number), '-R', REPO, '--body', `Fixed between shifts by the sweep:\n\n${out.slice(0, 3000)}`);
  done.push(`#${p.number}`);
}
summary([`Red PRs handled: ${done.join(', ') || 'none'}`]);
