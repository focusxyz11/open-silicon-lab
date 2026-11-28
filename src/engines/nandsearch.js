/* A blind search for a full adder in NAND gates (the core question "Compute beats cleverness", Sutton, The Bitter
   Lesson, 2019; its card's picture, src/v2/qcpics2.js, #550). Pure, no DOM, no words; tests in tests/qcengines.test.mjs.

   A circuit is N NAND gates, each fed by two earlier things (0, 1, 2 are the inputs a, b, c), then which two are the
   outputs (the sum and the carry). The search changes a copy of the best at random, four copies a round, and keeps the
   best of them when it scores no worse (once all sixteen answers are right: no more gates). It runs only as far as the
   computing given to it (step(s, until)), so a picture of it changes under the hand alone. The plain way, two half
   adders and an OR written out in NAND gates, is the person's design beside it.

   This is a lighter search than the lab's (src/engines/search.js, the evolve engine's over the studio's cells): the
   two are different searches, and share no formula. */
import { rng } from './redundancy.js';

export const SRCH = (() => {
  const A = 0xF0, B = 0xCC, C = 0xAA, OUTS = [A ^ B ^ C, (A & B) | (B & C) | (A & C)], N = 16, FULL = 16;
  const pop = x => { let n = 0; while (x) { n += x & 1; x >>= 1; } return n; };
  /* a circuit: N NAND gates, each fed by two earlier things (0, 1, 2 are the inputs a, b, c), then which two are the outputs */
  function evalG(g) {
    const v = [A, B, C]; for (let i = 0; i < N; i++) v.push(~(v[g[2 * i]] & v[g[2 * i + 1]]) & 255);
    let right = 0; const used = new Set(), stack = [];
    for (let o = 0; o < 2; o++) { const k = g[2 * N + o]; right += 8 - pop(v[k] ^ OUTS[o]); stack.push(k); }
    while (stack.length) { const k = stack.pop(); if (k < 3 || used.has(k)) continue; used.add(k); stack.push(g[2 * (k - 3)], g[2 * (k - 3) + 1]); }
    return { right, gates: used.size, used, v };
  }
  function make(seed) {
    const r = rng(seed), g = []; for (let i = 0; i < N; i++) g.push(Math.floor(r() * (3 + i)), Math.floor(r() * (3 + i))); for (let o = 0; o < 2; o++) g.push(Math.floor(r() * (3 + N)));
    const f = evalG(g); return { r, best: g, fb: f, tried: 1, marks: [{ tried: 1, right: f.right, gates: f.gates, g }], first: null };
  }
  /* four changed copies a round; keep the best of them when it scores no worse (once right: no more gates) */
  function step(s, until) {
    const r = s.r;
    while (s.tried < until) {
      let ch = null, fc = null;
      for (let k = 0; k < 4; k++) { const h = s.best.slice(), m = 1 + Math.floor(r() * 3);
        for (let j = 0; j < m; j++) { const i = Math.floor(r() * h.length); h[i] = i < 2 * N ? Math.floor(r() * (3 + (i >> 1))) : Math.floor(r() * (3 + N)); }
        const f = evalG(h); s.tried++; if (!fc || f.right > fc.right || (f.right === fc.right && f.gates <= fc.gates)) { ch = h; fc = f; } }
      const fb = s.fb;
      if (fc.right > fb.right || (fc.right === fb.right && (fb.right < FULL || fc.gates <= fb.gates))) {
        if (fc.right > fb.right || (fc.right === FULL && fc.gates < fb.gates)) { s.marks.push({ tried: s.tried, right: fc.right, gates: fc.gates, g: ch }); if (fc.right === FULL && !s.first) s.first = s.tried; }
        s.best = ch; s.fb = fc; }
    }
  }
  /* the plain way: two half adders and an OR, written out in NAND gates (13) */
  const PLAIN = [0, 1, 0, 3, 1, 3, 4, 5, 3, 3, 6, 2, 6, 8, 2, 8, 9, 10, 8, 8, 7, 7, 12, 12, 13, 14, 0, 0, 0, 0, 0, 0, 11, 15];
  return { evalG, make, step, PLAIN, OUTS, N, FULL, MAX: 1e6 };
})();
