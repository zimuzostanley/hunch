// Chapters 1 to 15 of the full subject. Each a-NN.js exports
//   skills  = [skill, ...]                          new skills, or more levels for a skill that exists (same id)
//   swap    = { 'old-id': { 1650: [1400, 60, make] } }  a level that takes the place of an older one (by its rating); null drops it
//   lessons = { 'old-id': '3.1' }                   the lesson an older skill goes with
import * as a01 from './a-01.js';
import * as a02 from './a-02.js';
import * as a03 from './a-03.js';
import * as a04 from './a-04.js';
import * as a05 from './a-05.js';
import * as a06 from './a-06.js';
import * as a07 from './a-07.js';
import * as a12 from './a-12.js';
import * as a14 from './a-14.js';

const all = { 1: a01, 2: a02, 3: a03, 4: a04, 5: a05, 6: a06, 7: a07.ch7, 8: a07.ch8, 9: a07.ch9, 10: a07.ch10, 11: a07.ch11, 12: a12.ch12, 13: a12.ch13, 14: a14.ch14, 15: a14.ch15 };
export const skills = Object.fromEntries(Object.entries(all).map(([n, m]) => [n, m.skills ?? []]));
export const swap = Object.assign({}, ...Object.values(all).map((m) => m.swap ?? {}));
export const lessons = Object.assign({}, ...Object.values(all).map((m) => m.lessons ?? {}));
