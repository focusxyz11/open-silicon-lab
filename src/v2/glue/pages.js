/* The reading pages: your log, the commons' pages, every experiment (#/read), a world made from its document
   (#/w/<id>, opened from a lens or by name; never listed, #305), machines from shared blocks, What if?, following a question's trail, a question's world, and the questions
   from the field opened in a view's card.
   Glue of the shell (src/v2/app.js): create() runs once, when the view first opens; what it shares with the shell and
   the other views is on V (src/v2/shell.js). */
import { t, has, fmtDate } from '../../core/i18n.js';
import { facts as loadFacts } from '../../core/facts.js';
import { REPO, THREADS } from '../../data/weave.js';
import * as Game from '../game.js';
import { titleOf } from '../play.js';
import { stopsAt } from '../../data/places.js';
import { rootShown } from '../../engines/weave.js';
import { FIGURES, CASES } from '../../data/weave.js';
import { signHtml, signOf, keep, refusal, slipHtml, slipClick, byLine } from '../commons.js';
import * as Read from '../read.js';
import * as Field from '../field.js';
import { whatif as whatifView } from '../whatif.js';
import * as Worlds from '../worlds.js';
import { machines as machinesView } from '../machines.js';
import { copiesInput } from '../copies.js';
import { wallsInput } from '../walls.js';
import { formsInput } from '../forms.js';
import { planInput } from '../plan.js';
import { clockInput } from '../clock.js';
import { sideInput } from '../side.js';
import { swarmInput, swarmStart } from '../swarm.js';
import { tuneInput, tuneType } from '../tunebox.js';
import { WORLD_IDS } from '../../data/worlds.js';
import { SEEK, foundAt } from '../../data/seek.js';
import { V, $, esc, qColor, follow, followW } from '../shell.js';
import { STAGES, unOn, STUDIO_LEVELS, stageOfChallenge } from '../../engines/way.js';
import * as Focus from '../../engines/focus.js';
import { latticeHtml, drawWires, mineOf, attemptsOf, litPath } from '../lattice.js';
import { keptSwitch } from '../kept.js';
import { pathOf } from '../../data/lattice.js';
import { RUNGS, FACES, FACE_OF, FID as PATH_FID } from '../../data/path.js';
import { FIDS, rankOf, LEVELS as FID_LEVELS, labFid } from '../../data/fidelity.js';
import { glyph } from '../fid.js';
import { QUESTIONS } from '../../data/frame.js';
import { footHtml as labFoot } from '../foot.js';
import { FRONTS, HOLD_KEY } from '../../data/hold.js';

