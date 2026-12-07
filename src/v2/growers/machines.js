/* What Machines from shared blocks grows on the island (src/data/blocks.js NEED_CHALLENGES, #674), drawn by
   src/v2/map3d.js when a need's challenge is won: beside the Lab, where Machines is entered, at: [x, z], and its model,
   grow(g, island), built into its group g from the island's palette (P), night and what pulses.
   Each growth is the need's own machine as a model on a plinth: one block per part (src/data/blocks.js NEEDS, so the
   model follows the need), standing taller the more of the work it does, the learner lit, the core the darkest; the
   wires between them as thin lit strips, and at one end what the machine is for: an ear's curve, a lookout mast with
   its beacon, a rover's wheels, a radio's mast, a test strip on its stand. */
import { mat, metal, glow, box, cyl, group, THREE } from '../kit3d.js';
import { needOf } from '../../data/blocks.js';

/* a part's block: its tone by what it is */
const TONE = { sensor: 'slate', probe: 'slate', learner: 'accent', memory: 'white', core: 'dark', adder: 'white', counter: 'white', voter: 'white', parity: 'white' };
function machine(g, I, id) {
  const { P, night, pulses } = I, need = needOf(id), parts = need.parts, n = parts.length;
  box(g, 5.2, 0.3, 2.6, mat(P.wall), -0.5, 0, 0, 0.1);
  box(g, 4.8, 0.1, 2.2, metal(P.dark), -0.5, 0.3, 0, 0.03);
  const at = {};
  parts.forEach((p, i) => {
    const x = -1.45 + i * (2.5 / (n - 1)), z = i % 2 ? 0.42 : -0.42, h = 0.22 + 0.14 * Math.log2(1 + p.work), s = p.block === 'core' ? 0.62 : 0.46;
    const tone = TONE[p.block] || 'white', m = tone === 'accent' ? glow(P.accent, night ? 1.2 : 0.55) : tone === 'slate' ? metal(P.slate) : mat(P[tone]);
    const b = box(g, s, h, s, m, x, 0.4, z, 0.04);
    if (tone === 'accent') pulses.push(b);
    at[p.id] = [x, z];
  });
  /* the wires the need joins, part to part (what comes in from the world is left out) */
  need.wires.forEach(([a, b]) => {
    const pa = at[a.split('.')[0]], pb = at[b.split('.')[0]]; if (!pa || !pb) return;
    const dx = pb[0] - pa[0], dz = pb[1] - pa[1], len = Math.hypot(dx, dz);
    const w = box(g, len, 0.04, 0.07, glow(P.warm, night ? 1.1 : 0.5), (pa[0] + pb[0]) / 2, 0.42, (pa[1] + pb[1]) / 2, 0.01, { cast: false });
    w.rotation.y = -Math.atan2(dz, dx);
  });
  return I;
}
/* what each machine is for, at the plinth's west end */
const FOR = {
  /* an ear's curve, as a hearing aid sits behind it */
  hearing: (g, { P }) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 32, Math.PI * 1.25), mat(P.white)); r.position.set(-2.45, 0.92, 0); r.rotation.y = Math.PI / 2; g.add(r); },
  /* a lookout mast, its beacon warm */
  wildfire: (g, { P, night, pulses }) => { cyl(g, 0.06, 0.08, 1.9, metal(P.slate), -2.45, 0.4, 0, 8); pulses.push(box(g, 0.24, 0.24, 0.24, glow(P.warm, night ? 1.6 : 0.9), -2.45, 2.3, 0, 0.05, { cast: false })); },
  /* a rover's six wheels along the plinth's sides, and its camera on a short mast */
  rover: (g, { P }) => { for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const w = cyl(g, 0.26, 0.26, 0.14, mat(P.dark), -1.4 + i * 1.4, 0, s * 1.38, 16); w.rotation.x = Math.PI / 2; w.position.y = 0.26; }
    cyl(g, 0.05, 0.06, 0.9, metal(P.slate), -2.45, 0.4, 0, 8); box(g, 0.34, 0.2, 0.22, mat(P.white), -2.45, 1.3, 0, 0.04); },
  /* a radio's mast, three short bars across it */
  radio: (g, { P, night, pulses }) => { cyl(g, 0.05, 0.07, 2.1, metal(P.slate), -2.45, 0.4, 0, 8); for (let k = 0; k < 3; k++) box(g, 0.05, 0.05, 0.7 - k * 0.18, metal(P.metal), -2.45, 1.6 + k * 0.4, 0, 0.01, { cast: false }); pulses.push(box(g, 0.14, 0.14, 0.14, glow(P.accent, night ? 1.4 : 0.8), -2.45, 2.5, 0, 0.03, { cast: false })); },
  /* a test strip upright on a short stand: its window dark, the line that shows the marker lit */
  outbreak: (g, { P, night, pulses }) => { cyl(g, 0.05, 0.07, 0.5, metal(P.slate), -2.45, 0.4, 0, 8); box(g, 0.08, 1.3, 0.42, mat(P.white), -2.45, 0.9, 0, 0.03);
    box(g, 0.1, 0.5, 0.26, mat(P.dark), -2.45, 1.35, 0, 0.02, { cast: false }); pulses.push(box(g, 0.12, 0.05, 0.22, glow(P.warm, night ? 1.5 : 0.85), -2.45, 1.62, 0, 0.01, { cast: false })); box(g, 0.12, 0.05, 0.22, mat(P.slate), -2.45, 1.48, 0, 0.01, { cast: false }); }
};
/* built at three quarters of its size, so a plinth stands in about 4 by 2 units: x from -2.3 to 1.6, z within 1.1 */
const grow = (g, I, id) => { const h = group(g); h.scale.setScalar(0.75); machine(h, I, id); FOR[id](h, I); };

export default {
  /* on the Lab's ground, south-east of the computer's floors (x up to 3, z within 4.5), clear of the plate's edge */
  'lab-hearing': { at: [5.5, 5.6], grow: (g, I) => grow(g, I, 'hearing') },
  /* south of the ground, between the cells that spike (x up to -0.9) and the processor (x from 11.3), short of the dock (z from 13.5) */
  'lab-radio': { at: [1.8, 9.6], grow: (g, I) => grow(g, I, 'radio') },
  'lab-wildfire': { at: [7.2, 9.6], grow: (g, I) => grow(g, I, 'wildfire') },
  /* and west of it, past the desk (x up to -5.5), short of the cells that spike (z from 10.7) */
  'lab-rover': { at: [-2.7, 8.2], grow: (g, I) => grow(g, I, 'rover') },
  /* east of the hearing aid's, between the arrays that compute in memory (z up to 3) and the processor (z from 10) */
  'lab-outbreak': { at: [10.5, 6.5], grow: (g, I) => grow(g, I, 'outbreak') }
};
