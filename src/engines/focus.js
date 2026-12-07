/* Focus: where you are, as one object, always in the address (docs/ONE-WORLD.md §1 to §3). Pure logic, no DOM; tests in
   tests/focus.test.mjs.

   Every screen is a view of one state. Its parts:
     thing     the thing in hand: a place, a station, a part picked on the picture, a block of the first page, a challenge
     rung      how close: world (a place on the island), mind, machine, chip, block, gate, switch, atom
     stage     when in the chip's life: open, design, make, test, ship, use (src/engines/way.js STAGES)
     time      the field's time: a year of the first page's fifty years, where there is a scrubber
     version   which machine: a recipe's key (src/engines/arch.js keyOf), and after an @ the switch it is made of
               (src/engines/switch.js specKey, #611), said only when it is not today's silicon fin. Your stack writes
               it for the recipe it shows: another attempt's, or yours once it is not today's (#616) or its switch is
               yours; none is today's. The studio's Arrange does not write it yet (versionOf, versionKey)
     question  the question picked up: a lens (#/on/<lens>/...), a thread followed (#/ask/<thread>/...), a core
               question's card (#/q/<id>), or a thread picked on the picture (?q=)
   How sure a picture is stays a layer, never a part. The view that shows them, the camera, keeps the rest: which view,
   and its own position (the dive's world, the line's step, the stack's face, a page's own path).

   focusOf(address) reads one, addressOf(focus) writes it back: an address read and written back is the same address.
   A part the path cannot say is written after it as ?thing=…&time=…&version=…&q=… (the prototype's hash, kept in the
   lab's own path addresses). The Map (#/log) is the world pulled back: its address carries the address it was pulled
   back from (#/log/from/<that address>), and its focus is that one's.

   The level view (#/level/<thing>/<level>/<part>, docs/ONE-WORLD.md §4, #876) holds a thing of the grid of levels
   (src/data/levels.js): its thing is that thing, its rung the thing's (the transistor is the switch), and it stands
   outside the chip's life (no stage). The level and the part held are the camera's: any view that shows a cell of the
   grid says them after the path as ?lv=<level>.<part> (a camera's tail, never a part), so the Level move keeps the
   part you hold wherever it lands.

   ROUTES declares every move: which parts each changes. A move changes only what its route declares (the continuity
   contract); routeFor(move, from, to) finds the route a move takes, or null for one no route declares. */
import { whereOf, alongTo, carryOf, STAGES, stageOfPlace } from './way.js';
import { twinOf } from '../data/atlas.js';

export const PARTS = ['thing', 'rung', 'stage', 'time', 'version', 'question'];
/* how close, from the furthest: the island's places, then your stack's rungs from mind down to the atom */
export const RUNGS = ['world', 'mind', 'machine', 'chip', 'block', 'gate', 'switch', 'atom'];
/* the rung of a level of any view: the atlas's Turn where the level has a twin (a gate as designed, made, used), else
   this table: the machines a chip lives in, the wafer and the steps that work on the whole chip, the atoms' own steps */
const RUNG_OF = { mind: 'mind', machine: 'machine', building: 'machine', rack: 'machine', board: 'machine', phone: 'machine', phoneboard: 'machine', car: 'machine', ecu: 'machine', scanner: 'machine',
  campus: 'machine', hall: 'machine', server: 'machine', handset: 'machine', cabin: 'machine',
  die: 'chip', wafer: 'chip', test: 'chip', ship: 'chip', deposit: 'switch', slice: 'atom', clean: 'atom' };
export const rungOf = level => (!level ? null : RUNGS.includes(level) ? level : RUNG_OF[level] || (twinOf(level) || {}).used || null);

const TAIL = ['thing', 'time', 'version', 'q', 'lv'];
const segs = h => String(h || '').replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
const tailOf = h => { const i = String(h || '').indexOf('?'); return i < 0 ? new URLSearchParams() : new URLSearchParams(String(h).slice(i + 1)); };
/* the tail: the parts the path does not say, in one order, so an address written twice is written the same */
const tailStr = o => { const q = TAIL.filter(k => o[k] != null && o[k] !== '').map(k => k + '=' + encodeURIComponent(o[k])); return q.length ? '?' + q.join('&') : ''; };

