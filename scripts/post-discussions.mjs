/* Posts the core questions' discussion threads from docs/discuss/<id>.md to GitHub Discussions (#663; the owner,
   30 November 2026). Run by the workflow "Post discussions" (.github/workflows/discussions.yml), started by hand by the
   owner once the drafts are approved. GitHub's Discussions can only be written through GraphQL, which the workflow's
   own token may use.

   Each file starts with a front matter block:
     ---
     title: Emergence: when do parts do what none can alone?
     label: q:emerge
     ---
   and the rest is the thread's body (markdown; pictures by their raw URL; Mermaid renders on GitHub).

   node scripts/post-discussions.mjs <emerge|all> [--post]
   Without --post it only says what it would do. A thread whose title already exists in the category is skipped, so a
   run can be repeated safely. Needs GITHUB_TOKEN and GITHUB_REPOSITORY; the category is DISCUSS_CATEGORY or
   "Core questions". */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'docs/discuss';

export function parse(text) {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text.replace(/\r\n/g, '\n'));
  if (!m) throw new Error('no front matter (--- title: … label: … ---)');
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  if (!meta.title) throw new Error('front matter has no title');
  const body = m[2].trim();
  if (!body) throw new Error('the thread has no body');
  return { title: meta.title, label: meta.label || '', body };
}

export function pick(files, which) {
  const ids = files.filter(f => f.endsWith('.md') && f.toLowerCase() !== 'readme.md').map(f => f.slice(0, -3)).sort();
  if (which === 'all') return ids;
  if (!ids.includes(which)) throw new Error(`no ${DIR}/${which}.md (there are: ${ids.join(', ') || 'none'})`);
  return [which];
}

async function main() {
  const which = process.argv[2] || 'emerge';
  const post = process.argv.includes('--post');
  if (!existsSync(DIR)) { console.log(`${DIR} does not exist yet: nothing to post.`); return; }
  const ids = pick(readdirSync(DIR), which);
  const threads = ids.map(id => ({ id, ...parse(readFileSync(join(DIR, id + '.md'), 'utf8')) }));

  const token = process.env.GITHUB_TOKEN, repoFull = process.env.GITHUB_REPOSITORY;
  if (!token || !repoFull) throw new Error('GITHUB_TOKEN and GITHUB_REPOSITORY are needed');
  const [owner, name] = repoFull.split('/');
  const categoryName = process.env.DISCUSS_CATEGORY || 'Core questions';
  const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'osl-discussions' };
  const gql = async (query, variables) => {
    const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers, body: JSON.stringify({ query, variables }) });
    const j = await r.json();
    if (j.errors) throw new Error(j.errors.map(e => e.message).join('; '));
    return j.data;
  };

  const { repository: repo } = await gql(`query($o:String!,$n:String!){ repository(owner:$o,name:$n){ id hasDiscussionsEnabled
    discussionCategories(first:50){ nodes{ id name } } } }`, { o: owner, n: name });
  if (!repo.hasDiscussionsEnabled) throw new Error('Discussions are not turned on for this repository');
  const category = repo.discussionCategories.nodes.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
  if (!category) throw new Error(`no category "${categoryName}"; create it in the repository's Discussions first (there are: ${repo.discussionCategories.nodes.map(c => c.name).join(', ')})`);

  const existing = new Set();
  let after = null;
  for (;;) {
    const d = await gql(`query($o:String!,$n:String!,$c:ID!,$a:String){ repository(owner:$o,name:$n){
      discussions(first:100, categoryId:$c, after:$a){ nodes{ title } pageInfo{ hasNextPage endCursor } } } }`, { o: owner, n: name, c: category.id, a: after });
    const page = d.repository.discussions;
    page.nodes.forEach(n => existing.add(n.title));
    if (!page.pageInfo.hasNextPage) break;
    after = page.pageInfo.endCursor;
  }

  for (const t of threads) {
    if (existing.has(t.title)) { console.log(`skip ${t.id}: "${t.title}" is already posted`); continue; }
    if (!post) { console.log(`would post ${t.id}: "${t.title}" (${t.body.length} characters)${t.label ? ', label ' + t.label : ''}`); continue; }
    const made = await gql(`mutation($r:ID!,$c:ID!,$t:String!,$b:String!){ createDiscussion(input:{repositoryId:$r,categoryId:$c,title:$t,body:$b}){ discussion{ id url } } }`,
      { r: repo.id, c: category.id, t: t.title, b: t.body });
    const disc = made.createDiscussion.discussion;
    console.log(`posted ${t.id}: ${disc.url}`);
    if (t.label) {
      const rest = (path, init) => fetch(`https://api.github.com/repos/${owner}/${name}${path}`, { headers: { ...headers, accept: 'application/vnd.github+json' }, ...init });
      let lr = await rest(`/labels/${encodeURIComponent(t.label)}`);
      if (lr.status === 404) lr = await rest('/labels', { method: 'POST', body: JSON.stringify({ name: t.label, color: '6f42c1', description: 'A core question\'s discussion' }) });
      const label = await lr.json();
      if (!label.node_id) { console.log(`  could not make the label ${t.label}: ${JSON.stringify(label).slice(0, 200)}`); continue; }
      await gql(`mutation($l:ID!,$ids:[ID!]!){ addLabelsToLabelable(input:{labelableId:$l,labelIds:$ids}){ clientMutationId } }`, { l: disc.id, ids: [label.node_id] });
      console.log(`  labelled ${t.label}`);
    }
  }
  if (!post) console.log('Nothing was posted (no --post). Run the workflow again with "post" ticked to post.');
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error(e.message); process.exit(1); });
