/* The site's web fonts on a machine that cannot reach Google Fonts (#962). The site asks fonts.googleapis.com for Besley,
   Atkinson Hyperlegible Next and Martian Mono (index.html) and for Anton and Noto Sans SC / Noto Serif SC (src/v2/hold.js).
   Where that is blocked (a cloud sandbox), a local smoke run drew with fallback faces and missed the overflows CI's real
   faces show. Then, and only then, the browsers' requests to Google Fonts are answered from npm's @fontsource packages
   (devDependencies): the stylesheet is made from the packages' own, renamed to Google's family names, and the font files
   are read from node_modules. The site itself never loads them from npm, and on CI, where Google is reached, nothing is
   routed. OSL_LOCAL_FONTS=1 routes whatever happens, OSL_LOCAL_FONTS=0 never does. A package not installed is left out
   quietly: its face falls back, as before. */
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
const require = createRequire(import.meta.url);

/* each family the site asks Google for: its package, the package's sheets that hold the axes asked for, and the name the
   package gives it (the variable packages, where one exists: the weights asked for are inside their ranges) */
const FACES = {
  'Besley': ['@fontsource-variable/besley', ['wght.css', 'wght-italic.css'], 'Besley Variable'],
  'Atkinson Hyperlegible Next': ['@fontsource-variable/atkinson-hyperlegible-next', ['wght.css'], 'Atkinson Hyperlegible Next Variable'],
  'Martian Mono': ['@fontsource-variable/martian-mono', ['standard.css'], 'Martian Mono Variable'],
  'Anton': ['@fontsource/anton', ['400.css'], 'Anton'],
  'Noto Sans SC': ['@fontsource-variable/noto-sans-sc', ['wght.css'], 'Noto Sans SC Variable'],
  'Noto Serif SC': ['@fontsource-variable/noto-serif-sc', ['wght.css'], 'Noto Serif SC Variable'],
};
const FILES = 'https://fonts.gstatic.com/osl-local/', CORS = { 'access-control-allow-origin': '*' };
const dirOf = pkg => { try { return dirname(require.resolve(pkg + '/package.json')); } catch { return null; } };

/* Google's sheet for one address (css2?family=A:axes&family=B...), made from the installed packages */
const sheets = new Map();
function sheet(family) {
  if (!sheets.has(family)) sheets.set(family, (async () => {
    const [pkg, files, name] = FACES[family] || [], dir = pkg && dirOf(pkg);
    if (!dir) return '';
    const css = (await Promise.all(files.map(f => readFile(join(dir, f), 'utf8')))).join('\n');
    return css.replaceAll("'" + name + "'", "'" + family + "'").replace(/url\(\.\/files\//g, 'url(' + FILES + pkg + '/');
  })().catch(() => ''));
  return sheets.get(family);
}

/* Decides once, at the start of a run, whether to route, and returns what to do to each browser context (or null). The
   probe asks Google from the browser itself, so it meets the same network (and proxy) the pages will. */
export async function localFonts(browser) {
  const want = process.env.OSL_LOCAL_FONTS;
  if (want === '0') return null;
  const have = Object.keys(FACES).filter(f => dirOf(FACES[f][0]));
  if (!have.length) { if (want === '1') console.log('Fonts: OSL_LOCAL_FONTS=1, but no @fontsource package is installed (npm install): fallback faces'); return null; }
  if (want !== '1') {
    const page = await browser.newPage();
    const reached = await page.goto('https://fonts.googleapis.com/css2?family=Anton&display=swap', { timeout: 5000 }).then(r => !!r && r.ok(), () => false);
    await page.close();
    if (reached) return null;
  }
  const missing = Object.keys(FACES).filter(f => !have.includes(f));
  console.log('Fonts: Google Fonts ' + (want === '1' ? 'set aside (OSL_LOCAL_FONTS=1)' : 'not reached') + '; the pages draw with the local @fontsource files'
    + (missing.length ? ' (not installed, so fallback: ' + missing.join(', ') + ')' : ''));
  const done = new WeakSet();
  return async ctx => {
    if (done.has(ctx)) return; done.add(ctx);
    await ctx.route('https://fonts.googleapis.com/**', async route => {
      const families = new URL(route.request().url()).searchParams.getAll('family').map(f => f.split(':')[0]);
      const css = (await Promise.all(families.map(sheet))).join('\n');
      await route.fulfill({ status: 200, contentType: 'text/css; charset=utf-8', headers: CORS, body: css });
    });
    await ctx.route('https://fonts.gstatic.com/**', async route => {
      const m = new URL(route.request().url()).pathname.match(/^\/osl-local\/(@[\w-]+\/[\w-]+)\/([\w.-]+\.(woff2?))$/);
      const known = m && Object.values(FACES).some(([pkg]) => pkg === m[1]), dir = known && dirOf(m[1]);
      const body = dir && await readFile(join(dir, 'files', m[2])).catch(() => null);
      if (!body) { await route.fulfill({ status: 404, headers: CORS, body: '' }); return; }
      await route.fulfill({ status: 200, contentType: 'font/' + m[3], headers: CORS, body });
    });
  };
}
