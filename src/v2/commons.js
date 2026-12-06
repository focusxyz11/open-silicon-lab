/* The commons in the chip world: how something you did becomes an entry of the ledger (src/engines/ledger.js),
   and how the ledger is read on a page. Shared by the challenge player, a question's dock and the Build page.

   An entry of yours is first a draft, kept in your browser (S.drafts) and drawn on the island as yours. The slip
   says what the check found and gives the one link that opens it on GitHub as a new file in a pull request: no
   account with the lab, no server. Until it is merged only you see it, and the slip says so. An entry that names a
   part offers that part's model card and lineage under its slip (#961, below). */
import { esc } from '../core/esc.js';
import { t, needWords } from '../core/i18n.js';
import { needStyles } from '../core/styles.js';
import { draft, tryEntry, fileOf, proposeUrl, ledger } from '../engines/ledger.js';
import { isPart } from '../engines/lineage.js';
import { checkable, partIdOf } from '../engines/reality.js';
import { NEEDS } from '../data/build.js';

const MADE = ['person', 'ai', 'both'], USE = { person: 'you', ai: 'ai', both: 'both' };

/* who signs: a name, and who made it. How AI was used starts as one of three plain sentences (the file can say more). */
export function signHtml(S, made) {
  return '<div class="sign"><label><span class="kicker">' + esc(t('ledger.sign.name')) + '</span><input type="text" data-sign maxlength="40" autocomplete="nickname" value="' + esc(S.name || '') + '" placeholder="' + esc(t('ledger.sign.ph')) + '"></label>' +
    '<label><span class="kicker">' + esc(t('ledger.sign.gh')) + '</span><input type="text" data-gh maxlength="39" autocomplete="username" spellcheck="false" value="' + esc(S.github || '') + '" placeholder="' + esc(t('ledger.sign.ghPh')) + '"></label>' +
    '<label><span class="kicker">' + esc(t('ledger.sign.made')) + '</span><select data-made>' + MADE.map(k => '<option value="' + k + '"' + (k === (made || 'person') ? ' selected' : '') + '>' + esc(t('build.aiUse.' + USE[k])) + '</option>').join('') + '</select></label></div>';
}
export const signOf = el => { const n = el.querySelector('[data-sign]'), m = el.querySelector('[data-made]'), gh = el.querySelector('[data-gh]'); return { by: n ? n.value.trim() : '', made: m ? m.value : 'person', github: gh ? gh.value.trim().replace(/^@/, '') : '' }; };

/* make a draft from what was done, check it against the ledger and your other drafts, and keep it if it passes */
export function keep(S, fields, name, sign) {
  const made = MADE.includes(sign.made) ? sign.made : 'person';
  const e = draft(Object.assign({}, fields, { by: sign.by, made, ai: made === 'person' ? '' : t('build.aiUse.' + USE[made]) }, sign.github ? { github: sign.github } : {}), sign.by + ' ' + name);
  Object.keys(e).forEach(k => { if (e[k] == null) delete e[k]; });
  const mine = (S.drafts || []).filter(d => !ledger().some(x => x.id === d.id));
  const r = tryEntry(e, mine);
  if (r.ok) { S.name = sign.by; if (sign.github) S.github = sign.github; S.drafts = mine.concat(e); }
  return { ok: r.ok, e, r };
}
export const refusal = r => t('ledger.no.' + r.reason, { n: r.wrong || 0, of: r.of || 0 });
export const draftOf = (S, id) => (S.drafts || []).find(d => d.id === id) || null;
const merged = id => ledger().some(x => x.id === id);

/* ---- the part an entry names (#961) ----
   A design of yours makes a part: its id is the one the ledger's checks from outside the lab name it by (reality.js
   partIdOf, the part the Reality Port's verdicts are on), for the jobs a tool outside the lab can check. Any entry may
   also name the part it is built on (from) or is evidence about (on). The slip offers that part's card, drawn by the one
   renderer every view shares (src/v2/modelcard.js, #828): loaded by dynamic import when first opened, with its words
   (atlas) and its sheet, never with the first page or its idle preload, which bring this file (tests/load.test.mjs).
   Open or shut, it stays so as a view draws the slip again; the details' toggle is heard on the document, so every view
   that shows a slip opens it the same way, whatever its own clicks do. */
