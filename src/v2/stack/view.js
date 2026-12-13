/* Your stack (#/stack, docs/PATH.md step 4): the lab's second core visual system. One world: a sheet of every recipe,
   need by need (the population); your recipe is one plot on it; out of that plot your computer rises as seven plates,
   atom to mind (the anatomy), its forks the recipe's genes beside the rungs they choose (the recipe); time runs from the
   dock (growth). One camera: the plan from far, tilted and opened up close; in is zoom, no cut.
   Designed and built by Claude Fable 5.2 as the prototype docs/prototypes/stack/ (from a first version by Claude Opus
   5.5); ported into the lab by Claude Opus 5.5 in the nightly build: the lab's carry (src/engines/path.js) on the
   dive's level ids, the lab's words (sk.*, and the architecture lab's ar.*), styles (src/styles/stack.css), marks of how
   true (src/v2/fid.js) and core questions (src/data/frame.js), and a DOM mirror of the canvas for the keyboard and
   screen readers (every rung, gene and plot). Loaded only when #/stack opens (src/v2/glue/stack.js).

   createStack(host, { still, entries, genome, done, stones, lensesAt, card }) -> { show(at), hide(), ... }: at is a rung
   id, 'field', or nothing (your stack). entries: the attempts at an architecture kept in the ledger (settled entries,
   src/engines/population.js; #448: every point on the field comes from them, and the lab runs no agent); genome: the
   options proposed for a gene (#452), shown under the gene's own, marked a guess; done: the challenges won (they raise
   their directions once, arch.js broughtOf); stones(rung): the challenges on a rung, [{ id, href, title, won }], drawn as
   squares under its plate's front edge, inked when won, and offered in its controls as ways to play (#451).
   The questions and the card (#447): lensesAt(level) the questions that live at a level of the lab (src/engines/frame.js);
   the marks on the stack are those, weighed by the carry (model.js marksOf), at most three while you look, every one of
   a rung with Ask open, none in Do. The stack wears the lab's one frame and card (src/v2/stack/card.js): card is
   { level(key), mode(), inset(), mark(m), putDown() }, told where you are ('stack', a rung, or null on the field) and
   asked how much of the picture the card takes; the rung's controls (.sk-ctl) are its Do face.
   moved(): called when the address changes under the view, so the loop in the bar follows. show(at, face): along turns
   every plate to a face, as designed, made or used (#456, src/v2/stack/faces.js); the address says it
   (#/stack/<face>/<rung>, used if none). A face's controls are the rung's Do face like any other.
   Two lenses held (#449, src/engines/stacklens.js): setLens({ rung, id, pair }) with a pair paints the pair's shape. A
   chain numbers the rungs the pair's measure climbs, lit where it passes its line, the carry's vias between lit steps
   lit too; a fork splits every plate by a line you drag (on the picture, by its handle, or in the card), your stack on
   the left, the same stack with the pair's gene forked on the right, each side painted and drawn from its own carry; a
   front is the field for two needs, drawn in the card (pairHtml). */
import { t, fmtNum } from '../../core/i18n.js';
import { esc } from '../../core/esc.js';
import { theme } from '../../core/ui.js';
import { mark, statusMark, grainOf, horizonAt } from '../fid.js';
import * as MT from '../material.js';
import { heart } from '../sound.js';
import { FINE_OF, CHOICES, V_RANGE, ARRANGE, FORMATS, CARE } from '../../data/path.js';
import { routeOf, gainOf, sweetOf, RESIST0 } from '../../engines/litho.js';
import { dieAt } from '../../engines/stations.js';
import { A, SW, P, G, RUNGS, EXAMPLE, GENE_AT, GENE_OF, RUNG_DIR, clamp, carry, see, todayOf, two, stoneOf, marksOf, stackMarks, rungName, RECIPES, RIDX, BLOCK, NEEDS, POT, CAN, CELLCAN, fxOf, bestNeed, recipeName, population, census, times, pct, X0, beatOf, cracksOf, fmtE } from './model.js';
import { holder, credit, plotCard, sinceVisit, sinceLine, seasonLine, portCard, champWords, pointEv, evWords, landmarksHtml, factOf, evSpans, evApart } from './field.js';
import { facts } from '../../core/facts.js';
import { proposedHtml, openWords } from './genome.js';
import * as SL from '../../engines/stacklens.js';
import * as PU from './purpose.js';
import { PIC, passedPic, makePen, glyph } from './pics.js';
import * as FX from './faces.js';
import * as GR from './grow.js';
import * as GV from './graves.js';
import { unOn } from '../../engines/way.js';
import { tailFor, mapOf, versionOf, versionKey } from '../../engines/focus.js';
import { ADDRESS } from '../levelstrip.js';
import { switchOfFine } from './keep.js';
import { diffsOf, diffHtml, SHOW_MS } from './diffs.js';
import { mountVerdict } from './verdict.js';
import { guessRows, wireGuess } from './guess.js';
import { deviceHtml } from './device.js';
import { createMap } from './map.js';
import { mountCall, changeOf } from './call.js';
import { normalCalls } from '../../engines/calls.js';

const NR = RUNGS.length, KEY = 'osl-stack';
const lerp = (a, b, u) => a + (b - a) * u, ease = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const optName = (k, o) => t('ar.opt.' + k + '.' + o), optSub = (k, o) => t('ar.opt.' + k + '.' + o + '.d'), need = n => t('ar.need.' + n), asNeed = n => t('sk.as.' + n);
/* colour: the lab's ground and ink (base.css); blue is a way in, red the signal, warm a question */
const THEMES = { dark: { bg: '#0b1120', ink: '#eef2f8', mut: '#9aa8bd', acc: '#5aa9ff', bad: '#ff6b62', warm: '#ffb347', panel: '#121b2e', good: '#45d08a' }, light: { bg: '#dfe8f2', ink: '#16202e', mut: '#5b6a80', acc: '#2f7de1', bad: '#d8403a', warm: '#b86f0c', panel: '#f6f9fc', good: '#1f9d5c' } };
const mk = h => { const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16); return a => 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; };

/* the sheet: six needs across, genes away from today's computer going away from you */
const PW = 9, PD = 2, GX = 0.7, GY = 0.55, NX = 7, COLGAP = 8, BGAP = 6;
const COLW = NX * PW + (NX - 1) * GX, CSTEP = COLW + COLGAP, WID = 6 * COLW + 5 * COLGAP;
const BY = []; { let y = 0; for (let d = 0; d < 5; d++) { const rows = d ? Math.ceil(BLOCK[d].length / NX) : 1; BY[d] = { y0: y, rows, y1: y + rows * (PD + GY) - GY }; y = BY[d].y1 + BGAP; } }
const TOP = BY[4].y1, SHEET = { x0: -36, x1: WID + 5, y0: -20, y1: TOP + 23 };
function plotRect(n, ri) { const r = RECIPES[ri]; if (!r.d) return { x: n * CSTEP + (COLW - PW) / 2, y: 0 }; return { x: n * CSTEP + (r.slot % NX) * (PW + GX), y: BY[r.d].y0 + ((r.slot / NX) | 0) * (PD + GY) }; }
function plotAt(x, y) {
  const n = Math.floor((x + COLGAP / 2) / CSTEP); if (n < 0 || n > 5) return null;
  const cx = x - n * CSTEP; if (cx < -0.4 || cx > COLW + 0.4) return null;
  for (let d = 0; d < 5; d++) {
    if (y < BY[d].y0 - 0.3 || y > BY[d].y1 + 0.3) continue;
    if (!d) return Math.abs(cx - COLW / 2) <= PW / 2 + 0.4 ? { n, ri: BLOCK[0][0] } : null;
    const row = clamp(Math.floor((y - BY[d].y0) / (PD + GY)), 0, BY[d].rows - 1), col = clamp(Math.floor(cx / (PW + GX)), 0, NX - 1), ri = BLOCK[d][row * NX + col];
    return ri == null ? null : { n, ri };
  }
  return null;
}

