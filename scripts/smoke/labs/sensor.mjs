/* the labs section's check of the lab sensor (src/data/labs/sensor.js): its challenge played to its win on the labs'
   flat page, in Do mode (scripts/smoke/labs.mjs gives the page and the moves) */
export default async ({ fp, adr, inDo, playLab, problems, tag }) => {
  await playLab('sensor', "CL('[data-sn-where=\"detect\"]:not([aria-pressed=\"true\"])'); CL('[data-sn-res=\"high\"]:not([aria-pressed=\"true\"])'); SET('#sn-fps', 2)", 'Think before the data moves');
};
