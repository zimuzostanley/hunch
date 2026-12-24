// Chapters 10 to 12, third pass. Slopes are measured from the functions; the rules are tried on real functions with the values named.
import { diff, get, maths } from './kit.js';
import { near, only, val } from './dkit.js';
import { seq } from './gkit.js';

const num = Number;
/** Values of c|x - a|, c(x - a)^{2/3}, c(x - a)^{1/3} and c(x - a)|x - a|, with real cube roots. */
const odd = (tex) => { const root = tex.match(/\^\{(\d)\/3\}/), c = tex.match(/^-?\d*/)[0], C = c === '' ? 1 : c === '-' ? -1 : num(c), m = tex.match(/x ([-+]) (\d+)/), a = m ? (m[1] === '-' ? 1 : -1) * num(m[2]) : 0, two = !root && /^-?\d*(\(x [-+] \d+\)|x)\|/.test(tex); return { a, f: (x) => { const u = x - a; return C * (root ? Math.cbrt(u) ** num(root[1]) : two ? u * Math.abs(u) : Math.abs(u)); } }; };
const sec = { '\\tan': Math.tan, '\\sec': (x) => 1 / Math.cos(x), '\\csc': (x) => 1 / Math.sin(x), '\\cot': (x) => 1 / Math.tan(x) }, put = (t, x) => val(t.replace(/\\(sec|csc|cot|tan)(\^2)? x/g, (_, f, s) => `(${(sec[`\\${f}`](x) ** (s ? 2 : 1)).toFixed(12)})`));

export default { rungs: {
  'first-principles': { 1100: (q) => { const [f, x, k, n] = get(q.ask, /\\frac\{d(\w)\}\{d(\w)\} = ([\d.]+)\$ at \$\w = (\d+)\$/); return only(q, (o) => { const at = o.match(/\d+(\.\d+)?/g); return at[0] === n && at.at(-1) === k && /about/.test(o); }) && f !== x; } },
  'what-has-a-slope': { 1200: (q) => { const { a, f } = odd(get(q.ask, /f\(x\) = (.*?)\$ at/)[0].replace(/[+-]\d+$/, (s) => (/\|x$/.test(s) ? s : ''))), h = 1e-9, R = (f(a + h) - f(a)) / h, L = (f(a - h) - f(a)) / -h, big = Math.min(Math.abs(R), Math.abs(L)) > 100; return Number(get(q.ask, /at \$x = (-?\d+)/)[0]) === a && only(q, (o) => (/corner/.test(o) ? !big && Math.abs(R - L) > 0.1 : /cusp/.test(o) ? big && R * L < 0 : /upright/.test(o) ? big && R * L > 0 : !big && Math.abs(R - L) < 0.1)); } },
  'why-the-rules-hold': {
    1200: (q) => {
      const at = num(get(q.claim, /^\$f'\((-?\d+)\)/)[0]), A = num(get(q.claim, /= (-?\d+)\$/)[0]), f = (x) => A * (x - at) + 2 * (x - at) ** 2 + 0.7;
      if (/s = f/.test(q.claim)) { const [B, s, S] = get(q.claim, /p'\(-?\d+\) = (-?\d+)\$\. Then \$s = f ([-+]) p\$ has the slope \$(-?\d+)\$/), p = (x) => num(B) * (x - at) - (x - at) ** 3, g = (x) => f(x) + (s === '+' ? 1 : -1) * p(x); return near(diff(g, at), num(S)) && seq(q, [/^Start/, /^Put \$f\$/, /^Now let/, /^As both/]); }
      const [k, s, c, S] = get(q.claim, /m\(x\) = (-?\d+)f\(x\) ([-+]) (\d+)\$ has the slope \$(-?\d+)\$/), m = (x) => num(k) * f(x) + (s === '+' ? 1 : -1) * num(c); return near(diff(m, at), num(S)) && seq(q, [/^Start/, /^The constant/, /^Take the common/, /^Now let/, /^A constant factor/]);
    },
    1600: (q) => { const [a, f, g, F, G, S] = get(q.claim, /^\$f\((-?\d+)\) = (-?\d+)\$, \$g\(-?\d+\) = (-?\d+)\$, \$f'\(-?\d+\) = (-?\d+)\$ and \$g'\(-?\d+\) = (-?\d+)\$.*slope \$(.*?)\$ at/), [x, u, v, w, z] = [a, f, g, F, G].map(num); return near(diff((t) => (u + w * (t - x)) / (v + z * (t - x)), x, 1e-3), val(S), 1e-5) && near(val(maths(q.lines[4])[1].split(' = ')[0]), val(S)) && seq(q, [/^Get rid/, /^Take slopes/, /^Solve/, /^Put/, /^At/]); },
  },
  'inverse-slopes-proved': {
    1400: (q) => { const [k, f, b, D] = get(q.claim, /^\$y = (-?\d*)(\\\w+) x([-+]\d+)?\$ has the slope \$(.*?)\$/), K = k === '' ? 1 : k === '-' ? -1 : num(k); return [0.4, 1.2, 2.2].every((x) => near(diff((t) => K * sec[f](t) + num(b ?? 0), x, 1e-3), put(D, x), 1e-6)) && seq(q, [/^Write/, /^The quotient/, /^(The top|Two minus)/, /^So the slope/, /(stays in front|That is the claim)/]); },
    1700: (q) => { const [k, f, x, D, a] = get(q.claim, /^\$(-?\d*)(\\arc\w+)(?: x|\\left\((.*?)\\right\))\$ has the slope \$(.*?)\$ for \$-?\d+ < x < (\d+)\$/), K = k === '' ? 1 : k === '-' ? -1 : num(k), F = f === '\\arcsin' ? Math.asin : Math.acos, A = num(a); return (x === undefined ? A === 1 : near(val(x, { x: A }), 1)) && [-0.6, 0.3, 0.8].every((t) => near(diff((u) => K * F(u / A), t * A, 1e-3), val(D, { x: t * A }), 1e-5)) && seq(q, [/^Put/, /^Take slopes/, /^To write/, /^On the interval/, /^So \$y'/]); },
  },
} };
