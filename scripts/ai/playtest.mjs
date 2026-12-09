// AI · newcomer playtest (weekly): a scripted visit of opensilicon.cc (desktop and phone), then a vision model judges it
// as one kind of newcomer, a different one each week, by the standard of a modern game. Files one report. Fresh eyes on
// the live site are what the shifts cannot have: they know the code and cannot reach the live site (owner, 8 December
// 2026, #998).
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { ask, MODELS, issue, today, summary } from './lib.mjs';
mkdirSync('play', { recursive: true });
// who visits this week (by the week's number; PERSONA=<id> picks one by hand)
const PERSONAS = [
  { id: 'newcomer', who: 'a curious newcomer who knows nothing about chips', judge: 'by the standard of a modern game' },
  { id: 'student', who: 'a first-year engineering student who has had one lesson on logic gates', judge: 'as a way to understand chips better than the textbook' },
  { id: 'engineer', who: 'a working chip engineer with ten years in industry', judge: 'for accuracy, depth and whether it shows anything you did not already know' },
  { id: 'teacher', who: 'a high-school teacher deciding whether to use it in class tomorrow', judge: 'for clarity, a forty-minute lesson, and what a class of thirty would do' },
  { id: 'phone', who: 'someone on a phone on a slow train, with one hand and five minutes', judge: 'for what works on a small screen in five minutes' },
  { id: 'researcher', who: 'a computer architecture researcher looking for new ideas', judge: 'for whether it helps you think about the next generation of computers' }
];
const persona = PERSONAS.find(x => x.id === process.env.PERSONA) || PERSONAS[Math.floor(Date.now() / (7 * 864e5)) % PERSONAS.length];
const shots = [], notes = [];
const b = await chromium.launch();
for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, colorScheme: scheme });
  p.on('pageerror', e => notes.push(`${w}px error: ${e.message}`));
  // a busy 3D page can keep a screenshot waiting: allow a minute, and a picture that still will not come is a note, not
  // the end of the visit (the first weekly run stopped on one, 9 December 2026)
  const snap = async label => {
    const path = `play/${w}-${String(shots.length).padStart(2, '0')}-${label.replace(/[^\w#/ -]/g, '').replace(/[\/ #]+/g, '_')}.png`;
    try { await p.screenshot({ path, timeout: 60000, animations: 'disabled' }); shots.push({ path, label: `${w}px, ${label}` }); }
    catch (e) { notes.push(`${w}px: no picture of "${label}" (${e.message.split('\n')[0]})`); }
  };
  await p.goto('https://opensilicon.cc/', { waitUntil: 'networkidle' }).catch(e => notes.push(String(e)));
  await p.waitForTimeout(3000); await snap('first view');
  await p.mouse.move(w / 2, h / 2); await p.mouse.down(); await p.waitForTimeout(2500); await p.mouse.up(); await p.waitForTimeout(1500); await snap('after holding the middle');
  for (const pick of ['button', 'a']) {
    const els = await p.$$(`${pick}:visible`);
    for (const el of els.slice(0, w > 500 ? 3 : 2)) { const t = ((await el.innerText().catch(() => '')) || '').trim().slice(0, 30) || pick; await el.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(2500); await snap(`after clicking "${t}"`); }
  }
  for (const path of ['#/build', '#/ecosystem', '#/stack/switch', '#/do/token-energy']) { await p.goto('https://opensilicon.cc/' + path, { waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(3000); await snap(path); if (shots.length > 18) break; }
}
await b.close();
const report = await ask({ model: MODELS.sonnet, images: shots.slice(0, 20), maxTokens: 4000,
  system: `You are ${persona.who}, judging Open Silicon Lab ${persona.judge}. The pictures are one visit, in order.`,
  prompt: `Write a playtest report in Markdown: what you understood in the first 90 seconds; where you got lost, bored or stuck; whether any challenge felt like a game; text you would skip; anything broken; the three biggest problems and three things that worked.\n\nNOTES:\n${notes.join('\n') || '(none)'}` });
const url = issue(`[Report] Playtest by ${persona.id}, ${today()}`, `**Visitor:** ${persona.who}; judged ${persona.judge}.\n\n${report}\n\n_From the weekly AI playtest (${shots.length} screenshots, desktop and phone; a different visitor each week)._`, ['to-discuss']);
summary([url]);
