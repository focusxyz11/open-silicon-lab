/* The question on time (#627; docs/QUESTIONS.md, content/time.md): small pure models of timescales, every figure from a
   fact in src/data/facts.json, nothing on a screen. Tests in tests/time.test.mjs.

   - PACES: the paces the lab has sources for, in seconds, each with its fact and its kind (computing, keeping,
     making, learning, the world): a tick of the fastest clock when the clock stopped climbing (clock-stall, 3.8 GHz),
     the time a kilobyte is worth keeping in memory (five-minute-1986), a wafer through the factory at 28 nm
     (fab-cycle-time, about 40 days), the part of a large model's training Meta counted (llama3-interruptions, 54 days),
     a doubling of the chips (transistor-trend, about two years) and a car's chip at work (car-life, 15 years or more).
     fits(span): for each pace, how many of it go into a span of the world's time, and whether one whole one does (it
     can follow a world that changes that fast). spanAt(u): the span, from a nanosecond (0) to about thirty years (1),
     on a scale where each step is ten times the last.
   - The five-minute rule (Gray and Putzolu 1986, Gray and Graefe 1997): breakEven(r), the time a page is worth keeping
     in memory rather than read from disc again, (pages per MB / accesses a second per disc) x (price of a disc /
     price of a MB of memory), Gray and Graefe's equation 1; RULES, the two papers' own figures; keep(every, r).
   - The memory wall (Wulf and McKee 1995, memory-wall): wall(years), how much faster the processor and the memory have
     become after some years at about 80% and 7% a year, and how much further apart: the ticks the logic waits for one
     fetch from far memory, against the first year. The time lens's model (src/engines/lens.js, MODELS.time). */

export const DAY = 86400, YEAR = 3.15576e7;
export const PACES = [
  { id: 'tick', kind: 'compute', s: 1 / 3.8e9, fact: 'clock-stall' },
  { id: 'keep', kind: 'memory', s: 400, fact: 'five-minute-1986' },
  { id: 'make', kind: 'make', s: 40 * DAY, fact: 'fab-cycle-time' },
  { id: 'learn', kind: 'learn', s: 54 * DAY, fact: 'llama3-interruptions' },
  { id: 'double', kind: 'world', s: 2 * YEAR, fact: 'transistor-trend' },
  { id: 'car', kind: 'world', s: 15 * YEAR, fact: 'car-life' }
];
/* the world's span, from 10^-9 s to 10^9 s (about 32 years) */
export const SPAN = { lo: -9, hi: 9 };
export const spanAt = u => Math.pow(10, SPAN.lo + (SPAN.hi - SPAN.lo) * Math.max(0, Math.min(1, u)));
export const uOf = s => (Math.log10(s) - SPAN.lo) / (SPAN.hi - SPAN.lo);
export function fits(span) {
  const all = PACES.map(p => ({ id: p.id, kind: p.kind, s: p.s, n: span / p.s, fits: p.s <= span }));
  return { span, paces: all, follow: all.filter(p => p.fits).length, of: all.length, by: Object.fromEntries(all.map(p => [p.id, p])) };
}

/* the five-minute rule: the two papers' own figures. 1986 (Tandem): a disc and its share of processor and channel, about
   2,000 dollars for each access a second it delivers, so 30,000 dollars for its 15 a second; 5,000 dollars a MB of
   memory; records of a kilobyte, a thousand to the MB (break-even 400 seconds). 1997 (Dell's TPC-C system): 128 pages
   of 8 KB to the MB, 64 accesses a second a disc, 2,000 dollars a disc, 15 dollars a MB (about 266 seconds) */
export const RULES = {
  1986: { pagesPerMB: 1000, accessesPerSec: 15, discPrice: 30000, mbPrice: 5000, fact: 'five-minute-1986' },
  1997: { pagesPerMB: 128, accessesPerSec: 64, discPrice: 2000, mbPrice: 15, fact: 'five-minute-1997' }
};
export const breakEven = r => (r.pagesPerMB / r.accessesPerSec) * (r.discPrice / r.mbPrice);
/* a page used again every so many seconds: kept in memory when that is sooner than the break-even */
export const keep = (every, r) => every <= breakEven(r);

/* the memory wall: the processor about 80% faster a year, memory about 7% (memory-wall) */
export const CPU_A_YEAR = 1.8, MEM_A_YEAR = 1.07;
export function wall(years) {
  const y = Math.max(0, years), cpu = Math.pow(CPU_A_YEAR, y), mem = Math.pow(MEM_A_YEAR, y);
  return { years: y, cpu, mem, gap: cpu / mem };
}
