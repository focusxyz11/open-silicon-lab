/* Lineage (#665, docs/CHIP.md "Lineage: every part has an id"): every part of your chip has an id, says what it was made
   from, and the ledger can name it. Pure logic, no DOM, no words; tests in tests/lineage.test.mjs.

   A part is plain data: { id, kind, of, from, by, made }.
     kind  one of KINDS: a switch, a design (a block of the studio's bench), a slice (the ALU slice the core copies), a
           core (the core your slice is copied into), a program (what the core runs), a machine, or a chip.
     of    what it is, as data: the switch's short word (switch.js specKey), a design's job and text (design.js
           normalDesign), a slice's or a program's text, a core's register bit and select, a chip's own settings.
     from  the ids of the parts it was made from, sorted (the parts below it, never a copy of them).
     by, made  who made it and how (as a ledger entry says it: person, ai, both, program, example), or null for yours.
   Its id is a hash of its content alone (kind, of and from; never by or made), so the same part has the same id in every
   view, in every browser and in the ledger, whoever made it: idOf. The hash is two FNV-1a passes (32 bits each, two
   seeds) over the content written as canonical JSON (keys sorted, at every depth), 48 bits as 12 hex digits, in the
   form PART ('p-' and the digits), which no ledger entry's id (<date>-<kind>-<name>) can take. Not stations.js hashOf
   (a noise of about 17 bits, made for wavy edges, not for identity).

   partOf(thing) makes a part and keeps it in this page's book (BOOK: parts are computed, never stored, so the book holds
   those made here), and lineageOf(id) and usersOf(id) walk the book down (every part it was made from, all the way to
   the atom) and up (every part made from it). Both take another book (a list of parts or a Map) as their second
   argument, so a reader can walk a set of its own. The parts of your chip (your switch, your design and the chip itself)
   are made in src/engines/chiprecord.js (partsOf), where the stack is read. */
import * as SW from './switch.js';
import { normalDesign, starterOf } from './design.js';

export const KINDS = ['switch', 'design', 'slice', 'core', 'program', 'machine', 'chip'];
/* a part's id: 'p-' and 12 hex digits. scripts/ledger-guard.mjs repeats it (it runs none of the lab's code), and a test
   keeps the two the same */
export const PART = /^p-[0-9a-f]{12}$/;
export const isPart = s => typeof s === 'string' && PART.test(s);
const MADE = ['person', 'ai', 'both', 'program', 'example'];

/* ---- the id ---- */
/* canonical JSON: an object's keys sorted at every depth; undefined left out, as JSON leaves it */
export function canon(x) {
  if (x === null || typeof x !== 'object') return JSON.stringify(x === undefined ? null : x);
  if (Array.isArray(x)) return '[' + x.map(v => (v === undefined ? 'null' : canon(v))).join(',') + ']';
  return '{' + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}';
}
const fnv = (s, seed) => { let h = seed >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };
/* 48 bits: the first pass whole and the top half of the second (seeded apart, so the two are not one hash twice) */
export const hash48 = s => fnv(s, 0x811c9dc5).toString(16).padStart(8, '0') + (fnv(s, 0x01000193 ^ 0x5bd1e995) >>> 16).toString(16).padStart(4, '0');
/* the id of a part's content: its kind, what it is and the parts it was made from (sorted, so their order does not count) */
export const idOf = (kind, of, from = []) => 'p-' + hash48(canon({ kind, of: of === undefined ? null : of, from: [...new Set(from)].sort() }));

/* ---- the book: the parts made in this page ---- */
const BOOK = new Map(), BOOK_MAX = 4000;
function keep(p) {
  if (BOOK.has(p.id)) { const q = BOOK.get(p.id); if (q.by == null && p.by != null) BOOK.set(p.id, p); return BOOK.get(p.id); }
  if (BOOK.size >= BOOK_MAX) BOOK.delete(BOOK.keys().next().value);   /* the oldest goes first: a page that made thousands keeps the recent */
  BOOK.set(p.id, p);
  return p;
}
export const partById = (id, book) => { const B = bookOf(book); return (typeof id === 'string' && B.get(id)) || null; };
function bookOf(book) {
  if (book == null) return BOOK;
  if (book instanceof Map) return book;
  return new Map((Array.isArray(book) ? book : []).filter(p => p && isPart(p.id)).map(p => [p.id, p]));
}

/* ---- a part ---- */
const textOf = x => (typeof x === 'string' ? x : x && typeof x.code === 'string' ? x.code : '');
const make = (kind, of, from, by, made) => keep(Object.freeze({ id: idOf(kind, of, from), kind, of, from: Object.freeze([...new Set(from)].sort()), by: typeof by === 'string' && by ? by : null, made: MADE.includes(made) ? made : null }));
/* the core's register bit and select, as the studio keeps them (design.js build reads the same) */
const regsOf = r => (r && typeof r === 'object' ? { bit: typeof r.bit === 'string' ? r.bit : null, select: typeof r.select === 'string' ? r.select : null } : null);

