// The calculus lessons. v1 holds the first pass, one for each chapter's main idea; the files of the deeper pass add the rest.
import v1 from './calculus/v1.js';
import more from './calculus/more.js';

const all = Object.assign({}, v1, ...more);
export default Object.fromEntries(Object.keys(all).sort((a, b) => Number(a) - Number(b)).map((k) => [k, all[k]]));
