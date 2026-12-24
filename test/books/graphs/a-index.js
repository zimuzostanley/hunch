// Checks for the skills of chapters 1 to 21 that live in site/books/graphs/a-*.js: { skill id: [one check per level] }.
import * as a01 from './a-01.js';
import * as a02 from './a-02.js';
import * as a03 from './a-03.js';
import * as a04 from './a-04.js';
import * as a05 from './a-05.js';
import * as a06 from './a-06.js';
import * as a07 from './a-07.js';
import * as a08 from './a-08.js';
import * as a09 from './a-09.js';
import * as a10 from './a-10.js';

const files = [a01, a02, a03, a04, a05, a06, a07, a08, a09, a10], gather = (k) => Object.assign({}, ...files.map((m) => m[k] ?? {}));
export default gather('default');
/** Checks for levels added to older skills, in the order they were added: { skill id: [check, ...] }. */
export const more = gather('more');
/** Checks for problems mixed into an older level: { skill id: { level: check } }. */
export const also = gather('also');