const jobOf = piece => { const n = NEEDS.find(x => x.id === piece && x.engine === 'logic'); return n ? n.project : null; };
const designed = e => e.kind === 'design' && typeof e.code === 'string' && checkable(jobOf(e.piece));
const namesPart = e => !!e && (designed(e) || isPart(e.from) || isPart(e.on));
let MC = null, mcP = null, slipS = null, heard = false;
const opened = new Set();
const mcLoad = () => mcP || (mcP = Promise.all([import('./modelcard.js'), needWords('atlas'), needStyles('modelcard')]).then(([m]) => (MC = m), err => { mcP = null; throw err; }));
function partBody(e) {
  const phone = typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches, id = designed(e) ? partIdOf(jobOf(e.piece), e.code) : null;
  return (id ? (phone ? '' : '<p class="small muted">' + esc(t('ledger.slip.partLead')) + '</p>') + MC.lineHtml(id, { mine: true, phone: true }) + MC.cardHtml('design', { f: 'computed', by: 'design' }, { phone }) : '') + MC.traceHtml(e, { phone });
}
const fill = box => { const e = draftOf(slipS, box.dataset.slippart), b = box.querySelector('[data-slipbody]'); if (e && b && MC) b.innerHTML = partBody(e); };
function heardToggle(ev) {
  const box = ev.target; if (!box || typeof box.matches !== 'function' || !box.matches('details[data-slippart]')) return;
  if (!box.open) { opened.delete(box.dataset.slippart); return; }
  opened.add(box.dataset.slippart);
  if (MC) { if (!box.querySelector('[data-slipbody]').childElementCount) fill(box); return; }
  mcLoad().then(() => [...document.querySelectorAll('[data-slippart]')].filter(d => d.open).forEach(fill), () => { /* asked again when opened again */ });
}
function partBox(S, e) {
  if (!namesPart(e)) return '';
  slipS = S;
  if (!heard && typeof document !== 'undefined') { heard = true; document.addEventListener('toggle', heardToggle, true); }
  const open = opened.has(e.id);
  return '<details class="mc-wrap" data-slippart="' + esc(e.id) + '"' + (open ? ' open' : '') + '><summary>' + esc(t('ledger.slip.part')) + '</summary><div class="mc-body" data-slipbody>' + (open && MC ? partBody(e) : '') + '</div></details>';
}

/* the slip of an entry of yours: what it is, where it stands, and the way into the ledger */
export function slipHtml(S, id) {
  const e = draftOf(S, id); if (!e) return '';
  const f = fileOf(e), inLedger = merged(id), sent = S.sent && S.sent[id];
  return '<div class="slip' + (inLedger ? ' in' : '') + '" data-slip="' + esc(id) + '"><p class="kicker">' + esc(t(inLedger ? 'ledger.slip.in' : sent ? 'ledger.slip.sent' : 'ledger.slip.yours')) + '</p>' +
    '<p class="small">' + esc(t(inLedger ? 'ledger.slip.inD' : 'ledger.slip.d')) + '</p><p class="mono small path">' + esc(f.path) + '</p>' + (inLedger ? '' : '<p class="small muted">' + esc(t('ledger.slip.paste')) + '</p>') +
    (inLedger ? '' : '<div class="acts"><a class="btn primary" target="_blank" rel="noopener" data-send="' + esc(id) + '" href="' + esc(proposeUrl(e)) + '">' + esc(t('ledger.slip.send')) + '</a><button type="button" class="btn" data-copy="' + esc(id) + '">' + esc(t('ledger.slip.copy')) + '</button><button type="button" class="link" data-drop="' + esc(id) + '">' + esc(t('ledger.slip.drop')) + '</button></div>') + partBox(S, e) + '</div>';
}
/* the slip's buttons; returns true when it handled the click (and changed is called when your state changed) */
export function slipClick(ev, S, changed) {
  const q = s => ev.target.closest(s);
  const send = q('[data-send]'); if (send) { S.sent = S.sent || {}; S.sent[send.dataset.send] = true; changed(false); return true; }
  const copy = q('[data-copy]'); if (copy) { const e = draftOf(S, copy.dataset.copy); if (e && navigator.clipboard) navigator.clipboard.writeText(fileOf(e).text).then(() => { copy.textContent = t('ledger.slip.copied'); }, () => { /* no clipboard */ }); return true; }
  const drop = q('[data-drop]'); if (drop) { S.drafts = (S.drafts || []).filter(d => d.id !== drop.dataset.drop); if (S.sent) delete S.sent[drop.dataset.drop]; changed(true); return true; }
  return false;
}

export const byLine = e => esc(e.by) + ' · ' + esc(t('build.kind.' + e.made));