/* the tail for some parts (thing, time, version, q), for a view that builds its own path */
export const tailFor = o => tailStr(o);
/* the views whose own path holds a thing, a time or a question; anywhere else they go in the tail */
const THING_IN_PATH = ['place', 'flight', 'hold', 'do', 'level'];
/* the rung of a thing of the grid of levels (src/data/levels.js THINGS): the fab is a place, no rung */
const THING_RUNG = { transistor: 'switch' };
const blank = view => ({ camera: { view }, thing: null, rung: null, stage: null, time: null, version: null, question: null });

export function focusOf(address) {
  const h = String(address || '#/'), p = segs(h), k = p[0] || '', T = tailOf(h);
  /* a face of the card open (#549): the question it holds, over the address under it */
  if (k === 'on') { const f = focusOf('#/' + p.slice(2).join('/') + (h.includes('?') ? h.slice(h.indexOf('?')) : '')); f.camera.on = p[1] || ''; if (p[1] && p[1] !== 'do') f.question = p[1]; return f; }
  /* the Map: the world pulled back from where you were */
  if (k === 'log' && p[1] === 'from') { const i = h.indexOf('?'), from = p.slice(2).join('/') + (i < 0 ? '' : h.slice(i)), f = focusOf('#/' + from); return Object.assign(f, { camera: { view: 'log', from } }); }
  let f;
  if (!k || k === 'hold') {
    f = blank('hold');
    if (p[1] === 'years' && p[2]) f.time = p[2]; else if (p[1]) f.thing = p[1];
  } else if (k === 'q') { f = blank('q'); f.question = p[1] || null; }
  else if (k === 'ask') { f = blank('ask'); f.camera.level = p[2] || null; f.question = p[1] || null; }
  else if (k === 'place') {
    const flight = /^\d+$/.test(p[2] || '') && ['datacentre', 'phones', 'cars'].includes(p[1]);
    f = blank(flight ? 'flight' : 'place'); f.camera.place = p[1] || null; f.thing = flight || !p[2] || p[2] === 'inside' ? p[1] || null : p[2];
    if (flight) f.camera.n = p[2]; if (p[2] === 'inside') f.camera.inside = true;
  } else if (k === 'do') { f = blank('do'); f.thing = p[1] || null; if (p[2]) f.camera.job = p[2]; }
  else if (k === 'dive' || k === 'line' || k === 'studio' || k === 'bench') {
    f = blank(k); f.camera.level = p[1] || null;
    if (k === 'dive' && p[2]) f.camera.world = p[2];
    if (k === 'bench' && p[2]) f.camera.ch = p[2];
  } else if (k === 'fab') { f = blank('fab'); f.camera.step = p[1] || null; if (p[2]) f.camera.level = p[2]; }
  else if (k === 'chip') { f = blank('chip'); f.camera.row = p[1] != null ? p[1] : null; if (p[2]) f.camera.build = p[2]; }
  else if (k === 'stack') { f = blank('stack'); f.camera.rest = p.slice(1); }
  else if (k === 'level') { f = blank('level'); f.thing = p[1] || null; f.camera.level = p[2] || null; f.camera.part = p[3] || null; f.rung = THING_RUNG[f.thing] || null; }
  else { f = blank(k); f.camera.rest = p.slice(1); }
  /* the parts every view shares, from the cell of the grid the address is (way.js): the stage, and the rung of its level */
  const W = whereOf('#/' + p.join('/'));
  if (!['hold', 'q', 'log', 'level'].includes(f.camera.view) && !['you', 'challenges', 'questions', 'read', 'w', 'machines', 'blueprint', 'stations'].includes(k)) {
    f.stage = W.stage || null;
    f.rung = f.camera.view === 'place' || f.camera.view === 'island' ? (W.place ? 'world' : null) : rungOf(W.level);
  }
  /* what the path did not say */
  if (!THING_IN_PATH.includes(f.camera.view) && T.has('thing')) f.thing = T.get('thing');
  if (f.camera.view !== 'hold' && T.has('time')) f.time = T.get('time');
  if (T.has('version')) f.version = T.get('version');
  if (!f.question && T.has('q')) { f.question = T.get('q'); f.camera.q = true; }
  if (T.has('lv')) f.camera.lv = T.get('lv');
  return f;
}

