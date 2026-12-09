// AI · comments and issues: anyone's new issue, comment or discussion: classify and label, answer simple questions,
// and turn a tiny fix into a small task for the evening (it changes no file: building is the shifts', #1158). Never merges. The workflow skips the owner, bots and runs past the daily cap.
import { readFileSync } from 'node:fs';
import { askJsonOr, MODELS, gh, gql, summary, REPO } from './lib.mjs';
const ev = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const item = ev.issue || ev.discussion; const comment = ev.comment;
const number = item.number, isDiscussion = !!ev.discussion && !ev.issue;
const text = `TITLE: ${item.title}\n\n${(comment ? `COMMENT by @${comment.user.login}:\n${comment.body}` : `BODY by @${item.user.login}:\n${item.body || ''}`).slice(0, 12000)}`;
const labels = gh('label', 'list', '-R', REPO, '--limit', '200', '--json', 'name', '--jq', '.[].name').split('\n').filter(Boolean);
const OK = labels.filter(l => ['question', 'bug', 'idea', 'facts', 'words', 'community', 'duplicate'].includes(l));
const r = await askJsonOr({ model: MODELS.haiku, maxTokens: 1500,
  system: 'You are the front desk of Open Silicon Lab (opensilicon.cc), a public, community-first lab about chips and the next generation of computer architecture. Answer briefly, kindly and accurately; when unsure, say a maintainer will look.',
  prompt: `Classify this ${isDiscussion ? 'discussion' : comment ? 'comment' : 'new issue'} and decide. JSON only: {"labels":[from ${JSON.stringify(OK)}],"reply":"short friendly Markdown reply, or empty if none is needed (e.g. a thank-you or a maintainer discussion)","tiny_fix":"one sentence describing a tiny, clear fix (a typo, a broken link, a number whose source they give) or empty"}.\n\n${text}` });
if (!r) { summary(['No readable answer (logged above); nothing done.']); process.exit(0); }
const done = [];
if (!isDiscussion && r.labels?.length) { gh('issue', 'edit', String(number), '-R', REPO, ...r.labels.flatMap(l => ['--add-label', l])); done.push(`labels: ${r.labels.join(', ')}`); }
if (r.reply) {
  const body = r.reply + '\n\n_Answered by the lab\'s AI front desk; a maintainer may add more._';
  if (isDiscussion) await gql('mutation($d:ID!,$b:String!){ addDiscussionComment(input:{discussionId:$d,body:$b}){ comment{ id } } }', { d: ev.discussion.node_id, b: body });
  else gh('issue', 'comment', String(number), '-R', REPO, '--body', body);
  done.push('replied');
}
if (r.tiny_fix && !isDiscussion) { // the evening builds it, like any small task
  gh('issue', 'edit', String(number), '-R', REPO, '--add-label', 'task', '--add-label', 'size:small');
  gh('issue', 'comment', String(number), '-R', REPO, '--body', `**Suggested tiny fix (front desk):** ${r.tiny_fix}\n\n_Labelled \`task\` and \`size:small\` for the evening session to build._`);
  done.push('tiny fix filed for the evening');
}
summary([`#${number}: ${done.join('; ') || 'nothing to do'}`]);
