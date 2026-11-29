/* Think before the data moves (the core question "Body and world", home.q.body): a phone's camera kept on to wake the
   phone when a face looks at it. Where does the thinking happen? Three ways:
     raw      the camera sends every pixel of every frame across the board to the processor, which keeps the frame in
              its memory and runs a network that looks for a face;
     changes  the camera compares each pixel with the last frame and sends only the ones that changed (with where they
              are); the processor keeps its picture up to date and looks for a face;
     detect   a small network beside the pixels looks for the face itself, and sends one short answer: a face, and
              where.
   Two dials: frames a second, and the picture's size. The figures:
     power    the energy a second, split into sensing (reading the pixels and, at the sensor, comparing or thinking),
              moving (across the board, and in and out of the processor's memory) and thinking (at the processor);
     bytes    the data moved across the board a second;
     caught   the share of faces that wake the phone: the network's recall (the share of faces it finds in a frame it
              sees) times the chance a frame is taken while the face looks (a glance lasts GLANCE seconds).
   What never leaves the sensor can never be looked at again: the sensor's network is smaller, and misses more.
   Energies are the 45 nm table the lab's engines share (src/engines/paradigms.js E16, a 16-bit word; Table I of
   arXiv:1602.04183). The rest are the model's guesses, round numbers: a word across the board costs what a word from
   off-chip memory does (both leave one chip for another); reading a pixel; the networks' sizes and recalls; the share
   of pixels that change; the glance. Pure logic, no DOM, no words. */
import { E16 } from './paradigms.js';

export const WHERE = ['raw', 'changes', 'detect'];
export const FPS = [1, 2, 5, 15, 30];
export const RES = { low: 96 * 96, high: 320 * 240 };
/* pJ: reading one pixel into a number; a 16-bit word across the board; one multiply-add at the processor and at the
   sensor (its weights mostly reused from registers: a quarter of a fetch from the local memory each) */
export const PJ = { read: 2, link: E16.dram, mem: E16.dram, macCpu: E16.mul + E16.add + E16.sram32k / 4, macSensor: E16.mul + E16.add + E16.sram4k / 4,
  /* comparing a pixel with the last frame's: read and write it in the sensor's small memory, and subtract */
  compare: 2 * E16.sram4k / 2 + E16.add };
/* multiply-adds a pixel: the processor's network and the smaller one beside the pixels */
export const MACS = { cpu: 40, sensor: 20 };
/* the share of faces each network finds in a frame it sees, at each size of picture */
export const RECALL = { cpu: { low: 0.88, high: 0.97 }, sensor: { low: 0.84, high: 0.93 } };
/* the share of pixels that change from one frame to the next; a glance at the phone, s */
export const CHANGE = 0.05, GLANCE = 0.4;
/* the goal: wake for at least 9 faces in 10, on at most 40 µW */
export const GOAL = { power: 40e-6, caught: 0.9 };

export const start = () => ({ where: 'raw', fps: 30, res: 'high' });
export function normal(o) {
  const x = o || {};
  return { where: WHERE.includes(x.where) ? x.where : 'raw', fps: FPS.includes(+x.fps) ? +x.fps : 30, res: x.res in RES ? x.res : 'high' };
}
/* one frame's energy, J, by part, and the bytes it sends across the board */
export function frameOf(where, res) {
  const N = RES[res], pj = 1e-12, words = N / 2;   /* 8-bit pixels, two to a word */
  const sense0 = N * PJ.read;
  if (where === 'raw') return { sense: sense0 * pj, move: (words * PJ.link + 2 * words * PJ.mem) * pj, think: N * MACS.cpu * PJ.macCpu * pj, bytes: N, net: 'cpu' };
  if (where === 'changes') {
    /* each changed pixel goes with its place: two words; the processor writes them into its picture and reads the
       whole picture back to look at it */
    const ch = CHANGE * N;
    return { sense: (sense0 + N * PJ.compare) * pj, move: (2 * ch * PJ.link + 2 * ch * PJ.mem + words * PJ.mem) * pj, think: N * MACS.cpu * PJ.macCpu * pj, bytes: 4 * ch, net: 'cpu' };
  }
  /* detect: the network beside the pixels; one answer of two words (a face or not, and where) */
  return { sense: (sense0 + N * MACS.sensor * PJ.macSensor) * pj, move: 2 * PJ.link * pj, think: 0, bytes: 4, net: 'sensor' };
}
export function evaluate(o) {
  const x = normal(o), f = frameOf(x.where, x.res), k = x.fps;
  const parts = { sense: f.sense * k, move: f.move * k, think: f.think * k };
  const power = parts.sense + parts.move + parts.think;
  const recall = RECALL[f.net][x.res], seen = Math.min(1, k * GLANCE), caught = recall * seen;
  const met = power <= GOAL.power + 1e-12 && caught >= GOAL.caught - 1e-9;
  return { power, parts, bytes: f.bytes * k, reach: x.where === 'raw' ? 'frames' : x.where === 'changes' ? 'changes' : 'answers', recall, seen, caught, met };
}
/* the three ways at the same dials, for the picture */
export const compare = o => Object.fromEntries(WHERE.map(w => [w, evaluate(Object.assign({}, normal(o), { where: w }))]));
