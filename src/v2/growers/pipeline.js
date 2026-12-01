/* What the lab pipeline grows on the island (src/data/labs/pipeline.js), drawn by src/v2/map3d.js when its challenge is
   won: its place beside the studio, at: [x, z], and its model, grow(g, island), built into its group g from the island's
   palette (P), night and what pulses */
import { mat, metal, glow, box } from '../kit3d.js';

export default {
  /* no tick wasted (src/v2/labs/pipeline.js): five stages in a row on a plinth, joined by one rail, a block of work
     standing in each and none left empty */
  'studio-pipeline': { at: [-24, 8], grow: (g, { P, night, pulses }) => {
    box(g, 7.4, 0.3, 2.2, mat(P.wall), 0, 0, 0, 0.1);
    box(g, 6.8, 0.1, 0.16, metal(P.slate), 0, 0.3, 0.75, 0.02, { cast: false });
    for (let k = 0; k < 5; k++) {
      const x = -2.8 + k * 1.4;
      box(g, 1.1, 0.9, 1.3, mat(P.white), x, 0.3, -0.1, 0.1);
      const tone = [P.accent, P.good, P.warm, P.accent, P.good][k];
      const b = box(g, 0.62, 0.42, 0.62, glow(tone, night ? 1.1 : 0.55), x, 1.2, -0.1, 0.06, { cast: false });
      if (k === 2) pulses.push(b);
    }
  } }
};
