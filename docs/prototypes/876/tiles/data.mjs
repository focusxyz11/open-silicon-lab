// Regenerate data.json for the style tiles from the lab's engines. Run from the repository root:
//   node docs/prototypes/876/tiles/data.mjs
import { writeFileSync } from 'node:fs';
import { history, fan } from '../../../../src/engines/vote.js';
import { carry, stackOf } from '../../../../src/engines/path.js';
import { TODAY } from '../../../../src/engines/arch.js';
import { EXAMPLE } from '../../../../src/data/path.js';
const curves = o => Array.from({ length: 24 }, (_, i) => Array.from(history(o, i + 1).wrong).map(x => +x.toFixed(3)));
const g = V => carry(stackOf(TODAY, { ...EXAMPLE, V })).rungs, b = g(0.7);
const trade = []; for (let V = 0.30; V <= 1.0001; V += 0.02) { const r = g(+V.toFixed(2)); trade.push([+V.toFixed(2), +(r.gate.hands.energy / b.gate.hands.energy).toFixed(4), +(r.gate.hands.delay / b.gate.hands.delay).toFixed(3), r.gate.hands.fail]); }
const f1 = fan({ error: 0.02, copies: 1 }), f9 = fan({ error: 0.02, copies: 9 });
writeFileSync(new URL('./data.json', import.meta.url), JSON.stringify({ note: 'From src/engines/vote.js (error 0.02, the challenge\'s parts) and src/engines/path.js carry (the gate rung against today\'s 0.70 V).', vmin: +g(0.7).switch.hands.vmin.toFixed(3), trade, one: curves({ error: 0.02, copies: 1 }), nine: curves({ error: 0.02, copies: 9 }), right: { one: f1.right, nine: f9.right }, uses: +(f9.cost / f9.bareCost).toFixed(1) }));
