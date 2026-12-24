// Chapters 21 to 41 and the appendices of the full subject. Each b-NN.js exports
//   skills  = [skill, ...]                          new skills, or more levels for a skill that exists (same id)
//   swap    = { 'old-id': { 1650: [1400, 60, make] } }  a level that takes the place of an older one (by its rating); null drops it;
//             a function gets the older level [rating, seconds, make] and returns its replacement, so ([, s, m]) => [1400, s, m] re-rates it
//   lessons = { 'old-id': '23.1' }                  the lesson an older skill goes with
import * as c21 from './b-21.js';
import * as c22 from './b-22.js';
import * as c23 from './b-23.js';
import * as c24 from './b-24.js';
import * as c25 from './b-25.js';
import * as c26 from './b-26.js';
import * as c27 from './b-27.js';
const all = { 21: c21, 22: c22, 23: c23, 24: c24, 25: c25, 26: c26, 27: c27 };
export const skills = Object.fromEntries(Object.entries(all).map(([n, m]) => [n, m.skills ?? []]));
export const swap = Object.assign({}, ...Object.values(all).map((m) => m.swap ?? {}));
export const lessons = Object.assign({}, ...Object.values(all).map((m) => m.lessons ?? {}));
