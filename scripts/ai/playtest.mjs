// AI · newcomer playtest (monthly): a scripted visit of opensilicon.cc (desktop and phone), then a vision model judges it
// as a curious newcomer, by the standard of a modern game. Files one report.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { ask, MODELS, issue, month, summary } from './lib.mjs';
mkdirSync('play', { recursive: true });
const shots = [], notes = [];
const b = await chromium.launch();
for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, colorScheme: scheme });
  p.on('pageerror', e => notes.push(`${w}px error: ${e.message}`));
  const snap = async label => { const path = `play/${w}-${String(shots.length).padStart(2, '0')}-${label}.png`; await p.screenshot({ path }); shots.push({ path, label: `${w}px, ${label}` }); };
  await p.goto('https://opensilicon.cc/', { waitUntil: 'networkidle' }).catch(e => notes.push(String(e)));
  await p.waitForTimeout(3000); await snap('first view');
  await p.mouse.move(w / 2, h / 2); await p.mouse.down(); await p.waitForTimeout(2500); await p.mouse.up(); await p.waitForTimeout(1500); await snap('after holding the middle');
  for (const pick of ['button', 'a']) {
    const els = await p.$$(`${pick}:visible`);
    for (const el of els.slice(0, w > 500 ? 3 : 2)) { const t = ((await el.innerText().catch(() => '')) || '').trim().slice(0, 30) || pick; await el.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(2500); await snap(`after clicking "${t}"`); }
  }
  for (const path of ['#/build', '#/ecosystem', '#/do/world']) { await p.goto('https://opensilicon.cc/' + path, { waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(3000); await snap(path); if (shots.length > 18) break; }
}
await b.close();
const report = await ask({ model: MODELS.sonnet, images: shots.slice(0, 20), maxTokens: 4000,
  system: 'You are a curious newcomer who knows nothing about chips, judging Open Silicon Lab by the standard of a modern game. The pictures are one visit, in order.',
  prompt: `Write a playtest report in Markdown: what you understood in the first 90 seconds; where you got lost, bored or stuck; whether any challenge felt like a game; text you would skip; anything broken; the three biggest problems and three things that worked.\n\nNOTES:\n${notes.join('\n') || '(none)'}` });
const url = issue(`[Report] Newcomer playtest, ${month()}`, `${report}\n\n_From the monthly AI playtest (${shots.length} screenshots, desktop and phone)._`, ['to-discuss']);
summary([url]);
