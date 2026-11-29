/* A git merge driver for the word files (src/i18n/<lang>/<area>.json, .gitattributes): every branch adds its new
   words at the end of the same files, so a plain line merge conflicts on almost every pair of branches. This merges
   them key by key instead: a key added on either side is kept, a key changed on one side takes that side's text, a
   key removed on one side (and unchanged on the other) goes. Only a key changed differently on both sides is a real
   conflict: ours is kept, the key is named, and the merge is left unresolved for a person to decide.
   Installed by `npm run check` (scripts/check.mjs), or by hand:
     git config merge.words.name "word files, merged key by key"
     git config merge.words.driver "node scripts/merge-words.mjs %O %A %B"
   Usage (git calls it): node scripts/merge-words.mjs <base> <ours, rewritten in place> <theirs> */
import { readFileSync, writeFileSync } from 'node:fs';

const [baseF, oursF, theirsF] = process.argv.slice(2);
const read = f => { try { return JSON.parse(readFileSync(f, 'utf8') || '{}'); } catch (e) { return null; } };
const base = read(baseF) || {}, ours = read(oursF), theirs = read(theirsF);
/* a file that is not JSON (a conflict left in it, a broken edit): leave it to git's own merge */
if (!ours || !theirs) process.exit(1);
const indent = (readFileSync(oursF, 'utf8').match(/\n( +)"/) || [, ' '])[1].length;
/* a word may be an array or an object (a list of stage names): compare by value, not by reference */
const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const out = {}, clash = [];
for (const k of Object.keys(ours)) {
  if (!(k in theirs) && k in base && same(ours[k], base[k])) continue;   // removed on their side
  out[k] = ours[k];
  if (k in theirs && !same(theirs[k], ours[k])) {
    if (same(ours[k], base[k])) out[k] = theirs[k];                       // changed on their side only
    else if (!same(theirs[k], base[k])) clash.push(k);                     // changed on both sides
  }
}
for (const k of Object.keys(theirs)) if (!(k in ours) && !(k in base && same(theirs[k], base[k]))) out[k] = theirs[k];   // added on their side
writeFileSync(oursF, JSON.stringify(out, null, indent) + '\n');
if (clash.length) { console.error('Word files: changed on both sides, ours kept, decide by hand: ' + clash.join(', ')); process.exit(1); }