export function create() {
  Object.assign(V, { showPage, showRead, showMachines, showWorld, showEcosystem, showWhatif, leaveWhatif, askStop });
  /* two reading views, opened on purpose: your log (the questions you met, what you did, what waits: the loop's
     challenges are kept here, never as a menu of their own) and the Lab's record (the commons, at the place where
     the loop starts and comes back) */
  /* the map of the chip world: everything in the lab on one page. Across, a chip's life round the loop (Open, Design,
     Make, Test, Ship, Use); down, from each place through its levels; under them the four depths every chip shares.
     Each cell leads to its view; its dots are the challenges played there (filled once done); a cell you have
     been to is marked (the addresses you opened, kept in this browser; one opened with a face, #/on/…, as its level) */
  const BEEN_KEY = 'osl-been';
  const beenSet = () => { try { const B = JSON.parse(localStorage.getItem(BEEN_KEY) || '{}'); Object.keys(B).forEach(k => { B[unOn(k)] = 1; }); return B; } catch (e) { return {}; } };
  /* the Map has two arrangements (#411): by a chip's life (#/log), and by matter and layers, the lattice
     (#/log/lattice[/<path>], src/v2/lattice.js). A path lit and the matter shown on a phone change the page in place,
     and the address with them */
  let latOn = false, latPath = null, latMatter = 'silicon';
  const latAddr = () => '#/log/lattice' + (latPath ? '/' + latPath : '');
  /* what is yours there (#614), read afresh at each drawing and owned by none of it: your stack as kept (its recipe and
     fine settings, src/v2/stack/keep.js, brought only once the lattice opens, as it brings the stack's engine), your
     switch kept at the switch's lab (src/v2/kept.js), and the ledger's attempts (the world the game already holds) */
  let latKeep = null, latMine = null;
  const latKeepIn = () => latKeep ? Promise.resolve(latKeep) : Promise.all([import('../stack/keep.js'), import('../../engines/path.js')]).then(([K, P]) => (latKeep = { K, P }));
  const mineNow = () => { let stack = null; if (latKeep) try { stack = latKeep.K.stackKept(localStorage); } catch (e) { stack = null; }
    return (latMine = mineOf({ recipe: stack && latKeep.P.recipeOf(stack), fine: stack && latKeep.P.fineOf(stack), sw: keptSwitch(), attempts: attemptsOf(Game.world(V.S).entries) })); };
  const latticeOf = B => latticeHtml({ path: latPath, matter: latMatter, FACT, been: B, chOf: id => Game.challengeOf(id), titleOf, doHref: V.doHref, isDone: id => Game.isDone(V.S, id), proposals: Game.genomeOf(V.S), mine: mineNow(),
    levelHref: (p, d) => { const l = (Game.INSIDE[p] || []).find(x => x.depth === d); return l ? V.levelHref(p, l) : null; } });
  /* on a phone, the lit path's first matter comes into view when the matter shown is not on it */
  const latFit = () => { const P = litPath(latPath, latMine); if (P && !P.strands.flat().some(c => c.startsWith(latMatter + '.'))) latMatter = P.strands[0][0].split('.')[0]; };
  const latDraw = () => { const el = V.page.querySelector('[data-lat]'); if (!el) return; el.outerHTML = latticeOf(beenSet()); requestAnimationFrame(() => drawWires(V.page)); };
  V.page.addEventListener('click', e => {
    const pb = e.target.closest('[data-lat] [data-latpath]'), mb = e.target.closest('[data-lat] [data-latm]');   /* i18n-ok: selectors */
    if (!pb && !mb) return;
    if (pb) { latPath = latPath === pb.dataset.latpath ? null : pb.dataset.latpath;
      /* on a phone, the path's first matter comes into view */
      latFit(); }
    if (mb) latMatter = mb.dataset.latm;
    history.replaceState(null, '', latAddr()); latDraw();
    /* led on along the path into another matter: its step comes into view */
    if (mb && mb.classList.contains('lat-to')) { const c = V.page.querySelector('.lat-c.lit[data-m="' + latMatter + '"]'); if (c) c.scrollIntoView({ block: 'center' }); }
  });
  addEventListener('resize', () => { if (latOn && !V.page.hidden) drawWires(V.page); });
  /* the Map is the world pulled back (#578, docs/ONE-WORLD.md §5): the grid of how close and the stage, every view of
     the lab placed in it by its focus (src/engines/focus.js). Across, a chip's life round the loop; down, how close,
     from the island's places through your stack's rungs to the atom, the four every chip shares at the foot. Pulled
     back from a view, you are lit where you were, with the way back in; your trail runs through the cells you have
     been to, in the order you went; a cell that still holds a challenge to play or a question not met says so (more
     here); and the grid can be tinted by how sure the lab is in each cell (docs/ONE-WORLD.md §4) */
  const ROWS = Focus.RUNGS, SHARED_ROWS = Game.SHARED;
  const rowName = r => t(r === 'world' ? 'page.map.isle' : r === 'machine' ? 'page.map.machine' : 'depth.' + r + '.name');
  const cellKey = (r, st) => r + '.' + st;
  /* every view the Map leads to, the canonical first: the dive, the chip's layers, the line, the studio and its bench,
     the flights, then the same depths in the other worlds; then your stack's rungs, at each stage they have a face */
  let catalogue = null;
  const catalogueOf = () => catalogue || (catalogue = (() => {
    const L = [], seen = new Set(), add = (href, level, place, kind) => { if (!href || seen.has(href)) return; seen.add(href); const f = Focus.focusOf(href); if (!f.rung || !f.stage || f.rung === 'world') return; L.push({ href, level, place, kind, cell: cellKey(f.rung, f.stage) }); };
    V.DIVE_LEVELS.forEach(lv => add('#/dive/' + lv, lv, 'datacentre', 'view'));
    V.DIVE_LEVELS.forEach((lv, i) => add('#/chip/' + i + '/build', lv, 'fab', 'view'));
    Object.entries(Game.INSIDE).forEach(([p, ls]) => ls.forEach(l => add(V.levelHref(p, l), l.depth, p, 'view')));
    STUDIO_LEVELS.forEach(lv => add('#/studio/' + lv, lv, 'studio', 'view'));
    RUNGS.forEach(r => FACES.forEach(fc => { if (FACE_OF[r] && FACE_OF[r][fc] && !FACE_OF[r][fc].none) add('#/stack' + (fc === 'use' ? '' : '/' + fc) + '/' + r, r, null, 'stack'); }));
    return L; })());
  /* how sure the lab is in a cell: the most it does there (a level drawn, a rung of your stack, a challenge's engine) */
  const sureOf = (items, chs) => { const fs = items.map(x => (x.kind === 'stack' ? PATH_FID[x.level] : (FID_LEVELS[x.level] || {}).f)).concat(chs.map(c => (labFid(c) || {}).f)).filter(Boolean);
    return fs.length ? fs.reduce((a, b) => (rankOf(b) > rankOf(a) ? b : a)) : null; };
  /* where you came from: the address the Map was pulled back from, else the reading page's way back */
  const cameFrom = () => Focus.fromOf(location.hash) || ((V.page.querySelector('.f2back') || { getAttribute: () => null }).getAttribute('href'));
  let sureOn = false, pickCell = null;
  function mapHtml() {
    const B = beenSet(), ch = Game.CHALLENGES, doneN = L => L.filter(c => Game.isDone(V.S, c.id)).length;
    /* a challenge is a dot: its name on hover and focus, filled once done */
    const dot = (href, name, on) => '<a href="' + esc(href) + '" class="' + (on ? 'on' : '') + '" title="' + esc(name + (on ? ' · ' + t('page.map.done') : '')) + '" aria-label="' + esc(name + (on ? ' · ' + t('page.map.done') : '')) + '"></a>';
    const dots = L => L.length ? '<span class="wm-dots">' + L.map(c => dot(V.doHref(c), titleOf(c), Game.isDone(V.S, c.id))).join('') + '</span>' : '';
    const placeOf = c => (c.kind === 'break' ? 'village' : c.need ? 'lab' : c.place);
    /* each challenge in its cell: at its level, at the stage it is played; else on the island, at its place */
    const chCell = c => { const r = c.at && Focus.rungOf(c.at), st = r && stageOfChallenge(c); return r && st && r !== 'world' ? cellKey(r, st) : null; };
    const byCell = {}, isle = {}; ch.forEach(c => { const k = chCell(c); if (k) (byCell[k] = byCell[k] || []).push(c); else { const p = placeOf(c); (isle[p] = isle[p] || []).push(c); } });
    const cat = catalogueOf(), items = {}; cat.forEach(x => (items[x.cell] = items[x.cell] || []).push(x));
    /* you, and where along would land from here (the bar's stage, hovered) */
    const from = Focus.fromOf(location.hash), F = from ? Focus.focusOf(from) : null, hereKey = F && F.rung && F.stage ? cellKey(F.rung, F.stage) : null, hereAt = from ? from.split('?')[0] : null;
    const back = Focus.fromOf(location.hash);
    /* the questions met: a stop of a thread at a level */
    const met = k => { const [th, d] = k.split('.'); return (V.S.met[th] || []).includes(d); };
    const cols = STAGES.map((st, i) => '<div class="wm-col" data-stage="' + st + '"><span>0' + (i + 1) + '</span><b>' + esc(t('loop.stage.' + st)) + '</b></div>').join('');
    /* the ground: the island's places, each under its stage, with the challenges played there */
    const ground = STAGES.map(st => { const P = Game.PLACES.filter(p => Focus.columnOf(p) === st), hot = P.some(p => B['#/place/' + p]), here = from && P.some(p => from.split('?')[0] === '#/place/' + p);
      return '<div class="wm-cell wm-isle' + (hot ? ' been' : '') + (here ? ' here' : '') + '" data-cell="' + cellKey('world', st) + '" data-rung="world" data-stage="' + st + '">' + P.map(p => '<div class="wm-pl' + (B['#/place/' + p] ? ' been' : '') + (from && from.split('?')[0] === '#/place/' + p ? ' here' : '') + '"><a class="wm-pn" href="#/place/' + p + '">' + esc(t('map.' + p + '.t')) + '</a>' + dots(isle[p] || []) + '</div>').join('') + '</div>'; }).join('');
    const cellHtml = (r, st) => {
      const k = cellKey(r, st), X = items[k] || [], C = byCell[k] || [];
      const named = new Set(), links = [], cross = [];
      X.forEach(x => { if (x.kind === 'stack') return; const nm = t('depth.' + x.level + '.name'); if (named.has(nm)) cross.push(x); else { named.add(nm); links.push(x); } });
      const stk = X.find(x => x.kind === 'stack');
      const lv = [...new Set(X.map(x => x.level))], qs = [...new Set(lv.flatMap(l => stopsAt(l)))], more = C.filter(c => !Game.isDone(V.S, c.id)).length + qs.filter(q => !met(q)).length;
      const been = X.some(x => B[x.href]), here = k === hereKey, sure = sureOf(X, C);
      if (!X.length && !C.length) return '<div class="wm-cell none" data-cell="' + k + '" data-rung="' + r + '" data-stage="' + st + '"' + (here ? ' data-here' : '') + '></div>';
      const a = x => '<a class="wm-v' + (B[x.href] ? ' been' : '') + (x.href === hereAt ? ' here' : '') + '" href="' + esc(x.href) + '">' + esc(t('depth.' + x.level + '.name')) + '</a>';
      const cr = x => { const nm = t('map.' + x.place + '.t') + ' · ' + t('depth.' + x.level + '.name'); return '<a class="wm-cr' + (B[x.href] ? ' been' : '') + (x.href === hereAt ? ' here' : '') + '" href="' + esc(x.href) + '" title="' + esc(nm) + '" aria-label="' + esc(nm) + '"></a>'; };
      /* your stack's rung at this stage: three plates, named where nothing else is (the mind, in use) */
      const sk = stk ? '<a class="wm-sk' + (links.length ? '' : ' wm-skn') + (B[stk.href] ? ' been' : '') + (stk.href === hereAt ? ' here' : '') + '" href="' + esc(stk.href) + '" title="' + esc(t('page.map.rung', { n: RUNGS.indexOf(r) + 1 })) + '"' + (links.length ? ' aria-label="' + esc(t('page.map.rung', { n: RUNGS.indexOf(r) + 1 })) + '"' : '') + '><span class="wm-ski"><i></i><i></i><i></i></span>' + (links.length ? '' : '<span>' + esc(t('page.map.rung', { n: RUNGS.indexOf(r) + 1 })) + '</span>') + '</a>' : '';
      return '<div class="wm-cell' + (been ? ' been' : '') + (here ? ' here' : '') + (more ? ' more' : '') + (sure ? ' f-' + sure : '') + '" data-cell="' + k + '" data-rung="' + r + '" data-stage="' + st + '"' + (sure ? ' data-sure="' + sure + '"' : '') + '>' +
        '<span class="wm-cl">' + links.map(a).join('') + cross.map(cr).join('') + sk + '</span>' + dots(C) +
        (more ? '<span class="wm-more small" title="' + esc(t('page.map.more', { n: more })) + '">+' + more + '</span>' : '') +
        (here && back ? '<span class="wm-br"></span><a class="wm-in small" data-backin href="' + esc(back) + '">' + esc(t('page.map.backIn')) + '</a>' : '') + '</div>'; };
    const row = r => '<div class="wm-rl" data-rung="' + r + '">' + (RUNGS.includes(r) ? '<a href="#/stack/' + r + '">' + esc(rowName(r)) + '</a><span class="small">' + esc(t('page.map.rung', { n: RUNGS.indexOf(r) + 1 })) + '</span>' : '<b>' + esc(rowName(r)) + '</b>') + '</div>' + STAGES.map(st => cellHtml(r, st)).join('');
    const upper = ROWS.filter(r => r !== 'world' && !SHARED_ROWS.includes(r)), lower = ROWS.filter(r => SHARED_ROWS.includes(r));
    const grid = '<div class="wm-world' + (hereKey ? ' haveyou' : '') + '"><svg class="wm-trail" aria-hidden="true"></svg><div class="wm-rl wm-c0"><span class="small">' + esc(t('page.map.down')) + '</span></div>' + cols +
      '<div class="wm-rl" data-rung="world"><b>' + esc(rowName('world')) + '</b></div>' + ground + upper.map(row).join('') +
      '<p class="wm-evk small"><span>' + esc(t('page.map.every')) + '</span><a href="#/stack">' + esc(t('page.map.stack')) + '</a></p><ol class="wm-every">' + lower.map(r => '<li data-rung="' + r + '">' + row(r) + '</li>').join('') + '</ol></div>';
    /* the first page's twelve challenges, played there (src/v2/hold.js) and counted with the lab's: the way in, above the loop */
    const Fp = Game.firstPage(localStorage), fN = Fp.filter(c => c.done).length, all = ch.length + Fp.length, got = doneN(ch) + fN;
    const first = '<div class="wm-first"><p class="wm-fl' + (Object.keys(B).some(k => k === '#/' || k.startsWith('#/hold')) ? ' been' : '') + (from && /^#\/(hold|$)/.test(from) ? ' here' : '') + '"><span class="wm-axis small">' + esc(t('page.map.hold')) + '</span><a href="#/">' + esc(t('hd.hero.k')) + '</a><span class="wm-dots">' +
      Fp.map(c => dot(c.href, t('hd.ch.' + c.id), c.done)).join('') + '</span><span class="wm-n small">' + fN + '/' + Fp.length + '</span></p></div>';
    const arr = '<p class="wm-arr small" role="group" aria-label="' + esc(t('page.map.arrange')) + '"><span>' + esc(t('page.map.arrange')) + '</span>' +
      '<a href="#/log"' + (latOn ? '' : ' aria-current="true"') + '>' + esc(t('page.map.byLife')) + '</a><a href="#/log/lattice"' + (latOn ? ' aria-current="true"' : '') + '>' + esc(t('page.map.byMatter')) + '</a></p>';
    const beenN = Game.PLACES.filter(p => B['#/place/' + p]).length;
    /* the key, right over the picture it reads */
    const key = '<p class="wm-key small">' + [[5, 'thK'], [1, 'keyBeen'], [0, 'keyHere'], [4, 'moreK'], [2, 'keyTodo'], [3, 'keyDone']].filter(([k]) => !latOn || (k !== 4 && k !== 5)).map(([k, w]) => '<span class="wm-ki k' + k + '"><span class="wm-k' + k + '"></span>' + esc(t('page.map.' + w)) + '</span>').join('') + '</p>';
    /* how sure: a tint over the grid, and its four marks */
    const sure = '<div class="wm-sure"><button type="button" class="chipb" data-wmsure aria-pressed="' + sureOn + '">' + glyph('computed') + esc(t('page.map.sure')) + '</button>' +
      '<span class="wm-sk2 small"' + (sureOn ? '' : ' hidden') + '>' + esc(t('page.map.sureK')) + ' ' + FIDS.map(f => '<span class="wm-fk f-' + f + '"><i></i>' + esc(t('fid.' + f + '.t')) + '</span>').join('') + '</span></div>';
    return '<section class="cwmap' + (latOn ? ' lattice' : '') + (sureOn ? ' sure' : '') + '"><header class="wm-head f2rhead"><p class="kicker">' + esc(t('loop.map')) + '</p><h1>' + esc(t('page.map.k')) + '</h1>' + arr + '<p class="lead">' + esc(t(latOn ? 'page.lat.lead' : 'page.map.pulled')) + '</p>' +
      (latOn ? key : '') + '<p class="wm-cnt small"><b>' + esc(t('page.map.ch', { n: got, of: all })) + '</b><b class="wm-bn">' + esc(beenN ? t('page.map.been', { n: beenN, of: Game.PLACES.length }) : t('page.map.start')) + '</b></p>' +
      /* a jump to anything by name (the / key opens it) */
      '<div class="jump wm-jump"><input type="search" data-jump autocomplete="off" placeholder="' + esc(t('jump.ph')) + '" aria-label="' + esc(t('jump.ph')) + '"><div class="jumpres" data-jumpres></div></div></header>' +
      (latOn ? latticeOf(B) : '<div class="wm-x">' + first + '<div class="wm-axis wm-across small"><span>' + esc(t('page.map.across')) + '</span>' + key + '<span>' + esc(t('page.map.turn')) + '</span></div>' + sure + grid +
        '<div class="wm-pick" data-wmpick hidden></div></div>') + '</section>';
  }
  /* your trail through the grid: the cells of the addresses you arrived at, in the order you went (the newest last),
     the same cell twice in a row once; it ends where you were */
  function drawTrail() {
    const g = V.page.querySelector('.cwmap .wm-world'), svg = g && g.querySelector('.wm-trail'); if (!svg) return;
    let K = []; try { K = Object.keys(JSON.parse(localStorage.getItem(BEEN_KEY) || '{}')); } catch (e) { /* no storage: no trail */ }
    const from = cameFrom(); if (from) K.push(from.split('?')[0]);
    /* each stop: the link to it where the grid has one (a place, a level), else its cell */
    const stops = []; K.map(unOn).forEach(h => { const f = Focus.focusOf(h); if (!f.rung || !f.stage) return; const k = cellKey(f.rung, f.stage), a = [...g.querySelectorAll('.wm-cell[data-cell="' + k + '"] a[href]')].find(x => x.getAttribute('href') === h), id = a ? h : k;
      if (!stops.length || stops[stops.length - 1].id !== id) stops.push({ id, k, a }); });
    const R = g.getBoundingClientRect(), pts = stops.slice(-16).map(({ k, a }) => { const c = a && a.offsetWidth ? (a.closest('.wm-pl') || a) : g.querySelector('.wm-cell[data-cell="' + k + '"]'); if (!c || !c.offsetWidth) return null; const r = c.getBoundingClientRect();
      return a ? [r.left - R.left + 4, r.top - R.top + r.height / 2] : [r.left - R.left + Math.min(18, r.width / 2), r.top - R.top + Math.min(r.height / 2, 22)]; }).filter(Boolean);
    svg.setAttribute('viewBox', '0 0 ' + Math.round(R.width) + ' ' + Math.round(R.height)); svg.setAttribute('width', Math.round(R.width)); svg.setAttribute('height', Math.round(R.height));
    /* your machine's mark (markTurn), tied to the end of the trail by a dashed line when it stands in the grid (on the
       first page's row above it, it stands alone: a line across the whole grid would say nothing) */
    const sq = g.querySelector('.wm-turn .wm-tsq'), sr = sq && sq.offsetParent && sq.getBoundingClientRect(), end = pts[pts.length - 1];
    const tie = sr && end ? '<path class="wm-tl" d="M' + end[0].toFixed(1) + ',' + end[1].toFixed(1) + 'L' + (sr.left - R.left + sr.width / 2).toFixed(1) + ',' + (sr.top - R.top + sr.height / 2).toFixed(1) + '"/>' : '';
    if (pts.length < 2) { svg.innerHTML = tie; return; }
    svg.innerHTML = tie + '<polyline points="' + pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ') + '"/>' + pts.slice(0, -1).map(p => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3"/>').join('');
  }
  /* your machine on the main thread (#854, docs/ONE-WORLD.md §5): the turn turnOf reads from your stack as kept (its
     grown architecture, src/v2/stack/keep.js), the ledger's attempts and whether you are past Hold's wall, drawn as
     Hold's square in the cell of that turn's way in (its working default), the thread's seven beads beside it with
     yours lit, and a dashed line from the end of your trail to it. Read, never followed: nothing ticked, nothing locked.
     The engines come once the Map opens (src/engines/turns.js), then the mark is drawn */
  let turnMods = null;
  const turnModsIn = () => turnMods ? Promise.resolve(turnMods) : Promise.all([import('../../engines/turns.js'), import('../stack/keep.js')]).then(([T, K]) => (turnMods = { T, K }));
  /* a turn's way in, from what plays it (src/data/turns.js by): its first challenge, else Hold's part (the fifty years,
     or the walls at the first wall's block), else its first wall's challenge, else the view of its first engine */
  const FRONT_IN = Object.fromEntries(FRONTS.map(f => [f[0], f[1]])), ENGINE_IN = { spec: '#/machines', arch: '#/stack/field', population: '#/stack/field', ledger: '#/stack/field' };
  /* a turn played by needs (#853: Machines' four, each a challenge at turn niche) opens the first need not yet won, else the first (#906) */
  const needIn = T => { const L = Game.CHALLENGES.filter(x => x.machine && x.turn === T.id); return L.length ? V.doHref(L.find(x => !Game.isDone(V.S, x.id)) || L[0]) : null; };
  const turnIn = T => { const b = T.by || {}, c = b.challenges && Game.challengeOf(b.challenges[0]); if (c) return V.doHref(c);
    const nd = (b.engines || [])[0] === 'spec' && needIn(T); if (nd) return nd;
    if (b.hold) return b.hold[0] === 'years' ? '#/hold/years' : '#/hold/' + (b.fronts || ['chip'])[0];
    if (b.fronts) return FRONT_IN[b.fronts[0]]; return ENGINE_IN[(b.engines || [])[0]] || '#/stack/field'; };
  /* past Hold's wall: a stack kept, a wall of the first page tried or moved, or your stack visited */
  const heldPast = () => { try { const o = JSON.parse(localStorage.getItem(HOLD_KEY) || 'null'); if (o && ((o.tried && Object.keys(o.tried).length) || Game.firstPage(localStorage).some(c => c.done))) return true; } catch (e) { /* not kept */ }
    return Object.keys(beenSet()).some(h => h.startsWith('#/stack')); };
  function turnNow() { if (!turnMods) return null; const { T, K } = turnMods; let kept = null; try { kept = JSON.parse(localStorage.getItem(K.KEY) || 'null'); } catch (e) { kept = null; }
    const stack = kept || heldPast() ? K.stackKept(localStorage) : null; let id;
    try { id = T.turnOf(stack, Game.world(V.S).entries, { grown: kept && kept.A }); } catch (e) { id = stack ? 'walls' : 'shrink'; }
    return T.TURNS.find(x => x.id === id) || T.TURNS[0]; }
  function markTurn() { const g = V.page.querySelector('.cwmap .wm-world'); if (latOn || !g) return; V.page.querySelectorAll('.cwmap .wm-turn').forEach(x => x.remove());
    const T = turnNow(); if (!T) return; const L = turnMods.T.TURNS, n = L.indexOf(T), href = turnIn(T), name = t('page.map.th.' + T.id);
    const f = Focus.focusOf(href), at = T.act === 'hold' ? V.page.querySelector('.cwmap .wm-fl') : g.querySelector('.wm-cell[data-cell="' + cellKey(f.rung && f.rung !== 'world' ? f.rung : 'machine', f.rung && f.stage ? f.stage : 'open') + '"]');
    if (!at) return; const say = t('page.map.thMe', { n: n + 1, of: L.length, name });
    const mk = document.createElement('a'); mk.className = 'wm-turn'; mk.dataset.turn = T.id; mk.href = href; mk.title = say; mk.setAttribute('aria-label', say);
    mk.innerHTML = '<span class="wm-tsq" aria-hidden="true"></span><span class="wm-tth" aria-hidden="true">' + L.map((x, i) => '<i' + (i === n ? ' class="on"' : '') + (i && L[i - 1].act !== x.act ? ' data-act' : '') + '></i>').join('') + '</span><b>' + esc(name) + '</b>';
    at.insertBefore(mk, at.querySelector(':scope > .wm-n, :scope > .wm-more, :scope > .wm-br')); }
  /* opened by its address alone, the Map marks where you came from by the reading page's way back (src/v2/frame2.js) */
  function markHere() { if (latOn || Focus.fromOf(location.hash)) return; const to = cameFrom(), g = V.page.querySelector('.cwmap .wm-world'); if (!to || !g) return;
    const f = Focus.focusOf(to), at = to.split('?')[0];
    if (f.rung && f.stage) { const c = g.querySelector('.wm-cell[data-cell="' + cellKey(f.rung, f.stage) + '"]'); if (c) { c.classList.add('here'); g.classList.add('haveyou'); } }
    V.page.querySelectorAll('.cwmap .wm-v, .cwmap .wm-cr, .cwmap .wm-sk, .cwmap .wm-pn').forEach(a => { if (a.getAttribute('href') === at) (a.matches('.wm-pn') ? a.closest('.wm-pl') : a).classList.add('here'); });
    if (/^#\/(hold|$)/.test(at)) { const fl = V.page.querySelector('.cwmap .wm-fl'); if (fl) fl.classList.add('here'); } }
  /* pulled back from a view, the view closes into your cell, and the Map opens round it (src/v2/app.js portalAt) */
  function portalHere() { const c = V.page.querySelector('.cwmap .wm-cell.here, .cwmap .wm-fl.here'); if (!c) return; let r = c.getBoundingClientRect();
    /* your cell in view, a little above the middle */
    if (r.bottom > innerHeight - 40) { V.page.scrollTop += r.top - innerHeight * 0.38; r = c.getBoundingClientRect(); }
    V.portalAt({ x: (r.left + Math.min(r.width / 2, 40)) / innerWidth, y: (r.top + Math.min(r.height / 2, 30)) / innerHeight }); }
  /* on a phone a cell is a square: tapped, what it holds opens under the grid */
  const phone = () => innerWidth <= 720;
  function pick(cell) { const P = V.page.querySelector('[data-wmpick]'); if (!P) return; V.page.querySelectorAll('.cwmap .wm-cell.picked').forEach(c => c.classList.remove('picked'));
    if (!cell || !phone()) { P.hidden = true; pickCell = null; return; }
    pickCell = cell.dataset.cell; cell.classList.add('picked'); const [r, st] = pickCell.split('.');
    P.innerHTML = '<p class="kicker">' + esc(rowName(r)) + ' · ' + esc(t('loop.stage.' + st)) + '</p><div class="wm-pc">' + cell.innerHTML + '</div>'; P.hidden = false; }
  V.page.addEventListener('click', e => {
    if (!e.target.closest('.cwmap')) return;
    const sb = e.target.closest('[data-wmsure]'); if (sb) { sureOn = !sureOn; const m = V.page.querySelector('.cwmap'); m.classList.toggle('sure', sureOn); sb.setAttribute('aria-pressed', String(sureOn)); m.querySelector('.wm-sk2').hidden = !sureOn; return; }
    /* back in: the view opens from your cell, as it closed into it */
    const bi = e.target.closest('[data-backin]'); if (bi) { const r = (bi.closest('.wm-cell') || bi).getBoundingClientRect(); V.portalAt({ x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight }); V.nextMove = 'in'; return; }
    const c = phone() && !e.target.closest('a') && e.target.closest('.wm-world .wm-cell:not(.none)'); if (c) pick(pickCell === c.dataset.cell ? null : c);
  });
  addEventListener('resize', () => { if (!latOn && !V.page.hidden && V.page.querySelector('.cwmap .wm-world')) drawTrail(); });
  /* the lab's footer (src/v2/foot.js), at the foot of the Map: Your log there, with how far you have come */
  const footHtml = () => { const F = Game.firstPage(localStorage); return labFoot({ done: Game.CHALLENGES.filter(c => Game.isDone(V.S, c.id)).length + F.filter(c => c.done).length, of: Game.CHALLENGES.length + F.length, here: location.hash }); };
  function showPage(k0) {
    V.pageNow = k0;
    if (k0 !== 'log') return showLog(k0);
    /* the Map: the arrangement and the path lit are in the address */
    const parts = V.partsOf(location.hash); latOn = parts[1] === 'lattice'; latPath = latOn && (pathOf(parts[2]) || parts[2] === 'yours') ? parts[2] : null;
    if (latOn && !FACT) facts().then(() => { if (latOn && V.partsOf(location.hash)[0] === 'log') latDraw(); });
    if (latOn && latKeep && latPath === 'yours') { mineNow(); latFit(); }
    if (latOn && !latKeep) latKeepIn().then(() => { if (!latOn || V.partsOf(location.hash)[0] !== 'log') return; if (latPath === 'yours') { mineNow(); latFit(); } latDraw(); }, () => { /* the lattice stays as it is */ });
    V.page.innerHTML = '<div class="inner">' + mapHtml() + '<p class="small muted wm-note">' + esc(t('page.preview')) + '</p>' + footHtml() + '</div>'; V.page.hidden = false; V.page.scrollTop = 0;
    /* drawn once more when the reading page's way back is in (where you came from, if the address does not say) */
    if (!latOn) { portalHere(); pickCell = null; }
    requestAnimationFrame(() => { if (latOn) return drawWires(V.page); markHere(); markTurn(); drawTrail(); const h = V.page.querySelector('.cwmap .wm-cell.here'); if (h && phone()) pick(h); });
    /* your machine's turn, once its engines have come */
    if (!latOn && !turnMods) turnModsIn().then(() => { if (latOn || V.page.hidden || V.partsOf(location.hash)[0] !== 'log') return; markTurn(); drawTrail(); const p = V.page.querySelector('.cwmap .wm-cell.picked'); if (p) pick(p); }, () => { /* the Map stays without it */ });
  }
  /* Your log (#/you; #/challenges opens it at the challenges), reached from the foot of every page: never a list of
     everything. At the top, three counts; then two columns: what you did (the next challenge, then the challenges of
     each step of a chip's life folded into one row each with how far you have come, opened where you have begun or
     where the next one is) and what you met (the questions you have met, the next one, what you found and kept, what
     people asked: the latest three, the rest folded) */
  function showLog(k0) {
    latOn = false;
    const C = Game.community(V.S), nx = Game.next(V.S), F = Game.firstPage(localStorage), B = beenSet(), ch = Game.CHALLENGES;
    const fN = F.filter(c => c.done).length, got = ch.filter(c => Game.isDone(V.S, c.id)).length + fN, all = ch.length + F.length, beenN = Game.PLACES.filter(p => B['#/place/' + p]).length;
    const strands = Object.keys(V.S.met).filter(th => THREADS.some(x => x.id === th) && V.S.met[th].some(d => Game.trail(th).includes(d))), last = strands[strands.length - 1];
    const bar = (n, of) => '<span class="yl-bar" aria-hidden="true"><i style="width:' + (of ? (100 * n / of).toFixed(1) : 0) + '%"></i></span>';
    const sum = '<ul class="yl-sum">' + [[got, all, 'page.log.sum.ch'], [beenN, Game.PLACES.length, 'page.log.sum.places'], [strands.length, null, 'page.log.sum.q']].map(([n, of, k]) =>
      '<li><b>' + n + (of != null ? '<span>/' + of + '</span>' : '') + '</b><span class="small">' + esc(t(k, { n })) + '</span>' + (of != null ? bar(n, of) : '') + '</li>').join('') + '</ul>';
    const head = '<header class="f2rhead yl-head"><p class="kicker">' + esc(t('loop.logK')) + '</p><h1>' + esc(t('loop.log')) + '</h1><p class="lead">' + esc(t('page.log.lead')) + '</p>' + sum + '</header>';
    /* a challenge in a row: done or not, its name, where it is played */
    const row = c => { const d = Game.isDone(V.S, c.id); return '<li><button type="button" class="yl-ch' + (d ? ' done' : '') + '" data-open="' + esc(c.id) + '"><span class="st" aria-hidden="true">' + (d ? '✓' : '') + '</span><b>' + esc(titleOf(c)) + '</b><span class="small muted">' + esc(V.whereOf(c)) + '</span></button></li>'; };
    const fold = (num, name, sub, n, of, open, body, attrs = '') => '<details class="stepsec yl-step"' + (open ? ' open' : '') + attrs + '><summary><span class="num">' + num + '</span><b>' + esc(name) + '</b><span class="small muted yl-sub">' + esc(sub) + '</span>' + bar(n, of) + '<span class="yl-n small">' + n + '/' + of + '</span></summary>' + body + '</details>';
    let did = '';
    if (nx) did += '<div class="yl-next"><p class="kicker">' + esc(t('loop.nextUp')) + '</p>' + V.chCard(nx) + '</div>';
    did += '<h3 id="log-challenges">' + esc(t('nav.challenges')) + '</h3><p class="small muted">' + esc(t(nx ? 'page.challenges.lead' : 'game.allDone')) + '</p>';
    /* the first page's twelve, met before the loop's own (src/v2/hold.js) */
    did += fold('0', t('page.log.hold'), t('hd.hero.k'), fN, F.length, fN > 0 && fN < F.length, '<div class="stopdo">' + F.map(c => '<a class="dochip' + (c.done ? ' done' : '') + '" href="' + c.href + '"><span class="kicker">' + esc(t(c.done ? 'trail.did' : 'trail.do')) + '</span><b>' + esc(t('hd.ch.' + c.id)) + '</b></a>').join('') + '</div>', ' data-first');
    const nxStep = nx && Game.STEPS.find(s => Game.stepChallenges(s).some(c => c.id === nx.id));
    did += Game.STEPS.map((s, i) => { const st = Game.stepState(V.S, s); return fold(i + 1, t('game.step.' + s), t('map.' + Game.STATION[s] + '.t'), st.done, st.total, s === nxStep || (st.done > 0 && st.done < st.total), '<ul class="yl-list">' + Game.stepChallenges(s).map(row).join('') + '</ul>'); }).join('');
    const jobs = C.breaks.map(b => V.chOf('break:' + b.of)).filter(Boolean);
    did += fold('⚙', t('game.jobs'), t('game.jobsD'), 0, jobs.length + C.jobs.length, false, '<ul class="yl-list">' + jobs.map(row).join('') + C.jobs.map(j => '<li><button type="button" class="yl-ch" data-job="' + j.need + '"><span class="st" aria-hidden="true">?</span><b>' + esc(t('design.proj.' + j.p + '.t')) + '</b><span class="small muted">' + esc(t('build.need.' + j.need + '.d')) + '</span></button></li>').join('') + '</ul>');
    /* never a list of every question: the ones you have met, as strands you can pick up again, one way to meet the
       next, and the ones people asked. Only the strand you followed last shows what lies underneath. */
    let met = '';
    if (strands.length) met += '<h3>' + esc(t('page.questions.met')) + '</h3>' + strands.slice().reverse().map(th => { const ds = V.S.met[th].filter(d => Game.trail(th).includes(d)), d = ds[ds.length - 1], key = th + '.' + d;
      return '<div class="strand" style="--qc:' + qColor(key) + '"><a class="q" href="' + esc(follow(key)) + '">' + esc(t('stop.' + key + '.q')) + '</a><div class="chips">' + ds.map(x => '<a class="chipb" href="' + esc(follow(th + '.' + x)) + '">' + esc(t('depth.' + x + '.name')) + '</a>').join('') + '</div>' +
        (th === last && rootShown(V.S.met[th], Game.didOn(V.S, th)) ? '<p class="small muted">' + esc(t('ui.rootOf')) + ' <em class="rootq">' + esc(t('thread.' + th + '.root')) + '</em></p>' : '') + '</div>'; }).join('');
    const bk = Game.BEACON[Game.STATION[Game.chipAt(V.S)]];
    met += '<h3>' + esc(t(strands.length ? 'page.questions.next' : 'page.questions.first')) + '</h3><div class="qgrid">' +
      '<a class="qcard" href="' + esc(followW(bk)) + '" style="--qc:' + qColor(bk) + '"><span class="kicker">' + esc(t('map.' + Game.STATION[Game.chipAt(V.S)] + '.t')) + '</span><span class="q">' + esc(t('stop.' + bk + '.q')) + '</span><span class="small muted">' + esc(t('sheet.follow')) + '</span></a></div><p class="small muted">' + esc(t('page.questions.where')) + '</p>';
    /* what you looked for and found at a level: where, what you looked for, and the question it led into */
    const found = Object.keys(SEEK).filter(lv => foundAt(V.S.looked, lv));
    if (found.length) met += '<h3>' + esc(t('seek.log')) + '</h3><div class="seeklog">' + found.map(lv => { const Q = SEEK[lv];
      return '<div class="strand" style="--qc:' + qColor(Q.ask) + '"><a class="kicker" href="' + esc(Q.at) + '">' + esc(V.seekWhere(lv)) + '</a><p class="small muted">' + esc(t('seek.' + lv + '.find')) + '</p><a class="q" href="' + esc(follow(Q.ask)) + '">' + esc(t('stop.' + Q.ask + '.q')) + '</a></div>'; }).join('') + '</div>';
    /* what you did on a core question's card (#549): the design kept, the line drawn, each leading back to its card */
    const cards = Game.cardsKept(localStorage), cw = c => (c.q === 'human' ? t('page.log.card.human', { n: c.n }) : isFinite(c.years) ? t('page.log.card.moore', { n: +c.years.toPrecision(2) }) : t('page.log.card.mooreNever'));
    if (cards.length) met += '<h3>' + esc(t('page.log.cards')) + '</h3><div class="seeklog">' + cards.map(c => '<div class="strand"><a class="q" href="' + esc(c.href) + '">' + esc(t(QUESTIONS.find(x => x.id === c.q).word)) + '</a><p class="small muted">' + esc(cw(c)) + '</p></div>').join('') + '</div>';
    /* what people and agents asked: the latest three, the rest folded */
    const asked = C.W.entries.filter(e => e.kind === 'question').slice().reverse();
    met += '<h3>' + esc(t('page.questions.asked')) + '</h3>' + (asked.length ? asked.slice(0, 3).map(V.askedHtml).join('') + (asked.length > 3 ? '<details class="yl-more"><summary class="small">' + esc(t('page.log.more', { n: asked.length - 3 })) + '</summary>' + asked.slice(3).map(V.askedHtml).join('') + '</details>' : '') : '<p class="small muted">' + esc(t('page.questions.none')) + '</p>');
    V.page.innerHTML = '<div class="inner"><article class="ylog logpage">' + head + '<div class="yl-cols"><section class="yl-did"><h2>' + esc(t('page.log.did')) + '</h2>' + did + '</section><section class="yl-met"><h2>' + esc(t('page.log.met')) + '</h2>' + met + '</section></div></article></div>';
    V.page.hidden = false; V.page.scrollTop = 0;
    if (k0 === 'challenges') requestAnimationFrame(() => { const el = $('log-challenges'); if (el) V.page.scrollTop += el.getBoundingClientRect().top - V.page.getBoundingClientRect().top - 96; });
  }
  /* reading: every experiment as a document (src/v2/read.js), over the island; the index is the questions and
     challenges there are, by what can be done with them now */
  function showRead(id) {
    if (!FACT) { facts().then(() => { if (V.partsOf(location.hash)[0] === 'read') showRead(id); }); return; }
    const ctx = { S: V.S, FACT, titleOf, chOf: V.chOf, didOn: Game.didOn };
    V.page.innerHTML = '<div class="inner">' + (id ? Read.experimentHtml(id, ctx) : Read.indexHtml()) + '</div>';
    V.page.classList.add('reading'); V.page.hidden = false; V.page.scrollTop = 0;
  }
  V.page.addEventListener('input', e => { const f = e.target.closest('[data-readfind]'); if (f) Read.filterIndex(V.page, f.value); if (e.target.matches('[data-cyear]')) copiesInput(e.target); if (e.target.matches('[data-forms] [data-fcode]')) formsInput(e.target); if (e.target.matches('[data-tune] [data-tin]')) tuneType(e.target); });   /* i18n-ok: selectors */
  V.page.addEventListener('click', e => { const b = e.target.closest('[data-copies] [data-cp]'); if (b) copiesInput(b); const w = e.target.closest('[data-walls] [data-wk], [data-walls] [data-wrow]'); if (w) wallsInput(w, V.S.chip); const f = e.target.closest('[data-forms] [data-fjob], [data-forms] [data-fver], [data-forms] [data-fedit], [data-forms] [data-fsig]'); if (f) formsInput(f); const pl = e.target.closest('[data-plan] [data-pk2]'); if (pl) planInput(pl, V.S.chip); const ck = e.target.closest('[data-clock] [data-clk], [data-clock] [data-clkref]'); if (ck) clockInput(ck, V.S.chip); const sb = e.target.closest('[data-side] [data-sbk]'); if (sb) sideInput(sb); const sw = e.target.closest('[data-swarm] [data-swk]'); if (sw) swarmInput(sw); const tn = e.target.closest('[data-tune] [data-tk], [data-tune] [data-tplane]'); if (tn) tuneInput(tn, e); });   /* i18n-ok: a selector */
  /* machines from shared blocks (src/v2/machines.js): a need, its machine on the stage, its layers, an agent that
     assembles it, and its challenge in Do (sub: 'do' or a layer) */
  function showMachines(need, sub) {
    V.page.innerHTML = '<div class="inner"><div data-machines></div></div>';
    V.page.hidden = false; V.page.scrollTop = 0;
    /* the claims behind new matter link to their sources in facts.json: drawn at once, and again when the facts arrive */
    const draw = () => { const el = V.page.querySelector('[data-machines]'); if (el && V.partsOf(location.hash)[0] === 'machines') machinesView(el, { need, sub, FACT, go: (id, to) => { location.hash = '#/machines/' + id + (to ? '/' + to : ''); },
      /* an attempt of yours joins the lab's curve as a draft, with its slip into the ledger */
      world: () => Game.world(V.S), keep: (id, plan, box) => keep(V.S, { kind: 'try', machine: id, plan, words: '' }, 'machine ' + id, signOf(box)),
      slip: id => slipHtml(V.S, id), slipClick: (ev, done) => slipClick(ev, V.S, () => { V.save(); V.refresh(true); done(); }), refusal, signHtml: () => signHtml(V.S),
      /* a need's every goal won: its challenge is won, the island grows (#674) */
      won: id => { const c = Game.CHALLENGES.find(x => x.machine === id); if (!c || V.S.done[c.id]) return; V.S.done[c.id] = true; V.save(); V.won(c); } }); };
    draw(); if (!FACT) facts().then(draw);
  }
  /* a world (src/v2/worlds.js): one core question, a reading page made from its document, opened from a lens's Read more or
     by name from Your log (there is no list of the worlds); #/w/<id>/q<n> opens a question inside */
  /* where a world's questions are asked on the island: each part or level whose question belongs to it, as an address */
  const ISLE_OF = { test: ['test', null], pkg: ['port', null], ship: ['port', null] };
  function islandOf(id) {
    const seen = new Set(), out = [], depths = new Set([...Object.values(V.PARTS).flatMap(P => P.list), ...Object.values(Game.INSIDE).flatMap(L => L.map(l => l.depth))]);
    depths.forEach(d => stopsAt(d).filter(k => k.startsWith(id + '.')).forEach(k => { let href = null, label = null;
      const P = Object.keys(V.PARTS).find(pl => V.PARTS[pl].list.includes(d));
      if (P) { href = '#/place/' + P + '/' + d; label = t('map.' + P + '.t') + ' · ' + V.PARTS[P].name(d); }
      else if (ISLE_OF[d]) { href = '#/place/' + ISLE_OF[d][0]; label = t('map.' + ISLE_OF[d][0] + '.t') + ' · ' + t('depth.' + d + '.name'); }
      else { const pl = Object.keys(Game.INSIDE).find(p2 => Game.INSIDE[p2].some(l => l.depth === d));
        if (pl) { href = V.levelHref(pl, Game.INSIDE[pl].find(l => l.depth === d)); label = t('map.' + pl + '.t') + ' · ' + t('depth.' + d + '.name'); } }
      if (href && !seen.has(href)) { seen.add(href); out.push({ href, label, q: t('stop.' + k + '.q') }); } }));
    return out;
  }
  /* a question met at its place, opened in its world: where it was met (with the way back there and the picture it is
     asked in), the question, what to notice, what is tried and what people asked, all kept as before */
  function arriveHtml(th, d) {
    const back = islandOf(th).find(x => x.q === t('stop.' + th + '.' + d + '.q'));
    return '<p class="kicker warrk">' + (back ? '<a href="' + esc(back.href) + '">← ' + esc(back.label) + '</a> · ' : '') + '<a href="' + esc(Game.askHref(th + '.' + d)) + '">' + esc(t('world.inPicture')) + '</a></p>' + stopHtml(th, d, followW);
  }
  function showWorld(id, at, d) {
    if (!WORLD_IDS.includes(id)) { location.hash = '#/'; return; }
    const atStop = at === 'at' && d && Game.trail(id).includes(d) ? d : null;
    if (atStop) { nowStop = { th: id, d: atStop }; askOpen = false; askNo = null; askVals = { q: '', noticed: '' }; const was = V.S.met[id] || []; delete V.S.met[id]; V.S.met[id] = [...new Set([...was, atStop])]; V.save(); }
    const q = /^q(\d+)$/.exec(at || ''), shown = location.hash;
    V.page.innerHTML = '<div class="inner"><p class="muted">' + esc(t('world.loading')) + '</p></div>';
    V.page.classList.add('reading'); V.page.hidden = false; V.page.scrollTop = 0;
    const draw = P => { if (location.hash !== shown) return;
      V.page.innerHTML = '<div class="inner">' + Worlds.worldHtml(id, P, { chip: V.S.chip, q: q ? +q[1] : null, island: islandOf(id), arrive: atStop ? arriveHtml(id, atStop) : null }) + '</div>';
      swarmStart(V.page);
      const el = q && V.page.querySelector('#q' + q[1]); if (el) el.scrollIntoView({ block: 'center' }); };
    const go = () => Worlds.loadWorld(id).then(draw, () => { V.page.querySelector('.inner').innerHTML += '<p>' + esc(t('world.missing')) + '</p>'; });
    if (!FACT) facts().then(go); else go();
  }
  V.page.addEventListener('click', e => { const b = e.target.closest('[data-probe] [data-pk]'); if (b) Read.probePick(b, V.S.chip); });   /* i18n-ok: a selector */
  /* jump: type a name, go to its address. Every place, level and challenge, and the two pages; the list is never
     shown whole, only what matches */
  const jumpIndex = () => Game.PLACES.map(p => ({ name: t('map.' + p + '.t'), kind: V.kickerOf(p), href: '#/place/' + p }))
    .concat(Object.entries(Game.INSIDE).flatMap(([p, L]) => L.filter(l => p === 'datacentre' || !Game.SHARED.includes(l.depth)).map(l => ({ name: t('depth.' + l.depth + '.name'), kind: t('map.' + p + '.t'), href: V.levelHref(p, l) }))),
      Game.CHALLENGES.map(c => ({ name: titleOf(c), kind: V.whereOf(c), href: V.doHref(c) })),
      Game.firstPage(localStorage).map(c => ({ name: t('hd.ch.' + c.id), kind: t('page.log.hold'), href: c.href })),
      /* each world, a reading page, by its question (#305) */
      WORLD_IDS.map(id => ({ name: t('thread.' + id + '.root'), kind: t('jump.world'), href: '#/w/' + id })),
      [{ name: t('look.plan.t'), kind: t('map.lab.t'), href: '#/build' }, { name: t('nav.challenges'), kind: t('loop.log'), href: '#/challenges' }, { name: t('loop.outShort'), kind: t('nav.ecosystem'), href: '#/ecosystem' }]);
  V.page.addEventListener('input', e => { const f = e.target.closest('[data-jump]'); if (!f) return; const q = f.value.trim().toLowerCase(), R = q ? jumpIndex().filter(x => x.name.toLowerCase().includes(q)).slice(0, 8) : [];
    V.page.querySelector('[data-jumpres]').innerHTML = R.map(x => '<a class="jumpto" href="' + esc(x.href) + '"><b>' + esc(x.name) + '</b><span class="small muted">' + esc(x.kind) + '</span></a>').join('') || (q ? '<p class="small muted">' + esc(t('jump.none')) + '</p>' : ''); });
  V.page.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('[data-jump]')) { const a = V.page.querySelector('.jumpto'); if (a) location.hash = a.getAttribute('href'); } });
  V.page.addEventListener('click', e => {
    const o = e.target.closest('[data-open]'); if (o) { const ch = V.chOf(o.dataset.open); if (ch) location.hash = V.doHref(ch); return; }
    if (slipClick(e, V.S, redraw => { V.save(); V.refresh(true); if (redraw) showPage(V.pageNow); })) return;
    const j = e.target.closest('[data-job]'); if (j) location.hash = '#/do/' + encodeURIComponent('job:' + j.dataset.job);
  });
  /* the ecosystem: fly out to the islands; the sheet tells what lies beyond */
  function showEcosystem() {
    V.map && V.map.ecosystem(); $('outbtn').hidden = true;
    $('hero').classList.add('away'); V.sheet.onclick = null; V.sheet.oninput = null;
    V.sheet.innerHTML = '<button type="button" class="x" data-close aria-label="' + esc(t('sheet.close')) + '">×</button><p class="kicker">' + esc(t('nav.ecosystem')) + '</p><h2>' + esc(t('page.ecosystem.title')) + '</h2><p>' + esc(t('page.ecosystem.lead')) + '</p>' +
      '<div class="isles">' + ['phones', 'cars', 'tools', 'materials', 'power', 'idea'].map(id => '<button type="button" class="isle" data-place="' + id + '" title="' + esc(t('map.' + id + '.d')) + '"><b>' + esc(t('map.' + id + '.t')) + (V.S.done[{ phones: 'phone', cars: 'car' }[id]] ? ' ✓' : '') + '</b><span class="small muted">' + esc(t('map.' + id + '.role')) + '</span></button>').join('') + '</div>' +
      '<a class="look wfgo" href="#/whatif"><b>' + esc(t('whatif.ui.kicker')) + '</b><span class="small">' + esc(t('whatif.ui.title')) + '</span></a>' +
      '<p class="kicker">' + esc(t('page.ecosystem.world')) + '</p><a class="look" href="#/supply"><b>' + esc(t('page.ecosystem.map')) + '</b><span class="small">' + esc(t('page.ecosystem.mapD')) + '</span><span class="small muted">' + esc(t('game.current')) + '</span></a>' +
      '<div class="debate2"><b>' + esc(t('debate.supply.t')) + '</b><span class="small">' + esc(t('debate.supply.q')) + '</span></div>';
    V.sheet.hidden = false; V.cur = null;
  }

  /* What if? between the islands: the levers in the sheet (a bench at the side on a desktop), the world answering */
  
  function showWhatif(lever) {
    V.map && V.map.whatifView(); $('outbtn').hidden = true; $('hero').classList.add('away');
    V.sheet.classList.remove('inside', 'part'); V.sheet.classList.add('whatif'); V.sheet.innerHTML = ''; V.sheet.hidden = false; V.cur = null;
    V.wf = whatifView(V.sheet, { S: V.S, save: V.save, map: V.map, name: id => t('map.' + id + '.t'), close: () => { location.hash = '#/ecosystem'; } });
    if (lever) V.wf.lever(lever);
  }
  function leaveWhatif() { if (!V.wf && !V.sheet.classList.contains('whatif')) return; V.wf = null; V.map && V.map.whatif(null); V.sheet.classList.remove('whatif'); V.sheet.oninput = null; V.sheet.onchange = null; V.sheet.onclick = null; V.sheet.hidden = true; V.sheet.innerHTML = ''; }

  /* ---- following a question: one stop of a thread's trail, in the dock of the view that shows its level ---- */
  /* the figures behind a stop, each with its source, kind and the date it was checked (src/data/facts.json) */
  let FACT = null;
  const facts = () => loadFacts().then(F => (FACT = F));
  const ext = (href, html) => '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + html + '</a>';
  const figuresHtml = key => { const fs = (FIGURES[key] || []).map(id => FACT && FACT[id]).filter(Boolean); if (!fs.length) return '';
    return '<p class="kicker">' + esc(t('trail.figures')) + '</p><ul class="figs2">' + fs.map(f => '<li><b>' + esc(f.value) + '</b> ' + esc(f.label) + '<span class="small muted"> · ' + ext(f.url, esc(f.source)) + ' · ' + esc(t('trail.checked', { kind: t('fact.' + f.kind), date: fmtDate(f.verified) })) + '</span></li>').join('') + '</ul>'; };
  /* a real case that happened at this stop: what, why, and what came after, with its source */
  const casesHtml = key => CASES.filter(c => c.stop === key).map(c => '<details class="case2"><summary><span class="kicker">' + esc(t('trail.case', { year: c.year })) + '</span> <b>' + esc(t('case.' + c.id + '.t')) + '</b></summary>' +
    ['what', 'why', 'after'].map(k => '<p class="small">' + esc(t('case.' + c.id + '.' + k)) + '</p>').join('') + '<p class="small muted">' + ext(c.url, esc(t('case.' + c.id + '.src'))) + '</p></details>').join('');
  let nowStop = null, askOpen = false, askNo = null, askVals = { q: '', noticed: '' };
  function stopHtml(th, d, hrefOf = Game.askHref) {
    const T = Game.trail(th), i = T.indexOf(d), key = th + '.' + d, tried = has('stop.' + key + '.tried') ? t('stop.' + key + '.tried') : null;
    const step = (j, k) => T[j] != null ? '<a class="btn' + (k === 'next' ? ' primary' : ' ghost') + '" data-key="' + k + '" href="' + esc(hrefOf(th + '.' + T[j])) + '">' + esc(t(k === 'next' ? 'trail.next' : 'trail.prev', { level: t('depth.' + T[j] + '.name') })) + '</a>' : '<span></span>';
    let h = '<div class="stopx"><p class="kicker trailk" style="--qc:' + qColor(key) + '"><span class="dotq"></span>' + esc(t('trail.k', { level: t('depth.' + d + '.name') })) + '</p>';
    h += '<p class="line trailq">' + esc(t('stop.' + key + '.q')) + '</p><p class="small">' + esc(t('stop.' + key + '.note')) + '</p>';
    /* what you can do about it: the challenges that open this question, and the open things of the ledger that sit here */
    const dos = Game.doAtStop(key, V.S);
    if (dos.length) h += '<div class="stopdo">' + dos.slice(0, 4).map(x => x.ch ? '<a class="dochip' + (V.S.done[x.ch.id] ? ' done' : '') + '" href="' + esc(V.doHref(x.ch)) + '"><span class="kicker">' + esc(t(V.S.done[x.ch.id] ? 'trail.did' : x.ch.kind === 'break' ? 'trail.open' : 'trail.do')) + '</span><b>' + esc(titleOf(x.ch)) + '</b></a>'
      : '<a class="dochip engine" target="_blank" rel="noopener" href="' + esc(REPO + '/issues/new?' + new URLSearchParams({ template: 'need.yml', title: t('game.engineFor', { piece: t('build.need.' + x.engine + '.t') }) })) + '"><span class="kicker">' + esc(t('trail.open')) + '</span><b>' + esc(t('trail.engine', { piece: t('build.need.' + x.engine + '.t') })) + '</b></a>').join('') + '</div>';
    if (Array.isArray(tried)) h += '<details class="more2"><summary>' + esc(t('trail.tried')) + '</summary><ul class="tried2">' + tried.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></details>';
    h += casesHtml(key) + figuresHtml(key);
    /* the questions that meet this one on a part they share: a way across, not only down */
    const X = Game.across(key);
    if (X.length) h += '<details class="more2"><summary>' + esc(t('trail.across', { n: X.length })) + '</summary>' + X.map(k2 => '<a class="askline" href="' + esc(hrefOf(k2)) + '" style="--qc:' + qColor(k2) + '"><span class="q">' + esc(t('stop.' + k2 + '.q')) + '</span></a>').join('') + '</details>';
    /* the work done for this question, by people and agents: evidence, never an answer */
    const WK = Game.workAt(key, V.S);
    if (WK.length) h += '<details class="more2"><summary>' + esc(t('trail.work', { n: WK.length })) + '</summary><p class="small muted">' + esc(t('trail.workD')) + '</p>' + WK.map(e => '<p class="small"><span class="made ' + esc(e.made) + '"></span> ' + esc(Game.entryWords(e, V.S)) + ' <span class="muted">· ' + byLine(e) + '</span></p>').join('') + '</details>';
    /* what people have asked under it, and a place for yours */
    const A = Game.askedAt(key, V.S);
    h += '<details class="more2 asked"' + (A.some(e => e.draft) || askOpen ? ' open' : '') + '><summary>' + esc(t(A.length ? 'trail.asked' : 'trail.askedNone', { n: A.length })) + '</summary>' + A.map(V.askedHtml).join('') +
      (askOpen ? '<div class="askform"><label><span class="kicker">' + esc(t('ask.q')) + '</span><input type="text" data-askq maxlength="160" value="' + esc(askVals.q) + '" placeholder="' + esc(t('ask.qPh')) + '"></label><label><span class="kicker">' + esc(t('ask.noticed')) + '</span><input type="text" data-asknoticed maxlength="240" value="' + esc(askVals.noticed) + '" placeholder="' + esc(t('ask.noticedPh')) + '"></label>' +
        signHtml(askVals.sign ? Object.assign({}, V.S, { name: askVals.sign.by, github: askVals.sign.github }) : V.S, askVals.sign && askVals.sign.made) + (askNo ? '<p class="small bad">' + esc(askNo) + '</p>' : '') + '<div class="acts"><button type="button" class="btn primary" data-askkeep>' + esc(t('ask.keep')) + '</button><span class="small muted">' + esc(t('ask.rule')) + '</span></div></div>'
        : '<button type="button" class="btn" data-askown>' + esc(t('ask.own')) + '</button>') + '</details>';
    /* the question behind the question: one root at a time, once two of its stops have been met, or one after you
       have done something about it */
    if (rootShown(V.S.met[th], Game.didOn(V.S, th))) h += '<div class="root2"><p class="small muted">' + esc(t('ui.rootOf')) + '</p><p class="rootq">' + esc(t('thread.' + th + '.root')) + '</p><p class="small muted">' + esc(t('ui.behind')) + ' <em>' + esc(t('thread.' + th + '.behind')) + '</em></p></div>';
    return h + '<div class="nav"><span class="navl">' + step(i - 1, 'back') + '<button type="button" class="btn ghost" data-leave>' + esc(t('trail.leave')) + '</button></span>' + step(i + 1, 'next') + '</div></div>';
  }
  function askStop(th, d, again) {
    if (!Game.trail(th).includes(d)) return;
    if (!again) { askOpen = false; askNo = null; askVals = { q: '', noticed: '' }; }
    nowStop = { th, d };
    /* the questions you have met stay met (your state), and the strand you followed last goes to the end */
    const was = V.S.met[th] || []; delete V.S.met[th]; V.S.met[th] = [...new Set([...was, d])]; V.save();
    if (!FACT) return facts().then(() => askStop(th, d, again));
    /* met in its world: the block at the top of the world's page */
    const arrive = !V.page.hidden && V.page.querySelector('[data-arrive]');
    if (arrive && location.hash === '#/w/' + th + '/at/' + d) { arrive.innerHTML = arriveHtml(th, d); return; }
    const html = stopHtml(th, d);
    const fr = !V.vui.hidden ? V.diveFrame : !V.cui.hidden ? V.chipFrame : !V.pui.hidden ? V.dcFrame : !V.fui.hidden ? V.phFrame : !V.kui.hidden ? V.caFrame : !V.sui.hidden ? V.swFrame : !V.bui.hidden ? V.boardFrame : null;
    if (fr) {
      fr.stop(html);
      /* on the flat dive, the question's parts light up on the picture */
      if (fr === V.diveFrame && V.dive && V.dive.setThread) { V.diveThread = th; V.dive.setThread(th); }
      if (fr === V.diveFrame) requestAnimationFrame(V.diveInset);
      return;
    }
    /* a level met at its place on the island: the question in the island's dock */
    V.sheet.onclick = null; V.sheet.oninput = null;
    V.sheet.innerHTML = '<button type="button" class="x" data-close aria-label="' + esc(t('sheet.close')) + '">×</button>' + html;
    V.sheet.hidden = false; V.sheet.scrollTop = 0; $('hero').classList.add('away');
  }
  /* asking your own, under the question in view: it is checked for a home and a question's form, kept as yours, and
     the slip leads into the ledger */
  document.addEventListener('click', e => {
    const box = e.target.closest('.stopx'); if (!box || !nowStop) return;
    const again = () => askStop(nowStop.th, nowStop.d, true);
    if (e.target.closest('[data-askown]')) { askOpen = true; again(); const f = document.querySelector('.stopx [data-askq]'); if (f) f.focus(); return; }
    if (e.target.closest('[data-askkeep]')) {
      /* the signature is kept with the words: a refusal draws the form again, and never empties the name typed in it */
      askVals = { q: box.querySelector('[data-askq]').value.trim(), noticed: box.querySelector('[data-asknoticed]').value.trim(), sign: signOf(box) };
      const key = nowStop.th + '.' + nowStop.d, k = keep(V.S, { kind: 'question', at: nowStop.d, under: key, q: askVals.q, noticed: askVals.noticed }, askVals.q.split(/\s+/).slice(0, 5).join(' '), askVals.sign);
      if (k.ok) { askOpen = false; askNo = null; askVals = { q: '', noticed: '' }; V.kept(k.e); } else askNo = refusal(k.r);
      return again();
    }
    if (slipClick(e, V.S, redraw => { V.save(); V.refresh(true); if (redraw) again(); })) return;
  });
  /* ---- the questions from the field (src/data/questions.js, src/v2/field.js): one opens in the card of the view
     you are in, or in the island's dock; a leak is raised when you cross its seam, the first time, and then waits
     under Ask at its home ---- */
  const frameNow = () => (!V.vui.hidden ? V.diveFrame : !V.cui.hidden ? V.chipFrame : !V.pui.hidden ? V.dcFrame : !V.fui.hidden ? V.phFrame : !V.kui.hidden ? V.caFrame : !V.sui.hidden ? V.swFrame : !V.bui.hidden ? V.boardFrame : null);
  function openField(id) {
    V.hideSeam(); const html = Field.fieldHtml(id); if (!html) return;
    if (!V.S.crossed[id]) { V.S.crossed[id] = true; V.save(); }
    const fr = frameNow(); if (fr) return fr.stop(html);
    V.sheet.onclick = null; V.sheet.oninput = null; V.cur = null;
    V.sheet.innerHTML = '<button type="button" class="x" data-close aria-label="' + esc(t('sheet.close')) + '">×</button>' + html;
    V.sheet.classList.remove('mover', 'part', 'inside'); V.sheet.hidden = false; V.sheet.scrollTop = 0; $('hero').classList.add('away'); V.hud();
  }
  /* the energy puzzle, offered where it runs through (the fetch seam, the questions on it, energy per token): the lens
     on the dive, Follow the joule (src/v2/joule.js), at the level named, or where you are in the dive */
  document.addEventListener('click', e => {
    const j = e.target.closest('[data-joule]'); if (!j) return;
    V.S.joule.on = true; V.save(); V.hideSeam();
    if (V.Joule && !V.vui.hidden && V.flatKind === 'dive' && V.diveWorld === 'datacentre') { e.preventDefault(); return V.Joule.on(true); }
    if (j.tagName !== 'A') location.hash = '#/dive/' + (j.dataset.joule || 'chip');   /* i18n-ok */
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-seamx]')) return V.hideSeam();
    const f = e.target.closest('[data-field]'); if (f) { e.preventDefault(); return openField(f.dataset.field); }
    if (!e.target.closest('[data-fieldleave]')) return;
    const fr = frameNow(); if (fr) fr.look(); else V.closeSheet();
  });
  /* leaving a question: back to the view's own words */
  document.addEventListener('click', e => { const l = e.target.closest('[data-leave]'); if (!l) return;
    /* in a world's page, leaving the question goes on to the world it belongs to */
    if (l.closest('[data-arrive]')) { const w = V.page.querySelector('.warrnext'); if (w) w.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const fr = !V.vui.hidden ? V.diveFrame : !V.cui.hidden ? V.chipFrame : !V.pui.hidden ? V.dcFrame : !V.fui.hidden ? V.phFrame : !V.kui.hidden ? V.caFrame : !V.sui.hidden ? V.swFrame : !V.bui.hidden ? V.boardFrame : null;
    if (fr) { if (fr === V.diveFrame && V.dive) { V.diveThread = null; V.dive.setThread(null); } fr.look(); } else V.closeSheet(); });
}
