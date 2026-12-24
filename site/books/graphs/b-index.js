// Chapters 22 to 42: skills added to the ones in ../graphs.js, as { chapter: [skill, ...] },
// extra levels for skills that exist already, and the lesson each older skill goes with.
import c22 from './b-22.js';
import c23 from './b-23.js';
import c24 from './b-24.js';
import c25, { colours } from './b-25.js';
import c26 from './b-26.js';
import c27 from './b-27.js';
import c28 from './b-28.js';
import c29 from './b-29.js';
import c30 from './b-30.js';
import c31 from './b-31.js';
import c32 from './b-32.js';
import c33 from './b-33.js';
import c34 from './b-34.js';
import c35 from './b-35.js';
import c36 from './b-36.js';

const files = [c22, c23, c24, c25, c26, c27, c28, c29, c30, c31, c32, c33, c34, c35, c36];
export const skills = Object.fromEntries(files.map(([n, , ...s]) => [n, s]));
export const levels = { 'colour-coding': colours };
export const lessons = {
  access: '22.3', evert: '22.4', lca: '23', 'range-structures': '23.4', treewidth: '24.4', 'bag-dp': '24.2',
  'vc-kernel': '25', 'colour-coding': '25.4', feedback: '25.3',
  'euler-formula': '26', duality: '26.2', separators: '27',
  'greedy-colouring': '28', degeneracy: '28.6', trinity: '29', 'cover-lp': '29.2',
  elimination: '30.4', 'perfect-families': '30', 'quadratic-form': '31', 'spanning-trees': '31.5',
  'laplacian-spectrum': '32.1', conductance: '32', 'balanced-cuts': '33.1', rayleigh: '33',
  expansion: '34.1', 'lazy-walk': '34', resistance: '35', hitting: '35.2', 'power-iteration': '36', stationary: '36.1',
};