export function createStack(host, opts = {}) {
  const still = () => !!(opts.still && opts.still());
  host.innerHTML = '<canvas class="sk-world" role="img"></canvas><div class="sk-map"></div>' +
    '<header class="sk-head"><h1 class="sk-ttl"></h1><nav class="sk-rail"></nav><select class="sk-railsel"></select><div class="sk-faces" role="group"></div><div class="sk-tools"><button type="button" class="sk-snd lnk" aria-pressed="false"></button><span class="sk-fid"></span><button type="button" class="sk-reset lnk"></button></div></header>' +
    '<nav class="sk-sr"></nav><div class="sk-genes"></div><div class="sk-marks"></div><div class="sk-diffs" role="status" aria-live="polite"></div><button type="button" class="sk-ghost away" hidden></button><button type="button" class="sk-horiz" hidden></button><button type="button" class="sk-beat" hidden><canvas aria-hidden="true"></canvas><span></span></button><button type="button" class="sk-split" role="slider" aria-valuemin="5" aria-valuemax="95" hidden><i></i></button><section class="sk-ctl" hidden></section><div class="sk-pop" hidden></div>' +
    '<footer class="sk-foot"><p class="sk-since" hidden></p><p class="sk-say" role="status" aria-live="polite"></p><div class="sk-cards" hidden></div><div class="sk-card" hidden></div><div class="sk-dock"></div></footer>';
  const root = host, $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const cv = $('.sk-world'), ctx = cv.getContext('2d'), CTL = $('.sk-ctl');
  /* the card the stack wears (src/v2/stack/card.js), once the glue has made it; the questions that live at a level, kept */
  const card = () => opts.card || {}, mode = () => (card().mode ? card().mode() : 'look'), ins = () => (card().inset ? card().inset() : { l: 0, r: 0, b: 0 });
  const LZ = {}, lensesAt = lv => LZ[lv] || (LZ[lv] = opts.lensesAt ? opts.lensesAt(lv) : []);
  let C = {};
  const css = getComputedStyle(document.documentElement), FONT = { serif: css.getPropertyValue('--serif').trim() || 'serif', sans: css.getPropertyValue('--sans').trim() || 'sans-serif', mono: css.getPropertyValue('--mono').trim() || 'monospace' };
  const fSerif = (px, w = 600, it = false) => (it ? 'italic ' : '') + w + ' ' + px + 'px ' + FONT.serif, fSans = (px, w = 400) => w + ' ' + px + 'px ' + FONT.sans, fMono = (px, w = 400) => w + ' condensed ' + px + 'px ' + FONT.mono;
  /* MC: the same tokens as hex, for the stage's material and the grain (src/v2/material.js) */
  let MC = {};
  function setTheme() { const th = theme() === 'light' ? 'light' : 'dark', T = THEMES[th]; C = {}; for (const k in T) C[k] = mk(T[k]); C.dark = th === 'dark'; MC = { bg: T.bg, ink: T.ink, muted: T.mut, accent: T.acc, panel: T.panel, bad: T.bad, warm: T.warm }; dirty = true; }

  /* ---------- your stack: what you have made, kept in this browser ---------- */
  const POP = population(opts.entries ? opts.entries() : []), GENOME = opts.genome ? opts.genome() : [];
  /* the proposed column (#481): the purpose the field shows past the six needs, the open need now if there is one; the
     sheet widens by a column while any is proposed */
  let COL = null;
  const recol = () => { COL = PU.columnOf(opts.purposes ? opts.purposes() : null, POP); SHEET.x1 = WID + 5 + (COL ? CSTEP : 0); };
  recol();
  const brought = () => A.broughtOf(opts.done ? opts.done() : {});
  const fresh = () => { const a = A.start(A.TODAY, brought()); return { F: Object.assign({}, EXAMPLE), g: Object.assign({}, A.TODAY), aim: 'any', A: a, T: A.treeOf(A.TODAY), focus: [], stones: brought(), first: {}, H: A.histOf(a), slip: null, slipKey: null }; };
  const S = fresh();
  /* your switch, kept from the lab where it was invented (#611, keep.js keepSwitch): the switch it replaced, so the stack
     says what moved most when it opens */
  let swFrom = null;
  try { const k = JSON.parse(localStorage.getItem(KEY) || 'null'); if (k && k.A && A.isKey(A.keyOf(k.A.g)) && NEEDS.includes(k.aim)) { Object.assign(S.F, k.F); S.g = k.A.g; S.A = A.bring(k.A, brought()); S.T = k.T || A.treeOf(S.g); S.aim = k.aim; S.focus = k.focus || []; S.stones = Object.assign({}, k.stones || {}, brought()); S.first = k.first || {}; S.H = k.H && k.H.start ? k.H : null; S.slip = k.slip || null; S.slipKey = k.slipKey || null; swFrom = typeof k.swFrom === 'string' ? k.swFrom : null; } } catch (e) { /* a fresh start */ }
  /* your calls (#852, src/v2/stack/call.js): what you said a change would do to energy, beside what the engine found, kept with your stack for your record */
  try { const k = JSON.parse(localStorage.getItem(KEY) || 'null'); S.calls = normalCalls(k && k.calls); } catch (e) { S.calls = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ F: S.F, aim: S.aim, A: S.A, T: S.T, focus: S.focus, stones: S.stones, first: S.first, H: S.H, slip: S.slip, slipKey: S.slipKey, calls: S.calls })); } catch (e) { /* not kept */ } };
  const extra = (F, g) => { const spec = SW.normal({ mat: F.mat, shape: F.shape, mech: F.mech, own: F.own }), sw = SW.switchOf(spec); return { F, g, spec, sw, M: sw.mat }; };
  const make = (F, g, aim, assume) => { const R = carry(F, g, aim, assume); return { R, V: see(R), D: extra(R.fine, R.recipe) }; };
  let Y = make(S.F, S.g, S.aim), Yprev = Y, marks = [], QB = {}, lens = null, CEN = null, proposals = null, portOn = false, purposeOn = false, PFORM = PU.loadForm(), PSLIP = '', wave = null, pings = [], grewAt = -1e9;
  const R = () => Y.R;
  /* Grow an architecture, played here (#450, src/v2/stack/grow.js): the history of the line being grown, for the ledger
     (arch.js histOf: begun again at every start, a year's focus at every year, a fork or a stone at the year grown
     before it), and the two challenges, won here as soon as their goal is met */
  const restartH = () => { S.H = A.histOf(S.A); }, changeH = c => { if (S.H) S.H.changes.push(c); };
  const slipKey = () => (S.H ? JSON.stringify([S.H.start, S.H.years.length, S.H.changes.filter(c => c.gene != null)]) : '');
  let keepNo = null;
  /* and Back from the graveyard (#1235, src/v2/stack/graves.js goalOf: archniche's goal, from a lost machine's recipe),
     won here the same way */
  function goals() { if (!opts.win) return; for (const id of GR.GOAL_IDS) if (A.goalOf(S.A, id).met && opts.win(id)) say(t('ar.done.' + id)); if (GV.goalOf(S.A).met && opts.win(GV.GOAL_ID)) say(t('ar.done.' + GV.GOAL_ID)); }
  function growHtml() {
    const won = opts.done ? opts.done() : {}, slip = S.slip && S.slipKey === slipKey() && opts.archSlip ? opts.archSlip(S.slip) : '';
    return GR.growHtml({ st: S.A, tree: S.T, ghosts: POP.filter(a => a.by === 'ledger' && a.key === mineKey()), done: id => !!won[id], title: id => (opts.titleOf ? opts.titleOf(id) : id), keep: { on: !!opts.keepArch && A.novelty(S.g) > 0 && S.A.year > 0 && !!S.H, slip, no: keepNo, sign: opts.signHtml ? opts.signHtml() : '' } });
  }
  /* your switch as a short word, and whether it is yours (not today's silicon fin): the address says it (#611) */
  const swKey = () => SW.specKey(switchOfFine(S.F)), swMine = () => swKey() !== SW.specKey(SW.START);
  /* a switch arrived (from the lab's keeping, or a link's version): set on your stack as one change, through the same
     carry, and what moved most said against the stack it was (b4) */
  function takeSwitch(key, b4) {
    const s = SW.specOf(key); if (SW.specKey(s) !== key) return false;
    Object.assign(S.F, { mat: s.mat, shape: s.shape, mech: s.mech }); if (s.mat === 'own') S.F.own = Object.assign({}, s.own); else delete S.F.own;
    const before = b4 || R(); refresh(0); swFrom = null; if (R() !== before) settle(before); return true;
  }
  const mineKey = () => A.keyOf(S.g), mineRi = () => RIDX.get(mineKey()), aimN = () => NEEDS.indexOf(S.aim);
  const mineAtt = () => ({ key: mineKey(), g: S.g, st: S.A, by: 'you', mine: true });
  const recount = () => { CEN = census(POP, mineAtt()); };
  /* what changed on the field since your last visit (the census without yours), kept in this browser */
  /* and the closed seasons' champions, as history: named on a desktop, counted on a phone (#480) */
  const SINCES = (() => { const c0 = census(POP), s = sinceLine(sinceVisit(POP, { champ: c0.champ }, new Date().toISOString().slice(0, 10)), POP, { champ: c0.champ }), o = opts.over ? opts.over() : 0;
    return [false, true].map(short => [s, seasonLine(o, short)].filter(Boolean).join(' ')); })(), SINCE = SINCES[0];
  const yoursAt = r => FINE_OF[r].some(k => String(S.F[k]) !== String(EXAMPLE[k])) || !!R().rungs[r].fork;
  /* who chose a rung, for Only humans (#449): an agent whose fork you took, you, or the lab's example */
  /* two lenses held (#449): where the fork's line splits the plates, the option asked for each gene, the second need of
     the front, and the forks' carries kept */
  let split = 0.5, needB = null, PS = null, splitDrag = false; const forkAsk = {}, F2 = new Map();
  const byAgent = new Set(), whoAt = r => (R().rungs[r].fork && GENE_OF[r] && byAgent.has(GENE_OF[r]) ? 'agent' : yoursAt(r) ? 'you' : 'lab');

  /* ---------- the camera ---------- */
  let vw = 0, vh = 0, dpr = 1, dirty = true, U = 1, on = false, raf = 0;
  const cam = { x: WID / 2, y: TOP / 2, z: 0, s: 3, T: 0, G: 0.9, ex: 0, ox: 0, oy: 0, cosT: 1, sinT: 0, kx: 0 };
  const view = { level: 'field', n: aimN(), r: mineRi(), i: -1 };
  let anim = null, stackAt = null;
  /* the face every plate is turned to along a chip's life, and the step each face of each rung stands at */
  let face = 'use'; const fstep = {};
  const stepFor = (f, r) => { const k = f + r; if (fstep[k] == null) fstep[k] = FX.faceAt(R(), r, f).home; return fstep[k]; }, stepAt = r => stepFor(face, r);
  /* the stage is a material (#573, src/v2/material.js): along turns every plate from the bottom up, drawn line to solid
     matter to lit and flowing, each plate's value easing through the stages between, with no cut; at once if still */
  const TURN = MT.createTurn(NR, face);
  function setFace(f, quiet) { if (!FX.FACES.includes(f) || f === face) return; face = f; TURN.set(f, performance.now(), still()); if (!quiet) say(t('sk.face.say.' + f)); dirty = true; ui(); if (card().turned) card().turned(); }
  const turn = d => { if (view.level !== 'field') setFace(FX.FACES[(FX.FACES.indexOf(face) + d + 3) % 3]); };
  const trig = () => { cam.cosT = Math.cos(cam.T); cam.sinT = Math.sin(cam.T); cam.kx = 0.2 * cam.sinT; };
  function proj(x, y, z = 0) { const dy = y - cam.y; return [vw / 2 + cam.ox + (x - cam.x + dy * cam.kx) * cam.s, vh / 2 + cam.oy - (dy * cam.cosT + (z - cam.z) * cam.sinT) * cam.s]; }
  function unproj(X, Y0, z = 0) { const dy = (-(Y0 - vh / 2 - cam.oy) / cam.s - (z - cam.z) * cam.sinT) / cam.cosT; return [cam.x + (X - vw / 2 - cam.ox) / cam.s - dy * cam.kx, cam.y + dy]; }
  const phone = () => vw < 760;
  let footH = 0, headH = 120, sinceH = 0;
  /* the room the bars leave: the head above; below, the dock (standing on the card's sheet on a phone, beside the caption
     on a desktop) and the caption; on the field, the line of what changed since your last visit stands over the foot */
  let footB = 0, capH = 0;
  const sinceRoom = () => (view.level === 'field' ? sinceH || (phone() ? 46 : 22) : 0);
  const chrome = () => (phone() ? { top: headH + 8, bot: Math.max(120, footH + footB + 14) + sinceRoom() } : { top: headH + 6, bot: Math.max(128 + sinceRoom(), footH + footB + 18 + sinceRoom(), capH + 18) });
  const fitAll = () => { const c = chrome(); return Math.min((vw - 24) / (SHEET.x1 - SHEET.x0), (vh - c.top - c.bot) / (SHEET.y1 - SHEET.y0)); };
  function poseField() {
    const c = chrome(), h = SHEET.y1 - SHEET.y0, tall = phone() && vh > vw, s = tall ? (vh - c.top - c.bot) / h : fitAll();   /* a tall phone fits the sheet's height and pans across the needs */
    return { x: tall ? clamp(aimN() * CSTEP + COLW / 2, SHEET.x0 + vw / 2 / s - 2, SHEET.x1 - vw / 2 / s + 2) : (SHEET.x0 + SHEET.x1) / 2, y: (SHEET.y0 + SHEET.y1) / 2, z: 0, s, T: 0, G: 0.9, ex: 0, ox: 0, oy: (c.top - c.bot) / 2 };
  }
  function poseStack(n, ri) {
    /* beside the card's side panel the genes step aside, and the figures keep their column left of it */
    const c = chrome(), ph = phone(), rc = plotRect(n, ri), uh = Math.max(150, vh - c.top - c.bot), side = ph ? 0 : ins().r, mL = ph ? 12 : side ? 28 : clamp(vw * 0.18, 215, 380), mR = ph ? 12 : side ? side + 300 : clamp(vw * 0.21, 265, 380), head = ph ? 30 : 64, K = 1.36, NP = NR - 1;
    let s = (vw - mL - mR) / (ph ? PW + PD * 0.2 : PW), cos = 0.3, depth = PD * s * cos, pitch = depth * K;
    if (NP * pitch + depth + head > uh) { s = (uh - head) / ((NP * K + 1) * PD * cos); depth = PD * s * cos; pitch = depth * K; }
    else { pitch = Math.min((uh - head) / (NP + 1 / K), PD * s * 0.66 * 1.9); cos = clamp(pitch / K / (PD * s), 0.3, 0.66); depth = PD * s * cos; }
    const T = Math.acos(cos), G = pitch / (s * Math.sin(T)), free = vw - PW * s, skew = PD * 0.2 * Math.sin(T) * s, right = ph ? free / 2 : side ? mR - 14 : clamp(free * 0.56, 262, 420) + skew * 0.5;
    return { x: rc.x + PW / 2, y: rc.y + PD / 2, z: NP / 2 * G, s, T, G, ex: 1, ox: (free - right) - free / 2, oy: (c.top - c.bot) / 2 + head / 2 };
  }
  function poseRung(n, ri, i) {
    const st = poseStack(n, ri), ph = phone(), c = chrome();
    /* on a phone the opened plate stands in the middle of what the card's sheet leaves */
    if (ph) return opts.card ? st : Object.assign(st, { z: clamp(i, 1, NR - 2) * st.G, oy: st.oy - (vh * 0.2) });
    /* with the card, its controls are the card's Do face at the right (src/v2/stack/card.js): the opened plate stands in
       the middle of the room left of it, its figures beside it; without, high, its controls under it */
    if (opts.card) { const I = ins(), room = vw - (I.r || 0) - 24, figW = 330 * U, s = Math.min((room - 24 - figW) / (PW + PD * 0.2), st.s * 1.3), cos = 0.58, T = Math.acos(cos), depth = PD * s * cos;
      /* the plate and its figures stand together, left of the card, whole: the plate at the left of what is left when the
         figures' column (the longest readout) is kept, the group centred in the room */
      const left = 24 + Math.max(0, (room - 24 - figW - (PW + PD * 0.2) * s) / 2);
      /* up and down, the plate above and the plate below stay inside what the head and the foot leave (the face switch
         over the one above, the polish panel under the one below); a plate further out loses its figures (drawn only as they fit) */
      const up = i < NR - 1, dn = i > 0, ex0 = i === NR - 1 ? 40 : 0, avail = vh - c.top - c.bot - ex0, p = clamp((avail - depth) / ((up ? 1 : 0) + (dn ? 1 : 0) || 1), depth + 56, depth + 150), yf = c.top + ex0 + depth + (up ? p : 0);
      return { x: st.x, y: st.y, z: i * ((p) / (s * Math.sin(T))), s, T, G: p / (s * Math.sin(T)), ex: 1, ox: left + PW * s / 2 - vw / 2, oy: yf - vh / 2 - PD / 2 * cos * s }; }
    const s = Math.min((vw - 540) / PW, st.s * 1.14), cos = 0.58, T = Math.acos(cos), depth = PD * s * cos, G = (depth + 250) / (s * Math.sin(T));
    /* the opened plate high, its back clear of the head, so its controls have the room under it */
    const yf = Math.min(vh / 2 + (c.top - c.bot) / 2 - 40, c.top + 56 + depth);
    return { x: st.x, y: st.y, z: i * G, s, T, G, ex: 1, ox: -8, oy: yf - vh / 2 - PD / 2 * cos * s };
  }
  function poseNear(n, ri) { const rc = plotRect(n, ri), f = poseField(), st = poseStack(n, ri); return { x: rc.x + PW / 2, y: rc.y + PD / 2, z: 0, s: Math.max(f.s * 1.6, st.s * 0.2), T: 0, G: st.G, ex: 0, ox: 0, oy: f.oy }; }
  function fly(to, ms = 900, done) {
    const from = { x: cam.x, y: cam.y, z: cam.z, s: cam.s, T: cam.T, G: cam.G, ex: cam.ex, ox: cam.ox, oy: cam.oy };
    const dist = Math.hypot(to.x - from.x, to.y - from.y) * Math.min(from.s, to.s), hop = dist > vw * 0.7 ? clamp(1 - vw * 0.7 / dist, 0, 0.93) : 0;
    if (still()) ms = 0;
    anim = { from, to, t0: performance.now(), dur: ms * (1 + hop * 0.7), hop, done, sFrom: stackAt || plotRect(view.n, view.r), sTo: null };
    dirty = true;
  }
  function stepAnim(now) {
    if (!anim) return;
    const u = anim.dur ? clamp((now - anim.t0) / anim.dur, 0, 1) : 1, e = ease(u), a = anim.from, b = anim.to;
    for (const k of ['z', 'G', 'ex', 'ox', 'oy']) cam[k] = lerp(a[k], b[k], e);
    const dip = 1 - anim.hop * Math.sin(Math.PI * u);
    cam.s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), e)) * dip; cam.T = lerp(a.T, b.T, e) * (1 - 0.6 * anim.hop * Math.sin(Math.PI * u));
    /* the place you are flying to (or from) keeps its way across the screen even while the scale changes a hundredfold */
    if (b.s >= a.s) { const k = Math.min(1.6, a.s / cam.s) * (1 - e); cam.x = b.x + (a.x - b.x) * k; cam.y = b.y + (a.y - b.y) * k; } else { const k = Math.min(1.6, b.s / cam.s) * e; cam.x = a.x + (b.x - a.x) * k; cam.y = a.y + (b.y - a.y) * k; }
    if (anim.sTo) stackAt = { x: lerp(anim.sFrom.x, anim.sTo.x, e), y: lerp(anim.sFrom.y, anim.sTo.y, e) };
    trig(); dirty = true;
    if (u >= 1) { const d = anim.done; anim = null; stackAt = null; if (d) d(); ui(); }
  }
  /* the address says where you are: the field (and a niche on it), your stack, or one rung */
  /* the whole focus (#579, src/engines/focus.js): the face (the stage) and the rung in the path; in its tail what you
     carry (thing: the square carried in from the first page), the question you hold (q), the year (time), and which
     machine (version: the recipe shown, another attempt's or yours once it is not today's: #616), so a shared link opens
     exactly that */
  const tailNow = () => new URLSearchParams(unOn(location.hash).split('?')[1] || '');
  /* the level and the part held (?lv=<level>.<part>, the level strip's, #1007) stay while the rung does; the strip is told
     of every rewrite (ADDRESS), as replaceState sends no hashchange */
  /* only while the address is still the stack's: a frame or a timer that lands after you left (the hash already moved
     on, its hashchange not yet heard) would put the stack's address back and take you back to it */
  function address() { if (!on || !/^#\/stack(\/|\?|$)/.test(unOn(location.hash))) return; const fp = face === 'use' ? '' : '/' + face, T = tailNow(), other = view.level !== 'field' && view.r !== mineRi() && RECIPES[view.r];
    const lv = view.level === 'rung' && unOn(location.hash).split('?')[0].split('/').pop() === RUNGS[view.i] ? T.get('lv') : null;
    const h = (view.level === 'field' ? '#/stack/field' : view.level === 'rung' ? '#/stack' + fp + '/' + RUNGS[view.i] : '#/stack' + fp) + (view.level === 'field' ? '' : tailFor({ thing: T.get('thing'), time: T.get('time'), q: T.get('q'), version: other ? other.key : A.novelty(S.g) || swMine() ? versionKey(mineKey(), swMine() ? swKey() : null) : null, lv })); if (unOn(location.hash) !== h) { history.replaceState(null, '', h); dispatchEvent(new Event(ADDRESS)); if (opts.moved) opts.moved(); } }   /* a face opened by its address (#/on/…/stack/<rung>, #549) is kept while the rung is */
  /* the moves */
  function goField() { view.level = 'field'; view.i = -1; closeAll(); fly(poseField(), 1100); ui(); }
  function goNear(n, ri) { view.level = 'field'; view.i = -1; view.n = n; view.r = ri; closeAll(); fly(poseNear(n, ri), 900); ui(); }
  function goStack(n, ri, ms = 1150) {
    if (ri === mineRi() && n !== aimN() && POT[n][ri] > 0) { setAim(NEEDS[n], true); refresh(NR - 1); }
    if (ri === mineRi()) n = aimN();
    const moved = cam.ex > 0.5 && (view.n !== n || view.r !== ri), from = stackAt || plotRect(view.n, view.r);
    if (ri !== mineRi() && card().putDown) card().putDown();
    view.level = 'stack'; view.i = -1; view.n = n; view.r = ri; SK = null;
    fly(poseStack(n, ri), ms); if (moved) { anim.sFrom = from; anim.sTo = plotRect(n, ri); stackAt = from; }
    ui();
  }
  function goRung(i, ms = 700) { if (view.level === 'field') return; view.level = 'rung'; view.i = i; fly(poseRung(view.n, view.r, i), ms); ui(); }
  function goOut() { if (pop()) return true; if (mode() === 'ask' && card().putDown) { card().putDown(); return true; } if (view.level === 'rung') { view.level = 'stack'; view.i = -1; fly(poseStack(view.n, view.r), 700); ui(); } else if (view.level === 'stack') goNear(view.n, view.r); else if (cam.s > poseField().s * 1.3) goField(); else return false; return true; }
  const onMine = () => view.r === mineRi();

  /* ---------- what is opened: your stack, or the lab's sketch of another recipe ---------- */
  let SK = null;
  function shown() {
    if (onMine()) return { mine: true, Y, F: S.F, g: S.g, st: S.A, need: S.aim };
    const rec = RECIPES[view.r], nd = NEEDS[view.n];
    if (!SK || SK.key !== rec.key + nd) { const e = CEN.P[view.n][view.r] || POP.find(a => a.key === rec.key); const att = e && e.a ? e.a : e; SK = { key: rec.key + nd, mine: false, Y: make(EXAMPLE, rec.g, nd), F: EXAMPLE, g: rec.g, st: att && att.st ? att.st : A.start(rec.g), need: nd, att: att && att.st ? att : null }; }
    return SK;
  }

  /* ---------- two lenses held: the pair's shape on the stack (#449) ---------- */
  function pairNow(sh, a = lens && lens.id, b = lens && lens.pair) {
    if (!a || !b || !sh) return null;
    const shape = SL.shapeOf(a, b); if (!shape) return null;
    const Rn = sh.Y.R, who = sh.mine ? whoAt : () => 'lab', m = SL.measureOf(a, b), left = SL.paint(Rn, m, who);
    if (shape === 'chain') return { shape, a, b, measure: m, left, chain: SL.chainOf(Rn, a, b, who) };
    if (shape === 'fork') {
      const gene = SL.geneOfPair(a, b), o = SL.otherOption(A.OPTIONS[gene], sh.g[gene], A.TODAY[gene], forkAsk[gene]), g2 = Object.assign({}, sh.g, { [gene]: o }), k = A.keyOf(g2) + JSON.stringify(sh.F) + sh.need;
      if (!F2.has(k)) { if (F2.size > 24) F2.clear(); F2.set(k, make(sh.F, g2, sh.need)); }
      const Y2 = F2.get(k); return { shape, a, b, measure: m, left, gene, option: o, Y2, right: SL.paint(Y2.R, m) };
    }
    return { shape, a, b, measure: m, left };
  }
  /* the front: every attempt at two needs, yours among them; the best compromises; the needs it is drawn for */
  function frontNow() {
    const na = S.aim, can = NEEDS.filter(n => n !== na), nb = can.includes(needB) ? needB : can.find(n => A.scoreOf(S.A)[n].can) || can[0], pts = [];
    for (const a of POP) { const sc = a.sc || A.scoreOf(a.st); if (sc[na].can && sc[nb].can) pts.push({ x: sc[na].now, y: sc[nb].now, key: a.key, built: !!a.built }); }
    const sc = A.scoreOf(S.A), mine = sc[na].can && sc[nb].can ? { x: sc[na].now, y: sc[nb].now, key: mineKey(), mine: true } : null;
    const all = mine ? pts.concat([mine]) : pts, front = SL.frontOf(all);
    return { na, nb, pts, mine, front, onFront: !!mine && front.some(p => p.x === mine.x && p.y === mine.y) };
  }
  const shortOf = (m, q) => (!q || q.v == null ? '—' : t('sk.pair.short.' + m + '.' + q.say, { n: m === 'perfect' && q.say === 'oneIn' ? sup(q.n) : q.n }));
  const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  /* the pair's part of the card: what the shape shows on your stack, and its control */
  function pairHtml(a, b) {
    if (view.level === 'field') return '';
    const P = PS && PS.a === a && PS.b === b ? PS : pairNow(shown(), a, b); if (!P) return '';
    const mw = t('sk.pair.measure.' + P.measure), head = '<p class="kicker">' + esc(t('sk.pair.on.' + P.shape)) + '</p>';
    if (P.shape === 'chain') { const c = P.chain;
      return '<div class="sk-pair">' + head + '<p>' + esc(c.from ? t('sk.pair.chain', { n: c.lit, of: c.steps.length, from: rungName(c.from).toLowerCase(), what: mw }) : t('sk.pair.chainNone', { of: c.steps.length, what: mw })) + '</p></div>'; }
    if (P.shape === 'fork') { const opts = A.OPTIONS[P.gene].filter(o => o !== shown().g[P.gene]);
      return '<div class="sk-pair">' + head + '<p>' + esc(t('sk.pair.fork', { gene: t('ar.gene.' + P.gene).toLowerCase(), yours: optName(P.gene, shown().g[P.gene]).toLowerCase(), other: optName(P.gene, P.option).toLowerCase(), what: mw })) + '</p>' +
        '<span class="sk-seg" role="group" aria-label="' + esc(t('ar.gene.' + P.gene)) + '">' + opts.map(o => '<button type="button" data-skfork="' + esc(P.gene + ':' + o) + '" aria-pressed="' + (o === P.option) + '">' + esc(optName(P.gene, o)) + '</button>').join('') + '</span>' +
        '<label class="sk-row"><span class="sk-lbl">' + esc(t('sk.pair.line')) + '</span><input type="range" class="sk-splitr" min="5" max="95" step="1" value="' + Math.round(split * 100) + '" aria-label="' + esc(t('sk.pair.lineAria')) + '"></label></div>'; }
    /* the front: the field for two needs */
    const Fr = frontNow(), W = 280, H = 210, L = 34, B = 30, lg = v => Math.max(-2, Math.min(2, Math.log10(Math.max(v, 1e-6)))), X = v => L + (lg(v) + 2) / 4 * (W - L - 8), Y = v => H - B - (lg(v) + 2) / 4 * (H - B - 8);
    const st = Fr.front.map(p => [X(p.x), Y(p.y)]), stair = st.length ? 'M' + X(1e-6) + ',' + st[0][1] + st.map(([x, y], i) => (i ? 'H' + x + 'V' + y : 'H' + x)).join('') + 'V' + Y(1e-6) : '';
    const shade = st.length ? 'M' + W + ',' + 8 + 'H' + X(1e-6) + 'V' + st[0][1] + st.map(([x, y], i) => (i ? 'H' + x + 'V' + y : 'H' + x)).join('') + 'V' + (H - B) + 'H' + W + 'Z' : '';
    const dots = Fr.pts.map(p => '<circle cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="' + (p.built ? 3.2 : 2.4) + '" class="' + (p.built ? 'b' : 'l') + '"/>').join('');
    const me = Fr.mine ? '<circle cx="' + X(Fr.mine.x).toFixed(1) + '" cy="' + Y(Fr.mine.y).toFixed(1) + '" r="5.5" class="me"/>' : '';
    const svg = '<svg class="sk-front" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('sk.pair.frontAria', { a: need(Fr.na), b: need(Fr.nb), n: Fr.pts.length })) + '">' +
      '<path class="nob" d="' + shade + '"/><line class="ax" x1="' + L + '" y1="' + (H - B) + '" x2="' + W + '" y2="' + (H - B) + '"/><line class="ax" x1="' + L + '" y1="8" x2="' + L + '" y2="' + (H - B) + '"/>' +
      '<line class="one" x1="' + X(1) + '" y1="8" x2="' + X(1) + '" y2="' + (H - B) + '"/><line class="one" x1="' + L + '" y1="' + Y(1) + '" x2="' + W + '" y2="' + Y(1) + '"/>' +
      dots + '<path class="fr" d="' + stair + '"/>' + me +
      '<text x="' + W + '" y="' + (H - 8) + '" text-anchor="end">' + esc(need(Fr.na)) + ' →</text><text x="4" y="14">' + esc(need(Fr.nb)) + ' ↑</text><text x="' + (X(1) + 3) + '" y="' + (H - B - 4) + '" class="sm">×1</text></svg>';
    return '<div class="sk-pair">' + head + '<p>' + esc(t('sk.pair.front', { a: need(Fr.na), b: need(Fr.nb), n: Fr.pts.length })) + ' ' + esc(Fr.mine ? t(Fr.onFront ? 'sk.pair.frontOn' : 'sk.pair.frontBehind') : t('sk.pair.frontCant')) + '</p>' + svg +
      '<span class="sk-seg" role="group" aria-label="' + esc(t('sk.pair.needB')) + '">' + NEEDS.filter(n => n !== Fr.na).map(n => '<button type="button" data-skneed="' + n + '" aria-pressed="' + (n === Fr.nb) + '">' + esc(need(n)) + '</button>').join('') + '</span></div>';
  }

  /* ---------- changing things ---------- */
  let sayT = 0, saying = false, rest = '';
  function say(s) { const el = $('.sk-say'); el.textContent = s; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); sayT = performance.now(); saying = true; }
  /* the line at the foot of the picture says what you are looking at, until something happens */
  function restLine(sh) {
    if (!sh) { if (cam.s < poseField().s * 1.45) return t(purposeOn ? 'sk.field.rest' : 'sk.map.rest'); const h = plotAt(cam.x, cam.y); if (!h) return t('sk.field.rest'); const d = RECIPES[h.ri].d; return t('sk.field.restNear', { need: need(NEEDS[h.n]), d: awayWords(d), n: CELLCAN[h.n][d] }); }
    const g = sh.g, d = A.novelty(g), L = A.landmarksOf(g), st = L.some(k => k.status === 'product') ? 'product' : 'lab';
    return d ? t('sk.recipe.line', { name: recipeName(g), d: d === 1 ? t('sk.recipe.d1') : t('sk.recipe.dn', { d }), status: L.length ? t('ar.st.' + st) : t('sk.recipe.newOne') }) : t('sk.recipe.lineToday', { name: recipeName(g) });
  }
  const awayWords = d => (d === 0 ? t('sk.field.today') : d === 1 ? t('sk.field.away1') : t('sk.field.away', { d }));
  function refresh(from) {
    Yprev = Y; Y = make(S.F, S.g, S.aim);
    QB = marksOf(R(), lensesAt);
    if (from != null && !still()) wave = { k: from, t0: performance.now() };
    if (stoneOf(S.F, S.g) && !S.stones.device) { S.stones.device = A.KEPT_SWITCH; S.A = A.bring(S.A, { device: A.KEPT_SWITCH }); if (S.A.year) changeH({ at: S.A.year, stone: A.KEPT_SWITCH }); else restartH(); if (A.novelty(S.g)) say(t('sk.say.stone')); }
    if (!ghosting) ghostAway();
    recount(); save(); dirty = true; ui(); if (card().changed) card().changed();
  }
  const sayOnce = {};
  /* a face's step on the opened rung: what it does to your design, said as it is taken */
  function setStep(k) { if (view.level !== 'rung') return; const r = RUNGS[view.i], f = FX.faceAt(R(), r, face); if (!f.steps[k]) return; fstep[face + r] = k; say(FX.stepName(f.steps[k]) + ': ' + FX.stepWhat(f.steps[k])); dirty = true; ui(); }
  function setFine(k, v) {
    const was = !!R().broken; S.F[k] = v;
    if (k === 'mat') S.F.shape = SW.normal({ mat: S.F.mat, shape: S.F.shape, mech: S.F.mech }).shape;
    const rung = RUNGS.findIndex(r => FINE_OF[r].includes(k)); refresh(k === 'mat' ? 0 : rung);
    if (R().broken && !was) say(t('sk.say.broken')); else if (!R().broken && was) say(t('sk.say.mended')); else if (!sayOnce.yours) { sayOnce.yours = 1; say(t('sk.say.yours')); }
  }
  /* what moved most (#576, src/v2/stack/diffs.js): a dial let go compares the carry before it with the carry now; the two
     figures stand beside their rungs for SHOW_MS, then fade (still: they go without fading) */
  let dB4 = null, DF = [], dfT = -1e9, dfTimers = [];
  /* tried or verified (#796, src/v2/stack/verdict.js): the engine's verdict on the same two carries, drawn both ways
     together (the limit as a wall on its rung, each figure more than 5% worse in red on its rung); it stands until the
     stack changes again */
  const VD = mountVerdict(root);
  /* predict, then reveal (#852, src/v2/stack/call.js): a call made before a change is answered by the engine as it settles (never by a what-if) */
  const CL = mountCall(root, { kept: S.calls, keep: c => { S.calls = normalCalls(S.calls.concat([c])); save(); } });
  function settle(b4) {
    VD.judge(b4, R(), S.aim);
    if (!GU) CL.reveal(b4, R(), changeOf(b4, R()));
    const box = $('.sk-diffs'); dfTimers.forEach(clearTimeout); dfTimers = [];
    DF = diffsOf(b4, R()); dfT = performance.now(); box.innerHTML = DF.map(diffHtml).join(''); box.classList.toggle('on', DF.length > 0);
    if (DF.length) dfTimers = [setTimeout(() => { box.classList.remove('on'); dirty = true; }, SHOW_MS), setTimeout(() => { if (!box.classList.contains('on')) { box.innerHTML = ''; DF = []; } }, SHOW_MS + 900)];
    dirty = true;
  }
  /* the guesses as dotted dials (#825, src/v2/stack/guess.js): while one is held, the stack is carried again with it
     assumed (a what-if: the plates, readouts, what moved most and the verdict, which says so), one carry a frame; let
     go, the stack springs back to the carry it had. Nothing is written: S.F, the address and the saved state are never
     touched, and Keep and the record never see an assumed carry */
  let GU = null, guB4 = null, guAt = '', guRaf = 0;
  const guKey = () => JSON.stringify([S.F, S.g, S.aim]);
  function holdGuess(id, v) {
    if (!GU) { guB4 = Y; guAt = guKey(); }
    GU = { [id]: v };
    if (guRaf) return;
    guRaf = requestAnimationFrame(() => { guRaf = 0; if (!GU) return; Yprev = Y; Y = make(S.F, S.g, S.aim, GU); QB = marksOf(R(), lensesAt); settle(guB4.R); dirty = true; ui(); });
  }
  function letGoGuess() {
    if (!GU && !guB4) return;
    GU = null; if (guRaf) { cancelAnimationFrame(guRaf); guRaf = 0; }
    Yprev = Y; Y = guB4 && guAt === guKey() ? guB4 : make(S.F, S.g, S.aim); guB4 = null;
    QB = marksOf(R(), lensesAt); VD.clear();
    const box = $('.sk-diffs'); dfTimers.forEach(clearTimeout); dfTimers = []; box.classList.remove('on'); box.innerHTML = ''; DF = [];
    dirty = true; ui();
  }
  /* the lab's ghost run (#615, docs/SYSTEM.md §5; src/engines/thread.js): the next link of the lab's own chain,
     computed from where your stack is, stands faintly beside the rung it touches as a dotted copy of the control it
     moves (the voltage's dial, the line's care), never a sentence. Taken, it plays through the same setFine as your own
     hand, so what moves (the beat, the cracks, what moved most, the questions RISES raises) is what the engines answer;
     any change of your own puts it away, and after a pause it comes back from where your machine is now, if a later
     link still applies. Never the default: the stack opens on the lab's example and the ghost only stands beside it */
  const GHOST_BACK = 2600; let GH = null, ghTaken = [], ghosting = false, ghTimer = 0, ghKey = null;
  const ghostNow = () => { GH = G.nextLink(P.stackOf(S.g, S.F, S.aim), ghTaken); dirty = true; };
  function ghostAway() { GH = null; clearTimeout(ghTimer); ghTimer = setTimeout(() => { ghostNow(); if (on) place(); }, still() ? 0 : GHOST_BACK); dirty = true; }
  /* a setting as its control says it: the voltage in volts, a choice by its name */
  const CHOICE_WORD = { care: 'sk.care.', lib: 'sk.lib.', adder: 'sk.adder.', vote: 'sk.vote.', stages: 'sk.stages.', mat: 'sw.mat.', shape: 'sw.shape.', mech: 'sw.mech.' };
  const ghostWord = c => (c.gene ? optName(c.gene, c.value) : c.fine === 'V' ? (+c.value).toFixed(2) + ' V' : CHOICE_WORD[c.fine] ? t(CHOICE_WORD[c.fine] + c.value) : String(c.value));
  const ghostCtl = c => (c.gene ? t('ar.gene.' + c.gene) : c.fine === 'care' ? t('sk.face.care') : t('sk.ctl.' + (c.fine === 'ui' ? 'units' : c.fine)));
  /* one dotted dial: the voltage's track with your setting and the lab's, or a choice's pips, and the value it goes to */
  function ghostDial(c) {
    const was = String(c.was), to = String(c.value);
    if (c.fine === 'V') { const x = v => clamp((v - V_RANGE[0]) / (V_RANGE[1] - V_RANGE[0]), 0, 1) * 100, a = x(+c.was), b = x(+c.value);
      return '<span class="sk-gd"><span class="tr"><i style="left:' + Math.min(a, b).toFixed(1) + '%;width:' + Math.abs(b - a).toFixed(1) + '%"></i><b class="you" style="left:' + a.toFixed(1) + '%"></b><b class="to" style="left:' + b.toFixed(1) + '%"></b></span><em>' + esc(ghostWord(c)) + '</em></span>'; }
    const opts = (c.gene ? A.OPTIONS[c.gene] : CHOICES[c.fine]) || [c.value];
    return '<span class="sk-gd"><span class="pp">' + opts.map(o => '<b class="' + (String(o) === to ? 'to' : String(o) === was ? 'you' : '') + '"></b>').join('') + '</span><em>' + esc(ghostWord(c)) + '</em></span>';
  }
  function takeGhost() {
    const n = GH; if (!n || !onMine() || view.level === 'field') return false;
    const L = n.link, b4 = R(); ghosting = true;
    try { for (const c of n.changes) { if (c.gene) setGene(c.gene, c.value); else setFine(c.fine, c.value); } } finally { ghosting = false; }
    ghTaken.push(L.id); settle(b4);
    const al = L.at.stage ? P.alongTo(L.at.rung, L.at.stage) : null; setFace(al && al.face ? al.face : 'use', true);
    /* taken on your stack whole, the camera stays, so the whole change is seen (the beat, the cracks, what moved most) and the
       ghost moves on beside the next rung; taken with a rung open, the camera goes to the rung the link is about */
    if (view.level === 'rung') goRung(RUNGS.indexOf(L.at.rung));
    const v = L.do.fine || L.do.gene ? ghostWord(Object.assign({ value: L.do.value }, L.do)) : '';
    say(t('sk.ghost.say.' + L.id, { v })); ghostNow(); ui();
    return true;
  }
  function setAim(n, quiet) { if (!NEEDS.includes(n) || n === S.aim) return; S.aim = n; if (!quiet) { refresh(NR - 1); say(t('sk.say.aimSet', { need: asNeed(n) })); if (view.level !== 'field' && onMine()) goStack(aimN(), mineRi(), 1000); } }
  function fixAim() { if (A.potentialOf(S.g, S.aim) > 0) return null; const b = bestNeed(S.g); if (b < 0) return null; const m = A.missesOf(S.g, S.aim)[0], what = m ? t('ar.cant.' + m) : ''; S.aim = NEEDS[b]; return t('sk.say.aim', { what, need: need(S.aim) }); }
  const dirList = ds => ds.map(d => t('ar.dir.' + d).toLowerCase()).join(', ');
  function setGene(k, o) {
    if (S.g[k] === o) return;
    const g2 = Object.assign({}, S.g, { [k]: o }), wasOn = onMine(), yr = S.A.year;
    let msg;
    if (!yr) { S.A = A.start(g2, S.stones); S.T = A.treeStart(S.T, g2); restartH(); }
    else { const lost = A.LINK[k].filter(d => S.A.tries[d] > 0); S.A = A.forkOf(S.A, k, o); S.T = A.treeFork(S.T, g2, yr); changeH({ at: yr, gene: k, option: o }); msg = lost.length ? t('ar.say.fork', { gene: t('ar.gene.' + k).toLowerCase(), option: optName(k, o).toLowerCase(), dirs: dirList(lost) }) : t('ar.say.forkFree', { gene: t('ar.gene.' + k).toLowerCase(), option: optName(k, o).toLowerCase() }); }
    S.g = S.A.g; proposals = null;
    const aimMsg = fixAim(); S.focus = A.novelty(S.g) ? A.suggest(S.A, 'archniche').dirs.slice() : [];
    refresh(GENE_AT[k][0]);
    if (!msg) { const kn = A.knownOf(S.g), sc = A.scoreOf(S.A)[S.aim];
      msg = !A.novelty(S.g) ? t('sk.say.today') : kn ? t('ar.say.known', { name: t('ar.known.' + kn.id) }) : sc.could < 1 && !NEEDS.some(n => A.scoreOf(S.A)[n].could >= 1) ? t('ar.say.newNone') : t('sk.say.newOne', { v: times(sc.now), need: asNeed(S.aim), could: times(sc.could) }); }
    say(aimMsg || msg); goals();
    if (wasOn && view.level !== 'field') { const lv = view.level, i = view.i; goStack(aimN(), mineRi(), 1200); if (lv === 'rung') { view.level = 'rung'; view.i = i; anim.to = poseRung(view.n, view.r, i); } } else { view.n = aimN(); view.r = mineRi(); }
    ui();
  }
  function grow(n) {
    if (R().broken || !A.novelty(S.g)) return;
    let msg = '';
    for (let k = 0; k < n && S.A.year < 80; k++) {
      const firstTry = !S.A.year && !A.knownOf(S.g) && !POP.some(a => a.key === mineKey()) && !S.first[mineKey()];
      S.A = A.year(S.A, S.focus); S.T = A.treeYear(S.T, A.winsOf(S.A)); if (S.H) S.H.years.push(S.focus.slice());
      const L = S.A.log[S.A.log.length - 1], sc = A.scoreOf(S.A)[S.aim];
      if (firstTry) { S.first[mineKey()] = 1; msg = t('sk.say.first'); }
      if (L.fresh.length) msg = t('sk.say.win', { y: S.A.year, need: asNeed(L.fresh[0]), p: Math.round(S.A.people) });
      else if (!msg || !firstTry) msg = L.focus.length ? t('sk.say.year', { y: S.A.year, n: fmtNum(L.attempts), dirs: dirList(L.focus), v: times(sc.now), need: asNeed(S.aim) }) : t('ar.say.idle', { y: S.A.year });
    }
    grewAt = performance.now(); proposals = null; recount(); save(); say(msg); goals(); dirty = true; ui(); if (card().changed) card().changed();
  }
  function restart() { S.A = A.start(S.g, S.stones); S.T = A.treeStart(S.T, S.g); restartH(); proposals = null; recount(); save(); dirty = true; ui(); }
  function resetAll() { settle(null); ghTaken = []; Object.assign(S, fresh()); proposals = null; if (card().putDown) card().putDown(); refresh(0); say(t('sk.say.reset')); goStack(aimN(), mineRi(), 1000); }
  function takeOver() {
    const sh = shown(); if (sh.mine) return;
    S.g = Object.assign({}, sh.g); S.A = sh.att ? JSON.parse(JSON.stringify(sh.att.st)) : A.start(sh.g, S.stones); S.T = A.treeStart(S.T, sh.g); if (S.A.year) S.H = null; else restartH();
    S.aim = POT[view.n][view.r] > 0 ? NEEDS[view.n] : S.aim; fixAim(); S.focus = A.novelty(S.g) ? A.suggest(S.A, 'archniche').dirs.slice() : []; SK = null;
    refresh(0); say(t('sk.say.taken', { y: S.A.year })); view.n = aimN(); view.r = mineRi(); ui();
  }
  /* a node of the family tree: a new start from that recipe, a branch of the tree from it */
  function backTo(id) {
    const n = A.nodeOf(S.T, id); if (!n) return;
    const g = A.recipeOf(n.g); S.A = A.start(g, S.stones); S.T = A.treeStart(S.T, S.A.g, n.id); S.g = S.A.g; restartH(); proposals = null;
    S.focus = A.novelty(S.g) ? A.suggest(S.A, 'archniche').dirs.slice() : []; fixAim();
    refresh(0); say(t('ar.say.back', { name: recipeName(S.g) })); if (view.level !== 'field') goStack(aimN(), mineRi(), 900); else { view.n = aimN(); view.r = mineRi(); }
  }
  /* keep this attempt in the ledger (signed; the ledger grows its history again before it counts) */
  function keepAttempt(b) {
    if (!opts.keepArch || !S.H) return;
    const r = opts.keepArch(A.histClaim(S.H, A.winsOf(S.A)), 'arch ' + A.keyOf(S.g).split('/').join(' '), b.closest('.sk-keep') || b.parentNode);
    keepNo = r.ok ? null : r.why; if (r.ok) { S.slip = r.id; S.slipKey = slipKey(); save(); }
    if (card().changed) card().changed();
  }
  /* propose what it is for (#481): the card with the dials, over the field */
  function propose() {
    const run = () => { purposeOn = true; portOn = false; proposals = null; ui(); };
    if (purposeOn) { purposeOn = false; ui(); return; }
    if (view.level !== 'field' || cam.s > poseField().s * 1.3) { view.level = 'field'; view.i = -1; closeAll(); fly(poseField(), 1100, run); ui(); } else run();
  }
  /* agents explore from their own machines, through the open port: the lab runs none (#448). The dock's button shows how */
  function port() {
    const run = () => { portOn = true; purposeOn = false; proposals = null; ui(); };
    if (portOn) { portOn = false; ui(); return; }
    if (view.level !== 'field' || cam.s > poseField().s * 1.3) { view.level = 'field'; view.i = -1; closeAll(); fly(poseField(), 1100, run); ui(); } else run();
  }

  /* ---------- drawing ---------- */
  let LBL = [], FB = [], PB = [], hover = null, hoverRung = -1, hoverDir = null, PL = [], RB = [], FR = [], FL = [], HZ = null;
  /* the outline each built point was last drawn with, by recipe (#495; for the lab's checks) */
  const OUTL = {};
  function label(x, y, text, font, px, color, o = {}) { LBL.push({ x, y, text, font, px, color, align: o.align || 'left', pri: o.pri || 0, bg: o.bg, force: o.force, max: o.max, fig: o.fig }); }
  function flushLabels() {
    LBL.sort((a, b) => b.pri - a.pri); const placed = []; FB = [];
    for (const L of LBL) {
      if (!L.text) continue;
      ctx.font = L.font; const w = ctx.measureText(L.text).width; if (L.max && w > L.max) continue;
      const x0 = L.align === 'right' ? L.x - w : L.align === 'center' ? L.x - w / 2 : L.x, b = [x0 - 4, L.y - L.px * 0.84, x0 + w + 4, L.y + L.px * 0.26];
      if (!L.force && (b[0] < 2 || b[2] > vw - 2 || placed.some(p => b[0] < p[2] && b[2] > p[0] && b[1] < p[3] && b[3] > p[1]))) continue;
      placed.push(b); PB.push(b); if (L.fig) FB.push(b);
      if (L.bg) { ctx.fillStyle = C.bg(0.86); ctx.fillRect(b[0] - 1, b[1] - 3, b[2] - b[0] + 2, b[3] - b[1] + 6); }
      ctx.fillStyle = L.color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(L.text, x0, L.y);
    }
    LBL = [];
  }
  const frac = v => clamp((Math.log10(Math.max(v, 1e-9)) + 3) / 3, 0.035, 1);
  function para(p, a0, a1, w, h, skew) { p.moveTo(a0, a1); p.lineTo(a0 + w, a1); p.lineTo(a0 + w + skew, a1 - h); p.lineTo(a0 + skew, a1 - h); p.closePath(); }
  /* the lab's mark of how true (src/v2/fid.js): four steps filled up to it; a guess none */
  const fidN = f => (f.status === 'guess' ? 0 : { idea: 1, figures: 2, computed: 3, checked: 4 }[f.f] || 0);
  const fidWord = f => (f.status === 'guess' ? t('invent.status.guess') : t('fid.' + f.f + '.t'));
  function fidGlyph(x, y, n, col) { for (let i = 0; i < 4; i++) { const h = 3.5 + i * 2.2; if (i < n) { ctx.fillStyle = col(0.95); ctx.fillRect(x + i * 3.6, y - h, 2.4, h); } else { ctx.strokeStyle = col(0.5); ctx.lineWidth = 0.8; ctx.strokeRect(x + i * 3.6 + 0.4, y - h + 0.4, 1.6, h - 0.8); } } }

  function drawGround(now) {
    const gf = 1 - 0.94 * smooth(cam.ex), flat = cam.T < 0.02, wpx = PW * cam.s, hpx = PD * cam.s * cam.cosT, skew = PD * cam.kx * cam.s, la = 1 - smooth(cam.ex * 2.2);
    const snap = v => (flat && wpx < 80 ? Math.round(v) + 0.5 : v);
    /* the sheet's frame, the band of today's computer, the open edge of the genome */
    const f0 = proj(SHEET.x0, SHEET.y0), f1 = proj(SHEET.x1, SHEET.y1);
    if (la > 0.02) { ctx.strokeStyle = C.ink(0.2 * la); ctx.lineWidth = 1; ctx.strokeRect(snap(f0[0]), snap(f1[1]), f1[0] - f0[0], f0[1] - f1[1]);
      ctx.beginPath(); for (let n = 0; n <= (COL ? 7 : 6); n++) { const x = n * CSTEP - COLGAP / 2, a = proj(x, SHEET.y0); ctx.moveTo(snap(a[0]), a[1]); ctx.lineTo(snap(a[0]), a[1] - 6); const b = proj(x, SHEET.y1); ctx.moveTo(snap(b[0]), b[1]); ctx.lineTo(snap(b[0]), b[1] + 6); } ctx.stroke(); }
    { const a = proj(-1.2, -0.7), p = new Path2D(); para(p, a[0], a[1], (WID + 2.4) * cam.s, (PD + 1.4) * cam.s * cam.cosT, (PD + 1.4) * cam.kx * cam.s); ctx.fillStyle = C.ink(0.07 * gf); ctx.fill(p); ctx.strokeStyle = C.ink(0.5 * gf); ctx.lineWidth = 1; ctx.stroke(p); }
    { const a = proj(0, TOP + 2.2), p = new Path2D(); para(p, a[0], a[1], WID * cam.s, 3.6 * cam.s * cam.cosT, 3.6 * cam.kx * cam.s); ctx.setLineDash([6, 5]); ctx.strokeStyle = C.ink(0.3 * gf); ctx.stroke(p); ctx.setLineDash([]); }
    /* every plot: untried ones faint, an edge where it could beat today's computer once polished */
    const pOpen = new Path2D(), pCould = new Path2D(), tried = [], gl = flat && wpx >= 84;
    for (let n = 0; n < 6; n++) {
      const cxa = proj(n * CSTEP, cam.y)[0]; if (cxa > vw + 400 || cxa + COLW * cam.s < -400) continue;
      for (let ri = 0; ri < RECIPES.length; ri++) {
        const pot = POT[n][ri], e = CEN.P[n][ri]; if (!pot && !e) continue;
        const rc = plotRect(n, ri), a = proj(rc.x, rc.y); if (a[0] > vw + 20 || a[0] + wpx + skew < -20 || a[1] < -20 || a[1] - hpx > vh + 20) continue;
        const a0 = snap(a[0]), a1 = snap(a[1]);
        if (e) { tried.push([n, ri, a0, a1, e]); continue; }
        if (flat) pOpen.rect(a0, a1 - Math.round(hpx), Math.round(wpx), Math.round(hpx)); else para(pOpen, a0, a1, wpx, hpx, skew);
        if (pot >= 1 && wpx > 10) { pCould.moveTo(a0 + wpx + skew, a1 - hpx); pCould.lineTo(a0 + wpx, a1); }
        if (gl && pot >= 1) glyph(ctx, a0, a1 - hpx, wpx, hpx, RECIPES[ri].g, C, 0.15 * gf);
      }
    }
    if (wpx < 22) { ctx.fillStyle = C.ink(0.075 * gf); ctx.fill(pOpen); } else { ctx.lineWidth = 1; ctx.strokeStyle = C.ink((gl ? 0.06 : 0.11) * gf); ctx.stroke(pOpen); }
    ctx.lineWidth = wpx < 30 ? 1.2 : 2; ctx.strokeStyle = C.ink(0.38 * gf); ctx.stroke(pCould);
    const mr = mineRi(), an = aimN(); let nNames = 0;
    for (const [n, ri, a0, a1, e] of tried) {
      const d = RECIPES[ri].d, mine = e.a.mine, here = mine && n === an, ch = CEN.champ[n][d] && CEN.champ[n][d].ri === ri, win = e.now >= 1 && d > 0, col = here ? C.acc : C.ink, f = frac(e.now), broke = mine && R().broken;
      if (cam.ex > 0.3 && n === view.n && ri === view.r) continue;
      const p = new Path2D(); para(p, a0, a1, wpx, hpx, skew); ctx.fillStyle = C.bg(0.9 * gf); ctx.fill(p);
      if (!broke) { const q = new Path2D(), gh = gl ? Math.max(5, hpx * 0.2) : hpx; para(q, a0, a1, wpx * f, gh, skew * gh / hpx); if (win && cam.ex < 0.2) { ctx.shadowColor = col(0.8); ctx.shadowBlur = clamp(wpx * 0.2, 4, 12); } ctx.fillStyle = col((here ? 0.95 : win ? 0.92 : ch ? 0.7 : 0.4) * gf * (1 - 0.7 * cam.ex)); ctx.fill(q); ctx.shadowBlur = 0; }
      /* a landmark's outline is the evidence behind its numbers (#495): dashed for a maker's claim (or no source), solid
         when reported independently, doubled when peer-reviewed; the words say it on the plot's line and its card */
      const ev = pointEv(e.a); OUTL[e.a.key] = ev || (e.a.built ? 'plain' : null);
      ctx.strokeStyle = broke ? C.bad(0.9 * gf) : col((ch || here || ev ? 0.9 : 0.6) * gf); ctx.lineWidth = ev === 'claim' ? 1.25 : 1; if (broke) ctx.setLineDash([3, 3]); else if (ev === 'claim') { const k = clamp(wpx * 0.1, 2, 5); ctx.setLineDash([k, k * 0.8]); } ctx.stroke(p); ctx.setLineDash([]);
      if (ev === 'peer') { const o = clamp(wpx * 0.06, 2, 3.5), q2 = new Path2D(); para(q2, a0 - o, a1 + o, wpx + 2 * o, hpx + 2 * o, skew * (hpx + 2 * o) / Math.max(hpx, 1e-6)); ctx.stroke(q2); }
      if (e.could < 1 && wpx > 16) { const fx = frac(e.could) * wpx; ctx.beginPath(); ctx.moveTo(a0 + fx + skew, a1 - hpx); ctx.lineTo(a0 + fx, a1); ctx.strokeStyle = col(0.8 * gf); ctx.stroke(); }
      if (gl) glyph(ctx, a0, a1 - hpx, wpx, hpx * 0.8, RECIPES[ri].g, C, (win ? 1 : 0.75) * gf);
      if (here || (ri === mr && flat)) { const m = n === an ? 1 : 0.5, k = clamp(wpx * 0.12, 4, 9), o = 3; ctx.strokeStyle = C.acc(m * Math.max(gf, 0.5)); ctx.lineWidth = n === an ? 1.6 : 1; ctx.beginPath();
        for (const [sx, sy, cx, cy] of [[-1, 1, a0, a1], [1, 1, a0 + wpx, a1], [1, -1, a0 + wpx + skew, a1 - hpx], [-1, -1, a0 + skew, a1 - hpx]]) { ctx.moveTo(cx + sx * o, cy + sy * (o - k)); ctx.lineTo(cx + sx * o, cy + sy * o); ctx.lineTo(cx + sx * (o - k), cy + sy * o); } ctx.stroke(); }
      /* each niche's champion carries a flag, at every scale (#448) */
      if (ch && d > 0 && flat && wpx > 7) { const x = a0 + wpx - 1, y = a1 - hpx, k = clamp(wpx * 0.36, 5, 8); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - k); ctx.lineTo(x - k * 0.875, y - k * 0.69); ctx.lineTo(x, y - k * 0.375); ctx.fillStyle = col(0.95 * gf); ctx.fill(); ctx.strokeStyle = col(0.95 * gf); ctx.stroke(); }
      /* words on the plot: few names */
      if (la > 0.3 && flat) {
        const name = recipeName(RECIPES[ri].g), home = e.a.sc && NEEDS.every((x, k) => !e.a.sc[x].can || e.a.sc[x].now <= e.now + 1e-9 || k === n);
        if (here) label(a0 + wpx / 2, wpx >= 150 ? a1 + 16 : a1 - hpx - 6, t('sk.field.yours'), fSans(12.5, 700), 12.5, C.acc(1), { align: 'center', pri: 100, bg: true });
        if (wpx >= 150 && (ch || win || e.a.id || ++nNames <= 8)) label(a0 + 2, a1 - hpx - 5, name + '  ' + times(e.now), fSans(11.5, ch ? 700 : 400), 11.5, col(0.95), { pri: 20 + e.now, max: wpx * 1.6, bg: true });
        else if (d > 0 && !mine && wpx > 12 && (ch || (home && (win || e.a.built)))) label(a0 + wpx + 6, a1 - Math.max(0, (hpx - 9) / 2), ch || e.a.by === 'ledger' ? champWords(e) : (e.a.built ? holder(e.a) : name) + '  ' + times(e.now), fSans(11, win || ch ? 700 : 400), 11, C.ink(win || ch ? 1 : 0.8), { pri: (e.a.by === 'ledger' ? 16 : e.a.built ? 12 : 4) + e.now + (ch ? 3 : 0), bg: true, max: 240 });
      }
    }
    /* the proposed column (#481): marked as proposed by a dashed frame; every recipe that could serve it faint, an edge
       where it could beat today's computer once polished, the best attempt at each recipe filled as far as it has come */
    if (COL) { const n = 6, x0 = n * CSTEP - 1, c0 = proj(x0, -1.6), fp = new Path2D(); para(fp, c0[0], c0[1], (COLW + 2) * cam.s, (TOP + 3.2) * cam.s * cam.cosT, (TOP + 3.2) * cam.kx * cam.s);
      ctx.setLineDash([4, 4]); ctx.strokeStyle = C.ink(0.35 * gf); ctx.lineWidth = 1; ctx.stroke(fp); ctx.setLineDash([]);
      const po = new Path2D(), pc = new Path2D();
      for (let ri = 0; ri < RECIPES.length; ri++) {
        const r = RECIPES[ri]; if (!r.d) continue; const pot = A.potentialFor(r.g, COL.want), b = COL.best.get(r.key); if (!pot && !b) continue;
        const rc = plotRect(n, ri), a = proj(rc.x, rc.y); if (a[0] > vw + 20 || a[0] + wpx + skew < -20 || a[1] < -20 || a[1] - hpx > vh + 20) continue;
        const a0 = snap(a[0]), a1 = snap(a[1]);
        if (b) { const p = new Path2D(), q = new Path2D(), win = b.now >= 1; para(p, a0, a1, wpx, hpx, skew); ctx.fillStyle = C.bg(0.9 * gf); ctx.fill(p); para(q, a0, a1, wpx * frac(b.now), hpx, skew); ctx.fillStyle = C.warm((win ? 0.95 : 0.55) * gf); ctx.fill(q); ctx.strokeStyle = C.warm(0.85 * gf); ctx.stroke(p); continue; }
        para(po, a0, a1, wpx, hpx, skew); if (pot >= 1 && wpx > 10) { pc.moveTo(a0 + wpx + skew, a1 - hpx); pc.lineTo(a0 + wpx, a1); }
      }
      ctx.fillStyle = C.warm(0.07 * gf); ctx.fill(po); ctx.lineWidth = wpx < 30 ? 1.2 : 2; ctx.strokeStyle = C.warm(0.45 * gf); ctx.stroke(pc); ctx.lineWidth = 1; }
    /* your line through the sheet: every start and fork, in the need you aim at */
    if (S.T.nodes.length > 1) { ctx.beginPath(); for (const nd of S.T.nodes) { if (nd.from == null) continue; const pa = A.nodeOf(S.T, nd.from); if (!pa || !RIDX.has(pa.g) || !RIDX.has(nd.g)) continue; const r0 = plotRect(an, RIDX.get(pa.g)), r1 = plotRect(an, RIDX.get(nd.g)), a = proj(r0.x + PW / 2, r0.y + PD / 2), b = proj(r1.x + PW / 2, r1.y + PD / 2); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } ctx.strokeStyle = C.acc(0.55 * Math.max(gf, 0.3)); ctx.lineWidth = 1.2; ctx.setLineDash([2, 4]); ctx.stroke(); ctx.setLineDash([]); }
    /* the graveyard on the field (#1235, src/v2/stack/graves.js fieldMarks): each machine that lost a headstone standing on
       its recipe's plot, in the need it comes closest at in the dial's year; hollow below today's computer, solid where
       the engine says it climbs, dotted where what killed it is a guess; graves on one plot stand side by side */
    drawGraves(gf, la, flat, wpx, hpx, skew, snap);
    /* agents landing */
    pings = pings.filter(pg => now - pg.t0 < 1600); for (const pg of pings) { const u = (now - pg.t0) / 1600; if (u < 0) continue; const rc = plotRect(pg.n, pg.ri), a = proj(rc.x + PW / 2, rc.y + PD / 2); ctx.beginPath(); ctx.arc(a[0], a[1], 4 + u * 34, 0, 6.283); ctx.strokeStyle = C.ink(0.9 * (1 - u)); ctx.lineWidth = 1.5; ctx.stroke(); }
    if (la < 0.03) return;
    /* words on the sheet */
    const s = cam.s;
    NEEDS.forEach((nd, n) => { const a = proj(n * CSTEP + COLW / 2, -5.6), px = clamp(s * 4.4, 13, 30), top = chrome().top + 26;
      if (a[1] + px * 0.35 < top) { const l = proj(n * CSTEP, cam.y)[0], r = proj(n * CSTEP + COLW, cam.y)[0]; if (r < 40 || l > vw - 40) return; const x = clamp(a[0], Math.max(l, 0) + 90, Math.min(r, vw) - 90); label(x, top, need(nd), fSerif(16), 16, C.ink(la), { align: 'center', pri: 61, bg: true, force: true }); return; }
      label(a[0], a[1] + px * 0.35, need(nd), fSerif(px), px, C.ink(la), { align: 'center', pri: 60 }); if (s * COLW > 150) label(a[0], a[1] + px * 0.35 + 17, t('sk.field.can', { n: CAN[n] }), fMono(10.5), 10.5, C.mut(la), { align: 'center', pri: 30 }); });
    for (let d = 0; d < 5; d++) { const a = proj(-3.5, (BY[d].y0 + BY[d].y1) / 2), stick = a[0] < 104, o = { align: stick ? 'left' : 'right', pri: 55, bg: stick, force: stick }, x = stick ? 8 : a[0], y = a[1]; if (y < chrome().top + 34 || y > vh - chrome().bot - 6) continue;
      label(x, y + (d ? -1 : 4), awayWords(d), fMono(11, 500), 11, C.ink(la), o); if (d && s * (BY[d].y1 - BY[d].y0) > 30) label(x, y + 14, t('sk.field.recipes', { n: BLOCK[d].length }), fMono(10.5), 10.5, C.mut(la), Object.assign({}, o, { pri: 25 })); }
    if (COL) { const W = PU.columnWords(COL, id => { const a = POP.find(x => x.id === id); return a ? holder(a) : ''; }), a = proj(6 * CSTEP + COLW / 2, -5.6), px = clamp(s * 3, 12, 18);
      const y0 = a[1] + px * 0.35, mx = COLW * s + 120;
      label(a[0], y0, W.kick, fMono(10.5), 10.5, C.warm(la), { align: 'center', pri: 59 });
      label(a[0], y0 + px + 2, W.head, fSerif(px, 400, true), px, C.ink(la), { align: 'center', pri: 58, max: mx });
      /* over the column: who proposed it, whether it is won or the open need now, and how many more are proposed */
      const tp = proj(6 * CSTEP + COLW / 2, TOP + 1.6);
      if (s * COLW > 90) [[W.open, C.warm, 32], [W.sub, C.mut, 31], [W.more, C.mut, 29]].filter(x => x[0]).forEach(([w, c, pri], i) => label(tp[0], tp[1] - 10 + i * 14, w, fMono(10.5), 10.5, c(la), { align: 'center', pri, max: mx + 60, bg: true })); }
    { const a = proj(0, SHEET.y1), px = clamp(s * 5.4, 16, 32); label(a[0], a[1] + px + 8, t('sk.field.caption'), fSerif(px, 700), px, C.ink(la), { pri: 58 }); label(a[0], a[1] + px + 27, t('sk.field.sub', { tried: CEN.tried, wins: CEN.wins, season: A.VERSION }), fMono(11), 11, C.mut(la), { pri: 40 });
      const b = proj(WID / 2, TOP + 3.4); label(b[0], b[1], openWords(GENOME), fSerif(clamp(s * 2.6, 11, 15), 400, true), 13, C.mut(la), { align: 'center', pri: 22, max: WID * s - 20 }); }
    if (s * COLW > 170) { const a = proj(COLW / 2, (BY[4].y0 + BY[4].y1) / 2); label(a[0], a[1], t('sk.field.cannot'), fSerif(12.5, 400, true), 12.5, C.mut(la), { align: 'center', pri: 18, max: COLW * s }); const b = proj(2 * CSTEP + COLW / 2, BY[4].y0 + 11.2 * (PD + GY) - 0.6); label(b[0], b[1], t('sk.field.nobody'), fSerif(12.5, 400, true), 12.5, C.ink(la), { align: 'center', pri: 18, bg: true }); }
    if (hover && flat) { const rc = plotRect(hover.n, hover.ri), a = proj(rc.x, rc.y);
      ctx.strokeStyle = C.acc(1); ctx.lineWidth = 1.5; ctx.strokeRect(a[0] - 1.5, a[1] - hpx - 1.5, wpx + 3, hpx + 3);
      /* a plot with graves on it: above their headstones, a line each for what the engine found for them this year */
      const gs = gravesAt(hover.n, hover.ri), gh = gs.length ? clamp(wpx * 0.26, 6, 13) * 1.3 + 4 + gs.length * 14 : 0;
      const up = a[1] - hpx - gh - 26 > chrome().top, y = up ? a[1] - hpx - gh - 24 : a[1] + 18; label(a[0], y, recipeName(RECIPES[hover.ri].g), fSans(13, 700), 13, C.ink(1), { pri: 200, bg: true, force: true }); label(a[0], y + 15, plotWords(hover), fMono(10.5), 10.5, C.mut(1), { pri: 199, bg: true, force: true });
      gs.forEach((m, i) => label(a[0], y + 29 + i * 14, m.words, fMono(10.5), 10.5, m.up ? C.good(1) : C.ink(0.9), { pri: 198 - i, bg: true, force: true })); }
  }
  /* the graves drawn last, with where (for the plot's line and the lab's checks) */
  let GMK = [];
  function drawGraves(gf, la, flat, wpx, hpx, skew, snap) {
    const M = GV.fieldMarks(), at = {}, k = clamp(wpx * 0.26, 6, 13), an = aimN(), mr = mineRi();
    GMK = [];
    for (const m of M) { const n = NEEDS.indexOf(m.need), ri = RIDX.get(m.key); if (n < 0 || ri == null) continue; (at[n + '/' + ri] = at[n + '/' + ri] || []).push(m); }
    for (const id in at) {
      const L = at[id], [n, ri] = id.split('/').map(Number), rc = plotRect(n, ri), a = proj(rc.x, rc.y), a0 = snap(a[0]), a1 = snap(a[1]);
      if (a[0] > vw + 20 || a[0] + wpx + skew < -20 || a[1] < -20 || a[1] - hpx > vh + 20) continue;
      /* on the plot's top edge; beside it, to the right, on today's computer's band (one plot to a need, and the room
         beside it free) and on your own plot (its words stand over it) */
      const side = !RECIPES[ri].d || (n === an && ri === mr), step = k * 1.35;
      const cxOf = i => (side ? a0 + wpx + skew * 0.5 + k * 0.9 + i * step : a0 + skew + wpx / 2 + (i - (L.length - 1) / 2) * step), base = side ? a1 - Math.max(0, (hpx - k * 1.3) / 2) : a1 - hpx - 1;
      L.forEach((m, i) => { const cx = cxOf(i); GV.drawMark(ctx, cx, base, k, m, C.ink, C.good, C.bg, gf); GMK.push({ id: m.id, n, ri, up: m.up, level: m.level, guess: m.guess, x: cx, y: base - k * 0.65, words: m.words }); });
      /* their names, once for the plot, over them */
      if (la > 0.3 && flat && wpx >= 40) { const up = L.some(m => m.up), mid = (cxOf(0) + cxOf(L.length - 1)) / 2;
        label(mid, base - k * 1.3 - 5, L.map(m => m.short).join(' · '), fSans(11, up ? 700 : 500), 11, up ? C.good(la) : C.mut(la), { align: 'center', pri: up ? 48 : 26, bg: true }); }
    }
  }
  /* the graves on a plot this year, drawn or not (the plot's line and the keyboard's mirror say them) */
  const gravesAt = (n, ri) => GV.fieldMarks().filter(m => NEEDS.indexOf(m.need) === n && RIDX.get(m.key) === ri);
  GV.onYear(() => { dirty = true; });
  const isChamp = (n, ri) => { const c = CEN.champ[n][RECIPES[ri].d]; return !!c && RECIPES[ri].d > 0 && c.ri === ri; };
  /* one plot in words: what stands on it, or what it could be */
  function plotLine(h) {
    const gv = gravesAt(h.n, h.ri).map(m => ' · ' + m.words).join('');
    return plotWords(h) + gv;
  }
  function plotWords(h) {
    const e = CEN.P[h.n][h.ri], pot = POT[h.n][h.ri], g = RECIPES[h.ri].g, F = (k, v) => t('sk.field.' + k, v);
    if (e) return F('now', { x: times(e.now) }) + ' · ' + F('could', { x: times(e.could) }) + (e.a.mine ? ' · ' + F('yours') : e.a.by === 'ledger' ? ' · ' + credit(e.a) : e.a.id ? ' · ' + t('ar.st.' + e.a.by) + (A.novelty(g) ? ' · ' + evWords(pointEv(e.a)) : '') + (e.a.waits ? ' · ' + t('sk.land.waits', { n: Math.min(...e.a.landmarks.map(k => k.from)) }) : '') : '') + (isChamp(h.n, h.ri) ? ' · ' + F('champ') : '');
    if (pot) return F('nobody') + ' · ' + F('could', { x: times(pot) });
    const m = A.missesOf(g, NEEDS[h.n])[0]; return F('cant', { what: m ? t('ar.cant.' + m) : '' });
  }

  /* notes on the parts of the opened rung: [x, y, height on the plate's plan, words] */
  function notesOf(rung, sh, pen) {
    const Rn = sh.Y.R, D = sh.Y.D, g = sh.g, out = [], N = k => t('sk.note.' + k), charge = g.carrier === 'charge';
    if (rung === 'atom' && charge) out.push([825, 24, (26 + D.M.eg * 24) * pen.fit(24, 110) + 8, N('gap')]);
    if (rung === 'switch' && charge) { const xv = v => 650 + v * 220, HC = 138 * pen.fit(22, 138), sw = D.sw; out.push([xv(sh.F.V), 22, HC + 4, N('yourV')]); out.push([xv(0.3), 22, HC * 0.58, N('siFin')]); if (sw.clean) out.push([xv(sw.vmin / 2), 2, -6, t('sk.note.band', { v: sw.vmin.toFixed(2) })]); }
    if (rung === 'gate' && charge && !Rn.broken && Rn.rungs.gate.hands.fail > 1e-11) out.push([520, 186, 0, N('badCell')]);
    if (rung === 'block' && !Rn.broken && Rn.rungs.block.hands && g.where !== 'in' && g.where !== 'flow') { out.push(sh.F.adder === 'ripple' ? [650, 36, 20, N('carry')] : [650, 34, 110 * pen.fit(34, 104), N('tree')]); out.push([296, 186, 0, N('regs')]); }
    if (rung === 'chip' && g.told === 'program' && !Rn.broken && !Rn.rungs.chip.passed) out.push([219, 26, 100 * pen.fit(26, 100) + 6, N('prog')]);
    if (rung === 'machine' && g.where === 'far' && !Rn.broken) out.push([700, 100, 14, N('far')]);
    if (rung === 'mind' && !Rn.broken) { out.push([240, 6, 0, N('seven')]); out.push([780, 100, 94, N('todayLine')]); const ai = NEEDS.indexOf(sh.need); out.push([700 + ai * 31, 100, -12, t('sk.short.' + sh.need)]); }
    return out;
  }

  function drawStack(now, tm) {
    PL = []; RB = []; FR = []; FL = []; PB = []; const ex = cam.ex, fade = smooth((ex - 0.12) / 0.5); if (fade <= 0) return;
    const sh = shown(), rc = stackAt || plotRect(view.n, view.r), Rn = sh.Y.R, Vn = sh.Y.V, nov = A.novelty(sh.g), mat = A.maturityOf(sh.st), sc = A.scoreOf(sh.st), ph = phone();
    const race = NEEDS.map(n => ({ can: sc[n].can, now: sc[n].now, could: sc[n].could, wins: sc[n].wins && nov > 0, aim: n === sh.need }));
    const bi = Rn.broken ? RUNGS.indexOf(Rn.broken) : 9, wl = wave && sh.mine ? wave.k + (now - wave.t0) / 95 : 99; if (wave && wl > NR + 1.5) wave = null;
    const skew = PD * cam.kx * cam.s, wpx = PW * cam.s, dpx = PD * cam.s * cam.cosT, focus = view.level === 'rung' ? view.i : -1, th = clamp(cam.s * 0.045, 3, 7), grew = clamp(1 - (now - grewAt) / 900, 0, 1);
    /* beside an open card, the room the head and the polish panel leave: a plate outside it shows no figures (#775) */
    const ZT = chrome().top, ZB = !ph && opts.card && focus >= 0 ? (r => (r.height ? r.top - root.getBoundingClientRect().top - 4 : vh - chrome().bot + 14))($('.sk-foot').getBoundingClientRect()) : vh;
    const figsAt = r => (face !== 'use' ? FX.figsOf(Rn, r, face, stepAt(r)) : Vn.fig[r]) || [];
    ctx.font = fMono(12.5 * U, 500); const vwid = Math.max(...RUNGS.map(r => Math.max(...figsAt(r).map(f => ctx.measureText(f[1]).width), 30))) + 12;
    const words = fade > 0.75, stones = Object.fromEntries(RUNGS.map(r => [r, stonesOf(r)]));
    /* a lens that repaints the whole stack (#449): every plate painted from the carry, none dimmed; two lenses held, the
       pair's measure, and its shape (a chain's steps, a fork's two sides) */
    PS = pairNow(sh);
    const RP = PS ? PS.left : lens && SL.REPAINT.includes(lens.id) ? SL.paint(Rn, lens.id, sh.mine ? whoAt : () => 'lab') : null, RID = PS ? PS.measure : lens && lens.id;
    const CH = PS && PS.chain ? Object.fromEntries(PS.chain.steps.map(x => [x.rung, x])) : null, FK = PS && PS.shape === 'fork' ? PS : null;
    const colOf = q => (RID === 'perfect' || (RID === 'heat' && q.say === 'over') ? C.bad : RID === 'geo' || RID === 'heat' || q.say === 'agent' ? C.warm : C.acc);
    const fill = (pth, q) => { if (RID === 'line') { if (q.v) { ctx.strokeStyle = C.acc(0.95 * fade); ctx.lineWidth = 2.6; ctx.setLineDash([9, 5]); ctx.stroke(pth); ctx.setLineDash([]); } else { ctx.fillStyle = C.ink(0.08 * fade); ctx.fill(pth); } }
      else if (q.v > 0) { const col = colOf(q); ctx.fillStyle = col((0.08 + 0.32 * q.v) * fade); ctx.fill(pth); ctx.strokeStyle = col(0.85 * fade); ctx.lineWidth = 1.6; ctx.stroke(pth); } };
    for (let i = 0; i < NR; i++) {
      const z = i * cam.G * ex, a = proj(rc.x, rc.y, z), rung = RUNGS[i], dead = i > bi, dir = RUNG_DIR[rung], passed = !!Rn.rungs[rung].passed;
      const dim = (focus >= 0 && focus !== i ? 0.42 : 1) * (lens && !RP && lens.rung !== rung ? 0.5 : 1);
      PL[i] = { x: a[0], y: a[1], w: wpx, d: dpx, skew, z };
      if (a[1] - dpx > vh + 60 || a[1] < -260) continue;
      const m = nov ? mat[dir] : 1, pm = clamp((Math.log10(m) + 2.3) / 2.3, 0, 1), bar = Math.sqrt(m), inFocus = sh.mine && nov && (S.focus.includes(dir) || hoverDir === dir);
      /* the plate's material: its stage's value, turning (src/v2/material.js) */
      const mv = TURN.vals[i], mt = MT.material(mv);
      /* the carry: vias from the plate below, a pulse rising in each */
      if (i > 0 && ex > 0.6) {
        const zb = (i - 1) * cam.G * ex, cut = i > bi || (i - 1) >= bi && bi < 9;
        for (let v = 0; v < 3; v++) {
          const lx = (i % 2 ? 3.3 : 3.9) + v * 1.9, b = proj(rc.x + lx, rc.y + 1, zb), tp = proj(rc.x + lx, rc.y + 1, z);
          /* a chain held: the carry between two lit steps is the problem climbing, lit in the measure's colour */
          const hot = CH && CH[rung] && CH[RUNGS[i - 1]] && CH[rung].lit && CH[RUNGS[i - 1]].lit;
          ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(tp[0], tp[1]); ctx.strokeStyle = cut ? C.bad(0.6 * fade) : hot ? colOf(CH[rung].q)(0.9 * fade) : C.acc(0.38 * fade); ctx.lineWidth = hot ? 2.4 : 1; if (cut) ctx.setLineDash([3, 4]); ctx.stroke(); ctx.setLineDash([]);
          if (cut) continue;
          /* what flows up the carry flows only in use: as designed and as made the vias are drawn, not lit */
          if (mt.moves) { const u = still() ? 0.5 : (tm * 0.55 + v * 0.31 + i * 0.17) % 1; ctx.beginPath(); ctx.arc(b[0], lerp(b[1], tp[1], u), 2, 0, 6.283); ctx.fillStyle = C.acc(0.9 * fade * mt.lit); ctx.fill(); }
          if (wave && wl > i - 1 && wl < i) { const y = lerp(b[1], tp[1], wl - (i - 1)); ctx.beginPath(); ctx.arc(b[0], y, 5, 0, 6.283); ctx.fillStyle = C.acc(1); ctx.shadowColor = C.acc(1); ctx.shadowBlur = 12; ctx.fill(); ctx.shadowBlur = 0; }
        }
      }
      /* the plate */
      const p = new Path2D(); para(p, a[0], a[1], wpx, dpx, skew);
      /* as designed, a plate is drafted: a lighter sheet with a dashed blue edge; as made, solid; in use, its back edge lit:
         the weights are the stage's material, the one helper's (src/v2/material.js) */
      const sl = MT.slab(dead ? MT.MADE : mt, MC, fade * (passed ? 0.55 : 1)), sle = MT.slab(dead ? MT.MADE : mt, MC, fade * dim * (passed ? 0.55 : 1));
      ctx.fillStyle = sl.fill; ctx.fill(p);
      /* how sure, as grain (#574): an idea drawn is grainy, a computed rung faint, real numbers clean (src/v2/fid.js grainOf) */
      const gA = dead ? 0 : grainOf(face === 'use' || passed ? Vn.fid[rung] : FX.fidOf(Rn, rung, face));
      if (gA > 0 && dpx > 6) { const pat = MT.grainPattern(ctx, MC.ink); if (pat) { try { pat.setTransform(new DOMMatrix([1, 0, 0, 1, a[0], a[1]])); } catch (e) { /* an old browser: the grain stays put */ }
        ctx.save(); ctx.clip(p); ctx.globalAlpha = gA * fade * dim * (0.45 + 0.55 * mt.fill) * (C.dark ? 1 : 0.8); ctx.fillStyle = pat; ctx.fillRect(a[0] - 2, a[1] - dpx - 2, wpx + Math.abs(skew) + 4, dpx + 4); ctx.restore(); } }
      const flash = wave && Math.abs(wl - i) < 0.7 ? 1 : 0, edge = dead ? C.bad(0.6 * fade) : focus === i || hoverRung === i || flash ? C.acc(0.95 * fade) : passed ? C.ink(0.2 * fade * dim) : sle.edge;
      ctx.strokeStyle = edge; ctx.lineWidth = focus === i || flash ? 1.8 : 1; ctx.setLineDash(dead || passed ? [5, 4] : sle.dash); ctx.stroke(p); ctx.setLineDash([]);
      if (!dead && !passed && mt.lit > 0) { ctx.beginPath(); ctx.moveTo(a[0] + skew, a[1] - dpx); ctx.lineTo(a[0] + wpx + skew, a[1] - dpx); ctx.strokeStyle = MT.slab(mt, MC, fade * dim).lit; ctx.lineWidth = 2; ctx.stroke(); }
      /* the lens's paint over the plate: failing copies in red, moving bits in warm, a fluid rung outlined, a rung chosen
         by you in blue (by an agent in warm) */
      if (RP && RP[rung] && RP[rung].v != null && !dead) fill(p, RP[rung]);
      /* its front edge is inked as far as its direction is polished */
      ctx.fillStyle = C.ink(0.12 * fade * dim); ctx.fillRect(a[0], a[1], wpx, th);
      if (!dead) { ctx.fillStyle = inFocus ? C.acc((0.85 + 0.15 * grew) * fade) : C.ink(0.72 * fade * dim); ctx.fillRect(a[0], a[1], wpx * Math.max(0.012, bar), th); if (inFocus && grew > 0) { ctx.fillStyle = C.acc(0.5 * grew); ctx.fillRect(a[0], a[1] - 2, wpx * bar, th + 4); } }
      /* its stepping stones, under the front edge at the right: one square each, inked when won */
      if (sh.mine && fade > 0.5 && !ph) { const st = stones[rung] || [], q = clamp(cam.s * 0.07, 4, 7), gap = q * 0.7; st.forEach((x, k) => { const sx = a[0] + wpx - (st.length - k) * (q + gap), sy = a[1] + th + 3; if (x.won) { ctx.fillStyle = C.acc(0.95 * fade); ctx.fillRect(sx, sy, q, q); } else { ctx.strokeStyle = C.ink(0.35 * fade * dim); ctx.lineWidth = 1; ctx.strokeRect(sx + 0.5, sy + 0.5, q - 1, q - 1); } }); }
      /* the picture: the face the plate's material stands at; while it turns, the face it leaves fades as the one it
         reaches comes in, through the stages between (as designed to as used passes as made) */
      if (!dead && dpx > 20) { const lo = Math.floor(mv + 1e-6), hi = Math.min(2, Math.ceil(mv - 1e-6)), u = hi > lo ? mv - lo : 0;
        for (const [fi, w] of hi > lo ? [[lo, 1 - u], [hi, u]] : [[lo, 1]]) { if (w < 0.02) continue; const fn = FX.FACES[fi];
          const pen = makePen(ctx, proj, cam, rc.x, rc.y, z, i < NR - 1 ? cam.G * ex : 1.5); pen.dash = pm < 0.5 ? [5, 3] : []; ctx.globalAlpha = fade * dim * w; ctx.lineJoin = 'round';
          if (passed) passedPic(pen, C, tm, 1); else if (fn !== 'use') FX.drawFace(fn, rung, pen, C, Rn, sh.Y.D, tm, 0.5 + 0.5 * pm, stepFor(fn, rung)); else PIC[rung](pen, C, Rn, sh.Y.D, tm, 0.5 + 0.5 * pm, rung === 'mind' ? race : null); }
        ctx.globalAlpha = 1; }
      /* a fork held: right of the line, the same rung built the other way, from its own carry */
      if (FK && dpx > 20) { const xs = a[0] + wpx * split, q = new Path2D(); q.moveTo(xs, a[1]); q.lineTo(a[0] + wpx, a[1]); q.lineTo(a[0] + wpx + skew, a[1] - dpx); q.lineTo(xs + skew, a[1] - dpx); q.closePath();
        const R2 = FK.Y2.R, dead2 = !R2.rungs[rung].hands && !R2.rungs[rung].passed;
        ctx.save(); ctx.clip(q); ctx.fillStyle = C.panel((C.dark ? 0.96 : 0.97) * fade); ctx.fill(p); if (FK.right[rung] && FK.right[rung].v != null && !dead2) fill(p, FK.right[rung]);
        if (!dead2) { const pen = makePen(ctx, proj, cam, rc.x, rc.y, z, i < NR - 1 ? cam.G * ex : 1.5); ctx.globalAlpha = fade * dim; ctx.lineJoin = 'round'; if (R2.rungs[rung].passed) passedPic(pen, C, tm, 1); else PIC[rung](pen, C, R2, FK.Y2.D, tm, 1, null); ctx.globalAlpha = 1; } else { ctx.fillStyle = C.bad(0.1 * fade); ctx.fill(p); }
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(xs, a[1] + 6); ctx.lineTo(xs + skew * (1 + 6 / dpx), a[1] - dpx - 6); ctx.strokeStyle = C.acc(0.95 * fade); ctx.lineWidth = 2; ctx.stroke(); }
      /* a chain held: the step's number on the plate, filled once lit */
      if (CH && CH[rung] && !dead) { const st = CH[rung], cx = a[0] + wpx - 16 + skew * 0.25, cy = a[1] - Math.min(16, dpx * 0.3), rr = 9, col = colOf(st.q);
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 6.283); if (st.lit) { ctx.fillStyle = col(0.95 * fade); ctx.fill(); } else { ctx.fillStyle = C.bg(0.9 * fade); ctx.fill(); ctx.strokeStyle = C.mut(0.8 * fade); ctx.lineWidth = 1.2; ctx.stroke(); }
        ctx.font = fSans(11, 700); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = st.lit ? C.bg(1) : C.ink(0.9 * fade); ctx.fillText(String(st.k), cx, cy + 0.5); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; }
      if (!words) continue;
      /* words on the plate: its name at the front left, what it hands up at the right */
      const al = fade * dim, lx = h => a[0] + 15 + skew * (h / dpx), zone = wpx * 0.185, tight = ph && cam.G * cam.sinT * cam.s < 26, pxN = tight ? clamp(cam.G * cam.sinT * cam.s * 0.58, 9.5, 15) : clamp(dpx * 0.26, 15, 27), three = !ph && dpx >= 74, two = !ph && dpx >= 46;   /* a phone: the name and one readout (#603) */
      const yT = a[1] - 9, yW = three ? yT - 15 * U : yT, yN = two ? yW - 14 - pxN * 0.2 : yT - 2;
      label(lx(a[1] - yN), yN, rungName(rung), fSerif(pxN, 700), pxN, dead ? C.mut(al) : C.ink(al), { pri: 90 - i, force: true });
      if (sh.mine && yoursAt(rung) && !three) { ctx.fillStyle = C.acc(al); ctx.fillRect(lx(a[1] - yN) - 9, yN - pxN * 0.62, 4, pxN * 0.62); }
      const way = dead ? t('sk.tag.cannot') : passed ? Vn.way[rung] || '' : face !== 'use' ? FX.wayOf(Rn, rung, face, stepAt(rung)) : Vn.way[rung] || '';
      const lw = RP && RP[rung] && !dead ? (FK ? t('sk.pair.vs', { a: shortOf(RID, RP[rung]), b: shortOf(RID, FK.right[rung]) }) : t('sk.lens.' + RID + '.' + RP[rung].say, { n: RID === 'perfect' && RP[rung].say !== 'pct' ? sup(RP[rung].n) : RP[rung].n, h: RP[rung].h })) : null;
      if (two) label(lx(a[1] - yW), yW, lw || way, fMono(10.5 * U, lw ? 600 : 400), 10.5 * U, dead ? C.bad(al) : lw ? (RID === 'perfect' && RP[rung].v > 0 ? C.bad(al) : C.ink(al)) : C.mut(al), { pri: 70, max: zone + (three ? 30 : 10) + (lw ? 150 : 0) });
      else if (lw) label(lx(a[1] - yN) + 140, yN, lw, fMono(10.5 * U, 600), 10.5 * U, C.ink(al), { pri: 69, max: zone + 150 });
      if (three) { const mineY = sh.mine && yoursAt(rung); label(lx(a[1] - yT), yT, sh.mine ? (mineY ? t('sk.tag.yours') : t('sk.tag.lab')) : t('sk.tag.sketch'), fMono(10.5 * U, mineY ? 600 : 400), 10.5 * U, mineY ? C.acc(al) : C.mut(0.8 * al), { pri: 60, max: zone + 20 }); }
      const figs = face !== 'use' ? figsAt(rung) : (wave && sh.mine && i > wave.k && wl < i ? Yprev.V.fig[rung] : Vn.fig[rung]) || [];
      if (anim && ex < 0.985) continue;
      /* a phone (#603): one readout, on the plate's own front at the right, level with its name, so it never lies over the
         rung above or below */
      if (ph) { const f0 = figs[0]; if (f0 && !(tight && focus !== i)) { ctx.font = fMono(11, 500); const vx = a[0] + wpx - 8 + skew * ((a[1] - yN) / dpx), w = ctx.measureText(f0[1]).width; ctx.font = fSans(11); RB[i] = [vx - w - 9 - ctx.measureText(f0[0]).width - 8, yN - 14, vx + 6, yN + 6]; label(vx, yN, f0[1], fMono(11, 500), 11, f0[2] ? C.bad(al) : C.ink(al), { align: 'right', pri: 50, bg: true }); label(vx - w - 9, yN, f0[0], fSans(11), 11, f0[2] && !f0[1] ? C.bad(al) : C.mut(al), { align: 'right', pri: 49, bg: true }); } continue; }
      const X = a[0] + wpx + Math.max(skew, 0) + 20, big = focus === i, top = rung === 'mind' && face === 'use' ? 2 : 0, n = figs.length, rowH = Math.min(17 * U, (cam.G * cam.sinT * cam.s - 9) / (n + 1)), y0 = a[1] - dpx / 2 - ((n + 1) * rowH) / 2 + 11 - top * rowH - (top ? 6 : 0);
      /* beside an open card a plate out of the room the head and the foot leave shows no figures: none under the face switch or the polish panel */
      if (!ph && opts.card && focus >= 0 && focus !== i && (y0 - 14 < ZT - 14 || y0 + (n + top) * rowH + 2 > ZB)) continue;
      if (rung === 'mind' && !dead && face === 'use') { const s = sc[sh.need], ms = A.missesOf(sh.g, sh.need)[0], head = !nov ? t('sk.race.level') : s.can ? t('sk.race.times', { x: times(s.now) }) : t('sk.race.cannot', { what: ms ? t('ar.cant.' + ms) : '' });
        label(X, y0, head, fSerif(15.5 * U, 600), 15.5 * U, s.can || !nov ? C.ink(al) : C.bad(al), { pri: 86, force: true }); ctx.font = fSerif(15.5 * U, 600); FR[i] = X + ctx.measureText(head).width;
        label(X, y0 + rowH, asNeed(sh.need) + (nov && s.can ? ' · ' + t('sk.field.could', { x: times(s.could) }) : ''), fSans(12 * U), 12 * U, C.mut(al), { pri: 85 }); }
      /* where the rung's readouts end, for what stands beside them (the ghost run's dial) */
      ctx.font = fSans(12 * U); FR[i] = Math.max(FR[i] || 0, X + Math.max(vwid + Math.max(0, ...figs.map(f => ctx.measureText(f[0]).width)), 120)); FL[i] = [X, y0 + (n + top) * rowH + 6];
      figs.forEach((f, k) => { const y = y0 + (k + top) * rowH; label(X, y, f[1], fMono(12.5 * U, 500), 12.5 * U, f[2] ? C.bad(al) : C.ink(al), { pri: 80 - k, fig: 1 }); label(X + (f[1] ? vwid : 0), y, f[0], fSans(12 * U), 12 * U, f[2] && !f[1] ? C.bad(al) : C.mut(al), { pri: 78 - k, fig: 1 }); });
      const fc = face !== 'use' && !passed ? FX.faceAt(Rn, rung, face) : null;
      if (!dead && !(fc && (fc.none || fc.fork))) { const y = y0 + (n + top) * rowH + 1, f = fc ? FX.fidOf(Rn, rung, face) : Vn.fid[rung]; fidGlyph(X, y, fidN(f), a2 => C.mut(a2 * al)); label(X + 19, y, fidWord(f) + (nov && big ? ' · ' + t('sk.tag.polish', { p: pct(m) }) : ''), fMono(10.5 * U), 10.5 * U, C.mut(al), { pri: 40 }); }
      if (i === 0 && !dead && !(fc && (fc.none || fc.fork)) && rowH >= 16.5) { const y = y0 - rowH - 2; ctx.beginPath(); ctx.moveTo(X + 1, y); ctx.lineTo(X + 5, y - 7); ctx.lineTo(X + 9, y); ctx.strokeStyle = C.acc(al); ctx.lineWidth = 1.3; ctx.stroke(); label(X + 15, y, t('sk.hands'), fSans(11.5 * U), 11.5 * U, C.acc(al), { pri: 39 }); }
      if (big && face === 'use') { const pen = makePen(ctx, proj, cam, rc.x, rc.y, z, i < NR - 1 ? cam.G * ex : 1.5); for (const [nx, ny, nh, txt] of notesOf(rung, sh, pen)) { const q = pen.q(nx, ny, nh); label(q[0], q[1] - 5, txt, fSans(12.5), 12.5, C.ink(1), { pri: 95, bg: true, align: 'center' }); } }
    }
    /* the model horizon (#574): where the engines stop, the picture changes register at a visible line, between the last
       rung an engine computes and the first drawn as an idea (today between the switch and the gate) */
    HZ = null;
    { const recs = RUNGS.map((r, k) => (k > bi ? null : face === 'use' || Rn.rungs[r].passed ? Vn.fid[r] : (f => (f.none || f.fork ? null : FX.fidOf(Rn, r, face)))(FX.faceAt(Rn, r, face)))), hk = horizonAt(recs), lo = PL[hk - 1], hi = PL[hk];
      if (hk > 0 && lo && hi && words && !(ph && cam.G * cam.sinT * cam.s < 34)) { const y = (lo.y - lo.d + hi.y) / 2, wide = !ph && focus < 0, x0 = wide ? 18 : Math.min(lo.x, hi.x) - (ph ? 4 : 34), x1 = Math.max(lo.x, hi.x) + wpx + Math.max(skew, 0) + 8;
        if (y > chrome().top && y < vh - chrome().bot + 20) { const g = ctx.createLinearGradient(0, y - 10, 0, y + 10); g.addColorStop(0, C.mut(0)); g.addColorStop(0.5, C.mut(0.12 * fade)); g.addColorStop(1, C.mut(0));
          ctx.fillStyle = g; ctx.fillRect(x0, y - 10, x1 - x0, 20); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.strokeStyle = C.mut(0.55 * fade); ctx.lineWidth = 1; ctx.setLineDash([1, 3]); ctx.stroke(); ctx.setLineDash([]);
          HZ = { x: x0, x1, y, k: hk, wide, below: recs[hk - 1], above: recs[hk] }; } } }
    drawLife(sh, rc, fade, now, bi);
    /* the gene that chooses each fork: a bracket beside the rungs it rules */
    if (!ph && words && PL[NR - 1] && focus < 0) for (const k of A.GENES) { const [lo, hi] = GENE_AT[k], x = PL[lo].x - 12, y0 = PL[lo].y + 2, y1 = PL[hi].y - PL[hi].d * 0.7; ctx.beginPath(); ctx.moveTo(x + 6, y0); ctx.lineTo(x, y0); ctx.lineTo(x, y1); ctx.lineTo(x + 6, y1); ctx.strokeStyle = C.acc(0.75 * fade); ctx.lineWidth = 1.3; ctx.stroke(); }
  }
  /* ---------- the mind's heartbeat and the carry's spine (#575, docs/SYSTEM.md §5) ----------
     The mind's three figures beat as a heart on the top rung, from the carry alone (model.js beatOf): answers a second
     set its pace, how often right its shape, today's computer faint beside it. The beat comes down the carry's spine to
     every rung; a break (a wrong copy) climbs it as a red pulse from the first rung that goes wrong, at most three at
     once, each rung it hits cracked; a machine too hot sends warm ones. When the mind is out of view its beat stands
     where the spine leaves the screen. Still (reduced motion): no pulses, the beat drawn at rest, its state the same. */
  const NB = 220, beatBuf = new Array(NB).fill(0), ghostBuf = new Array(NB).fill(0), BEAT0 = beatOf(X0);
  const life = { beat: BEAT0, cracks: [], pulses: [], next: 0, nextGhost: 0, since: 9, sinceGhost: 9, acc: 0, at: null };
  const beatShape = u => -(u < 0.03 ? u / 0.03 * 0.15 : u < 0.06 ? 0.15 - (u - 0.03) / 0.03 * 1.15 : u < 0.1 ? -1 + (u - 0.06) / 0.04 * 1.3 : u < 0.14 ? 0.3 - (u - 0.1) / 0.04 * 0.3 : u < 0.32 ? 0.18 * Math.sin((u - 0.14) / 0.18 * Math.PI) : 0);
  const HN = q => { const x = Math.sin(q * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
  function stepLife(now, dt) {
    const sh = view.level === 'field' ? null : shown(); if (!sh) { life.pulses.length = 0; return; }
    const Rn = sh.Y.R, b = life.beat = beatOf(Rn), s = now / 1000; life.cracks = cracksOf(Rn);
    if (still()) {
      /* at rest: the beat drawn as it is, its pace and shape, nothing travelling */
      life.pulses.length = 0; const per = Math.max(8, Math.round(55 * 60 / Math.max(b.bpm, 30))), per0 = Math.round(55 * 60 / BEAT0.bpm), noise = b.wreck ? 0.35 : (1 - b.clean) * 0.5;
      for (let q = 0; q < NB; q++) { beatBuf[q] = (b.wreck ? 0 : beatShape((q % per) / 55) * (0.6 + 0.4 * b.clean)) + (HN(q) - 0.5) * noise; ghostBuf[q] = beatShape((q % per0) / 55) * 0.9; }
      return;
    }
    life.since += dt; life.sinceGhost += dt;
    if (!b.wreck && s >= life.next) { life.next = s + 60 / b.bpm * (1 + (1 - b.clean) * (Math.random() - 0.5) * 0.9); life.since = 0; life.pulses.push({ k: 'beat', from: NR - 1, to: 0, t0: now, dur: 900 }); heart.beat(b.pitch); }
    if (s >= life.nextGhost) { life.nextGhost = s + 60 / BEAT0.bpm; life.sinceGhost = 0; }
    const noise = b.wreck ? 0.35 : (1 - b.clean) * 0.5, v = (b.wreck ? 0 : beatShape(life.since) * (0.6 + 0.4 * b.clean)) + (Math.random() - 0.5) * noise + (Math.random() - 0.5) * 0.03;
    for (let q = Math.max(1, Math.round(dt * 55)); q > 0; q--) { beatBuf.push(v); beatBuf.shift(); ghostBuf.push(beatShape(life.sinceGhost) * 0.9); ghostBuf.shift(); }
    if (b.clean < 0.98 && Math.random() < (1 - b.clean) * dt * 6) heart.crackle(1 - b.clean);
    /* a break climbs from the first rung that goes wrong, as often as the chip's instructions do; at most three open */
    const from = life.cracks[0], ch = Rn.rungs.chip.hands;
    if (from) { life.acc += (ch && ch.wrong > 1e-12 ? clamp((Math.log10(ch.wrong) + 12) / 12, 0.06, 1) : 0.06) * 5 * dt;
      while (life.acc >= 1) { life.acc -= 1; if (life.pulses.filter(q => q.k === 'break').length < 3) life.pulses.push({ k: 'break', from: RUNGS.indexOf(from), to: NR - 1, t0: now + Math.random() * 120, dur: 1100 }); } }
    const pk = Rn.rungs.machine.more && Rn.rungs.machine.more.pack; if (pk && pk.pace < 1 && Math.random() < dt * 2.5) life.pulses.push({ k: 'heat', from: 5, to: NR - 1, t0: now, dur: 800 });
    for (let k = life.pulses.length - 1; k >= 0; k--) if (now - life.pulses[k].t0 > life.pulses[k].dur) life.pulses.splice(k, 1);
  }
  /* the trace of a beat in a box (x, y its top left, w by h), and today's faint behind it */
  function trace(x, y, w, h, al, ctx = cv.getContext('2d')) {
    const b = life.beat, col = b.wreck ? C.bad(al) : b.falters ? C.bad(al * (0.55 + 0.45 * (1 - b.clean))) : C.acc(al), mid = y + h / 2, amp = h * 0.42;
    for (const [buf, c, lw] of [[ghostBuf, C.mut(0.45 * al), 1], [beatBuf, col, 1.7]]) { ctx.beginPath(); for (let q = 0; q < NB; q++) { const xx = x + w * q / (NB - 1), yy = mid + clamp(buf[q], -1.2, 1.2) * amp; q ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function drawLife(sh, rc, fade, now, bi) {
    life.at = null; if (fade < 0.5 || !PL[0] || cam.ex < 0.9) return;
    const SP = PL.map(p => (p ? proj(rc.x + 8.55, rc.y + 1.75, p.z) : null)), top = chrome().top, al = fade;
    /* the spine: up through every plate, cut where the carry breaks */
    ctx.beginPath(); for (let i = 0; i < NR - 1; i++) { if (!SP[i] || !SP[i + 1] || i + 1 > bi) continue; ctx.moveTo(SP[i][0], SP[i][1]); ctx.lineTo(SP[i + 1][0], SP[i + 1][1]); } ctx.strokeStyle = C.ink(0.28 * al); ctx.lineWidth = 1.2; ctx.stroke();
    for (const q of life.pulses) {
      const u = (now - q.t0) / q.dur; if (u < 0 || u > 1) continue;
      const f = lerp(q.from, q.to, q.k === 'beat' ? u : ease(u)), i0 = Math.floor(f), i1 = Math.min(NR - 1, i0 + 1), w = f - i0; if (!SP[i0] || !SP[i1]) continue;
      const x = lerp(SP[i0][0], SP[i1][0], w), y = lerp(SP[i0][1], SP[i1][1], w), c = q.k === 'beat' ? C.acc : q.k === 'heat' ? C.warm : C.bad, r = q.k === 'beat' ? 3.2 : 3.8;
      ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 6.283); ctx.fillStyle = c(0.16 * al * (1 - u * 0.5)); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fillStyle = c(al * (q.k === 'beat' ? 0.55 * (1 - u) + 0.2 : 0.95)); ctx.fill();
    }
    /* the cracks: on the rungs a break hits, across the plate's front edge */
    for (const r of life.cracks) { const i = RUNGS.indexOf(r), p = PL[i]; if (!p || i > bi || p.d < 14) continue; const x = p.x + p.w * 0.84, k = Math.min(1, p.d / 60);
      ctx.beginPath(); ctx.moveTo(x, p.y + 3); [[-4, -6], [3, -13], [-3, -21], [4, -30], [-1, -38]].forEach(([dx, dy]) => ctx.lineTo(x + dx * k + p.skew * (-dy * k / p.d), p.y + dy * k)); ctx.strokeStyle = C.bad(0.95 * al); ctx.lineWidth = 1.7; ctx.stroke(); }
    /* the heart, on the mind's plate as used; out of view, where the spine leaves the screen */
    const pm = PL[NR - 1], use = TURN.vals[NR - 1] > 1.5 && bi >= NR - 1;
    if (!use) return;
    /* on a phone, one small beat in the head's free row, left of Sound, from any rung (docs/PHONE.md: one picture) */
    if (phone()) { const sb = $('.sk-snd').getBoundingClientRect(), rb = root.getBoundingClientRect(); if (sb.width) life.at = { where: 'head', x: 62, y: sb.top + sb.height / 2 - rb.top }; return; }
    if (pm && pm.y - pm.d - 34 > top - 6) { const w = Math.min(260, pm.w * 0.36), h = 30, x = pm.x + pm.skew + pm.w * 0.2, y = pm.y - pm.d - h - 6; trace(x, y, w, h, al); life.at = { where: 'plate', x: x - 10, y: y + h / 2, end: true }; return; }
    const ex = SP.reduce((b, p) => (p && p[1] >= top + 30 ? p : b), null); if (!ex) return;
    const w = 132, h = 30, x = clamp(ex[0] - w - 18, 12, vw - w - 160), y = top + 6;
    ctx.fillStyle = C.bg(0.85); ctx.fillRect(x - 6, y - 4, w + 12, h + 8); trace(x, y, w, h, 1);
    ctx.beginPath(); ctx.moveTo(x + w + 6, y + h / 2); ctx.lineTo(ex[0], y + h / 2); ctx.lineTo(ex[0], Math.min(ex[1], y + h + 60)); ctx.strokeStyle = C.ink(0.28); ctx.lineWidth = 1.2; ctx.stroke();
    life.at = { where: 'top', x: x - 6, y: y + h + 16 };
  }
  function draw(now) {
    const tm = still() ? 0 : now / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, vw, vh);
    drawGround(now); flushLabels();
    drawStack(now, tm); flushLabels(); drawHeld();
  }

  /* ---------- the page's own controls: built once, kept in step by ui() ---------- */
  function build() {
    cv.setAttribute('aria-label', t('sk.aria.world'));
    $('.sk-ttl').textContent = t('sk.title');
    const rail = $('.sk-rail'); rail.setAttribute('aria-label', t('sk.rail.aria'));
    rail.innerHTML = ['field', 'niche', 'stack'].map(k => '<button type="button" data-go="' + k + '">' + esc(t('sk.rail.' + k)) + '</button>').join('') + '<i class="sk-pin"></i>';
    /* on a phone the rail folds into one select beside the faces (#603, docs/PHONE.md): the same three places, one row */
    const rs = $('.sk-railsel'); rs.setAttribute('aria-label', t('sk.rail.aria')); rs.innerHTML = ['field', 'niche', 'stack'].map(k => '<option value="' + k + '">' + esc(t('sk.rail.' + k)) + '</option>').join('');
    rs.addEventListener('change', () => { const b = $('.sk-rail [data-go="' + rs.value + '"]'); if (b) b.click(); });
    const fc = $('.sk-faces'); fc.setAttribute('aria-label', t('sk.face.aria')); fc.innerHTML = FX.FACES.map(f => '<button type="button" data-face="' + f + '" aria-keyshortcuts="ArrowLeft ArrowRight" aria-pressed="false">' + esc(t('sk.face.' + f)) + '</button>').join('');
    $('.sk-snd').textContent = t('sk.beat.sound'); $('.sk-snd').setAttribute('aria-label', t('sk.beat.soundAria')); $('.sk-horiz').textContent = t('fid.horizon.t'); $('.sk-horiz').setAttribute('aria-label', t('fid.horizon.aria'));
    $('.sk-reset').textContent = t('sk.reset'); $('.sk-reset').setAttribute('aria-label', t('sk.resetAria'));
    $('.sk-sr').setAttribute('aria-label', t('sk.aria.mirror'));
    $('.sk-genes').innerHTML = [...A.GENES, 'aim'].map(k => '<div class="sk-gene" data-gene="' + k + '"><span>' + esc(geneWord(k)) + '</span><button type="button" class="sk-way" data-pop="' + k + '" aria-haspopup="true"></button></div>').join('');
    $('.sk-dock').innerHTML = '<div class="sk-clock"><b class="sk-yr"></b><span class="sk-ppl"></span><button type="button" class="sk-again lnk" hidden>' + esc(t('sk.dock.again')) + '</button></div>' +
      '<div class="sk-dirs" role="group" aria-label="' + esc(t('ar.dirs.kicker')) + '">' + [...A.DIRS, 'people'].map(d => '<button type="button" data-dir="' + d + '" aria-pressed="false"><span class="nm">' + esc(t('ar.dir.' + d)) + '</span><span class="sk-bar"><i></i></span><span class="v"></span></button>').join('') + '</div>' +
      '<div class="sk-go"><button type="button" class="btn primary sk-grow1">' + esc(t('sk.dock.grow')) + '</button><button type="button" class="btn sk-grow5">' + esc(t('ar.act.five')) + '</button><button type="button" class="btn sk-more" aria-expanded="false">' + esc(t('sk.dock.more')) + '</button></div>' +
      '<div class="sk-ag"><button type="button" class="btn sk-ask">' + esc(t('ar.ag.ask')) + '</button><button type="button" class="btn sk-explore">' + esc(t('sk.dock.explore')) + '</button><button type="button" class="btn sk-propose">' + esc(t('sk.dock.purpose')) + '</button></div>';
  }
  const geneWord = k => (k === 'aim' ? t('sk.ctl.aim') : t('ar.gene.' + k));
  const seg = (key, opts, cur, dis = []) => '<span class="sk-seg" role="group">' + opts.map(([v, tx, sub]) => '<button type="button" data-k="' + key + '" data-v="' + esc(v) + '" aria-pressed="' + (String(cur) === String(v)) + '"' + (dis.includes(v) ? ' disabled' : '') + (sub ? ' title="' + esc(sub) + '"' : '') + '>' + esc(tx) + '</button>').join('') + '</span>';
  const row = (lbl, html) => '<div class="sk-row"><span class="sk-lbl">' + esc(lbl) + '</span>' + html + '</div>';
  const geneRow = k => row(t('ar.gene.' + k), seg('g:' + k, A.OPTIONS[k].map(o => [o, optName(k, o), optSub(k, o)]), S.g[k])) + evRow(k);
  /* measured against claimed (#700, src/engines/arch.js energyEvidence): the chosen option's energy against today's
     computer as two numbers drawn apart (field.js evSpans, the one renderer the field's landmark cards share), and which
     one your stack runs on. Nothing for today's own option */
  function evRow(k) {
    const E = A.energyEvidence(k, S.g[k]); if (!E) return '';
    const apart = evApart(E);
    return '<div class="sk-row sk-evrow"><span class="sk-lbl">' + esc(t('sk.ev.lbl')) + '</span><span class="sk-evs">' + evSpans(E) + '</span></div>' +
      '<p class="quiet sk-evsay">' + esc(t('sk.ev.runs.' + E.runs) + (apart >= 2 ? ' ' + t('sk.ev.apart', { n: fmtNum(Math.round(apart)) }) : '')) + '</p>';
  }
  /* the mind's number format (#700, src/data/path.js FORMATS): plain integers at the bits you set, or a format that sets
     its own width; its accuracy rule as measured said under it, a collapse said as a warning, and one answer's energy at
     Google's two boundaries (the carry's more.boundary) */
  function formatRows() {
    const F = S.F, f = F.format || 'int', FM = FORMATS[f] || FORMATS.int, mi = R().rungs.mind, c = k => t('sk.ctl.' + k);
    let h = row(c('format'), seg('format', CHOICES.format.map(v => [v, t('sk.fmt.' + v), t('sk.fmt.' + v + '.d')]), f));
    if (f === 'int') h += row(c('bits'), seg('bits', CHOICES.bits.map(v => [v, String(v)]), F.bits));
    else h += FM.rule === 'collapse' ? '<p class="warn sk-fmtsay">' + esc(t('sk.fmt.rule.collapse', { p: mi.hands ? (100 * mi.hands.right).toFixed(0) : '10' })) + '</p>'
      : '<p class="quiet sk-fmtsay">' + esc(t('sk.fmt.rule.' + FM.rule + (FM.after ? '.' + FM.after : ''))) + '</p>';
    const B = mi.more && mi.more.boundary;
    if (B) h += '<p class="quiet sk-fmtsay">' + esc(t('sk.fmt.boundary', { chips: fmtE(B.chips), system: fmtE(B.system) })) + '</p>';
    return h;
  }
  function ctlHTML(i) {
    const r = RUNGS[i], F = S.F, charge = S.g.carrier === 'charge', Rn = R(), D = Y.D, c = k => t('sk.ctl.' + k); let h = '';
    if (GENE_OF[r]) h += geneRow(GENE_OF[r]);
    if (face !== 'use') return h + (Rn.broken && i > 1 ? '<p class="warn">' + esc(t('sk.say.broken')) + '</p>' : faceCtl(r)) + stonesRow(r) + doneBtn();
    if (Rn.broken && i > 1) return h + '<p class="warn">' + esc(t('sk.say.broken')) + '</p>' + doneBtn();
    /* an invented material (#611) shows as one more choice, chosen and dotted: it is invented at the switch level, never typed here */
    if (r === 'atom' && charge) h += row(c('mat'), seg('mat', SW.MATERIALS.map(m => [m.id, t('sw.mat.' + m.id)]).concat(F.mat === 'own' ? [['own', t('sk.mat.own'), t('sk.mat.own.d')]] : []), F.mat));
    if (r === 'switch' && charge) { const ok = SW.shapesFor(D.M), sw = D.sw;
      h += row(c('shape'), seg('shape', SW.SHAPES.map(s => [s.id, t('sw.shape.' + s.id)]), D.spec.shape, SW.SHAPES.map(s => s.id).filter(x => !ok.includes(x)))) + row(c('mech'), seg('mech', SW.MECHS.map(m => [m.id, t('sw.mech.' + m.id)]), F.mech)) +
        '<div class="sk-row"><label class="sk-lbl" for="sk-volt">' + esc(c('V')) + '</label><input id="sk-volt" type="range" min="' + V_RANGE[0] + '" max="' + V_RANGE[1] + '" step="0.01" value="' + F.V + '"><output class="sk-vout">' + F.V.toFixed(2) + ' V</output></div>' +
        (sw.clean && !sw.pair ? '<p class="warn">' + esc(c('onecar')) + '</p>' : '') + (sw.clean && !sw.survives ? '<p class="warn">' + esc(c('melted')) + '</p>' : ''); }
    if ((r === 'switch' || r === 'gate') && !charge) h += '<p class="quiet">' + esc(Rn.rungs[r].passed ? t('sk.ctl.passed') : c('noEngine')) + '</p>';
    if (r === 'gate' && charge) h += row(c('lib'), seg('lib', CHOICES.lib.map(v => [v, t('sk.lib.' + v)]), F.lib));
    if (r === 'block' && !Rn.rungs.block.passed) h += tierRows() + row(c('adder'), seg('adder', CHOICES.adder.map(v => [v, t('sk.adder.' + v)]), F.adder)) + row(c('vote'), seg('vote', CHOICES.vote.map(v => [v, t('sk.vote.' + v)]), F.vote)) + row(c('regs'), seg('regs', CHOICES.regs.map(v => [v, String(v)]), F.regs));
    if (r === 'block' && Rn.rungs.block.passed) h += '<p class="quiet">' + esc(t('sk.ctl.passed')) + '</p>';
    if (r === 'chip' && A.CARRY.told[S.g.told].stages && !Rn.rungs.chip.passed) h += row(c('stages'), seg('stages', CHOICES.stages.map(v => [v, t('sk.stages.' + v)]), F.stages));
    /* how the chip is fed (#748): from the front as today, or from the back (the innovation bspdn, #696, a fine setting the
       carry already reads); its catch is said under the choice, and what moved most names it with its evidence */
    if (r === 'chip' && !Rn.rungs.chip.passed) h += row(c('power'), seg('power', CHOICES.power.map(v => [v, t('sk.power.' + v), t('sk.power.' + v + '.d')]), F.power)) + '<p class="small muted sk-catch">' + esc(t('sk.power.catch.' + F.power)) + '</p>';
    if (r === 'machine') h += row(c('units'), seg('ui', CHOICES.ui.map(k => [k, t('sk.unit.' + S.g.shape, { n: fmtNum(A.CARRY.shape[S.g.shape].units[k]) })]), F.ui)) + memRows() + guessRows(P.guessNow, phone());
    if (r === 'mind') h += row(c('aim'), seg('aim', NEEDS.map(n => [n, need(n)]), S.aim, NEEDS.filter(n => !A.potentialOf(S.g, n)))) + formatRows();
    return h + stonesRow(r) + doneBtn();
  }
  /* a face's controls: its steps (the studio's or the line's), with what the step does to your design; the design
     choices the studio makes there; and, as made, the line's care */
  function faceCtl(r) {
    const f = FX.faceAt(R(), r, face), F = S.F, charge = S.g.carrier === 'charge', c = k => t('sk.ctl.' + k); let h = '';
    if (f.none || f.fork) return '<p class="quiet">' + esc(f.none ? t('sk.face.why.' + f.none) : t('sk.face.fork')) + '</p>';
    const k = stepAt(r);
    if (f.steps.length > 1) h += row(t('sk.face.steps.' + face), seg('fstep', f.steps.map((x, j) => [j, FX.stepName(x)]), k));
    h += '<p class="quiet sk-stepd">' + esc((f.steps.length > 1 ? '' : FX.stepName(f.steps[k]) + ': ') + FX.stepWhat(f.steps[k])) + '</p>';
    if (face === 'design') {
      if (r === 'switch' && charge) { const ok = SW.shapesFor(Y.D.M); h += row(c('shape'), seg('shape', SW.SHAPES.map(s => [s.id, t('sw.shape.' + s.id)]), Y.D.spec.shape, SW.SHAPES.map(s => s.id).filter(x => !ok.includes(x)))); }
      if (r === 'gate' && charge) h += row(c('lib'), seg('lib', CHOICES.lib.map(v => [v, t('sk.lib.' + v)]), F.lib));
      if (r === 'block' && !R().rungs.block.passed) h += row(c('adder'), seg('adder', CHOICES.adder.map(v => [v, t('sk.adder.' + v)]), F.adder));
      if (r === 'chip' && f.steps[k] === 'arrange') h += ARRANGE.map(geneRow).join('');
    } else if (charge || r === 'chip' || r === 'block') h += row(t('sk.face.care'), seg('care', CHOICES.care.map(v => [v, t('sk.care.' + v)]), F.care));
    if (face === 'make' && r === 'block' && !R().rungs.block.passed) h += tierRows();
    if (face === 'make' && r === 'gate' && charge) h += printRows();
    return h;
  }
  /* how the gate's finest layers are printed and what catches the light (#824): two dials let go at the gate as made,
     where the four print entries show (src/data/inventions.js), each with its catch under it, its numbers worked out by
     the engine for your die (src/engines/litho.js routeOf, gainOf, sweetOf), never typed. The carry runs the line at the
     route's pace and price (src/engines/path.js lineOf, testAt), so the cost of a billion transistors follows */
  function printRows() {
    const F = S.F, c = k => t('sk.ctl.' + k), K = R().rungs.chip, area = K && K.more && K.more.die ? K.more.die.area : 0, care = R().fab.care;
    const rt = routeOf(F.print, area), pc = x => fmtNum(Math.round(Math.abs(x - 1) * 100)) + '%', g = gainOf(F.resist);
    const rc = t('sk.print.catch.' + F.print, { hp: rt.hp, masks: rt.masks, steps: fmtNum(rt.steps), days: fmtNum(Math.round(rt.days)), pace: pc(rt.pace), spread: pc(rt.spread) }) + (rt.stitched ? ' ' + t('sk.print.stitched') : '');
    const rs = t('sk.resist.catch.' + F.resist, { gain: fmtNum(g), spread: pc(1 / Math.sqrt(g)), sweet: fmtNum(Math.round(sweetOf(F.resist))), was: fmtNum(Math.round(sweetOf(RESIST0))), dose: fmtNum(CARE.dose[care] || CARE.dose[1]) });
    return row(c('print'), seg('print', CHOICES.print.map(v => [v, t('sk.print.' + v), t('sk.print.' + v + '.d')]), F.print)) + '<p class="small muted sk-catch">' + esc(rc) + '</p>' +
      row(c('resist'), seg('resist', CHOICES.resist.map(v => [v, t('sk.resist.' + v), t('sk.resist.' + v + '.d')]), F.resist)) + '<p class="small muted sk-catch">' + esc(rs) + '</p>' + doseRows();
  }
  /* the print's dose (#885), set apart from the care so a resist can be printed at its own sweet spot (src/data/path.js
     CHOICES.dose; the care's own first). Its catch says where the dose stands against the resist's sweet spot (litho.js
     sweetOf), and against today's line, as ratios: the dies its specks kill on your die (the chip engine's, through the
     Test station's dieAt), the copies' spread and the line's pace (the Print station's); none typed */
  function doseRows() {
    const F = S.F, c = k => t('sk.ctl.' + k), Rn = R(), L = Rn.fab, sweet = sweetOf(F.resist), d = L.dose, K = Rn.rungs.chip && Rn.rungs.chip.hands;
    const opts = [['', t('sk.dose.care', { v: fmtNum(CARE.dose[L.care]) }), t('sk.dose.care.d')]].concat(CHOICES.dose.map(v => [v, fmtNum(v)]));
    const y0 = K && K.area > 0 ? dieAt(K.area, X0.fab.defects, X0.fab.pace).yield : 1, lost = K && y0 < 1 ? (1 - K.yield) / (1 - y0) : null;
    const where = Math.abs(d - sweet) <= 0.05 * sweet ? 'at' : d < sweet ? 'under' : 'over';
    const say = t('sk.dose.catch.' + where, { dose: fmtNum(d), sweet: fmtNum(Math.round(sweet)) }) + (lost != null ? ' ' + t('sk.dose.vs', { lost: two(lost), spread: two(L.spread), pace: two(L.pace) }) : '');
    return row(c('dose'), seg('dose', opts, F.dose == null ? '' : F.dose)) + '<p class="small muted sk-catch sk-dosesay">' + esc(say) + '</p>';
  }
  /* the ripple (#694, plan #691): an innovation applied is a dial let go on the rung it enters. The block's memory may be
     built as a tier of its own matter on the logic (#692: tier, route, judged by src/engines/tiers.js tierOf): any matter
     the switch engine knows, dropped where you like, built in place or bonded on; the engine judges, and a tier it refuses
     is said on the face and in what moved most (src/v2/stack/diffs.js). Letting go is the same setFine as every dial, so
     the carry rises from the block (the wave, off when still) and what moved most names its ripple */
  /* the memory device the tier holds (#1165, the block's fine setting cell, judged by src/engines/tiers.js deviceOf): one
     row while a tier is on, and the device drawn against its three judges (src/v2/stack/device.js; a phone, one line) */
  function tierRows() {
    const F = S.F, c = k => t('sk.ctl.' + k);
    return row(c('route'), seg('route', CHOICES.route.map(v => [v, t('sk.route.' + v), t('sk.route.' + v + '.d')]), F.route)) +
      row(c('tier'), seg('tier', [['none', t('sk.tier.none'), t('sk.tier.none.d')]].concat(SW.MATERIALS.map(m => [m.id, t('sw.mat.' + m.id)])), F.tier)) +
      (F.tier !== 'none' ? row(c('cell'), seg('cell', CHOICES.cell.map(v => [v, t('sk.cell.' + v), t('sk.cell.' + v + '.d')]), F.cell)) + deviceHtml(F.cell, F.route, phone()) : '');
  }
  /* the memory beside the chip (#1164, the machine's fine setting mem): today's HBM, sums inside the memory (hbm-pim, on
     its measured side) or memory bonded on the accelerator (zhbm, a claim, never counted here); its catch under it, or,
     while the memory already sits on the logic (a tier made on it, or computing near or in it), why it is refused */
  function memRows() {
    const F = S.F, M = R().rungs.machine, m = M && M.more && M.more.mem;
    return row(t('sk.ctl.mem'), seg('mem', CHOICES.mem.map(v => [v, t('sk.mem.' + v), t('sk.mem.' + v + '.d')]), F.mem)) +
      (m && m.refused ? '<p class="warn sk-catch sk-memsay">' + esc(t('sk.mem.refused')) + '</p>' : '<p class="small muted sk-catch sk-memsay">' + esc(t('sk.mem.catch.' + F.mem)) + '</p>');
  }
  function stonesRow(r) {
    /* the rung's stepping stones: every challenge on it, the won ones inked, each a way to play it */
    let h = ''; const st = stonesOf(r); if (st.length) h += '<div class="sk-row sk-stones"><span class="sk-lbl">' + esc(t('sk.ctl.stones', { n: st.filter(x => x.won).length, of: st.length })) + '</span>' + st.map(x => '<a href="' + esc(x.href) + '" class="' + (x.won ? 'won' : '') + '"' + (x.won ? ' aria-label="' + esc(t('sk.stone.won', { title: x.title })) + '"' : '') + '>' + esc(x.title) + '</a>').join('') + '</div>';
    return h;
  }
  const stonesOf = r => (opts.stones ? opts.stones(r) : []), wonOn = r => stonesOf(r).filter(x => x.won).length;
  const doneBtn = () => '<button type="button" class="btn sk-done" data-out="1">' + esc(t('sk.ctl.done')) + '</button>';
  let popKey = null;
  const pop = () => { if (!popKey) return false; popKey = null; $('.sk-pop').hidden = true; return true; };
  /* the agents' forks (#823): the engine's own, then the forks the ledger keeps at the recipe your attempt stands at, each
     with who proposed it and how AI was used (src/v2/stack/grow.js ledgerForks); extra: settled entries added to the
     ledger's, for the smoke test's fixture */
  function askAgents(extra) { proposals = A.agentForks(S.A).concat(GR.ledgerForks((opts.entries ? opts.entries() : []).concat(Array.isArray(extra) ? extra : []), S.A)); ui(); }
  function closeAll() { pop(); proposals = null; portOn = false; purposeOn = false; }
  function openPop(k, anchor) {
    if (popKey === k) { pop(); return; }
    popKey = k; const el = $('.sk-pop'), yr = S.A.year; let h = '';
    if (k === 'aim') { const sc = A.scoreOf(S.A); h = NEEDS.map(n => { const s = sc[n], cant = !s.can, ms = A.missesOf(S.g, n)[0]; return '<button type="button" data-opt="' + n + '" aria-pressed="' + (n === S.aim) + '"' + (cant ? ' disabled' : '') + '><b>' + esc(need(n)) + '</b><span>' + esc(cant ? t('sk.field.cant', { what: ms ? t('ar.cant.' + ms) : '' }) : A.novelty(S.g) ? t('sk.field.now', { x: times(s.now) }) + ' · ' + t('sk.field.could', { x: times(s.could) }) : t('sk.race.level')) + '</span></button>'; }).join(''); }
    else h = (yr ? '<p>' + esc(t('ar.ag.lost', { dirs: dirList(A.LINK[k]) })) + '</p>' : '') + A.OPTIONS[k].map(o => { const g2 = Object.assign({}, S.g, { [k]: o }), kn = A.knownOf(g2), d = A.novelty(g2), fx = fxOf(k, o);
      return '<button type="button" data-opt="' + o + '" aria-pressed="' + (S.g[k] === o) + '"><b>' + esc(optName(k, o)) + '</b><span>' + esc(optSub(k, o)) + '</span>' + (fx ? '<span class="fx">' + esc(fx) + '</span>' : '') + '<em>' + esc(!d ? t('sk.recipe.today') : kn ? t('ar.known.' + kn.id) + ', ' + t('ar.st.' + kn.status) : t('sk.recipe.newOne')) + '</em></button>'; }).join('') + proposedHtml(GENOME, k);
    el.innerHTML = h; el.hidden = false; el.dataset.for = k; el.setAttribute('aria-label', geneWord(k));
    const rb = root.getBoundingClientRect(), b = anchor.getBoundingClientRect(), w = Math.min(340, vw - 24); el.style.width = w + 'px'; el.style.left = clamp(b.left - rb.left, 12, vw - w - 12) + 'px';
    const hh = el.offsetHeight, bt = b.top - rb.top, bb = b.bottom - rb.top; el.style.top = clamp(bb + 8 + hh > vh - 12 ? bt - hh - 8 : bb + 8, 12, Math.max(12, vh - hh - 12)) + 'px';
    const first = el.querySelector('[aria-pressed=true]') || el.querySelector('button'); if (first) first.focus({ preventScroll: true });
  }
  /* the DOM mirror of the canvas: every rung (with what it hands up), every gene and the need, and the plots of the field,
     one at a time under the arrows; hidden until focused, read by a screen reader */
  let plotCur = null;
  function mirror(sh) {
    const el = $('.sk-sr'), Y0 = (sh || { Y }).Y, V0 = Y0.V, cur = plotCur || { n: aimN(), ri: mineRi() }, use = face === 'use' || view.level === 'field';
    const wayAt = r => (use || V0.dead < RUNGS.indexOf(r) ? V0.way[r] || '' : t('sk.face.' + face) + ', ' + FX.wayOf(Y0.R, r, face, stepAt(r))), figAt = r => (use ? V0.fig[r] || [] : FX.figsOf(Y0.R, r, face, stepAt(r)));
    const rungs = RUNGS.map((r, i) => ({ i, r })).reverse().map(({ i, r }) => '<button type="button" data-rung="' + i + '"' + (view.level === 'rung' && view.i === i ? ' aria-current="true"' : '') + ' aria-label="' + esc(rungName(r) + ': ' + wayAt(r) + '. ' + figAt(r).map(f => f[0] + ' ' + f[1] + (f.today ? ' (' + todayOf(f) + ')' : '')).join(', ') + '. ' + t('sk.ctl.stones', { n: wonOn(r), of: stonesOf(r).length })) + '">' + esc(t('sk.tag.open', { rung: rungName(r) })) + '</button>').join('');
    const genes = [...A.GENES, 'aim'].map(k => '<button type="button" data-pop="' + k + '" aria-haspopup="true">' + esc(geneWord(k) + ': ' + (k === 'aim' ? need(S.aim) : optName(k, S.g[k]))) + '</button>').join('');
    const html = rungs + genes + '<button type="button" class="sk-plot" data-plot="1" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Enter" aria-label="' + esc(t('sk.aria.plot', { need: need(NEEDS[cur.n]), recipe: recipeName(RECIPES[cur.ri].g), away: awayWords(RECIPES[cur.ri].d), what: plotLine(cur) })) + '">' + esc(t('sk.aria.plots')) + '</button>';
    if (el.dataset.html !== html) { const act = document.activeElement, sel = act && el.contains(act) ? (act.dataset.rung != null ? '[data-rung="' + act.dataset.rung + '"]' : act.dataset.pop ? '[data-pop="' + act.dataset.pop + '"]' : act.dataset.plot ? '[data-plot]' : null) : null;
      el.innerHTML = html; el.dataset.html = html; if (sel) { const b = el.querySelector(sel); if (b) b.focus({ preventScroll: true }); } }
  }
  /* the plots under the arrows: across the needs, up and down the rows of a niche, Enter opens it */
  function movePlot(key) {
    const cur = plotCur || { n: view.n, ri: view.r }, r = RECIPES[cur.ri], d = r.d;
    let n = cur.n, ri = cur.ri;
    if (key === 'ArrowLeft' || key === 'ArrowRight') { const step = key === 'ArrowRight' ? 1 : -1, slot = r.slot, list = BLOCK[d]; const nx = slot + step; if (nx >= 0 && nx < list.length && Math.floor(nx / NX) === Math.floor(slot / NX)) ri = list[nx]; else n = clamp(n + step, 0, 5); }
    else { const step = key === 'ArrowUp' ? 1 : -1, slot = r.slot, list = BLOCK[d], nr = slot + step * NX; if (d > 0 && nr >= 0 && nr < list.length) ri = list[nr]; else { const d2 = clamp(d + step, 0, 4); if (d2 !== d) ri = BLOCK[d2][Math.min(BLOCK[d2].length - 1, d2 ? (slot % NX) + (step > 0 ? 0 : (Math.ceil(BLOCK[d2].length / NX) - 1) * NX) : 0)]; } }
    plotCur = { n, ri }; hover = plotCur;
    if (view.level === 'field') { const rc = plotRect(n, ri), a = proj(rc.x + PW / 2, rc.y + PD / 2), c = chrome(); if (a[0] < 30 || a[0] > vw - 30 || a[1] < c.top + 20 || a[1] > vh - c.bot - 10) { cam.x = rc.x + PW / 2; cam.y = rc.y + PD / 2; clampCam(); } }
    dirty = true; ui();
  }
  /* ---------- the map of the future (#867, src/v2/stack/map.js): the field's picture at its stop, every architecture by
     the rungs it keeps and when its structure is set; the sheet of every recipe stays under it and comes back as the camera
     goes in (to a niche, or while a purpose is proposed, its column standing on the sheet) ---------- */
  const MAPX = createMap($('.sk-map'), { open: openPoint, inward: () => { if (!anim) goNear(aimN(), mineRi()); } });
  const mapOn = () => view.level === 'field' && railAt() === 'field' && !purposeOn;
  /* a point tapped: its recipe's stack, in the need you aim at if it can serve it, else the one it serves best */
  function openPoint(key) { const ri = RIDX.get(key); if (ri == null || anim) return; const g = RECIPES[ri].g, b = ri === mineRi() || A.potentialOf(g, S.aim) > 0 ? aimN() : bestNeed(g); goStack(b < 0 ? aimN() : b, ri); }
  function drawMap() { const el = $('.sk-map'), c = chrome(), h = Math.max(160, vh - c.top - c.bot); el.style.top = c.top + 'px'; el.style.height = h + 'px'; MAPX.draw(POP, mineAtt(), el.clientWidth, h, phone()); }
  function ui() {
    const nov = A.novelty(S.g), today = !nov, broken = !!R().broken, lvl = view.level, sh = lvl !== 'field' ? shown() : null, mine = !sh || sh.mine;
    root.dataset.level = lvl; root.dataset.face = face; $('.sk-snd').hidden = lvl === 'field'; root.classList.toggle('sketch', !mine);
    $$('.sk-faces button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.face === face)));
    const rl = railAt(); lastRl = rl;
    { const mo = on && vw > 0 && mapOn(); root.classList.toggle('mapon', mo); if (mo) drawMap(); }   /* drawn only once shown on the field, never before the view has its size */
    $$('.sk-rail button').forEach(b => { const o = b.dataset.go === rl; b.classList.toggle('on', o); b.setAttribute('aria-current', o ? 'true' : 'false'); if (b.dataset.go === 'stack') b.textContent = mine ? t('sk.rail.stack') : t('sk.rail.other'); });
    $('.sk-pin').style.left = { field: '16.6%', niche: '50%', stack: '83.3%' }[rl];
    { const rs = $('.sk-railsel'); if (rs.value !== rl) rs.value = rl; const o = rs.querySelector('[value="stack"]'), w = mine ? t('sk.rail.stack') : t('sk.rail.other'); if (o.textContent !== w) o.textContent = w; }
    /* the dock: time */
    const mat = A.maturityOf(S.A), sug = nov && !broken ? A.suggest(S.A, 'archniche').dirs : [];
    $('.sk-yr').textContent = today ? t('sk.dock.today') : broken ? t('sk.dock.broken') : t('sk.dock.year', { y: S.A.year });
    $('.sk-ppl').textContent = today ? t('sk.dock.todaySub') : t('sk.dock.people', { p: fmtNum(Math.round(S.A.people)), n: fmtNum(Math.round(S.A.people * A.ATTEMPTS)) });
    $('.sk-again').hidden = !(S.A.year > 0 && nov);
    $$('.sk-dirs button').forEach(b => { const d = b.dataset.dir, m = d === 'people' ? clamp(Math.log10(S.A.people / 4) / 3, 0.02, 1) : clamp(Math.sqrt(mat[d]), 0.02, 1);
      b.disabled = today || broken; b.setAttribute('aria-pressed', String(S.focus.includes(d))); b.classList.toggle('sug', sug.includes(d)); b.title = sug.includes(d) ? t('sk.dock.suggested') : t('ar.dir.' + d + '.d', { n: fmtNum(Math.round(S.A.people * A.ATTEMPTS)) });
      b.querySelector('i').style.width = (today ? 100 : m * 100) + '%'; b.querySelector('.v').textContent = d === 'people' ? fmtNum(Math.round(S.A.people)) : today ? '100%' : pct(mat[d]); });
    $('.sk-grow1').disabled = $('.sk-grow5').disabled = $('.sk-ask').disabled = today || broken;
    /* the forks beside the stack */
    if (sh) $$('.sk-gene').forEach(el => { const k = el.dataset.gene, b = el.querySelector('button'); b.textContent = k === 'aim' ? need(sh.need) : optName(k, sh.g[k]); b.disabled = !sh.mine; b.classList.toggle('forked', k !== 'aim' && sh.g[k] !== A.TODAY[k]); });
    /* the opened rung's controls */
    const ctl = CTL, key = lvl === 'rung' && mine ? face + stepAt(RUNGS[view.i]) + view.i + '|' + JSON.stringify(S.F) + mineKey() + S.aim : '';
    if (ctl.dataset.key !== key) { const act = document.activeElement, sel = act && ctl.contains(act) && act.dataset.k ? '[data-k="' + act.dataset.k + '"][data-v="' + act.dataset.v + '"]' : null, slide = act && act.id === 'sk-volt';
      if (!(slide && key)) { ctl.innerHTML = key ? ctlHTML(view.i) : ''; if (sel) { const b = ctl.querySelector(sel); if (b) b.focus({ preventScroll: true }); } } else ctl.querySelector('.sk-vout').textContent = S.F.V.toFixed(2) + ' V';
      ctl.dataset.key = key; ctl.hidden = !key; ctl.setAttribute('aria-label', key ? rungName(RUNGS[view.i]) : ''); }
    /* another recipe's sketch */
    const sketch = $('.sk-card');
    /* a recipe someone has built opens every landmark on it, each with its status, figure, evidence and source (#495) */
    if (sh && !sh.mine) { const L = A.landmarksOf(sh.g), a = sh.att, k = sh.key + '|' + (factOf(L.length && L[0].fact) ? 1 : 0) + phone();
      if (sketch.dataset.k !== k) { const h0 = sketch.hidden ? 0 : sketch.offsetHeight; sketch.dataset.k = k; sketch.innerHTML = (L.length && A.novelty(sh.g) ? landmarksHtml(L, phone()) + '<span>' + esc(t('sk.plot.sketch')) + '</span>' : '<span>' + esc(L.length ? t('sk.plot.built', { name: t('ar.known.' + L[0].id), status: t('ar.st.' + L[0].status) }) + ' ' + t('sk.plot.sketch') : a && a.by === 'ledger' ? plotCard(a) : t('sk.plot.sketch')) + '</span>') + '<button type="button" class="btn primary sk-take">' + esc(t('sk.plot.take')) + '</button><button type="button" class="btn sk-tomine">' + esc(t('sk.plot.mine')) + '</button>';
        /* a card taller or shorter than before: the camera frames the stack in the room it leaves */
        sketch.hidden = false; if (Math.abs(sketch.offsetHeight - h0) > 12) requestAnimationFrame(() => { measure(); if (anim) { if (view.level === 'stack') anim.to = poseStack(view.n, view.r); } else if (view.level === 'stack') fly(poseStack(view.n, view.r), 400); }); }
      sketch.hidden = false; } else { sketch.hidden = true; sketch.dataset.k = ''; }
    /* the questions that bite here, by their short names: at most three while you look (on a rung opened, its own), every
       one of the level with Ask open, none in Do; one opened alone, in the card. Only as used: the marks stand on the
       parts of the as-used pictures (#456) */
    const md = mode(), at = keyOf();
    marks = !sh || !sh.mine || md === 'do' || face !== 'use' ? [] : stackMarks(QB, md === 'ask' ? 6 : 3, lvl === 'rung' ? [RUNGS[view.i]] : null);
    const held = m => !!lens && ((lens.rung === m.rung && lens.id === m.id) || (!!lens.pair && lens.pair === m.id));
    const mk2 = $('.sk-marks'), mkey = marks.map(m => m.rung + m.id).join() + '|' + (lens ? lens.rung + lens.id + (lens.pair || '') : '');
    if (mk2.dataset.k !== mkey) { mk2.dataset.k = mkey; mk2.innerHTML = marks.map((m, k) => '<button type="button" data-mark="' + k + '" aria-pressed="' + held(m) + '" class="' + (lens && !held(m) ? 'dim' : '') + '" aria-label="' + esc(t('frame.mark.aria', { q: t('frame.q.' + m.id) })) + '"><i></i><span>' + esc(t('frame.q.' + m.id)) + '</span></button>').join(''); }
    /* the agents' forks: they propose, you decide */
    const cs = $('.sk-cards');
    if (purposeOn && !proposals) { const k = 'purpose|' + PSLIP; if (cs.dataset.k !== k) { cs.dataset.k = k; cs.innerHTML = PU.cardHtml(PFORM, opts.purposeCtx ? opts.purposeCtx() : {}, opts.signHtml ? opts.signHtml() : '', PSLIP); } }
    else if (portOn && !proposals) { cs.dataset.k = ''; cs.innerHTML = portCard(POP); }
    else if (proposals) (cs.dataset.k = '', cs.innerHTML = proposals.length ? '<p>' + esc(t('ar.ag.how')) + ' <button type="button" class="lnk" data-fork="x">' + esc(t('sk.agent.dismiss')) + '</button></p><div class="sk-hand">' + proposals.map((p, k) => '<div class="sk-prop' + (p.ledger ? ' led' : '') + '"' + (p.ledger ? ' data-led="' + esc(p.ledger.id) + '"' : '') + '><span class="k">' + esc(p.ledger ? t('sk.agent.from', { who: p.ledger.by }) : t('sk.agent.proposes')) + '</span>' + (p.ledger ? '<span class="ai">' + esc(p.ledger.ai ? t('sk.agent.ai', { ai: p.ledger.ai }) : t('sk.agent.byHand')) + '</span>' : '') + '<b>' + esc(optName(p.gene, p.option)) + '</b><span>' + esc(t('ar.gene.' + p.gene).toLowerCase()) + '</span><span class="n">' + esc(t('ar.ag.could', { n: p.could })) + '</span><span class="' + (p.lost.length ? 'lose' : '') + '">' + esc(p.lost.length ? t('ar.ag.lost', { dirs: dirList(p.lost) }) : t('ar.ag.keeps')) + '</span><button type="button" class="btn primary" data-fork="' + k + '">' + esc(t('ar.ag.take')) + '</button></div>').join('') + '</div>' : '<div class="sk-prop none"><span>' + esc(t('ar.ag.none')) + '</span><button type="button" class="btn" data-fork="x">' + esc(t('sk.agent.dismiss')) + '</button></div>');
    const cards = !!proposals || portOn || purposeOn; cs.hidden = !cards; root.classList.toggle('cards', cards); root.classList.toggle('proposing', purposeOn && !proposals);
    const si = $('.sk-since'), sx = SINCES[phone() ? 1 : 0]; si.hidden = lvl !== 'field' || cards; if (si.textContent !== sx) si.textContent = sx; if (!si.hidden) sinceH = si.getBoundingClientRect().height + 8;
    const ck = cards + '|' + purposeOn; if (ck !== lastCards) { lastCards = ck; const wasAll = lastRl === 'field'; requestAnimationFrame(() => { measure(); if (anim) return; if (view.level === 'stack') fly(poseStack(view.n, view.r), 450); else if (view.level === 'rung') fly(poseRung(view.n, view.r, view.i), 450); else if (wasAll) fly(poseField(), 450); }); }
    /* how true: the field is the architecture engine's idea drawn; a rung its own mark */
    const fb = $('.sk-fid'), fr = lvl === 'field' ? { f: 'idea', by: 'arch' } : lvl === 'rung' ? (face === 'use' ? sh.Y.V.fid[RUNGS[view.i]] : (fx => (fx.none || fx.fork ? null : FX.fidOf(sh.Y.R, RUNGS[view.i], face)))(FX.faceAt(sh.Y.R, RUNGS[view.i], face))) : null, fk = fr ? JSON.stringify(fr) : '';
    if (fb.dataset.k !== fk) { fb.dataset.k = fk; fb.innerHTML = !fr ? '' : fr.status === 'guess' ? statusMark('guess') : mark(fr); }
    /* the line at the foot says what just happened; what you are looking at is the card's caption */
    const was = rest; rest = restLine(rl === 'stack' ? sh : null); if (!saying) $('.sk-say').textContent = opts.card ? '' : rest;
    mirror(sh); address();
    dirty = true;
    if (card().level) { const k0 = card().key && card().key(); card().level(at); if (rest !== was && k0 === at && card().changed) card().changed(); }
  }
  /* where you are, for the card: the field, your stack, or one rung of it */
  const keyOf = () => (view.level === 'field' ? 'field' : view.level === 'rung' ? RUNGS[view.i] : 'stack');
  /* which stop of the rail the camera is at: during a flight it follows the camera, not where the flight is going */
  let lastRl = null, lastCards = false;
  function railAt() {
    const f = poseField().s;
    if (view.level !== 'field' && (!anim || cam.ex > 0.5)) return 'stack';
    if (view.level !== 'field') return cam.s > f * 1.45 ? 'niche' : 'field';
    return cam.s > f * 1.45 || (anim && anim.to.s > f * 1.45) ? 'niche' : 'field';
  }
  /* where the page's controls stand: on the picture, beside the part they are about */
  function place() {
    if (railAt() !== lastRl) ui();
    if (root.classList.contains('mapon')) drawMap();
    const lvl = view.level, ok = cam.ex > 0.97 && !anim && PL[NR - 1], ph = phone(), rc = plotRect(view.n, view.r);
    const G = $('.sk-genes'); G.classList.toggle('on', !!(ok && lvl === 'stack' && !ph && !ins().r)); if (ok && PL[1]) G.classList.toggle('tight', PL[0].y - PL[1].y < 64);   /* close plates: each gene's name beside its choice */
    if (ok && lvl === 'stack' && !ph) $$('.sk-gene').forEach(el => { const k = el.dataset.gene, [lo, hi] = k === 'aim' ? [NR - 1, NR - 1] : GENE_AT[k], y = (PL[lo].y + PL[hi].y - PL[hi].d * 0.7) / 2; el.style.top = y + 'px'; el.style.right = (vw - PL[lo].x + 26) + 'px'; el.style.maxWidth = Math.max(120, PL[lo].x - 44) + 'px'; });
    const M = $('.sk-marks'); M.classList.toggle('on', !!(ok && lvl !== 'field'));
    if (ok) $$('.sk-marks button').forEach(b => { const m = marks[+b.dataset.mark]; if (!m) return; const i = RUNGS.indexOf(m.rung), q = proj(rc.x + m.at[0] / 100, rc.y + m.at[1] / 100, PL[i].z); const rb = ph && RB[i]; if (rb && q[0] + 16 > rb[0] && q[0] - 16 < rb[2] && q[1] + 14 > rb[1] && q[1] - 14 < rb[3]) q[0] = rb[0] - 16;   /* a phone: a mark never covers its rung's readout (#603) */
      b.style.left = q[0] + 'px'; b.style.top = q[1] + 'px'; b.classList.toggle('left', q[0] > vw - ins().r - 190); b.hidden = q[1] < chrome().top - 8 || q[1] > vh - chrome().bot + 10 || q[0] > vw - ins().r - 12; });
    /* what moved most: each figure beside its rung (on a phone, over the plate's corner where its figure stands); a rung
       out of the picture holds its figure at the edge the rung lies beyond */
    const DB = $('.sk-diffs'), dv = !!(ok && lvl !== 'field' && DF.length); DB.classList.toggle('away', !dv);
    if (dv) { const ys = []; $$('.sk-diffs .sk-diff').forEach((el, k) => { const i = RUNGS.indexOf(el.dataset.rung), p = PL[i]; if (!p) return;
      const lo = chrome().top + 16, hi = vh - chrome().bot - 6; let x = ph ? p.x + p.w + p.skew - 2 : p.x + p.w + Math.max(p.skew, 0) + 8, y = ph ? p.y - p.d - 4 : p.y - p.d / 2;
      let off = y < lo ? 'up' : y > hi ? 'down' : '', at = false;
      /* the mind out of the picture: its beat stands where the spine leaves the screen, so its figure stands under the beat */
      if (off && el.dataset.rung === 'mind' && life.at && !ph) { x = life.at.x; y = life.at.y + 26; off = ''; at = true; }
      y = clamp(y, lo, hi); el.classList.toggle('at', at);
      /* the evidence hangs under the first figure (#694): the second keeps clear of it */
      const gap = !ph && k > 0 && DF[0] && (DF[0].ev || DF[0].refused) ? 40 + 19 * ((DF[0].ev || []).length + (DF[0].refused ? 1 : 0)) : 30;
      if (ys.length && Math.abs(y - ys[0]) < gap) { y = y < ys[0] ? ys[0] - 30 : ys[0] + gap; if (y < lo || y > hi) y = y < ys[0] ? ys[0] + gap : ys[0] - 30; }
      ys.push(y); x = Math.min(x, vw - ins().r - 8); el.style.left = x + 'px'; el.style.top = y + 'px'; el.classList.toggle('ph', ph); el.dataset.off = off; }); }
    VD.place({ R: R(), PL, FR, ph, vw, vh, ok, lvl, at: view.i, top: chrome().top, bot: chrome().bot, right: ins().r });
    CL.place({ ok, lvl, mine: onMine(), ph, vw, vh, top: chrome().top, bot: chrome().bot, right: ins().r, floor: PL[0] ? PL[0].y : 0 });
    /* the lab's ghost run: beside the rung its next link touches, right of that rung's readouts, or under them when the
       card's panel leaves no room (on a phone, in the plate's back corner at the right, over its readout and under the
       corner where what moved most stands); a rung out of the picture holds it at the edge it lies beyond, an arrow
       saying which way */
    { const GB = $('.sk-ghost'), gi = GH ? RUNGS.indexOf(GH.link.at.rung) : -1, gv = !!(ok && GH && lvl !== 'field' && onMine() && PL[gi]);
      const gk = GH ? GH.link.id + JSON.stringify(GH.changes) : null;
      if (GH && gk !== ghKey) { ghKey = gk; GB.hidden = false; GB.innerHTML = GH.changes.map(ghostDial).join('');
        GB.setAttribute('aria-label', t('sk.ghost.aria', { what: GH.changes.map(c => ghostCtl(c) + ' ' + ghostWord(c)).join(' · '), rung: rungName(GH.link.at.rung).toLowerCase() })); }
      let gaway = !gv;
      if (gv) { const p = PL[gi], lo = chrome().top + 16, hi = vh - chrome().bot - 6, w = GB.offsetWidth, h = GB.offsetHeight;
        let x = ph ? p.x + p.w + p.skew - 8 : (FR[gi] || p.x + p.w + Math.max(p.skew, 0) + 140) + 16, y = ph ? p.y - p.d + 4 : p.y - p.d / 2, off = '';
        /* no room right of the readouts (the card's side panel): under them */
        if (!ph && x + w > vw - ins().r - 10) { if (FL[gi]) { x = FL[gi][0]; y = FL[gi][1] + h / 2; } x = Math.min(x, vw - ins().r - w - 10); }
        const top = lo + (ph ? 0 : h / 2), bot = hi - (ph ? h : h / 2);
        if (y < top) { off = 'up'; y = top; } else if (y > bot) { off = 'down'; y = bot; }
        GB.style.left = x + 'px'; GB.style.top = y + 'px'; GB.dataset.off = off; GB.classList.toggle('ph', ph);
        /* with a rung open, a link about a rung out of the picture waits until you are back on your stack whole */
        if (off && lvl === 'rung') gaway = true; }
      GB.classList.toggle('away', gaway); }
    /* a fork held: the line's handle over the top plate, for the hand and the keyboard */
    const SPL = $('.sk-split'), sp = ok && PS && PS.shape === 'fork' && lvl !== 'field' && PL[NR - 1];
    SPL.hidden = !sp; if (sp) { const p = PL[NR - 1]; SPL.style.left = (p.x + p.w * split + p.skew) + 'px'; SPL.style.top = (p.y - p.d - 16) + 'px'; SPL.setAttribute('aria-valuenow', String(Math.round(split * 100))); SPL.setAttribute('aria-label', t('sk.pair.lineAria')); }
    /* the model horizon's words, tapped for what lies below and above it; the beat's, for what its pace means */
    const HB = $('.sk-horiz'), hz = !!(ok && HZ && lvl !== 'field'); HB.hidden = !hz; if (hz) { HB.style.left = (ph || HZ.wide ? HZ.x + 2 : HZ.x1 + 4) + 'px'; HB.style.top = HZ.y + 'px'; }
    const BB = $('.sk-beat'), bt = !!(ok && life.at && lvl !== 'field'); BB.hidden = !bt;
    if (bt) { const b = life.beat, w = b.wreck ? t('sk.beat.wreck', { p: pct(b.right) }) : t('sk.beat.tag', { p: pct(b.right) }); const head = life.at.where === 'head', sp = BB.querySelector('span'), w2 = head ? t('sk.beat.short', { p: pct(b.right) }) : w; if (sp.textContent !== w2) sp.textContent = w2; BB.setAttribute('aria-label', w); BB.classList.toggle('head', head);
      if (head) { const mc = BB.querySelector('canvas'), r2 = Math.min(2, devicePixelRatio || 1); if (mc.width !== 96 * r2) { mc.width = 96 * r2; mc.height = 20 * r2; } const g = mc.getContext('2d'); g.setTransform(r2, 0, 0, r2, 0, 0); g.clearRect(0, 0, 96, 20); trace(0, 0, 96, 20, 1, g); } BB.classList.toggle('bad', b.falters); BB.classList.toggle('end', !!life.at.end); BB.style.left = life.at.x + 'px'; BB.style.top = life.at.y + 'px';
      /* its words stand left of the trace; on a plate at the window's edge there is no room left of it, so they stand over it (#775) */
      if (life.at.end && life.at.x - BB.offsetWidth < 8) { BB.classList.remove('end'); BB.style.left = (life.at.x + 10) + 'px'; BB.style.top = (life.at.y - 28) + 'px'; }
      /* and it never stands over a word drawn on the plates (a readout, a rung's idea mark, a note): left of it, else under it */
      if (!head) { const w = BB.offsetWidth, h = BB.offsetHeight; let x = parseFloat(BB.style.left), y = parseFloat(BB.style.top); const ex = BB.classList.contains('end'), hit = () => PB.find(q => { const x0 = ex ? x - w : x; return x0 < q[2] + 4 && x0 + w > q[0] - 4 && y - h / 2 < q[3] + 3 && y + h / 2 > q[1] - 3; });
        for (let k = 0, q; k < 6 && (q = hit()); k++) { const x0 = ex ? x - w : x; if (q[0] - 8 - w >= 8 && x0 + w > q[0] - 4 && x0 < q[0]) x = ex ? q[0] - 8 : q[0] - 8 - w; else y = q[3] + h / 2 + 5; }
        BB.style.left = x + 'px'; BB.style.top = y + 'px'; } }
    const ctl = CTL; ctl.classList.toggle('on', !!(opts.card || (ok && lvl === 'rung')));
    if (opts.card) return;   /* the card holds the controls: its Do face (src/v2/stack/card.js) */
    if (ok && lvl === 'rung' && !ph && PL[view.i]) { const p = PL[view.i], w = Math.min(980, vw - 48); ctl.style.width = w + 'px'; ctl.style.left = clamp(p.x + p.w / 2 - w / 2, 16, vw - w - 16) + 'px'; const top = p.y + 26; ctl.style.top = top + 'px'; ctl.style.maxHeight = Math.max(160, vh - chrome().bot + 24 - top) + 'px'; }
    else if (ph) { ctl.style.width = ''; ctl.style.left = ''; ctl.style.top = ''; ctl.style.maxHeight = ''; }
  }

  /* ---------- hands: wheel, drag, pinch, tap, keys ---------- */
  const local = e => { const b = root.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  function plateAt(X, Y0) { for (let i = NR - 1; i >= 0; i--) { const p = PL[i]; if (!p) continue; const ly = (p.y - Y0) / p.d, lx = (X - p.x - p.skew * ly) / p.w; if (ly >= -0.08 && ly <= 1.02 && lx >= 0 && lx <= 1) return i; } return -1; }
  const live = h => (h && (POT[h.n][h.ri] > 0 || CEN.P[h.n][h.ri]) ? h : null);
  function clampCam() { cam.x = clamp(cam.x, SHEET.x0, SHEET.x1); cam.y = clamp(cam.y, SHEET.y0, SHEET.y1); }
  function zoomAt(X, Y0, f) {
    const lo = fitAll() * 0.85, hi = poseStack(view.n, view.r).s * 0.3, [wx, wy] = unproj(X, Y0), ns = clamp(cam.s * f, lo, hi);
    cam.s = ns; cam.x = wx - (X - vw / 2 - cam.ox) / ns; cam.y = wy + (Y0 - vh / 2 - cam.oy) / ns; clampCam(); dirty = true; ui();
    return ns >= hi * 0.999;
  }
  let wlock = 0;
  cv.addEventListener('wheel', e => {
    e.preventDefault(); if (anim) return; const now = performance.now(), inw = e.deltaY < 0, [X, Y0] = local(e);
    if (view.level === 'field') { const top = zoomAt(X, Y0, Math.exp(-e.deltaY * 0.0017)); if (top && inw && now > wlock) { const h = live(plotAt(...unproj(X, Y0))); if (h) { wlock = now + 900; goStack(h.n, h.ri); } } return; }
    if (now < wlock || Math.abs(e.deltaY) < 4) return; wlock = now + 900;
    if (!inw) goOut(); else if (view.level === 'stack') { const i = plateAt(X, Y0); if (i >= 0 && onMine()) goRung(i); }
  }, { passive: false });
  const ptr = new Map(); let drag = null, pinch = null;
  /* a fork held: the line across the plates, caught within a few pixels of it on any plate */
  const nearSplit = (X, Y0) => { if (!PS || PS.shape !== 'fork' || view.level === 'field') return false; for (const p of PL) { if (!p) continue; const ly = (p.y - Y0) / p.d; if (ly < -0.1 || ly > 1.1) continue; if (Math.abs(X - (p.x + p.w * split + p.skew * ly)) < 12) return true; } return false; };
  const splitAt = (X, Y0) => { let best = null; for (const p of PL) { if (!p) continue; const ly = clamp((p.y - Y0) / p.d, 0, 1); const u = (X - p.x - p.skew * ly) / p.w; if (!best || Math.abs(p.y - p.d / 2 - Y0) < best.d) best = { u, d: Math.abs(p.y - p.d / 2 - Y0) }; } if (best) setSplit(best.u); };
  cv.addEventListener('pointerdown', e => { const [X0, Y00] = local(e); if (nearSplit(X0, Y00)) { cv.setPointerCapture(e.pointerId); splitDrag = true; return; } });
  cv.addEventListener('pointerdown', e => { if (splitDrag) return; cv.setPointerCapture(e.pointerId); const [X, Y0] = local(e); ptr.set(e.pointerId, [X, Y0]); pop(); if (ptr.size === 1) drag = { x: X, y: Y0, cx: cam.x, cy: cam.y, moved: 0 }; else if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: cam.s }; drag = null; } });
  cv.addEventListener('pointermove', e => {
    const [X, Y0] = local(e);
    if (splitDrag) { splitAt(X, Y0); return; }
    if (e.pointerType === 'mouse' && !drag && nearSplit(X, Y0)) { cv.style.cursor = 'ew-resize'; return; }
    if (ptr.has(e.pointerId)) ptr.set(e.pointerId, [X, Y0]);
    if (pinch && ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = d / pinch.d; if (anim) return;
      if (view.level === 'field') { const top = zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, pinch.s * r / cam.s); if (top && r > 1.25) { const h = live(plotAt(...unproj((a[0] + b[0]) / 2, (a[1] + b[1]) / 2))); if (h) { pinch = null; goStack(h.n, h.ri); } } }
      else if (r < 0.75) { pinch = null; goOut(); } return; }
    if (drag) { const dx = X - drag.x, dy = Y0 - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx), Math.abs(dy)); if (view.level === 'field' && !anim && drag.moved > 4) { cam.x = drag.cx - dx / cam.s; cam.y = drag.cy + dy / cam.s; clampCam(); dirty = true; } return; }
    if (e.pointerType === 'mouse') { let h = null, hr = -1; if (view.level === 'field' && !anim) h = plotAt(...unproj(X, Y0)); else if (!anim) hr = plateAt(X, Y0);
      if ((h ? h.n + '/' + h.ri : '') !== (hover ? hover.n + '/' + hover.ri : '') || hr !== hoverRung) { hover = h; hoverRung = hr; dirty = true; } cv.style.cursor = (h && live(h)) || (hr >= 0 && hr !== view.i) ? 'pointer' : view.level === 'field' ? 'grab' : 'default'; }
  });
  const up = e => { if (splitDrag) { splitDrag = false; return; } const was = drag; ptr.delete(e.pointerId); if (ptr.size < 2) pinch = null; if (ptr.size === 0) drag = null; if (was && was.moved < 6 && e.type === 'pointerup') tap(...local(e)); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (hover || hoverRung >= 0) { hover = null; hoverRung = -1; dirty = true; } });
  function tap(X, Y0) {
    if (anim) return;
    if (view.level === 'field') { const h = live(plotAt(...unproj(X, Y0))); if (!h) return; if (PW * cam.s < 64) goNear(h.n, h.ri); else goStack(h.n, h.ri); return; }
    const i = plateAt(X, Y0); if (i >= 0) { if (i !== view.i) goRung(i); } else if (view.level === 'rung') goOut();
  }
  const onKey = e => {
    if (!on || e.defaultPrevented) return;
    if (e.target.closest && e.target.closest('.sk-plot') && /^(Arrow(Left|Right|Up|Down)|Enter| )$/.test(e.key)) { e.preventDefault(); if (e.key === 'Enter' || e.key === ' ') { const h = plotCur || { n: view.n, ri: view.r }; if (live(h)) goStack(h.n, h.ri); } else movePlot(e.key); return; }
    if (e.key === 'Escape') { if (goOut()) e.preventDefault(); return; }
    if (e.target.closest && e.target.closest('input,textarea,select,.sk-pop,.sk-ctl,.sk-dock,.dockwrap,.bar,.breakp')) return;
    if (e.key === '-' || e.key === '_') goOut(); else if (e.key === '+' || e.key === '=') { if (view.level === 'field') goStack(view.n, view.r); else if (view.level === 'stack') goRung(1); }
    else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && view.level !== 'field') { e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1); }
    /* ↑ at the mind, the top of your stack: the world pulled back, as the bar's Map does (#578, #616) */
    else if (e.key === 'ArrowUp' && view.level === 'rung' && view.i === NR - 1) { e.preventDefault(); location.hash = mapOf(location.hash); }
    else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && view.level !== 'field') { e.preventDefault(); goRung(clamp((view.i < 0 ? (e.key === 'ArrowUp' ? -1 : NR) : view.i) + (e.key === 'ArrowUp' ? 1 : -1), 0, NR - 1)); }
  };
  document.addEventListener('keydown', onKey);
  { const SPL = $('.sk-split');
    SPL.addEventListener('keydown', e => { const d = { ArrowLeft: -0.05, ArrowDown: -0.05, ArrowRight: 0.05, ArrowUp: 0.05, Home: -1, End: 1 }[e.key]; if (d == null) return; e.preventDefault(); setSplit(split + d); });
    SPL.addEventListener('pointerdown', e => { SPL.setPointerCapture(e.pointerId); splitDrag = true; e.preventDefault(); });
    SPL.addEventListener('pointermove', e => { if (splitDrag) splitAt(...local(e)); });
    const end = () => { splitDrag = false; }; SPL.addEventListener('pointerup', end); SPL.addEventListener('pointercancel', end); }
  root.addEventListener('click', e => {
    /* the family tree's nodes (SVG, not buttons): start again from that recipe; the kept attempt's slip */
    const nd = e.target.closest && e.target.closest('[data-sk-node]'); if (nd) { backTo(+nd.dataset.skNode); return; }
    if (e.target.closest && e.target.closest('.sk-kept') && opts.slipClick && opts.slipClick(e, redraw => { if (redraw) S.slip = null; save(); if (card().changed) card().changed(); })) return;
    if (purposeOn && e.target.closest('.sk-purpose')) {
      if (e.target.closest('[data-pclose]')) { purposeOn = false; ui(); return; }
      if (e.target.closest('[data-pkeep]')) { const r = opts.keepPurpose ? opts.keepPurpose(PU.fieldsOf(PFORM), $('.sk-purpose')) : null;
        if (r && r.ok) { PSLIP = r.slip; PU.clearForm(); PFORM = PU.blank(); recol(); say(t('sk.purpose.kept')); } else if (r) $('.sk-pv').textContent = r.why;
        ui(); return; }
      if (opts.slipClick && opts.slipClick(e, redraw => { if (redraw) { PSLIP = ''; recol(); } ui(); })) return;
      return;
    }
    const b = e.target.closest('button,a'); if (!b) { if (!e.target.closest('.sk-pop')) pop(); return; }
    const d = b.dataset;
    if (d.skfork) { const [gn, o] = d.skfork.split(':'); setForkOpt(gn, o); return; }
    if (d.skneed) { setNeedB(d.skneed); return; }
    if (b.hasAttribute('data-sk-keep')) { keepAttempt(b); return; }
    if (b.classList.contains('sk-horiz') && HZ) { const by = HZ.below && HZ.below.by ? t('fid.by.' + HZ.below.by) : t('fid.computed.t').toLowerCase(); say(t('fid.horizon.line', { below: rungName(RUNGS[HZ.k - 1]).toLowerCase(), above: rungName(RUNGS[HZ.k]).toLowerCase(), by })); return; }
    if (b.classList.contains('sk-ghost')) { takeGhost(); return; }
    if (b.classList.contains('sk-beat')) { const B = life.beat; say(t('sk.beat.why', { n: fmtNum(Math.round(B.aps)), p: pct(B.right), today: pct(BEAT0.right) })); return; }
    if (b.classList.contains('sk-snd')) { const o = heart.set(!heart.on()); b.setAttribute('aria-pressed', String(heart.on())); b.textContent = t(heart.on() ? 'sk.beat.soundOn' : 'sk.beat.sound'); if (heart.on()) say(t(o ? 'sk.beat.hear' : 'sk.beat.mute')); return; }
    if (d.face) setFace(d.face);
    else if (d.go) { if (d.go === 'field') goField(); else if (d.go === 'niche') goNear(view.level === 'field' ? aimN() : view.n, view.level === 'field' ? mineRi() : view.r); else goStack(aimN(), mineRi()); }
    else if (d.rung) { if (view.level === 'field') { goStack(aimN(), mineRi(), 600); } goRung(+d.rung); }
    else if (d.pop) openPop(d.pop, b);
    else if (d.opt) { const k = $('.sk-pop').dataset.for; pop(); if (k === 'aim') setAim(d.opt); else setGene(k, d.opt); }
    else if (d.k) { const k = d.k, v = d.v, b4 = R(); if (k === 'fstep') setStep(+v); else if (k.startsWith('g:')) setGene(k.slice(2), v); else if (k === 'aim') setAim(v); else setFine(k, k === 'dose' ? (v === '' ? null : +v) : ['vote', 'regs', 'stages', 'ui', 'bits', 'care'].includes(k) ? +v : v); if (k !== 'fstep' && R() !== b4) settle(b4); }
    else if (d.out) goOut();
    else if (d.dir) { const x = d.dir, i = S.focus.indexOf(x); if (i >= 0) S.focus.splice(i, 1); else { S.focus.push(x); if (S.focus.length > A.FOCUS_MAX) S.focus.shift(); } save(); ui(); }
    else if (d.mark) { const m = marks[+d.mark]; if (m && card().mark) card().mark(m); }
    else if (d.fork) { if (d.fork !== 'x') { const p = proposals[+d.fork]; proposals = null; if (!p.ledger || p.ledger.agent) byAgent.add(p.gene); setGene(p.gene, p.option); } else { proposals = null; ui(); } }
    else if (b.classList.contains('sk-grow1')) grow(1); else if (b.classList.contains('sk-grow5')) grow(5);
    else if (b.classList.contains('sk-ask')) askAgents();
    else if (b.classList.contains('sk-explore')) port();
    else if (b.classList.contains('sk-propose')) propose();
    else if (d.port) { portOn = false; ui(); }
    else if (b.classList.contains('sk-again')) restart();
    else if (b.classList.contains('sk-more')) { const o = root.classList.toggle('more'); b.setAttribute('aria-expanded', String(o)); measure(); if (view.level === 'stack' && !anim) fly(poseStack(view.n, view.r), 400); }
    else if (b.classList.contains('sk-reset')) resetAll();
    else if (b.classList.contains('sk-take')) takeOver(); else if (b.classList.contains('sk-tomine')) goStack(aimN(), mineRi());
  });
  root.addEventListener('change', e => { if (e.target.id === 'sk-volt' && dB4) { const b4 = dB4; dB4 = null; settle(b4); } });
  root.addEventListener('input', e => { if (e.target.id === 'sk-volt') { if (!dB4) dB4 = R(); setFine('V', +e.target.value); }
    if (e.target.classList && e.target.classList.contains('sk-splitr')) setSplit(+e.target.value / 100);
    /* a dial or a field of the purpose: checked by the engine as it moves, kept in this browser until kept as a draft */
    if (e.target.closest && e.target.closest('.sk-purpose')) { PU.readInput(PFORM, e.target); PU.saveForm(PFORM); const v = PU.verdict(PFORM, opts.purposeCtx ? opts.purposeCtx() : {}), pv = $('.sk-pv'), kb = $('[data-pkeep]');
      if (pv) { pv.textContent = v.words; pv.classList.toggle('ok', v.ok); } if (kb) kb.disabled = !v.ok; } });
  const GW = wireGuess(root, holdGuess, letGoGuess);
  root.addEventListener('focusin', e => { const b = e.target.closest && e.target.closest('.sk-sr [data-rung]'); hoverRung = b ? +b.dataset.rung : -1; if (e.target.closest && e.target.closest('.sk-plot')) { hover = plotCur || { n: view.n, ri: view.r }; } dirty = true; });
  root.addEventListener('focusout', e => { if (e.target.closest && e.target.closest('.sk-plot')) { hover = null; dirty = true; } });
  $('.sk-dock').addEventListener('pointerover', e => { const b = e.target.closest('[data-dir]'); hoverDir = b ? b.dataset.dir : null; dirty = true; });
  $('.sk-dock').addEventListener('pointerleave', () => { hoverDir = null; dirty = true; });
  const mq = matchMedia('(prefers-color-scheme: light)'); mq.addEventListener('change', setTheme);

  /* ---------- the loop ---------- */
  function measure() {
    /* where the card is (src/v2/stack/card.js): the dock stands on its sheet on a phone, right of its caption or left of its
       side panel on a desktop */
    const I = ins(), ph = vw < 760; footB = ph ? Math.min(I.b || 0, vh * 0.6) : 0; capH = ph ? 0 : I.capH || 0;
    root.style.setProperty('--sk-fl', (ph ? 8 : I.capW ? I.capW + 16 : 12) + 'px'); root.style.setProperty('--sk-fr', (ph ? 8 : I.r ? I.r + 16 : 12) + 'px'); root.style.setProperty('--sk-fb', (ph ? footB + 8 : 12) + 'px'); root.style.setProperty('--sk-hr', (ph || !I.r ? 0 : I.r + 16) + 'px');
    root.classList.toggle('skcard', !!opts.card); root.classList.toggle('skside', !ph && !!I.r);
    const cs = $('.sk-cards'), hd = $('.sk-head').getBoundingClientRect(), rb = root.getBoundingClientRect(); headH = Math.max(90, hd.bottom - rb.top); footH = Math.max($('.sk-dock').getBoundingClientRect().height, $('.sk-card').getBoundingClientRect().height) + (cs.hidden || (ph && view.level === 'field') ? 0 : cs.getBoundingClientRect().height + 8) + (vw < 760 ? 52 : 34); }
  /* the card changed its home or its size: the camera frames the stack in the room it leaves */
  let insKey = '';
  function reframe() {
    const I = ins(), k = [I.r, I.b, I.capW, I.capH].map(v => Math.round((v || 0) / 6)).join(); if (k === insKey || !on) return; insKey = k;
    measure(); if (view.level !== 'field') { const p = view.level === 'rung' ? poseRung(view.n, view.r, view.i) : poseStack(view.n, view.r); if (anim) anim.to = p; else fly(p, 420); }
    else if (railAt() === 'field') { const p = poseField(); if (anim) anim.to = p; else fly(p, 420); }   /* every attempt, framed above the card too */
    dirty = true;
  }
  function resize() {
    const r = root.getBoundingClientRect(); if (!r.width || !r.height) return;
    vw = r.width; vh = r.height; U = clamp(vw / 1750, 1, 1.4); measure(); dpr = Math.min(devicePixelRatio || 1, Math.sqrt(7e6 / (vw * vh)), 2.5);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    const p = view.level === 'field' ? null : view.level === 'rung' ? poseRung(view.n, view.r, view.i) : poseStack(view.n, view.r);
    if (p && !anim) { Object.assign(cam, { x: p.x, y: p.y, z: p.z, s: p.s, T: p.T, G: p.G, ex: p.ex, ox: p.ox, oy: p.oy }); trig(); } else if (!anim) { const f = poseField(); if (cam.s < f.s * 1.3) { Object.assign(cam, { x: f.x, y: f.y, s: f.s, ox: f.ox, oy: f.oy }); } trig(); }
    dirty = true;
  }
  let lastT = 0;
  function loop(now) {
    if (!on) { raf = 0; return; }
    stepAnim(now);
    const dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0.016; lastT = now;
    if (TURN.step(now, dt, still())) dirty = true;
    stepLife(now, dt);
    const amb = !still() && (cam.ex > 0.25 || pings.length || wave || now - grewAt < 1000);
    if (saying && now - sayT > 7000) { saying = false; const el = $('.sk-say'); el.textContent = opts.card ? '' : rest; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); }
    if (dirty || amb) { dirty = false; draw(now); place(); }
    raf = requestAnimationFrame(loop);
  }
  setTheme(); build(); recount(); QB = marksOf(R(), lensesAt); ghostNow();
  /* the landmarks' facts (#495): their evidence is drawn as each one's outline, weakest until they arrive */
  facts().then(() => { dirty = true; if (on) { const sk = $('.sk-card'); sk.dataset.k = ''; ui(); } });
  new ResizeObserver(() => { if (on) { resize(); ui(); } }).observe(root);
  let first = true;
  const setPose = p => { Object.assign(cam, { x: p.x, y: p.y, z: p.z, s: p.s, T: p.T, G: p.G, ex: p.ex, ox: p.ox, oy: p.oy }); trig(); };
  /* for the lab's own checks (scripts/smoke/stack.mjs) */
  /* the lens open in the card: its rung lit, the others dimmed; a lens that repaints the stack paints every plate (#449) */
  /* on the time lens, the machine's step shorter than the chip's: its chips share the work (#1129, shown only then, said once as the lens turns on) */
  const sharesWork = () => { const P = SL.paint(R(), 'time'); return !!(P.machine && P.chip && P.machine.s > 0 && P.machine.s < P.chip.s); };
  function setLens(l) { const kk = x => (x ? x.rung + x.id + (x.pair || '') : ''); if (kk(l) === kk(lens)) return; lens = l; PS = null; splitDrag = false; dirty = true; if (l && l.id === 'time' && !l.pair && sharesWork()) say(t('sk.card.timeMach')); ui(); }
  /* the fork's line, the fork's other option, the front's second need: each repaints, and the card says it again */
  function setSplit(v) { split = clamp(v, 0.05, 0.95); const r = $('.sk-splitr'); if (r && document.activeElement !== r) r.value = Math.round(split * 100); dirty = true; place(); }
  function setForkOpt(gene, o) { if (!A.OPTIONS[gene] || !A.OPTIONS[gene].includes(o)) return; forkAsk[gene] = o; PS = null; dirty = true; ui(); if (mode() === 'ask' && card().changed) card().changed(); }
  function setNeedB(n) { if (!NEEDS.includes(n)) return; needB = n; if (mode() === 'ask' && card().changed) card().changed(); }
  /* reached out and up from the dive (src/v2/glue/flat.js): the rung it left, read once; the card opens on Look there */
  let rose = false;
  /* your switch arriving as the stack opens (#611): the lab kept one since this stack last read the keeping (osl-stack's
     switch, or the switch it replaced), else a link's version names it on your recipe (or today's, before you grew one) */
  function arrive(VS, ver) {
    let k = null; try { k = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* nothing kept */ }
    const kept = k && k.F ? SW.specKey(switchOfFine(Object.assign({}, EXAMPLE, k.F))) : null, from = swFrom || (k && typeof k.swFrom === 'string' ? k.swFrom : null);
    /* the lab's keeping first (a way back to an older address does not undo a switch just kept), then the link's */
    if (kept && kept !== swKey()) takeSwitch(kept);
    else if (from && from !== swKey()) { const s = SW.specOf(from), F0 = Object.assign({}, S.F, { mat: s.mat, shape: s.shape, mech: s.mech, own: s.own }); takeSwitch(swKey(), carry(F0, S.g, S.aim)); }
    else if (VS.sw && (!ver || ver === mineKey()) && VS.sw !== swKey()) takeSwitch(VS.sw);
    swFrom = null;
  }
  const risen = () => { try { const r = sessionStorage.getItem('osl-stack-rise'); sessionStorage.removeItem('osl-stack-rise'); return r; } catch (e) { return null; } };
  /* the square carried in from the first page (#579, src/v2/holdisle.js carryIn): it lies over the page as the stack
     opens; once the camera has come to rest, it is told where your chip's plate is and settles onto it */
  function takeCarry(ov) { say(t('sk.carry.came')); let n = 0; const ci = RUNGS.indexOf('chip');
    const go = () => { const P = PL[ci]; if ((!P || anim) && n++ < 300) { requestAnimationFrame(go); return; } const b = root.getBoundingClientRect();
      ov.dispatchEvent(new CustomEvent('land', { detail: P ? { x: P.x + b.left, y: P.y + b.top, w: P.w, d: P.d, skew: P.skew } : null })); };
    requestAnimationFrame(go); }
  /* the question carried in (#616, ?q=: the question open on the first page as you held, or any link that holds one): its
     lens on, once, at the rung where it bites, its card's Ask open there. The rung opened if the question lives there;
     else, once the camera is at rest (and the square carried in has landed on your chip), the camera goes to the rung
     where it bites most. A question that lives at no rung of your stack stays in the address only */
  let qAsked = null;
  function askCarried(q, carried) {
    if (!q || q === qAsked || !onMine() || view.level === 'field') return; qAsked = q;
    const here = view.level === 'rung' ? RUNGS[view.i] : null, at = r => (QB[r] || []).find(x => x.id === q);
    let m = here && at(here);
    /* where it bites most: highest among the rung's own questions (so its card offers it), then by weight */
    const rank = x => (QB[x.rung] || []).indexOf(x);
    if (!m) for (const r of RUNGS) { const x = at(r); if (x && (!m || rank(x) < rank(m) || (rank(x) === rank(m) && x.w > m.w))) m = x; }
    if (!m) return;
    const i = RUNGS.indexOf(m.rung), t0 = performance.now();
    const go = () => { if (!on || qAsked !== q) return;
      if (anim || (carried && document.getElementById('hd-carry') && performance.now() - t0 < 4000)) { requestAnimationFrame(go); return; }
      if (view.level !== 'rung' || view.i !== i) { goRung(i); requestAnimationFrame(go); return; }
      const k = card().key ? card().key() : null;
      if (card().mark && k !== m.rung && performance.now() - t0 < 6000) { requestAnimationFrame(go); return; }
      if (card().mark && k === m.rung) { if (!(card().mode && card().mode() === 'ask' && lens && lens.id === q)) card().mark(m); }
      else setLens({ rung: m.rung, id: q }); };
    requestAnimationFrame(go);
  }
  /* hold means carry (#579, docs/SYSTEM.md §3): press and hold on your stack picks up your chip; it comes with the
     pointer, and dropped on a rung the camera goes there and asks what your chip would do at it */
  let held = null;
  cv.addEventListener('pointerdown', e => { if (view.level === 'field' || splitDrag || e.button) return; const [X, Y0] = local(e);
    held = { id: e.pointerId, x: X, y: Y0, x0: X, y0: Y0, on: false, tm: setTimeout(() => { if (!held || Math.hypot(held.x - held.x0, held.y - held.y0) > 6 || ptr.size > 1) return; held.on = true; drag = null; dirty = true; say(t('sk.carry.pick')); }, 450) }; });
  cv.addEventListener('pointermove', e => { if (!held || held.id !== e.pointerId) return; [held.x, held.y] = local(e); if (held.on) { const r = plateAt(held.x, held.y); if (r !== hoverRung) hoverRung = r; dirty = true; } });
  const dropHeld = e => { if (!held || held.id !== e.pointerId) return; const hd = held; held = null; clearTimeout(hd.tm); if (!hd.on) return; dirty = true;
    const r = e.type === 'pointerup' ? plateAt(hd.x, hd.y) : -1; if (r >= 0) { if (view.i !== r) goRung(r); say(t('sk.carry.drop', { rung: rungName(RUNGS[r]) })); } };
  cv.addEventListener('pointerup', dropHeld); cv.addEventListener('pointercancel', dropHeld);
  /* your chip in hand: a small drafted chip under the pointer, lifted a little */
  function drawHeld() { if (!held || !held.on) return; const s = 30, x = held.x - s / 2, y = held.y - s - 14;
    ctx.fillStyle = C.ink(0.12); ctx.fillRect(x + 4, y + 8, s, s); ctx.fillStyle = MC.panel; ctx.fillRect(x, y, s, s);
    ctx.strokeStyle = C.ink(0.35); ctx.lineWidth = 1; ctx.beginPath(); for (let k = 1; k < 3; k++) { ctx.moveTo(x + k * s / 3, y); ctx.lineTo(x + k * s / 3, y + s); ctx.moveTo(x, y + k * s / 3); ctx.lineTo(x + s, y + k * s / 3); } ctx.stroke();
    ctx.fillStyle = C.acc(0.95); ctx.fillRect(x + 2 * s / 3, y, s / 3, s / 3); ctx.strokeStyle = C.acc(0.95); ctx.lineWidth = 2; ctx.strokeRect(x, y, s, s); }
  const api = { S, view, cam, A, setLens, graves: () => ({ year: GV.state().year, marks: GMK.map(m => { const b = root.getBoundingClientRect(); return Object.assign({}, m, { x: m.x + b.left, y: m.y + b.top }); }) }), graveYear: y => GV.setYear(y), timeShare: sharesWork, outlines: () => Object.assign({}, OUTL), landmarks: () => POP.filter(a => a.built).map(a => ({ key: a.key, ids: a.landmarks.map(k => k.id), ev: pointEv(a), waits: !!a.waits })), card: () => $('.sk-card').hidden ? '' : $('.sk-card').textContent, plotOf: key => ({ n: aimN(), ri: RIDX.get(key) }), paintNow: () => (lens && SL.REPAINT.includes(lens.id) ? SL.paint(R(), lens.id, whoAt) : null), pair: () => { const P = pairNow(shown()); return P && { shape: P.shape, measure: P.measure, gene: P.gene || null, option: P.option || null, chain: P.chain || null, left: P.left, right: P.right || null, split, front: P.shape === 'front' ? frontNow() : null }; }, setSplit, setForkOpt, setNeedB, grown: () => ({ st: S.A, tree: S.T, hist: S.H, slip: S.slip }), backTo, face: () => face, setFace, setStep, step: r => stepAt(r), goField, goNear, goStack, goRung, goOut, setGene, setFine, setAim, grow, port, propose, purpose: () => ({ col: COL, form: PFORM, on: purposeOn }), field: () => ({ POP, CEN, since: SINCE }), mapOn: () => root.classList.contains('mapon'), ask: extra => askAgents(extra), proposals: () => (proposals || []).map(p => ({ gene: p.gene, option: p.option, ledger: p.ledger ? Object.assign({}, p.ledger) : null })), busy: () => !!anim, mine: () => [aimN(), mineRi()], at: (n, ri) => { const rc = plotRect(n, ri), b = root.getBoundingClientRect(), a = proj(rc.x + PW / 2, rc.y + PD / 2); return [a[0] + b.left, a[1] + b.top]; }, plates: () => PL, labelBoxes: () => { const b = root.getBoundingClientRect(); return PB.map(q => ({ x0: q[0] + b.left, y0: q[1] + b.top, x1: q[2] + b.left, y1: q[3] + b.top })); }, figureBoxes: () => { const b = root.getBoundingClientRect(); return FB.map(q => ({ x0: q[0] + b.left, y0: q[1] + b.top, x1: q[2] + b.left, y1: q[3] + b.top })); }, readouts: () => RB.slice(), carry: () => Y, materials: () => TURN.vals.slice(), horizon: () => (HZ ? { k: HZ.k, below: RUNGS[HZ.k - 1], above: RUNGS[HZ.k], y: HZ.y } : null), grains: () => { const sh = shown(); return Object.fromEntries(RUNGS.map(r => [r, grainOf(face === 'use' ? sh.Y.V.fid[r] : FX.fidOf(sh.Y.R, r, face))])); }, beat: () => { const b = life.beat; return { bpm: b.bpm, clean: b.clean, falters: b.falters, wreck: b.wreck, right: b.right, pitch: b.pitch, from: life.cracks[0] || null, cracks: life.cracks.slice(), pulses: life.pulses.reduce((o, q) => (o[q.k] = (o[q.k] || 0) + 1, o), {}), at: life.at && life.at.where, sound: heart.on() }; }, marks: () => marks, verdict: () => VD.now(), letGo: (k, v) => { const b4 = R(); setFine(k, v); if (R() !== b4) settle(b4); return R() !== b4; }, diffs: () => ({ on: $('.sk-diffs').classList.contains('on') && !$('.sk-diffs').classList.contains('away'), since: performance.now() - dfT, items: $$('.sk-diffs .sk-diff').map(el => { const r = el.getBoundingClientRect(); return { rung: el.dataset.rung, text: el.textContent, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, off: el.dataset.off || '', refused: el.classList.contains('refused'), better: el.dataset.better || '', ev: [...el.querySelectorAll('.ev b')].map(b => b.className.slice(2)), opacity: +getComputedStyle(el.parentNode).opacity }; }) }), top: () => stackMarks(QB, 3), lens: () => lens, questions: () => Object.fromEntries(RUNGS.map(r => [r, (QB[r] || []).map(m => m.id)])), ghost: () => { const el = $('.sk-ghost'), r = el.getBoundingClientRect(); return GH ? { id: GH.link.id, rung: GH.link.at.rung, changes: GH.changes.map(c => Object.assign({}, c)), on: !el.hidden && !el.classList.contains('away'), x: r.left + r.width / 2, y: r.top + r.height / 2, off: el.dataset.off || '' } : null; }, takeGhost, taken: () => ghTaken.slice(), held: () => !!(held && held.on), guess: () => (GU ? Object.assign({}, GU) : null), assumed: () => R().assumed || null, letGoGuess: () => GW.release(), call: () => CL.now(), setCall: (r, v) => CL.set(r, v), openCall: () => CL.open(), RECIPES, RIDX };
  /* the questions on the stack, for the card: the strongest at a rung (or across the stack), the one marked at a rung */
  const marksAt = (key, n = 6) => (view.level === 'field' || !onMine() ? [] : stackMarks(QB, n, RUNGS.includes(key) ? [key] : null));
  return {
    /* for the card (src/v2/stack/card.js) */
    ctl: CTL, view, reframe, marksAt, mine: onMine, rose: () => { const r = rose; rose = false; return r; },
    markOf: (rung, q) => (QB[rung] || []).find(m => m.id === q) || null,
    /* the lens open in the card: its rung lit, the others dimmed; with a second held, the pair's shape (#449) */
    setLens, pairHtml, growHtml,
    /* what you are looking at: the line the foot said before the card, and the opened recipe's figures */
    rest: () => rest, shown: () => (view.level === 'field' ? null : shown()),
    /* the face every plate is turned to (#456), and what a rung shows on it: its way, figures and mark, or why it has none */
    face: () => face,
    seen(r) {
      const sh = shown(), V0 = sh.Y.V, dead = RUNGS.indexOf(r) > V0.dead;
      if (face === 'use' || dead || sh.Y.R.rungs[r].passed) return { way: V0.way[r], figs: V0.fig[r] || [], fid: V0.fid[r], dead };
      const f = FX.faceAt(sh.Y.R, r, face), k = stepAt(r);
      return { way: FX.wayOf(sh.Y.R, r, face, k), figs: FX.figsOf(sh.Y.R, r, face, k), fid: f.none || f.fork ? null : FX.fidOf(sh.Y.R, r, face), dead, why: f.none ? t('sk.face.why.' + f.none) : f.fork ? t('sk.face.fork') : null };
    },
    show(at, f) {
      /* the address read whole (#579): its path past any tail, and the tail's machine */
      const hs = unOn(location.hash), T = tailNow(); if (/^#\/stack\//.test(hs) && hs.includes('?')) { const sg = hs.split('?')[0].split('/').slice(2); f = FX.FACES.includes(sg[0]) ? sg.shift() : 'use'; at = sg[0]; }
      const VS = versionOf(T.get('version')), ver = VS.recipe, vr = ver && RIDX.has(ver) ? RIDX.get(ver) : -1, carried = T.get('thing') === 'square' && document.getElementById('hd-carry');
      const wasOn = on; on = true; host.hidden = false; resize();
      if (at !== 'field' && FX.FACES.includes(f) && f !== face) { if (first) { face = f; TURN.set(f, 0, true); } else setFace(f); }
      const ri = RUNGS.indexOf(at), r0 = ri >= 0 ? RUNGS.indexOf(risen()) : -1;
      /* out and up from the dive's chip (#450): the camera starts on your stack's chip, where the dive was, and rises */
      if (r0 >= 0 && r0 !== ri) { first = false; rose = true; view.level = 'rung'; view.n = aimN(); view.r = mineRi(); view.i = r0; setPose(poseRung(view.n, view.r, r0)); goRung(ri, 1400); }
      else if (!wasOn && first) {
        first = false; setPose(poseField());
        if (!A.novelty(S.g) && !RUNGS.some(yoursAt)) say(t('sk.say.hello'));
        if (at === 'field') ui();
        else if (still() || ri >= 0) { view.level = 'stack'; view.n = aimN(); view.r = mineRi(); setPose(poseStack(view.n, view.r)); if (ri >= 0) goRung(ri); ui(); }
        /* then down to your stack: a move still running waits its end (a slow machine is still framing at 900 ms); a
           hand on the field keeps it */
        else { ui(); const down = () => { if (!on || view.level !== 'field' || drag) return; if (anim) { setTimeout(down, 250); return; } goStack(aimN(), mineRi(), 2100); }; setTimeout(down, 900); }
      } else if (at === 'field') { if (view.level !== 'field') goField(); }
      else if (ri >= 0) { if (view.level === 'field') { view.level = 'stack'; view.n = aimN(); view.r = mineRi(); setPose(poseStack(view.n, view.r)); } if (view.i !== ri) goRung(ri); }
      else if (view.level !== 'stack') goStack(aimN(), mineRi());
      if (vr >= 0 && vr !== view.r && view.level !== 'field') { const i = view.level === 'rung' ? view.i : -1; goStack(aimN(), vr, 0); if (i >= 0) goRung(i, 0); }
      if (carried) takeCarry(carried);
      arrive(VS, ver);
      ui(); if (!raf) raf = requestAnimationFrame(loop);
      if (T.get('q')) askCarried(T.get('q'), !!carried); else qAsked = null;
      window.__stack = api;
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { dirty = true; });
    },
    hide() { on = false; host.hidden = true; pop(); heart.set(false); $('.sk-snd').setAttribute('aria-pressed', 'false'); if (raf) cancelAnimationFrame(raf); raf = 0; }
  };
}
