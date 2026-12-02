/* the labs section's check of the lab junction (src/data/labs/junction.js): its challenge played to its win on the
   labs' flat page in Do mode (scripts/smoke/labs.mjs gives the page and the moves). The defaults (10^17 on both sides)
   break down before 10 V; a lighter n side holds it, tested at -10 V and then at +0.7 V. */
export default async ({ fp, adr, inDo, playLab, problems, tag }) => {
  await playLab('diode', "SET('#jn-na', 17); SET('#jn-nd', 16); SET('#jn-v', -10); SET('#jn-v', 0.7)", 'One way through');
};
