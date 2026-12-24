// Reads the facts of a question back out of its words, for the checks that work from q.data. The test compares the two,
// so a check can't quietly agree with the generator about something the player was never told.
const minus = (s) => s.replaceAll('−', '-').replace(/\((-\d+(?:\.\d+)?)\)/g, '$1');
const C = (s) => { const t = s.replace(/\s/g, '').replace(/^\+/, ''); return t === '' ? 1 : t === '-' ? -1 : Number(t); };
/** The numbers in front of the given names in a sum like 2r - 3s. */
export const lin = (expr, names) => names.map((n) => { const m = minus(expr).match(new RegExp(`([+-]?\\s*[\\d.]*)\\s*(?:\\\\vec )?${n}(?![a-z0-9^])`)); return m ? C(m[1]) : 0; });
const all = (s, re) => [...minus(s).matchAll(re)].map((m) => m.slice(1).map(Number)), one = (s, re) => { const m = minus(s).match(re); if (!m) throw new Error(`${re} is not in: ${s}`); return m.slice(1); };
const mats = (s) => [...s.matchAll(/\\begin\{[bp]matrix\}(.*?)\\end/gs)].map((m) => m[1].split('\\\\').map((w) => w.split('&').map((x) => (/^\s*-?[\d.]+\s*$/.test(x) ? Number(x) : x.trim()))));
const vecs = (s) => all(s, /\((-?\d+), (-?\d+)(?:, (-?\d+))?\)/g).map((v) => v.filter((x) => !Number.isNaN(x)));

