// The lessons of the pure mathematics book. ./pure-maths/v1.js holds the first pass, one for each of its main ideas;
// ./pure-maths/a.js onwards add the rest. Helpers shared by the later files are in ./pure-maths/lib.js.
import v1 from './pure-maths/v1.js';
import a from './pure-maths/a.js';
import b from './pure-maths/b.js';
import c from './pure-maths/c.js';
import d from './pure-maths/d.js';
import e from './pure-maths/e.js';
import f from './pure-maths/f.js';
import g from './pure-maths/g.js';
import h from './pure-maths/h.js';
import i from './pure-maths/i.js';
import j from './pure-maths/j.js';
import k from './pure-maths/k.js';
import l from './pure-maths/l.js';

const all = Object.assign({}, v1, a, b, c, d, e, f, g, h, i, j, k, l);
export default Object.fromEntries(Object.keys(all).sort((x, y) => Number(x) - Number(y)).map((k) => [k, all[k]]));
