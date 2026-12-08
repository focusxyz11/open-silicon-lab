// Screenshots of the live site for the check after deploy (and anyone: BASE=http://localhost:8000/ OUT=shots node scripts/ai/shots.mjs).
// Each address gets a fresh browser context, the tests' quality flag (no opening camera flight, nothing dropped, no hints)
// and time to settle: the first version reused one page for every address, shot two addresses that do not exist and
// caught the first page mid-flight, so its seven "Live site" issues were all its own doing (#1041-#1052).
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const BASE = process.env.BASE || 'https://opensilicon.cc/', OUT = process.env.OUT || 'shots', SETTLE = Number(process.env.SETTLE || 6000);
export const PAGES = ['', '#/island', '#/build', '#/ecosystem', '#/stack/switch', '#/do/token-energy', '#/fab/print', '#/q/perfect'];
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch(process.env.E ? { executablePath: process.env.E } : {});
for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
  const errors = [];
  for (const path of PAGES) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme });
    await ctx.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* private mode */ } });
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(`${path || 'home'}: ${e.message}`));
    await p.goto(BASE + path, { waitUntil: 'networkidle' }).catch(e => errors.push(`${path || 'home'}: ${e}`));
    await p.waitForTimeout(SETTLE);
    await p.screenshot({ path: `${OUT}/${w}-${(path || 'home').replace(/\W+/g, '_')}.png` });
    await ctx.close();
  }
  writeFileSync(`${OUT}/errors-${w}.txt`, errors.join('\n'));
}
await b.close();
