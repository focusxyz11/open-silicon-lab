/* What the lab junction grows on the island (src/data/labs/junction.js), drawn by src/v2/map3d.js when its challenge is won:
   each growth's place beside its place on the island, at: [x, z, y], and its model, grow(g, island), built into its group g
   from the island's palette and lists (the palette P, the roofs A, night, and what pulses or spins) */
import { mat, metal, glow, box, cyl } from '../kit3d.js';

export default {
  /* a probe station testing a diode: a die on its chuck, two needles on their arms, and the light that only one way lights */
  'fab-diode': { at: [17.5, -24.5], grow: (g, { P, night, pulses }) => {
    box(g, 4.6, 0.3, 3.6, mat(P.wall), 0, 0, 0, 0.1); box(g, 3.2, 0.9, 2.6, mat(P.white), 0, 0.3, 0, 0.18);
    cyl(g, 0.95, 0.95, 0.16, metal(P.dark, { roughness: 0.3 }), 0, 1.2, 0, 28); box(g, 0.7, 0.1, 0.7, metal(P.slate, { roughness: 0.35 }), 0, 1.36, 0, 0.02);
    for (const s of [-1, 1]) { box(g, 0.34, 1.3, 0.34, metal(P.slate), s * 1.35, 1.2, -0.7, 0.05); box(g, 1.2, 0.14, 0.14, metal(0x8e959e, { roughness: 0.25 }), s * 0.8, 2.36, -0.7, 0.03); box(g, 0.06, 0.9, 0.06, metal(0x8e959e), s * 0.22, 1.5, -0.7, 0.01, { cast: false }); }
    box(g, 1.6, 1.1, 0.16, mat(P.dark), 0, 1.2, 1.15, 0.05); pulses.push(box(g, 1.2, 0.7, 0.04, glow(P.accent, night ? 1.4 : 0.7), 0, 1.4, 1.24, 0.01, { cast: false })); } }
};
