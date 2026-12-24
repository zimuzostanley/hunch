// Checks for the skills of chapters 22 to 42 that live in site/books/graphs/b-*.js: { skill id: [one check per level] }.
import { fitAll } from './b-kit.js';
import c22 from './b-22.js';
import c23 from './b-23.js';
import c24 from './b-24.js';
import c25, { more as m25 } from './b-25.js';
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

export default fitAll({ ...c22, ...c23, ...c24, ...c25, ...c26, ...c27, ...c28, ...c29, ...c30, ...c31, ...c32, ...c33, ...c34, ...c35, ...c36 });
/** Checks for levels added to older skills, in the order they were added: { skill id: [check, ...] }. */
export const more = fitAll({ ...m25 });
