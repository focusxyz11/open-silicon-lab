/* What the lab settle grows on the island (src/data/labs/settle.js), drawn by src/v2/map3d.js when its challenge is won:
   its place beside the Lab, at: [x, z], and its model, grow(g, island), built into its group g from the island's
   palette (P), night and what pulses */
import { mat, glow, box } from '../kit3d.js';

export default {
  /* spins that remember (src/v2/labs/settle.js): a slab with a five-by-five square of tiles, most lit alike as one
     stored pattern, a few the other way */
  'way-settle': { at: [-16, -1], grow: (g, { P, night, pulses }) => {
    box(g, 3.4, 0.3, 3.4, mat(P.wall), 0, 0, 0, 0.1);
    const up = glow(P.accent, night ? 1.1 : 0.55), down = mat(P.slate);
    const shape = [1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1];
    shape.forEach((v, k) => {
      const b = box(g, 0.5, v ? 0.5 : 0.25, 0.5, v ? up : down, -1.2 + (k % 5) * 0.6, 0.3, -1.2 + Math.floor(k / 5) * 0.6, 0.06, { cast: false });
      if (v && k % 4 === 0) pulses.push(b);
    });
  } }
};
