import { PROOF, asFraction, ev, grab, math, nums, range, same } from './kit.js';
const rows = (q) => q.show.table.rows, cell = (q, i) => rows(q)[i][1];
const above = (f, N = 3000) => range(N, (i) => f(i + 1));
/** Extreme values of a sequence that has settled, and whether a term reaches them. */
const ends = (f, lims) => { const v = above(f), all = [...v, ...lims], lo = Math.min(...all), hi = Math.max(...all); return [lo, hi, [lo, hi].filter((x) => v.some((y) => Math.abs(x - y) < 1e-12)).length]; };
const isSquare = (n) => Number.isInteger(Math.sqrt(n));

export default {
  'better-rational': [
    (q) => { const [a] = grab(q.ask, /q = (.*?)\$ and use/), [p] = grab(q.ask, /use \$p = (.*?)\$/); return asFraction(ev(p, { q: ev(a) })); },
    (q) => { const [f] = grab(q.ask, /\$p = (.*?)\$/), [a] = grab(q.ask, /from \$q = (\d+)/), [n] = grab(q.ask, /p\^2 - (\d+)/), p = ev(f, { q: +a }); return same(q, (p * p - n) / (a * a - n)); },
    (q) => { const [n] = grab(q.ask, /q\^2 < (\d+)/), [f] = grab(q.ask, /\$p = (.*?)\$/), s = Math.sqrt(n), ok = (m) => range(4000, (i) => ((i + 0.5) / 4000) * s).concat(s * (1 - 1e-9), s * 1e-9).every((x) => ev(f, { q: x, m }) ** 2 < +n); let m = 1; while (!ok(m)) m++; return m; },
  ],
  'gap-proofs': [PROOF, PROOF], 'irrational-roots': [PROOF, PROOF],
  'which-can-be-ordered': [
    (q) => rows(q).filter(([, t]) => !(/mathbb C\$$/.test(t) && !t.includes('x +')) && !/sqrt\{-|modulo/.test(t)).length,
    (q) => { const [p, c] = nums(q.ask.replace(/a\^2 \+ b\^2 \+ /, ' ')).filter((x) => x > 0); for (let a = 0; ; a++) for (let b = 0; b < p; b++) if ((a * a + b * b + c) % p === 0) return a; },
  ],
  'sup-inf-sets': [
    (q) => { const [f] = grab(q.ask, /\\left\\\{(.*?) : n/), g = (n) => ev(f, { n }), L = Math.round(g(1e9) * 1e4) / 1e4; return ends(g, [L]); },
    (q) => { const [f] = grab(q.ask, /\\left\\\{(.*?) : n/), g = (n) => ev(f, { n }), L = g(1e12), up = q.ask.includes('sup'), [e] = grab(q.ask, /[si] [+-] ([\d.]+)\$/); let n = 1; while (!(up ? g(n) > L - e + 1e-9 : g(n) < L + Number(e) - 1e-9)) n++; return n; },
    (q) => { const [f] = grab(q.ask, /all \$(.*?)\$ with/), k = Number(q.ask.match(/division by (\d+)/)?.[1] ?? 2), g = (n) => ev(f.replace('\\rho(n)', `(${n % k})`).replace('(-1)^n', n % 2 ? '(-1)' : '(1)'), { n }), lims = range(/rho/.test(f) ? k : 2, (i) => g(k * 1e8 + i)).map((x) => Math.round(x * 1e4) / 1e4); return ends(g, lims); },
  ],
  'sup-algebra': [
    (q) => { const [a, b, c, d] = nums(q.ask).slice(0, 4), [f] = grab(q.ask, /\\\{(.*?) : a/), v = [a, b].flatMap((x) => [c, d].map((y) => ev(f, { a: x, b: y }))); return [Math.min(...v), Math.max(...v)]; },
    (q) => { const [a, b, c, d] = nums(q.ask), v = range(101, (i) => a + ((b - a) * i) / 100).flatMap((x) => range(101, (j) => x * (c + ((d - c) * j) / 100))); return [Math.min(...v), Math.max(...v)]; },
    (q) => { const [F, G] = rows(q).map((x) => x.slice(1)), minus = / - B\)/.test(q.ask), op = (x, y) => (minus ? x - y : x + y), all = Math.max(...F.flatMap((x) => G.map((y) => op(x, y)))), pt = Math.max(...F.map((x, i) => op(x, G[i]))); return q.kind === 'num' ? all - pt : [all, pt]; },
  ],
  'sup-proofs': [PROOF, PROOF],
  'archimedes-at-work': [
    (q) => { const [a, b] = [...q.ask.matchAll(/\\sqrt\{(\d+)\} \\approx/g)].map((m) => Math.sqrt(+m[1])); let k = 1; while (k * (b - a) <= 1) k++; let m = 0; while (m <= k * a) m++; return m / k > a && m / k < b && [k, m]; },
    (q) => { const f = [...q.ask.matchAll(/([A-D]) = (.*?)\$/g)].map((m) => [m[1], ev(m[2], { x: 1e7 })]); return f.sort((x, y) => x[1] - y[1]).map((x) => x[0]).join(' '); },
    (q, a) => { const [t] = grab(q.ask, /belong to \$(.*?)\$ for/), m = t.match(/^(\\left)?([[(])(.*), (.*?)(\\right)?([\])])$/), lo = (n) => ev(m[3], { n }), hi = (n) => (m[4].includes('infty') ? Infinity : ev(m[4], { n })), Ns = [1, 2, 3, 10, 1e3, 1e6, 1e9], inn = (x) => Ns.every((n) => (m[2] === '[' ? x >= lo(n) : x > lo(n)) && (m[6] === ']' ? x <= hi(n) : x < hi(n))); const pts = range(2401, (i) => -60 + i / 20).filter(inn); if (a === 'Nothing') return !pts.length; const e = nums(a); return a.startsWith('Only') ? pts.length === 1 && Math.abs(pts[0] - e[0]) < 1e-9 : a.startsWith('$[') && Math.abs(pts[0] - e[0]) < 1e-9 && Math.abs(pts.at(-1) - e[1]) < 1e-9; },
  ],
  'archimedes-proofs': [PROOF, PROOF], 'completeness-finds-points': [PROOF, PROOF], 'roots-from-completeness': [PROOF, PROOF],
  'cuts-and-classes': [
    (q, a) => { const [cond] = grab(q.ask, /\\mathbb Q : (.*?)\\\}/), one = (c, x) => { if (/for some/.test(c)) return true; const two = c.match(/^(-?\d+) < q < (-?\d+)$/); if (two) return x > +two[1] + 1e-9 && x < +two[2] - 1e-9; let m = c.match(/^q (<|\\le) (.*?) \\text\{ for all \} n > (\d+)/); if (m) return [1, 2, 3, 50, 1e4, 1e9].map((i) => +m[3] + i).every((n) => x < ev(m[2], { n })); m = c.match(/^(q\^2|q) (<|\\le|=) (.*)$/); const v = m[1] === 'q' ? x : x * x, w = ev(m[3]); return m[2] === '<' ? v < w - 1e-13 : m[2] === '=' ? Math.abs(v - w) < 1e-13 : v <= w + 1e-13; }, inn = (x) => cond.split(' \\text{ or } ').some((c) => one(c, x)); const pts = range(6001, (i) => -30 + i / 100).filter(inn); if (inn(1e6)) return a === 'It is all of the rationals'; const top = nums(cond.replace(/n > \d+/, '')); const down = range(6001, (i) => -30 + i / 100).filter((x) => x < pts.at(-1)).every(inn); if (!down) return a === 'It is not closed downwards'; const edge = /q \\le (?!\\sqrt)/.test(cond) || /\+ \\frac1n/.test(cond); void top; return a === (edge ? 'It has a greatest element' : 'It is a cut'); },
    (q) => { const [c] = grab(q.ask, /constant sequence \$(.*?)\$/), L = ev(c); return rows(q).filter(([, t]) => [1e7, 1e7 + 1].every((n) => Math.abs(ev(math(t)[0].replace('(-1)^n', n % 2 ? '(-1)' : '1').replace('2^{-n}', '0'), { n }) - L) < 1e-5)).length; },
    (q) => { const [a] = grab(q.ask, /alpha = .*?p < (.*?)\\\}/), [b] = grab(q.ask, /beta = .*?p < (.*?)\\\}/), [x] = grab(q.ask, /Write \$(.*?)\$/); const s = ev(a) + ev(b) - ev(x); return s > 0 && same(q, ev(a) - s / 2); },
  ],
  'building-proofs': [PROOF, PROOF],
  'sizes-of-sets': [
    (q) => { const size = (t) => (/polynomials|finite sequences|with exactly|algebraic|circles/.test(t) ? 1 : /whole numbers from 1/.test(t) ? 0 : /sets of real|to \$\\\{0/.test(t) ? 3 : 2), ok = /countable, counting/.test(q.ask) ? (s) => s < 2 : /exactly as many/.test(q.ask) ? (s) => s === 2 : (s) => s > 1; return rows(q).filter(([, t]) => ok(size(t))).length; },
    (q) => { const zig = q.ask.includes('falling'), list = []; for (let s = 2; s < 60; s++) { const d = range(s - 1, (i) => [i + 1, s - i - 1]); list.push(...(zig && s % 2 ? d.reverse() : d)); } if (q.kind === 'num') { const [a, b] = grab(q.ask, /does \$\((\d+), (\d+)\)/); return list.findIndex(([i, j]) => i === +a && j === +b) + 1; } return list[grab(q.ask, /position (\d+)/)[0] - 1]; },
    (q) => { const [d, h] = grab(q.ask, /exactly (\d).*height (\d+)/).map(Number), m = h - d; let k = 0; for (let a = 1; a <= m; a++) if (d === 1) k += m - a ? 2 : 1; else for (let b = -(m - a); b <= m - a; b++) k += m - a - Math.abs(b) ? 2 : 1; return k; },
  ],
  'countable-proofs': [PROOF, PROOF], 'uncountable-proofs': [PROOF, PROOF], 'comparing-sizes': [PROOF, PROOF], 'more-subsets': [PROOF, PROOF],
  'sup-inf-games': [
    (q) => { const M = rows(q).map((x) => x.slice(1)); return [Math.max(...M.map((x) => Math.min(...x))), Math.min(...range(3, (j) => Math.max(...M.map((x) => x[j]))))]; },
    (q) => { const [f] = grab(q.ask, /f\(x, y\) = (.*?)\$/), n = 400, g = (x, y) => ev(f, { x, y }); let hi = -1e9; for (let i = 0; i <= n; i++) hi = Math.max(hi, Math.min(g(i / n, 0), g(i / n, 1))); const v = q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer; return v >= hi - 1e-9 && v - hi < 0.06; },
    (q) => { if (/Find \$\\inf A/.test(q.ask)) { const [f] = grab(q.ask, /all \$(.*?)\$ with/); return [Math.round(ev(f, { m: 1, n: 1e9 }) * 1e4) / 1e4, Math.round(ev(f, { m: 1e9, n: 1 }) * 1e4) / 1e4]; } if (/Find the infimum/.test(q.ask)) { const [f] = grab(q.ask, /all \$(.*?)\$ with/); let lo = 1e9; for (let m = 1; m < 120; m++) for (let n = 1; n < 120; n++) lo = Math.min(lo, ev(f, { m, n })); return lo; } const [f] = grab(q.ask, /f\(m, n\) = (.*?)\$/), T = [1, 2, 3, 10, 1e3, 1e8], g = (m, n) => ev(f, { m, n }); return [Math.max(...T.slice(0, 5).map((m) => Math.min(...T.map((n) => g(m, n))))), Math.min(...T.slice(0, 5).map((n) => Math.max(...T.map((m) => g(m, n)))))].map((x) => Math.round(x * 1e3) / 1e3); },
  ],
  'faces-of-completeness': [PROOF, PROOF],
};
void isSquare;