export default {
  'vector-rules': { 2: (q) => { const [[a], [b]] = all(q.ask, /\\\|[a-z]\\\| = (\d+)/g), [x, y, e] = one(q.ask, /\\\|([a-z])\\\| = \d+\$ and \$\\\|([a-z])\\\|.*value of \$\\\|(.*?)\\\|\$/), [m, n] = lin(e, [x, y]); return { a, b, m, n }; } },
  angles: { 3: (q) => { const [[al], [be]] = all(q.ask, /(\d+)\^\\circ/g); return { al, be }; } },
  echelon: { 3: (q) => { const [k, c, a, b] = one(q.ask, /\$10\^\{-(\d+)\}x \+ (\d*)y = (-?\d+)\$, \$x \+ y = (-?\d+)\$/); return { k: +k, c: C(c), a: +a, b: +b }; } },
  'space-proofs': { 3: (q) => { const [u1, u2] = vecs(q.ask); return { u1, u2 }; } },
  independence: { 5: (q) => { const [x, y, z] = one(q.ask, /are \$(.*?)\$, \$(.*?)\$ and \$(.*?)\$ dependent/), n = ['u_1', 'u_2', 'u_3'], [p0, q1] = lin(x, n), [, p1, q2] = lin(y, n); return { p: [p0, p1, lin(z.split('+')[0], n)[2]], q: [q1, q2] }; } },
  'least-arguments': { 3: (q) => { const [c, s, d] = one(q.ask, /y = (-?\d+) ([+-]) (\d*)t/); return { c: +c, d: C(s + d) }; }, 4: (q) => { const [e] = one(q.ask, /\(t, (.*?)\)\$/), [m] = one(e, /(-?\d*)t\^2/), rest = e.replace(/-?\d*t\^2/, ''); return { a: C(m), b: rest ? C(rest.replace('t', '')) : 0 }; } },
  'det-arguments': { 5: (q) => { const [p, , t] = one(q.ask, /\\det A = (-?\d+)\$ and \$\\det\(A ([+-]) .*?= (-?\d+)\$/), [s, k] = one(q.ask, /Find \$\\det\(A ([+-]) (\d*)/); return { p: +p, q: +t, k: C(s + k) }; } },
  'cofactor-arguments': { 4: (q) => { const [p, way, i, j, by, t, r, c] = one(q.ask, /\\det A = (-?\d+)\$\. (Increasing|Decreasing) the entry \$a_\{(\d)(\d)\}\$ by (\d+).*determinant \$(-?\d+)\$.*row (\d), column (\d)/); if (i !== c || j !== r) throw new Error('the wrong place in the inverse'); return { p: +p, s: way === 'Increasing' ? +by : -by, q: +t }; } },
  'diagonal-arguments': { 1: (q) => { const f = [...one(q.ask, /is \$\\pm(.*?)\$/)[0].matchAll(/(?:\(.*?\)|\\lambda)(?:\^\{?(\d+)\}?)?/g)].map((m) => Number(m[1] ?? 1)); return { p: f[0], q: f[1] }; } },
  'flow-arguments': { 4: (q) => ({ X: mats(q.ask)[0], k: Number(one(q.ask, /\\ln (\d+)/)[0]) }) },
  'definite-arguments': { 5: (q) => { const [[a, b], [, c, d], [, , e]] = mats(q.ask)[0]; return { a, b, c, d, e }; } },
  'similar-arguments': { 5: (q) => { const [a, b] = one(q.ask, /\(A ([+-] \d*)I\)\^2\(A ([+-] \d*)I\)/); return { a: -C(a) + 0, b: -C(b) + 0 }; } },
  'pca-arguments': { 6: (q) => { const [d, c] = one(q.ask, /^(\d+) features.*c = (0\.\d+)/); return { d: +d, c: +c }; } },
  'basis-arguments': { 5: (q) => { const [n, e] = one(q.ask, /at most (\d+).*\$p\((.*?)\)\$\./), [a] = lin(e, ['x']), m = e.match(/([+-]) (\d+)$/); return { n: +n, a, b: m ? C(m[1] + m[2]) : 0 }; } },
  'digit-arguments': { 3: (q) => { const size = (s) => { const m = s.match(/^(?:([\d.]+)(?: \\cdot (?=10))?)??(10(?:\^\{?(-?\d+)\}?)?)?$/); return [Number(m[1] ?? 1), m[2] ? Number(m[3] ?? 1) : 0]; }, [[s1, h], [s2, l]] = one(q.ask, /singular value \$(.*?)\$ and smallest \$(.*?)\$/).map(size); if (s1 !== s2) throw new Error('two sizes'); return { hi: h, lo: l, s: s1 }; }, 6: (q) => { const [n, m, d] = one(q.ask, /\$(\d+) \\times (\d+)\$ matrix has \$(\d+)\$ in every diagonal/); if (n !== m) throw new Error('not square'); return { n: +n, d: +d }; } },
  'learning-arguments': { 3: (q) => { const [d, k, m, m2, m3, k2, k3, d2] = one(q.ask, /from (\d+) numbers to (\d+) to (\d+) and.*1 \\times (\d+).*?(\d+) \\times (\d+).*?(\d+) \\times (\d+)/); if (m !== m2 || m !== m3 || k !== k2 || k !== k3 || d !== d2) throw new Error('the shapes do not fit'); return { d: +d, k: +k, m: +m }; }, 6: (q) => { const [n, k, back, list] = one(q.ask, /from (\d+) numbers to (\d+) and back to (\d+).*entries \$(.*?)\$/), v = list.split(',\\ ').map(Number); if (+n !== v.length || n !== back) throw new Error('sizes'); return { v, k: +k }; },
    7: (q) => ({ x: vecs(q.ask)[0], a: C(one(q.ask, /\\\|\^2 \+ (\d*)\\\|\\vec w/)[0]) }) },
  'bowl-arguments': { 5: (q) => { const [list, much] = one(q.ask, /eigenvalues \$(.*?)\$\. Somebody picks (a|two|three|four|\d) /); return { ls: list.split(',\\ ').map(Number), j: { a: 1, two: 2, three: 3, four: 4 }[much] }; }, 6: (q) => { const [f, g] = one(q.ask, /\$f = (.*?)\$, with the rule \$g = (.*?) \\le 0/), m = g.match(/([+-]) (\d+)$/), at = (z) => { const k = f.match(new RegExp(`\\(${z} ([+-]) (\\d+)\\)`)); return k ? -C(k[1] + k[2]) : 0; }; return { Pt: [at('x'), at('y')], n: lin(g, ['x', 'y']), c: m ? -C(m[1] + m[2]) : 0 }; } },
  'symmetry-arguments': { 3: (q) => { const [k, p, m, s] = one(q.ask, /D\(\\vec u, \\vec v\) = (-?\d+)\$.*u, \\vec u\) = (-?\d+)\$, \$S\(\\vec u, \\vec v\) = (-?\d+)\$, \$S\(\\vec v, \\vec v\) = (-?\d+)/).map(Number); return { k, p, q: m, s }; },
    5: (q) => { const [tot, m, a, b, g] = one(q.ask, /f\^2\\,dx = (-?\d+)\$\. Its average is \$?(-?\d+)\$?, .*?\\cos x\\,dx = (-?\d+)\$ and .*?\\sin x\\,dx = (-?\d+)\$.*for \$g = (-?\d+)/).map(Number); return { tot, m, a, b, w: g - m }; } },
};