export function addressOf(f) {
  const c = (f && f.camera) || { view: 'island' }, v = c.view;
  if (v === 'log' && c.from != null) return '#/log/from/' + c.from;
  let path;
  if (v === 'hold') path = f.time != null ? 'hold/years/' + f.time : f.thing ? 'hold/' + f.thing : '';
  else if (v === 'q') path = 'q' + (f.question ? '/' + f.question : '');
  else if (v === 'ask') path = ['ask', f.question, c.level].filter(x => x != null).join('/');
  else if (v === 'flight') path = 'place/' + c.place + '/' + c.n;
  else if (v === 'place') path = 'place/' + c.place + (c.inside ? '/inside' : f.thing && f.thing !== c.place ? '/' + f.thing : '');
  else if (v === 'do') path = ['do', f.thing, c.job].filter(x => x != null).join('/');
  else if (v === 'dive' || v === 'line' || v === 'studio' || v === 'bench') path = [v, c.level, c.world || c.ch].filter(x => x != null).join('/');
  else if (v === 'fab') path = ['fab', c.step, c.level].filter(x => x != null).join('/');
  else if (v === 'chip') path = ['chip', c.row, c.build].filter(x => x != null).join('/');
  else if (v === 'level') path = ['level', f.thing, c.level, c.part].filter(x => x != null).join('/');
  else path = [v].concat(c.rest || []).join('/');
  const on = c.on != null ? 'on/' + c.on + '/' : '';
  const qInTail = c.q || (f.question && c.on == null && !['q', 'ask'].includes(v));
  const tail = tailStr({ thing: THING_IN_PATH.includes(v) ? null : f.thing, time: v === 'hold' ? null : f.time, version: f.version, q: qInTail ? f.question : null, lv: c.lv });
  return '#/' + on + path + tail;
}

/* the version part read and written (#611): { recipe, sw } from 'far/charge/program/few@ge/gaa/therm'; a version with
   no @ is a recipe alone, as before */
export function versionOf(v) {
  const s = v == null ? '' : String(v), i = s.indexOf('@');
  return i < 0 ? { recipe: s || null, sw: null } : { recipe: s.slice(0, i) || null, sw: s.slice(i + 1) || null };
}
export const versionKey = (recipe, sw) => (recipe || sw ? (recipe || '') + (sw ? '@' + sw : '') : null);

