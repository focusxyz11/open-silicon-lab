/* What the lab world grows on the island (src/data/labs/world.js), drawn by src/v2/map3d.js when its challenge is won:
   its place beside the Lab, at: [x, z], and its model, grow(g, island), built into its group g from the island's
   palette (P), night and what pulses */
import { mat, metal, glow, box } from '../kit3d.js';

export default {
  /* long enough to get good (src/v2/labs/world.js): a tall old block and, beside it, a small lit one on the same plinth */
  'lab-world': { at: [4, 16], grow: (g, { P, night, pulses }) => {
    box(g, 4.2, 0.3, 2.4, mat(P.wall), 0, 0, 0, 0.1);
    box(g, 1.3, 3.2, 1.3, metal(P.slate), -0.9, 0.3, 0, 0.08);
    const b = box(g, 0.8, 0.8, 0.8, glow(P.accent, night ? 1.1 : 0.55), 1.0, 0.3, 0.1, 0.08, { cast: false });
    pulses.push(b);
  } }
};