/* thing: { kind, of, from, by, made }.
   - switch:  of a switch spec ({ mat, shape, mech, own }, fine settings will do) or its short word
   - design:  of a design of the studio ({ p, code, slice, regs }); the ALU's is the slice, the core's is the core (made
              from its slice), so the same text is one part however it was reached
   - slice, program: of its text (or { code })
   - core:    of { slice, regs } (the slice's text, or the starter's), made from its slice
   - machine, chip: of plain data (their own settings), from the parts given
   from (the ids it was also made from) is added to what the kind is made from; a thing with no kind is null */
export function partOf(thing) {
  if (!thing || typeof thing !== 'object' || !KINDS.includes(thing.kind)) return null;
  const { kind, by, made } = thing, also = (Array.isArray(thing.from) ? thing.from : []).filter(isPart), x = thing.of;
  if (kind === 'switch') return make('switch', { sw: typeof x === 'string' ? SW.specKey(SW.specOf(x)) : SW.specKey(x || {}) }, also, by, made);
  if (kind === 'slice') return make('slice', { code: normalDesign({ p: 'alu', code: textOf(x) || undefined }).code }, also, by, made);
  if (kind === 'program') return make('program', { code: normalDesign({ p: 'core', code: textOf(x) || undefined }).code }, also, by, made);
  if (kind === 'core') {
    const s = partOf({ kind: 'slice', of: x && typeof x.slice === 'string' ? x.slice : starterOf('alu'), by, made });
    return make('core', { regs: regsOf(x && x.regs) }, also.concat(s.id), by, made);
  }
  if (kind === 'design') {
    const d = normalDesign(x);
    if (d.p === 'alu') return partOf({ kind: 'slice', of: d.code, from: also, by, made });
    if (d.p === 'core') return partOf({ kind: 'core', of: { slice: x.slice, regs: x.regs }, from: also, by, made });
    return make('design', { p: d.p, code: d.code }, also, by, made);
  }
  /* a machine or a chip: its own settings as plain data (a copy, so a later change to the thing is not the part's) */
  return make(kind, x == null ? null : JSON.parse(canon(x)), also, by, made);
}
/* the parts of a studio design: the design (the slice for the ALU, the core for the core), and for the core its slice
   and its program. The home of a design's part id: reality.js partIdOf (the id the ledger's outside checks and verdicts
   name, read by the commons and the port) asks this, so every view names the same design by the same id (#969) */
export function designParts(design, who = {}) {
  if (!design || typeof design !== 'object') return { design: null, slice: null, program: null };
  const d = normalDesign(design), P = partOf({ kind: 'design', of: design, by: who.by, made: who.made });
  if (d.p !== 'core') return { design: P, slice: d.p === 'alu' ? P : null, program: null };
  return { design: P, slice: partOf({ kind: 'slice', of: typeof design.slice === 'string' ? design.slice : starterOf('alu'), by: who.by, made: who.made }), program: partOf({ kind: 'program', of: d.code, by: who.by, made: who.made }) };
}

/* ---- down and up ---- */
/* every part a part was made from, all the way down, nearest first, each once. A part named that this book does not hold
   is listed as { id, kind: null } (made elsewhere: its id is known, what it is is not) */
export function lineageOf(id, book) {
  const B = bookOf(book), start = partById(id, B); if (!start) return [];
  const seen = new Set([start.id]), out = [], queue = [...start.from];
  while (queue.length) {
    const k = queue.shift(); if (seen.has(k)) continue; seen.add(k);
    const p = B.get(k) || { id: k, kind: null, of: null, from: [], by: null, made: null };
    out.push(p); queue.push(...p.from);
  }
  return out;
}
/* every part made from a part, all the way up, nearest first, each once (in the book's order among equals) */
export function usersOf(id, book) {
  const B = bookOf(book); if (typeof id !== 'string') return [];
  const all = [...B.values()], seen = new Set([id]), out = [];
  for (let wave = [id]; wave.length;) {
    const next = all.filter(p => !seen.has(p.id) && p.from.some(f => wave.includes(f)));
    next.forEach(p => { seen.add(p.id); out.push(p); });
    wave = next.map(p => p.id);
  }
  return out;
}
/* the ids a part names, itself first: what a figure carried from it says it comes from */
export const lineIds = (id, book) => (partById(id, book) ? [id, ...lineageOf(id, book).map(p => p.id)] : []);
