// AI · this week in the lab: the week's merged work as a short post in GitHub Discussions, for newcomers.
import { ask, MODELS, sh, gh, gql, summary, REPO } from './lib.mjs';
const since = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
const log = sh('git', ['log', `--since=${since}`, '--pretty=format:%s', '--no-merges']).slice(0, 30000);
const prs = gh('pr', 'list', '-R', REPO, '--state', 'merged', '--search', `merged:>=${since}`, '--limit', '100', '--json', 'title,body', '--jq', '.[] | "- " + .title + ": " + ((.body // "") | .[0:300] | gsub("\\n"; " "))').slice(0, 40000);
const text = await ask({ model: MODELS.haiku, maxTokens: 2500,
  system: 'You write the weekly post of Open Silicon Lab (opensilicon.cc), an open lab about chips and the next generation of computer architecture, for curious newcomers, not developers.',
  prompt: `From this week's work (since ${since}), write a post titled "This week in Open Silicon Lab". At most five things a visitor can now see or do, each with its lab address as a link (https://opensilicon.cc/#/... only if an address appears in the material; otherwise https://opensilicon.cc/), one line on why it matters, and one open question someone could try. Plain words, no internal jargon (no trains, shifts, issue or PR numbers). Answer with the title on the first line, then the body in Markdown.\n\nMERGED PULL REQUESTS:\n${prs}\n\nCOMMITS:\n${log}` });
const [title, ...rest] = text.split('\n');
const [owner, name] = REPO.split('/');
const d = await gql(`query($o:String!,$n:String!){ repository(owner:$o,name:$n){ id discussionCategories(first:50){ nodes{ id name } } } }`, { o: owner, n: name });
const cats = d.repository.discussionCategories.nodes;
const cat = cats.find(c => c.name === 'Announcements') || cats.find(c => c.name === 'General') || cats[0];
const made = await gql(`mutation($r:ID!,$c:ID!,$t:String!,$b:String!){ createDiscussion(input:{repositoryId:$r,categoryId:$c,title:$t,body:$b}){ discussion{ url } } }`,
  { r: d.repository.id, c: cat.id, t: `${title.replace(/^#+\s*/, '').trim()} (${since} to ${new Date().toISOString().slice(0, 10)})`, b: rest.join('\n').trim() + '\n\n_Written by an AI job from the week\'s merged work._' });
summary([`Posted in "${cat.name}": ${made.createDiscussion.discussion.url}`]);