/* a focus with some of its parts changed (a view writes only its own): the same camera */
export const withParts = (f, parts) => Object.assign({}, f, { camera: Object.assign({}, f.camera) }, parts);
/* the address a view writes when it changes its own parts, the rest kept */
export const writePart = (address, parts) => addressOf(withParts(focusOf(address), parts));
/* the address of the Map pulled back from an address (the Map itself, or a page with no place on the grid, as it is) */
export const mapOf = address => { const f = focusOf(address); if (f.camera.view === 'log') return f.camera.from != null ? addressOf(f) : '#/log';
  return f.rung || f.stage ? '#/log/from/' + String(address || '#/').replace(/^#\/?/, '') : '#/log'; };
/* the address the Map was pulled back from, if any */
export const fromOf = address => { const f = focusOf(address); return f.camera.view === 'log' && f.camera.from != null ? '#/' + f.camera.from : null; };

/* ---- the routes: every move, and the parts it changes. The camera may change on any of them (a move from the dive to
   the bench is one view for another); the parts it does not declare stay. ----
     tap     picks the thing
     in/out  how close: the rung, and the thing becomes what you went into or out of
     along   the stage, keeping the thing and the rung wherever they exist at that stage; where the rung does not, the
             view steps visibly to the nearest that does (a stage's place on the island, the rung dropped and carried:
             way.js carryOf), and says why in one line (stepped)
     step    walking a row of steps (the line, the studio's bench): each step shows the level it shows, at its stage
     set     a dial on the thing: which machine
     scrub   the field's time, by its scrubber (the first page's years)
     hold    carries: the thing comes with you
     ask     picks up a question by its mark, or puts it down
   and the ways in that change more than one part, each flown by the camera:
     hold-stack  the first page's last block to your stack: its years and its block left for a rung, the square carried
                 (?thing=square, #579), and the question open on the page as you held (?q=, #616)
     hold-years  on the first page, the whole chip (#/, where it opens, #582) to the fifty years and back: a block left
                 for a year (#/hold/years, their start; #/hold/years/<year>)
     go-inside   a place's Go inside: from the place to its first level (or a station to its machine)
     lit-level   a core question's card to the level it lights (#/on/<id>/<address>)
     pull-back   the Map pulled back from where you were: no part changes, the atlas holds them all
     map-cell    a cell of the Map, or a jump by name: the atlas sets how close and the stage at once
     read/leave  to a reading page with no place on the grid (a world, your log, the Map opened by its address), and out
                 of one: it holds no part while you read, and its way back returns you
     link        a shared link or an address typed: what it says, whole
     level       the Level move (src/engines/levels.js moveLevel): the same thing and the part you hold, at another
                 level; it changes no part. Only the camera changes (the level, the part held, and the view that shows
                 that cell); where a view has a thing or a stage the level view stands outside of (the challenge's
                 own, the dive's stage of use), it puts them down and picks them up again, as along steps off a rung
     ensemble    parts acting together (#849, #/together/<level>): from the dive at a level to the same level, many of
                 its parts over time, and back; the Ensemble level of the grid (way.js ensembleOf). It changes no part:
                 the rung stays, and the dive's stage of use is put down (the view stands outside the chip's life) and
                 picked up again on the way back */
const READING = ['log', 'you', 'challenges', 'questions', 'read', 'w', 'machines', 'build', 'blueprint', 'stations'];
export const ROUTES = {
  tap: { parts: ['thing'] },
  in: { parts: ['rung', 'thing'] },
  out: { parts: ['rung', 'thing'] },
  along: { parts: ['stage'], steps: ['rung', 'thing'] },
  step: { views: ['line', 'bench'], parts: ['rung', 'stage', 'thing'] },
  set: { parts: ['version'] },
  scrub: { parts: ['time'] },
  hold: { parts: ['thing'] },
  ask: { parts: ['question'] },
  'hold-stack': { from: ['hold'], to: ['stack'], parts: ['time', 'thing', 'rung', 'stage', 'question'] },
  'hold-years': { from: ['hold'], to: ['hold'], parts: ['thing', 'time'] },
  'go-inside': { from: ['place', 'island'], parts: ['thing', 'rung', 'stage'] },
  'lit-level': { from: ['q'], parts: ['rung', 'stage', 'thing'] },
  'pull-back': { to: ['log'], parts: [] },
  'map-cell': { from: ['log'], parts: ['thing', 'rung', 'stage', 'question'] },
  read: { to: READING, parts: PARTS.slice() },
  leave: { from: READING, parts: PARTS.slice() },
  link: { parts: PARTS.slice() },
  level: { views: ['level', 'dive', 'do', 'stack', 'together'], parts: [], steps: ['thing', 'stage'] },
  ensemble: { views: ['dive', 'together'], parts: [], steps: ['stage'] }
};
/* the parts that differ between two focuses */
export const changed = (a, b) => PARTS.filter(k => (a[k] == null ? null : String(a[k])) !== (b[k] == null ? null : String(b[k])));
/* along may step off the rung only where it does not exist at that stage: landing on the stage's place (world) or on a
   page with no rung; and it puts the thing down where the thing does not exist (a challenge, or a part of one picture) */
const stepped = (a, b) => b.rung == null || b.rung === 'world' || a.rung == null;
const mayStep = (k, a, b) => (k === 'thing' ? b.thing == null || stepped(a, b) : stepped(a, b));
/* the Level move keeps the rung and the question; a thing or a stage only one side has is put down or picked up */
const levelSteps = (k, a, b) => a[k] == null || b[k] == null || a.camera.view === 'do' || b.camera.view === 'do';
const fits = (R, a, b) => (!R.from || R.from.includes(a.camera.view)) && (!R.to || R.to.includes(b.camera.view)) && (!R.views || (R.views.includes(a.camera.view) && R.views.includes(b.camera.view)));
/* the route a move takes from one focus to another: the move's own if it declares every part that changed, else a way
   in whose views fit; null when no route declares it. A move that changes nothing needs none ('stay') */
export function routeFor(move, a, b) {
  const ch = changed(a, b);
  if (!ch.length) return 'stay';
  const ok = id => { const R = ROUTES[id]; if (!R || !fits(R, a, b)) return false;
    return ch.every(k => R.parts.includes(k) || (R.steps && R.steps.includes(k) && (id === 'level' || id === 'ensemble' ? levelSteps(k, a, b) : mayStep(k, a, b)))); };
  if (move !== 'link' && ok(move)) return move;
  const named = ['step', 'hold-stack', 'hold-years', 'go-inside', 'lit-level', 'pull-back', 'map-cell', 'read', 'leave'].find(ok);
  return named || (move === 'link' && ok('link') ? 'link' : null);
}

/* along from an address: where alongTo lands (way.js), with the question you hold carried there (the continuity
   contract, docs/ONE-WORLD.md §3: your record and the question you hold come with you). A lens held on a level stays a
   face of the card (#/on/<lens>/...), any other question goes in the tail (?q=). Null where you are already at that stage */
export function alongFrom(address, stage, carry) {
  const W = whereOf(address); if (carry && W.view === 'island') W.carry = carry;
  const to = alongTo(W, stage); if (!to) return null;
  const a = focusOf(address); if (!a.question) return to;
  const b = focusOf(to); if (a.camera.on != null) b.camera.on = a.camera.on; else { b.question = a.question; b.camera.q = true; }
  return addressOf(b);
}
/* along from an address, told before you take it (the bar's stage did, #578, until the steps left the bar, #806):
   where it lands, as what to name. Null where you are already at that stage.
     { stage, to, kind, level, view, place, carry }  kind: level (a level, as it is at that stage, in a view), view (a
     view with no level), place (the stage's place on the island); carry: the level carried there, if any. Its words
     (loop.pv.*, loop.view.*) wait in src/data/waiting-words.json for the loop's new form (#807) */
export const VIEW_WORD = { dive: 'dive', line: 'line', bench: 'bench', studio: 'studio', chip: 'chip', stack: 'stack', fab: 'fab', flight: 'flight', board: 'board' };
export function previewOf(address, stage, carry) {
  const W = whereOf(address); if (carry && W.view === 'island') W.carry = carry;
  const to = alongTo(W, stage); if (!to) return null;
  const f = focusOf(to), v = f.camera.view;
  if (v === 'place' || v === 'island') return { stage, to, kind: 'place', place: f.camera.place, carry: carryOf(W, to) };
  const level = f.camera.level || (v === 'chip' ? whereOf(to).level : v === 'stack' ? (f.camera.rest || []).filter(x => !STAGES.includes(x))[0] : null) || null;
  return { stage, to, kind: level ? 'level' : 'view', level, view: VIEW_WORD[v] || 'dive', carry: null };
}
/* the stage of a place, for the Map's columns (the sandbank of what does not exist yet stands with what is open) */
export const columnOf = place => stageOfPlace(place) || 'open';
