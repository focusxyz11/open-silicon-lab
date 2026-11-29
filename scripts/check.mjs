/* npm run check: the checks a change needs before it is pushed, chosen by how big the change is and what it touches,
   instead of picking them by hand each time (docs/WORKFLOW.md, "Checking a change"). It reads what this branch changes
   against main (committed, staged, unstaged and new files), sorts it into CI's lane (scripts/smoke/owners.mjs) and
   runs one of four levels:
     words   only words and documents          npm test (with the labels' fit, tests/fit.test.mjs)
     view    the files of known views or labs  + node --check on changed scripts + those views' smoke sections
     small   a small change to shared code     + the first page's section and the sections of the other files
     big     a big change to shared code       + every smoke section
   The phone's own section (explore-phone) is left to CI unless --phone is given: the phone is not the priority, and
   every other section still opens its pages on a phone too.
   Options: --full (every section), --phone (include explore-phone), --base <ref> (default origin/main), --dry (say the
   plan, run nothing). It also installs the word files' merge driver (scripts/merge-words.mjs) when it is missing. */
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { plan, SECTIONS, CORE, WORDS, matches } from './smoke/owners.mjs';

const argv = process.argv.slice(2), has = f => argv.includes(f), bi = argv.indexOf('--base');
const base = bi >= 0 ? argv[bi + 1] : 'origin/main';
const sh = c => { try { return execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) { return ''; } };
/* a small change to shared code: at most this many lines changed in at most this many scripts or styles */
const SMALL = { lines: 80, files: 4 };

/* the word files' merge driver, once per clone */
if (!sh('git config merge.words.driver')) {
  sh('git config merge.words.name "word files, merged key by key"');
  sh('git config merge.words.driver "node scripts/merge-words.mjs %O %A %B"');
  console.log('Installed the merge driver for the word files (scripts/merge-words.mjs).');
}

const from = sh('git merge-base HEAD ' + base);
if (!from) { console.error('No merge base with ' + base + ': run git fetch origin main, or give --base <ref>.'); process.exit(2); }
const files = [...new Set([sh('git diff --name-only ' + from), sh('git ls-files --others --exclude-standard')].join('\n').split('\n').filter(Boolean))];
const isWords = f => WORDS.some(p => matches(p, f)), isCode = f => /\.(m?js|css|html)$/.test(f) && !isWords(f);
const lines = sh('git diff --numstat ' + from).split('\n').filter(Boolean).map(l => l.split('\t')).filter(([, , f]) => isCode(f))
  .reduce((a, [add, del]) => a + (+add || 0) + (+del || 0), 0) +
  /* new files git does not track yet count whole */
  sh('git ls-files --others --exclude-standard').split('\n').filter(f => f && isCode(f) && existsSync(f)).reduce((a, f) => a + readFileSync(f, 'utf8').split('\n').length, 0);
const code = files.filter(isCode), scripts = files.filter(f => /\.m?js$/.test(f) && existsSync(f));

const p = plan(files, { full: has('--full') });
let level = p.lane, sections = p.sections, why = p.why;
if (p.lane === 'core' && !has('--full')) {
  if (code.length <= SMALL.files && lines <= SMALL.lines) {
    level = 'small';
    const others = plan(files.filter(f => !CORE.some(c => matches(c, f))));
    sections = SECTIONS.filter(s => s === 'home' || others.sections.includes(s) && others.lane !== 'core');
    why += '; ' + lines + ' lines in ' + code.length + ' file(s), so a small change';
  } else { level = 'big'; why += '; ' + lines + ' lines in ' + code.length + ' file(s), so a big change'; }
}
if (!files.length) { level = 'words'; sections = []; why = 'nothing changed against ' + base; }
if (!has('--phone')) sections = sections.filter(s => s !== 'explore-phone');

console.log('Changed against ' + base + ': ' + files.length + ' file(s)' + (code.length ? ', ' + lines + ' lines of code in ' + code.length : ''));
console.log('Level: ' + level + ' (' + why + ')');
console.log('Runs: npm test' + (scripts.length ? ', node --check on ' + scripts.length + ' script(s)' : '') + (sections.length ? ', smoke: ' + sections.join(',') : ', no browser'));
if (has('--dry')) process.exit(0);

const step = (name, cmd, args) => { console.log('\n— ' + name); const r = spawnSync(cmd, args, { stdio: 'inherit' }); return r.status === 0; };
const failed = [];
for (const f of scripts) if (spawnSync('node', ['--check', f], { stdio: 'inherit' }).status !== 0) failed.push('node --check ' + f);
/* npm test with one dot a test (a failure prints in full) */
if (!step('npm test', 'sh', ['-c', 'node --test --test-reporter=dot tests/*.test.mjs'])) failed.push('npm test');
if (sections.length && !step('smoke: ' + sections.join(','), 'node', ['scripts/smoke.mjs', '--only', sections.join(',')])) failed.push('smoke');
console.log('\n' + (failed.length ? 'Check failed: ' + failed.join('; ') : 'Check passed (' + level + ').') +
  (level === 'big' && !has('--phone') ? ' The phone\'s own section runs in CI.' : ''));
process.exit(failed.length ? 1 : 0);
